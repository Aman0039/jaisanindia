"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { dotPath, spectrum } from "../dots";

/** Which of the seven bands each pigment returns, red to violet. A simplification: real pigments change gradually across the spectrum. */
const PIGMENTS = [
  { name: "Red", hex: "#D11F2D", back: [1, 0, 0, 0, 0, 0, 0], says: "Red goes back. Every other colour is kept and turns into a little heat." },
  { name: "Yellow", hex: "#FBC02D", back: [1, 1, 1, 1, 0, 0, 0], says: "Red, orange, yellow and green go back. Together your eye reads them as yellow." },
  { name: "Green", hex: "#3E9B47", back: [0, 0, 0, 1, 1, 0, 0], says: "Green goes back, with a little of the blue-green next to it." },
  { name: "Blue", hex: "#1E63C4", back: [0, 0, 0, 0, 1, 1, 1], says: "Blue goes back, with blue-green and violet. Red and yellow are kept." },
  { name: "White", hex: "#FFFFFF", back: [1, 1, 1, 1, 1, 1, 1], says: "Everything goes back. That is what makes titanium dioxide white." },
  { name: "Black", hex: "#141210", back: [0, 0, 0, 0, 0, 0, 0], says: "Nothing goes back. Carbon black keeps the light, ultraviolet included." },
] as const;

const W = 600, FLOOR = 318, GAP = 14.5, HIT = W / 2;
/** Seven rows of dots side by side, falling at 45 degrees on to the middle of the floor and leaving the same way. */
const ray = (band: number, side: -1 | 1) => dotPath(Array.from({ length: 31 }, (_, i) => {
  const along = i * GAP * Math.SQRT1_2, across = (band - 3) * GAP * Math.SQRT2 * side;
  return { x: HIT + across + side * along, y: FLOOR - 16 - along };
}).filter((p) => p.x > -6 && p.x < W + 6 && p.y > 4));
const incoming = spectrum.map((_, i) => ray(i, -1)), returning = spectrum.map((_, i) => ray(i, 1));
const layer = dotPath(Array.from({ length: 3 * 37 }, (_, i) => ({ x: (i % 37) * 17 + (Math.floor(i / 37) % 2 ? 8 : 0), y: FLOOR + Math.floor(i / 37) * 15 })));

export function Beam() {
  const [picked, setPicked] = useState(0);
  const pigment = PIGMENTS[picked];
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-5">
      <svg viewBox={`0 0 ${W} 354`} role="img" aria-label={`White light falls on ${pigment.name.toLowerCase()} pigment. ${pigment.says}`} preserveAspectRatio="xMidYMax slice" className="-mx-12 min-h-0 w-[calc(100%+var(--spacing)*24)] max-w-none flex-1 max-[960px]:aspect-[600/354] max-[960px]:flex-none" fill="none" strokeLinecap="round">
        {incoming.map((d, i) => <path key={i} d={d} stroke={spectrum[i]} strokeWidth="11" />)}
        {returning.map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#b9b9b5" strokeWidth="2.5" />
            <path d={d} stroke={spectrum[i]} strokeWidth="11" className="pr-ease" style={{ opacity: pigment.back[i] }} />
          </g>
        ))}
        <path d={layer} stroke="#141210" strokeWidth="15.5" className="pr-ease" style={{ opacity: pigment.name === "White" ? 0.6 : 0 }} />
        <path d={layer} stroke={pigment.hex} strokeWidth="14" className="pr-ease" />
      </svg>
      <div role="group" aria-label="Pigment" className="bk-live-only mt-5 flex justify-between gap-2">
        {PIGMENTS.map((p, i) => (
          <button key={p.name} type="button" aria-pressed={i === picked} onClick={() => setPicked(i)} className="group flex flex-col items-center gap-2 text-sm max-[960px]:text-xs">
            <span aria-hidden="true" className={cn("size-14 rounded-full border-2 border-background ring-1 transition-transform duration-500 ease-soft", i === picked ? "scale-110 ring-foreground" : "scale-85 ring-foreground/25 group-hover:scale-100")} style={{ backgroundColor: p.hex }} />
            <span className={i === picked ? "font-medium" : ""}>{p.name}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="bk-live-only mt-4 min-h-[3.2em] max-w-[48ch]">{pigment.says}</p>
      <div className="bk-print-only mt-6 text-sm">
        <p>What each pigment hands back:</p>
        <ul className="mt-2 grid grid-cols-2 gap-x-8">
          {PIGMENTS.map((p) => (
            <li key={p.name} className="flex items-center gap-3 border-t border-line py-[1.1cqw]">
              <span aria-hidden="true" className="size-6 rounded-full ring-1 ring-foreground/25" style={{ backgroundColor: p.hex }} /><span className="mr-auto font-medium">{p.name}</span>
              <span aria-hidden="true" className="flex items-center gap-[0.6cqw]">{spectrum.map((c, i) => <span key={c} className="flex size-[2.4cqw] items-center justify-center"><span className="rounded-full" style={{ width: p.back[i] ? "100%" : "25%", aspectRatio: 1, backgroundColor: p.back[i] ? c : "#b9b9b5" }} /></span>)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
