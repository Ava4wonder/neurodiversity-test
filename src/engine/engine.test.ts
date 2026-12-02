import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  activeItems,
  buildQuestionOrder,
  buildTrials,
  classifyAxes,
  classifyLight,
  color,
  clarityOf,
  computeGoNoGoMetrics,
  isOptionItem,
  keyValue,
  mapTo100,
  parseContent,
  runScoring,
  scoreDimensions,
  validateContent,
  type Content,
  type DimensionScore,
  type Responses,
} from './index';
import { checkValidity } from './validity';
import { lightSetting } from './scene';

const read = (f: string) => readFileSync(`content/${f}`, 'utf8');
const content: Content = parseContent({
  testSet: read('test-set.yaml'),
  typeSet: read('type-set.yaml'),
  scoring: read('scoring.yaml'),
  references: read('references.yaml'),
});

/** Answer every item so each dimension gets the requested keyed value (0..4, toward the first pole). */
function answersFor(keyedByDim: Record<string, number>, fallback = 2): Responses {
  const r: Responses = {};
  for (const item of activeItems(content)) {
    if (isOptionItem(item)) {
      r[item.id] = 1; // "quiet, soft background sounds"
      continue;
    }
    const k = item.dimension ? keyedByDim[item.dimension] ?? fallback : fallback;
    r[item.id] = item.keyed === 'reverse' ? 4 - k : k;
  }
  for (const c of content.testSet.attention_checks) r[c.id] = c.expected_value;
  return r;
}

const dimScores = (scores: Record<string, number>): DimensionScore[] =>
  content.testSet.dimensions.map((d) => {
    const s = scores[d.id] ?? 50;
    const clarity = clarityOf(s, 50);
    return {
      dimensionId: d.id,
      questionnaireScore: s,
      score: s,
      leaning: s >= 50 ? 0 : 1,
      clarity,
      clarityBand: null,
      borderline: clarity < content.scoring.type_code.borderline_clarity,
      answered: 8,
      total: 8,
      sufficient: true,
      percentile: null,
      items: [],
      channels: [],
      taskContributions: [],
    };
  });

describe('content', () => {
  it('passes validation with no errors', () => {
    expect(validateContent(content).errors).toEqual([]);
  });
  it('maps every 4-letter code to exactly one type', () => {
    const codes = content.typeSet.types.map((t) => t.code);
    expect(new Set(codes).size).toBe(16);
  });
  it('maps every 3-letter light code to exactly one light type', () => {
    const codes = content.typeSet.light_types.map((t) => t.code);
    expect(new Set(codes).size).toBe(8);
  });
});

describe('keying and helpers', () => {
  it('reverses on a 0-4 scale', () => {
    expect(keyValue(4, 'reverse', 0, 4)).toBe(0);
    expect(keyValue(1, 'reverse', 0, 4)).toBe(3);
    expect(keyValue(3, 'forward', 0, 4)).toBe(3);
  });
  it('maps metrics linearly and clamps', () => {
    expect(mapTo100(0.26, [0.12, 0.4])).toBeCloseTo(50);
    expect(mapTo100(0.9, [0.12, 0.4])).toBe(100);
  });
  it('computes clarity from the midpoint', () => {
    expect(clarityOf(50, 50)).toBe(0);
    expect(clarityOf(75, 50)).toBe(50);
    expect(clarityOf(0, 50)).toBe(100);
  });
});

