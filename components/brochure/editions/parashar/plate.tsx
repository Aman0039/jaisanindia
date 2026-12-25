import { firstPageOfSpread, spreadOfPage } from "@/content/brochure";
import { parashar } from "@/content/editions/parashar";
import { cn } from "@/lib/utils";
import { Sample } from "@/components/site/sample-note";
import { Sheet } from "../../pages/parts";
import { hueAt, type DotPath } from "./dots";

/** The openings listed in the contents: everything between the contents and the back cover. Each has its own place on the spectrum. */
export const chapters = parashar.spreads.slice(2, -1).map((s, i, all) => ({ ...s, page: firstPageOfSpread(i + 2) + 1, hue: hueAt(i / (all.length - 1)), at: (i + 0.5) / all.length }));

export const chapterOf = (folio: number) => chapters[spreadOfPage(folio - 1) - 2];

/** Thumb index: a dot cut into the outer edge, lower and further along the spectrum with every opening. */
export function Tab({ folio, fill }: { folio: number; fill?: string }) {
  const chapter = chapterOf(folio);
  return <span aria-hidden="true" className="pr-tab" data-side={folio % 2 ? "right" : "left"} style={{ background: fill ?? chapter.hue, top: `calc(var(--pr-rows-top) + (100% - var(--pr-rows-top) - var(--pr-rows-bottom)) * ${chapter.at.toFixed(4)})` }} />;
}

export function Plate({ folio, tab, className, children }: { folio: number; tab?: string; className?: string; children: React.ReactNode }) {
  return <Sheet folio={folio} className={className}>{children}<Tab folio={folio} fill={tab} /></Sheet>;
}

export const Dots = ({ paths, className }: { paths: readonly DotPath[]; className?: string }) => (
  <g className={className} fill="none" strokeLinecap="round">{paths.map((p, i) => <path key={i} d={p.d} stroke={p.fill} strokeWidth={p.width} />)}</g>
);

export const SampleNote = ({ children = <><Sample />Ask for the data sheet of your grade.</>, className }: { children?: React.ReactNode; className?: string }) => <p className={cn("text-xs text-faint", className)}>{children}</p>;
