import Link from "next/link";
import { catalogueItems } from "@/components/catalogue/products/catalogue-items";
import { ProductExplorer } from "@/components/catalogue/products/product-explorer";
import { solidOnField } from "@/components/catalogue/tone";
import { JsonLd } from "@/components/site/json-ld";
import { PageHero } from "@/components/site/page-hero";
import { Button } from "@/components/ui/button";
import { abs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  sharedCard: true,
  title: "Masterbatch and pigments for plastics",
  description: "Colour, black, white and additive masterbatch, with organic, inorganic, effect and specialty pigments. Filter by the polymer and process you run.",
  path: "/products",
  keywords: ["masterbatch manufacturer India", "colour masterbatch", "black masterbatch", "white masterbatch", "additive masterbatch", "pigments for plastics"],
});

const listLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Masterbatch and pigments",
  itemListElement: catalogueItems.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, url: abs(`/products/${item.slug}`) })),
};

export default function ProductsPage() {
  return (
    <>
      <JsonLd data={listLd} />
      <PageHero title="Pellets for your hopper, pigments for your mix." intro="Four masterbatches and four pigment families. Tell us what you run and the list narrows to what fits." crumbs={[{ name: "Products", path: "/products" }]} />
      <ProductExplorer items={catalogueItems} />
      <section className="on-pigment section">
        <div className="shell grid items-end gap-10 lg:grid-cols-12">
          <h2 className="display-lg lg:col-span-8">Not sure which one you need?</h2>
          <div className="lg:col-span-4">
            <p className="lede max-w-[36ch]">Send the part, the resin and the process. We will suggest a grade and a dosage.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className={solidOnField}><Link href="/request-sample">Request a sample</Link></Button>
              <Button asChild size="lg" variant="outline"><Link href="/contact">Ask a question</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
