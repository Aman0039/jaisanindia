"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { canRun3D } from "@/lib/webgl";
import type { Shade } from "@/content/shades";
import { ObjectFlat } from "./object-flat";
import type { ObjectForm } from "./object-profile";
import type { createObjectScene } from "./object-scene";

type Scene = ReturnType<typeof createObjectScene>;
const RANGE = 100;
const toRadians = (value: number) => (value / RANGE) * 1.5;
export function ObjectStage({ shade, form, className }: { shade: Shade; form: ObjectForm; className?: string }) {
  const { hex, finish, name } = shade;
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const [ready, setReady] = useState(false);
  const [light, setLight] = useState(0);
  const lightRef = useRef(0);

  useEffect(() => {
    if (!canRun3D()) return; // the drawn preview stays
    let cancelled = false, sweep = 0;
    const observer = new ResizeObserver(([entry]) => scene.current?.resize(entry.contentRect.width, entry.contentRect.height));
    import("./object-scene").then(({ createObjectScene: create }) => {
      if (cancelled || !canvas.current || !box.current) return;
      try { scene.current = create(canvas.current); } catch { return; /* no WebGL: the drawn preview stays */ }
      observer.observe(box.current);
      setReady(true);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min((now - start) / 1400, 1);
        scene.current?.light(toRadians(lightRef.current - 90 * (1 - t) ** 3));
        if (t < 1) sweep = requestAnimationFrame(step);
      };
      sweep = requestAnimationFrame(step);
    }).catch(() => { /* chunk failed to load: the drawn preview stays */ });
    return () => { cancelled = true; cancelAnimationFrame(sweep); observer.disconnect(); scene.current?.dispose(); scene.current = null; };
  }, []);

  useEffect(() => { if (ready) scene.current?.show({ hex, finish, form }); }, [ready, hex, finish, form]);
  useEffect(() => { lightRef.current = light; if (ready) scene.current?.light(toRadians(light)); }, [ready, light]);

  return (
    <div className={cn("relative overflow-hidden", className)} style={{ backgroundColor: hex }}>
      <div ref={box} role="img" aria-label={`Preview of a moulded ${form} in ${name}, ${finish.toLowerCase()} finish`} className="absolute inset-0" onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const { left, width } = e.currentTarget.getBoundingClientRect(); setLight(Math.round((((e.clientX - left) / width) * 2 - 1) * RANGE)); }}>
        {!ready && <ObjectFlat form={form} hex={hex} backlit={finish === "Translucent"} />}
        <canvas ref={canvas} className={cn("absolute inset-0 size-full transition-opacity duration-300", !ready && "opacity-0")} />
      </div>
      {ready && (
        <label className="absolute inset-x-0 bottom-0 flex items-center gap-4 p-5 text-sm max-sm:gap-3 md:p-7">
          <span className="shrink-0">Move the light</span>
          <input type="range" min={-RANGE} max={RANGE} value={light} onChange={(e) => setLight(Number(e.target.value))} className="h-6 w-full max-w-24 sm:max-w-52 cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-current [&::-moz-range-track]:h-px [&::-moz-range-track]:bg-current [&::-webkit-slider-runnable-track]:h-px [&::-webkit-slider-runnable-track]:bg-current [&::-webkit-slider-thumb]:-mt-2.5 [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-current" />
        </label>
      )}
    </div>
  );
}
