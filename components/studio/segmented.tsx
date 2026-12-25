"use client";
import { useId } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

type SegmentedProps<T extends string> = { legend: string; options: { value: T; label: string }[]; value: T; onChange: (value: T) => void; showLegend?: boolean; className?: string };

/** One choice from a few. Native radios, so arrow keys work without extra code. */
export function Segmented<T extends string>({ legend, options, value, onChange, showLegend = false, className }: SegmentedProps<T>) {
  const id = useId();
  return (
    <fieldset className={cn("flex min-w-0 items-center gap-3", className)}>
      <legend className={cn(showLegend ? "float-left text-sm text-faint" : "sr-only")}>{legend}</legend>
      <div className="flex min-w-0 rounded-full border border-foreground/40 p-[3px] max-sm:w-full">
        {options.map((option) => {
          const checked = option.value === value;
          return (
            <label key={option.value} className={cn("relative cursor-pointer rounded-full px-3.5 py-2 text-center text-sm leading-5 whitespace-nowrap transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring max-sm:flex-1 max-sm:px-2", checked ? "text-background" : "text-foreground hover:bg-foreground/8")}>
              {checked && <motion.span layoutId={id} aria-hidden="true" className="absolute inset-0 rounded-full bg-foreground" transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} />}
              <input type="radio" name={id} value={option.value} checked={checked} onChange={() => onChange(option.value)} className="absolute inset-0 cursor-pointer appearance-none opacity-0" />
              <span className="relative">{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
