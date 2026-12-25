"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Shade } from "@/content/shades";
import { deltaE, formatLab } from "@/lib/color";
import { cn } from "@/lib/utils";
import { Segmented } from "./segmented";
import { describeShift, readDifference } from "./studio-utils";

type Light = "daylight" | "shop" | "warm";
const lights: { value: Light; label: string; tint?: string; note: string }[] = [
  { value: "daylight", label: "Daylight", note: "Neutral daylight, the light our Lab values are calculated for." },
  { value: "shop", label: "Shop light", tint: "#fff0cf", note: "Cool white store lighting, about 4000 K." },
  { value: "warm", label: "Warm light", tint: "#ffd39a", note: "A warm lamp at home, about 2700 K." },
];
const MAX = 4;

function Pair({ a, b }: { a: Shade; b: Shade }) {
  const difference = deltaE(a.lab, b.lab);
  const shift = describeShift(a.lab, b.lab);
  return (
    <li className="flex items-center gap-4">
      <span aria-hidden="true" className="flex size-14 shrink-0 overflow-hidden rounded-full ring-1 ring-line"><span className="flex-1" style={{ backgroundColor: a.hex }} /><span className="flex-1" style={{ backgroundColor: b.hex }} /></span>
      <div className="min-w-0">
        <p className="leading-snug"><span className="data font-medium">ΔE {difference.toFixed(1)}</span>, {readDifference(difference).label.toLowerCase()}</p>
        <p className="text-sm leading-snug text-soft">{shift && difference < 12 ? `${b.name} is ${shift} than ${a.name}` : `${a.name} and ${b.name}`}</p>
      </div>
    </li>
  );
}

/** Viewing booth: neutral grey surround, flat colours, and a choice of lamp. */
export function CompareDialog({ open, onOpenChange, onClosed, saved }: { open: boolean; onClosed: () => void; onOpenChange: (open: boolean) => void; saved: Shade[] }) {
  const [picked, setPicked] = useState<string[] | null>(null);
  const [light, setLight] = useState<Light>("daylight");
  const chosen = picked?.filter((c) => saved.some((s) => s.code === c)) ?? [];
  const codes = chosen.length >= 2 ? chosen : saved.slice(0, MAX).map((s) => s.code);
  const shown = saved.filter((s) => codes.includes(s.code));
  const pairs = shown.flatMap((a, i) => shown.slice(i + 1).map((b) => [a, b] as const));
  const toggle = (code: string) => setPicked(codes.includes(code) ? codes.filter((c) => c !== code) : [...codes, code]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} onCloseAutoFocus={(e) => { e.preventDefault(); onClosed(); }} className="on-ink flex h-dvh max-w-none flex-col gap-0 overflow-y-auto rounded-none p-0 text-base ring-0 duration-200 sm:max-w-none">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 px-[var(--gutter)] py-5">
          <div className="mr-auto max-sm:pr-14">
            <DialogTitle><span className="display-sm">Compare saved shades</span></DialogTitle>
            <DialogDescription className="sr-only">Two to four shades side by side, with the difference between each pair.</DialogDescription>
          </div>
          <Segmented legend="Light" options={lights} value={light} onChange={setLight} className="max-sm:w-full" />
          <DialogClose asChild><Button variant="outline" size="icon" aria-label="Close comparison" className="max-sm:absolute max-sm:top-4 max-sm:right-5"><X /></Button></DialogClose>
        </div>

        <div className="relative isolate grid min-h-[20rem] flex-1 auto-rows-fr gap-px bg-[#b9b9b7] p-6 max-sm:grid-cols-2 sm:auto-cols-fr sm:grid-flow-col md:p-14">
          {shown.map((s, i) => <div key={s.code} className={cn(shown.length === 3 && i === 2 && "max-sm:col-span-2")} style={{ backgroundColor: s.hex }} />)}
          {lights.map((l) => l.tint && <div key={l.value} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 mix-blend-multiply transition-opacity duration-700 ease-soft", light === l.value ? "opacity-100" : "opacity-0")} style={{ backgroundColor: l.tint }} />)}
        </div>

        <ul className="grid gap-x-px gap-y-4 px-6 pt-5 max-sm:grid-cols-2 sm:auto-cols-fr sm:grid-flow-col md:px-14">
          {shown.map((s) => <li key={s.code} className="pr-3"><p className="leading-snug font-medium">{s.name}</p><p className="data text-sm text-soft">{s.code}, {s.hex}<span className="block">Lab {formatLab(s.lab)}</span></p></li>)}
        </ul>

        <div className="grid gap-x-12 gap-y-6 px-6 pt-7 pb-8 md:px-14 lg:grid-cols-[1fr_20rem]">
          <ul className="grid gap-x-8 gap-y-4 border-t border-line pt-6 sm:grid-cols-2 xl:grid-cols-3">{pairs.map(([a, b]) => <Pair key={a.code + b.code} a={a} b={b} />)}</ul>
          <div className="border-t border-line pt-6 text-sm text-soft">
            {saved.length > 2 && (
              <fieldset className="mb-5">
                <legend className="mb-2 text-faint">Shades in this comparison, 2 to {MAX}</legend>
                <div className="flex flex-wrap gap-1">
                  {saved.map((s) => {
                    const on = codes.includes(s.code);
                    return <button key={s.code} type="button" aria-pressed={on} aria-label={s.name} title={s.name} disabled={on ? codes.length <= 2 : codes.length >= MAX} onClick={() => toggle(s.code)} className={cn("size-9 rounded-full border-2 border-ink ring-2 transition-opacity disabled:cursor-not-allowed", on ? "ring-foreground" : "opacity-55 ring-transparent hover:opacity-100")} style={{ backgroundColor: s.hex }} />;
                  })}
                </div>
              </fieldset>
            )}
            <p>{lights.find((l) => l.value === light)!.note} The light is a simulated tint over screen colours. Real pigments can shift more, so check the moulded plaque under your own lamps.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
