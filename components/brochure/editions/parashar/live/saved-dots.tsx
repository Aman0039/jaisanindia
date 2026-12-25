"use client";
import { getShade } from "@/content/shades";
import { useShortlist } from "@/lib/shortlist";

export function SavedDots() {
  const saved = useShortlist().map(getShade).filter((s) => s !== undefined);
  if (!saved.length) return null;
  return (
    <div className="bk-live-only flex items-center gap-3 text-sm">
      <ul className="flex -space-x-2">{saved.map((s) => <li key={s.code} title={s.name} className="size-9 rounded-full ring-2 ring-background" style={{ backgroundColor: s.hex }}><span className="sr-only">{s.name}, {s.code}</span></li>)}</ul>
      <span className="text-soft">{saved.length === 1 ? "Your saved shade goes with it." : "Your saved shades go with it."}</span>
    </div>
  );
}
