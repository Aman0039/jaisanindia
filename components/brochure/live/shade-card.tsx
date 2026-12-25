"use client";
import Link from "next/link";
import { useState } from "react";
import { usePigment } from "@/components/site/pigment-provider";
import { Button } from "@/components/ui/button";
import { formatLab } from "@/lib/color";
import { pageButton } from "../pages/parts";
import { SHORTLIST_LIMIT, shortlist, useShortlist } from "@/lib/shortlist";

export function ShadeCard() {
  const { shade } = usePigment();
  const saved = useShortlist().includes(shade.code);
  const [full, setFull] = useState(false);
  const rows = [
    ["Lab", formatLab(shade.lab)],
    ["Matched in", shade.polymers.join(", ")],
    ["Food contact", shade.foodContact ? "Grade available" : "Ask us"],
    ["Outdoor use", shade.outdoor ? "Grade available" : "Ask us"],
  ];
  return (
    <div>
      <div className="flex min-h-28 items-end bg-pigment px-7 pt-5 pb-5 text-on-pigment">
        <p className="flex flex-1 items-baseline justify-between gap-4"><span className="font-display text-3xl leading-none tracking-[-0.03em]">{shade.name}</span><span className="data text-sm">{shade.code}, {shade.finish.toLowerCase()}</span></p>
      </div>
      <dl className="mt-3 text-sm">
        {rows.map(([label, value]) => <div key={label} className="flex justify-between gap-6 border-b border-line py-1.5"><dt className="text-soft">{label}</dt><dd className="data text-right font-medium">{value}</dd></div>)}
      </dl>
      <p className="mt-3 text-xs text-faint">Screen colour is approximate. The physical plaque is the standard.</p>
      <div className="bk-live-only mt-4 flex flex-wrap items-center gap-3">
        <Button aria-pressed={saved} onClick={() => setFull(!shortlist.toggle(shade.code))} className={pageButton}>{saved ? "Saved to your request" : "Save this shade"}</Button>
        <Button asChild variant="outline" className={pageButton}><Link href="/colour-studio">Open the Colour Studio</Link></Button>
        <p role="status" className="text-xs text-soft">{full && !saved ? `You can save up to ${SHORTLIST_LIMIT} shades.` : ""}</p>
      </div>
    </div>
  );
}
