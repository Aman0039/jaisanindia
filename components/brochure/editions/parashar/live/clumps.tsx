"use client";
import { useState } from "react";
import { Choice } from "../../../live/choice";

type Points = readonly (readonly [number, number])[];

export function Clumps({ stages, groups }: { stages: readonly Points[]; groups: readonly number[] }) {
  const [count, setCount] = useState(groups[0]);
  const at = groups.indexOf(count), label = at === groups.length - 1 ? "256 separate grains" : `${count} clumps of ${256 / count} grains`;
  return (
    <div className="bk-live-only flex min-h-0 flex-1 flex-col pt-3">
      <svg viewBox="0 0 576 576" role="img" aria-label={label} className="block min-h-0 w-full flex-1 overflow-visible max-[960px]:aspect-square max-[960px]:flex-none" fill="var(--pr-crimson)">
        {stages[at].map(([x, y], i) => <circle key={i} r="8.5" className="pr-move" style={{ transform: `translate(${x}px, ${y}px)`, transitionDelay: `${(i * 37) % 180}ms` }} />)}
      </svg>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Choice label="Number of clumps" options={groups} value={count} onChange={setCount} />
        <p aria-live="polite" className="data text-sm text-soft">{label}</p>
      </div>
    </div>
  );
}
