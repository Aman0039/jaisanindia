import type { EditionContent } from "./shared";

const saffron = "var(--ed-cover)", paper = "var(--ed-paper)", sand = "var(--ed-sand)", ink = "var(--ink)";

export const swarajya: EditionContent = {
  name: "Swarajya Industries",
  title: "Swarajya Industries brochure",
  description: "The Swarajya Industries book of masterbatch: what is inside a pellet, how much to add, every range and grade. Read it on screen or save the PDF.",
  spreads: [
    { id: "cover", title: "Cover", tones: [null, saffron] },
    { id: "contents", title: "Contents", tones: [sand, paper] },
    { id: "name", title: "The name", tones: [saffron, paper] },
    { id: "pellet", title: "The pellet", tones: [sand, paper] },
    { id: "dose", title: "How much to add", tones: [sand, paper] },
    { id: "colour", title: "Colour", tones: [paper, "#ffffff"] },
    { id: "black-and-white", title: "Black and white", tones: [ink, "#ffffff"] },
    { id: "additives", title: "Additives", tones: [sand, saffron] },
    { id: "polymers", title: "Choose by polymer", tones: [sand, paper] },
    { id: "making", title: "From hopper to pellet", tones: [paper, paper] },
    { id: "pigments", title: "Pigments", tones: [paper, paper] },
    { id: "uses", title: "Where it goes", tones: ["#bc3015", paper] },
    { id: "grades", title: "Every grade", tones: [paper, paper] },
    { id: "ordering", title: "How to order", tones: [sand, saffron] },
    { id: "back", title: "Back cover", tones: [saffron, null] },
  ],
};
