import { activeItems, formatOf, isOptionItem, itemDimensions, itemWeight } from './load';
import { checkPalette, lightPalette, mainPalette, minPairDistance } from './palette';
import { deltaEOk, hexToOklch } from './color';
import { lightSetting } from './scene';
import type { Band, Content } from './types';

export interface ValidationResult {
  errors: string[];
  warnings: string[];
  stats: Record<string, number | string>;
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const EVIDENCE = ['established', 'emerging', 'exploratory'];

/** Rule thresholds; guideline sections are in docs/01-question-bank-design-guidelines.md. */
export const RULES = {
  minScoredItemsPerDimension: 4, // G-4.1
  minItemsPerChannel: 2, // G-4.1
  /** share of scored likert/bipolar items keyed toward the SECOND pole */
  poleBalance: { axis: [0.3, 0.7] as [number, number], angle: [0.25, 0.75] as [number, number] }, // G-4.4
  maxItemChars: 120, // G-4.2
  negations: /\b(not|never|no)\b|n't\b/i, // G-4.4 (reverse items must not use negation)
};

function checkBands(bands: Band[], name: string, err: (r: string, m: string) => void) {
  if (bands[0]?.min !== 0) err('S-3', `${name}: first band must start at 0`);
  bands.forEach((b, i) => i > 0 && b.min <= bands[i - 1].min && err('S-3', `${name}: bands must be ascending (${b.id})`));
}

/**
 * Validate the content bundle against the Question Bank Design Guidelines.
 * `extraCitedKeys`: reference keys cited in docs ("[@key]").
 * `knownMascots`: mascots the frontend can draw.
 */
export function validateContent(
  content: Content,
  opts: { extraCitedKeys?: string[]; knownMascots?: string[]; knownEmblems?: string[] } = {},
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const { testSet, typeSet, scoring, references } = content;
  const err = (rule: string, msg: string) => errors.push(`[${rule}] ${msg}`);
  const warn = (rule: string, msg: string) => warnings.push(`[${rule}] ${msg}`);

  // ------------------------------------------------------------ references
  const refKeys = new Set<string>();
  for (const r of references?.references ?? []) {
    if (refKeys.has(r.key)) err('G-7.1', `Duplicate reference key ${r.key}`);
    refKeys.add(r.key);
    if (!r.doi && !r.url && r.type === 'article') warn('G-7.2', `Article ${r.key} has no DOI or URL`);
    if (!r.supports) err('G-7.2', `Reference ${r.key} must say what it supports`);
  }
  const cited = new Set<string>(opts.extraCitedKeys ?? []);
  const cite = (where: string, keys: string[] | undefined) => {
    for (const k of keys ?? []) {
      cited.add(k);
      if (!refKeys.has(k)) err('G-7.1', `${where} cites unknown reference "${k}"`);
    }
  };

  // ------------------------------------------------------------ versions
  if (typeSet.meta.test_set_version !== testSet.meta.version)
    err('G-8.2', `type-set targets test set ${typeSet.meta.test_set_version}, but test set is ${testSet.meta.version}`);
  if (scoring.meta.test_set_version !== testSet.meta.version)
    err('G-8.2', `scoring targets test set ${scoring.meta.test_set_version}, but test set is ${testSet.meta.version}`);
  if (scoring.meta.type_set_version !== typeSet.meta.version)
    err('G-8.2', `scoring targets type set ${scoring.meta.type_set_version}, but type set is ${typeSet.meta.version}`);

  // ------------------------------------------------------------ dimensions (angles)
  const dimIds = new Set(testSet.dimensions.map((d) => d.id));
  const sectionIds = new Set(testSet.sections.map((s) => s.id));
  const axisLetters = new Set<string>();
  for (const d of testSet.dimensions) {
    if (!['axis', 'angle'].includes(d.role)) err('G-3.1', `Dimension ${d.id}: role must be axis or angle`);
    if (!d.construct) err('G-3.1', `Dimension ${d.id} needs a construct definition`);
    if (!d.poles || d.poles.length !== 2) err('G-3.4', `Dimension ${d.id} must have exactly 2 poles`);
    d.poles?.forEach((p, i) => {
      if (!p.name || !p.short || !p.description) err('G-3.4', `Dimension ${d.id} pole ${i + 1} needs name, short and description`);
      if (!p.strengths?.length || !p.watch_outs?.length || !p.tips?.length)
        err('G-3.6', `Dimension ${d.id} pole ${p.name}: every pole needs strengths, watch_outs and tips`);
      if (d.role === 'axis') {
        if (!p.letter || p.letter.length !== 1) err('T-1', `Axis ${d.id} pole ${p.name} needs a one-letter code`);
        else if (axisLetters.has(p.letter)) err('T-1', `Letter ${p.letter} is used by more than one axis pole`);
        else axisLetters.add(p.letter);
      }
    });
    if (!d.refs?.length) err('G-3.2', `Dimension ${d.id} must cite at least one reference`);
    cite(`Dimension ${d.id}`, d.refs);
    const chIds = new Set<string>();
    for (const ch of d.channels ?? []) {
      if (chIds.has(ch.id)) err('G-3.3', `Dimension ${d.id}: duplicate channel ${ch.id}`);
      chIds.add(ch.id);
      if (!ch.tips?.high || !ch.tips?.low) err('G-3.6', `Channel ${d.id}/${ch.id} needs tips.high and tips.low`);
    }
  }

  // ------------------------------------------------------------ items
  const values = testSet.response_scale.values;
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const ids = new Set<string>();
  for (const item of testSet.items) {
    const f = formatOf(item);
    if (ids.has(item.id)) err('G-8.1', `Duplicate item id ${item.id}`);
    ids.add(item.id);
    if (!sectionIds.has(item.section)) err('G-5.1', `${item.id}: unknown section "${item.section}"`);
    if (!item.text?.trim()) err('G-4.2', `${item.id}: empty text`);
    if (item.text && item.text.length > RULES.maxItemChars) warn('G-4.2', `${item.id}: ${item.text.length} characters (max ${RULES.maxItemChars})`);
    if (!item.rationale) err('G-4.7', `${item.id}: missing rationale`);
    if (!item.facet) warn('G-3.3', `${item.id}: missing facet`);

    if (isOptionItem(item)) {
      if (!item.options || item.options.length < 2) err('G-4.3', `${item.id}: choice item needs >= 2 options`);
      const dims = itemDimensions(item);
      item.options?.forEach((o, idx) => {
        for (const d of dims) {
          const v = o.scores?.[d];
          if (typeof v !== 'number') err('G-4.3', `${item.id} option ${idx + 1}: missing score for ${d}`);
          else if (v < min || v > max) err('G-4.3', `${item.id} option ${idx + 1}: score ${v} outside scale ${min}-${max}`);
        }
      });
      dims.forEach((d) => !dimIds.has(d) && err('G-3.1', `${item.id}: unknown dimension ${d}`));
    } else {
      if (item.dimension && !dimIds.has(item.dimension)) err('G-3.1', `${item.id}: unknown dimension ${item.dimension}`);
      if (item.dimension && !item.keyed) err('G-4.4', `${item.id}: scored item needs keyed: forward|reverse`);
      if (f === 'bipolar' && (!item.poles || item.poles.length !== 2)) err('G-4.3', `${item.id}: bipolar item needs 2 poles`);
      if (f === 'likert' && item.keyed === 'reverse' && RULES.negations.test(item.text))
        warn('G-4.4', `${item.id}: reverse-keyed item uses a negation; rephrase positively`);
    }
    if (f === 'image_choice') {
      const SCENES = ['room', 'desk', 'lamp', 'window', 'screen'];
      item.options?.forEach((o, idx) => {
        if (!o.image || !SCENES.includes(o.image.scene)) err('G-4.8', `${item.id} option ${idx + 1}: image.scene must be one of ${SCENES.join(', ')}`);
        if (o.image?.cct !== undefined && (o.image.cct < 1667 || o.image.cct > 25000)) err('G-4.8', `${item.id} option ${idx + 1}: cct outside 1667-25000 K`);
        if (o.image?.level !== undefined && ![0, 1, 2].includes(o.image.level)) err('G-4.8', `${item.id} option ${idx + 1}: level must be 0, 1 or 2`);
        if (!o.label) err('G-4.8', `${item.id} option ${idx + 1}: every picture needs a text label (screen readers, colour-vision differences)`);
      });
      // G-4.9: in a brightness x colour-temperature grid, options must differ ONLY along those axes
      const grid = (item.options ?? []).filter((o) => o.image?.cct !== undefined && o.image?.level !== undefined);
      if (grid.length > 1) {
        const walls = grid.map((o) => ({ cct: o.image!.cct!, level: o.image!.level!, hex: lightSetting(o.image!.cct!, o.image!.level!).wall }));
        for (const lvl of [...new Set(walls.map((w) => w.level))]) {
          const Ls = walls.filter((w) => w.level === lvl).map((w) => hexToOklch(w.hex).L);
          if (Math.max(...Ls) - Math.min(...Ls) > 0.01) err('G-4.9', `${item.id}: brightness level ${lvl} is not equally light across colour temperatures`);
        }
        for (const k of [...new Set(walls.map((w) => w.cct))]) {
          const cs = walls.filter((w) => w.cct === k).map((w) => hexToOklch(w.hex));
          if (cs.every((c) => c.C > 0.02)) {
            const hs = cs.map((c) => c.h);
            if (Math.max(...hs) - Math.min(...hs) > 6) err('G-4.9', `${item.id}: ${k} K changes hue across brightness levels`);
          }
        }
        for (let a = 0; a < walls.length; a++)
          for (let b = a + 1; b < walls.length; b++)
            if (deltaEOk(walls[a].hex, walls[b].hex) < 0.04)
              err('G-4.9', `${item.id}: options ${a + 1} and ${b + 1} are too similar to tell apart (Oklab distance < 0.04)`);
      }
    }
    if (item.channel) {
      const ok = itemDimensions(item).some((d) => testSet.dimensions.find((x) => x.id === d)?.channels?.some((c) => c.id === item.channel));
      if (!ok) err('G-3.3', `${item.id}: channel "${item.channel}" is not defined on its dimension`);
    }

    const ev = item.evidence;
    if (!ev || !EVIDENCE.includes(ev.level)) err('G-7.3', `${item.id}: evidence.level must be one of ${EVIDENCE.join(', ')}`);
    else {
      if (ev.level !== 'exploratory' && !ev.refs?.length) err('G-7.3', `${item.id}: ${ev.level} evidence needs at least one reference`);
      if (!ev.basis) err('G-7.3', `${item.id}: evidence.basis is required`);
      if (ev.level === 'exploratory' && itemWeight(content, item) > 0) err('G-7.4', `${item.id}: exploratory items must not be scored (weight 0)`);
    }
    cite(`Item ${item.id}`, ev?.refs);
    if (testSet.meta.status === 'validated' && item.status === 'draft') err('G-8.3', `${item.id}: draft item in a validated test set`);
  }

  // per-dimension coverage, pole balance, channel coverage
  const active = activeItems(content);
  for (const d of testSet.dimensions) {
    const scoredItems = active.filter((i) => itemDimensions(i).includes(d.id) && itemWeight(content, i) > 0);
    if (scoredItems.length < RULES.minScoredItemsPerDimension)
      err('G-4.1', `Dimension ${d.id} has ${scoredItems.length} scored items (min ${RULES.minScoredItemsPerDimension})`);
    const keyedItems = scoredItems.filter((i) => !isOptionItem(i));
    const second = keyedItems.filter((i) => i.keyed === 'reverse').length / (keyedItems.length || 1);
    const [lo, hi] = RULES.poleBalance[d.role] ?? RULES.poleBalance.angle;
    if (second < lo || second > hi)
      warn('G-4.4', `Dimension ${d.id}: ${(second * 100).toFixed(0)}% of items keyed toward "${d.poles[1].name}" (target ${lo * 100}-${hi * 100}%)`);
    for (const ch of d.channels ?? []) {
      const n = scoredItems.filter((i) => i.channel === ch.id).length;
      if (n < RULES.minItemsPerChannel) err('G-4.1', `Channel ${d.id}/${ch.id} has ${n} scored items (min ${RULES.minItemsPerChannel})`);
    }
  }

  for (const c of testSet.attention_checks) {
    if (ids.has(c.id)) err('G-8.1', `Duplicate id ${c.id}`);
    ids.add(c.id);
    if (!values.includes(c.expected_value)) err('G-6.1', `${c.id}: expected value ${c.expected_value} is not on the response scale`);
  }
  if (testSet.attention_checks.length < 1) warn('G-6.1', 'No attention checks defined');
  for (const t of testSet.tasks) cite(`Task ${t.id}`, t.refs);

  // ------------------------------------------------------------ code systems & types
  const codeSystems = [
    { name: 'type_code', module: 'core', cfg: scoring.type_code, types: typeSet.types as { id: string; code: string }[] },
    { name: 'light_code', module: 'light', cfg: scoring.light_code, types: (typeSet.light_types ?? []) as { id: string; code: string }[] },
  ];
  for (const sys of codeSystems) {
    if (!sys.cfg) {
      err('T-2', `scoring.${sys.name} is missing`);
      continue;
    }
    const axes = sys.cfg.axes;
    const axisDefs = axes.map((a) => testSet.dimensions.find((d) => d.id === a));
    axes.forEach((a, i) => {
      const def = axisDefs[i];
      if (!def) err('T-2', `${sys.name} axis ${a} is not a dimension`);
      else if (def.role !== 'axis') err('T-2', `${sys.name} axis ${a} must have role: axis`);
      else if ((def.module ?? 'core') !== sys.module) err('T-2', `${sys.name} axis ${a} must have module: ${sys.module}`);
    });
    testSet.dimensions
      .filter((d) => d.role === 'axis' && (d.module ?? 'core') === sys.module && !axes.includes(d.id))
      .forEach((d) => err('T-2', `Dimension ${d.id} has role axis in module ${sys.module} but is not in ${sys.name}.axes`));
    const codes = new Map<string, string>();
    for (const t of sys.types) {
      if (codes.has(t.code)) err('T-3', `Code ${t.code} is used by both ${codes.get(t.code)} and ${t.id}`);
      codes.set(t.code, t.id);
      if (t.code.length !== axes.length) err('T-3', `${t.id}: code ${t.code} must have ${axes.length} letters`);
      [...t.code].forEach((letter, i) => {
        const def = axisDefs[i];
        if (def && !def.poles.some((p) => p.letter === letter)) err('T-3', `${t.id}: letter ${letter} is not a pole of ${def.id}`);
      });
    }
    const combos = axisDefs.reduce<string[]>((acc, def) => (def ? acc.flatMap((c) => def.poles.map((p) => c + (p.letter ?? '?'))) : acc), ['']);
    for (const c of combos) if (!codes.has(c)) err('T-3', `${sys.name}: no type defined for code ${c}`);
    checkBands(sys.cfg.clarity_bands, `${sys.name}.clarity_bands`, err);
    cite(`scoring.${sys.name}`, sys.cfg.refs);
  }

  // main types: families, mascots, palettes, refs
  const families = new Map(typeSet.families.map((f) => [f.id, f]));
  for (const f of typeSet.families) {
    if (opts.knownMascots && !opts.knownMascots.includes(f.mascot)) err('T-5', `Family ${f.id}: mascot "${f.mascot}" has no illustration`);
    if (!f.refs?.length) err('G-7.5', `Family ${f.id} must cite at least one reference`);
    cite(`Family ${f.id}`, f.refs);
  }
  for (const t of typeSet.types) {
    const fam = families.get(t.family);
    if (!fam) err('T-4', `${t.id}: unknown family ${t.family}`);
    else
      for (const [axis, letter] of Object.entries(fam.letters)) {
        const idx = scoring.type_code.axes.indexOf(axis);
        if (idx < 0 || t.code[idx] !== letter) err('T-4', `${t.id}: code ${t.code} does not match family ${fam.id} (${axis}=${letter})`);
      }
    for (const [k, v] of Object.entries(t.palette ?? {})) if (!HEX.test(v)) err('T-6', `${t.id}: palette.${k} "${v}" is not a #RRGGBB colour`);
    if (t.mascot && opts.knownMascots && !opts.knownMascots.includes(t.mascot)) err('T-5', `${t.id}: mascot "${t.mascot}" has no illustration`);
    if (!t.refs?.length) err('G-7.5', `Type ${t.id} must cite at least one reference`);
    cite(`Type ${t.id}`, t.refs);
  }
  // light types: emblems, palettes, set-up, refs
  for (const t of typeSet.light_types ?? []) {
    if (opts.knownEmblems && !opts.knownEmblems.includes(t.emblem)) err('T-5', `Light type ${t.id}: emblem "${t.emblem}" has no illustration`);
    for (const [k, v] of Object.entries(t.palette ?? {})) if (!HEX.test(v)) err('T-6', `${t.id}: palette.${k} "${v}" is not a #RRGGBB colour`);
    if (!t.setup?.home || !t.setup?.work || !t.setup?.screens) err('T-8', `Light type ${t.id} needs setup.home, setup.work and setup.screens`);
    if (!t.refs?.length) err('G-7.5', `Light type ${t.id} must cite at least one reference`);
    cite(`Light type ${t.id}`, t.refs);
  }

  // ------------------------------------------------------------ palettes (T-6)
  const rules = typeSet.palette_rules;
  if (!rules) err('T-6', 'type-set.yaml needs palette_rules');
  else {
    const same = (a: Record<string, string>, b: Record<string, string>) => Object.keys(b).every((k) => a?.[k]?.toUpperCase() === b[k].toUpperCase());
    const mains = typeSet.types.map((t) => ({ id: t.id, family: t.family, p: mainPalette(rules, t.family, t.code), yaml: t.palette }));
    const lights = (typeSet.light_types ?? []).map((t) => ({ id: t.id, family: 'light', p: lightPalette(rules, t.code), yaml: t.palette }));
    for (const t of [...mains, ...lights]) {
      if (!same(t.yaml as unknown as Record<string, string>, t.p as unknown as Record<string, string>))
        err('T-6', `${t.id}: palette differs from palette_rules; run npm run palettes`);
      for (const prob of checkPalette(rules, t.id, t.p).problems) err('T-6', `${t.id}: ${prob}`);
    }
    for (const group of [...new Set(mains.map((m) => m.family)), 'light']) {
      const set = group === 'light' ? lights : mains.filter((m) => m.family === group);
      const closest = minPairDistance(set);
      if (closest.d < rules.checks.min_delta_e)
        err('T-6', `Palettes ${closest.a} and ${closest.b} are too similar (Oklab distance ${closest.d.toFixed(3)} < ${rules.checks.min_delta_e})`);
    }
  }

  // ------------------------------------------------------------ scoring
  const taskIds = new Set(testSet.tasks.map((t) => t.id));
  const taskWeight = new Map<string, number>();
  for (const c of scoring.task_integration.contributions) {
    if (!taskIds.has(c.task)) err('S-2', `Task contribution references unknown task ${c.task}`);
    if (!dimIds.has(c.dimension)) err('S-2', `Task contribution references unknown dimension ${c.dimension}`);
    const task = testSet.tasks.find((t) => t.id === c.task);
    if (task && !task.metrics.some((m) => m.id === c.metric)) err('S-2', `Task ${c.task} has no metric ${c.metric}`);
    taskWeight.set(c.dimension, (taskWeight.get(c.dimension) ?? 0) + c.weight);
  }
  for (const [d, w] of taskWeight) if (w >= 0.5) err('S-2', `Task weights for ${d} sum to ${w}; must be < 0.5`);
  checkBands(scoring.channel_bands, 'channel_bands', err);
  for (const id of [...Object.keys(scoring.support_note.min_axis_score), ...(scoring.support_note.channel_dimensions ?? [])])
    if (!dimIds.has(id)) err('S-5', `support_note references unknown dimension ${id}`);
  for (const [a, b] of scoring.validity.consistency_pairs.pairs) {
    const ia = testSet.items.find((i) => i.id === a);
    const ib = testSet.items.find((i) => i.id === b);
    if (!ia || !ib) err('S-4', `Consistency pair ${a}/${b} references unknown item`);
    else {
      if (ia.dimension !== ib.dimension) err('S-4', `Consistency pair ${a}/${b} spans two dimensions`);
      if (ia.keyed === ib.keyed) warn('S-4', `Consistency pair ${a}/${b} should be opposite-keyed`);
    }
  }
  cite('scoring.task_integration', scoring.task_integration.refs);
  cite('scoring.validity', scoring.validity.refs);

  for (const k of refKeys) if (!cited.has(k)) warn('G-7.1', `Reference ${k} is never cited`);

  const scored = active.filter((i) => itemWeight(content, i) > 0 && itemDimensions(i).length > 0);
  return {
    errors,
    warnings,
    stats: {
      axes: scoring.type_code.axes.length,
      lightAxes: scoring.light_code?.axes.length ?? 0,
      angles: testSet.dimensions.filter((d) => d.role === 'angle').length,
      types: typeSet.types.length,
      lightTypes: typeSet.light_types?.length ?? 0,
      items: active.length,
      scoredItems: scored.length,
      descriptiveOnly: active.length - scored.length,
      established: active.filter((i) => i.evidence?.level === 'established').length,
      emerging: active.filter((i) => i.evidence?.level === 'emerging').length,
      exploratory: active.filter((i) => i.evidence?.level === 'exploratory').length,
      attentionChecks: testSet.attention_checks.length,
      references: refKeys.size,
    },
  };
}
