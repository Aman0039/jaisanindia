"use client";
import { cn } from "@/lib/utils";
import { steps } from "./sample-draft";

/** Finished steps are buttons, so the visitor can go straight back to one. */
export function Progress({ current, onSelect }: { current: number; onSelect: (step: number) => void }) {
  return (
    <nav aria-label="Form progress">
      <ol className="grid grid-cols-4 gap-2 sm:gap-3">
        {steps.map((step, i) => {
          const done = i < current;
          const label = <span className={cn("mt-3 block truncate text-sm max-sm:sr-only", i > current ? "text-faint" : "font-medium")}>{step.label}</span>;
          const bar = <span aria-hidden="true" className="relative block h-2 overflow-hidden rounded-full bg-foreground/15"><span className={cn("absolute inset-0 origin-left rounded-full bg-foreground transition-transform duration-700 ease-soft", i <= current ? "scale-x-100" : "scale-x-0")} /></span>;
          return (
            <li key={step.id} aria-current={i === current ? "step" : undefined}>
              {done ? <button type="button" aria-label={`${step.label}, done. Go back to this step`} onClick={() => onSelect(i)} className="block w-full py-2 text-left">{bar}{label}</button> : <span className="block py-2">{bar}{label}</span>}
            </li>
          );
        })}
      </ol>
      <p aria-hidden="true" className="mt-2 text-sm sm:hidden">Step {current + 1} of {steps.length}: {steps[current].label}</p>
    </nav>
  );
}
