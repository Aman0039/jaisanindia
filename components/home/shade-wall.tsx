"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { usePigment } from "@/components/site/pigment-provider";
import { shades, type Shade } from "@/content/shades";
import { inkOn } from "@/lib/color";
import { cn } from "@/lib/utils";
import { ShadeRadio } from "./shade-radio";

/** Every shade in the library, edge to edge. Pointing at one tries it on the whole site. */
export function ShadeWall() {
  const { shade, setShade } = usePigment();
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const choose = (next: Shade) => { window.clearTimeout(timer.current); setShade(next); };
  const preview = (next: Shade) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setShade(next), 90); };

  return (
    <section aria-labelledby="wall-title" className="pt-[clamp(5rem,11vw,10rem)]">
      <div className="shell grid items-end gap-x-8 gap-y-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="wall-title" className="display-lg">Try a shade on.</h2>
          <p className="lede mt-5 max-w-[40ch]">Pick any of our {shades.length} library shades and this site wears it. The Colour Studio finds the nearest match to a colour of your own.</p>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-6 lg:col-span-5">
          <p aria-live="polite"><span className="display-sm block text-accent-text">{shade.name}</span><span className="data text-soft">{shade.code}, {shade.finish.toLowerCase()}</span></p>
          <Button asChild size="lg"><Link href="/colour-studio">Open the Colour Studio</Link></Button>
        </div>
      </div>
      <fieldset onPointerLeave={() => window.clearTimeout(timer.current)} className="mt-10 grid grid-flow-col grid-cols-6 grid-rows-10 md:mt-16 md:grid-cols-10 md:grid-rows-6 lg:grid-cols-[repeat(15,minmax(0,1fr))] lg:grid-rows-4">
        <legend className="sr-only">All library shades</legend>
        {shades.map((s) => {
          const on = s.code === shade.code;
          return (
            <ShadeRadio
              key={s.code} shade={s} group="wall-shade" checked={on} onChoose={choose} onHover={preview}
              className={cn("data h-14 text-[0.8125rem] transition-[scale,border-radius] duration-500 ease-soft has-[:focus-visible]:outline-offset-[-6px] sm:h-20 lg:h-[clamp(6rem,9.5vw,11rem)]", on && "z-10 scale-[1.18] rounded-2xl lg:rounded-[1.75rem]")}
              style={{ backgroundColor: s.hex, color: inkOn(s.hex), outlineColor: inkOn(s.hex) }}
            >
              <span aria-hidden="true" className={cn("pointer-events-none transition-opacity duration-300", on ? "opacity-100" : "opacity-0")}>{s.code.slice(4)}</span>
            </ShadeRadio>
          );
        })}
      </fieldset>
      <p className="shell mt-6 text-sm text-faint">Screens show colour approximately. Judge the final shade from a moulded plaque.</p>
    </section>
  );
}
