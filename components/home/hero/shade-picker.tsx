"use client";
import { motion } from "motion/react";
import { usePigment } from "@/components/site/pigment-provider";
import { heroShades } from "@/content/shades";
import { ShadeRadio } from "../shade-radio";

/** Eight pellets to choose from. The whole site follows the choice. */
export function ShadePicker() {
  const { shade, setShade } = usePigment();
  return (
    <div className="flex w-full flex-col gap-2 rounded-[1.75rem] bg-background p-3 sm:w-fit sm:flex-row sm:items-center sm:gap-7 sm:rounded-full sm:py-2.5 sm:pr-8 sm:pl-4">
      <fieldset className="flex justify-between max-sm:order-2 sm:gap-1">
        <legend className="sr-only">Choose a pigment for this site</legend>
        {heroShades.map((s) => (
          <ShadeRadio key={s.code} shade={s} group="hero-shade" checked={shade.code === s.code} onChoose={setShade} className="h-12 w-9 rounded-full sm:h-14 sm:w-10">
            {shade.code === s.code && <motion.span layoutId="hero-shade" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="pointer-events-none absolute inset-0 rounded-full border-2 border-foreground" />}
            <span className="pointer-events-none h-8 w-5 rounded-full transition-transform duration-300 ease-soft group-hover:scale-110 sm:h-10 sm:w-6" style={{ backgroundColor: s.hex }} />
          </ShadeRadio>
        ))}
      </fieldset>
      <p aria-live="polite" className="flex items-baseline justify-between gap-3 px-2 leading-tight sm:min-w-44 sm:flex-col sm:gap-0 sm:px-0">
        <span className="font-medium">{shade.name}</span>
        <span className="data text-sm text-soft">{shade.code}</span>
      </p>
    </div>
  );
}
