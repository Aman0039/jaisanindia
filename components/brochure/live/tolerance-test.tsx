"use client";
import { useMemo, useState } from "react";
import { usePigment } from "@/components/site/pigment-provider";
import { brochureCopy } from "@/content/brochure";
import { deltaE, hexToLab, hexToRgb } from "@/lib/color";
import { Choice } from "./choice";

const DIFFERENCES = [0.5, 1, 2, 5] as const;

/** Shift a colour towards black (or white, if it is very dark) until it is the asked distance away. */
function missBy(hex: string, difference: number) {
  const from = hexToRgb(hex), lab = hexToLab(hex);
  const goal = lab.L < 30 ? 255 : 0;
  const mix = (t: number) => `#${[from.r, from.g, from.b].map((v) => Math.round(v + (goal - v) * t).toString(16).padStart(2, "0")).join("")}`;
  let best = hex, gap = Infinity;
  for (let t = 0; t < 0.5; t += 0.002) {
    const candidate = mix(t), error = Math.abs(deltaE(lab, hexToLab(candidate)) - difference);
    if (error < gap) { best = candidate; gap = error; }
  }
  return best;
}

export function ToleranceTest() {
  const { shade } = usePigment();
  const [difference, setDifference] = useState<(typeof DIFFERENCES)[number]>(0.5);
  const batch = useMemo(() => missBy(shade.hex, difference), [shade.hex, difference]);
  const { title, body, printBody, note } = brochureCopy.quality;
  return (
    <>
      <div className="flex h-[46%] flex-col p-12 transition-colors duration-500 max-[960px]:h-[34svh]" style={{ backgroundColor: batch }}>
        <p className="data font-display text-6xl leading-[0.85] tracking-[-0.045em]">ΔE {difference.toFixed(1)}</p>
      </div>
      <div className="flex flex-1 flex-col px-12 pt-12 pb-16">
        <h2 className="text-6xl leading-[0.92] tracking-[-0.045em]">{title}</h2>
        <p className="bk-live-only mt-6 max-w-[44ch]">{body}</p>
        <p className="bk-print-only mt-6 max-w-[44ch]">{printBody}</p>
        <Choice label="Colour difference, delta E" options={DIFFERENCES} value={difference} format={(d) => `ΔE ${d}`} onChange={setDifference} className="bk-live-only mt-auto pt-8" />
        <p className="mt-5 text-xs">{note}</p>
      </div>
    </>
  );
}
