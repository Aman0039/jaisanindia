import Link from "next/link";
import { Closing } from "@/components/company/closing";
import { DeltaExplorer } from "@/components/company/delta-explorer";
import { ProcessDetail } from "@/components/company/process-detail";
import { TestTable } from "@/components/company/test-table";
import { Breadcrumbs } from "@/components/site/page-hero";
import { RenderImage } from "@/components/site/render-image";
import { SampleNote } from "@/components/site/sample-note";
import { Button } from "@/components/ui/button";
import { certifications } from "@/content/company";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Quality, testing and how masterbatch is made",
  description: "How each batch is sourced, matched, compounded, cut, tested and shipped, what ΔE means, and which certificates apply.",
  path: "/quality",
  keywords: ["masterbatch quality testing", "delta E colour tolerance", "how masterbatch is made", "masterbatch dispersion test"],
});

export default function QualityPage() {
  return (
    <>
      <header className="shell grid gap-x-8 gap-y-12 pt-[calc(var(--header-h)+2rem)] lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-10 lg:col-span-7">
          <Breadcrumbs items={[{ name: "Quality", path: "/quality" }]} />
          <div className="lg:pb-4">
            <h1 className="display-lg max-w-[9ch]">A colour is a number first.</h1>
            <p className="lede mt-8 max-w-[42ch]">We agree the tolerance with you, then measure every batch against it before it leaves. This page shows how.</p>
            <Button asChild size="lg" variant="outline" className="mt-8"><Link href="#process">See the process</Link></Button>
          </div>
        </div>
        <RenderImage src="/renders/lab-plaques.webp" alt="Moulded colour plaques laid out for checking in the laboratory" sizes="(min-width: 1024px) 40vw, 100vw" eager className="aspect-[4/3] lg:col-span-5 lg:aspect-[4/5] lg:max-h-[78svh] lg:w-full" />
      </header>

      <section aria-labelledby="delta-title" className="section">
        <div className="shell mb-12 grid gap-6 lg:mb-16 lg:grid-cols-12">
          <h2 id="delta-title" className="display-md lg:col-span-6">Can you see the seam?</h2>
          <p className="text-lg text-soft lg:col-span-5 lg:col-start-8">ΔE, or delta E, is the distance between two colours as an eye would judge it. Zero is identical. The bigger the number, the easier it is to tell two parts apart.</p>
        </div>
        <DeltaExplorer />
      </section>

      <section id="process" aria-labelledby="process-title">
        <RenderImage src="/renders/process-strands.webp" alt="Coloured polymer strands leaving the extruder before they are cut into pellets" sizes="100vw" className="h-[50svh] rounded-none md:h-[80svh]" />
        <div className="shell pt-16 pb-20 lg:pt-28 lg:pb-32">
          <h2 id="process-title" className="display-md mb-12 max-w-[20ch] lg:mb-20">Six steps, and a check at each one</h2>
          <ProcessDetail />
        </div>
      </section>

      <section aria-labelledby="tests-title" className="on-ink section">
        <div className="shell grid gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="tests-title" className="display-md">What we test, and why it matters to you</h2>
            <p className="mt-6 max-w-[38ch] text-soft">The values are typical for the range named. Your own specification is agreed before the first batch.</p>
            <SampleNote className="mt-6">Sample values, to be replaced from approved data sheets</SampleNote>
          </div>
          <div className="lg:col-span-7 lg:col-start-6"><TestTable /></div>
        </div>
      </section>

      <section aria-labelledby="certificates-title" className="section shell">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
          <h2 id="certificates-title" className="display-md">Certificates</h2>
          <p className="text-soft">Need a copy for an audit? <Link href="/contact?topic=general" className="underline underline-offset-4">Ask for it here</Link>.</p>
        </div>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {certifications.map((c) => (
            <li key={c.name} className="border-t border-line py-8 lg:py-12"><h3 className="display-md">{c.name}</h3><p className="mt-4 text-lg text-soft">{c.scope}</p></li>
          ))}
        </ul>
        <SampleNote>Sample certificates. The company has not confirmed that it holds them.</SampleNote>
      </section>

      <Closing field title="Set the tolerance with us." body="Tell us how close the colour has to be. We will mould a plaque so you can judge it in your own light." />
    </>
  );
}
