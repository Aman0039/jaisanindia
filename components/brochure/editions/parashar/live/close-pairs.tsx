"use client";
import { usePigment } from "@/components/site/pigment-provider";
import { missBy } from "../shade-maths";

const PAIRS = [
  { difference: 0.5, says: "Side by side, most people see one colour." },
  { difference: 1, says: "A trained eye starts to see the join." },
  { difference: 2, says: "Most people notice it when the parts touch." },
  { difference: 5, says: "Two colours, even across a room." },
] as const;

/** Each disc is cut in two: the standard above, a batch that misses it below. */
export function ClosePairs() {
  const { shade } = usePigment();
  return (
    <div className="mt-auto pt-4">
      <ul>
        {PAIRS.map(({ difference, says }) => (
          <li key={difference} className="grid grid-cols-[auto_1fr] items-center gap-8 border-t border-line py-[1.35cqw] max-[960px]:py-3">
            <span aria-hidden="true" className="flex size-[11.6cqw] flex-col overflow-hidden rounded-full max-[960px]:size-24" style={{ boxShadow: shade.lab.L > 88 ? "0 0 0 1px rgb(20 18 16 / 0.2)" : undefined }}><span className="flex-1" style={{ backgroundColor: shade.hex }} /><span className="flex-1" style={{ backgroundColor: missBy(shade.hex, difference) }} /></span>
            <p><span className="data block text-3xl leading-none font-medium tracking-[-0.04em]">ΔE {difference}</span><span className="mt-2 block leading-snug text-soft">{says}</span></p>
          </li>
        ))}
      </ul>
      <p className="mt-2 border-t border-line pt-3 pr-16 text-xs text-faint">A rule of thumb. Screens and printers differ, so the moulded plaque is always the standard.</p>
    </div>
  );
}
