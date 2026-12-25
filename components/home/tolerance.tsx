"use client";
import { useMemo, useState } from "react";
import { Slider } from "radix-ui";
import { usePigment } from "@/components/site/pigment-provider";
import { deltaE, hexToLab, hexToRgb, inkOn, luminance } from "@/lib/color";

const CLOSE = 0.5;

/** Moves a colour towards black (or white, when it is dark) until it is the wanted distance away. */
function shifted(hex: string, distance: number) {
  const { r, g, b } = hexToRgb(hex), base = hexToLab(hex), aim = luminance(hex) < 0.08 ? 255 : 0;
  let out = hex;
  for (let t = 0.002; t < 0.6; t += 0.002) {
    out = `#${[r, g, b].map((v) => Math.round(v + (aim - v) * t).toString(16).padStart(2, "0")).join("")}`;
    if (deltaE(base, hexToLab(out)) >= distance) break;
  }
  return out;
}

/** Two halves of one colour field. Push the difference up and the join appears. */
export function Tolerance() {
  const { shade } = usePigment();
  const [distance, setDistance] = useState(CLOSE);
  const batch = useMemo(() => shifted(shade.hex, distance), [shade.hex, distance]);
  const label = "absolute bottom-5 font-medium md:bottom-7";
  return (
    <div>
      <div className="relative flex h-[clamp(14rem,34vw,32rem)]" style={{ color: inkOn(shade.hex) }}>
        <div className="flex-1" style={{ backgroundColor: shade.hex }}><span className={`${label} left-[var(--gutter)]`}>Your standard</span></div>
        <div className="flex-1" style={{ backgroundColor: batch }}><span className={`${label} right-[var(--gutter)]`}>The batch</span></div>
      </div>
      <div className="shell mt-6 grid items-center gap-x-8 gap-y-4 md:grid-cols-12">
        <p className="md:col-span-5" aria-live="polite">
          <span className="data font-display text-3xl tracking-[-0.03em]">ΔE {distance.toFixed(1)}</span>
          <span className="ml-3 text-soft">{distance <= CLOSE ? "most eyes see one colour" : distance < 2 ? "visible side by side" : "plainly two colours"}</span>
        </p>
        <Slider.Root min={0.5} max={6} step={0.5} value={[distance]} onValueChange={([v]) => setDistance(v)} className="relative flex h-11 touch-none items-center md:col-span-7">
          <Slider.Track className="relative h-[3px] grow rounded-full bg-foreground/25"><Slider.Range className="absolute h-full rounded-full bg-foreground" /></Slider.Track>
          <Slider.Thumb aria-label="Colour difference between the two halves" aria-valuetext={`Delta E ${distance.toFixed(1)}`} className="block h-8 w-14 cursor-grab rounded-full border-2 border-foreground bg-pigment active:cursor-grabbing" />
        </Slider.Root>
      </div>
    </div>
  );
}
