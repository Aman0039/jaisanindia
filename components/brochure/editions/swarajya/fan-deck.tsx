"use client";
import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { getShade } from "@/content/shades";
import { SHORTLIST_LIMIT, shortlist, useShortlist } from "@/lib/shortlist";
import { cn } from "@/lib/utils";
import { Sample } from "@/components/site/sample-note";
import { pageButton } from "../../pages/parts";
import { Fan, fanAngle, petal } from "./fan";

const decks = [
  { name: "Orange", codes: ["105", "103", "102", "101", "104"] },
  { name: "Yellow", codes: ["204", "203", "202", "201", "205"] },
  { name: "Red", codes: ["302", "301", "305", "306", "304"] },
  { name: "Pink", codes: ["403", "401", "402", "702", "701"] },
  { name: "Blue", codes: ["605", "606", "601", "608", "602"] },
  { name: "Green", codes: ["507", "652", "651", "505", "504"] },
  { name: "Neutral", codes: ["801", "804", "904", "903", "901"] },
].map((d) => ({ name: d.name, shades: d.codes.map((c) => getShade(`SWJ-${c}`)!) }));

const MOVES: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Seven fans of five shades. One is open on the page; its petals are the shades to choose from. */
export function FanDeck() {
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState(3);
  const [full, setFull] = useState(false);
  const deck = decks[at], shade = deck.shades[pick], saved = useShortlist().includes(shade.code);

  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const next = pick + (MOVES[event.key] ?? 0);
    if (!MOVES[event.key]) return;
    event.preventDefault();
    if (next < 0 || next >= deck.shades.length) return;
    setPick(next);
    event.currentTarget.querySelectorAll<SVGElement>("[role=radio]")[next].focus();
  };

  return (
    <div className="bk-pad flex min-h-0 flex-1 flex-col">
      <h2 className="absolute max-w-[7ch] text-4xl max-[960px]:static max-[960px]:max-w-none"><span className="bk-live-only">Pull out a petal.</span><span className="bk-print-only">Five to a fan.</span></h2>
      <div className="relative min-h-0 flex-1 max-[960px]:aspect-[1/1] max-[960px]:flex-none">
      <svg viewBox="-3 -100 112 118" role="radiogroup" aria-label={`${deck.name} shades`} onKeyDown={onKeyDown} className="absolute inset-0 size-full overflow-visible">
        {deck.shades.map((s, i) => (
          <g key={s.code} transform={`rotate(${fanAngle(i, 0.66, 57)})`}>
            <g role="radio" aria-checked={i === pick} aria-label={`${s.name}, ${s.code}`} tabIndex={i === pick ? 0 : -1} onClick={() => setPick(i)} className="sw-petal" style={{ transform: `translateY(${i === pick ? -7 : 0}px)` }}>
              <path d={petal} className="sw-ring" />
              <path d={petal} fill={s.hex} stroke="rgb(20 18 16 / 0.22)" strokeWidth="0.35" style={{ transition: "fill 0.5s" }} />
            </g>
          </g>
        ))}
      </svg>
      </div>
      <div className="flex items-end justify-between gap-6">
        <div aria-live="polite">
          <p className="font-display text-4xl leading-none tracking-[-0.03em]">{shade.name}</p>
          <p className="data mt-2 text-sm text-soft">{shade.code}, {shade.finish.toLowerCase()}, matched in {shade.polymers.join(", ")}</p>
        </div>
        <Button aria-pressed={saved} onClick={() => setFull(!shortlist.toggle(shade.code))} className={cn(pageButton, "bk-live-only")}>{saved ? "Saved" : "Save this shade"}</Button>
      </div>
      <div role="group" aria-label="Choose a fan" className="mt-4 grid grid-cols-7 gap-1 border-t border-line pt-4 max-[960px]:grid-cols-4">
        {decks.map((d, i) => (
          <button key={d.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className="group flex flex-col items-center rounded-lg pb-2 text-xs transition-colors duration-300 hover:bg-paper-deep aria-pressed:bg-paper-deep">
            <span className="relative block aspect-[4/3] w-full overflow-hidden"><Fan open={0.45} turn={48} tones={d.shades.map((s) => s.hex)} gap="#fff" className="absolute top-[88%] left-[20%] w-[136%] max-w-none -translate-1/2" /></span>
            {d.name}
          </button>
        ))}
      </div>
      <p className="mt-3 pr-32 text-xs leading-normal text-faint"><Sample>{"The shades are samples. "}</Sample>Screens and ink differ. The moulded plaque is the standard. <Link href="/colour-studio" className="bk-live-only underline underline-offset-2">See the full library</Link></p>
      <p role="status" className="sr-only">{full && !saved ? `You can save up to ${SHORTLIST_LIMIT} shades.` : ""}</p>
    </div>
  );
}
