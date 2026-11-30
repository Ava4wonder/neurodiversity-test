import type { AxisLetter, Classification, CodeConfig, Content, DimensionScore } from './types';

interface Coded {
  id: string;
  code: string;
  family?: string;
}

/**
 * Generic letter code (MBTI-style) for one code system.
 *  - letter  = first pole if score >= midpoint, else second pole
 *  - clarity = |score - midpoint| scaled to 0-100; below `borderline_clarity` the
 *              axis is "balanced": letter shown in lower case
 *  - neighbour type = the code with the least-clear axis flipped
 */
export function classifyCode(content: Content, dims: DimensionScore[], cfg: CodeConfig, types: Coded[]): Classification {
  const byId = new Map(dims.map((d) => [d.dimensionId, d]));
  const dimDef = new Map(content.testSet.dimensions.map((d) => [d.id, d]));

  const letters: AxisLetter[] = cfg.axes.map((axisId) => {
    const d = byId.get(axisId);
    const def = dimDef.get(axisId)!;
    const poleIndex: 0 | 1 = d?.leaning ?? 0;
    return {
      dimensionId: axisId,
      letter: def.poles[poleIndex].letter ?? '?',
      poleIndex,
      clarity: d?.clarity ?? 0,
      borderline: d ? d.borderline || d.score === null : true,
    };
  });

  const code = letters.map((l) => l.letter).join('');
  const displayCode = letters.map((l) => (l.borderline ? l.letter.toLowerCase() : l.letter)).join('');
  const type = types.find((t) => t.code === code) ?? null;

  const weakest = [...letters].sort((a, b) => a.clarity - b.clarity)[0];
  const neighbourCode = letters
    .map((l) => (l === weakest ? dimDef.get(l.dimensionId)!.poles[l.poleIndex === 0 ? 1 : 0].letter : l.letter))
    .join('');
  const neighbour = types.find((t) => t.code === neighbourCode) ?? null;

  const borderlineCount = letters.filter((l) => l.borderline).length;
  const minClarity = Math.min(...letters.map((l) => l.clarity));
  const confidence =
    borderlineCount === 0 && minClarity >= 50
      ? { id: 'clear', label: 'Clear type' }
      : borderlineCount === 0
        ? { id: 'moderate', label: 'Moderately clear type' }
        : { id: 'balanced', label: `Balanced on ${borderlineCount} angle${borderlineCount > 1 ? 's' : ''}` };

  return {
    code,
    displayCode,
    letters,
    typeId: type?.id ?? null,
    familyId: type?.family ?? null,
    neighbourTypeId: neighbour?.id ?? null,
    neighbourAxis: weakest?.dimensionId ?? null,
    borderlineCount,
    confidence,
    supportNote: false,
  };
}

/** Main 4-letter sensitivity code, plus the gentle (non-diagnostic) support note. */
export function classifyAxes(content: Content, dims: DimensionScore[]): Classification {
  const cls = classifyCode(content, dims, content.scoring.type_code, content.typeSet.types);
  const sn = content.scoring.support_note;
  const byId = new Map(dims.map((d) => [d.dimensionId, d]));
  const axisHigh = Object.entries(sn.min_axis_score).some(([id, min]) => (byId.get(id)?.score ?? 0) >= min);
  const highChannels = dims
    .filter((d) => (sn.channel_dimensions ?? []).includes(d.dimensionId))
    .flatMap((d) => d.channels)
    .filter((c) => (c.score ?? 0) >= sn.channel_high_score).length;
  return { ...cls, supportNote: axisHigh || highChannels >= sn.min_channels_high };
}

/** 3-letter light code (scoring.light_code -> type-set light_types). */
export function classifyLight(content: Content, dims: DimensionScore[]): Classification {
  return classifyCode(content, dims, content.scoring.light_code, content.typeSet.light_types);
}
