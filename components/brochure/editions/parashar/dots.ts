import { marks } from "@/components/brand/marks";
import { hexToRgb } from "@/lib/color";

export type Dot = { x: number; y: number; r: number; fill: string };

/** The seven dots of the logo, red to violet. */
export const spectrum = marks.parashar.accents.map((a) => a.fill);

const hex = (v: number) => Math.round(v).toString(16).padStart(2, "0");
export function mix(from: string, to: string, t: number) {
  const a = hexToRgb(from), b = hexToRgb(to);
  return `#${hex(a.r + (b.r - a.r) * t)}${hex(a.g + (b.g - a.g) * t)}${hex(a.b + (b.b - a.b) * t)}`;
}

/** A place on the spectrum: 0 is red, 1 is violet. */
export function hueAt(t: number) {
  const at = Math.min(0.9999, Math.max(0, t)) * (spectrum.length - 1), i = Math.floor(at);
  return mix(spectrum[i], spectrum[i + 1], at - i);
}

/** The same "random" numbers on every build. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const bell = (random: () => number) => (random() + random() + random() + random() - 2) / 1.2;

/** Dots of one size and colour as one path: a round line cap on a line of no length is a dot, at about seven bytes each. */
export function dotPath(dots: readonly { x: number; y: number }[]) {
  let d = "", px = 0, py = 0;
  for (const dot of dots) {
    const x = Math.round(dot.x), y = Math.round(dot.y), dy = y - py;
    d += `m${x - px}${dy < 0 ? "" : " "}${dy}h0`;
    px = x; py = y;
  }
  return d.replace(/^m/, "M");
}

export type DotPath = { d: string; fill: string; width: number };
export function dotPaths(dots: readonly Dot[]): DotPath[] {
  const groups = new Map<string, Dot[]>();
  for (const dot of dots) {
    const key = `${dot.fill}/${dot.r}`;
    const group = groups.get(key);
    if (group) group.push(dot); else groups.set(key, [dot]);
  }
  return [...groups.values()].map((g) => ({ d: dotPath(g), fill: g[0].fill, width: g[0].r * 2 }));
}

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** Evenly packed dots in a disc, laid out as a sunflower lays out its seeds. */
export const packed = (count: number, gap: number, from = 0) =>
  Array.from({ length: count }, (_, i) => { const k = i + from, r = gap * Math.sqrt(k + 0.5); return { x: r * Math.cos(k * GOLDEN), y: r * Math.sin(k * GOLDEN), r }; });

type Vortex = { cx: number; cy: number; radius: number; gap: number; hole: number; dust: number; reach: number; arm: number; sweep: number; box: [number, number]; /** Where the words are: left, top, right, bottom. */ words: readonly [number, number, number, number][] };

/** The cover picture: powder drifts in on a long arm and falls into a perfectly ordered disc. */
export function vortex({ cx, cy, radius, gap, hole, dust, reach, arm, sweep, box, words }: Vortex) {
  const random = seeded(2006), HUES = 28;
  const colour = (x: number, y: number) => {
    const turn = (Math.atan2(y, x) / (2 * Math.PI) + 1.4) % 1;
    return hueAt(Math.floor(turn * HUES) / (HUES - 1));
  };
  const inside = (x: number, y: number) => x > -8 && y > -8 && x < box[0] + 8 && y < box[1] + 8 && words.every(([l, t, r, b]) => Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b)) > 12 + random() * 70);
  const ordered: Dot[] = [], loose: Dot[] = [];
  for (const p of packed(Math.round((radius / gap) ** 2) - hole, gap, hole)) {
    const out = p.r / radius, stray = Math.max(0, out - 0.8) * 5;
    const x = cx + p.x + bell(random) * stray * gap * 1.1, y = cy + p.y + bell(random) * stray * gap * 1.1;
    const size = Math.round((0.16 + 0.68 * out ** 1.2 - stray * 0.3 * random()) * gap * 1.5) / 2;
    if (size > 0 && inside(x, y)) ordered.push({ x, y, r: Math.max(0.5, size), fill: colour(p.x, p.y) });
  }
  for (let i = 0; i < dust; i++) {
    const t = random() ** 1.35, spread = bell(random);
    const angle = arm + t * sweep + spread * (0.75 - 0.3 * t), r = radius * (1.02 + t * reach + Math.abs(bell(random)) * 0.13);
    const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
    const size = Math.round((0.7 * (1 - t) * random() + 0.1 + (random() > 0.985 ? 0.6 : 0)) * gap * 1.5) / 2;
    if (inside(cx + x, cy + y)) loose.push({ x: cx + x, y: cy + y, r: Math.max(0.5, size), fill: colour(x, y) });
  }
  return { ordered: dotPaths(ordered), loose: dotPaths(loose) };
}
