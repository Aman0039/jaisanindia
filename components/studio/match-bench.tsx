"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { nearestShades } from "@/content/shades";
import { formatLab, hexToLab, inkOn } from "@/lib/color";
import { useShortlist } from "@/lib/shortlist";
import { cn } from "@/lib/utils";
import { MatchControls } from "./match-controls";
import { useStudio } from "./studio-context";
import { describeShift, readDifference } from "./studio-utils";

/** Two colours butted edge to edge, the way a comparator shows them. */
export function MatchBench() {
  const { target, ownTarget, setSort, resetFilters, openShade, toggleSaved } = useStudio();
  const saved = useShortlist();
  const nearest = useMemo(() => nearestShades(target, 6), [target]);
  const [chosen, setChosen] = useState("");
  const [spoken, setSpoken] = useState("");
  const match = nearest.find((n) => n.shade.code === chosen) ?? nearest[0];
  const { shade, difference } = match;
  const reading = readDifference(difference);
  const targetLab = hexToLab(target);
  const shift = describeShift(targetLab, shade.lab);
  const isSaved = saved.includes(shade.code);
  const summary = `${shade.name}, difference ${difference.toFixed(1)}. ${reading.label}.`;

  // Dragging a colour picker changes the match many times a second; announce only where it settles.
  useEffect(() => {
    if (!ownTarget) return;
    const timer = setTimeout(() => setSpoken(summary), 700);
    return () => clearTimeout(timer);
  }, [summary, ownTarget]);

  const sortByMatch = () => { resetFilters(); setSort("match"); document.getElementById("library")?.scrollIntoView(); };

  return (
    <section id="match" aria-labelledby="match-heading" className="on-ink grid -scroll-mt-4 lg:grid-cols-12">
      <div className="px-[var(--gutter)] pt-24 pb-14 lg:col-span-5 lg:py-24 lg:pr-[clamp(2rem,4vw,5rem)] lg:pl-[max(var(--gutter),calc((100vw-96rem)/2+var(--gutter)))]">
        <h2 id="match-heading" className="display-md">Match a colour you already have</h2>
        <p className="mt-5 mb-10 max-w-[42ch] text-soft">Type a hex value, pick a colour, or take one from a photo. We compare it with all 60 shades using CIEDE2000, the difference formula colour laboratories use.</p>
        <MatchControls />
      </div>

      <div className="flex flex-col lg:col-span-7">
        <div className="relative grid min-h-[24rem] flex-1 grid-cols-2 lg:min-h-[32rem]">
          <div className="flex flex-col justify-end p-5 md:p-8" style={{ backgroundColor: target, color: inkOn(target) }}>
            <p className="display-sm">{ownTarget ? "Your colour" : "Example colour"}</p>
            <p className="data mt-1 text-sm sm:text-base">{target}</p>
            <p className="data text-sm max-sm:hidden">Lab {formatLab(targetLab)}</p>
          </div>
          <button type="button" onClick={() => openShade(shade.code)} aria-haspopup="dialog" className="flex flex-col items-end justify-end p-5 text-right focus-visible:outline-current focus-visible:-outline-offset-8 md:p-8" style={{ backgroundColor: shade.hex, color: inkOn(shade.hex) }}>
            <span className="display-sm underline decoration-1 underline-offset-[0.2em]">{shade.name}</span>
            <span className="data mt-1 text-sm sm:text-base">{shade.code}<span className="max-sm:hidden">, {shade.hex}</span></span>
            <span className="data text-sm max-sm:hidden">Lab {formatLab(shade.lab)}</span>
          </button>
          <p className="pointer-events-none absolute top-[42%] left-1/2 grid size-32 -translate-x-1/2 -translate-y-1/2 place-content-center rounded-full bg-paper text-center text-ink md:size-40">
            <span className="data font-display text-[2.75rem] leading-none tracking-[-0.03em] md:text-[3.5rem]">{difference.toFixed(1)}</span>
            <span className="mt-1 text-sm">ΔE 2000</span>
          </p>
        </div>

        <div role="group" aria-label="Six nearest shades" className="grid grid-cols-3 sm:grid-cols-6">
          {nearest.map((n) => {
            const on = n.shade.code === shade.code;
            return (
              <button key={n.shade.code} type="button" aria-pressed={on} onClick={() => setChosen(n.shade.code)} className="relative flex h-24 flex-col justify-end p-3 text-left text-sm leading-tight focus-visible:outline-current focus-visible:-outline-offset-6" style={{ backgroundColor: n.shade.hex, color: inkOn(n.shade.hex) }}>
                <span aria-hidden="true" className={cn("absolute inset-x-3 top-3 h-1 origin-left rounded-full bg-current transition-transform duration-300 ease-soft", on ? "scale-x-100" : "scale-x-0")} />
                <span className="font-medium">{n.shade.name}</span>
                <span className="data mt-0.5">{n.difference.toFixed(1)}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-x-10 gap-y-6 px-[var(--gutter)] py-10 md:grid-cols-[1fr_auto] md:items-end lg:pl-10">
          <div>
            <p className="display-sm">{reading.label}</p>
            <p className="mt-2 max-w-[48ch] text-soft">{shift ? `${shade.name} is ${shift} than ${ownTarget ? "your colour" : "the example"}. ` : ""}{reading.detail}{difference >= 3.5 && <> Send us your sample and <Link href="/request-sample" className="text-foreground underline underline-offset-4 hover:no-underline">we will match it from scratch</Link>.</>}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => toggleSaved(shade.code)} aria-pressed={isSaved}>{isSaved ? "Saved" : "Save this shade"}</Button>
            <Button variant="outline" onClick={sortByMatch} disabled={!ownTarget}>Sort the library by it</Button>
          </div>
        </div>
        <p role="status" className="sr-only">{spoken}</p>
      </div>
    </section>
  );
}
