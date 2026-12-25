import Link from "next/link";
import { StandingBook } from "@/components/companies/book";
import { JsonLd } from "@/components/site/json-ld";
import { Breadcrumbs } from "@/components/site/page-hero";
import { Button } from "@/components/ui/button";
import { companies, type CompanyId } from "@/content/companies";
import { abs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Masterbatch and pigment brochures",
  description: "Three brochures: Jaisan India, Swarajya Industries and Parashar Colour Chem Industries. Leaf through them on screen or save the PDF.",
  path: "/brochure",
  keywords: ["masterbatch brochure", "masterbatch catalogue PDF", "pigment brochure India"],
});

const about: Record<CompanyId, string> = {
  jaisan: "The group book. All three companies, every range and grade, and how to order.",
  swarajya: "The book of masterbatch: how a pellet works, what it carries and how much to add.",
  parashar: "A colour atlas that starts with dry pigment and ends with the finished shade.",
};

const listLd = {
  "@context": "https://schema.org", "@type": "ItemList", name: "Brochures",
  itemListElement: companies.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: `${c.name} brochure`, url: abs(c.brochure.path) })),
};

export default function BrochureShelf() {
  return (
    <div className="overflow-clip pt-[var(--header-h)]">
      <JsonLd data={listLd} />
      <header className="shell grid items-end gap-x-8 gap-y-6 pt-8 pb-12 lg:grid-cols-12 lg:pb-4">
        <Breadcrumbs items={[{ name: "Brochures", path: "/brochure" }]} className="lg:col-span-12 lg:mb-4" />
        <h1 className="display-lg lg:col-span-7">Three companies, three books.</h1>
        <p className="lede max-w-[38ch] lg:col-span-4 lg:col-start-9 lg:pb-3">Take one off the shelf and leaf through it here, or save it as a PDF to print and pass on.</p>
      </header>
      <ul className="shell isolate grid gap-y-20 pt-4 pb-24 lg:grid-cols-3 lg:grid-rows-[repeat(4,auto)] lg:gap-x-[clamp(2rem,5vw,6rem)] lg:gap-y-0 lg:pt-14 lg:pb-32">
        {companies.map((c) => (
          <li key={c.id} className="group/book lg:row-span-4 lg:grid lg:grid-rows-subgrid">
            {/* The picture opens the book too. Keyboards and screen readers use the button below. */}
            <Link href={c.brochure.path} tabIndex={-1} aria-hidden="true" className="co-ledge mb-14 block lg:mb-16"><StandingBook company={c} className="mx-auto w-[min(70vw,24rem)] lg:mx-0 lg:w-[min(88%,24rem)]" /></Link>
            <h2 className="display-sm lg:self-end">{c.name}</h2>
            <p className="mt-3 max-w-[40ch] text-soft">{about[c.id]}</p>
            <div className="mt-6 flex flex-wrap gap-2.5 *:max-sm:px-5 *:max-sm:text-[0.9375rem]" style={{ "--primary-hover": c.colour, "--primary-hover-foreground": c.onColour } as React.CSSProperties}>
              <Button asChild size="lg"><Link href={c.brochure.path}>Open the brochure<span className="sr-only"> of {c.name}</span></Link></Button>
              <Button asChild size="lg" variant="outline"><a href={c.brochure.pdf} download={c.brochure.fileName}>Save the PDF<span className="sr-only"> of {c.name}</span></a></Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
