import { activeItems, buildQuestionOrder, formatOf, itemDimensions } from '../../engine';
import { gaussian, mulberry32 } from '../../engine/rng';
import { axes, content, lightAxes, lightTypeById, typeById } from '../content';
import { emptySession, type SessionState } from '../state';

/** Latent angle positions (0-100 toward the first pole) for a type, plus random extra angles. */
export function latentForType(typeId: string, rand: () => number, lightTypeId?: string): Record<string, number> {
  const type = typeById.get(typeId)!;
  const latent: Record<string, number> = {};
  content.testSet.dimensions.forEach((d) => (latent[d.id] = 25 + rand() * 50));
  axes.forEach((dim, i) => {
    const toward = dim.poles[0].letter === type.code[i] ? 1 : -1;
    latent[dim.id] = 50 + toward * (18 + rand() * 25);
  });
  const lt = lightTypeId ? lightTypeById.get(lightTypeId) : undefined;
  if (lt)
    lightAxes.forEach((dim, i) => {
      const toward = dim.poles[0].letter === lt.code[i] ? 1 : -1;
      latent[dim.id] = 50 + toward * (18 + rand() * 25);
    });
  return latent;
}

/** Synthetic respondent (for demos and the Lab). */
export function demoSession(typeId: string, seed = 7, lightTypeId?: string): SessionState {
  const rand = mulberry32(seed);
  const latent = latentForType(typeId, rand, lightTypeId);
  const responses: Record<string, number> = {};
  const timings: Record<string, number> = {};
  for (const item of activeItems(content)) {
    timings[item.id] = Math.round(2500 + rand() * 3500);
    if (formatOf(item) === 'choice') {
      let best = 0;
      let bestD = Infinity;
      item.options!.forEach((o, idx) => {
        const d = itemDimensions(item).reduce((s, dim) => s + (o.scores[dim] - (latent[dim] ?? 50) / 25) ** 2, 0);
        if (d < bestD) [best, bestD] = [idx, d];
      });
      responses[item.id] = best;
      continue;
    }
    const l = item.dimension ? latent[item.dimension] : 20 + rand() * 60;
    const k = Math.max(0, Math.min(4, Math.round(l / 25 + gaussian(rand) * 0.5)));
    responses[item.id] = item.keyed === 'reverse' ? 4 - k : k;
  }
  content.testSet.attention_checks.forEach((c) => (responses[c.id] = c.expected_value));
  return {
    ...emptySession(content.testSet.meta.version),
    consent: true,
    responses,
    timings,
    presentedOrder: buildQuestionOrder(content).map((q) => q.id),
    taskSkipped: true,
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
  };
}