describe('angle scoring', () => {
  it('scores 100 toward the first pole when every item points there', () => {
    const soc = scoreDimensions(content, { responses: answersFor({ SOC: 4 }) }).find((d) => d.dimensionId === 'SOC')!;
    expect(soc.score).toBe(100);
    expect(soc.leaning).toBe(0);
    expect(soc.clarity).toBe(100);
  });

  it('scores 0 (second pole) when every item points the other way', () => {
    const chg = scoreDimensions(content, { responses: answersFor({ CHG: 0 }) }).find((d) => d.dimensionId === 'CHG')!;
    expect(chg.score).toBe(0);
    expect(chg.leaning).toBe(1);
  });

  it('computes sensory channel sub-scores, including humidity in climate', () => {
    const r = answersFor({ SNS: 2 });
    r['SNS-10'] = 4; // notices temperature changes
    r['SNS-11'] = 0; // not comfortable across temperatures -> keyed 4
    r['SNS-12'] = 4; // humidity uncomfortable
    const sns = scoreDimensions(content, { responses: r }).find((d) => d.dimensionId === 'SNS')!;
    const climate = sns.channels.find((c) => c.channelId === 'climate')!;
    expect(climate.score).toBe(100);
    expect(climate.band?.id).toBe('high');
    expect(sns.channels.find((c) => c.channelId === 'sound')!.score).not.toBeNull();
  });

  it('lets the sound choice item feed both Senses and Stimulation', () => {
    const r = answersFor({});
    r['ENV-02'] = 0; // complete silence
    const dims = scoreDimensions(content, { responses: r });
    expect(dims.find((d) => d.dimensionId === 'SNS')!.items.find((i) => i.itemId === 'ENV-02')!.keyed).toBe(4);
    expect(dims.find((d) => d.dimensionId === 'STM')!.items.find((i) => i.itemId === 'ENV-02')!.keyed).toBe(0);
  });

  it('does not score descriptive-only items', () => {
    const a = runScoring(content, { responses: { ...answersFor({}), 'ENV-03': 0 } });
    const b = runScoring(content, { responses: { ...answersFor({}), 'ENV-03': 4 } });
    expect(a.dimensions.map((d) => d.score)).toEqual(b.dimensions.map((d) => d.score));
  });

  it('marks angles with too few answers as insufficient', () => {
    const r = answersFor({});
    ['BOD-01', 'BOD-02', 'BOD-03'].forEach((id) => delete r[id]);
    const bod = scoreDimensions(content, { responses: r }).find((d) => d.dimensionId === 'BOD')!;
    expect(bod.sufficient).toBe(false);
    expect(bod.score).toBeNull();
  });

  it('blends task metrics into Focus style with the configured weights', () => {
    const r = answersFor({ FOC: 0 });
    const q = scoreDimensions(content, { responses: r }).find((d) => d.dimensionId === 'FOC')!.score!;
    const withTask = scoreDimensions(content, {
      responses: r,
      tasks: { GNG: { commission_rate: 0.1, omission_rate: 0.2, rt_mean_ms: 400, rt_cv: 0.4, valid_go_trials: 45, go_trials: 45, nogo_trials: 15 } },
    }).find((d) => d.dimensionId === 'FOC')!;
    expect(withTask.score).toBeCloseTo(0.75 * q + 0.15 * 100 + 0.1 * 100, 0);
  });
});

describe('type code', () => {
  it('builds the code from the four axes', () => {
    const c = classifyAxes(content, dimScores({ SNS: 80, STM: 20, SOC: 85, CHG: 90 }));
    expect(c.code).toBe('FQAR');
    expect(c.displayCode).toBe('FQAR');
    expect(content.typeSet.types.find((t) => t.id === c.typeId)?.name).toBe('The Hearthkeeper');
    expect(c.familyId).toBe('FQ');
  });

  it('writes balanced letters in lower case and names the neighbour type', () => {
    const c = classifyAxes(content, dimScores({ SNS: 80, STM: 20, SOC: 85, CHG: 45 }));
    expect(c.code).toBe('FQAO');
    expect(c.displayCode).toBe('FQAo');
    expect(c.borderlineCount).toBe(1);
    expect(c.neighbourTypeId).toBe('FQAR');
    expect(c.confidence.id).toBe('balanced');
  });

  it('recovers every type from a clear profile', () => {
    for (const t of content.typeSet.types) {
      const scores: Record<string, number> = {};
      content.scoring.type_code.axes.forEach((a, i) => {
        const def = content.testSet.dimensions.find((d) => d.id === a)!;
        scores[a] = def.poles[0].letter === t.code[i] ? 85 : 15;
      });
      expect(classifyAxes(content, dimScores(scores)).typeId).toBe(t.id);
    }
  });

  it('shows the support note only for very high sensitivity', () => {
    expect(classifyAxes(content, dimScores({ SNS: 90 })).supportNote).toBe(true);
    expect(classifyAxes(content, dimScores({ SNS: 70 })).supportNote).toBe(false);
  });
});

