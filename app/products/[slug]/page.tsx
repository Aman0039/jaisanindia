import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LetdownCalculator } from "@/components/catalogue/calculator/letdown-calculator";
import { BenefitSection } from "@/components/catalogue/products/benefit-section";
import { GradeSection, SpecSection } from "@/components/catalogue/products/product-data";
import { ProductHero } from "@/components/catalogue/products/product-hero";
import { IndustrySection, ProductPager, ShadeSection } from "@/components/catalogue/products/product-related";
import { relatedShades } from "@/components/catalogue/products/related-shades";
import { JsonLd } from "@/components/site/json-ld";
import { companies } from "@/content/companies";
import { getIndustry, type Industry } from "@/content/industries";
import { getProduct, products, type Product } from "@/content/products";
import { site } from "@/content/site";
import { abs, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  return pageMeta({
    title: `${product.name} for plastics`,
    description: `${product.summary} For ${product.polymers.join(", ")}. Grades, dosage and a let-down calculator.`,
    path: `/products/${product.slug}`,
    keywords: product.keywords,
  });
}

const productLd = (product: Product) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  description: product.description,
  image: abs(product.image),
  url: abs(`/products/${product.slug}`),
  category: product.kind === "masterbatch" ? "Masterbatch" : "Pigment",
  brand: { "@type": "Brand", name: site.name },
  manufacturer: companies.map((c) => ({ "@id": abs(`/#${c.id}`) })),
  additionalProperty: product.specs.map(({ label, value }) => ({ "@type": "PropertyValue", name: label, value })),
});

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const at = products.indexOf(product);
  const shades = relatedShades(product.slug);
  const industries = product.industries.map(getIndustry).filter((i): i is Industry => Boolean(i));

  return (
    <>
      <JsonLd data={productLd(product)} />
      <ProductHero product={product} />
      <SpecSection product={product} />
      <BenefitSection product={product} />
      <GradeSection product={product} />
      <section aria-labelledby="calculator" className="on-ink section">
        <div className="shell">
          <h2 id="calculator" className="display-md">How much will you need?</h2>
          <p className="mt-4 mb-12 max-w-[56ch] text-soft md:mb-16">Enter what your machine makes and the dosage. Treat the result as a planning figure; a trial on your line sets the real one.</p>
          <LetdownCalculator grades={product.grades} kind={product.kind} />
        </div>
      </section>
      {shades.length > 0 && <ShadeSection shades={shades} />}
      {industries.length > 0 && <div className={shades.length > 0 ? undefined : "pt-[clamp(5rem,11vw,10rem)]"}><IndustrySection industries={industries} /></div>}
      <ProductPager previous={products[(at - 1 + products.length) % products.length]} next={products[(at + 1) % products.length]} />
    </>
  );
}
