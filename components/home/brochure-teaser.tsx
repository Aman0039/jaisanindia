import Link from "next/link";
import { Button } from "@/components/ui/button";
import { products } from "@/content/products";
import { BrochureBook } from "./brochure-book";

export function BrochureTeaser() {
  return (
    <section aria-labelledby="brochure-title" className="section group overflow-hidden">
      <div className="shell grid items-center gap-x-8 gap-y-10 lg:grid-cols-12">
        <div className="lg:order-2 lg:col-span-4 lg:col-start-9">
          <h2 id="brochure-title" className="display-md">The whole range, one page at a time.</h2>
          <p className="lede mt-5">Products, technical data, shades and process in a brochure you can leaf through on screen.</p>
          <Button asChild size="lg" className="mt-8"><Link href="/brochure">Open the brochure</Link></Button>
        </div>
        <div className="lg:order-1 lg:col-span-8 lg:col-start-1 lg:row-start-1"><BrochureBook image={products[0].image} tone={products[0].tone} headline={products[0].headline} /></div>
      </div>
    </section>
  );
}
