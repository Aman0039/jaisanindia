import { hexToRgb } from "@/lib/color";

/** Where one grain sits, how large it is, and how far it has taken on the pigment (0 = plain resin, 1 = coloured). */
export type Grain = { x: number; y: number; r: number; c: number };
type Place = (i: number, n: number, time: number, out: Grain) => void;

const hash = (i: number, salt: number) => { const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return v - Math.floor(v); };
const bell = (i: number, salt: number) => (hash(i, salt) + hash(i, salt + 1) + hash(i, salt + 2)) / 1.5 - 1;

/** One grain in three is carrier resin until the compounder has wetted it with pigment. */
const isResin = (i: number) => i % 3 === 0;

/** Share of light sent back at each wavelength, drawn from the shade itself. */
export function reflectance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const hump = (u: number, at: number, width: number) => Math.exp(-(((u - at) / width) ** 2));
  return (u: number) => 0.06 + 0.92 * (1 - Math.exp(-2.1 * ((b / 255) * hump(u, 0.12, 0.2) + (g / 255) * hump(u, 0.46, 0.2) + (r / 255) * (u > 0.8 ? 1 : hump(u, 0.8, 0.2)))));
}

/** Six pictures made from the same grains, one per process step. All of them fit a w by h box. */
export function formations(w: number, h: number, hex: string): Place[] {
  const s = Math.min(w, h), cx = w / 2, cy = h / 2;
  const curve = reflectance(hex);

  const powder: Place = (i, _n, time, out) => {
    const across = bell(i, 1), ground = cy + s * 0.3;
    const top = s * 0.56 * Math.exp(-((across / 0.42) ** 2));
    const loose = i % 17 === 0;
    out.x = cx + across * s * 0.62 + (loose ? Math.sin(time * 0.3 + i) * s * 0.02 : 0);
    out.y = loose ? ground - s * (0.2 + 0.55 * hash(i, 8)) + Math.cos(time * 0.4 + i) * s * 0.02 : ground - top * hash(i, 5) ** 0.75;
    out.r = s * (0.0022 + 0.0045 * hash(i, 6) ** 3); out.c = isResin(i) ? 0 : 1;
  };

  const spectrum: Place = (i, n, time, out) => {
    const u = i / n, line = i % 5 < 3;
    const level = curve(u);
    out.x = cx + (u - 0.5) * Math.min(w * 0.94, s * 1.25);
    out.y = cy + s * 0.32 - s * 0.62 * level * (line ? 1 : hash(i, 9) ** 0.6) + (line ? Math.sin(time * 1.2 + u * 14) * s * 0.004 : 0);
    out.r = s * (line ? 0.0062 : 0.0024); out.c = isResin(i) && !line ? 0 : 1;
  };

  const screws: Place = (i, n, time, out) => {
    const u = i / n, second = i % 2 === 0;
    const turn = u * Math.PI * 9 + (second ? Math.PI / 2 : 0) + (i % 4 > 1 ? Math.PI : 0) - time * 1.1;
    const depth = Math.cos(turn), rough = (1 - u) ** 2;
    out.x = cx + (u - 0.5) * w * 1.06;
    out.y = cy + (second ? -1 : 1) * s * 0.125 + Math.sin(turn) * s * 0.17 + (hash(i, 3) - 0.5) * s * (0.03 + 0.12 * rough);
    out.r = s * (0.0055 + 0.0045 * depth) * (1 + rough * 2.2 * hash(i, 4)); out.c = isResin(i) ? Math.min(1, Math.max(0, u * 2 - 0.5)) : 1;
  };

  const STRANDS = 5, thick = s * 0.034, long = s * 0.1, pitch = s * 0.17, cut = w * 0.4;
  const strands: Place = (i, n, time, out) => {
    const row = i % STRANDS, per = Math.floor(n / STRANDS), j = Math.floor(i / STRANDS);
    const solid = Math.floor(per * 0.42), y = cy + (row - (STRANDS - 1) / 2) * s * 0.155;
    out.c = 1; out.r = thick;
    out.y = y;
    if (j < solid) { out.x = (j / solid) * cut - thick; return; }
    const slots = Math.ceil((w - cut) / pitch) + 1, k = (j - solid) % slots, along = Math.floor((j - solid) / slots) / Math.max(1, Math.floor((per - solid) / slots));
    const shift = (time * 0.35 + row * 0.37) % 1;
    out.x = cut - long + (k + shift) * pitch + Math.min(1, along) * (long - thick * 2) + thick * 0.2;
    if (out.x > w + thick) out.r = 0;
  };

  const plaque: Place = (i, n, time, out) => {
    const cols = Math.ceil(Math.sqrt(n)), size = s * 0.74;
    const gx = (i % cols) / (cols - 1), gy = Math.floor(i / cols) / (cols - 1);
    const sweep = ((time * 0.16) % 1.5) - 0.25;
    out.x = cx + (gx - 0.5) * size; out.y = cy + (gy - 0.5) * size;
    out.r = (size / cols) * (0.32 + 0.24 * Math.exp(-(((gx - sweep) / 0.09) ** 2))); out.c = 1;
  };

  const COLS = 6, ROWS = 8;
  const sack: Place = (i, n, _time, out) => {
    const pellets = COLS * ROWS, p = i % pellets, along = Math.floor(i / pellets) / Math.max(1, Math.floor(n / pellets)) - 0.5;
    const row = Math.floor(p / COLS), turn = hash(p, 12) * Math.PI;
    const x = cx + ((p % COLS) - (COLS - 1) / 2 + (row % 2 ? 0.25 : -0.25)) * s * 0.083 + (hash(p, 13) - 0.5) * s * 0.014;
    const y = cy + s * 0.33 - row * s * 0.072 + (hash(p, 14) - 0.5) * s * 0.014;
    out.x = x + Math.cos(turn) * along * s * 0.05; out.y = y + Math.sin(turn) * along * s * 0.05;
    out.r = s * 0.0205; out.c = 1;
  };

  return [powder, spectrum, screws, strands, plaque, sack];
}

/** Outline of the bag in the last picture. */
export function sackPath(w: number, h: number) {
  const s = Math.min(w, h), cx = w / 2, cy = h / 2, half = s * 0.285, top = cy - s * 0.36, bottom = cy + s * 0.385, p = new Path2D();
  p.moveTo(cx - half * 0.94, top);
  p.lineTo(cx + half * 0.94, top);
  p.lineTo(cx + half * 0.9, top + s * 0.05);
  p.bezierCurveTo(cx + half * 1.08, cy - s * 0.1, cx + half * 1.06, cy + s * 0.2, cx + half * 0.98, bottom - s * 0.02);
  p.quadraticCurveTo(cx + half * 0.97, bottom, cx + half * 0.9, bottom);
  p.lineTo(cx - half * 0.9, bottom);
  p.quadraticCurveTo(cx - half * 0.97, bottom, cx - half * 0.98, bottom - s * 0.02);
  p.bezierCurveTo(cx - half * 1.06, cy + s * 0.2, cx - half * 1.08, cy - s * 0.1, cx - half * 0.9, top + s * 0.05);
  p.closePath();
  p.moveTo(cx - half * 0.9, top + s * 0.05);
  p.lineTo(cx + half * 0.9, top + s * 0.05);
  return p;
}
