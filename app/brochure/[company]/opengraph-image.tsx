import { notFound } from "next/navigation";
import { companies, companyBySlug } from "@/content/companies";
import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "The company's interactive brochure for masterbatch and pigments";
export const size = ogSize;
export const contentType = ogContentType;

export const generateStaticParams = () => companies.map((c) => ({ company: c.slug }));

export default async function Image({ params }: { params: Promise<{ company: string }> }) {
  const company = companyBySlug((await params).company);
  if (!company) notFound();
  return ogCard({ title: `The ${company.short} brochure`, line: "Ranges, grades, dosage and how to order", company: company.id });
}
