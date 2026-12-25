import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { companies } from "@/content/companies";
import { site } from "@/content/site";
import { PelletStage } from "./pellet-stage";
import { ShadePicker } from "./shade-picker";

/** The settled bed as a picture: wide crop on desktop and on phones held sideways, tall crop on upright phones. */
function Poster() {
  return (
    <picture>
      <source media="(min-width: 768px), (orientation: landscape)" srcSet="/hero-poster.webp" width={2200} height={1000} />
      {/* A plain picture element, because each screen shape needs its own crop. Both files are already compressed. */}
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
        <div className="flex items-start justify-between gap-x-12">
          <div className="max-w-md">
            <p className="lede"><span className="font-medium text-foreground">Jaisan India</span> and its two group companies make masterbatch and pigment in Bhiwandi, Maharashtra.</p>
            <div className="mt-5 flex flex-wrap gap-2 md:mt-7 md:gap-3">
              <Button asChild className="max-sm:px-4 max-sm:text-sm md:h-14 md:px-7 md:text-base"><Link href="/request-sample">Request a sample</Link></Button>
              <Button asChild variant="outline" className="bg-background max-sm:px-4 max-sm:text-sm md:h-14 md:px-7 md:text-base"><Link href="/colour-studio">Open the Colour Studio</Link></Button>
            </div>
          </div>
          {/* On short windows the pellets reach this high, so the names keep their own piece of paper. */}
          <ul data-above-bed aria-label="The three companies" className="-mt-2 -mr-3 hidden gap-x-[clamp(1.25rem,2.2vw,2.25rem)] rounded-full bg-background px-6 py-3 lg:flex">
            {companies.map((c) => <li key={c.id}><Link href={c.path} className="group block rounded-lg"><Logo company={c.id} className="text-[clamp(0.9rem,1.15vw,1.1rem)] transition-transform duration-500 ease-soft group-hover:-translate-y-1" /></Link></li>)}
          </ul>
        </div>
        <ShadePicker />
      </div>
    </section>
  );
}
