"use client";
import { getShade } from "@/content/shades";
import { useShortlist } from "@/lib/shortlist";

/** The shades saved while reading, shown again next to the sample request. */
export function SavedShades() {
  const saved = useShortlist().map(getShade).filter((s) => s !== undefined);
  if (!saved.length) return null;
  return (
    <div className="bk-live-only mt-8">
      <p className="text-sm">{saved.length === 1 ? "The shade you saved" : `The ${saved.length} shades you saved`} will be added to your request.</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {saved.map((s) => <li key={s.code} title={s.name} className="size-12 rounded-full ring-1 ring-on-pigment/50" style={{ backgroundColor: s.hex }}><span className="sr-only">{s.name}, {s.code}</span></li>)}
      </ul>
    </div>
  );
}
