import Link from "next/link";
import { Breadcrumbs } from "@/components/site/page-hero";
import { Button } from "@/components/ui/button";
import type { Industry } from "@/content/industries";
import { cn } from "@/lib/utils";
import { ParallaxImage } from "../parallax-image";
import { bleedStart, toneVars } from "../tone";

/** A poster: one full-width picture, with the headline on a block of colour that overlaps its lower corner, clear of the subject. */
export function IndustryHero({ industry }: { industry: Industry }) {
  return (
    <header className="pt-[var(--header-h)]">
      <Breadcrumbs items={[{ name: "Industries", path: "/industries" }, { name: industry.name, path: `/industries/${industry.slug}` }]} className="shell pt-4 pb-5" />
      <ParallaxImage src={industry.image} alt={industry.imageAlt} tone={industry.tone} sizes="100vw" eager travel={3} imgClassName="lg:object-[50%_25%]" className="aspect-[4/5] rounded-none sm:aspect-[16/10] lg:aspect-auto lg:h-[62svh] lg:min-h-[28rem]" />
      <div className="lg:flex">
        <div style={toneVars(industry.tone)} className={cn("on-pigment relative -mt-24 mr-[var(--gutter)] rounded-tr-lg py-9 pr-8 md:-mt-36 md:mr-0 md:w-fit md:max-w-[80vw] md:py-12 md:pr-16 lg:shrink-0", bleedStart)}>
          <h1 className="display-lg max-w-[12ch]">{industry.headline}</h1>
        </div>
        <div className="px-[var(--gutter)] pt-10 lg:self-end lg:pt-8 lg:pl-12">
          <p className="max-w-[34ch] text-lg leading-normal text-soft">{industry.summary}</p>
          <Button asChild size="lg" className="mt-6"><Link href="/request-sample">Request a sample</Link></Button>
        </div>
      </div>
    </header>
  );
}
