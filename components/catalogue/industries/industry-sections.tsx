import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import type { Industry } from "@/content/industries";
import type { Product } from "@/content/products";
import { ParallaxImage } from "../parallax-image";
import { toneVars } from "../tone";

export function IndustryIntro({ industry }: { industry: Industry }) {
  return (
    <section aria-label="Overview" className="section shell">
      <p className="display-md lg:ml-auto lg:max-w-[26ch]">{industry.description}</p>
    </section>
  );
}

/** Large typographic rows, so the list reads as a recommendation rather than another product grid. */
export function RecommendedProducts({ products }: { products: Product[] }) {
  return (
    <section aria-labelledby="recommended" className="section">
      <div className="shell">
        <h2 id="recommended" className="display-sm text-soft">What we would send you</h2>
        <ul className="mt-8 md:mt-12">
          {products.map((product) => (
            <li key={product.slug} className="border-t border-line last:border-b">
              <Link href={`/products/${product.slug}`} className="group grid grid-cols-[1fr_6.5rem] items-center gap-x-5 gap-y-2 py-6 md:grid-cols-12 md:gap-8 md:py-7">
                <h3 className="display-md transition-transform duration-500 ease-soft md:col-span-6 md:group-hover:translate-x-4">{product.name}</h3>
                <p className="text-soft max-md:col-span-2 max-md:row-start-2 md:col-span-3">{product.summary}</p>
                <RenderImage src={product.image} alt="" tone={product.tone} sizes="(min-width: 768px) 25vw, 7rem" className="aspect-[4/3] md:col-span-3 md:aspect-[5/2]" imgClassName="transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.06]" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function NextIndustry({ industry }: { industry: Industry }) {
  return (
    <nav aria-label="Next industry">
      <Link href={`/industries/${industry.slug}`} style={toneVars(industry.tone)} className="on-pigment group block focus-visible:-outline-offset-8">
        <div className="shell pt-12 pb-8 md:pt-16 md:pb-10">
          <span className="text-lg">Next industry</span>
          <span className="display-lg mt-3 block"><span className="link-draw">{industry.name}</span></span>
        </div>
        <ParallaxImage src={industry.image} alt="" tone={industry.tone} sizes="100vw" className="aspect-[4/3] rounded-none md:aspect-[21/9]" />
      </Link>
    </nav>
  );
}
