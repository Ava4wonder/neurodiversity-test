import type { DimensionScore } from '../../engine';
import { dimById, extraAngles } from '../content';

/** Short labels for the extra angles, e.g. "Night owl", "Balanced body signals". */
export function extraLabels(dims: DimensionScore[]): string[] {
  return extraAngles
    .map((def) => {
      const d = dims.find((x) => x.dimensionId === def.id);
      if (!d || d.leaning === null) return null;
      return d.borderline ? `Balanced ${def.name.toLowerCase()}` : def.poles[d.leaning].name;
    })
    .filter((x): x is string => !!x);
}

export const pctToward = (d: DimensionScore) => (d.score === null ? null : Math.round(Math.max(d.score, 100 - d.score)));

export const leanPole = (d: DimensionScore) => (d.leaning === null ? null : dimById.get(d.dimensionId)!.poles[d.leaning]);
