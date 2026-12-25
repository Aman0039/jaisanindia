"use client";
import { useMemo, useState, type KeyboardEvent } from "react";
import { usePigment } from "@/components/site/pigment-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Choice } from "../../../live/choice";
import { pageButton } from "../../../pages/parts";
import { missBy } from "../shade-maths";

const LEVELS = [5, 3, 2, 1, 0.5] as const;
type Level = (typeof LEVELS)[number];
const COLUMNS = 7, ROWS = 4, TOTAL = COLUMNS * ROWS;
const oddAt = (round: number) => (round * 17 + 9) % TOTAL;
const MOVES: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLUMNS, ArrowUp: -COLUMNS };
/** On paper: one row for each difference, with the odd dot at these places. */
const PRINTED = [3, 5, 1, 4, 2];

export function OddOneOut() {
  const { shade } = usePigment();
  const [level, setLevel] = useState<Level>(5), [round, setRound] = useState(0), [guess, setGuess] = useState<number | null>(null), [shown, setShown] = useState(false), [focus, setFocus] = useState(0);
  const odd = oddAt(round), found = guess === odd, off = useMemo(() => missBy(shade.hex, level), [shade.hex, level]);
  const start = (next: Level) => { setLevel(next); setRound(round + 1); setGuess(null); setShown(false); };
  const harder = LEVELS[LEVELS.indexOf(level) + 1];
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = focus + (MOVES[event.key] ?? 0);
    if (!(event.key in MOVES)) return;
    event.preventDefault();
    if (next < 0 || next >= TOTAL) return;
    setFocus(next);
    event.currentTarget.querySelectorAll<HTMLElement>("button")[next].focus();
  };
  const message = found ? (harder ? `Found it, at a difference of ${level}.` : "Found it, at 0.5. That is a very good eye.") : shown ? "There it is. Hard to see, which is the point." : guess !== null ? "Not that one. Look again." : `One dot differs by ΔE ${level}.`;
  return (
    <>
      <div role="group" aria-label="Twenty-eight dots, one of them slightly different. Use the arrow keys to move" onKeyDown={onKeyDown} className="bk-live-only mt-auto grid grid-cols-7 gap-[1.4cqw] pt-4 max-[960px]:gap-2">
        {Array.from({ length: TOTAL }, (_, i) => (
          <button key={i} type="button" tabIndex={i === focus ? 0 : -1} aria-label={`Row ${Math.floor(i / COLUMNS) + 1}, dot ${(i % COLUMNS) + 1}`} onClick={() => { setFocus(i); setGuess(i); }}
            className={cn("aspect-square rounded-full outline-offset-2 transition-transform duration-500 ease-soft", (found || shown) && (i === odd ? "scale-108 ring-2 ring-foreground ring-offset-3 ring-offset-background" : "scale-70"), guess === i && !found && "scale-80")}
            style={{ backgroundColor: i === odd ? off : shade.hex, boxShadow: shade.lab.L > 88 ? "inset 0 0 0 1px rgb(20 18 16 / 0.2)" : undefined }} />
        ))}
      </div>
      <div className="bk-live-only mt-auto pt-4">
        <p role="status" className="min-h-[1.6em] text-lg leading-snug">{message}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <Choice label="Colour difference, delta E" options={LEVELS} value={level} onChange={start} className="gap-1.5" />
          {(found || shown) && harder ? <Button onClick={() => start(harder)} className={pageButton}>Try ΔE {harder}</Button> : <Button variant="outline" aria-disabled={found || shown} onClick={() => setShown(true)} className={pageButton}>Show me</Button>}
        </div>
      </div>
      <div className="bk-print-only mt-auto">
        <ol className="space-y-[3cqw]">
          {LEVELS.map((d, row) => (
            <li key={d} className="grid grid-cols-[13cqw_1fr] items-center">
              <span className="data text-sm font-medium">ΔE {d}</span>
              <span className="grid grid-cols-6 gap-[1.6cqw]">{Array.from({ length: 6 }, (_, i) => <span key={i} className="aspect-square rounded-full" style={{ backgroundColor: i + 1 === PRINTED[row] ? missBy(shade.hex, d) : shade.hex }} />)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-soft">Counting from the left, the odd dots are {PRINTED.slice(0, -1).join(", ")} and {PRINTED.at(-1)}.</p>
      </div>
    </>
  );
}
