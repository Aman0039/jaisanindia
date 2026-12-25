import { isLive } from "./site";

/** Page maths and copy shared by the three brochures. What differs is in content/editions. */
export type BrochureSpread = { id: string; title: string; /** Fill of the left and right page, used in the page strip. */ tones: [string | null, string | null] };

/** One entry per opening. The first and last are the covers, which are single pages. */
export const pageCountOf = (spreads: readonly BrochureSpread[]) => (spreads.length - 1) * 2;

/** Degrees Celsius up to which every mineral pigment holds. Yellow iron oxide is the first to turn; red oxide, ultramarine and mixed metal oxides go much further. */
export const MINERAL_SAFE = 180;

/** Page index (0 = front cover) to the opening it belongs to, and back. */
export const spreadOfPage = (page: number) => Math.ceil(page / 2);
export const firstPageOfSpread = (spread: number) => Math.max(0, spread * 2 - 1);

/** Folio of an opening as printed on the page: the cover is page 1. */
export function folioOfSpread(spread: number, spreads: readonly BrochureSpread[]) {
  if (spread === 0) return "1";
  if (spread === spreads.length - 1) return String(pageCountOf(spreads));
  return `${spread * 2}–${spread * 2 + 1}`;
}

export const brochureCopy = {
  masterbatch: {
    title: "A little pellet does all the colouring.",
    body: "Masterbatch is pigment or additive, concentrated in a carrier resin. You add a small share of it to plain polymer at the hopper. The screw melts both, and the colour spreads through the whole part.",
    parts: [
      { name: "Pigment or additive", body: "The colour or the function, broken down until every particle is separate." },
      { name: "Carrier resin", body: "Wraps each particle and melts into the polymer you run." },
    ],
    dose: { title: "How much do you add?", lead: "of the mix is masterbatch", printTitle: "Masterbatch for one tonne of mix", note: "Typical dosage for colour is 1–5%. Your data sheet gives the figure for your part." },
  },
  additives: {
    title: "What is going wrong on your line?",
    needs: [
      { problem: "It turns brittle in the sun", grade: "SA-100" },
      { problem: "Film sticks on the packing line", grade: "SA-200" },
      { problem: "It holds a static charge", grade: "SA-300" },
      { problem: "Conduit must resist flame", grade: "SA-400" },
    ],
  },
  polymers: { title: "Which range suits your polymer?", body: "Pick the resin you run." },
  pigments: { title: "Straight pigment, for people who do their own compounding." },
  process: { title: "Six steps from sack to pellet.", body: "Choose a step to see where it happens on the line." },
  industries: { title: "Six industries, one standard." },
  quality: {
    title: "Can you see the join?",
    body: "The lower half is your standard. The upper half is a batch that misses it by the difference you choose. The lower the number, the closer the match.",
    printBody: "The lower half is your standard. The upper half is a batch that misses it by a colour difference of 0.5. Agree your own limit with us before the first batch.",
    note: "Screens differ. The physical plaque is always the standard.",
  },
  grades: {
    masterbatch: "Masterbatch grades",
    pigments: "Pigment grades",
    note: `${isLive ? "" : "Sample data. "}“As required” means the dosage depends on the depth of colour you need.`,
  },
  order: {
    title: "From your colour to our batch.",
    steps: [
      { title: "Send the target", body: "A chip, a Pantone or RAL reference, or a finished part." },
      { title: "Approve the plaque", body: "We match it in the polymer you run and mould a plaque for you to sign off." },
      { title: "Try it on your line", body: "Run a trial lot at the recommended dosage before you commit to a batch." },
      { title: "Receive the batch", body: "Bags arrive labelled with the grade and batch number, so a repeat order starts from the same recipe." },
    ],
    askTitle: "Tell us with your request",
    ask: "The polymer and process, the wall or film thickness, and whether the part touches food or lives outdoors.",
  },
} as const;
