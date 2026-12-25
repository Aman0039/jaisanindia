import { shades, type Shade } from "@/content/shades";
import { deltaE, hexToLab } from "@/lib/color";
import { mix } from "./dots";

export type Place = { code: string; x: number; y: number };
/** Width of a swatch on the plane, in per cent of the plane. */
export const SWATCH = 7.4;

/** Every shade at its a* and b* values, then nudged until no two swatches overlap. Per cent of a square, neutral grey near the middle. */
export function placeShades(): { places: Place[]; origin: { x: number; y: number } } {
  const as = shades.map((s) => s.lab.a), bs = shades.map((s) => s.lab.b);
  const [aMin, aMax, bMin, bMax] = [Math.min(...as), Math.max(...as), Math.min(...bs), Math.max(...bs)];
  const scale = (100 - SWATCH * 1.6 - 9) / Math.max(aMax - aMin, bMax - bMin);
  const toX = (a: number) => 50 + (a - (aMin + aMax) / 2) * scale, toY = (b: number) => 50 - (b - (bMin + bMax) / 2) * scale;
  const at = shades.map((s, i) => ({ code: s.code, x: toX(s.lab.a) + (i % 3) * 0.01, y: toY(s.lab.b) + (i % 5) * 0.01 }));
  const gap = SWATCH * 1.05, edge = SWATCH / 2 + 0.6;
  for (let round = 0; round < 400; round++) {
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
      const dx = at[j].x - at[i].x, dy = at[j].y - at[i].y, d = Math.hypot(dx, dy) || 0.01;
      if (d >= gap) continue;
      const push = (gap - d) / 2 / d;
      at[i].x -= dx * push; at[i].y -= dy * push; at[j].x += dx * push; at[j].y += dy * push;
    }
    for (const p of at) { p.x = Math.min(100 - edge, Math.max(edge, p.x)); p.y = Math.min(100 - edge, Math.max(edge, p.y)); }
  }
  const two = (v: number) => Math.round(v * 100) / 100;
  return { places: at.map((p) => ({ code: p.code, x: two(p.x), y: two(p.y) })), origin: { x: two(toX(0)), y: two(toY(0)) } };
}

const hue = (s: Shade) => (Math.atan2(s.lab.b, s.lab.a) * 180) / Math.PI;
const chroma = (s: Shade) => Math.hypot(s.lab.a, s.lab.b);
/** Reds first and round to violet, then the whites, greys and black from light to dark. Also the order of the arrow keys. */
export const byHue = [...shades].sort((p, q) => {
  const neutralP = chroma(p) < 12, neutralQ = chroma(q) < 12;
  if (neutralP !== neutralQ) return neutralP ? 1 : -1;
  return neutralP ? q.lab.L - p.lab.L : ((hue(p) + 375) % 360) - ((hue(q) + 375) % 360);
});

/** The same colour, moved towards black (towards white if it is very dark) until it is `difference` away. */
export function missBy(hex: string, difference: number) {
  const lab = hexToLab(hex), goal = lab.L < 35 ? "#FFFFFF" : "#000000";
  let best = hex, gap = Infinity;
  for (let t = 0; t < 0.4; t += 0.002) {
    const candidate = mix(hex, goal, t), error = Math.abs(deltaE(lab, hexToLab(candidate)) - difference);
    if (error < gap) { best = candidate; gap = error; }
  }
  return best;
}
