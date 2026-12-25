import { Logo } from "@/components/brand/logo";
import { addressLines, getCompany, mailHref, telHref } from "@/content/companies";
import { cn } from "@/lib/utils";
import { Sheet } from "../../pages/parts";
import { dotPaths, hueAt, vortex, type Dot } from "./dots";
import { Dots } from "./plate";

const company = getCompany("parashar");
const BOX: [number, number] = [857, 1000], SHEET: [number, number] = [1414, 1000];

const page = vortex({ cx: 560, cy: 345, radius: 335, gap: 7.2, hole: 30, dust: 1700, reach: 0.85, arm: 0.75, sweep: 1.5, box: BOX, words: [[0, 0, 350, 135], [0, 640, 430, 1000]] });
const sheet = vortex({ cx: 930, cy: 440, radius: 400, gap: 8.6, hole: 30, dust: 1700, reach: 0.9, arm: 0.95, sweep: 1.7, box: SHEET, words: [[0, 0, 400, 1000]] });

function Swirl({ art, box, at, className }: { art: typeof page; box: [number, number]; at: string; className?: string }) {
  return (
    <svg viewBox={`0 0 ${box[0]} ${box[1]}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={cn("absolute inset-0 size-full", className)}>
      <g className="pr-loose" style={{ transformOrigin: at }}><Dots paths={art.loose} /></g>
      <Dots paths={art.ordered} />
    </svg>
  );
}

/** In the phone reader the cover is as wide as the screen; on a shelf it is only a small book, whatever the screen. */
export function Cover() {
  return (
    <Sheet className="justify-between px-12 pt-12 pb-14">
      <Swirl art={page} box={BOX} at="560px 345px" className="max-[960px]:top-20 max-[960px]:right-[-28%] max-[960px]:left-auto max-[960px]:h-auto max-[960px]:w-[128%]" />
      <Logo company="parashar" className="relative self-start text-[2.7cqw] max-[960px]:text-base" />
      <p className="relative max-w-[9ch] text-[11.6cqw] in-[.bk-page]:max-[960px]:text-[13.5vw] leading-[0.88] font-medium tracking-[-0.06em]">{company.line}</p>
    </Sheet>
  );
}

export const PrintCover = () => (
  <div className="col-span-2 h-full">
    <Sheet className="justify-between p-[14mm]">
      <Swirl art={sheet} box={SHEET} at="930px 440px" />
      <Logo company="parashar" className="relative self-start text-[5.4mm]" />
      <p className="relative max-w-[9ch] text-[21mm] leading-[0.88] font-medium tracking-[-0.06em]">{company.line}</p>
    </Sheet>
  </div>
);

/** The powder has settled: rows of dots in perfect order, thinning towards the words. */
const COLUMNS = 26, ROWS = 17, PITCH = 33;
const settled = dotPaths(Array.from({ length: COLUMNS * ROWS }, (_, i): Dot => {
  const col = i % COLUMNS, row = Math.floor(i / COLUMNS);
  return { x: (col + 0.5) * PITCH, y: (row + 0.5) * PITCH, r: Math.max(0.5, Math.round((1 - row / ROWS) * 30) / 2), fill: hueAt(col / (COLUMNS - 1)) };
}));

export function Back() {
  return (
    <Sheet className="justify-end">
      <svg viewBox={`0 0 ${COLUMNS * PITCH} ${ROWS * PITCH}`} aria-hidden="true" className="absolute inset-x-0 top-0 w-full"><Dots paths={settled} /></svg>
      <div className="relative px-12 pb-14">
        <Logo company="parashar" className="text-[2.7cqw] max-[960px]:text-base" />
        <div className="mt-8 grid grid-cols-2 gap-8 text-sm leading-relaxed max-[960px]:grid-cols-1 max-[960px]:gap-4">
          <address className="not-italic">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
          <p><a href={telHref(company)} className="link-draw data inline-block py-1 font-medium">{company.phone}</a><br /><a href={mailHref(company)} className="link-draw inline-block py-1">{company.email}</a></p>
        </div>
      </div>
    </Sheet>
  );
}

/** Faces the back cover in the PDF: dotted paper for notes. */
const grid = dotPaths(Array.from({ length: 29 * 41 }, (_, i): Dot => ({ x: 40 + (i % 29) * 33, y: 40 + Math.floor(i / 29) * 33, r: 1.5, fill: "#9a9a96" })));
export const Notes = () => <Sheet><svg viewBox="0 0 1004 1414" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full"><Dots paths={grid} /></svg></Sheet>;
