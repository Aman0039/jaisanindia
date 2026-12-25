import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/components/brochure/brochure.css";
import { Book } from "@/components/brochure/book/book";
import { editionPages } from "@/components/brochure/editions";
import { noScriptCss } from "@/components/brochure/static-css";
import { JsonLd } from "@/components/site/json-ld";
import { companies, companyBySlug } from "@/content/companies";
import { editions } from "@/content/editions";
import { abs, breadcrumbLd, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ company: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => companies.map((c) => ({ company: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const company = companyBySlug((await params).company);
  if (!company) return {};
  const { title, description } = editions[company.id];
  return pageMeta({ title, description, path: company.brochure.path, keywords: ["masterbatch brochure", "masterbatch catalogue PDF", "pigment brochure India"] });
}

export default async function BrochurePage({ params }: Props) {
  const company = companyBySlug((await params).company);
  if (!company) notFound();
  const { title, description } = editions[company.id];
  return (
    <>
      <noscript><style>{noScriptCss}</style></noscript>
      <JsonLd data={[
        breadcrumbLd([{ name: "Home", path: "/" }, { name: "Brochures", path: "/brochure" }, { name: company.name, path: company.brochure.path }]),
        { "@context": "https://schema.org", "@type": "DigitalDocument", name: title, description, url: abs(company.brochure.path), inLanguage: "en-IN", publisher: { "@id": abs(`/#${company.id}`) }, encoding: { "@type": "MediaObject", contentUrl: abs(company.brochure.pdf), encodingFormat: "application/pdf" } },
      ]} />
      <h1 className="sr-only">{title}: masterbatch and pigments</h1>
      <Book edition={company.id} pages={editionPages[company.id].pages.map((Page, i) => <Page key={i} folio={i + 1} />)} />
    </>
  );
}
