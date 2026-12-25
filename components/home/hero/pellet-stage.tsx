"use client";
import { useEffect, useRef, useState } from "react";
import { usePigment } from "@/components/site/pigment-provider";
import { defaultShade } from "@/content/shades";
import { cn } from "@/lib/utils";
import { canRun3D } from "@/lib/webgl";
import type { PelletScene } from "./scene";

const MAX_RESTARTS = 2;

/** The living bed of pellets. The poster (children) is on screen first and stays if WebGL never starts. */
export function PelletStage({ children }: { children: React.ReactNode }) {
  const { shade } = usePigment();
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<PelletScene | null>(null);
  const hex = useRef(shade.hex);
  const point = useRef<{ x: number; y: number } | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    hex.current = shade.hex;
    scene.current?.setColour(shade.hex, point.current);
  }, [shade.hex]);

  useEffect(() => {
    const el = host.current, box = root.current;
    if (!el || !box) return;
    let cancelled = false, onScreen = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      if (!canRun3D()) return;
      try {
        const { createPelletScene } = await import("./scene");
        if (cancelled) return;
        const created = await createPelletScene({
          host: el, hex: hex.current, still, under: box.parentElement?.querySelector("[data-above-bed]"),
          onReady: () => setReady(true),
          onTooSlow: () => { scene.current?.dispose(); scene.current = null; setReady(false); },
          onLost: () => { setReady(false); if (run < MAX_RESTARTS) window.setTimeout(() => { if (!cancelled) setRun(run + 1); }, 1200); },
        });
        if (cancelled) { created.dispose(); return; }
        scene.current = created;
        created.setColour(hex.current);
        sync();
      } catch { /* The scene could not start: the poster stays. */ }
    };
    const sync = () => scene.current?.setRunning(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });
    observer.observe(box);

    const track = (event: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const inside = event.clientY > r.top && event.clientY < r.bottom;
      point.current = inside ? { x: event.clientX, y: event.clientY } : undefined;
      if (!still && event.pointerType === "mouse") scene.current?.setPointer(inside ? point.current! : null);
    };
    const leave = () => scene.current?.setPointer(null);
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("pointerdown", track, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", sync);

    // Wait until the page has painted and the browser is free before fetching three.js.
    let idle = 0;
    const whenIdle = () => { idle = "requestIdleCallback" in window ? window.requestIdleCallback(() => void start(), { timeout: 1500 }) : (window as Window).setTimeout(() => void start(), 200); };
    if (document.readyState === "complete") whenIdle(); else window.addEventListener("load", whenIdle, { once: true });

    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("load", whenIdle);
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle); else (window as Window).clearTimeout(idle);
      window.removeEventListener("pointermove", track);
      window.removeEventListener("pointerdown", track);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", sync);
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, [run]);

  return (
    <div ref={root} aria-hidden="true" data-ready={ready} className="pointer-events-none absolute inset-0 z-10">
      <div className={cn("absolute inset-0 isolate transition-opacity duration-500", ready && "opacity-0 delay-300")}>
        {children}
        {shade.code !== defaultShade.code && <div className="absolute inset-0 bg-pigment [mask-image:url(/hero-poster-mobile.webp)] mask-cover mask-bottom mix-blend-color md:[mask-image:url(/hero-poster.webp)] landscape:[mask-image:url(/hero-poster.webp)]" />}
      </div>
      <div ref={host} className={cn("absolute inset-0 transition-opacity duration-500", ready ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
