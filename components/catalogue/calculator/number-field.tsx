"use client";
import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatAmount, limits, readField, type FieldName } from "./letdown";

type Props = { name: FieldName; label: string; unit: string; value: string; onChange: (value: string) => void };

export function NumberField({ name, label, unit, value, onChange }: Props) {
  const id = useId();
  const { min, max, step } = limits[name];
  const invalid = readField(name, value) === null;
  return (
    <div>
      <Label htmlFor={id} className="text-base leading-snug font-normal text-soft">{label}</Label>
      <div className="relative mt-2">
        <Input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} aria-describedby={`${id}-unit${invalid ? ` ${id}-error` : ""}`} className="data h-13 rounded-full px-5 pr-20 text-lg [appearance:textfield] md:text-lg [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
        <span id={`${id}-unit`} className="pointer-events-none absolute inset-y-0 right-5 flex items-center text-faint">{unit}</span>
      </div>
      {invalid && <p id={`${id}-error`} className="data mt-2 text-sm text-destructive">Enter {formatAmount(min)} to {formatAmount(max)} {unit}</p>}
    </div>
  );
}
