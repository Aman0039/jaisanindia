import type { EditionContent } from "./shared";

const black = "var(--jx-black, #100e0d)", carbon = "var(--jx-carbon, #1a1613)", flame = "var(--jx-flame, #ff5a0a)";

export const jaisan: EditionContent = {
  name: "Jaisan India",
  title: "Jaisan India brochure",
  description: "Three companies at one address in Bhiwandi. Masterbatch, pigments, grades, dosage and how to order, from Jaisan India. Leaf through it on screen or save the PDF.",
  spreads: [
    { id: "cover", title: "Cover", tones: [null, black] },
    { id: "contents", title: "Contents", tones: [flame, black] },
    { id: "group", title: "The group", tones: [black, flame] },
    { id: "address", title: "One address, one Director", tones: [black, carbon] },
    { id: "standard", title: "What we hold to", tones: [black, "var(--pigment)"] },
    { id: "masterbatch", title: "Masterbatch and dosage", tones: [carbon, black] },
    { id: "colour", title: "The colour wall", tones: ["var(--pigment)", black] },
    { id: "black-white", title: "Black and white", tones: [black, "#ffffff"] },
    { id: "additives", title: "Additives", tones: ["#d9a441", black] },
    { id: "pigments", title: "Pigments", tones: ["#c2185b", black] },
    { id: "making", title: "From sack to pellet", tones: [black, black] },
    { id: "industries", title: "Industries and polymers", tones: [carbon, "var(--paper)"] },
    { id: "grades", title: "Every grade", tones: ["var(--paper)", "var(--paper)"] },
    { id: "order", title: "How to order", tones: ["#cfc6b8", black] },
    { id: "contact", title: "Back cover", tones: [black, null] },
  ],
};
