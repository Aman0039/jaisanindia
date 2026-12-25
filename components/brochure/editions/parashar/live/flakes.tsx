"use client";
import { useState } from "react";
import type { Grade } from "@/content/products";
import { Choice } from "../../../live/choice";
import { dotPath, mix, packed, seeded } from "../dots";

/** Moulded base, then the flake colour out of the light, near it and in it. */
const LOOKS = [
  { base: "#23272E", far: "#4A515C", near: "#A9B2BF", lit: "#FFFFFF" },
  { base: "#2E1B08", far: "#6B4416", near: "#C98F33", lit: "#FFEBB0" },
  { base: "#1A1238", far: "#4B2F9E", near: "#1FA39A", lit: "#FFD36B" },
];
const BANDS = 14, TILTS = 4, R = 290;
const random = seeded(31);
const buckets = Array.from({ length: BANDS * TILTS }, () => [] as { x: number; y: number }[]);
for (const p of packed(1150, 8.35)) {
  const band = Math.floor(((p.x + p.y * 0.5) / (R * 1.12) + 1) / 2 * BANDS);
  buckets[Math.min(BANDS - 1, Math.max(0, band)) * TILTS + Math.floor(random() * TILTS)].push({ x: 300 + p.x, y: 300 + p.y });
}
const flakes = buckets.map((dots, i) => ({ d: dotPath(dots), at: Math.floor(i / TILTS) / (BANDS - 1) + ((i % TILTS) / (TILTS - 1) - 0.5) * 0.42 }));

export function Flakes({ grades }: { grades: readonly Grade[] }) {
  const [name, setName] = useState(grades[2].name), [angle, setAngle] = useState(28);
  const look = LOOKS[grades.findIndex((g) => g.name === name)], light = angle / 60;
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-4">
      <svg viewBox="0 0 600 600" role="img" aria-label={`A disc moulded in ${name.toLowerCase()}, seen from ${angle} degrees`} className="block min-h-0 w-full flex-1 max-[960px]:aspect-square max-[960px]:flex-none" fill="none" strokeLinecap="round">
        <circle cx="300" cy="300" r="298" fill={look.base} className="pr-ease" />
        {flakes.map(({ d, at }, i) => {
          const glint = Math.exp(-(((at - light) / 0.3) ** 2));
          return <path key={i} d={d} strokeWidth={8 + Math.round(glint * 6)} stroke={glint > 0.5 ? mix(look.near, look.lit, (glint - 0.5) * 2) : mix(look.far, look.near, glint * 2)} />;
        })}
      </svg>
      <div className="bk-live-only mt-2">
        <label className="flex items-center gap-5 text-sm"><span className="shrink-0">Turn it</span><input type="range" min={0} max={60} step={1} value={angle} aria-valuetext={`${angle} degrees`} onChange={(e) => setAngle(+e.target.value)} className="pr-range w-full" /></label>
        <Choice label="Effect pigment" options={grades.map((g) => g.name)} value={name} onChange={setName} />
      </div>
    </div>
  );
}
