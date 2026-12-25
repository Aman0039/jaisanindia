import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { pigments, type Product } from "@/content/products";
import { cn } from "@/lib/utils";
import { Sample } from "@/components/site/sample-note";
import type { PageProps } from "../../pages/parts";
import { Note, Page, spec } from "./page";

const [organic, mineral, effect, specialty] = pigments;

const Picture = ({ product, className }: { product: Product; className?: string }) => (
  <RenderImage src={product.image} alt={product.imageAlt} tone={product.tone} sizes="(min-width: 960px) 45vw, 90vw" className={cn("flex-1 rounded-none", className)} />
);
const Words = ({ product }: { product: Product }) => (
  <div>
    <h3 className="font-display text-2xl leading-tight tracking-[-0.02em]"><Link href={`/products/${product.slug}`} className="link-draw">{product.name}</Link></h3>
    <p className="mt-2 text-sm leading-normal text-soft">{product.summary}</p>
    <p className="data mt-2 text-sm">Heat stable: {spec(product.specs, "Heat stability").value.replace("Up", "up").replaceAll(" °C", "\u00a0°C")}</p>
  </div>
);

/** Pictures sit low on the left page and high on the right, so the opening steps down across the fold. */
export function PigmentsLow({ folio }: PageProps) {
  return (
    <Page folio={folio} className="[&>.bk-folio]:text-[#fffaf0]">
      <div className="px-12 pt-12 pb-9">
        <h2 className="text-5xl tracking-[-0.04em]">And the pigment on its own.</h2>
        <p className="mt-4 max-w-[46ch] text-soft">If you compound for yourself, take the powder or flake instead.</p>
        <div className="mt-7 grid grid-cols-2 gap-10"><Words product={organic} /><Words product={mineral} /></div>
      </div>
      <div className="flex min-h-[34svh] flex-1 min-[960px]:min-h-0"><Picture product={organic} /><Picture product={mineral} className="[&_img]:object-[62%_50%]" /></div>
    </Page>
  );
}

export function PigmentsHigh({ folio }: PageProps) {
  return (
    <Page folio={folio}>
      <div className="flex h-[58%] shrink-0 max-[960px]:h-[46svh]"><Picture product={effect} /><Picture product={specialty} /></div>
      <div className="flex flex-1 flex-col px-12 pt-9 pb-14">
        <div className="grid grid-cols-2 gap-10"><Words product={effect} /><Words product={specialty} /></div>
        <Note className="mt-auto pt-5 pr-36"><Sample />Ask for the data sheet of the pigment you need.</Note>
      </div>
    </Page>
  );
}
