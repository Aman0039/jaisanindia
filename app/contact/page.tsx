import { Suspense } from "react";
import Link from "next/link";
import { ContactCard } from "@/components/companies/contact-card";
import { ContactForm } from "@/components/forms/contact-form";
import { FormFallback } from "@/components/forms/form-fallback";
import { Breadcrumbs } from "@/components/site/page-hero";
import { addressLines, companies, director, mapHref } from "@/content/companies";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact Jaisan India, Swarajya and Parashar",
  description: "Call, WhatsApp, email or write to Jaisan India, Swarajya Industries or Parashar Colour Chem Industries in Bhiwandi about masterbatch and pigments.",
  path: "/contact",
  keywords: ["masterbatch supplier contact", "masterbatch manufacturer Bhiwandi", "pigment supplier Maharashtra"],
});

export default function ContactPage() {
  return (
    <div className="overflow-clip pt-[var(--header-h)]">
      <header className="shell grid items-end gap-x-8 gap-y-7 pt-6 pb-10 md:pt-8 lg:grid-cols-12 lg:pb-12">
        <Breadcrumbs items={[{ name: "Contact", path: "/contact" }]} className="lg:col-span-12" />
        <h1 className="display-lg lg:col-span-8 lg:text-[clamp(4rem,6.4vw,6rem)]">Ask the people who make it.</h1>
        <p className="lede max-w-[34ch] lg:col-span-4 lg:pb-2">Call or write to any of the three. {director.name}, {director.role}, answers for all of them.</p>
      </header>

      <ul className="shell grid gap-3 lg:grid-cols-3 lg:gap-4">{companies.map((c) => <li key={c.id} className="grid"><ContactCard company={c} /></li>)}</ul>

      <div className="shell grid gap-x-8 gap-y-14 pt-20 pb-24 lg:grid-cols-12 lg:pt-32 lg:pb-32">
        <div className="lg:col-span-8 xl:col-span-7">
          <Suspense fallback={<FormFallback />}><ContactForm /></Suspense>
          <p className="mt-10 text-soft">Need pellets to test? <Link href="/request-sample" className="underline underline-offset-4">Request a sample</Link> instead, so we have what we need to make it.</p>
        </div>
        <aside aria-labelledby="visit-title" className="lg:col-span-4 lg:col-start-9">
          <div className="border-t border-line pt-6 lg:sticky lg:top-28">
            <h2 id="visit-title" className="display-sm">One address for all three</h2>
            <address className="mt-5 text-lg text-soft not-italic">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
            <a href={mapHref} target="_blank" rel="noopener" className="link-draw mt-5 inline-block py-1 text-lg">Open the map</a>
            <p className="mt-10 border-t border-line pt-6 text-lg">{director.name}<span className="block text-soft">{director.role}</span></p>
          </div>
        </aside>
      </div>
    </div>
  );
}
