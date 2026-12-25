import { RenderImage } from "@/components/site/render-image";
import { brochureCopy, MINERAL_SAFE } from "@/content/brochure";
import { getProduct, masterbatches, pigments, type Product } from "@/content/products";
import { Sample } from "@/components/site/sample-note";
import { ShadeCard } from "../../live/shade-card";
import { PAGE_IMAGE_SIZES, Sheet, type PageProps } from "../../pages/parts";
import { DoseDial } from "./dial";
import { HeatScale } from "./heat-scale";
import { petalWindow } from "./petals";
import { Remedies } from "./remedies";

const specOf = (p: Product, label: string) => p.specs.find((s) => s.label === label)!.value;
const numbers = (text: string) => (text.match(/[\d.]+/g) ?? []).map(Number);
const colour = getProduct("colour-masterbatch")!, black = getProduct("black-masterbatch")!, white = getProduct("white-masterbatch")!, additive = getProduct("additive-masterbatch")!;

/** Particles in the cut pellet, on a sunflower spiral so they spread evenly. */
const particles = Array.from({ length: 90 }, (_, i) => {
  const a = i * 2.39996, r = 43 * Math.sqrt((i + 0.5) / 90);
  return { x: (60 + Math.cos(a) * r).toFixed(2), y: (50 + Math.sin(a) * r).toFixed(2) };
});

const stages = [
  { title: "The pellet", body: `Usually ${specOf(colour, "Pellet size")}, so it feeds through a hopper like the polymer you already run.`, drawing: <><path d="M36 30v40a24 8 0 0 0 48 0V30" className="jx-line" /><ellipse cx="60" cy="30" rx="24" ry="8" className="jx-line" /><path d="M36 92H42.5M77.5 92H84M36 88v8M84 88v8" className="jx-line" /><text x="60" y="94.8" textAnchor="middle" fontSize="8" fill="var(--soft)" className="data">{specOf(colour, "Pellet size")}</text></> },
  { title: "Cut open", body: "Pigment or additive, broken down until every particle stands apart. Carrier resin holds each one.", drawing: <><circle cx="60" cy="50" r="48" className="jx-line" /><circle cx="60" cy="50" r="45.5" className="jx-line" />{particles.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="1.7" fill="var(--jx-flame)" />)}</> },
  { title: "Your part", body: "The carrier melts into your polymer and the colour runs through the whole wall, not just the skin.", drawing: <><path d="M24 34v38a36 10 0 0 0 72 0V34" fill="var(--jx-flame)" /><ellipse cx="60" cy="34" rx="36" ry="10" fill="#ff8a4d" />{Array.from({ length: 13 }, (_, i) => { const x = 60 - 36 * Math.cos((Math.PI * (i + 1)) / 14), dy = 10 * Math.sin((Math.PI * (i + 1)) / 14); return <path key={i} d={`M${x.toFixed(2)} ${(37 + dy).toFixed(2)}V${(70 + dy).toFixed(2)}`} className="jx-line stroke-(--jx-black) opacity-50" />; })}</> },
];

