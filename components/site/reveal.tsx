"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type RevealProps = { children: React.ReactNode; className?: string; /** Animate direct children one after another. */ stagger?: boolean; y?: number; as?: "div" | "ul" | "ol" | "section" | "dl" };

/**
 * Quiet scroll-in. Content is visible in the server HTML and stays visible without JavaScript;
 * only elements still below the fold when the page hydrates are animated.
 */
export function Reveal({ children, className, stagger = false, y = 28, as: Tag = "div" }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    gsap.from(stagger ? Array.from(el.children) : el, {
      y, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: stagger ? 0.07 : 0, clearProps: "transform,opacity,visibility",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  }, { scope: ref });
  // @ts-expect-error one ref type shared by several tags
  return <Tag ref={ref} className={className}>{children}</Tag>;
}
