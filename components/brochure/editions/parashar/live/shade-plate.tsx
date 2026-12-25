"use client";
import Link from "next/link";
import { useState } from "react";
import { usePigment } from "@/components/site/pigment-provider";
import { Button } from "@/components/ui/button";
import { nearestShades } from "@/content/shades";
import { SHORTLIST_LIMIT, shortlist, useShortlist } from "@/lib/shortlist";
import { Sample } from "@/components/site/sample-note";
import { pageButton } from "../../../pages/parts";

const signed = (v: number) => `${v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}`;

/** The shade picked on the facing page, as one large disc with its reading and its neighbours. */
export function ShadePlate() {
  const { shade, setShade } = usePigment();
  const saved = useShortlist().includes(shade.code);
  const [full, setFull] = useState(false);
  const { L, a, b } = shade.lab;
  const axes = [
    { name: "Black to white", symbol: "L*", value: L, at: L, ends: ["#141210", "#f4f4f2"] },
    { name: "Green to red", symbol: "a*", value: a, at: (a + 100) / 2, ends: ["#00A08A", "#E8362B"] },
    { name: "Blue to yellow", symbol: "b*", value: b, at: (b + 100) / 2, ends: ["#1E88E5", "#FBC02D"] },
  ];
  return (
    <div className="bk-live-only flex flex-1 flex-col overflow-hidden">
      <div className="relative h-[37cqw] shrink-0 max-[960px]:h-[72vw]">
        <span aria-hidden="true" className="absolute top-[-34%] right-[-9%] aspect-square h-[134%] rounded-full bg-pigment ring-1 ring-ink/15 transition-colors duration-600" />
      </div>
      <div className="flex flex-1 flex-col px-12 pt-3 pb-16">
        <h2 className="text-5xl">{shade.name}</h2>
        <p className="data mt-3 text-sm text-soft">{shade.code}, {shade.finish.toLowerCase()}. For {shade.polymers.join(", ")}.{shade.outdoor && " Outdoor grade available."}</p>
        <dl className="mt-5 space-y-1">
          {axes.map((x) => (
            <div key={x.symbol} className="grid grid-cols-[6fr_10fr_2.4fr] items-center gap-5 text-sm">
              <dt>{x.name}</dt>
              <dd aria-hidden="true" className="relative flex h-7 items-center justify-between"><span className="absolute inset-x-3 h-px bg-foreground/40" />{x.ends.map((c) => <span key={c} className="relative size-3 rounded-full ring-1 ring-ink/20" style={{ backgroundColor: c }} />)}<span className="absolute inset-x-3 inset-y-0"><span className="absolute top-1/2 size-7 -translate-1/2 rounded-full bg-pigment ring-1 ring-foreground" style={{ left: `${x.at.toFixed(1)}%` }} /></span></dd>
              <dd className="data text-right font-medium">{signed(x.value)}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex items-center gap-4 pt-5">
          <p className="mr-auto text-sm leading-tight text-soft">Closest in<br />the library</p>
          {nearestShades(shade.hex, 5).slice(1).map(({ shade: s, difference }) => (
            <button key={s.code} type="button" onClick={() => setShade(s)} aria-label={`${s.name}, ΔE ${difference.toFixed(1)}`} title={s.name} className="group data flex flex-col items-center gap-1.5 text-xs"><span aria-hidden="true" className="size-12 rounded-full ring-1 ring-ink/20 transition-transform duration-500 ease-soft group-hover:scale-110" style={{ backgroundColor: s.hex }} />ΔE {difference.toFixed(1)}</button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button aria-pressed={saved} onClick={() => setFull(!shortlist.toggle(shade.code))} className={pageButton}>{saved ? "Saved to your request" : "Save this shade"}</Button>
          <Button asChild variant="outline" className={pageButton}><Link href="/colour-studio">Open the Colour Studio</Link></Button>
        </div>
        <p role="status" className="mt-3 pr-10 text-xs text-faint">{full && !saved ? `You can save up to ${SHORTLIST_LIMIT} shades.` : <><Sample>{"Sample library. "}</Sample>Screen colour is approximate: the moulded plaque is the standard.</>}</p>
      </div>
    </div>
  );
}
