"use client";
import { useState } from "react";
import { brochureCopy } from "@/content/brochure";
import { Choice } from "./choice";

const DOSES = [1, 2, 3, 4] as const;
/** Two pellets in 200 make one per cent. Scattered, as a dosing unit would leave them. */
const COLOURED = [66, 133, 28, 174, 91, 9, 157, 112];

export function DoseDemo() {
  const [dose, setDose] = useState<(typeof DOSES)[number]>(2);
  const { title, lead, printTitle, note } = brochureCopy.masterbatch.dose;
  return (
    <div className="bk-pad flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-lg">{title}</h3>
        <Choice label={title} options={DOSES} value={dose} format={(d) => `${d}%`} onChange={setDose} className="bk-live-only" />
      </div>
      <div role="img" aria-label={`${dose * 2} of 200 pellets carry the colour`} className="-mx-12 mt-8 grid grid-cols-20 gap-[1%] px-[1%]">
        {Array.from({ length: 200 }, (_, i) => {
          const at = COLOURED.indexOf(i);
          const on = at >= 0 && at < dose * 2;
          return (
            <span key={i} className="relative aspect-square rounded-full bg-paper shadow-[inset_-0.15em_-0.2em_0.4em_rgb(20_18_16/0.14)]">
              {at >= 0 && <span className={`absolute inset-0 rounded-full bg-pigment shadow-[inset_-0.15em_-0.2em_0.4em_rgb(20_18_16/0.25)] transition-[transform,opacity] duration-500 ease-soft ${on ? "scale-100 opacity-100" : "scale-0 opacity-0"}`} />}
            </span>
          );
        })}
      </div>
      <div className="bk-print-only mt-12">
        <h3 className="text-base">{printTitle}</h3>
        <dl className="mt-3 grid grid-cols-4 border-t border-line pt-3">
          {DOSES.map((d) => <div key={d}><dt className="data text-sm text-soft">At {d}%</dt><dd className="data mt-1 text-xl leading-none">{d * 10} kg</dd></div>)}
        </dl>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-8 pt-8">
        <p><span className="data block font-display text-6xl leading-[0.85] tracking-[-0.045em]">{dose}%</span><span className="mt-3 block text-sm text-soft">{lead}</span></p>
        <p aria-live="polite"><span className="data block font-display text-6xl leading-[0.85] tracking-[-0.045em]">{dose * 10}<span className="text-3xl tracking-normal"> kg</span></span><span className="mt-3 block text-sm text-soft">colours a tonne of mix</span></p>
      </div>
      <p className="mt-6 text-xs text-faint">{note}</p>
    </div>
  );
}
