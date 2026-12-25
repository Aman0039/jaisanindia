"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TOTAL = 100;
const DOSED = new Set([33, 71]);
const tilt = (i: number) => ((i * 47) % 60) - 30;

/** One hundred pellets of resin, two of masterbatch: the colour spreads from the two to the rest. */
export function LetDown() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wide = window.innerWidth >= 768;
    const columns = wide ? 25 : 10;
    const far = (i: number) => Math.min(...[...DOSED].map((d) => Math.hypot((i % columns) - (d % columns), Math.floor(i / columns) - Math.floor(d / columns))));
    const fills = gsap.utils.toArray<HTMLElement>("[data-fill]", ref.current);
    gsap.from(fills, { scale: 0, autoAlpha: 0, duration: 0.7, ease: "power2.out", stagger: (_, el: HTMLElement) => far(Number(el.dataset.fill)) * 0.09, scrollTrigger: { trigger: ref.current, start: "top 70%", once: true } });
  }, { scope: ref });

  return (
    <div ref={ref} role="img" aria-label="One hundred pellets. Two are masterbatch, and they colour the other ninety-eight." className="grid grid-cols-10 gap-x-2 gap-y-3 sm:gap-x-3 md:grid-cols-[repeat(25,minmax(0,1fr))] md:gap-y-5">
      {Array.from({ length: TOTAL }, (_, i) => (
        <span key={i} className="grid aspect-square place-items-center" style={{ transform: `rotate(${tilt(i)}deg)` }}>
          <span className={`relative block h-[88%] w-[58%] overflow-hidden rounded-[32%] ${DOSED.has(i) ? "bg-pigment" : "border border-foreground/25"}`}>
            {!DOSED.has(i) && <span data-fill={i} className="absolute inset-0 rounded-[inherit] bg-pigment opacity-45" />}
          </span>
        </span>
      ))}
    </div>
  );
}
