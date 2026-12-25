"use client";
import { useId, type CSSProperties } from "react";
import type { Grade } from "@/content/products";
import { limits, parseDosage, readField } from "./letdown";
import { NumberField } from "./number-field";
import styles from "./slider.module.css";

type Props = { grades: Grade[]; gradeCode: string; onGrade: (code: string) => void; value: string; onChange: (value: string) => void };

export function DosageField({ grades, gradeCode, onGrade, value, onChange }: Props) {
  const id = useId();
  const grade = grades.find((g) => g.code === gradeCode);
  const range = grade && parseDosage(grade.dosage);
  const dosage = readField("dosage", value);
  const outside = range && dosage !== null && (dosage < range.low ? "below" : dosage > range.high ? "above" : null);
  const shown = dosage ?? limits.dosage.min;
  // Browsers inset the thumb by half its 2.5rem width at each end, so the fill has to as well.
  const share = (shown - limits.dosage.min) / (limits.dosage.max - limits.dosage.min);
  const fill = { "--fill": `calc(1.25rem + (100% - 2.5rem) * ${share.toFixed(4)})` } as CSSProperties;
  const dosed = grades.filter((g) => parseDosage(g.dosage));

  return (
    <div className="space-y-6">
      {dosed.length > 0 && (
        <fieldset>
          <legend className="text-soft">Grade</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {dosed.map((g) => (
              <label key={g.code} className="data flex min-h-11 cursor-pointer items-center rounded-full border border-input px-4 text-[0.9375rem] transition-colors hover:border-foreground has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring">
                <input type="radio" name={`${id}-grade`} value={g.code} checked={g.code === gradeCode} onChange={() => onGrade(g.code)} className="sr-only" />
                {g.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="grid items-end gap-x-6 gap-y-4 sm:grid-cols-[1fr_9.5rem]">
        <div>
          <label htmlFor={`${id}-slider`} className="text-soft">Dosage by weight</label>
          <input id={`${id}-slider`} type="range" min={limits.dosage.min} max={limits.dosage.max} step={limits.dosage.step} value={shown} onChange={(e) => onChange(e.target.value)} aria-valuetext={`${shown}%`} aria-describedby={`${id}-hint`} style={fill} className={`${styles.slider} mt-2 block h-13 w-full cursor-pointer`} />
        </div>
        <NumberField name="dosage" label="Exact figure" unit="%" value={value} onChange={onChange} />
      </div>
      <p id={`${id}-hint`} className="data text-sm text-faint">
        {range && grade ? `Typical for ${grade.code}: ${grade.dosage} by weight.${outside ? ` You are ${outside} that range, so check with us first.` : ""}` : "Loading depends on your formulation. Enter the pigment share you plan to use."}
      </p>
    </div>
  );
}