/** One axis, three stages: the pellet, the cut, the finished part. */
export function Anatomy({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink jx-carbon">
      <div className="bk-pad flex flex-1 flex-col gap-6">
        <h2 className="max-w-[13ch] text-5xl">{brochureCopy.masterbatch.title}</h2>
        <dl className="relative flex flex-1 flex-col">
          <span aria-hidden="true" className="absolute inset-y-0 left-[23%] border-l border-dashed border-line" />
          {stages.map((s) => (
            <div key={s.title} className="relative flex flex-1 flex-col justify-center py-3 pl-[49%] max-[960px]:min-h-[40cqw]">
              <svg viewBox="0 0 120 100" aria-hidden="true" className="absolute inset-y-0 left-0 h-full w-[46%]">{s.drawing}</svg>
              <dt className="jx-thin border-t border-line pt-3 text-2xl">{s.title}</dt>
              <dd className="mt-2 text-sm leading-normal text-soft">{s.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Sheet>
  );
}

const doseRanges = masterbatches.map((p) => { const [low, high] = numbers(specOf(p, "Typical dosage")); return { name: p.name.replace(" Masterbatch", ""), low, high }; });

export function DosePage({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink">
      <div className="bk-pad flex flex-1 flex-col gap-5">
        <h2 className="text-4xl">{brochureCopy.masterbatch.dose.title}</h2>
        <DoseDial ranges={doseRanges} />
        <p className="pr-12 text-xs text-faint"><Sample />Your data sheet gives the figure for your part.</p>
      </div>
    </Sheet>
  );
}

export function ShadePage({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink">
      <div className="bk-pad flex flex-1 flex-col gap-8">
        <h2 className="max-w-[13ch] text-5xl">{colour.headline}</h2>
        <p className="max-w-[46ch] text-soft">{colour.description}</p>
        <div className="mt-auto"><ShadeCard /><p className="mt-2 text-xs text-faint"><Sample>{"The shades are samples. "}</Sample>Yours is matched to the piece you send.</p></div>
      </div>
    </Sheet>
  );
}

const Grades = ({ product }: { product: Product }) => (
  <ul className="mt-auto text-sm">
    {product.grades.map((g) => <li key={g.code} className="data grid grid-cols-[1fr_3fr_auto] gap-4 border-t border-line py-1.5 leading-snug"><strong className="font-medium">{g.code}</strong><span>{g.name}. <span className="text-soft">{g.use}</span></span><span>{g.dosage}</span></li>)}
    <li className="border-t border-line pt-1.5 text-xs text-faint"><Sample />Ask for the data sheet of your grade.</li>
  </ul>
);

/** Black and white face each other like a chessboard: words above and picture below, then the reverse. */
export function BlackPage({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink [&>.bk-folio]:text-white">
      <div className="flex h-1/2 shrink-0 flex-col px-12 pt-12 pb-8 max-[960px]:h-auto max-[960px]:min-h-[50svh]">
        <h2 className="text-[17cqw] leading-[0.85]">Black</h2>
        <p className="my-5 text-base leading-snug text-soft">{black.headline}</p>
        <Grades product={black} />
      </div>
      <RenderImage src={black.image} alt={black.imageAlt} tone={black.tone} sizes={PAGE_IMAGE_SIZES} className="min-h-[40cqw] flex-1 rounded-none" />
    </Sheet>
  );
}

export function WhitePage({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="[--background:#ffffff]">
      <RenderImage src={white.image} alt={white.imageAlt} tone={white.tone} sizes={PAGE_IMAGE_SIZES} className="min-h-[40cqw] flex-1 rounded-none" />
      <div className="flex h-1/2 shrink-0 flex-col px-12 pt-8 pb-14 max-[960px]:h-auto max-[960px]:min-h-[50svh] max-[960px]:pb-16">
        <h2 className="text-[17cqw] leading-[0.85]">White</h2>
        <p className="my-4 text-base leading-snug text-soft">{white.headline}</p>
        <Grades product={white} />
      </div>
    </Sheet>
  );
}

export function AdditiveWindow({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink overflow-hidden">
      <div className="absolute -top-[5cqw] left-[5cqw] aspect-[16.77/32.39] h-[113cqw]" style={{ clipPath: petalWindow }}>
        <RenderImage src={additive.image} alt={additive.imageAlt} tone={additive.tone} sizes="(min-width: 960px) 80vw, 160vw" className="absolute inset-0 rounded-none" />
      </div>
      <div className="relative mt-auto ml-[46%] pr-10 pb-16 max-[960px]:ml-[38%]"><h2 className="text-4xl">{additive.headline}</h2><p className="mt-4 text-sm leading-normal text-soft">{additive.description}</p></div>
    </Sheet>
  );
}

const remedies = brochureCopy.additives.needs.map(({ problem, grade }) => ({ ...additive.grades.find((g) => g.code === grade)!, problem }));

export function AdditivePicker({ folio }: PageProps) {
  const { title } = brochureCopy.additives;
  return (
    <Sheet folio={folio} className="on-ink">
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-4xl">{title}</h2>
        <Remedies remedies={remedies} label={title} />
        <p className="mt-6 pr-12 text-xs text-faint"><Sample />Dosage depends on gauge and climate.</p>
      </div>
    </Sheet>
  );
}

const [organic] = pigments;

export function PigmentCover() {
  return (
    <Sheet className="on-ink overflow-hidden">
      <RenderImage src={organic.image} alt={organic.imageAlt} tone={organic.tone} sizes="(min-width: 960px) 70vw, 200vw" className="absolute inset-0 rounded-none" />
      <h2 className="relative px-12 pt-12 text-5xl text-white">Or take the pigment straight.</h2>
    </Sheet>
  );
}

const heat = pigments.map((p) => {
  const text = specOf(p, "Heat stability"), found = numbers(text);
  return { name: p.name.replace(" Pigments", ""), tone: p.tone, chemistry: p.specs[0].value, heat: text.replaceAll(" °C", "\u00a0°C").replaceAll("–", "\u2060–\u2060").replace(/^(?=\d)/, "Holds to ").replace("Up to", "Holds up to"), sure: text.includes("MMO") ? MINERAL_SAFE : found[0], limit: found.at(-1)!, partly: "Some grades, ask us" };
});

export function PigmentHeat({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink">
      <div className="bk-pad flex flex-1 flex-col gap-4">
        <h2 className="text-4xl">Will it survive your barrel?</h2>
        <HeatScale rows={heat} />
        <p className="pr-12 text-xs text-faint"><Sample />Time in the barrel counts too, so tell us your cycle.</p>
      </div>
    </Sheet>
  );
}
