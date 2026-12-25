"use client";
import { useEffect, useRef, useState } from "react";
import { BOX, dots } from "./dots";
import { startPowder, type Powder as Engine } from "./powder-engine";

const BLEED = 0.16;

/** The dots of the mark, made of powder. The slider grinds them down or brings them together; the pointer stirs them. Without JavaScript the finished dots are shown. */
export function Powder({ className }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), engine = useRef<Engine>(null), show = useRef(0);
  const [value, setValue] = useState(100);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = box.current!, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const powder = (engine.current = startPowder(canvas.current!, el, BLEED, still));
    const sized = new ResizeObserver(() => powder.resize()), seen = new IntersectionObserver(([entry]) => powder.visible(entry.isIntersecting));
    sized.observe(el); seen.observe(el);
    // Shown once on arrival: the dots fall apart and gather again.
    const began = performance.now();
    const play = (now: number) => {
      const t = (now - began - 500) / 1000, next = t < 0 ? 1 : t < 0.5 ? 1 - t * 1.9 : Math.min(1, 0.05 + ((t - 0.5) / 2.4) * 0.95);
      powder.set(next); setValue(Math.round(next * 100));
      if (t < 2.9) show.current = requestAnimationFrame(play);
    };
    if (!still) show.current = requestAnimationFrame(play);
    show.current ||= 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the finished dots stay until the canvas has drawn the same ones
    setLive(true);
    return () => { cancelAnimationFrame(show.current); powder.stop(); sized.disconnect(); seen.disconnect(); };
  }, []);

  const stir = (event: React.PointerEvent) => {
    const at = box.current!.getBoundingClientRect();
    engine.current?.push(event.clientX - at.left, event.clientY - at.top);
  };
  const rest = () => engine.current?.rest();

  return (
    <div className={className}>
      <div ref={box} className="relative w-full" style={{ aspectRatio: `${BOX.w} / ${BOX.h}` }} onPointerMove={stir} onPointerDown={stir} onPointerLeave={rest} onPointerUp={(e) => { if (e.pointerType !== "mouse") rest(); }} onPointerCancel={rest}>
        <svg viewBox={`0 0 ${BOX.w} ${BOX.h}`} aria-hidden="true" className={live ? "invisible absolute inset-0" : "absolute inset-0"}>{dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.fill} />)}</svg>
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute max-w-none" style={{ left: `${-BLEED * 100}%`, top: `${(-BLEED * 100 * BOX.w) / BOX.h}%`, width: `${100 + BLEED * 200}%`, height: `${100 + (BLEED * 200 * BOX.w) / BOX.h}%` }} />
      </div>
      <label className="pc-grind relative mt-1 grid grid-cols-[auto_1fr_auto] items-center gap-4 text-[0.9375rem]">
        <span aria-hidden="true">Powder</span>
        <input type="range" min={0} max={100} value={value} aria-label="Bring the powder together" aria-valuetext={value > 98 ? "Finished colour" : value < 5 ? "Loose powder" : `${value}% together`} style={{ "--fill": `${value}%` } as React.CSSProperties}
          onChange={(e) => { cancelAnimationFrame(show.current); const next = Number(e.target.value); setValue(next); engine.current?.set(next / 100); }} />
        <span aria-hidden="true">Colour</span>
      </label>
    </div>
  );
}
