"use client";
import { useEffect, useRef, useState } from "react";

type PhotoSamplerProps = { image: ImageBitmap; onPick: (hex: string) => void };
const LOUPE = 112;
const LOUPE_PIXELS = 11;

/** Mean of a 5 by 5 pixel patch, so one noisy pixel cannot decide the colour. */
function readPatch(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const { width, height } = ctx.canvas;
  const { data } = ctx.getImageData(Math.min(Math.max(x - 2, 0), width - 5), Math.min(Math.max(y - 2, 0), height - 5), 5, 5);
  const mean = [0, 1, 2].map((c) => { let sum = 0; for (let i = c; i < data.length; i += 4) sum += data[i]; return Math.round((sum * 4) / data.length); });
  return `#${mean.map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** The photo stays on this canvas: nothing is uploaded. */
export function PhotoSampler({ image, onPick }: PhotoSamplerProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const loupe = useRef<HTMLCanvasElement>(null);
  const pick = useRef(onPick);
  const [point, setPoint] = useState({ x: 0.5, y: 0.5 });
  const [hex, setHex] = useState("");
  useEffect(() => { pick.current = onPick; }, [onPick]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const scale = Math.min(1, 1400 / Math.max(image.width, image.height));
    ctx.canvas.width = Math.max(5, Math.round(image.width * scale));
    ctx.canvas.height = Math.max(5, Math.round(image.height * scale));
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.drawImage(image, 0, 0, ctx.canvas.width, ctx.canvas.height);
  }, [image]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d", { willReadFrequently: true });
    const lens = loupe.current?.getContext("2d");
    if (!ctx || !lens) return;
    const x = Math.round(point.x * (ctx.canvas.width - 1)), y = Math.round(point.y * (ctx.canvas.height - 1));
    const value = readPatch(ctx, x, y);
    lens.imageSmoothingEnabled = false;
    lens.fillStyle = value;
    lens.fillRect(0, 0, LOUPE, LOUPE);
    const half = (LOUPE_PIXELS - 1) / 2;
    lens.drawImage(ctx.canvas, x - half, y - half, LOUPE_PIXELS, LOUPE_PIXELS, 0, 0, LOUPE, LOUPE);
    setHex(value);
    pick.current(value);
  }, [image, point]);

  const move = (e: React.PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
    setPoint({ x: clamp((e.clientX - box.left) / box.width), y: clamp((e.clientY - box.top) / box.height) });
  };
  const nudge = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.05 : 0.01;
    const by: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!by[e.key]) return;
    e.preventDefault();
    const [dx, dy] = by[e.key];
    setPoint((p) => ({ x: Math.min(Math.max(p.x + dx, 0), 1), y: Math.min(Math.max(p.y + dy, 0), 1) }));
  };

  return (
    <div
      role="slider" tabIndex={0} aria-label="Sampling point on your photo. Use the arrow keys to move it." aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(point.x * 100)}
      aria-valuetext={`${Math.round(point.x * 100)}% across, ${Math.round(point.y * 100)}% down, ${hex}`}
      onKeyDown={nudge} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => { if (e.buttons) move(e); }}
      className="relative mx-auto w-fit max-w-full cursor-crosshair touch-none rounded-lg select-none"
    >
      <canvas ref={canvas} aria-hidden="true" className="block max-h-[22rem] max-w-full rounded-lg" />
      <span aria-hidden="true" className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}>
        <span className="block size-3 rounded-full border-2 border-white shadow-[0_0_0_1.5px_#000]" />
        <span className={`absolute left-1/2 -translate-x-1/2 overflow-hidden rounded-full border-4 border-white shadow-[0_0_0_1.5px_#000,0_12px_28px_rgb(0_0_0/0.4)] ${point.y > 0.45 ? "bottom-6" : "top-6"}`}>
          <canvas ref={loupe} width={LOUPE} height={LOUPE} className="block size-28 max-w-none" />
          <span className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 border border-white shadow-[0_0_0_1px_#000]" />
        </span>
      </span>
    </div>
  );
}
