"use client";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Remedy = { problem: string; code: string; name: string; use: string; dosage: string };

const row = (n: number) => Array.from({ length: n }, (_, i) => i);

/** What each additive does, 300 x 100. Copper is the plastic, flame is the additive at work. */
const drawings: Record<string, ReactNode> = {
  "SA-100": (
    <>
      <path d="M0 62H300M0 84H300" className="jx-line" />
      {row(12).map((i) => <path key={i} d={`M${2 + i * 23} 0L${36 + i * 23} 60`} className="jx-line" />)}
      {row(12).map((i) => <circle key={i} cx={36.5 + i * 23} cy="64" r="4.5" fill="var(--jx-flame)" />)}
    </>
  ),
  "SA-200": (
    <>
      <path d="M0 30H270M0 42H270M30 58H300M30 70H300" className="jx-line" />
      {row(10).map((i) => <circle key={i} cx={42 + i * 24} cy="50" r="7" fill="var(--jx-flame)" />)}
      <path d="M255 18h36l-7-5M45 82H9l7 5" className="jx-line jx-line-hot" />
    </>
  ),
  "SA-300": (
    <>
      <path d="M0 34H300M0 56H300" className="jx-line" />
      {row(9).map((i) => <path key={i} d={`M${16 + i * 33} 14v12M${10 + i * 33} 20h12`} className="jx-line" />)}
      <path d="M0 34H262C290 34 284 50 284 62V84M266 84h36M273 91h22M280 98h8" className="jx-line jx-line-hot" />
    </>
  ),
  "SA-400": (
    <>
      <path d="M0 58H300M0 88H300" className="jx-line" />
      {row(24).map((i) => <path key={i} d={`M${6 + i * 12.6} 62V84`} className="jx-line jx-line-hot" />)}
      <path d="M150 54C126 44 134 24 152 4C154 20 172 28 166 44C164 50 158 54 150 54Z" className="jx-line" />
    </>
  ),
};

const Drawing = ({ code, className }: { code: string; className?: string }) => <svg viewBox="0 -2 300 102" aria-hidden="true" className={cn("w-full overflow-hidden", className)}>{drawings[code]}</svg>;

/** Pick what goes wrong; the page answers with the grade. On paper all four answers are printed. */
export function Remedies({ remedies, label }: { remedies: Remedy[]; label: string }) {
  const [picked, setPicked] = useState(0);
  return (
    <>
      <div role="group" aria-label={label} className="bk-live-only mt-6 flex flex-col">
        {remedies.map((r, i) => <button key={r.code} type="button" aria-pressed={i === picked} onClick={() => setPicked(i)} className="jx-tab py-2.5"><span className="jx-thin block text-2xl leading-[1.15]">{r.problem}</span></button>)}
      </div>
      <div aria-live="polite" className="bk-live-only mt-auto grid border-t border-line pt-6">
        {remedies.map((r, i) => (
          <div key={r.code} aria-hidden={i !== picked} className={cn("jx-fade [grid-area:1/1]", i === picked ? "opacity-100" : "translate-y-2 opacity-0")}>
            <Drawing code={r.code} />
            <div className="mt-5 grid grid-cols-[auto_1fr_auto] items-end gap-6 max-[960px]:grid-cols-[1fr_auto]">
              <p className="data jx-thin text-5xl leading-[0.85] whitespace-nowrap text-(--jx-flame)">{r.code}</p>
              <p className="text-base leading-snug max-[960px]:order-last max-[960px]:col-span-2"><strong className="block font-medium">{r.name}</strong><span className="text-soft">{r.use}</span></p>
              <p className="data text-right text-base leading-snug whitespace-nowrap"><span className="block font-medium">{r.dosage}</span><span className="text-soft">of the mix</span></p>
            </div>
          </div>
        ))}
      </div>
      <ul className="bk-print-only mt-auto">
        {remedies.map((r) => (
          <li key={r.code} className="grid grid-cols-[3fr_2fr] items-center gap-8 border-t border-line py-4">
            <div><p className="jx-thin text-2xl">{r.problem}</p><p className="mt-2 text-sm leading-snug"><strong className="data font-medium text-(--jx-flame)">{r.code}</strong> {r.name}, {r.dosage}<span className="block text-soft">{r.use}</span></p></div>
            <Drawing code={r.code} />
          </li>
        ))}
      </ul>
    </>
  );
}
