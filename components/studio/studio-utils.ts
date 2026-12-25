import type { Finish, Shade, ShadeFamily } from "@/content/shades";
import { deltaE, hexToLab, type Lab } from "@/lib/color";

export type SortKey = "library" | "hue" | "lightness" | "match";
export type Filters = { query: string; families: ShadeFamily[]; finishes: Finish[]; polymers: string[]; foodContact: boolean; outdoor: boolean };
export const noFilters: Filters = { query: "", families: [], finishes: [], polymers: [], foodContact: false, outdoor: false };

export const polymerNames: Record<string, string> = {
  PP: "Polypropylene", PE: "Polyethylene", PET: "Polyester (PET)", ABS: "ABS", PS: "Polystyrene", PA: "Polyamide",
};
export const allPolymers = Object.keys(polymerNames);

export const finishNotes: Record<Finish, string> = {
  Solid: "Opaque, even colour with no visible effect.",
  Translucent: "Lets light through, so it deepens as the wall gets thicker.",
  Pearl: "A soft sheen that shifts as the part turns.",
  Metallic: "Fine flake that brightens where the light strikes.",
  Fluorescent: "Brighter than its surroundings in daylight. A screen cannot show the full effect.",
};

export const countFilters = (f: Filters) => f.families.length + f.finishes.length + f.polymers.length + Number(f.foodContact) + Number(f.outdoor);

export function filterShades(shades: Shade[], f: Filters) {
  const q = f.query.trim().toLowerCase().replace(/^#/, "");
  const compact = q.replace(/[\s-]/g, "");
  return shades.filter((s) =>
    (!q || s.name.toLowerCase().includes(q) || s.family.toLowerCase().includes(q) || s.code.toLowerCase().replace("-", "").includes(compact) || s.hex.slice(1).toLowerCase().startsWith(compact)) &&
    (!f.families.length || f.families.includes(s.family)) &&
    (!f.finishes.length || f.finishes.includes(s.finish)) &&
    f.polymers.every((p) => s.polymers.includes(p)) &&
    (!f.foodContact || s.foodContact) && (!f.outdoor || s.outdoor));
}

const chroma = ({ a, b }: Lab) => Math.hypot(a, b);
/** Hue angle turned so that pinks and reds come first and purples last. */
const hue = ({ a, b }: Lab) => ((Math.atan2(b, a) * 180) / Math.PI + 375) % 360;

export function sortShades(shades: Shade[], key: SortKey, target: string) {
  if (key === "library") return shades;
  if (key === "lightness") return [...shades].sort((x, y) => y.lab.L - x.lab.L);
  if (key === "match") { const lab = hexToLab(target); return [...shades].sort((x, y) => deltaE(lab, x.lab) - deltaE(lab, y.lab)); }
  return [...shades].sort((x, y) => {
    const [nx, ny] = [chroma(x.lab) < 9, chroma(y.lab) < 9];
    if (nx !== ny) return nx ? 1 : -1;
    return nx ? y.lab.L - x.lab.L : hue(x.lab) - hue(y.lab);
  });
}

/** Plain-language reading of a CIEDE2000 difference. */
export function readDifference(d: number): { label: string; detail: string } {
  if (d < 0.5) return { label: "The same to the eye", detail: "Inside the tolerance we hold in production, ΔE 0.5." };
  if (d < 1) return { label: "Practically the same", detail: "Most people cannot tell these apart, even side by side." };
  if (d < 2) return { label: "Very close", detail: "A trained eye can find the difference with the two side by side." };
  if (d < 3.5) return { label: "Close", detail: "Most people see a difference side by side, but not from memory." };
  if (d < 6) return { label: "Similar", detail: "The difference shows at a glance when the two are together." };
  if (d < 12) return { label: "Clearly different", detail: "Nobody would take one for the other." };
  return { label: "A different colour", detail: "These two do not belong to the same match." };
}

/** Along one Lab axis. A red that loses red is "less red", not "greener". */
function hueShift(from: number, to: number, positive: string, negative: string) {
  const [toward, away] = to > from ? [positive, negative] : [negative, positive];
  const leaving = to > from ? from < -12 : from > 12;
  return leaving ? `less ${away}` : `more ${toward}`;
}

/** How `to` differs from `from`: "slightly darker and more yellow". Null when nothing is worth naming. */
export function describeShift(from: Lab, to: Lab): string | null {
  const moves = [
    { size: Math.abs(to.L - from.L), word: to.L > from.L ? "lighter" : "darker", order: 0 },
    { size: Math.abs(to.a - from.a), word: hueShift(from.a, to.a, "red", "green"), order: 1 },
    { size: Math.abs(to.b - from.b), word: hueShift(from.b, to.b, "yellow", "blue"), order: 2 },
  ].filter((m) => m.size >= 0.8).sort((x, y) => y.size - x.size);
  if (!moves.length) return null;
  const words = moves.slice(0, 2).filter((m) => m.size > moves[0].size * 0.3).sort((x, y) => x.order - y.order).map((m) => m.word).join(" and ");
  return moves[0].size < 5 ? `slightly ${words}` : words;
}
