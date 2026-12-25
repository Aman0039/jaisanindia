import Link from "next/link";
import { Breadcrumbs } from "@/components/site/page-hero";
import { Button } from "@/components/ui/button";
import type { Product } from "@/content/products";
import { cn } from "@/lib/utils";
import { ParallaxImage } from "../parallax-image";
import { bleedStart, solidOnField, toneVars } from "../tone";

export function ProductHero({ product }: { product: Product }) {
  return (
    <header className="pt-[calc(var(--header-h)+1rem)]">
      <div className="shell">
        <Breadcrumbs items={[{ name: "Products", path: "/products" }, { name: product.name, path: `/products/${product.slug}` }]} />
        <h1 className="display-lg mt-8 mb-7 md:mt-10 md:mb-9">{product.name}</h1>
      </div>
      <div className="grid lg:min-h-[min(68svh,46rem)] lg:grid-cols-12">
        <ParallaxImage src={product.image} alt={product.imageAlt} tone={product.tone} sizes="(min-width: 1024px) 60vw, 100vw" eager className="aspect-[5/4] rounded-none sm:aspect-[16/9] lg:order-2 lg:col-span-7 lg:aspect-auto" />
        <div style={toneVars(product.tone)} className={cn("on-pigment flex flex-col justify-between gap-12 py-10 pr-[var(--gutter)] lg:col-span-5 lg:py-12 lg:pr-10", bleedStart)}>
          <p className="display-md max-w-[13ch]">{product.headline}</p>
          <div>
            <p className="max-w-[40ch] text-lg leading-normal">{product.summary}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className={solidOnField}><Link href={`/request-sample?product=${product.slug}`}>Request a sample</Link></Button>
              <Button asChild size="lg" variant="outline"><Link href={`/contact?topic=datasheet&product=${product.slug}`}>Ask for the data sheet</Link></Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
