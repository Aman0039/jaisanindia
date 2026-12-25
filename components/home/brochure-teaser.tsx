import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrochureBooks } from "./brochure-books";

export function BrochureTeaser() {
  return (
    <section aria-labelledby="brochure-title" className="section overflow-hidden">
      <div className="shell grid items-center gap-x-8 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="brochure-title" className="display-md">Three companies, three books.</h2>
          <p className="lede mt-5 max-w-[34ch]">Each one tells its own story, with grades, dosage and shades inside. Turn the pages on screen or save the PDF.</p>
          <Button asChild size="lg" className="mt-8"><Link href="/brochure">See the brochures</Link></Button>
        </div>
        <div className="lg:col-span-8"><BrochureBooks /></div>
      </div>
    </section>
  );
}
