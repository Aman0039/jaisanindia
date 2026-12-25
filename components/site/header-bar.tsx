"use client";
import { useEffect, useRef } from "react";

/** Round control inside the bar. */
export const barButton = "relative grid size-12 shrink-0 place-items-center rounded-full border border-line bg-paper/6 text-foreground transition-[background-color,color,scale] duration-300 ease-soft hover:bg-paper hover:text-ink active:scale-95";

/** The floating pill. The line on its lower edge fills as the page is read. */
export function Bar({ children }: { children: React.ReactNode }) {
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (line.current) line.current.style.transform = `scaleX(${room > 0 ? Math.min(1, window.scrollY / room) : 0})`;
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); };
  }, []);
  return (
    <div className="on-ink relative mx-auto flex h-16 w-[calc(100%-1.5rem)] max-w-[calc(96rem-2*var(--gutter)+2.5rem)] items-center justify-between gap-2 rounded-full sm:gap-4 border border-line pr-2 pl-4 sm:pl-5 lg:w-[calc(100%-2*var(--gutter)+2.5rem)]">
      {children}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-8 -bottom-px h-[2px] overflow-hidden rounded-full">
        <span ref={line} style={{ transform: "scaleX(0)" }} className="absolute inset-0 origin-left rounded-full bg-linear-to-r from-accent-text to-[color-mix(in_srgb,var(--accent-text)_55%,white)]" />
      </span>
    </div>
  );
}
