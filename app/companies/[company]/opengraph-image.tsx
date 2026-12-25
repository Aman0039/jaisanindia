import { notFound } from "next/navigation";
import { companies, companyBySlug, leadCompany } from "@/content/companies";
import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "The company's logo and what it makes: masterbatch and pigment, in Bhiwandi, Maharashtra";
export const size = ogSize;
export const contentType = ogContentType;

export const generateStaticParams = () => companies.filter((c) => c !== leadCompany).map((c) => ({ company: c.slug }));

export default async function Image({ params }: { params: Promise<{ company: string }> }) {
  const company = companyBySlug((await params).company);
  if (!company) notFound();
  return ogCard({ title: company.line, line: "Masterbatch and pigment from Bhiwandi, Maharashtra", company: company.id });
}
