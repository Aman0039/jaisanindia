import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChallengeSection } from "@/components/catalogue/industries/challenge-section";
import { IndustryHero } from "@/components/catalogue/industries/industry-hero";
import { IndustryIntro, NextIndustry, RecommendedProducts } from "@/components/catalogue/industries/industry-sections";
import { ShadeStage } from "@/components/catalogue/industries/shade-stage";
import { joinList, lowerFirst } from "@/components/catalogue/text";
import { getIndustry, industries } from "@/content/industries";
import { getProduct, type Product } from "@/content/products";
import { getShade, type Shade } from "@/content/shades";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => industries.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const industry = getIndustry((await params).slug);
  if (!industry) return {};
  return pageMeta({ title: `Masterbatch for ${industry.name.toLowerCase()}`, description: `${industry.summary} Masterbatch grades, shades and technical help from ${site.name}.`, path: `/industries/${industry.slug}`, keywords: industry.keywords });
}

export default async function IndustryPage({ params }: Props) {
  const industry = getIndustry((await params).slug);
  if (!industry) notFound();
  const next = industries[(industries.indexOf(industry) + 1) % industries.length];

  return (
    <>
      <IndustryHero industry={industry} />
      <IndustryIntro industry={industry} />
      <ChallengeSection industry={industry} />
      <ShadeStage shades={industry.shades.map(getShade).filter((s): s is Shade => Boolean(s))} partsLine={`${joinList(industry.parts.map((part, i) => (i ? lowerFirst(part) : part)))}.`} />
      <RecommendedProducts products={industry.products.map(getProduct).filter((p): p is Product => Boolean(p))} />
      <NextIndustry industry={next} />
    </>
  );
}
