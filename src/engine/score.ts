import { activeItems, formatOf, isOptionItem, itemDimensions, itemWeight } from './load';
import type { Band, ChannelScore, CodeConfig, Content, Dimension, DimensionScore, GoNoGoMetrics, Item, ItemTrace, Session, TaskTrace } from './types';

/** The code system an angle belongs to (its midpoint and balanced band apply). */
export function codeConfigFor(content: Content, dim: Dimension): CodeConfig {
  return dim.module === 'light' ? content.scoring.light_code : content.scoring.type_code;
}

export function scaleBounds(content: Content) {
  const values = content.testSet.response_scale.values;
  return { min: Math.min(...values), max: Math.max(...values) };
}

/** forward: keyed = value; reverse: keyed = (max + min) - value. Keyed values point toward the FIRST pole. */
export function keyValue(raw: number, keying: 'forward' | 'reverse', min: number, max: number): number {
  return keying === 'reverse' ? max + min - raw : raw;
}

export function bandFor(score: number, bands: Band[]): Band {
  const sorted = [...bands].sort((a, b) => a.min - b.min);
  let found = sorted[0];
  for (const b of sorted) if (score >= b.min) found = b;
  return found;
}

/** Linear map from [lo, hi] to [0, 100], clamped. */
export function mapTo100(value: number, [lo, hi]: [number, number]): number {
  if (hi === lo) return value >= hi ? 100 : 0;
  const t = (value - lo) / (hi - lo);
  return Math.max(0, Math.min(100, t * 100));
}

/** Standard normal CDF (Abramowitz-Stegun 7.1.26). */
export function normalCdf(z: number): number {
  const t = 1 / (1 + (0.3275911 * Math.abs(z)) / Math.SQRT2);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}

const round = (v: number, decimals: number) => Math.round(v * 10 ** decimals) / 10 ** decimals;

/** |score - midpoint| scaled to 0-100. */
export function clarityOf(score: number, midpoint: number): number {
  const span = Math.max(midpoint, 100 - midpoint);
  return Math.min(100, (Math.abs(score - midpoint) / span) * 100);
}

function traceItem(content: Content, item: Item, dimId: string, raw: number | undefined): ItemTrace {
  const { min, max } = scaleBounds(content);
  const format = formatOf(item);
  const has = typeof raw === 'number';
  let keyed: number | null = null;
  if (has && isOptionItem(item)) {
    const v = item.options?.[raw]?.scores?.[dimId];
    keyed = typeof v === 'number' ? v : null;
  } else if (has) keyed = keyValue(raw, item.keyed ?? 'forward', min, max);
  return {
    itemId: item.id,
    format,
    channel: item.channel,
    raw: has ? raw : null,
    keyed,
    keying: isOptionItem(item) ? 'option' : item.keyed ?? 'forward',
    weight: itemWeight(content, item),
    evidence: item.evidence?.level ?? 'exploratory',
  };
}

/** Weighted mean of keyed values scaled to 0-100. */
function weightedScore(traces: ItemTrace[], min: number, max: number): number | null {
  const answered = traces.filter((t) => t.keyed !== null && t.weight > 0);
  const w = answered.reduce((s, t) => s + t.weight, 0);
  if (!w) return null;
  const mean = answered.reduce((s, t) => s + t.weight * (t.keyed as number), 0) / w;
  return (100 * (mean - min)) / (max - min);
}

/**
 * Items -> dimension scores (0-100 toward the first pole), channel sub-scores,
 * optional task blending, leaning / clarity / borderline.
 */
export function scoreDimensions(content: Content, session: Session): DimensionScore[] {
  const { scoring, testSet } = content;
  const { min, max } = scaleBounds(content);
  const cfg = scoring.dimension_scoring;
  const items = activeItems(content);

  return testSet.dimensions.map((dim) => {
    const codeCfg = codeConfigFor(content, dim);
    const mid = codeCfg.midpoint;
    const dimItems = items.filter((i) => itemDimensions(i).includes(dim.id));
    const traces = dimItems.map((item) => traceItem(content, item, dim.id, session.responses[item.id]));
    const scored = traces.filter((t) => t.weight > 0);
    const answered = scored.filter((t) => t.keyed !== null);
    const sufficient = scored.length > 0 && answered.length / scored.length >= cfg.min_answered_ratio;
    const questionnaireScore = sufficient ? weightedScore(scored, min, max) : null;

    // channel sub-scores (e.g. sound, light) - descriptive, not blended with tasks
    const channels: ChannelScore[] = (dim.channels ?? []).map((ch) => {
      const chTraces = scored.filter((t) => t.channel === ch.id);
      const chAnswered = chTraces.filter((t) => t.keyed !== null).length;
      const s = chAnswered >= Math.min(scoring.channel_scoring.min_items, chTraces.length) ? weightedScore(chTraces, min, max) : null;
      const rounded = s === null ? null : round(s, cfg.decimals);
      return { channelId: ch.id, score: rounded, band: rounded === null ? null : bandFor(rounded, scoring.channel_bands), answered: chAnswered };
    });

    // behavioural task blending
    const taskContributions: TaskTrace[] = [];
    if (scoring.task_integration.enabled && session.tasks) {
      for (const c of scoring.task_integration.contributions) {
        if (c.dimension !== dim.id) continue;
        const metrics = session.tasks[c.task] as GoNoGoMetrics | undefined;
        if (!metrics || metrics.valid_go_trials < scoring.task_integration.min_valid_go_trials) continue;
        const value = (metrics as unknown as Record<string, number>)[c.metric];
        if (typeof value !== 'number' || Number.isNaN(value)) continue;
        taskContributions.push({ task: c.task, metric: c.metric, value, taskScore: mapTo100(value, c.from), weight: c.weight });
      }
    }
    let score = questionnaireScore;
    if (score !== null && taskContributions.length) {
      const wTask = taskContributions.reduce((s, t) => s + t.weight, 0);
      score = (1 - wTask) * score + taskContributions.reduce((s, t) => s + t.weight * t.taskScore, 0);
    }

    const final = score === null ? null : round(score, cfg.decimals);
    const clarity = final === null ? null : round(clarityOf(final, mid), 0);
    const norm = scoring.norms.dimensions?.[dim.id];
    return {
      dimensionId: dim.id,
      questionnaireScore: questionnaireScore === null ? null : round(questionnaireScore, cfg.decimals),
      score: final,
      leaning: final === null ? null : final >= mid ? 0 : 1,
      clarity,
      clarityBand: clarity === null ? null : bandFor(clarity, codeCfg.clarity_bands),
      borderline: clarity !== null && clarity < codeCfg.borderline_clarity,
      answered: answered.length,
      total: scored.length,
      sufficient,
      percentile: final !== null && norm && norm.sd > 0 ? Math.round(100 * normalCdf((final - norm.mean) / norm.sd)) : null,
      items: traces,
      channels,
      taskContributions,
    };
  });
}
