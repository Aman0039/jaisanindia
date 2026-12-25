"use client";
import { useEffect, useRef } from "react";
import { usePigment } from "@/components/site/pigment-provider";
import { processSteps } from "@/content/process";
import { createPainter } from "./painter";

function Figure({ step }: { step: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { shade } = usePigment();
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const painter = createPainter(canvas, 900, shade.hex);
    let visible = false;
    const paint = () => { if (visible) { painter.resize(); painter.draw(step, 1.9); } };
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { visible = true; paint(); seen.disconnect(); } }, { rootMargin: "300px" });
    const size = new ResizeObserver(paint);
    seen.observe(canvas); size.observe(canvas);
    return () => { seen.disconnect(); size.disconnect(); };
  }, [step, shade.hex]);
  return <canvas ref={ref} aria-hidden="true" className="h-64 w-full sm:h-80" />;
}

export function StackedProcess() {
  return (
    <section aria-labelledby="process-title" className="on-ink section">
      <div className="shell">
        <h2 id="process-title" className="display-lg">From powder to pellet.</h2>
        <ol className="mt-14 grid gap-16 md:grid-cols-2 md:gap-x-10 md:gap-y-20">
          {processSteps.map((step, i) => (
            <li key={step.id}>
              <Figure step={i} />
              <h3 className="display-md mt-6">{step.title}</h3>
              <p className="mt-3 text-soft">{step.detail}</p>
              <p className="mt-4"><span className="data font-display text-2xl">{step.figure.value}</span> <span className="text-soft">{step.figure.label}</span></p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
