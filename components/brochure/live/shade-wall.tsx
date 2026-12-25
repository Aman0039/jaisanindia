"use client";
import type { KeyboardEvent } from "react";
import { usePigment } from "@/components/site/pigment-provider";
import { shades } from "@/content/shades";
import { inkOn } from "@/lib/color";

const COLUMNS = 6;
const MOVES: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLUMNS, ArrowUp: -COLUMNS };

/** The whole library as one page of colour. One tab stop; arrow keys move between shades. */
export function ShadeWall() {
  const { shade, setShade } = usePigment();
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    const next = shades.findIndex((s) => s.code === shade.code) + move;
    if (next < 0 || next >= shades.length) return;
    setShade(shades[next]);
    event.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[next].focus();
  };
  return (
    <div role="radiogroup" aria-label="Shade library" onKeyDown={onKeyDown} className="grid flex-1 grid-cols-6" style={{ gridAutoRows: "1fr" }}>
      {shades.map((s) => {
        const active = s.code === shade.code;
        return (
          <button key={s.code} type="button" role="radio" aria-checked={active} aria-label={`${s.name}, ${s.code}`} title={s.name} tabIndex={active ? 0 : -1} onClick={() => setShade(s)} className="group relative min-h-10 outline-offset-[-5px]" style={{ backgroundColor: s.hex, color: inkOn(s.hex), outlineColor: inkOn(s.hex) }}>
            <span aria-hidden="true" className={`bk-live-only absolute top-1/2 left-1/2 size-4 -translate-1/2 rounded-full bg-current transition-transform duration-400 ease-soft ${active ? "scale-100" : "scale-0 group-hover:scale-50"}`} />
            <span aria-hidden="true" className="bk-print-only absolute inset-x-[7%] bottom-[8%] text-left text-[1.72cqw] leading-[1.2]"><span className="block font-medium">{s.name}</span><span className="data block">{s.code}</span></span>
          </button>
        );
      })}
    </div>
  );
}
