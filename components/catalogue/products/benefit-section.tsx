import { Reveal } from "@/components/site/reveal";
import type { Product } from "@/content/products";
import { ParallaxImage } from "../parallax-image";

export function BenefitSection({ product }: { product: Product }) {
  return (
    <section aria-labelledby="benefits" className="bg-paper-deep">
      <h2 id="benefits" className="sr-only">Why manufacturers choose it</h2>
      <div className="grid lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ParallaxImage src={product.image} alt="" tone={product.tone} sizes="(min-width: 1024px) 80vw, 180vw" travel={9} className="aspect-[4/3] rounded-none lg:sticky lg:top-0 lg:aspect-auto lg:h-svh" imgClassName="scale-150 origin-[30%_70%]" />
        </div>
        <div className="px-[var(--gutter)] py-20 lg:col-span-6 lg:col-start-7 lg:py-[18svh]">
          <ul className="space-y-20 lg:space-y-[20svh]">
            {product.benefits.map((benefit) => (
              <li key={benefit.title}>
                <Reveal>
                  <h3 className="display-md">{benefit.title}</h3>
                  <p className="lede mt-5 max-w-[42ch]">{benefit.body}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
