"use client";
import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { lowerFirst } from "../text";
import type { Filter } from "./product-explorer";

type Option = { value: string; disabled: boolean };
type InlineSelectProps = { label: string; empty: string; value: string; options: Option[]; format?: (value: string) => string; onChange: (value: string) => void };

/** A native select set as part of the sentence, so phones get their own picker and keyboards work as expected. */
function InlineSelect({ label, empty, value, options, format = (v) => v, onChange }: InlineSelectProps) {
  const id = useId();
  return (
    <span className="relative inline-flex max-w-full items-center border-b-[3px] border-pigment transition-colors hover:border-foreground">
      <label htmlFor={id} className="sr-only">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="max-w-full cursor-pointer appearance-none truncate bg-transparent py-1 pr-[1.1em] text-foreground [field-sizing:content]">
        <option value="" className="bg-card font-sans text-base">{empty}</option>
        {options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled} className="bg-card font-sans text-base">{format(o.value)}</option>)}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-0 size-[0.8em]" strokeWidth={1.5} />
    </span>
  );
}

export function FilterSentence({ filter, polymers, processes, onChange }: { filter: Filter; polymers: Option[]; processes: Option[]; onChange: (next: Filter) => void }) {
  return (
    <div className="display-md flex flex-wrap items-baseline gap-x-[0.3em] gap-y-2 text-soft">
      <span>We run</span>
      <InlineSelect label="Polymer" empty="any polymer" value={filter.polymer} options={polymers} onChange={(polymer) => onChange({ ...filter, polymer })} />
      <span>by</span>
      <InlineSelect label="Process" empty="any process" value={filter.process} options={processes} format={lowerFirst} onChange={(process) => onChange({ ...filter, process })} />
    </div>
  );
}
