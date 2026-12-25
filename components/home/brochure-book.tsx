"use client";
import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { heroShades } from "@/content/shades";
import { site } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const leaf = "absolute inset-0 origin-left [transform-style:preserve-3d]";
const face = "absolute inset-0 overflow-hidden rounded-r-md [backface-visibility:hidden]";

/** The brochure as an object. The cover lifts as the page scrolls, and the book leans towards you on hover. */
export function BrochureBook({ image, tone, headline }: { image: string; tone: string; headline: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    const scrollTrigger = { trigger: ref.current, start: "top 85%", end: "center 40%", scrub: 0.8 };
    gsap.fromTo("[data-cover]", { rotateY: -6 }, { rotateY: -44, ease: "none", scrollTrigger });
    gsap.fromTo("[data-leaf]", { rotateY: -3 }, { rotateY: -18, ease: "none", scrollTrigger });
  }, { scope: ref });

  return (
    <div ref={ref} aria-hidden="true" className="flex justify-center py-10 md:pt-24 [perspective:2200px] lg:py-6">
      <div className="relative aspect-[3/4] w-[min(62vw,30rem)] translate-x-[14%] transition-transform duration-700 ease-soft [transform:rotateX(14deg)_rotateY(-14deg)_rotateZ(3deg)] [transform-style:preserve-3d] group-hover:[transform:rotateX(9deg)_rotateY(-4deg)_rotateZ(1deg)] lg:translate-x-[8%]">
        <div className="absolute inset-0 translate-x-2 translate-y-3 rounded-r-md bg-foreground/15 blur-xl" />
        <div className="absolute inset-0 translate-x-1.5 translate-y-1 rounded-r-md bg-line" />
        <div className="absolute inset-0 overflow-hidden rounded-r-md bg-card">
          <div className="relative h-3/5" style={{ backgroundColor: tone }}><Image src={image} alt="" fill sizes="27rem" className="object-cover" /></div>
          <p className="p-[8%] font-display text-[clamp(1.25rem,2.4vw,2rem)] leading-[1.05] tracking-[-0.03em]">{headline}</p>
        </div>

        <div data-leaf className={leaf} style={{ transform: "rotateY(-18deg)" }}>
          <div className={`${face} flex flex-col bg-paper`}>
            {heroShades.map((s) => <span key={s.code} className="flex-1" style={{ backgroundColor: s.hex }} />)}
          </div>
          <div className={`${face} rounded-r-none rounded-l-md bg-paper [transform:rotateY(180deg)]`} />
        </div>

        <div data-cover className={leaf} style={{ transform: "rotateY(-44deg)" }}>
          <div className={`${face} on-pigment flex flex-col justify-between p-[9%]`}>
            <span className="text-[clamp(0.8rem,1.2vw,1rem)] font-medium">{site.name}</span>
            <span lang="mr" className="-ml-1 font-deva text-[clamp(3.5rem,8.4vw,7.4rem)] leading-[1.2] whitespace-nowrap">{site.devanagari}</span>
            <span className="font-display text-[clamp(1.1rem,1.9vw,1.6rem)] leading-tight">Masterbatch and pigments</span>
          </div>
          <div className={`${face} on-ink rounded-r-none rounded-l-md [transform:rotateY(180deg)]`} />
        </div>
      </div>
    </div>
  );
}
