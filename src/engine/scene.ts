// Lighting model for the picture items. Colours are computed, not hand-picked,
// so options differ ONLY along the dimension being measured:
//  - Brightness level sets lightness only: a white wall reaches Oklab L
//    LEVEL_L[level], identical for every colour temperature (equal perceived
//    steps).
//  - Colour temperature sets the tint only. Its direction (hue) comes from the
//    physics (black-body chromaticity of the source relative to a neutral
//    4000 K reference, the mired midpoint of 2700-6500 K). Its strength is
//    TINT_C for both warm and cool sources, so "warm" and "cool" are equally
//    far from neutral.
//  - Out-of-gamut colours are pulled toward grey (chroma reduced, hue and
//    lightness kept) instead of being clipped per channel, which would shift hue.
import { hexToOklab, hexToRgb, illuminantGains, linearToSrgb, rgbToHex, srgbToLinear, type RGB } from './color';

export const NEUTRAL_K = 4000;
/** Oklab lightness of a white wall at brightness level 0 (dim), 1 (medium), 2 (bright). */
export const LEVEL_L = [0.5, 0.7, 0.9];
/** Tint strength (Oklab chroma) for a source about 100 mired away from neutral. */
export const TINT_C = 0.06;
export const WALL = '#F3F1EC';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mired = (k: number) => 1e6 / k;

/** Hue (degrees, Oklab) of the tint a source of this colour temperature casts relative to neutral. */
export function tintHue(cct: number): number {
  const g = illuminantGains(cct);
  const n = illuminantGains(NEUTRAL_K);
  const rel = g.map((v, i) => v / n[i]);
  const lin = rel.map((v) => clamp01(0.4 * v / Math.max(...rel))) as RGB;
  const [, a, b] = hexToOklab(rgbToHex(lin.map(linearToSrgb) as RGB));
  return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
}

/** Oklab (a, b) tint vector: physical direction, perceptually equalised strength. */
export function tintVector(cct: number): [number, number] {
  const d = Math.abs(mired(cct) - mired(NEUTRAL_K));
  if (d < 10) return [0, 0];
  const c = TINT_C * Math.min(1, d / 100);
  const h = (tintHue(cct) * Math.PI) / 180;
  return [c * Math.cos(h), c * Math.sin(h)];
}

function oklabToRgbLinear([L, a, b]: RGB): RGB {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** Oklab -> hex, reducing chroma (keeping L and hue) until in sRGB gamut. */
export function oklabToHexGamut([L, a, b]: RGB): string {
  let k = 1;
  for (let i = 0; i < 50; i++) {
    const lin = oklabToRgbLinear([L, a * k, b * k]);
    if (lin.every((v) => v >= -1e-4 && v <= 1 + 1e-4)) return rgbToHex(lin.map((v) => linearToSrgb(clamp01(v))) as RGB);
    k *= 0.92;
  }
  return rgbToHex(oklabToRgbLinear([L, 0, 0]).map((v) => linearToSrgb(clamp01(v))) as RGB);
}

const exposureCache = new Map<number, number>();
/** Neutral exposure that brings the white wall to LEVEL_L[level]. */
export function exposureFor(level: number): number {
  if (exposureCache.has(level)) return exposureCache.get(level)!;
  const wall = hexToRgb(WALL).map(srgbToLinear);
  let lo = 0.01;
  let hi = 3;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const L = hexToOklab(rgbToHex(wall.map((v) => linearToSrgb(clamp01(v * mid))) as RGB))[0];
    if (L < LEVEL_L[level]) lo = mid;
    else hi = mid;
  }
  exposureCache.set(level, (lo + hi) / 2);
  return (lo + hi) / 2;
}

/** A light setting: renders surface colours and gives the colour of the source itself. */
export function lightSetting(cct: number, level: number) {
  const [ta, tb] = tintVector(cct);
  const exposure = exposureFor(level);
  const surface = (hex: string, extra = 1) => {
    const lin = hexToRgb(hex).map((v) => clamp01(srgbToLinear(v) * exposure * extra));
    const [L, a, b] = hexToOklab(rgbToHex(lin.map(linearToSrgb) as RGB));
    // darker surfaces receive proportionally less of the tint (multiplicative light)
    const k = Math.min(1.2, L / LEVEL_L[level]);
    return oklabToHexGamut([L, a + ta * k, b + tb * k]);
  };
  return {
    surface,
    wall: surface(WALL),
    /** emitted light colour (lamp shade, bulb, glow) */
    glow: oklabToHexGamut([0.97, ta * 1.5, tb * 1.5]),
  };
}
