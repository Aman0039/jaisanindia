import { marks } from "@/components/brand/marks";
import { hexToRgb } from "@/lib/color";

export type Dot = { x: number; y: number; r: number; fill: string };
export const spectrum = marks.parashar.accents.map((a) => a.fill);

const mix = (a: string, b: string, t: number) => {
  const from = hexToRgb(a), to = hexToRgb(b), at = (k: "r" | "g" | "b") => Math.round(from[k] + (to[k] - from[k]) * t);
  return `rgb(${at("r")} ${at("g")} ${at("b")})`;
};

/** The size of the drawing, a little taller than wide. The fan opens from a point near the left edge, as the dots do in the mark. */
export const BOX = { w: 100, h: 120 };
const FROM = { x: 0, y: 60 }, STEP = 19;
/** Distance and size of each ring: largest in the middle, fading to powder at both ends. Every other ring sits half a step round. */
const rings = [[27, 3], [40.5, 5.1], [57, 7.6], [73.5, 5.7], [87, 3.8], [97, 2]];

/** The dots of the mark carried on outwards, red at the top to violet at the bottom. */
export const dots: Dot[] = rings.flatMap(([distance, r], ring) => Array.from({ length: ring % 2 ? 6 : 7 }, (_, i) => {
  const at = ring % 2 ? i + 0.5 : i, angle = ((at - 3) * STEP * Math.PI) / 180, low = Math.min(5, Math.floor(at));
  return { x: +(FROM.x + distance * Math.cos(angle)).toFixed(2), y: +(FROM.y + distance * Math.sin(angle)).toFixed(2), r, fill: mix(spectrum[low], spectrum[low + 1], at - low) };
})).filter((d) => d.y - d.r > 0 && d.y + d.r < BOX.h);
