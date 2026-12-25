"use client";
import { useRef } from "react";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { folioOfSpread, type BrochureSpread } from "@/content/brochure";

type ContentsPanelProps = { spreads: readonly BrochureSpread[]; open: boolean; onOpenChange: (open: boolean) => void; spread: number; onGo: (spread: number) => void; onDismissed: () => void; container: HTMLElement | null };

/** Lives inside the brochure element so it also shows in full screen. */
export function ContentsPanel({ spreads, open, onOpenChange, spread, onGo, onDismissed, container }: ContentsPanelProps) {
  const chosen = useRef(false);
  const reduced = useReducedMotion();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount container={container}>
            <Dialog.Overlay forceMount asChild>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.3 }} className="fixed inset-0 z-[60] bg-ink/50" />
            </Dialog.Overlay>
            <Dialog.Content forceMount asChild aria-describedby={undefined} onOpenAutoFocus={() => { chosen.current = false; }} onCloseAutoFocus={(event) => { event.preventDefault(); if (!chosen.current) onDismissed(); }}>
              <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 30 }} className="on-ink fixed inset-y-0 left-0 z-[61] flex w-full max-w-[34rem] flex-col overflow-y-auto px-[var(--gutter)] pt-5 pb-8 outline-none">
                <div className="flex items-center justify-between">
                  <Dialog.Title className="text-base text-soft">Contents</Dialog.Title>
                  <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close contents" className="-mr-2"><X className="size-5" /></Button></Dialog.Close>
                </div>
                <ol className="mt-4 flex flex-1 flex-col justify-center">
                  {spreads.map((item, i) => (
                    <li key={item.id}>
                      <button type="button" onClick={() => { chosen.current = true; onOpenChange(false); onGo(i); }} aria-current={i === spread ? "page" : undefined} className="group grid w-full grid-cols-[1fr_auto] items-baseline gap-4 py-[min(0.45rem,0.8svh)] text-left aria-[current=page]:text-accent-text">
                        <span className="font-display text-[clamp(1.375rem,3.6svh,2.125rem)] leading-[1.15] tracking-[-0.02em] transition-transform duration-500 ease-soft group-hover:translate-x-2">{item.title}</span>
                        <span className="data text-faint">{folioOfSpread(i, spreads)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
