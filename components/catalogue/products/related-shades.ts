import { getShade, shades, type Shade } from "@/content/shades";

const pick = (...codes: string[]) => codes.map(getShade).filter((s): s is Shade => Boolean(s));

const bySlug: Record<string, Shade[]> = {
  "colour-masterbatch": pick("SWJ-101", "SWJ-201", "SWJ-301", "SWJ-402", "SWJ-701", "SWJ-604", "SWJ-651", "SWJ-505"),
  "black-masterbatch": shades.filter((s) => s.family === "Grey and black" && s.finish === "Solid" && s.lab.L < 40),
  "white-masterbatch": shades.filter((s) => s.family === "White" && s.finish === "Solid"),
  "organic-pigments": pick("SWJ-402", "SWJ-301", "SWJ-103", "SWJ-505", "SWJ-604", "SWJ-702"),
  "inorganic-pigments": pick("SWJ-303", "SWJ-201", "SWJ-952", "SWJ-951", "SWJ-608", "SWJ-904"),
  "effect-pigments": shades.filter((s) => s.finish === "Pearl" || s.finish === "Metallic"),
  "specialty-pigments": shades.filter((s) => s.finish === "Fluorescent"),
};

/** Additives are uncoloured, so they have no shades to show. */
export const relatedShades = (slug: string) => bySlug[slug] ?? [];
