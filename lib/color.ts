/** Small, dependency-free colour science helpers (sRGB, D65). */
export type RGB = { r: number; g: number; b: number };
export type Lab = { L: number; a: number; b: number };

export function normaliseHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(raw)) return `#${[...raw].map((c) => c + c).join("")}`.toUpperCase();
  if (/^[0-9a-f]{6}$/i.test(raw)) return `#${raw}`.toUpperCase();
  return null;
}

export function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

const toLinear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const INK = "#141210";
export const PAPER = "#F5F3EE";

/** Readable text colour to place on top of a given fill. */
export function inkOn(fill: string) {
  const best = contrast(fill, INK) >= contrast(fill, "#FFFFFF") ? INK : "#FFFFFF";
  // A few mid greys and blues miss 4.5:1 with both; pure black always clears it there.
  return contrast(fill, best) >= 4.5 ? best : "#000000";
}

/** Darken (or lighten) a pigment until it is readable as text on the background. */
export function readableOn(hex: string, background: string, ratio = 4.5): string {
  let { r, g, b } = hexToRgb(hex);
  const lightBg = luminance(background) > 0.4;
  let out = hex;
  for (let i = 0; i < 40 && contrast(out, background) < ratio; i++) {
    const step = (v: number) => Math.round(lightBg ? v * 0.93 : v + (255 - v) * 0.08);
    r = step(r); g = step(g); b = step(b);
    out = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }
  return out;
}

export function hexToLab(hex: string): Lab {
  const { r, g, b } = hexToRgb(hex);
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const x = (0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb) / 0.95047;
  const y = 0.2126729 * lr + 0.7151522 * lg + 0.072175 * lb;
  const z = (0.0193339 * lr + 0.119192 * lg + 0.9503041 * lb) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  const [fx, fy, fz] = [f(x), f(y), f(z)];
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

/** CIEDE2000 colour difference. */
export function deltaE(l1: Lab, l2: Lab): number {
  const rad = Math.PI / 180;
  const c1 = Math.hypot(l1.a, l1.b), c2 = Math.hypot(l2.a, l2.b);
  const cBar7 = ((c1 + c2) / 2) ** 7;
  const G = 0.5 * (1 - Math.sqrt(cBar7 / (cBar7 + 25 ** 7)));
  const a1 = (1 + G) * l1.a, a2 = (1 + G) * l2.a;
  const C1 = Math.hypot(a1, l1.b), C2 = Math.hypot(a2, l2.b);
  const hue = (a: number, b: number) => (a === 0 && b === 0 ? 0 : (Math.atan2(b, a) / rad + 360) % 360);
  const h1 = hue(a1, l1.b), h2 = hue(a2, l2.b);
  const dL = l2.L - l1.L, dC = C2 - C1;
  let dh = C1 * C2 === 0 ? 0 : h2 - h1;
  if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin((dh * rad) / 2);
  const LBar = (l1.L + l2.L) / 2, CBar = (C1 + C2) / 2;
  let hBar = h1 + h2;
  if (C1 * C2 !== 0) hBar = Math.abs(h1 - h2) <= 180 ? hBar / 2 : hBar < 360 ? (hBar + 360) / 2 : (hBar - 360) / 2;
  const T = 1 - 0.17 * Math.cos((hBar - 30) * rad) + 0.24 * Math.cos(2 * hBar * rad) + 0.32 * Math.cos((3 * hBar + 6) * rad) - 0.2 * Math.cos((4 * hBar - 63) * rad);
  const SL = 1 + (0.015 * (LBar - 50) ** 2) / Math.sqrt(20 + (LBar - 50) ** 2);
  const SC = 1 + 0.045 * CBar, SH = 1 + 0.015 * CBar * T;
  const RC = 2 * Math.sqrt(CBar ** 7 / (CBar ** 7 + 25 ** 7));
  const RT = -Math.sin(2 * 30 * Math.exp(-(((hBar - 275) / 25) ** 2)) * rad) * RC;
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}

export const formatLab = ({ L, a, b }: Lab) => `${L.toFixed(1)}, ${a.toFixed(1)}, ${b.toFixed(1)}`;