describe('light profile', () => {
  it('builds the 3-letter light code', () => {
    const c = classifyLight(content, dimScores({ LUX: 20, GLR: 85, TON: 80 }));
    expect(c.code).toBe('DGW');
    expect(content.typeSet.light_types.find((t) => t.id === c.typeId)?.name).toBe('The Candlelight');
  });

  it('separates liking light from being bothered by glare', () => {
    // bright-loving but glare-sensitive, cool -> The Northern Light
    const c = classifyLight(content, dimScores({ LUX: 85, GLR: 85, TON: 15 }));
    expect(c.code).toBe('LGC');
    expect(content.typeSet.light_types.find((t) => t.id === c.typeId)?.name).toBe('The Northern Light');
  });

  it('recovers every light type from a clear profile', () => {
    for (const t of content.typeSet.light_types) {
      const scores: Record<string, number> = {};
      content.scoring.light_code.axes.forEach((a, i) => {
        const def = content.testSet.dimensions.find((d) => d.id === a)!;
        scores[a] = def.poles[0].letter === t.code[i] ? 85 : 15;
      });
      expect(classifyLight(content, dimScores(scores)).typeId).toBe(t.id);
    }
  });

  it('scores the glare, flicker, patterns and screens channels', () => {
    const r = answersFor({ GLR: 2 });
    r['GLR-04'] = 4; // notices flicker
    r['GLR-05'] = 4; // flicker gives headaches
    const glr = scoreDimensions(content, { responses: r }).find((d) => d.dimensionId === 'GLR')!;
    expect(glr.channels.map((c) => c.channelId)).toEqual(['glare', 'flicker', 'patterns', 'screens']);
    expect(glr.channels.find((c) => c.channelId === 'flicker')!.score).toBe(100);
  });

  it('feeds the dim-vs-bright preference (ENV-01) into Brightness, not Senses', () => {
    const dims = scoreDimensions(content, { responses: answersFor({}) });
    expect(dims.find((d) => d.dimensionId === 'LUX')!.items.some((i) => i.itemId === 'ENV-01')).toBe(true);
    expect(dims.find((d) => d.dimensionId === 'SNS')!.items.some((i) => i.itemId === 'ENV-01')).toBe(false);
  });

  it('is included in the full report', () => {
    const rep = runScoring(content, { responses: answersFor({ LUX: 4, GLR: 0, TON: 0 }) });
    expect(rep.light.code).toBe('LHC');
  });
});

describe('picture items', () => {
  const pic = (id: string) => content.testSet.items.find((i) => i.id === id)!;

  it('scores a picture choice on both axes of the brightness x colour grid', () => {
    const r = answersFor({});
    const idx = pic('PIC-01').options!.findIndex((o) => o.image?.level === 2 && o.image?.cct === 2700);
    r['PIC-01'] = idx; // bright, warm room
    const dims = scoreDimensions(content, { responses: r });
    expect(dims.find((d) => d.dimensionId === 'LUX')!.items.find((i) => i.itemId === 'PIC-01')!.keyed).toBe(4);
    expect(dims.find((d) => d.dimensionId === 'TON')!.items.find((i) => i.itemId === 'PIC-01')!.keyed).toBe(4);
  });

  it('renders grid options that differ only in the measured light properties', () => {
    for (const id of ['PIC-01', 'PIC-02']) {
      const walls = pic(id).options!.map((o) => ({ ...o.image!, c: color.hexToOklch(lightSetting(o.image!.cct!, o.image!.level!).wall) }));
      for (const level of [0, 1, 2]) {
        const Ls = walls.filter((w) => w.level === level).map((w) => w.c.L);
        expect(Math.max(...Ls) - Math.min(...Ls)).toBeLessThan(0.01); // same brightness across colour temperatures
      }
      const warm = walls.filter((w) => w.cct === 2700).map((w) => w.c.h);
      const cool = walls.filter((w) => w.cct === 6500).map((w) => w.c.h);
      expect(Math.max(...warm) - Math.min(...warm)).toBeLessThan(6); // same hue at every brightness
      expect(Math.max(...cool) - Math.min(...cool)).toBeLessThan(6);
      expect(warm[0]).toBeLessThan(110); // warm = yellow-orange hues
      expect(cool[0]).toBeGreaterThan(200); // cool = blue hues
    }
  });

  it('keeps warm and cool equally far from neutral', () => {
    const d = (k: number) => color.deltaEOk(lightSetting(k, 1).wall, lightSetting(4000, 1).wall);
    expect(Math.abs(d(2700) - d(6500))).toBeLessThan(0.01);
  });

  it('matches the CIE Planckian locus at reference colour temperatures', () => {
    const [x4, y4] = color.planckianXy(4000);
    expect(x4).toBeCloseTo(0.3805, 3);
    expect(y4).toBeCloseTo(0.3768, 3);
    const [x65, y65] = color.planckianXy(6500);
    expect(x65).toBeCloseTo(0.3135, 3);
    expect(y65).toBeCloseTo(0.3237, 3);
  });
});

