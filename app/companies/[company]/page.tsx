import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ParasharPage } from "@/components/companies/parashar/page";
import { SwarajyaPage } from "@/components/companies/swarajya/page";
import { JsonLd } from "@/components/site/json-ld";
import { companies, companyBySlug, type CompanyId } from "@/content/companies";
import { abs, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ company: string }> };

/** Jaisan India leads the site, so its own page is /about. */
const own = companies.filter((c) => c.path.startsWith("/companies/"));
export const dynamicParams = false;
export const generateStaticParams = () => own.map((c) => ({ company: c.slug }));

const copy: Partial<Record<CompanyId, { title: string; description: string; keywords: string[] }>> = {
  swarajya: {
    title: "Swarajya Industries: masterbatch and pigment",
    description: "Swarajya Industries makes masterbatch and pigment in Bhiwandi, Maharashtra. See the ranges, open the brochure, and call or WhatsApp the Director.",
    keywords: ["Swarajya Industries", "masterbatch manufacturer Bhiwandi", "masterbatch Maharashtra"],
  },
  parashar: {
    title: "Parashar Colour Chem Industries: pigment and masterbatch",
    description: "Parashar Colour Chem Industries makes pigment and masterbatch in Bhiwandi, Maharashtra. See the ranges, open the brochure, and call or WhatsApp the Director.",
    keywords: ["Parashar Colour Chem Industries", "pigment manufacturer Bhiwandi", "pigments for plastics Maharashtra"],
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const company = companyBySlug((await params).company), text = company && copy[company.id];
  return text ? pageMeta({ ...text, path: company.path }) : {};
}

export default async function CompanyPage({ params }: Props) {
  const company = companyBySlug((await params).company);
  if (!company || !copy[company.id]) notFound();
  const Page = company.id === "parashar" ? ParasharPage : SwarajyaPage;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", name: company.name, url: abs(company.path), about: { "@id": abs(`/#${company.id}`) } }} />
      <Page company={company} />
    </>
  );
}
