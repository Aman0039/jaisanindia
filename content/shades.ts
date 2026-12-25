import { deltaE, hexToLab, type Lab } from "@/lib/color";

export type ShadeFamily = "Orange" | "Yellow" | "Red" | "Pink" | "Purple" | "Green" | "Blue" | "Teal" | "White" | "Grey and black" | "Brown";
export type Finish = "Solid" | "Translucent" | "Pearl" | "Metallic" | "Fluorescent";
export type Shade = { code: string; name: string; hex: string; family: ShadeFamily; finish: Finish; polymers: string[]; foodContact: boolean; outdoor: boolean; lab: Lab };

type Row = [code: string, name: string, hex: string, family: ShadeFamily, finish: Finish, polymers: string, flags: string];

/** Demo library. Screen values only; the physical plaque is the standard. Flags: f = food contact grade available, o = outdoor grade available. */
const rows: Row[] = [
  ["SWJ-101", "Swarajya Saffron", "#FF6B00", "Orange", "Solid", "PP PE PET ABS", "fo"],
  ["SWJ-102", "Nagpur Orange", "#F58220", "Orange", "Solid", "PP PE PS", "f"],
  ["SWJ-103", "Marigold", "#F9A11B", "Orange", "Solid", "PP PE PET", "fo"],
  ["SWJ-104", "Kiln Ember", "#E4572E", "Orange", "Solid", "PP PE ABS PA", "o"],
  ["SWJ-105", "Apricot Haze", "#F7B787", "Orange", "Translucent", "PP PET", "f"],
  ["SWJ-106", "Signal Orange", "#FF5A1F", "Orange", "Fluorescent", "PP PE PS", ""],
  ["SWJ-201", "Turmeric", "#E3A008", "Yellow", "Solid", "PP PE PET ABS", "fo"],
  ["SWJ-202", "Alphonso", "#FFB81C", "Yellow", "Solid", "PP PE PS", "f"],
  ["SWJ-203", "Gas Line Yellow", "#FFD100", "Yellow", "Solid", "PE PP", "o"],
  ["SWJ-204", "Lemon Peel", "#F4E04D", "Yellow", "Solid", "PP PE PET", "f"],
  ["SWJ-205", "Temple Gold", "#C99A2E", "Yellow", "Metallic", "PP ABS PS", ""],
  ["SWJ-206", "Hi-Vis Lime", "#D7F205", "Yellow", "Fluorescent", "PP PE", ""],
  ["SWJ-301", "Kumkum", "#C8102E", "Red", "Solid", "PP PE PET ABS", "fo"],
  ["SWJ-302", "Chilli", "#DA291C", "Red", "Solid", "PP PE PS", "f"],
  ["SWJ-303", "Laterite", "#9E3A26", "Red", "Solid", "PP PE PA", "o"],
  ["SWJ-304", "Paithani Maroon", "#7A1F3D", "Red", "Solid", "PP PE ABS", "o"],
  ["SWJ-305", "Pomegranate", "#A6192E", "Red", "Translucent", "PET PP", "f"],
  ["SWJ-306", "Garnet Pearl", "#8C2332", "Red", "Pearl", "PP ABS PET", ""],
  ["SWJ-401", "Lotus", "#E75480", "Pink", "Solid", "PP PE PET", "f"],
  ["SWJ-402", "Bougainvillea", "#C2185B", "Pink", "Solid", "PP PE ABS", "f"],
  ["SWJ-403", "Rose Milk", "#F6B7C6", "Pink", "Solid", "PP PE PS", "f"],
  ["SWJ-404", "Blush Pearl", "#EBC4C0", "Pink", "Pearl", "PP PET", ""],
  ["SWJ-405", "Neon Coral", "#FF4F6D", "Pink", "Fluorescent", "PP PE", ""],
  ["SWJ-501", "Paddy", "#5C8A3A", "Green", "Solid", "PP PE", "o"],
  ["SWJ-502", "Neem", "#3F6B35", "Green", "Solid", "PP PE ABS", "o"],
  ["SWJ-503", "Raw Mango", "#9BBF3B", "Green", "Solid", "PP PE PET", "f"],
  ["SWJ-504", "Ghat Forest", "#1F4D3A", "Green", "Solid", "PP PE PA", "o"],
  ["SWJ-505", "Curry Leaf", "#2E7D32", "Green", "Solid", "PP PE PS", "fo"],
  ["SWJ-506", "Bottle Glass", "#3E8E6B", "Green", "Translucent", "PET PP", "f"],
  ["SWJ-507", "Mint Lassi", "#BFE3CF", "Green", "Solid", "PP PE PS", "f"],
  ["SWJ-601", "Mains Blue", "#1F5FA8", "Blue", "Solid", "PE PP", "o"],
  ["SWJ-602", "Indigo Vat", "#27346B", "Blue", "Solid", "PP PE PA", "o"],
  ["SWJ-603", "Monsoon", "#5B7C99", "Blue", "Solid", "PP ABS PS", ""],
  ["SWJ-604", "Arabian Sea", "#0B4F8A", "Blue", "Solid", "PP PE PET ABS", "fo"],
  ["SWJ-605", "Clear Sky", "#7FB7E6", "Blue", "Solid", "PP PE PS", "f"],
  ["SWJ-606", "Water Jar", "#4A9BD9", "Blue", "Translucent", "PET PP", "f"],
  ["SWJ-607", "Peacock Pearl", "#1C5D8C", "Blue", "Pearl", "PP ABS", ""],
  ["SWJ-608", "Ultramarine", "#2A3FBF", "Blue", "Solid", "PP PE ABS", "fo"],
  ["SWJ-651", "Konkan Teal", "#0F7C7C", "Teal", "Solid", "PP PE ABS", "fo"],
  ["SWJ-652", "Lagoon", "#2BB3B1", "Teal", "Solid", "PP PE PS", "f"],
  ["SWJ-653", "Verdigris", "#5E9C92", "Teal", "Solid", "PP ABS", "o"],
  ["SWJ-654", "Sea Glass", "#A9D9D0", "Teal", "Translucent", "PET PP", "f"],
  ["SWJ-701", "Jamun", "#4B2A63", "Purple", "Solid", "PP PE ABS", "f"],
  ["SWJ-702", "Aster", "#7D5BA6", "Purple", "Solid", "PP PE PS", "f"],
  ["SWJ-703", "Lavender Field", "#B9A6D9", "Purple", "Solid", "PP PE", "f"],
  ["SWJ-704", "Amethyst Shift", "#7A6A9C", "Purple", "Pearl", "PP ABS PET", ""],
  ["SWJ-801", "Titanium White", "#F4F5F2", "White", "Solid", "PP PE PET ABS PS", "fo"],
  ["SWJ-802", "Milk Film", "#FAF9F4", "White", "Solid", "PE PP", "f"],
  ["SWJ-803", "Porcelain", "#EDEBE4", "White", "Solid", "ABS PP PS", ""],
  ["SWJ-804", "Khadi", "#E8DFCB", "White", "Solid", "PP PE", "f"],
  ["SWJ-805", "Moonstone Pearl", "#E3E2E6", "White", "Pearl", "PP PET", ""],
  ["SWJ-901", "Carbon Jet", "#121214", "Grey and black", "Solid", "PP PE ABS PA PS", "fo"],
  ["SWJ-902", "Deccan Basalt", "#3B3D40", "Grey and black", "Solid", "PP PE PA", "o"],
  ["SWJ-903", "Graphite", "#54585C", "Grey and black", "Solid", "PP ABS PA", "o"],
  ["SWJ-904", "Cement", "#9A9B97", "Grey and black", "Solid", "PP PE PS", "o"],
  ["SWJ-905", "Mist", "#CFD2D1", "Grey and black", "Solid", "ABS PP PS", ""],
  ["SWJ-906", "Brushed Steel", "#8D9297", "Grey and black", "Metallic", "ABS PP", ""],
  ["SWJ-951", "Teak", "#7B4B2A", "Brown", "Solid", "PP PE", "o"],
  ["SWJ-952", "Jaggery", "#A5642A", "Brown", "Solid", "PP PE PS", "f"],
  ["SWJ-953", "Amber Bottle", "#8A4B14", "Brown", "Translucent", "PET PE", "f"],
];

export const shades: Shade[] = rows.map(([code, name, hex, family, finish, polymers, flags]) => ({
  code, name, hex, family, finish, polymers: polymers.split(" "), foodContact: flags.includes("f"), outdoor: flags.includes("o"), lab: hexToLab(hex),
}));

export const shadeFamilies = [...new Set(shades.map((s) => s.family))];
export const finishes = [...new Set(shades.map((s) => s.finish))];
export const defaultShade = shades[0];
export const getShade = (code: string) => shades.find((s) => s.code === code);

/** Shades offered in the hero picker. */
export const heroShades = ["SWJ-101", "SWJ-201", "SWJ-301", "SWJ-701", "SWJ-604", "SWJ-651", "SWJ-505", "SWJ-901"].map((c) => getShade(c)!);

export function nearestShades(hex: string, count = 6) {
  const target = hexToLab(hex);
  return shades.map((shade) => ({ shade, difference: deltaE(target, shade.lab) })).sort((a, b) => a.difference - b.difference).slice(0, count);
}
