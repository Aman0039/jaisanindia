import { Suspense } from "react";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { SampleNote } from "@/components/site/sample-note";
import { MatchBench } from "@/components/studio/match-bench";
import { ShadeDialog } from "@/components/studio/shade-dialog";
import { ShadeLibrary } from "@/components/studio/shade-library";
import { ShadeTable } from "@/components/studio/shade-table";
import { ShortlistTray } from "@/components/studio/shortlist-tray";
import { StudioProvider } from "@/components/studio/studio-context";
import { Button } from "@/components/ui/button";
import { shades } from "@/content/shades";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Colour Studio: find and match a plastic shade",
  description: `Browse ${shades.length} masterbatch shades by family, finish and polymer, match a hex value or a photo with CIEDE2000, compare shades side by side and request moulded samples.`,
  path: "/colour-studio",
  keywords: ["masterbatch colour chart", "plastic colour matching", "masterbatch shade card", "CIEDE2000 colour match", "custom colour masterbatch India"],
});

const plaqueReasons = [
  { term: "Your polymer", detail: "The same pigment looks different in PP and in PET. We mould the plaque in the resin you run." },
  { term: "Your wall thickness", detail: "Translucent shades deepen as the wall gets thicker. A stepped plaque shows you how much." },
  { term: "Your light", detail: "Hold it by the window, in the shop and at home. A good match holds in all three." },
];

export default function ColourStudioPage() {
  return (
    <StudioProvider>
      <PageHero title="Sixty shades to start from" intro="Search the library, match a colour you already have, and save the ones you want to hold as a moulded plaque." crumbs={[{ name: "Colour Studio", path: "/colour-studio" }]} className="pb-10 md:pb-12">
        <Button asChild size="lg"><a href="#match">Match my colour</a></Button>
      </PageHero>
      <ShadeLibrary />
      <MatchBench />

      <div className="shell section">
        <div className="grid gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="display-lg max-w-[12ch]">Choose on screen. Approve on plastic.</h2>
            <p className="lede mt-6 max-w-[40ch]">Every screen shows colour a little differently, so treat these swatches as a guide. The moulded plaque is the standard we match against.</p>
            <Button asChild size="lg" className="mt-8"><Link href="/request-sample">Request a sample</Link></Button>
          </div>
          <dl className="self-end lg:col-span-5 lg:col-start-8">
            {plaqueReasons.map((r) => <div key={r.term} className="border-t border-line py-6"><dt className="display-sm">{r.term}</dt><dd className="mt-2 max-w-[44ch] text-soft">{r.detail}</dd></div>)}
          </dl>
        </div>
        <div className="mt-20 md:mt-28"><ShadeTable /><SampleNote className="mt-4">Sample shade library, to be verified before launch</SampleNote></div>
      </div>

      <Suspense fallback={null}><ShadeDialog /></Suspense>
      <ShortlistTray />
    </StudioProvider>
  );
}
