"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Grade } from "@/content/products";
import { cn } from "@/lib/utils";
import { Sample } from "@/components/site/sample-note";
import { pageButton } from "../../../pages/parts";
import { dotPath } from "../dots";

const COLUMNS = 27, ROWS = 19, PITCH = 40;
const inArrow = (col: number, row: number) => { const off = Math.abs(row - 9); return (off <= 1 && col >= 5 && col <= 17) || (col >= 16 && col <= 21 && off <= 21 - col); };
const cells = Array.from({ length: COLUMNS * ROWS }, (_, i) => ({ col: i % COLUMNS, row: Math.floor(i / COLUMNS) }));
const place = ({ col, row }: { col: number; row: number }) => ({ x: (col + 0.5) * PITCH, y: (row + 0.5) * PITCH });
const arrow = dotPath(cells.filter((c) => inArrow(c.col, c.row)).map(place)), rest = dotPath(cells.filter((c) => !inArrow(c.col, c.row)).map(place));

/** A sign that cannot be seen until the light goes out. The page itself is the room. */
export function Glow({ folio, tab, more, grades, heat }: { folio: number; tab: React.ReactNode; more: React.ReactNode; grades: readonly Grade[]; heat: string }) {
  const [light, setLight] = useState(false);
  return (
    <div className={cn("bk-sheet pr-ease", !light && "on-ink")}>
      <svg viewBox={`0 0 ${COLUMNS * PITCH} ${ROWS * PITCH}`} role="img" aria-label={light ? "Rows of pale dots. Nothing stands out while the light is on" : "An arrow of glowing green dots in the dark"} preserveAspectRatio="xMidYMid slice" className="block min-h-0 w-full flex-1 max-[960px]:aspect-[21/11] max-[960px]:flex-none" fill="none" strokeLinecap="round" strokeWidth="27">
        <path d={rest} className="pr-ease" stroke={light ? "#ececea" : "#24211e"} />
        <path d={arrow} className="pr-ease" stroke={light ? "#e6eddd" : "#8dff6a"} />
      </svg>
      <div className="flex shrink-0 flex-col px-12 pt-6 pb-16 max-[960px]:flex-1">
        <h2 className="text-5xl">Specialty pigments do something.</h2>
        <div className="bk-live-only mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button aria-pressed={light} onClick={() => setLight(!light)} className={pageButton}>{light ? "Light on" : "Light off"}</Button>
          <p className="text-sm text-soft">{light ? "In daylight the sign hides. Turn the light off." : "The sign gives back the light it stored."}</p>
        </div>
        <ul className="mt-5 text-sm max-[960px]:mt-auto">
          {grades.map((g) => (
            <li key={g.code} className="grid grid-cols-[10fr_10fr_auto] items-baseline gap-4 border-t border-line py-2.5"><span className="font-medium">{g.name}</span><span className="text-soft">{g.use}</span><span className="data min-w-[3.4em] text-right whitespace-nowrap">{g.dosage}</span></li>
          ))}
        </ul>
        <p className="mt-3 pr-16 text-xs text-faint"><Sample />Listed heat stability {heat}: these pigments are sensitive, so ask us about temperature and shear. {more}</p>
      </div>
      <p aria-hidden="true" className="bk-folio data absolute right-12 bottom-6 text-xs text-faint">{folio}</p>
      {tab}
    </div>
  );
}
