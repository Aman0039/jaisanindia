import type { Metadata } from "next";
import { BrochureTeaser } from "@/components/home/brochure-teaser";
import { Closing } from "@/components/home/closing";
import { Companies } from "@/components/home/companies/companies";
import { Hero } from "@/components/home/hero/hero";
import { IndustryTiles } from "@/components/home/industries";
import { Process } from "@/components/home/process/process";
import { ProductRange } from "@/components/home/products";
import { Proof } from "@/components/home/proof";
import { ShadeWall } from "@/components/home/shade-wall";
import { Statement } from "@/components/home/statement";
import { site } from "@/content/site";

const title = `${site.name} | Masterbatch and pigment manufacturer, India`;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { title, description: site.description, url: "/", siteName: site.name, locale: "en_IN", type: "website" },
  twitter: { card: "summary_large_image", title, description: site.description },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Companies />
      <Statement />
      <ProductRange />
      <Process />
      <ShadeWall />
      <IndustryTiles />
      <Proof />
      <BrochureTeaser />
      <Closing />
    </>
  );
}
