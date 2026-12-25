"use client";
import { useEffect, useId, useState } from "react";
import type { Grade, ProductKind } from "@/content/products";
import { DosageField } from "./dosage-field";
import { formatAmount, letdown, parseDosage, readField, type Basis, type FieldName } from "./letdown";
import { NumberField } from "./number-field";
import { PelletMix, pelletsFor } from "./pellet-mix";

const bases: { value: Basis; label: string }[] = [{ value: "rate", label: "Machine output" }, { value: "parts", label: "Part weight" }];

function midDosage(grade?: Grade) {
  const range = grade && parseDosage(grade.dosage);
  return range ? String((range.low + range.high) / 2) : "1";
}

export function LetdownCalculator({ grades, kind }: { grades: Grade[]; kind: ProductKind }) {
  const id = useId();
  const first = grades.find((g) => parseDosage(g.dosage));
  const [basis, setBasis] = useState<Basis>("rate");
  const [gradeCode, setGradeCode] = useState(first?.code ?? "");
  const [fields, setFields] = useState<Record<FieldName, string>>({ rate: "250", partWeight: "25", partsPerHour: "8000", dosage: midDosage(first), hours: "8", shifts: "75" });
  const set = (name: FieldName) => (value: string) => setFields((now) => ({ ...now, [name]: value }));

  const read = (name: FieldName) => readField(name, fields[name]);
  const partWeight = read("partWeight"), partsPerHour = read("partsPerHour");
  const throughput = basis === "rate" ? read("rate") : partWeight !== null && partsPerHour !== null ? (partWeight * partsPerHour) / 1000 : null;
  const dosage = read("dosage"), hours = read("hours"), shifts = read("shifts");
  const result = throughput !== null && dosage !== null && hours !== null && shifts !== null ? letdown({ throughput, dosage, hours, shifts }) : null;

  const material = kind === "masterbatch" ? "masterbatch" : "pigment";
  const kg = (value?: number) => (value === undefined ? "–" : `${formatAmount(value)} kg`);
  const spoken = result ? `${kg(result.perMonth)} of ${material} a month, ${kg(result.perShift)} a shift, ${kg(result.perTonne)} in each tonne of mix.` : "Check the highlighted fields to see a result.";

  // Screen readers hear the settled result, not every step of the slider.
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(spoken), 900);
    return () => clearTimeout(timer);
  }, [spoken]);

  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-8 lg:col-span-5" aria-label="Let-down calculator">
        <fieldset>
          <legend className="text-soft">Work it out from</legend>
          <div className="mt-2 inline-flex rounded-full border border-input p-1">
            {bases.map((option) => (
              <label key={option.value} className="flex min-h-11 cursor-pointer items-center rounded-full px-5 transition-colors has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring">
                <input type="radio" name={`${id}-basis`} value={option.value} checked={basis === option.value} onChange={() => setBasis(option.value)} className="sr-only" />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
        {basis === "rate"
          ? <NumberField name="rate" label="Total output of the machine" unit="kg/h" value={fields.rate} onChange={set("rate")} />
          : <div className="grid gap-6 sm:grid-cols-2">
              <NumberField name="partWeight" label="Weight of one part" unit="g" value={fields.partWeight} onChange={set("partWeight")} />
              <NumberField name="partsPerHour" label="Parts made per hour" unit="parts" value={fields.partsPerHour} onChange={set("partsPerHour")} />
            </div>}
        <DosageField grades={grades} gradeCode={gradeCode} value={fields.dosage} onChange={set("dosage")} onGrade={(code) => { setGradeCode(code); set("dosage")(midDosage(grades.find((g) => g.code === code))); }} />
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          <NumberField name="hours" label="Hours per shift" unit="h" value={fields.hours} onChange={set("hours")} />
          <NumberField name="shifts" label="Shifts per month" unit="shifts" value={fields.shifts} onChange={set("shifts")} />
        </div>
      </form>

      <div className="lg:col-span-6 lg:col-start-7">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6">
          <div className="col-span-2 border-b border-line pb-8">
            <dt className="text-soft">{kind === "masterbatch" ? "Masterbatch" : "Pigment"} each month</dt>
            <dd className="data mt-2 font-display text-[clamp(3rem,7.5vw,7.5rem)] leading-none tracking-[-0.04em] whitespace-nowrap">{kg(result?.perMonth)}</dd>
          </div>
          <div><dt className="text-soft">Each shift</dt><dd className="display-sm data mt-1">{kg(result?.perShift)}</dd></div>
          <div><dt className="text-soft">In each tonne of mix</dt><dd className="display-sm data mt-1">{kg(result?.perTonne)}</dd></div>
        </dl>
        <PelletMix coloured={dosage === null ? 0 : pelletsFor(dosage)} className="mt-10 w-full" />
        <p className="data mt-4 text-sm text-faint">{result ? `One part ${material} to ${formatAmount(result.resinParts)} parts ${kind === "masterbatch" ? "natural polymer" : "everything else"}, drawn to scale.` : "Drawn to scale once the figures are complete."}</p>
        <p role="status" className="sr-only">{announced}</p>
      </div>
    </div>
  );
}
