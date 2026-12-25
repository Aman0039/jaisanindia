"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { getShade, type Shade } from "@/content/shades";
import { focusAfter } from "@/lib/focus";
import { SHORTLIST_LIMIT, shortlist, useShortlist } from "@/lib/shortlist";
import { CompareDialog } from "./compare-dialog";
import { useStudio } from "./studio-context";

const ease = [0.22, 1, 0.36, 1] as const;

/** Sticks to the bottom of the studio, and rests above the footer at the end of the page. */
export function ShortlistTray() {
  const { openShade } = useStudio();
  const saved = useShortlist().map(getShade).filter((s): s is Shade => Boolean(s));
  const [comparing, setComparing] = useState(false);
  const compareButton = useRef<HTMLButtonElement>(null);
  // Focus moves to the neighbouring shade, or back to the library when the tray empties.
  const remove = (at: number) => {
    const next = saved[at + 1] ?? saved[at - 1];
    shortlist.remove(saved[at].code);
    focusAfter(() => (next ? document.querySelector<HTMLElement>(`[data-remove="${next.code}"]`) : document.getElementById("library-heading")));
  };
  const canCompare = saved.length >= 2;

  return (
    <>
      <AnimatePresence>
        {saved.length > 0 && (
          <motion.section key="tray" aria-label="Shortlist" data-shortlist-tray initial={{ y: "120%" }} animate={{ y: 0 }} exit={{ y: "120%" }} transition={{ duration: 0.5, ease }} className="on-ink sticky bottom-0 z-40 shadow-[0_-1px_0_var(--line)]">
            <div className="shell flex items-center gap-x-6 gap-y-3 py-3 max-md:flex-wrap md:h-20 md:py-0">
              <p role="status" className="data shrink-0 text-sm text-soft"><span className="text-foreground">{saved.length} of {SHORTLIST_LIMIT}</span> saved</p>
              <ul className="flex min-w-0 flex-1 gap-1.5 max-md:order-last max-md:w-full max-md:flex-none md:gap-2">
                <AnimatePresence initial={false} mode="popLayout">
                  {saved.map((s, i) => (
                    <motion.li key={s.code} layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.35, ease }} className="group/pellet relative">
                      <button type="button" onClick={() => openShade(s.code)} aria-label={`Open ${s.name}`} title={s.name} className="block size-9 rounded-full ring-1 ring-line md:size-11" style={{ backgroundColor: s.hex }} />
                      <button type="button" data-remove={s.code} onClick={() => remove(i)} aria-label={`Remove ${s.name}`} className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full border-2 border-ink bg-paper text-ink opacity-0 transition-opacity group-hover/pellet:opacity-100 focus-visible:opacity-100 max-md:hidden"><X className="size-3" strokeWidth={3} /></button>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {Array.from({ length: SHORTLIST_LIMIT - saved.length }, (_, i) => <li key={`empty-${i}`} aria-hidden="true" className="size-9 rounded-full border border-dashed border-line md:size-11" />)}
              </ul>
              <div className="flex shrink-0 items-center gap-2 max-md:ml-auto">
                <Button ref={compareButton} variant="outline" disabled={!canCompare} title={canCompare ? undefined : "Save two shades to compare them"} onClick={() => setComparing(true)}>Compare</Button>
                <Button asChild variant="pigment" className="max-md:hidden"><Link href="/request-sample">Request samples</Link></Button>
                <Button asChild variant="pigment" className="md:hidden"><Link href="/request-sample">Samples</Link></Button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      <CompareDialog open={comparing && canCompare} onOpenChange={setComparing} onClosed={() => compareButton.current?.focus()} saved={saved} />
    </>
  );
}