describe('palettes', () => {
  it('encode the light letters: Dusky cards are dark, Warm is amber, Cool is blue', () => {
    const pal = (code: string) => content.typeSet.light_types.find((t) => t.code === code)!.palette;
    expect(color.hexToOklch(pal('DGW').background).L).toBeLessThan(0.4);
    expect(color.hexToOklch(pal('LGW').background).L).toBeGreaterThan(0.9);
    expect(color.hexToOklch(pal('LHW').primary).h).toBeLessThan(110);
    expect(color.hexToOklch(pal('LHC').primary).h).toBeGreaterThan(200);
    // Hardy palettes are more saturated than Glare-sensitive ones
    expect(color.hexToOklch(pal('LHW').primary).C).toBeGreaterThan(color.hexToOklch(pal('LGW').primary).C);
  });
  it('all pass WCAG contrast for text and graphics', () => {
    for (const t of [...content.typeSet.types, ...content.typeSet.light_types]) {
      expect(color.contrastRatio(t.palette.ink, t.palette.background)).toBeGreaterThanOrEqual(4.5);
      expect(color.contrastRatio(t.palette.primary, t.palette.background)).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('validity', () => {
  it('flags straight-lining as invalid', () => {
    const r: Responses = {};
    activeItems(content).forEach((i) => (r[i.id] = isOptionItem(i) ? 0 : 2));
    content.testSet.attention_checks.forEach((c) => (r[c.id] = 2));
    expect(checkValidity(content, { responses: r }).status).toBe('invalid');
  });
  it('passes a consistent, attentive respondent', () => {
    const r = answersFor({ SNS: 3, STM: 1, SOC: 3, CHG: 1, RHY: 0, BOD: 3, FOC: 1, LUX: 3, GLR: 1, TON: 4, SUN: 1, EVE: 3 });
    expect(runScoring(content, { responses: r }).validity.status).toBe('ok');
  });
});

describe('presentation order', () => {
  const order = buildQuestionOrder(content);
  it('contains every active item and check exactly once', () => {
    const ids = order.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(activeItems(content).length + content.testSet.attention_checks.length);
  });
  it('keeps sections contiguous and interleaves angles', () => {
    const firstEnv = order.findIndex((q) => q.section === 'environment');
    expect(order.slice(firstEnv).every((q) => q.section === 'environment')).toBe(true);
    const traits = order.filter((q) => q.section === 'traits' && q.kind === 'item');
    const adjacentSame = traits.filter((q, i) => i > 0 && q.dimension === traits[i - 1].dimension).length;
    expect(adjacentSame).toBeLessThanOrEqual(3);
  });
});

describe('go/no-go task', () => {
  const p = content.testSet.tasks[0].params;
  it('builds a deterministic sequence with the right no-go ratio', () => {
    const a = buildTrials(p);
    expect(a).toEqual(buildTrials(p));
    expect(a.filter((t) => t.kind === 'nogo').length).toBe(Math.round(p.trials * p.nogo_ratio));
    expect(a[0].kind).toBe('go');
  });
  it('computes commission, omission and RT variability', () => {
    const m = computeGoNoGoMetrics(
      [
        { kind: 'go', rtMs: 300 },
        { kind: 'go', rtMs: 500 },
        { kind: 'go', rtMs: null },
        { kind: 'nogo', rtMs: 250 },
        { kind: 'nogo', rtMs: null },
      ],
      p,
    );
    expect(m.commission_rate).toBe(0.5);
    expect(m.omission_rate).toBeCloseTo(1 / 3);
    expect(m.rt_mean_ms).toBe(400);
    expect(m.rt_cv).toBeCloseTo(0.25);
  });
});
