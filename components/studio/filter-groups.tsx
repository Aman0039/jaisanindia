"use client";
import { finishes, shadeFamilies, shades } from "@/content/shades";
import { cn } from "@/lib/utils";
import { useStudio } from "./studio-context";
import { allPolymers, polymerNames } from "./studio-utils";

const familySwatch = Object.fromEntries(shadeFamilies.map((f) => [f, shades.find((s) => s.family === f)!.hex]));
const flip = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

function Toggle({ pressed, onClick, swatch, title, children }: { pressed: boolean; onClick: () => void; swatch?: string; title?: string; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} title={title} className={cn("inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm whitespace-nowrap transition-colors duration-200", swatch && "pl-2", pressed ? "border-foreground bg-foreground text-background" : "border-line hover:border-foreground")}>
      {swatch && <span aria-hidden="true" className="size-6 rounded-full ring-1 ring-black/10" style={{ backgroundColor: swatch }} />}
      {children}
    </button>
  );
}

function Group({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-2 text-sm text-faint">{label}</legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}

export function FilterGroups({ className }: { className?: string }) {
  const { filters, setFilters } = useStudio();
  return (
    <div className={cn("flex flex-wrap gap-x-10 gap-y-5", className)}>
      <Group label="Family" className="w-full">
        {shadeFamilies.map((f) => <Toggle key={f} swatch={familySwatch[f]} pressed={filters.families.includes(f)} onClick={() => setFilters({ families: flip(filters.families, f) })}>{f}</Toggle>)}
      </Group>
      <Group label="Finish">
        {finishes.map((f) => <Toggle key={f} pressed={filters.finishes.includes(f)} onClick={() => setFilters({ finishes: flip(filters.finishes, f) })}>{f}</Toggle>)}
      </Group>
      <Group label="Runs in">
        {allPolymers.map((p) => <Toggle key={p} title={polymerNames[p]} pressed={filters.polymers.includes(p)} onClick={() => setFilters({ polymers: flip(filters.polymers, p) })}>{p}</Toggle>)}
      </Group>
      <Group label="Grade available for">
        <Toggle pressed={filters.foodContact} onClick={() => setFilters({ foodContact: !filters.foodContact })}>Food contact</Toggle>
        <Toggle pressed={filters.outdoor} onClick={() => setFilters({ outdoor: !filters.outdoor })}>Outdoor use</Toggle>
      </Group>
    </div>
  );
}
