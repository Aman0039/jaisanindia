import Link from "next/link";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { PelletStage } from "./pellet-stage";
import { ShadePicker } from "./shade-picker";

/** The settled bed as a picture: wide crop on desktop, tall crop on phones. */
function Poster() {
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet="/hero-poster.webp" width={2200} height={1000} />
      {/* A plain picture element, because each screen shape needs its own crop. Both files are already compressed. */}
      { }
      <img src="/hero-poster-mobile.webp" width={1000} height={1318} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 size-full object-cover object-bottom" />
    </picture>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <PelletStage><Poster /></PelletStage>
      <div className="shell pt-[calc(var(--header-h)+1rem)] md:pt-[calc(var(--header-h)+4.5vh)]">
        <h1 id="hero-title" className="display-xl max-sm:text-[18.5vw]">{site.tagline}</h1>
      </div>
      <div className="shell relative z-20 mt-5 flex flex-1 flex-col justify-between gap-24 pb-5 md:mt-8 md:pb-8">
        <div className="max-w-md">
          <p className="lede">Masterbatch and pigments, made in Nagpur for people who mould, blow, spin and extrude plastics.</p>
          <div className="mt-5 flex flex-wrap gap-2 md:mt-7 md:gap-3">
            <Button asChild className="max-sm:px-4 max-sm:text-sm md:h-14 md:px-7 md:text-base"><Link href="/request-sample">Request a sample</Link></Button>
            <Button asChild variant="outline" className="bg-background max-sm:px-4 max-sm:text-sm md:h-14 md:px-7 md:text-base"><Link href="/colour-studio">Open the Colour Studio</Link></Button>
          </div>
        </div>
        <ShadePicker />
      </div>
    </section>
  );
}
