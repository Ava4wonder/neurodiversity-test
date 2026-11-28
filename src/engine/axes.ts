import type { AxisLetter, Classification, Content, DimensionScore } from './types';

/**
 * Type code from the axis dimensions (MBTI-style).
 *  - letter  = first pole if score >= midpoint, else second pole
 *  - clarity = |score - midpoint| scaled to 0-100; below `borderline_clarity` the
 *              axis is "balanced": letter shown in lower case
 *  - neighbour type = the code with the least-clear axis flipped
 */
export function classifyAxes(content: Content, dims: DimensionScore[]): Classification {
  const cfg = content.scoring.type_code;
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
  const type = content.typeSet.types.find((t) => t.code === code) ?? null;

  // neighbour: flip the least-clear axis
  const weakest = [...letters].sort((a, b) => a.clarity - b.clarity)[0];
  const neighbourCode = letters
    .map((l) => (l === weakest ? dimDef.get(l.dimensionId)!.poles[l.poleIndex === 0 ? 1 : 0].letter : l.letter))
    .join('');
  const neighbour = content.typeSet.types.find((t) => t.code === neighbourCode) ?? null;

  const borderlineCount = letters.filter((l) => l.borderline).length;
  const minClarity = Math.min(...letters.map((l) => l.clarity));
  const confidence =
    borderlineCount === 0 && minClarity >= 50
      ? { id: 'clear', label: 'Clear type' }
      : borderlineCount === 0
        ? { id: 'moderate', label: 'Moderately clear type' }
        : { id: 'balanced', label: `Balanced on ${borderlineCount} angle${borderlineCount > 1 ? 's' : ''}` };

  // gentle support note (no diagnosis): very high sensitivity overall or across many channels
  const sn = content.scoring.support_note;
  const axisHigh = Object.entries(sn.min_axis_score).some(([id, min]) => (byId.get(id)?.score ?? 0) >= min);
  const highChannels = dims.flatMap((d) => d.channels).filter((c) => (c.score ?? 0) >= sn.channel_high_score).length;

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
    supportNote: axisHigh || highChannels >= sn.min_channels_high,
  };
}
