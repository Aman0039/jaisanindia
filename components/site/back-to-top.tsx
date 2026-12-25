"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useShortlist } from "@/lib/shortlist";
import { cn } from "@/lib/utils";

const RADIUS = 25;
const LENGTH = 2 * Math.PI * RADIUS;

/** Appears after the first screen. The ring shows how far down the page you are. */
export function BackToTop() {
  const pathname = usePathname();
  const saved = useShortlist();
  const ring = useRef<SVGCircleElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(window.scrollY > window.innerHeight * 0.8);
      ring.current?.style.setProperty("stroke-dashoffset", String(LENGTH * (1 - (room > 0 ? Math.min(1, window.scrollY / room) : 0))));
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); };
  }, [pathname]);

  const toTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Keyboard focus goes to the top too, or the next Tab would jump back down here.
    document.getElementById("main")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
  };

  // Inside a brochure the toolbar moves the reader around, and the button would cover page numbers.
  if (/^\/brochure\/./.test(pathname)) return null;

  // The Colour Studio keeps its shortlist at the bottom of the window; the button rests above it.
  const raised = pathname === "/colour-studio" && saved.length > 0 ? "bottom-36 md:bottom-24" : "bottom-5 md:bottom-8";

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      title="Back to top"
      className={cn(
        "group fixed right-[max(1rem,calc(var(--gutter)-0.75rem))] z-30 grid size-12 place-items-center rounded-full bg-ink text-paper shadow-[0_0_0_1px_rgb(245_243_238/0.22)] outline-offset-4 md:size-14 transition-[opacity,translate,visibility,bottom] duration-500 ease-soft active:scale-95",
        raised, visible ? "visible opacity-100" : "invisible translate-y-4 opacity-0",
      )}
    >
      <svg viewBox="0 0 56 56" aria-hidden="true" className="absolute inset-0 -rotate-90">
        <circle cx="28" cy="28" r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2" />
        <circle ref={ring} cx="28" cy="28" r={RADIUS} fill="none" stroke="var(--pigment-text-dark)" strokeWidth="2" strokeLinecap="round" strokeDasharray={LENGTH} strokeDashoffset={LENGTH} />
      </svg>
      {/* The arrow leaves through the top and a second one follows it in. */}
      <span aria-hidden="true" className="relative block size-5 overflow-hidden">
        <ArrowUp strokeWidth={1.75} className="absolute inset-0 size-5 transition-transform duration-500 ease-soft group-hover:-translate-y-full" />
        <ArrowUp strokeWidth={1.75} className="absolute inset-0 size-5 translate-y-full transition-transform duration-500 ease-soft group-hover:translate-y-0" />
      </span>
    </button>
  );
}
