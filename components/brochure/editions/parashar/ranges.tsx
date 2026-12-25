import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { getProduct, type Product } from "@/content/products";
import { Sample } from "@/components/site/sample-note";
import type { PageProps } from "../../pages/parts";
import { dotPath } from "./dots";
import { Plate, SampleNote } from "./plate";

const [colour, black, white, additive] = ["colour", "black", "white", "additive"].map((n) => getProduct(`${n}-masterbatch`)!);

const COLUMNS = 20, PITCH = 20;
const half = (from: number, to: number) => dotPath(Array.from({ length: to - from }, (_, i) => ({ x: ((from + i) % COLUMNS) * PITCH + 10, y: Math.floor((from + i) / COLUMNS) * PITCH + 10 })));

/** Two hundred dots stand for the whole mix, so one dot is half a per cent. */
function DoseDots({ product }: { product: Product }) {
  const dosage = product.specs.find((s) => s.label === "Typical dosage")!.value, [low, high] = dosage.match(/[\d.]+/g)!.map((v) => Number(v) * 2);
  const fill = product.slug === "white-masterbatch" ? "#ffffff" : product.tone;
  return (
    <svg viewBox="0 0 400 200" role="img" aria-label={`Typical dosage ${dosage}`} className="block w-full" fill="none" strokeLinecap="round">
      <path d={half(high, 200)} stroke="#d9d9d5" strokeWidth="5" />
      <path d={half(0, low)} stroke="#141210" strokeWidth="17" />
      <path d={half(low, high)} stroke="#141210" strokeWidth="11" />
      <path d={half(0, low)} stroke={fill} strokeWidth="14.5" />
      <path d={half(low, high)} stroke={fill} strokeWidth="8.5" />
    </svg>
  );
}

/** A strip from a swatch book: picture, name, facts, and the hole for the rivet. */
function Strip({ product }: { product: Product }) {
  const spec = (label: string) => product.specs.find((s) => s.label === label)?.value;
  return (
    <article className="relative flex flex-1 flex-col overflow-hidden rounded-[2.6cqw] bg-background">
      <RenderImage src={product.image} alt={product.imageAlt} tone={product.tone} sizes="(min-width: 960px) 22vw, 45vw" className="min-h-[16cqw] flex-1 rounded-none max-[960px]:min-h-[30vw]" />
      <span aria-hidden="true" className="absolute top-4 left-1/2 size-7 -translate-x-1/2 rounded-full bg-paper-deep" />
      <div className="shrink-0 px-6 pt-5 pb-5">
        <h3 className="text-2xl leading-none tracking-[-0.04em]"><Link href={`/products/${product.slug}`} className="link-draw">{product.name.replace(" Masterbatch", "")}</Link></h3>
        <p className="mt-2.5 min-h-[5.6em] text-sm leading-snug text-soft">{product.summary}</p>
        <div className="mt-3">
          <DoseDots product={product} />
          <p className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3"><span className="data text-3xl leading-none font-medium tracking-[-0.04em]">{spec("Typical dosage")}</span><span className="text-sm text-soft">of the mix</span></p>
          <p className="mt-3 border-t border-line pt-2.5 text-sm leading-snug">For {product.polymers.join(", ")}</p>
        </div>
      </div>
    </article>
  );
}

const frame = "flex h-[31cqw] shrink-0 items-start px-12 pt-12 pb-6 max-[960px]:h-auto";
const strips = "flex min-h-0 flex-1 gap-5 px-12 pb-16";

export function RangesLeft({ folio }: PageProps) {
  return (
    <Plate folio={folio} className="bg-paper-deep">
      <div className={frame}><h2 className="text-5xl">Four ranges of masterbatch.</h2></div>
      <div className={strips}><Strip product={colour} /><Strip product={black} /></div>
    </Plate>
  );
}
export function RangesRight({ folio }: PageProps) {
  return (
    <Plate folio={folio} className="bg-paper-deep">
      <div className={`${frame} justify-between gap-8 max-[960px]:flex-col max-[960px]:gap-2`}>
        <p className="max-w-[36ch] text-sm leading-snug">Each square of 200 dots is your whole mix. The large dots are masterbatch; the smaller ones beside them depend on the grade and the part.</p>
        <SampleNote className="max-w-[14ch] text-right leading-snug max-[960px]:max-w-none max-[960px]:text-left"><Sample />Your data sheet has the figure.</SampleNote>
      </div>
      <div className={strips}><Strip product={white} /><Strip product={additive} /></div>
    </Plate>
  );
}
