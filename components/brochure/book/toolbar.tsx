"use client";
import type { Ref } from "react";
import { ChevronLeft, ChevronRight, Download, List, Maximize, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brochureSpreads, folioOfSpread, LAST_SPREAD, PAGE_COUNT, PDF_FILE_NAME, PDF_PATH } from "@/content/brochure";
import { cn } from "@/lib/utils";

type ToolbarProps = {
  spread: number; label: string; canBack: boolean; canForward: boolean; fullscreen: boolean | null;
  contentsButton: Ref<HTMLButtonElement>;
  onStep: (by: 1 | -1) => void; onGo: (spread: number) => void; onContents: () => void; onFullscreen: () => void;
};

export function Toolbar({ spread, label, canBack, canForward, fullscreen, contentsButton, onStep, onGo, onContents, onFullscreen }: ToolbarProps) {
  return (
    <div role="toolbar" aria-label="Brochure controls" className="bk-bar grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 px-[var(--gutter)]">
      <div className="flex items-center gap-4">
        <Button ref={contentsButton} variant="ghost" onClick={onContents} aria-haspopup="dialog" className="-ml-3 px-3"><List />Contents</Button>
        <p aria-hidden="true" className="data text-sm whitespace-nowrap text-soft max-xl:hidden">{brochureSpreads[spread].title}</p>
      </div>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Previous page" aria-disabled={!canBack} onClick={() => { if (canBack) onStep(-1); }}><ChevronLeft className="size-5" /></Button>
        <p className="data min-w-16 text-center text-sm lg:hidden">{label} / {PAGE_COUNT}</p>
        <Strip spread={spread} onGo={onGo} />
        <Button variant="ghost" size="icon" aria-label="Next page" aria-disabled={!canForward} onClick={() => { if (canForward) onStep(1); }}><ChevronRight className="size-5" /></Button>
      </div>

      <div className="flex items-center justify-end gap-1">
        <Button asChild variant="ghost" className="-mr-2 px-3 lg:mr-0"><a href={PDF_PATH} download={PDF_FILE_NAME}><Download /><span className="max-sm:sr-only">Download <span className="max-xl:sr-only">the </span>PDF</span></a></Button>
        {fullscreen !== null && <Button variant="ghost" size="icon" aria-label={fullscreen ? "Leave full screen" : "Full screen"} onClick={onFullscreen} className="max-lg:hidden">{fullscreen ? <Minimize /> : <Maximize />}</Button>}
      </div>
    </div>
  );
}

/** Every opening as a small pair of pages in its own colours. */
function Strip({ spread, onGo }: { spread: number; onGo: (spread: number) => void }) {
  return (
    <ol className="hidden items-center lg:flex">
      {brochureSpreads.map((item, i) => (
        <li key={item.id}>
          <button type="button" onClick={() => onGo(i)} title={item.title} aria-current={i === spread ? "page" : undefined} aria-label={`${item.title}, page ${folioOfSpread(i)}`} className="group flex h-11 w-8 items-center justify-center xl:w-10">
            <span className={cn("flex h-4 origin-center transition-transform duration-500 ease-soft group-hover:scale-125", i === spread ? "scale-[1.75] group-hover:scale-[1.75]" : i < spread ? "opacity-100" : "opacity-75")}>
              {item.tones.map((tone, side) => tone && <span key={side} style={{ background: tone }} className={cn("h-4 w-[0.8rem] shadow-[0_0_0_0.5px_rgb(20_18_16/0.35)]", (i === 0 || i === LAST_SPREAD) && "rounded-[1px]")} />)}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
