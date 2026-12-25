import { notFound } from "next/navigation";
import { getIndustry, industries } from "@/content/industries";
import { ogCard, ogContentType, ogSize } from "@/lib/og/card";

export const alt = "Industry overview from Jaisan India";
export const size = ogSize;
export const contentType = ogContentType;

export const generateStaticParams = () => industries.map((i) => ({ slug: i.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const industry = getIndustry((await params).slug);
  if (!industry) notFound();
  return ogCard({ title: industry.headline, line: industry.name, tone: industry.tone });
}
