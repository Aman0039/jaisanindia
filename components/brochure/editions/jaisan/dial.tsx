"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

export type DoseRange = { name: string; low: number; high: number };

const MAX = 15, SWEEP = 270, START = 135, MIX = 1000;
const angle = (dose: number) => START + (dose / MAX) * SWEEP;
const point = (dose: number, r: number) => { const a = (angle(dose) * Math.PI) / 180; return `${(200 + r * Math.cos(a)).toFixed(2)} ${(200 + r * Math.sin(a)).toFixed(2)}`; };
const arc = ({ low, high }: DoseRange) => `M${point(low, 186)}A186 186 0 ${((high - low) / MAX) * SWEEP > 180 ? 1 : 0} 1 ${point(high, 186)}`;
const kilos = (n: number) => Math.round(n).toLocaleString("en-IN");

/** Dosage as an instrument: the scale runs to 15%, the outer arc is the usual range of the chosen masterbatch. */
export function DoseDial({ ranges }: { ranges: DoseRange[] }) {
  const [range, setRange] = useState(ranges[0]);
  const [dose, setDose] = useState(2);
  const pick = (next: DoseRange) => { setRange(next); setDose(Math.round(next.low + next.high) / 2); };
  const within = dose >= range.low && dose <= range.high;
  return (
    <>
      <div className="relative mx-auto my-auto w-[84%] max-[960px]:w-full">
        <svg viewBox="8 8 384 340" role="img" aria-label={`Dial at ${dose}%: ${kilos(dose * 10)} kg of masterbatch in a tonne of mix`} className="block w-full overflow-visible">
          {Array.from({ length: MAX * 10 + 1 }, (_, i) => {
            const at = i / 10, long = i % 10 === 0;
            return <path key={i} d={`M${point(at, long ? 150 : i % 5 ? 164 : 158)}L${point(at, 174)}`} strokeWidth={long ? 1.5 : 1} stroke={at <= dose ? "var(--jx-flame)" : "var(--jx-metal)"} opacity={at <= dose || long ? 1 : 0.6} />;
          })}
          {Array.from({ length: MAX + 1 }, (_, i) => { const [x, y] = point(i, 132).split(" "); return <text key={i} x={x} y={y} dy="5" textAnchor="middle" fontSize="14" fill="var(--soft)" className="data max-[960px]:text-[17px]">{i}</text>; })}
          {ranges.map((r) => <path key={r.name} d={arc(r)} fill="none" stroke="var(--jx-metal)" strokeWidth="5" className="jx-fade" opacity={r === range ? 1 : 0} />)}
          <g className="transition-transform duration-700 ease-soft" style={{ transformOrigin: "200px 200px", transform: `rotate(${angle(dose)}deg)` }}><path d="M346 200H388" stroke="var(--jx-flame)" strokeWidth="4" /></g>
        </svg>
        <p aria-hidden="true" className="data jx-thin absolute inset-x-0 top-[46%] text-center text-6xl">{dose}<span className="text-4xl">%</span></p>
        <p aria-live="polite" className="absolute inset-x-0 bottom-0 text-center text-sm leading-snug"><span className="data jx-thin block text-3xl">{kilos((dose / 100) * MIX)} kg</span><span className="text-soft">in a tonne of mix</span></p>
      </div>
      <div className="bk-live-only">
        <input type="range" min={0.5} max={MAX} step={0.5} value={dose} aria-label="Dosage" aria-valuetext={`${dose}%`} onChange={(e) => setDose(Number(e.target.value))} onPointerDown={(e) => e.stopPropagation()} className="jx-range" />
        <div role="group" aria-label="Masterbatch" className="mt-2 grid grid-cols-4 gap-3">
          {ranges.map((r) => (
            <button key={r.name} type="button" aria-pressed={r === range} onClick={() => pick(r)} className="jx-tab"><span className="block text-base leading-tight">{r.name}</span><span className="data block text-sm">{r.low}–{r.high}%</span></button>
          ))}
        </div>
        <p role="status" className={cn("mt-2 text-sm", within ? "text-soft" : "text-foreground")}>{within ? `Inside the usual range for ${range.name.toLowerCase()} masterbatch.` : `Outside the usual range for ${range.name.toLowerCase()} masterbatch. Ask us first.`}</p>
      </div>
      <table className="bk-print-only w-full text-left text-base">
        <caption className="sr-only">Usual dosage of each masterbatch</caption>
        <thead className="text-sm text-soft"><tr><th scope="col" className="pb-2 font-normal">Masterbatch</th><th scope="col" className="pb-2 font-normal">Usual dosage</th><th scope="col" className="pb-2 text-right font-normal">For a tonne of mix</th></tr></thead>
        <tbody>{ranges.map((r) => <tr key={r.name} className="border-t border-line"><th scope="row" className="py-2 font-medium">{r.name}</th><td className="data py-2">{r.low}–{r.high}%</td><td className="data py-2 text-right">{r.low * 10}–{r.high * 10} kg</td></tr>)}</tbody>
      </table>
    </>
  );
}
