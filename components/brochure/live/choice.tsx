"use client";
import { cn } from "@/lib/utils";

type ChoiceProps<T extends string | number> = { label: string; options: readonly T[]; value: T; format?: (value: T) => string; onChange: (value: T) => void; className?: string };

/** A short row of pellet-shaped options. */
export function Choice<T extends string | number>({ label, options, value, format = String, onChange, className }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => (
        <button key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)} className="data min-h-9 min-w-9 max-[960px]:min-h-[2.75rem] max-[960px]:min-w-[3.5rem] rounded-full border border-foreground/40 px-5 py-2 text-sm leading-tight font-medium transition-colors duration-300 hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background">
          {format(option)}
        </button>
      ))}
    </div>
  );
}
