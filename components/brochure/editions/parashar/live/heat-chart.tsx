"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Sample } from "@/components/site/sample-note";
import { dotPath } from "../dots";

export type HeatRow = { name: string; tone: string; value: string; low: number; high: number };

/** The chart covers the temperatures plastics are run at. One dot is five degrees; a range that goes on past the end runs off the page. */
const FROM = 160, TO = 320, STEP = 5, PITCH = 18, LAST = (TO - FROM) / STEP, WIDTH = LAST * PITCH;
const run = (from: number, to: number) => dotPath(Array.from({ length: Math.max(0, to - from) }, (_, i) => ({ x: (from + i) * PITCH, y: 9 })));
const column = (degrees: number) => Math.min(LAST + 4, Math.round((degrees - FROM) / STEP));

/** The rule hangs from the slider's thumb. Ranges it has passed step back. */
export function HeatChart({ rows }: { rows: readonly HeatRow[] }) {
  const [melt, setMelt] = useState(240);
  const standing = rows.filter((r) => r.high >= melt).length;
  return (
    <>
      <div className="bk-live-only mt-3 flex items-end justify-between gap-8">
        <p aria-live="polite" className="max-w-[26ch] text-sm leading-snug text-soft">{standing === rows.length ? `All ${rows.length}` : `${standing} of ${rows.length}`} ranges have a grade listed for this temperature.</p>
        <p aria-hidden="true" className="data text-4xl leading-none font-medium tracking-[-0.05em] whitespace-nowrap">{melt} °C</p>
      </div>
      <p className="bk-print-only mt-5 max-w-[46ch] text-soft">Colour that is fine at 220 °C can turn at 290 °C. Find your melt temperature, then see what is still standing.</p>
      <div className="mt-auto pt-1">
        <div className="relative">
          <input type="range" aria-label="Melt temperature" min={FROM} max={TO} step={STEP} value={melt} aria-valuetext={`${melt} degrees Celsius`} onChange={(e) => setMelt(+e.target.value)} className="bk-live-only pr-range -mx-[0.875rem] w-[calc(100%+1.75rem)]" />
          <p aria-hidden="true" className="data relative h-[1.7em] text-xs text-faint">{[160, 200, 240, 280, 320].map((t, i) => <span key={t} className={cn("absolute", i === 4 ? "right-0" : i && "-translate-x-1/2")} style={i < 4 ? { left: `${i * 25}%` } : undefined}>{t}{i === 4 && " °C"}</span>)}</p>
          <span aria-hidden="true" className="bk-live-only pointer-events-none absolute top-4 bottom-0 z-1 w-px bg-(--pr-crimson)" style={{ left: `${((melt - FROM) / (TO - FROM)) * 100}%` }} />
          <ul className="pr-heat">
            {rows.map((r) => {
              const low = column(r.low) + 1, high = column(r.high) + 1, out = r.high < melt;
              return (
                <li key={r.name} className="border-t border-line pt-1 pb-1.5">
                  <p className={cn("pr-ease flex justify-between gap-4 text-sm leading-tight", out && "text-faint")}><span className={out ? "" : "font-medium"}>{r.name}{out && <span className="bk-live-only">, too hot</span>}</span><span className="data">{r.value}</span></p>
                  <svg viewBox={`0 0 ${WIDTH} 18`} aria-hidden="true" className="mt-1 block w-full overflow-visible" fill="none" strokeLinecap="round" strokeWidth="13">
                    <path d={run(high, LAST + 1)} stroke="#cfcfca" strokeWidth="3" />
                    <g className="pr-ease" style={{ opacity: out ? 0.2 : 1 }}>
                      <path d={run(0, high)} stroke="#141210" strokeOpacity="0.35" strokeWidth="14" />
                      <path d={run(0, high)} stroke={r.tone} />
                      <path d={run(low, high)} stroke="#fff" strokeWidth="6" />
                    </g>
                  </svg>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="mt-1 pr-16 text-xs text-faint"><Sample />One dot is {STEP} °C. A ring means it depends on the grade. 800 °C applies to mixed metal oxides.</p>
      </div>
    </>
  );
}
