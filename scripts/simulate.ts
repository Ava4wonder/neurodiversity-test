/**
 * Monte-Carlo check of the scoring mechanism.
 *
 *   npm run simulate -- --n 400 --item-sd 0.8 --seed 1
 *
 * 1. Code recovery (main 4-letter code AND 3-letter light code): for each type, synthetic respondents lean
 *    toward the type's letters (10-40 points from the midpoint on each axis).
 *    How often is each letter and the full code recovered?
 * 2. Retest stability: synthetic people drawn from a population (axis
 *    positions ~ Normal(50, 18)) answer twice with fresh item noise. How often
 *    is the code the same both times, overall and when no axis is borderline?
 *    (The classic weakness of MBTI-style typing; see docs/03 section 9.)
 * 3. Validity: do the response-quality rules catch random clickers,
 *    straight-liners and speeders?
 *
 * Synthetic data tests internal coherence only. It says nothing about real
 * people; that needs pilot data (docs/01 section 9).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { activeItems, formatOf, itemDimensions } from '../src/engine/load';
import { runScoring } from '../src/engine/index';
import { gaussian, mulberry32 } from '../src/engine/rng';
import type { Content, Responses } from '../src/engine/types';
import { loadContentFromDisk } from './lib/load-node';

const args = process.argv.slice(2);
const arg = (name: string, def: number) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const N = arg('n', 400);
const ITEM_SD = arg('item-sd', 0.8);
const SEED = arg('seed', 1);

const content = loadContentFromDisk();
const rand = mulberry32(SEED);
const values = content.testSet.response_scale.values;
const sMin = Math.min(...values);
const sMax = Math.max(...values);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const dims = content.testSet.dimensions;
const pct = (x: number) => `${(x * 100).toFixed(0)}%`;

/** Generate answers from latent positions (0-100 toward each dimension's first pole). */
function answerAll(c: Content, latent: Record<string, number>, rnd: () => number): Responses {
  const r: Responses = {};
  for (const item of activeItems(c)) {
    const ds = itemDimensions(item);
    if (formatOf(item) === 'choice') {
      let best = 0;
      let bestD = Infinity;
      item.options!.forEach((o, idx) => {
        const d =
          ds.reduce((s, dim) => s + (o.scores[dim] - (sMin + ((latent[dim] ?? 50) / 100) * (sMax - sMin))) ** 2, 0) +
          Math.abs(gaussian(rnd)) * ITEM_SD;
        if (d < bestD) [best, bestD] = [idx, d];
      });
      r[item.id] = best;
      continue;
    }
    const l = item.dimension ? latent[item.dimension] : 50 + gaussian(rnd) * 20;
    const keyed = clamp(Math.round(sMin + (l / 100) * (sMax - sMin) + gaussian(rnd) * ITEM_SD), sMin, sMax);
    r[item.id] = item.keyed === 'reverse' ? sMax + sMin - keyed : keyed;
  }
  for (const chk of c.testSet.attention_checks) r[chk.id] = chk.expected_value;
  return r;
}

// ------------------------------------------------------------------ 1+2. per code system
type Sys = { label: string; key: 'classification' | 'light'; axes: string[]; types: { id: string; code: string; name: string }[] };
const systems: Sys[] = [
  { label: 'Sensitivity type (4-letter code)', key: 'classification', axes: content.scoring.type_code.axes, types: content.typeSet.types },
  { label: 'Light type (3-letter code)', key: 'light', axes: content.scoring.light_code.axes, types: content.typeSet.light_types },
];

function recovery(sys: Sys) {
  const perType: { id: string; code: string; full: number; borderline: number }[] = [];
  const letterHits: Record<string, number> = Object.fromEntries(sys.axes.map((a) => [a, 0]));
  let total = 0;
  for (const t of sys.types) {
    let full = 0;
    let borderline = 0;
    for (let n = 0; n < N; n++) {
      const latent: Record<string, number> = {};
      dims.forEach((d) => (latent[d.id] = 20 + rand() * 60));
      sys.axes.forEach((a, i) => {
        const def = dims.find((d) => d.id === a)!;
        const toward = def.poles[0].letter === t.code[i] ? 1 : -1;
        latent[a] = 50 + toward * (10 + rand() * 30);
      });
      const cls = runScoring(content, { responses: answerAll(content, latent, rand) })[sys.key];
      if (cls.code === t.code) full++;
      if (cls.borderlineCount > 0) borderline++;
      cls.letters.forEach((l, i) => l.letter === t.code[i] && letterHits[l.dimensionId]++);
      total++;
    }
    perType.push({ id: t.id, code: t.code, full: full / N, borderline: borderline / N });
  }
  return { perType, letterHits, total, overall: perType.reduce((s, p) => s + p.full, 0) / perType.length };
}

