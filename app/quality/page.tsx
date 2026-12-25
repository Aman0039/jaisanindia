import Link from "next/link";
import { Closing } from "@/components/company/closing";
import { DeltaExplorer } from "@/components/company/delta-explorer";
import { ProcessDetail } from "@/components/company/process-detail";
import { TestTable } from "@/components/company/test-table";
import { Breadcrumbs } from "@/components/site/page-hero";
import { RenderImage } from "@/components/site/render-image";
import { SampleNote } from "@/components/site/sample-note";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Quality, colour tolerance and how masterbatch is made",
  description: "How masterbatch is sourced, matched, compounded, cut, tested and shipped, what ΔE means, and what you can ask us for.",
  path: "/quality",
  keywords: ["masterbatch quality testing", "delta E colour tolerance", "how masterbatch is made", "masterbatch dispersion test"],
});

const requests = [
  { title: "A plaque in your polymer", body: "The shade moulded in the resin you run. Look at it next to your part, in the light your customer will use." },
  { title: "The numbers behind it", body: "The measured colour, and the ΔE between the plaque and your own standard." },
  { title: "A dosage for your part", body: "Tell us the wall or film thickness and the depth of colour. We suggest a starting figure, and a trial on your line settles it." },
  { title: "Paperwork for a demanding use", body: "For food contact, toys, medical or safety parts, name the rule you have to meet. We will say what exists for that grade and what would have to be arranged." },
];

export default function QualityPage() {
  return (
    <>
      <header className="shell grid gap-x-8 gap-y-12 pt-[calc(var(--header-h)+2rem)] lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-10 lg:col-span-7">
          <Breadcrumbs items={[{ name: "Quality", path: "/quality" }]} />
          <div className="lg:pb-4">
            <h1 className="display-lg max-w-[9ch]">A colour is a number first.</h1>
            <p className="lede mt-8 max-w-[42ch]">We agree with you how close the colour has to be, then work to that number. This page shows how it goes.</p>
            <Button asChild size="lg" variant="outline" className="mt-8"><Link href="#process">See the process</Link></Button>
          </div>
        </div>
        <RenderImage src="/renders/lab-plaques.webp" alt="Moulded colour plaques laid out side by side for comparing" sizes="(min-width: 1024px) 40vw, 100vw" eager className="aspect-[4/3] lg:col-span-5 lg:aspect-[4/5] lg:max-h-[78svh] lg:w-full" />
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
          <h2 id="process-title" className="display-md mb-12 max-w-[20ch] lg:mb-20">Six steps, and what matters at each one</h2>
          <ProcessDetail />
        </div>
      </section>

      <section aria-labelledby="tests-title" className="on-ink section">
        <div className="shell grid gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="tests-title" className="display-md">What can be measured, and why it matters to you</h2>
            <p className="mt-6 max-w-[38ch] text-soft">Agree the ones that matter for your part before the first batch. Few parts need all of them.</p>
            <SampleNote className="mt-6">Sample values, to be replaced from approved data sheets</SampleNote>
          </div>
          <div className="lg:col-span-7 lg:col-start-6"><TestTable /></div>
        </div>
      </section>

      <section aria-labelledby="ask-title" className="section shell">
        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-12">
          <h2 id="ask-title" className="display-lg lg:col-span-7">What you can ask us for</h2>
          <p className="lede lg:col-span-4 lg:col-start-9 lg:self-end">Ask before you order, not after. If we do not have something for a grade, we will tell you so.</p>
        </div>
        <dl className="mt-14 grid gap-x-8 md:grid-cols-2 lg:mt-24">
          {requests.map((r) => (
            <div key={r.title} className="border-t border-line py-8 lg:py-10">
              <dt className="display-sm">{r.title}</dt>
              <dd className="mt-3 max-w-[46ch] text-lg text-soft">{r.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Closing field title="Set the tolerance with us." body="Tell us how close the colour has to be. We will mould a plaque so you can judge it in your own light." />
    </>
  );
}
