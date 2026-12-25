"use client";
import { useState } from "react";

/** `sure`: every pigment of the family holds to here. `limit`: the best of them do. */
export type HeatRow = { name: string; tone: string; chemistry: string; heat: string; sure: number; limit: number; /** Said between the two. */ partly: string };

const FROM = 160, TO = 320;
const at = (t: number) => Math.min(100, Math.max(0, ((t - FROM) / (TO - FROM)) * 100));
const verdict = (row: HeatRow, t: number) => (t <= row.sure ? "Yes" : t <= row.limit ? row.partly : "No");

/** Four pigment families on one temperature scale. The flame line is your melt temperature. */
export function HeatScale({ rows }: { rows: HeatRow[] }) {
  const [melt, setMelt] = useState(240);
  return (
    <div className="mt-auto">
      <p className="flex items-baseline justify-between gap-6 pb-2"><span className="text-base text-soft">Your melt temperature</span><span className="data jx-thin text-5xl leading-[0.8]">{melt}<span className="text-2xl tracking-normal"> °C</span></span></p>
      <input type="range" min={FROM} max={TO} step={5} value={melt} aria-label="Melt temperature" aria-valuetext={`${melt} °C`} onChange={(e) => setMelt(Number(e.target.value))} onPointerDown={(e) => e.stopPropagation()} className="jx-range bk-live-only" />
      <ul className="mt-3 border-t border-line">
        {rows.map((row) => (
          <li key={row.name} className="border-b border-line py-3">
            <p className="flex items-baseline justify-between gap-4"><span className="jx-thin text-2xl">{row.name}</span><span className="text-right text-sm font-medium">{verdict(row, melt)}</span></p>
            <div aria-hidden="true" className="relative mt-3 h-[1.6cqw]">
              <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
              <span className="absolute inset-y-0 left-0 opacity-45" style={{ width: `${at(row.limit)}%`, backgroundColor: row.tone }} />
              <span className="absolute inset-y-0 left-0" style={{ width: `${at(row.sure)}%`, backgroundColor: row.tone }} />
              <span className="absolute -inset-y-[0.9cqw] inset-x-0 border-l-2 border-(--jx-flame) transition-transform duration-300 ease-soft" style={{ transform: `translateX(${at(melt)}%)` }} />
            </div>
            <p className="mt-2 text-sm leading-snug text-soft">{row.chemistry}. {row.heat}.</p>
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">{rows.map((row) => `${row.name}: ${verdict(row, melt)}`).join(". ")}</p>
    </div>
  );
}
