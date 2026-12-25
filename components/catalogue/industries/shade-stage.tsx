"use client";
import Link from "next/link";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { usePigment } from "@/components/site/pigment-provider";
import { Button } from "@/components/ui/button";
import type { Shade } from "@/content/shades";
import { inkOn } from "@/lib/color";
import { SHORTLIST_LIMIT, shortlist, useShortlist } from "@/lib/shortlist";
import { cn } from "@/lib/utils";
import { solidOnField } from "../tone";

/** The parts this industry makes, on a full field of whichever shade is chosen. */
export function ShadeStage({ shades, partsLine }: { shades: Shade[]; partsLine: string }) {
  const { shade: current, setShade } = usePigment();
  const saved = useShortlist().includes(current.code);
  const save = () => {
    if (!shortlist.toggle(current.code)) toast(`You can save up to ${SHORTLIST_LIMIT} shades. Remove one first.`);
  };

  return (
    <section aria-labelledby="palette" className="on-pigment section">
      <div className="shell">
        <h2 id="palette" className="display-lg max-w-[18ch]">{partsLine}</h2>
        <div className="mt-16 grid gap-10 md:mt-28 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <p id="palette-hint" className="max-w-[46ch]">Shades this industry asks for. Choose one to see it at full size.</p>
            <ul aria-describedby="palette-hint" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {shades.map((shade) => {
                const selected = shade.code === current.code;
                return (
                  <li key={shade.code}>
                    <button type="button" aria-pressed={selected} onClick={() => setShade(shade)} style={{ backgroundColor: shade.hex, color: inkOn(shade.hex) }} className={cn("flex h-28 w-full flex-col justify-between rounded-lg border border-foreground/35 p-4 text-left leading-tight transition-transform duration-300 ease-soft hover:-translate-y-1 md:h-32", selected && "border-2 border-foreground")}>
                      <span className="flex w-full justify-between"><span className="data text-sm">{shade.code}</span>{selected && <Check aria-hidden="true" className="size-5" />}</span>
                      <span className="font-medium">{shade.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p aria-live="polite" className="display-sm">{current.name}, {current.code}</p>
            <p className="mt-2 max-w-[38ch]">{current.finish} finish, for {current.polymers.join(", ")}. Screen colour is approximate, so approve a moulded plaque.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button className={solidOnField} aria-pressed={saved} onClick={save}>{saved ? "Saved to your list" : "Save this shade"}</Button>
              <Button asChild variant="outline"><Link href="/colour-studio">Open the Colour Studio</Link></Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
