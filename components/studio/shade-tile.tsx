"use client";
import { memo } from "react";
import { Check, Plus } from "lucide-react";
import type { Finish, Shade } from "@/content/shades";
import { cn } from "@/lib/utils";
import { inkOn } from "@/lib/color";

/** Quiet cue for the finish, kept to the top half so it never sits behind the text. */
const finishCue: Partial<Record<Finish, string>> = {
  Translucent: "linear-gradient(rgb(255 255 255 / 0.34) 0 24%, rgb(255 255 255 / 0.17) 24% 48%, transparent 48%)",
  Pearl: "linear-gradient(162deg, rgb(255 255 255 / 0) 4%, rgb(255 255 255 / 0.42) 24%, rgb(255 255 255 / 0) 46%)",
  Metallic: "linear-gradient(rgb(255 255 255 / 0) 2%, rgb(255 255 255 / 0.5) 20%, rgb(255 255 255 / 0.06) 24%, rgb(255 255 255 / 0) 48%)",
};

type ShadeTileProps = { shade: Shade; tabbable: boolean; saved: boolean; difference?: number; onOpen: (code: string) => void; onSave: (code: string) => void; onActive: (code: string) => void };

export const ShadeTile = memo(function ShadeTile({ shade, tabbable, saved, difference, onOpen, onSave, onActive }: ShadeTileProps) {
  const { code, name, hex, finish, lab } = shade;
  return (
    <div className={cn("group/tile relative aspect-[4/5] origin-center transition-transform duration-300 ease-soft hover:scale-[1.05] has-[[data-shade]:focus-visible]:scale-[1.05]", lab.L > 88 && "shadow-[inset_0_0_0_1px_rgb(20_18_16/0.08)]")} style={{ backgroundColor: hex, backgroundImage: difference === undefined ? finishCue[finish] : undefined, color: inkOn(hex) }}>
      <button type="button" data-shade={code} tabIndex={tabbable ? 0 : -1} aria-haspopup="dialog" onClick={() => onOpen(code)} onFocus={() => onActive(code)} className="absolute inset-0 flex flex-col justify-end p-3 text-left focus-visible:outline-current focus-visible:-outline-offset-6 xl:p-3.5">
        {difference !== undefined && <span className="data absolute top-3 left-3 text-sm font-medium xl:left-3.5"><abbr title="Colour difference, CIEDE2000" className="no-underline">ΔE</abbr> {difference.toFixed(1)}</span>}
        <span className="text-[0.9375rem] leading-[1.2] font-medium text-balance">{name}</span>
        <span className="data mt-1 text-[0.8125rem] leading-snug">{code}{finish !== "Solid" && <span className="block">{finish}</span>}<span className="sr-only">, {hex}, {shade.family}</span></span>
      </button>
      <button type="button" tabIndex={tabbable ? 0 : -1} aria-pressed={saved} aria-label={`Save ${name} to shortlist`} onClick={() => onSave(code)} className={cn("absolute top-0 right-0 grid size-11 place-items-center transition-opacity duration-200 focus-visible:opacity-100 focus-visible:outline-current focus-visible:-outline-offset-6 [&_svg]:size-[1.125rem]", !saved && "[@media(hover:hover)]:opacity-0 group-hover/tile:opacity-100 group-focus-within/tile:opacity-100")}>
        {saved ? <span className="grid size-6 place-items-center rounded-full bg-ink text-paper"><Check className="size-3.5!" strokeWidth={3} /></span> : <Plus aria-hidden="true" />}
      </button>
    </div>
  );
});
