"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { RenderImage } from "@/components/site/render-image";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = React.ComponentProps<typeof RenderImage> & { /** Travel as a percentage of the image height. */ travel?: number };

/** A render that drifts slightly inside its frame while it crosses the screen. */
export function ParallaxImage({ travel = 6, className, tone, ...image }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const start = image.eager ? "top top" : "top bottom";
      gsap.fromTo(layer.current,
        { yPercent: image.eager ? 0 : -travel, scale: 1 + (travel * 2.2) / 100 },
        { yPercent: travel, ease: "none", scrollTrigger: { trigger: frame.current, start, end: "bottom top", scrub: true } });
    });
    return () => media.revert();
  }, { scope: frame });

  return (
    <div ref={frame} className={cn("relative overflow-hidden rounded-lg", className)} style={tone ? { backgroundColor: tone } : undefined}>
      <div ref={layer} className="absolute inset-0"><RenderImage {...image} tone={tone} className="h-full rounded-none" /></div>
    </div>
  );
}
