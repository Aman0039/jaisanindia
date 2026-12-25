"use client";
import type { KeyboardEvent } from "react";
import { usePigment } from "@/components/site/pigment-provider";
import { inkOn } from "@/lib/color";
import { byHue, SWATCH, type Place } from "../shade-maths";

const MOVES: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
const axis = "absolute text-sm text-soft";

/** The library on the a*b* plane. One tab stop; the arrow keys walk round the hues. */
export function AtlasPlane({ places, origin }: { places: readonly Place[]; origin: { x: number; y: number } }) {
  const { shade, setShade } = usePigment();
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (byHue.findIndex((s) => s.code === shade.code) + move + byHue.length) % byHue.length;
    setShade(byHue[next]);
    event.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[next].focus();
  };
  return (
    <div className="mt-auto pb-16">
      <div role="radiogroup" aria-label="Shade library, arranged by hue" onKeyDown={onKeyDown} className="pr-plane relative mx-auto aspect-square">
        <span aria-hidden="true" className="absolute inset-y-[3%] w-px bg-line" style={{ left: `${origin.x}%` }} />
        <span aria-hidden="true" className="absolute inset-x-[3%] h-px bg-line" style={{ top: `${origin.y}%` }} />
        <span aria-hidden="true" className={`${axis} top-[1%] -translate-x-full`} style={{ left: `${origin.x - 4.6}%` }}>Yellower</span>
        <span aria-hidden="true" className={`${axis} bottom-[1%]`} style={{ left: `${origin.x + 1.2}%` }}>Bluer</span>
        <span aria-hidden="true" className={`${axis} left-[2.5%]`} style={{ top: `${origin.y + 0.8}%` }}>Greener</span>
        <span aria-hidden="true" className={`${axis} right-[2.5%]`} style={{ top: `${origin.y + 0.8}%` }}>Redder</span>
        {byHue.map((s) => {
          const place = places.find((p) => p.code === s.code)!, active = s.code === shade.code, ink = inkOn(s.hex);
          return (
            <button key={s.code} type="button" role="radio" aria-checked={active} aria-label={`${s.name}, ${s.code}`} title={s.name} tabIndex={active ? 0 : -1} onClick={() => setShade(s)}
              className="data absolute -translate-1/2 rounded-full text-[1.9cqw] leading-none ring-1 ring-ink/15 transition-transform duration-500 ease-soft hover:z-1 hover:scale-115 focus-visible:z-3 aria-checked:z-2 aria-checked:scale-150 aria-checked:ring-2 aria-checked:ring-background print:aria-checked:scale-100"
              style={{ left: `${place.x}%`, top: `${place.y}%`, width: `${SWATCH}%`, aspectRatio: 1, backgroundColor: s.hex, color: ink }}>
              <span className="max-[960px]:hidden">{s.code.slice(4)}</span>
            </button>
          );
        })}
      </div>
      <p className="px-12 pt-1 text-sm text-soft"><span className="bk-live-only"><span className="font-medium text-foreground">{shade.name}</span>, {shade.code}. Pick another; the whole site follows. </span><span className="bk-print-only">The number is the end of the shade code: 301 is SWJ-301. Shades that would overlap are moved slightly apart.</span></p>
    </div>
  );
}
