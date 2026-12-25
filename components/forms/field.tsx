"use client";
import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** An invalid field keeps the normal focus ring, so the focused one still stands out among several errors. */
const invalidFocus = "aria-invalid:ring-0 aria-invalid:focus-visible:border-ring aria-invalid:focus-visible:ring-3 aria-invalid:focus-visible:ring-ring/50";
export const controlClass = `h-12 rounded-full bg-card px-5 text-base md:text-base ${invalidFocus}`;
export const areaClass = `min-h-32 wrap-anywhere rounded-3xl bg-card px-5 py-3.5 text-base md:text-base ${invalidFocus}`;
export const selectClass = `w-full rounded-full bg-card px-5 text-base data-[size=default]:h-12 ${invalidFocus}`;

type ControlProps = { id: string; name: string; "data-field": string; "aria-invalid": boolean; "aria-describedby": string | undefined };

export function FieldError({ id, children }: { id: string; children?: string }) {
  return children ? <p id={id} className="mt-2 text-sm font-medium text-destructive">{children}</p> : null;
}

type FieldProps = { name: string; label: string; hint?: string; error?: string; optional?: boolean; className?: string; children: (control: ControlProps) => React.ReactNode };

/** Label, hint and error tied to one control. */
export function Field({ name, label, hint, error, optional, className, children }: FieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-2.5 text-[0.9375rem]">{label}{optional && <span className="font-normal text-faint">optional</span>}</Label>
      {children({ id, name, "data-field": name, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {hint && <p id={`${id}-hint`} className="mt-2 text-sm text-faint">{hint}</p>}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

type Option = { value: string; label: string };
type ChoiceProps = { name: string; legend: string; options: Option[]; value: string; onChange: (value: string) => void; error?: string; className?: string };

/** One answer from a few, as pellet-shaped radio buttons. */
export function Choice({ name, legend, options, value, onChange, error, className }: ChoiceProps) {
  const id = useId();
  return (
    <fieldset role="radiogroup" aria-invalid={Boolean(error)} className={className} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-3 text-[0.9375rem] font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option, i) => (
          <label key={option.value} className={cn("relative inline-flex h-11 cursor-pointer items-center rounded-full border border-input bg-card px-5 text-[0.9375rem] transition-colors duration-200 hover:border-foreground has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring", error && "border-destructive")}>
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} data-field={i === 0 ? name : undefined} aria-describedby={error ? `${id}-error` : undefined} className="absolute inset-0 cursor-pointer opacity-0" />
            {option.label}
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </fieldset>
  );
}

type CheckProps = { name: string; checked: boolean; onChange: (checked: boolean) => void; error?: string; children: React.ReactNode; className?: string };

export function Check({ name, checked, onChange, error, children, className }: CheckProps) {
  const id = useId();
  return (
    <div className={className}>
      <div className="flex items-start gap-3.5">
        <Checkbox id={id} name={name} data-field={name} checked={checked} onCheckedChange={(v) => onChange(v === true)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className="mt-0.5 size-6 rounded-md bg-card" />
        <label htmlFor={id} className="cursor-pointer leading-[1.55]">{children}</label>
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

/** Left empty by people, filled in by many bots. */
export function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
      <label>Leave this empty<input type="text" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} /></label>
    </div>
  );
}
