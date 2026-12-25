"use client";
import { useId } from "react";
import { Mark } from "@/components/brand/mark";
import { companies, type CompanyId } from "@/content/companies";
import { FieldError } from "./field";

/** Which of the three companies answers. Each keeps its own mark, so the choice is seen before it is read. */
export function CompanyChoice({ value, onChange, error }: { value: string; onChange: (value: CompanyId) => void; error?: string }) {
  const id = useId();
  return (
    <fieldset role="radiogroup" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-3 text-[0.9375rem] font-medium">Who should answer?</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {companies.map((c, i) => (
          <label key={c.id} className="group relative flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border border-input bg-card py-2 pr-3 pl-3 transition-colors duration-200 hover:border-foreground has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring">
            <input type="radio" name="sendTo" value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} data-field={i === 0 ? "sendTo" : undefined} aria-describedby={error ? `${id}-error` : undefined} className="absolute inset-0 z-10 cursor-pointer opacity-0" />
            <Mark company={c.id} className="size-10 shrink-0" />
            <span className="leading-tight"><span className="block font-medium">{c.short}</span> <span className="mt-0.5 block text-sm opacity-80">{c.tail}</span></span>
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </fieldset>
  );
}
