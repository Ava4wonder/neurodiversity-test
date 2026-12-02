// Type palettes generated from rules, so each colour encodes the type's letters.
// Rules live in content/type-set.yaml -> palette_rules (Oklch values).
import { contrastRatio, deltaEOk, oklchToHex } from './color';
import type { Palette } from './types';

export interface OklchSpec {
  l: number;
  c: number;
}

export interface PaletteRules {
  main: {
    family_hue: Record<string, number>;
    primary: Record<string, OklchSpec>; // by Change letter (R/O)
    secondary_hue: Record<string, number>; // by People & mood letter (A/B)
    secondary: OklchSpec;
    background: OklchSpec;
    ink: OklchSpec;
  };
  light: {
    hue: Record<string, number>; // by Light colour letter (W/C)
    background: Record<string, OklchSpec>; // by Brightness letter (L/D)
    ink: Record<string, OklchSpec>; // by Brightness letter
    primary_l: Record<string, number>; // by Brightness letter
    secondary_l: Record<string, number>; // by Brightness letter
    chroma: Record<string, { primary: number; secondary: number }>; // by Glare letter (G/H)
  };
  checks: { min_text_contrast: number; min_graphic_contrast: number; min_delta_e: number };
}

/** Main 16 types: family hue (Senses x Stimulation), depth by Change, accent by People & mood. */
export function mainPalette(rules: PaletteRules, familyId: string, code: string): Palette {
  const r = rules.main;
  const hue = r.family_hue[familyId];
  const p = r.primary[code[3]];
  return {
    primary: oklchToHex(p.l, p.c, hue),
    secondary: oklchToHex(r.secondary.l, r.secondary.c, r.secondary_hue[code[2]]),
    background: oklchToHex(r.background.l, r.background.c, hue),
    ink: oklchToHex(r.ink.l, r.ink.c, hue),
  };
}

/** 8 light types: hue by Light colour, light/dark card by Brightness, soft/vivid chroma by Glare & flicker. */
export function lightPalette(rules: PaletteRules, code: string): Palette {
  const r = rules.light;
  const [bright, glare, tone] = code;
  const hue = r.hue[tone];
  const ch = r.chroma[glare];
  return {
    primary: oklchToHex(r.primary_l[bright], ch.primary, hue),
    secondary: oklchToHex(r.secondary_l[bright], ch.secondary, hue),
    background: oklchToHex(r.background[bright].l, r.background[bright].c, hue),
    ink: oklchToHex(r.ink[bright].l, r.ink[bright].c, hue),
  };
}

export interface PaletteCheck {
  id: string;
  textContrast: number;
  graphicContrast: number;
  problems: string[];
}

/** Contrast checks for one palette (WCAG 2.x: text 4.5:1, graphics 3:1). */
export function checkPalette(rules: PaletteRules, id: string, p: Palette): PaletteCheck {
  const textContrast = contrastRatio(p.ink, p.background);
  const graphicContrast = contrastRatio(p.primary, p.background);
  const problems: string[] = [];
  if (textContrast < rules.checks.min_text_contrast) problems.push(`ink/background contrast ${textContrast.toFixed(2)} < ${rules.checks.min_text_contrast}`);
  if (graphicContrast < rules.checks.min_graphic_contrast)
    problems.push(`primary/background contrast ${graphicContrast.toFixed(2)} < ${rules.checks.min_graphic_contrast}`);
  return { id, textContrast, graphicContrast, problems };
}

/**
 * Smallest Oklab difference between any two palettes. Two palettes count as
 * distinct if at least one of their colours (primary, accent, background)
 * differs, since each letter controls one property.
 */
export function minPairDistance(palettes: { id: string; p: Palette }[]) {
  let best = { a: '', b: '', d: Infinity };
  for (let i = 0; i < palettes.length; i++)
    for (let j = i + 1; j < palettes.length; j++) {
      const [x, y] = [palettes[i].p, palettes[j].p];
      const d = Math.max(deltaEOk(x.primary, y.primary), deltaEOk(x.secondary, y.secondary), deltaEOk(x.background, y.background));
      if (d < best.d) best = { a: palettes[i].id, b: palettes[j].id, d };
    }
  return best;
}
