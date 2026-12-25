"use client";
import type { Ref } from "react";
import { ChevronLeft, ChevronRight, Download, List, Maximize, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { folioOfSpread, pageCountOf, type BrochureSpread } from "@/content/brochure";
import { getCompany, type CompanyId } from "@/content/companies";
import { editions } from "@/content/editions";
import { cn } from "@/lib/utils";

type ToolbarProps = {
  edition: CompanyId;
  spread: number; label: string; canBack: boolean; canForward: boolean; fullscreen: boolean | null;
  contentsButton: Ref<HTMLButtonElement>;
  onStep: (by: 1 | -1) => void; onGo: (spread: number) => void; onContents: () => void; onFullscreen: () => void;
};

export function Toolbar({ edition, spread, label, canBack, canForward, fullscreen, contentsButton, onStep, onGo, onContents, onFullscreen }: ToolbarProps) {
  const { spreads } = editions[edition], { pdf, fileName } = getCompany(edition).brochure;
  return (
    <div role="toolbar" aria-label="Brochure controls" className="bk-bar grid shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-[var(--gutter)]">
      <div className="flex min-w-0 items-center gap-4">
        <Button ref={contentsButton} variant="ghost" onClick={onContents} aria-haspopup="dialog" className="-ml-3 px-3"><List /><span className="max-[22rem]:sr-only">Contents</span></Button>
        <p aria-hidden="true" className="data min-w-0 truncate text-sm text-soft max-xl:hidden">{spreads[spread].title}</p>
      </div>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Previous page" aria-disabled={!canBack} onClick={() => { if (canBack) onStep(-1); }}><ChevronLeft className="size-5" /></Button>
        <p className="data min-w-16 text-center text-sm lg:hidden">{label} / {pageCountOf(spreads)}</p>
        <Strip spreads={spreads} spread={spread} onGo={onGo} />
        <Button variant="ghost" size="icon" aria-label="Next page" aria-disabled={!canForward} onClick={() => { if (canForward) onStep(1); }}><ChevronRight className="size-5" /></Button>
      </div>

      <div className="flex items-center justify-end gap-1">
        <Button asChild variant="ghost" className="-mr-2 px-3 lg:mr-0"><a href={pdf} download={fileName}><Download /><span className="max-sm:sr-only">Download <span className="max-xl:sr-only">the </span>PDF</span></a></Button>
        {fullscreen !== null && <Button variant="ghost" size="icon" aria-label={fullscreen ? "Leave full screen" : "Full screen"} onClick={onFullscreen} className="max-lg:hidden">{fullscreen ? <Minimize /> : <Maximize />}</Button>}
      </div>
    </div>
  );
}

/** Every opening as a small pair of pages in its own colours. */
function Strip({ spreads, spread, onGo }: { spreads: readonly BrochureSpread[]; spread: number; onGo: (spread: number) => void }) {
  return (
    <ol className="hidden items-center lg:flex">
      {spreads.map((item, i) => (
        <li key={item.id}>
          <button type="button" onClick={() => onGo(i)} title={item.title} aria-current={i === spread ? "page" : undefined} aria-label={`${item.title}, page ${folioOfSpread(i, spreads)}`} className="group flex h-11 w-8 items-center justify-center xl:w-10">
            <span className={cn("flex h-4 origin-center transition-transform duration-500 ease-soft group-hover:scale-125", i === spread ? "scale-[1.75] group-hover:scale-[1.75]" : i < spread ? "opacity-100" : "opacity-75")}>
              {item.tones.map((tone, side) => tone && <span key={side} style={{ background: tone }} className={cn("h-4 w-[0.8rem] shadow-[0_0_0_0.5px_rgb(20_18_16/0.35)]", (i === 0 || i === spreads.length - 1) && "rounded-[1px]")} />)}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
