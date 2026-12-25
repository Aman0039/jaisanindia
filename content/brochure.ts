/** Structure and copy of the brochure. Product, process and company facts come from the other content files. */
export const PDF_PATH = "/swarajya-brochure.pdf";
/** Name of the file in the visitor's downloads folder. */
export const PDF_FILE_NAME = "Swarajya-Industries-Brochure.pdf";

export type BrochureSpread = { id: string; title: string; /** Fill of the left and right page, used in the page strip. */ tones: [string | null, string | null] };

/** One entry per opening. The first and last are the covers, which are single pages. */
export const brochureSpreads: BrochureSpread[] = [
  { id: "cover", title: "Cover", tones: [null, "var(--pigment)"] },
  { id: "contents", title: "Contents", tones: ["#4B2FA0", "var(--paper)"] },
  { id: "about", title: "Who we are", tones: ["var(--paper)", "var(--ink)"] },
  { id: "masterbatch", title: "How masterbatch works", tones: ["var(--paper)", "var(--paper-deep)"] },
  { id: "colour", title: "Colour", tones: ["linear-gradient(90deg,#F9A11B 0 25%,#C8102E 0 50%,#1F5FA8 0 75%,#2E7D32 0)", "#fff"] },
  { id: "black", title: "Black", tones: ["var(--ink)", "var(--ink)"] },
  { id: "white", title: "White", tones: ["#fff", "#fff"] },
  { id: "additives", title: "Additives and polymers", tones: ["var(--pigment)", "var(--paper)"] },
  { id: "pigments", title: "Pigments", tones: ["#C2185B", "var(--paper)"] },
  { id: "process", title: "Hopper to pellet", tones: ["var(--paper-deep)", "var(--paper-deep)"] },
  { id: "industries", title: "Industries", tones: ["#E4572E", "#1F5FA8"] },
  { id: "quality", title: "Quality", tones: ["var(--pigment)", "var(--paper)"] },
  { id: "grades", title: "Every grade", tones: ["var(--paper)", "var(--paper)"] },
  { id: "order", title: "How to order", tones: ["#cfc6b8", "var(--paper)"] },
  { id: "sample", title: "Ask for a sample", tones: ["var(--pigment)", null] },
];

export const PAGE_COUNT = (brochureSpreads.length - 1) * 2;
export const LAST_SPREAD = brochureSpreads.length - 1;

/** Page index (0 = front cover) to the opening it belongs to, and back. */
export const spreadOfPage = (page: number) => Math.ceil(page / 2);
export const firstPageOfSpread = (spread: number) => Math.max(0, spread * 2 - 1);

/** Folio of an opening as printed on the page: the cover is page 1. */
export function folioOfSpread(spread: number) {
  if (spread === 0) return "1";
  if (spread === LAST_SPREAD) return String(PAGE_COUNT);
  return `${spread * 2}–${spread * 2 + 1}`;
}

export const brochureCopy = {
  coverLine: "Masterbatch and pigments",
  about: {
    title: "Swarajya means self-rule.",
    body: "We formulate, compound and test in Maharashtra, so the people who made your batch are the people who answer for it.",
  },
  masterbatch: {
    title: "A little pellet does all the colouring.",
    body: "Masterbatch is pigment or additive, concentrated in a carrier resin. You add a small share of it to plain polymer at the hopper. The screw melts both, and the colour spreads through the whole part.",
    parts: [
      { name: "Pigment or additive", body: "The colour or the function, broken down until every particle is separate." },
      { name: "Carrier resin", body: "Wraps each particle and melts into the polymer you run." },
    ],
    dose: { title: "How much do you add?", lead: "of the mix is masterbatch", printTitle: "Masterbatch for one tonne of mix", note: "Typical dosage for colour is 1–4%. Your data sheet gives the figure for your part." },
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
    body: "The lower half is your standard. The upper half is a batch that misses it by the difference you choose. We aim for less than 0.5.",
    printBody: "The lower half is your standard. The upper half is a batch that misses it by a colour difference of 0.5. We aim for less than that.",
    note: "Screens differ. The physical plaque is always the standard.",
    proofTitle: "What stands behind a batch",
  },
  grades: {
    masterbatch: "Masterbatch grades",
    pigments: "Pigment grades",
    note: "Sample data. “As required” means the dosage depends on the depth of colour you need.",
  },
  order: {
    title: "From your colour to our batch.",
    steps: [
      { title: "Send the target", body: "A chip, a Pantone or RAL reference, or a finished part." },
      { title: "Approve the plaque", body: "We match it in the polymer you run and mould a plaque for you to sign off." },
      { title: "Try it on your line", body: "Run a trial lot at the recommended dosage before you commit to a batch." },
      { title: "Receive the batch", body: "Bags arrive with a batch number and a certificate of analysis. We keep a retained sample." },
    ],
    askTitle: "Tell us with your request",
    ask: "The polymer and process, the wall or film thickness, and whether the part touches food or lives outdoors.",
  },
  sample: {
    title: "Now send us a colour.",
    body: "A chip, a Pantone or RAL reference, or a finished part. We match it in the polymer you run.",
  },
} as const;
