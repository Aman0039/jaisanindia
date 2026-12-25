"use client";
import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Slider } from "./slider";

const COUNT = 154, CLUMPS = 7, TURN = 2.39996, CX = 172, CY = 268;
const px = (n: number) => `${n.toFixed(1)}px`;

/** Every particle has two homes: a tight clump, and its own place on a sunflower spiral. */
const grains = Array.from({ length: COUNT }, (_, i) => {
  const home = i % CLUMPS, rank = Math.floor(i / CLUMPS);
  const ringAngle = home * 1.047 + 0.4, ring = home === CLUMPS - 1 ? 0 : 88;
  const packed = 3.1 * Math.sqrt(rank + 0.4);
  const x = CX + Math.cos(ringAngle) * ring + Math.cos(rank * TURN) * packed, y = CY + Math.sin(ringAngle) * ring + Math.sin(rank * TURN) * packed;
  const far = 136 * Math.sqrt((i + 0.5) / COUNT), angle = i * TURN;
  return { x, y, dx: CX + Math.cos(angle) * far - x, dy: CY + Math.sin(angle) * far - y, r: 3.5 + ((i * 7) % 4) * 0.45 };
});

/** A pellet cut across: resin with pigment in it. */
function CutPellet({ mix, label, className }: { mix: number; label: string; className?: string }) {
  return (
    <svg viewBox="0 0 440 430" role="img" aria-label={label} className={className} style={{ "--mix": mix } as CSSProperties}>
      <path d="M265 386L397 282A150 150 0 0 0 211 46L79 150Z" fill="#ea6500" />
      <path d="M79 150L211 46A150 150 0 0 1 290 34L158 138Z" fill="#ff9a1f" />
      <circle cx={CX} cy={CY} r="150" fill="#ff9a1f" />
      <circle cx={CX} cy={CY} r="145" fill="#ffe3b0" />
      {grains.map((g, i) => (
        <g key={i} className="sw-grain" style={{ "--dx": px(g.dx), "--dy": px(g.dy) } as CSSProperties}>
          <circle className="sw-coat" cx={g.x.toFixed(1)} cy={g.y.toFixed(1)} r={(g.r + 2.6).toFixed(1)} fill="#ffc64a" />
          <circle cx={g.x.toFixed(1)} cy={g.y.toFixed(1)} r={g.r.toFixed(1)} fill="#a33f00" />
        </g>
      ))}
    </svg>
  );
}

const stages = [
  { until: 25, title: "Clumps", body: "Dry pigment sticks to itself. A clump that reaches your part shows up as a speck, and its colour is wasted." },
  { until: 75, title: "Coming apart", body: "Heat melts the carrier and the screw shears the clumps. Resin starts to get in between the particles." },
  { until: 101, title: "Every particle apart", body: "Each one sits alone in its own coat of carrier. This is what fills a finished pellet, ready to spread through your melt." },
] as const;

export function Cutaway() {
  const [mix, setMix] = useState(6);
  const stage = stages.findIndex((s) => mix < s.until);
  return (
    <>
      <div className="bk-live-only flex min-h-0 flex-1 flex-col">
        <CutPellet mix={(mix / 100) ** 2} label={`A pellet cut open: ${stages[stage].title.toLowerCase()}`} className="mt-4 min-h-0 w-full flex-1 overflow-visible max-[960px]:my-6" />
        <Slider label="Work the mix" value={mix} min={0} max={100} step={1} text={stages[stage].title} onChange={setMix} ends={["Raw pigment", "Finished masterbatch"]} />
        <div aria-live="polite" className="mt-3 grid pr-24 max-[960px]:pr-0">
          {stages.map((s, i) => (
            <div key={s.title} aria-hidden={i !== stage} className={cn("sw-reveal [grid-area:1/1]", i !== stage && "invisible opacity-0")}>
              <h3 className="font-display-italic text-2xl">{s.title}</h3><p className="mt-1.5 text-sm leading-normal text-soft">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="bk-print-only mt-auto pb-4">
        <CutPellet mix={1} label="A finished pellet cut open: every particle apart" className="ml-auto w-[74%] overflow-visible" />
        <div className="-mt-[20%] grid grid-cols-[2fr_3fr] items-end gap-8">
          <div><CutPellet mix={0} label="A pellet of badly mixed pigment, in clumps" className="w-full overflow-visible" /><h3 className="font-display-italic mt-3 text-xl">{stages[0].title}</h3><p className="mt-1 text-xs leading-normal text-soft">{stages[0].body}</p></div>
          <div><h3 className="font-display-italic text-2xl">{stages[2].title}</h3><p className="mt-1.5 text-sm leading-normal text-soft">{stages[2].body}</p></div>
        </div>
      </div>
    </>
  );
}
