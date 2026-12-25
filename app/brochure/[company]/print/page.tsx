import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/components/brochure/brochure.css";
import { editionPages } from "@/components/brochure/editions";
import { printCss } from "@/components/brochure/static-css";
import { firstPageOfSpread } from "@/content/brochure";
import { companies, companyBySlug } from "@/content/companies";
import { editions } from "@/content/editions";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ company: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => companies.map((c) => ({ company: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const company = companyBySlug((await params).company);
  if (!company) return {};
  return pageMeta({ sharedCard: true, title: editions[company.id].title, description: `Print version of the ${company.name} brochure.`, path: `${company.brochure.path}/print`, index: false });
}

/** The source of the PDF: the same pages as the book, as A4 landscape openings with full-sheet covers. See scripts/build-brochure-pdf.mjs. */
export default async function BrochurePrintPage({ params }: Props) {
  const company = companyBySlug((await params).company);
  if (!company) notFound();
  const { spreads, title } = editions[company.id], { pages, printFront, printBack } = editionPages[company.id];
  return (
    <>
      <style>{printCss}</style>
      <h1 className="sr-only">{title}: masterbatch and pigments</h1>
      <div className="bk" data-edition={company.id}>
        {spreads.map((spread, i) => {
          const first = firstPageOfSpread(i);
          return (
            <section key={spread.id} id={spread.id} aria-label={spread.title} className="bk-print">
              {i === 0 ? printFront : i === spreads.length - 1 ? printBack : pages.slice(first, first + 2).map((Page, side) => <div key={first + side} className="bk-page"><Page folio={first + side + 1} /></div>)}
            </section>
          );
        })}
      </div>
    </>
  );
}
