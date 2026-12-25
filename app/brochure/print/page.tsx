import type { Metadata } from "next";
import "@/components/brochure/brochure.css";
import { brochurePages } from "@/components/brochure/pages";
import { PrintBackCover, PrintFrontCover } from "@/components/brochure/pages/print-covers";
import { printCss } from "@/components/brochure/static-css";
import { brochureSpreads, firstPageOfSpread, LAST_SPREAD } from "@/content/brochure";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ sharedCard: true, title: "Masterbatch and pigments brochure", description: "Print version of the Swarajya brochure.", path: "/brochure/print", index: false });

/** The source of the PDF: the same pages as /brochure as A4 landscape openings, with full-sheet covers. See scripts/build-brochure-pdf.mjs. */
export default function BrochurePrintPage() {
  return (
    <>
      <style>{printCss}</style>
      <h1 className="sr-only">Swarajya Industries brochure: masterbatch and pigments</h1>
      <div className="bk">
        {brochureSpreads.map((spread, i) => {
          const first = firstPageOfSpread(i);
          return (
            <section key={spread.id} id={spread.id} aria-label={spread.title} className="bk-print">
              {i === 0 ? <PrintFrontCover /> : i === LAST_SPREAD ? <PrintBackCover /> : brochurePages.slice(first, first + 2).map((page, side) => <div key={first + side} className="bk-page">{page}</div>)}
            </section>
          );
        })}
      </div>
    </>
  );
}
