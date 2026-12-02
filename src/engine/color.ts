// Colour science used for the picture items and the type palettes.
// - Planckian (black-body) chromaticity: Kim et al. cubic spline approximation
//   of the CIE 1931 Planckian locus, valid 1667-25000 K.
// - sRGB <-> CIE XYZ (D65) per IEC 61966-2-1.
// - Oklab / Oklch (Ottosson 2020) for perceptual lightness, chroma, hue and
//   colour differences (Euclidean distance in Oklab).
// - WCAG 2.x relative luminance and contrast ratio.

export type RGB = [number, number, number];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
}

export function rgbToHex([r, g, b]: RGB): string {
  return '#' + [r, g, b].map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

export const srgbToLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const linearToSrgb = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function linearRgbToXyz([r, g, b]: RGB): RGB {
  return [
    0.4124 * r + 0.3576 * g + 0.1805 * b,
    0.2126 * r + 0.7152 * g + 0.0722 * b,
    0.0193 * r + 0.1192 * g + 0.9505 * b,
  ];
}

export function xyzToLinearRgb([x, y, z]: RGB): RGB {
  return [
    3.2406 * x - 1.5372 * y - 0.4986 * z,
    -0.9689 * x + 1.8758 * y + 0.0415 * z,
    0.0557 * x - 0.204 * y + 1.057 * z,
  ];
}

/** CIE 1931 xy chromaticity of a black-body radiator (Kim et al. cubic spline). */
export function planckianXy(cct: number): [number, number] {
  const T = Math.min(25000, Math.max(1667, cct));
  const x =
    T <= 4000
      ? -0.2661239e9 / T ** 3 - 0.2343589e6 / T ** 2 + 0.8776956e3 / T + 0.17991
      : -3.0258469e9 / T ** 3 + 2.1070379e6 / T ** 2 + 0.2226347e3 / T + 0.24039;
  const y =
    T <= 2222
      ? -1.1063814 * x ** 3 - 1.3481102 * x ** 2 + 2.18555832 * x - 0.20219683
      : T <= 4000
        ? -0.9549476 * x ** 3 - 1.37418593 * x ** 2 + 2.09137015 * x - 0.16748867
        : 3.081758 * x ** 3 - 5.8733867 * x ** 2 + 3.75112997 * x - 0.37001483;
  return [x, y];
}

/**
 * Per-channel multipliers (linear sRGB) that tint a white surface the way a
 * light source of this colour temperature would, relative to the display
 * white (D65). Normalised so the largest channel is 1.
 */
export function illuminantGains(cct: number): RGB {
  const [x, y] = planckianXy(cct);
  const XYZ: RGB = [x / y, 1, (1 - x - y) / y];
  const lin = xyzToLinearRgb(XYZ).map((v) => Math.max(v, 0)) as RGB;
  const m = Math.max(...lin);
  return lin.map((v) => v / m) as RGB;
}

/**
 * Colour of a surface (given as its sRGB colour under neutral light) lit by a
 * source of colour temperature `cct` at relative intensity `exposure`
 * (1 = full). Simple von Kries-style channel scaling in linear light.
 */
export function litSurface(surfaceHex: string, cct: number, exposure: number): string {
  const g = illuminantGains(cct);
  const lin = hexToRgb(surfaceHex).map(srgbToLinear);
  return rgbToHex(lin.map((v, i) => linearToSrgb(clamp01(v * g[i] * exposure))) as RGB);
}

// ---------------------------------------------------------------- Oklab / Oklch
export function hexToOklab(hex: string): RGB {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToLinear([L, a, b]: RGB): RGB {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** Oklch -> sRGB hex, reducing chroma until the colour fits in the sRGB gamut. */
export function oklchToHex(L: number, C: number, hDeg: number): string {
  const h = (hDeg * Math.PI) / 180;
  let c = C;
  for (let i = 0; i < 60; i++) {
    const lin = oklabToLinear([L, c * Math.cos(h), c * Math.sin(h)]);
    if (lin.every((v) => v >= -1e-4 && v <= 1 + 1e-4)) return rgbToHex(lin.map((v) => linearToSrgb(clamp01(v))) as RGB);
    c *= 0.95;
  }
  return rgbToHex(oklabToLinear([L, 0, 0]).map((v) => linearToSrgb(clamp01(v))) as RGB);
}

export function hexToOklch(hex: string): { L: number; C: number; h: number } {
  const [L, a, b] = hexToOklab(hex);
  return { L, C: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}

/** Euclidean colour difference in Oklab (0 = identical; ~0.02 is barely noticeable). */
export function deltaEOk(a: string, b: string): number {
  const p = hexToOklab(a);
  const q = hexToOklab(b);
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

// ---------------------------------------------------------------- WCAG contrast
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
