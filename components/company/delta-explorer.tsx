"use client";
import { useMemo, useState } from "react";
import { usePigment } from "@/components/site/pigment-provider";
import { nearestShades } from "@/content/shades";
import { deltaE, inkOn, type Lab } from "@/lib/color";
import { cn } from "@/lib/utils";

const TOLERANCE = 0.5;
const verdicts: [limit: number, text: string][] = [
  [TOLERANCE, "Inside a tolerance of 0.5. With the two parts touching, almost nobody finds the seam."],
  [1, "Just outside it. A trained eye may just see it in good light."],
  [2, "Visible if you look for it, once the parts sit side by side."],
  [4, "Most people now see two colours."],
  [Infinity, "Plainly two different colours."],
];

// Squared, so the small differences that matter get most of the slider.
const share = (position: number) => (position / 100) ** 2;
const mix = (a: Lab, b: Lab, t: number): Lab => ({ L: a.L + (b.L - a.L) * t, a: a.a + (b.a - a.a) * t, b: a.b + (b.b - a.b) * t });

/** Two swatches with no gap. The visitor lets the batch drift and watches the seam and the number. */
export function DeltaExplorer() {
  const { shade } = usePigment();
  const neighbours = useMemo(() => nearestShades(shade.hex, 4).filter((n) => n.shade.code !== shade.code).slice(0, 3).map((n) => n.shade), [shade]);
  const [position, setPosition] = useState(50);
  const [choice, setChoice] = useState(0);
  const target = neighbours[choice];

  const difference = deltaE(shade.lab, mix(shade.lab, target.lab, share(position)));
  const verdict = verdicts.find(([limit]) => difference < limit)![1];
  const toleranceAt = useMemo(() => Array.from({ length: 101 }, (_, i) => i).find((i) => deltaE(shade.lab, mix(shade.lab, target.lab, share(i))) >= TOLERANCE) ?? 100, [shade, target]);
  const batch = `color-mix(in lab, ${target.hex} ${share(position) * 100}%, ${shade.hex})`;

  return (
    <div>
      <div className="grid h-[46svh] min-h-80 grid-cols-2" style={{ color: inkOn(shade.hex) }}>
        <div className="flex items-end" style={{ backgroundColor: shade.hex }}><p className="px-[var(--gutter)] pb-6 leading-snug"><span className="font-medium">Agreed standard</span><br />{shade.name}</p></div>
        <div className="flex items-end justify-end text-right" style={{ backgroundColor: batch }}><p className="px-[var(--gutter)] pb-6 leading-snug"><span className="font-medium">Batch</span><br />drifting towards {target.name}</p></div>
      </div>
      <div className="shell grid gap-x-8 gap-y-8 pt-10 lg:grid-cols-12 lg:pt-14">
        <p className="data font-display text-[clamp(4rem,9vw,8.5rem)] leading-[0.9] tracking-[-0.04em] whitespace-nowrap lg:col-span-5"><span className="text-[0.6em]">ΔE </span>{difference.toFixed(2)}</p>
        <div className="lg:col-span-6 lg:col-start-7">
          <label htmlFor="drift" className="font-medium">Let the batch drift</label>
          <div className="relative mt-3">
            <input id="drift" type="range" min={0} max={100} value={position} onChange={(e) => setPosition(Number(e.target.value))} aria-valuetext={`Delta E ${difference.toFixed(2)}. ${verdict}`} className="block h-11 w-full cursor-pointer appearance-none rounded-full bg-transparent [&::-moz-range-thumb]:size-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-foreground [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-foreground/20 [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-foreground/20 [&::-webkit-slider-thumb]:-mt-2.5 [&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-3.5 top-0">
              <span className="absolute top-3.5 h-10 w-px bg-foreground" style={{ left: `${toleranceAt}%` }} />
              <span className="data absolute top-14 -translate-x-1/2 text-sm whitespace-nowrap" style={{ left: `max(3rem, ${toleranceAt}%)` }}>Tolerance {TOLERANCE}</span>
            </div>
          </div>
          <p className="mt-12 min-h-[3.2em] max-w-[44ch] text-lg">{verdict}</p>
          <fieldset className="mt-6">
            <legend className="text-sm text-faint">Drift towards</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {neighbours.map((n, i) => (
                <button key={n.code} type="button" aria-pressed={i === choice} onClick={() => setChoice(i)} className={cn("inline-flex h-11 items-center gap-2.5 rounded-full border pr-5 pl-3 text-[0.9375rem] transition-colors", i === choice ? "border-foreground" : "border-line hover:border-foreground")}>
                  <span className="size-6 rounded-full border border-foreground/15" style={{ backgroundColor: n.hex }} />{n.name}
                </button>
              ))}
            </div>
          </fieldset>
          <p className="mt-6 text-sm text-faint">Your screen is not a measuring instrument. Treat what you see as a guide and the number as the lesson.</p>
        </div>
      </div>
    </div>
  );
}
