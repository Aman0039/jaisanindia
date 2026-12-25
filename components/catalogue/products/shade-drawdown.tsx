"use client";
import { Check } from "lucide-react";
import { usePigment } from "@/components/site/pigment-provider";
import type { Shade } from "@/content/shades";
import { inkOn } from "@/lib/color";
import { cn } from "@/lib/utils";

/** Shades set side by side like a drawdown card. Choosing one colours the whole site. */
export function ShadeDrawdown({ shades }: { shades: Shade[] }) {
  const { shade: current, setShade } = usePigment();
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:flex lg:gap-0">
      {shades.map((shade) => {
        const selected = shade.code === current.code;
        return (
          <li key={shade.code} className="last:odd:max-sm:col-span-2 lg:flex-1">
            <button type="button" aria-pressed={selected} onClick={() => setShade(shade)} className="group block w-full text-left focus-visible:relative focus-visible:z-10">
              <span className="block overflow-hidden pt-4">
                <span className={cn("flex h-28 items-end justify-end p-4 transition-transform duration-500 ease-soft lg:h-72", selected ? "-translate-y-4" : "group-hover:-translate-y-2")} style={{ backgroundColor: shade.hex, color: inkOn(shade.hex), boxShadow: `0 1rem 0 ${shade.hex}` }}>
                  {selected && <Check aria-hidden="true" className="size-6" />}
                </span>
              </span>
              <span className="mt-4 block pr-3 leading-snug font-medium">{shade.name}</span>
              <span className="data block text-sm text-faint">{shade.code}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
