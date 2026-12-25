import type { EditionContent } from "./shared";

const white = "var(--paper)", crimson = "var(--pr-crimson)";

export const parashar: EditionContent = {
  name: "Parashar Colour Chem Industries",
  title: "Parashar Colour Chem Industries brochure",
  description: "Pigment and masterbatch told from the powder up: what a pigment is, how the four families behave in heat and light, a shade atlas, every grade and how to order.",
  spreads: [
    { id: "cover", title: "Cover", tones: [null, "var(--ed-cover)"] },
    { id: "contents", title: "Contents", tones: [white, white] },
    { id: "powder", title: "Powder", tones: ["var(--pr-powder)", crimson] },
    { id: "pigment", title: "What a pigment is", tones: [white, white] },
    { id: "families", title: "Organic and inorganic", tones: [white, white] },
    { id: "effects", title: "Effect and specialty", tones: [white, "var(--ink)"] },
    { id: "heat", title: "Heat and light", tones: [white, white] },
    { id: "pellet", title: "From powder to pellet", tones: [white, white] },
    { id: "masterbatch", title: "Masterbatch ranges", tones: ["var(--paper-deep)", "var(--paper-deep)"] },
    { id: "atlas", title: "The shade atlas", tones: [white, white] },
    { id: "uses", title: "Polymers and industries", tones: [white, white] },
    { id: "difference", title: "Colour difference", tones: [white, white] },
    { id: "grades", title: "Every grade", tones: [white, white] },
    { id: "order", title: "How to order, and contact", tones: [white, crimson] },
    { id: "back", title: "Back cover", tones: ["var(--ed-cover)", null] },
  ],
};
