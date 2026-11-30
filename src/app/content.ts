// The frontend reads the four content files at build time. Edit content/*.yaml,
// not this file.
import testSet from '../../content/test-set.yaml?raw';
import typeSet from '../../content/type-set.yaml?raw';
import scoring from '../../content/scoring.yaml?raw';
import references from '../../content/references.yaml?raw';
import { parseContent } from '../engine';
import type { Dimension, Family, Item, LightTypeDef, Reference, TypeDef } from '../engine';

export const content = parseContent({ testSet, typeSet, scoring, references });

export const dimById = new Map<string, Dimension>(content.testSet.dimensions.map((d) => [d.id, d]));
export const typeById = new Map<string, TypeDef>(content.typeSet.types.map((t) => [t.id, t]));
export const familyById = new Map<string, Family>(content.typeSet.families.map((f) => [f.id, f]));
export const itemById = new Map<string, Item>(content.testSet.items.map((i) => [i.id, i]));
export const refByKey = new Map<string, Reference>(content.references.references.map((r) => [r.key, r]));

export const lightTypeById = new Map<string, LightTypeDef>(content.typeSet.light_types.map((t) => [t.id, t]));

export const axisIds = content.scoring.type_code.axes;
export const axes = axisIds.map((id) => dimById.get(id)!);
/** extra angles of the core profile (not the light module) */
export const extraAngles = content.testSet.dimensions.filter((d) => d.role === 'angle' && (d.module ?? 'core') === 'core');
export const lightAxes = content.scoring.light_code.axes.map((id) => dimById.get(id)!);
export const lightAngles = content.testSet.dimensions.filter((d) => d.role === 'angle' && d.module === 'light');

export const mascotFor = (t: TypeDef) => t.mascot ?? familyById.get(t.family)?.mascot ?? 'turtle';

/** Letter of each axis in a type code, with the pole it stands for. */
export function lettersOf(t: TypeDef) {
  return axes.map((dim, i) => {
    const poleIndex = dim.poles.findIndex((p) => p.letter === t.code[i]) as 0 | 1;
    return { dim, poleIndex, pole: dim.poles[poleIndex] };
  });
}
