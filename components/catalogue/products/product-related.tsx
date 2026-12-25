import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { Button } from "@/components/ui/button";
import type { Industry } from "@/content/industries";
import type { Product } from "@/content/products";
import type { Shade } from "@/content/shades";
import { cn } from "@/lib/utils";
import { bleedEnd, bleedStart, toneVars } from "../tone";
import { ShadeDrawdown } from "./shade-drawdown";

export function ShadeSection({ shades }: { shades: Shade[] }) {
  return (
    <section aria-labelledby="shades" className="section shell">
      <div className="mb-10 grid gap-6 md:mb-14 lg:grid-cols-12 lg:items-end">
        <h2 id="shades" className="display-md lg:col-span-6">Shades to start from</h2>
        <div className="flex flex-wrap items-end justify-between gap-6 lg:col-span-6">
          <p className="max-w-[40ch] text-soft">Choose one to see this site in it. Screen colours are approximate; the moulded plaque is the standard.</p>
          <Button asChild variant="outline"><Link href="/colour-studio">Open the Colour Studio</Link></Button>
        </div>
      </div>
      <ShadeDrawdown shades={shades} />
    </section>
  );
}

export function IndustrySection({ industries }: { industries: Industry[] }) {
  return (
    <section aria-labelledby="industries" className="shell pb-[clamp(5rem,11vw,10rem)]">
      <h2 id="industries" className="display-md">Where it is used</h2>
      <ul className={cn("mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-14 lg:gap-x-8", industries.length === 3 && "lg:grid-cols-3", industries.length > 3 && "lg:grid-cols-4")}>
        {industries.map((industry, i) => (
          <li key={industry.slug} className={cn(industries.length > 2 && i % 2 === 1 && "lg:pt-16")}>
            <Link href={`/industries/${industry.slug}`} className="group block">
              <RenderImage src={industry.image} alt={industry.imageAlt} tone={industry.tone} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className={cn("aspect-[4/3]", industries.length > 2 && "lg:aspect-[3/4]")} imgClassName="transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.04]" />
              <h3 className="display-sm mt-5"><span className="link-draw">{industry.name}</span></h3>
              <p className="mt-2 max-w-[36ch] text-soft">{industry.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProductPager({ previous, next }: { previous: Product; next: Product }) {
  const panels = [{ product: previous, label: "Previous product", rel: "prev", pad: bleedStart }, { product: next, label: "Next product", rel: "next", pad: cn("md:text-right", bleedEnd) }];
  return (
    <nav aria-label="More products" className="grid md:grid-cols-2">
      {panels.map(({ product, label, rel, pad }) => (
        <Link key={rel} href={`/products/${product.slug}`} rel={rel} style={toneVars(product.tone)} className={cn("on-pigment group flex min-h-56 flex-col justify-end px-[var(--gutter)] py-10 focus-visible:-outline-offset-6 md:min-h-96 md:py-14", pad)}>
          <span>{label}</span>
          <span className="display-md mt-2"><span className="link-draw">{product.name}</span></span>
        </Link>
      ))}
    </nav>
  );
}