function retest(sys: Sys) {
  let sameCode = 0;
  let sameCodeClear = 0;
  let clearPairs = 0;
  const axisAgree: Record<string, number> = Object.fromEntries(sys.axes.map((a) => [a, 0]));
  const RETEST_N = N * 4;
  for (let n = 0; n < RETEST_N; n++) {
    const latent: Record<string, number> = {};
    dims.forEach((d) => (latent[d.id] = clamp(50 + gaussian(rand) * 18, 0, 100)));
    const a = runScoring(content, { responses: answerAll(content, latent, rand) })[sys.key];
    const b = runScoring(content, { responses: answerAll(content, latent, rand) })[sys.key];
    if (a.code === b.code) sameCode++;
    if (a.borderlineCount === 0) {
      clearPairs++;
      if (a.code === b.code) sameCodeClear++;
    }
    a.letters.forEach((l, i) => l.letter === b.letters[i].letter && axisAgree[l.dimensionId]++);
  }
  return { sameCode: sameCode / RETEST_N, sameCodeClear: sameCodeClear / (clearPairs || 1), clearShare: clearPairs / RETEST_N, axisAgree, RETEST_N };
}

const results = systems.map((sys) => ({ sys, rec: recovery(sys), rt: retest(sys) }));

// ------------------------------------------------------------------ 3. validity
const validityRows: string[] = [];
for (const kind of ['attentive', 'random', 'straight', 'speeder']) {
  const counts = { ok: 0, caution: 0, invalid: 0 };
  for (let n = 0; n < N; n++) {
    let responses: Responses = {};
    const timings: Record<string, number> = {};
    const items = activeItems(content);
    const randomAnswer = (i: (typeof items)[number]) =>
      formatOf(i) === 'choice' ? Math.floor(rand() * i.options!.length) : values[Math.floor(rand() * values.length)];
    if (kind === 'attentive') {
      const latent: Record<string, number> = {};
      dims.forEach((d) => (latent[d.id] = clamp(50 + gaussian(rand) * 18, 0, 100)));
      responses = answerAll(content, latent, rand);
      items.forEach((i) => (timings[i.id] = 2500 + rand() * 4000));
    } else if (kind === 'straight') {
      const v = values[Math.floor(rand() * values.length)];
      items.forEach((i) => {
        responses[i.id] = formatOf(i) === 'choice' ? 0 : v;
        timings[i.id] = 1200 + rand() * 800;
      });
      content.testSet.attention_checks.forEach((c) => (responses[c.id] = v));
    } else {
      items.forEach((i) => {
        responses[i.id] = randomAnswer(i);
        timings[i.id] = kind === 'speeder' ? 300 + rand() * 500 : 1500 + rand() * 2000;
      });
      content.testSet.attention_checks.forEach((c) => (responses[c.id] = values[Math.floor(rand() * values.length)]));
    }
    counts[runScoring(content, { responses, timings }).validity.status]++;
  }
  validityRows.push(`| ${kind} | ${pct(counts.ok / N)} | ${pct(counts.caution / N)} | ${pct(counts.invalid / N)} |`);
}

// ------------------------------------------------------------------ report
const axisName = (id: string) => dims.find((d) => d.id === id)?.name ?? id;
const sysSection = ({ sys, rec, rt }: (typeof results)[number], idx: number) => `## ${idx + 1}. ${sys.label}

### Code recovery

Respondents lean 10-40 points toward each of their type's letters.

**Full code recovered: ${pct(rec.overall)}** · per-letter accuracy: ${sys.axes.map((a) => `${axisName(a)} ${pct(rec.letterHits[a] / rec.total)}`).join(' · ')}

| Type | Code | Full code recovered | Any angle balanced |
|---|---|---:|---:|
${rec.perType.map((p) => `| ${sys.types.find((t) => t.id === p.id)!.name} | ${p.code} | ${pct(p.full)} | ${pct(p.borderline)} |`).join('\n')}

### Retest stability (population sample, n = ${rt.RETEST_N})

Same synthetic person answers twice with fresh item noise; axis positions ~ Normal(50, 18).

| Measure | Result |
|---|---:|
| Same full code both times | **${pct(rt.sameCode)}** |
| Same full code, when no angle was balanced the first time (${pct(rt.clearShare)} of people) | **${pct(rt.sameCodeClear)}** |
${sys.axes.map((a) => `| Same letter: ${axisName(a)} | ${pct(rt.axisAgree[a] / rt.RETEST_N)} |`).join('\n')}
`;

const md = `# Scoring simulation report

Generated by \`npm run simulate\` on ${new Date().toISOString().slice(0, 10)}.
Content: test set v${content.testSet.meta.version}, type set v${content.typeSet.meta.version}, scoring v${content.scoring.meta.version}.
Parameters: n = ${N} per type, item noise SD = ${ITEM_SD} scale points, seed = ${SEED}.

> Synthetic data checks **internal coherence** (can the scoring recover what generated the answers, and how stable are the codes?). It does **not** show that the types describe real people. That needs pilot data.

${results.map(sysSection).join('\n')}
Interpretation: letters are least stable for people near the midpoint. That's why the report shows % strength per angle, writes balanced letters in lower case and names a "neighbour" type. Codes summarise continuous scores; they are not fixed categories.

## ${results.length + 1}. Validity rules vs. simulated response styles

| Response style | ok | caution | invalid |
|---|---:|---:|---:|
${validityRows.join('\n')}
`;
mkdirSync('reports', { recursive: true });
writeFileSync('reports/simulation-report.md', md);
console.log(md);
