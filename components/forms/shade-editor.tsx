"use client";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getShade, shades, type Shade } from "@/content/shades";
import { inkOn } from "@/lib/color";
import { focusAfter } from "@/lib/focus";
import { shortlist, SHORTLIST_LIMIT } from "@/lib/shortlist";
import { FieldError } from "./field";

function SavedShade({ shade, onRemove }: { shade: Shade; onRemove: () => void }) {
  return (
    <li className="overflow-hidden rounded-lg border border-line bg-card">
      <div className="flex h-24 justify-end p-1" style={{ backgroundColor: shade.hex, color: inkOn(shade.hex) }}>
        <button type="button" data-remove={shade.code} onClick={onRemove} aria-label={`Remove ${shade.name}`} className="grid size-9 place-items-center rounded-full focus-visible:outline-current"><X className="size-4" /></button>
      </div>
      <div className="px-3 py-2.5 text-sm leading-snug"><p className="truncate font-medium">{shade.name}</p><p className="data text-faint">{shade.code}</p></div>
    </li>
  );
}

function ShadePicker({ codes, id }: { codes: string[]; id: string }) {
  const [note, setNote] = useState("");
  const [named, setNamed] = useState<Shade | null>(null);
  function toggle(shade: Shade) {
    const added = !codes.includes(shade.code);
    if (!shortlist.toggle(shade.code)) return setNote(`You have ${SHORTLIST_LIMIT} shades, which is the most for one request. Remove one first.`);
    setNote(`${shade.name} ${added ? "added" : "removed"}`);
  }
  return (
    <div id={id} className="mt-5 rounded-lg bg-paper-deep p-4 sm:p-6">
      <p className="data min-h-6 text-[0.9375rem]" aria-hidden="true">{named ? `${named.name}, ${named.code}` : "Choose from the library"}</p>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,2.75rem)] gap-2">
        {shades.map((shade) => {
          const on = codes.includes(shade.code);
          return (
            <li key={shade.code}>
              <button type="button" aria-pressed={on} aria-label={`${shade.name}, ${shade.code}`} onClick={() => toggle(shade)} onPointerEnter={() => setNamed(shade)} onFocus={() => setNamed(shade)} className="grid size-11 place-items-center rounded-full border border-foreground/15 transition-transform duration-200 hover:scale-108" style={{ backgroundColor: shade.hex, color: inkOn(shade.hex) }}>
                {on && <Check className="size-5" />}
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status" className="mt-4 min-h-6 text-sm text-soft">{note}</p>
    </div>
  );
}

/** Reads and writes the same shortlist as the Colour Studio. */
export function ShadeEditor({ codes, error }: { codes: string[]; error?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const add = useRef<HTMLButtonElement>(null);
  const remove = (at: number) => {
    const next = codes[at + 1] ?? codes[at - 1];
    shortlist.remove(codes[at]);
    focusAfter(() => (next ? document.querySelector<HTMLElement>(`[data-remove="${next}"]`) : add.current));
  };
  return (
    <section aria-labelledby={`${id}-title`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 id={`${id}-title`} className="text-[0.9375rem] font-medium">Shades <span className="ml-1 font-normal text-faint">optional</span></h3>
        {codes.length > 0 && <p className="data text-sm text-faint">{codes.length} of {SHORTLIST_LIMIT}</p>}
      </div>
      {codes.length > 0
        ? <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{codes.map((code, i) => <SavedShade key={code} shade={getShade(code)!} onRemove={() => remove(i)} />)}</ul>
        : <p className="mt-2 max-w-[56ch] text-soft">You have not saved any shades. Pick some here, or measure your own colour in the <Link href="/colour-studio" className="underline underline-offset-4">Colour Studio</Link>.</p>}
      <Button ref={add} type="button" variant="outline" className="mt-4" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? <X /> : <Plus />}{open ? "Close the library" : "Add shades"}</Button>
      {open && <ShadePicker codes={codes} id={id} />}
      <p className="mt-3 text-sm text-faint">Screen colours are approximate. The moulded plaque is the standard.</p>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </section>
  );
}
