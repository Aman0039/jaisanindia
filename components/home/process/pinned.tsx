"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { usePigment } from "@/components/site/pigment-provider";
import { processSteps } from "@/content/process";
import { cn } from "@/lib/utils";
import { createPainter } from "./painter";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LAST = processSteps.length - 1;
const GRAINS = 43 * 43;

/** Holds each picture for a while, then lets the grains travel to the next one. */
const hold = (progress: number) => {
  const raw = progress * LAST, step = Math.floor(raw), part = raw - step;
  return step + Math.min(1, Math.max(0, (part - 0.28) / 0.44));
};

export function PinnedProcess() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const painter = useRef<ReturnType<typeof createPainter> | null>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const progress = useRef({ value: 0 });
  const shown = useRef(0);
  const [active, setActive] = useState(0);
  const { shade } = usePigment();

  useGSAP(() => {
    const tween = gsap.to(progress.current, {
      value: 1, ease: "none",
      scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
      onUpdate: () => {
        const p = progress.current.value;
        if (line.current) line.current.style.transform = `scaleX(${p})`;
        const step = Math.round(hold(p));
        if (step !== shown.current) { shown.current = step; setActive(step); }
      },
    });
    trigger.current = tween.scrollTrigger ?? null;
    ScrollTrigger.refresh();
  }, { scope: root });

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const p = (painter.current ??= createPainter(el, GRAINS, shade.hex));
    p.resize(); p.recolour(shade.hex);
  }, [shade.hex]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const tick = (time: number) => painter.current?.draw(hold(progress.current.value), time);
    const size = new ResizeObserver(() => painter.current?.resize());
    const seen = new IntersectionObserver(([e]) => { gsap.ticker.remove(tick); if (e.isIntersecting) gsap.ticker.add(tick); });
    size.observe(el); seen.observe(el);
    return () => { gsap.ticker.remove(tick); size.disconnect(); seen.disconnect(); };
  }, []);

  const goTo = (i: number) => {
    const t = trigger.current;
    if (t) window.scrollTo({ top: t.start + (t.end - t.start) * (i / LAST), behavior: "smooth" });
  };

  return (
    <section ref={root} aria-labelledby="process-title" className="on-ink" style={{ height: `${processSteps.length * 90 + 40}vh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={canvas} aria-hidden="true" className="absolute top-0 right-0 h-[88%] w-[60%] [mask-image:linear-gradient(to_right,transparent,black_14%)]" />
        <div className="shell relative flex h-full flex-col justify-between pt-[calc(var(--header-h)+1.5rem)] pb-8">
          <h2 id="process-title" className="display-sm">From powder to pellet.</h2>
          <ol className="relative w-[40%] flex-1">
            {processSteps.map((step, i) => (
              <li key={step.id} className={cn("absolute inset-x-0 top-1/2 transition-[opacity,translate] duration-500 ease-soft", i === active ? "-translate-y-1/2 opacity-100 delay-150" : cn("pointer-events-none opacity-0", i < active ? "-translate-y-[62%]" : "-translate-y-[38%]"))}>
                <h3 className="display-lg">{step.title}</h3>
                <p className="lede mt-6 max-w-[36ch] text-foreground">{step.summary}</p>
                <p className="mt-4 max-w-[46ch] text-soft">{step.detail}</p>
                <p className="mt-8 flex items-baseline gap-3"><span className="data font-display text-4xl tracking-[-0.03em] text-accent-text">{step.figure.value}</span> <span className="text-soft">{step.figure.label}</span></p>
              </li>
            ))}
          </ol>
          <nav aria-label="Process steps" className="mr-16 min-[1800px]:mr-0">{/* leaves room for the back-to-top button */}
            <div aria-hidden="true" className="relative h-[3px] overflow-hidden rounded-full bg-line"><span ref={line} style={{ transform: "scaleX(0)" }} className="absolute inset-0 origin-left rounded-full bg-accent-text" /></div>
            <ul className="flex justify-between">
              {processSteps.map((step, i) => (
                <li key={step.id}><button type="button" onClick={() => goTo(i)} aria-current={i === active ? "step" : undefined} className={cn("min-h-11 pt-2 transition-colors duration-300", i === active ? "text-foreground" : "text-faint hover:text-foreground")}>{step.title}</button></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
