"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getShade, shades, type Shade } from "@/content/shades";
import { INK, PAPER, inkOn } from "@/lib/color";
import { CopyButton } from "./copy-button";
import { ObjectStage } from "./object-stage";
import { objectForms, type ObjectForm } from "./object-profile";
import { Segmented } from "./segmented";
import { ShadeFacts } from "./shade-facts";
import { useStudio } from "./studio-context";

function ShadePanel({ shade }: { shade: Shade }) {
  const { results, openShade } = useStudio();
  const [form, setForm] = useState<ObjectForm>("bottle");
  const order = results.some((s) => s.code === shade.code) ? results : shades;
  const at = order.findIndex((s) => s.code === shade.code);
  // See-through parts are shown against a white card on this side, so the controls sit on white.
  const backlit = shade.finish === "Translucent";
  const [fill, ink] = backlit ? [PAPER, INK] : [shade.hex, inkOn(shade.hex)];
  const step = (by: number) => openShade(order[(at + by + order.length) % order.length].code);
  return (
    <>
      <div className="relative max-lg:h-[52dvh] max-lg:shrink-0 lg:h-full" style={{ color: ink, "--foreground": ink, "--background": fill, "--ring": ink } as React.CSSProperties}>
        <ObjectStage shade={shade} form={form} className="h-full" />
        <Segmented legend="Preview on" options={objectForms} value={form} onChange={setForm} className="absolute top-4 left-4 max-sm:[&>div]:w-auto md:top-6 md:left-6" />
      </div>
      <div className="p-5 pb-8 md:p-8 lg:h-full lg:overflow-y-auto">
        <div className="flex items-center gap-1 max-lg:hidden">
          <Button variant="outline" size="icon" aria-label="Previous shade" onClick={() => step(-1)}><ChevronLeft /></Button>
          <Button variant="outline" size="icon" aria-label="Next shade" onClick={() => step(1)}><ChevronRight /></Button>
          <span className="data ml-3 text-sm text-faint">{at + 1} of {order.length}</span>
        </div>
        <DialogTitle className="lg:mt-8"><span className="display-md">{shade.name}</span></DialogTitle>
        <DialogDescription className="data mt-2 mb-6 text-base text-soft">{shade.code}, {shade.family.toLowerCase()} family</DialogDescription>
        <ShadeFacts shade={shade} />
        <CopyButton value={typeof window === "undefined" ? "" : window.location.href} label="link to this shade" className="mt-2 text-sm underline underline-offset-4">Copy a link to this shade</CopyButton>
      </div>
    </>
  );
}

/** Reads ?shade= from the address, so a shade can be shared, bookmarked and closed with Back. */
export function ShadeDialog() {
  const code = useSearchParams().get("shade");
  const { closeShade, dismissed, setDismissed, rememberOpener, focusOpener } = useStudio();
  const shade = code ? getShade(code.toUpperCase()) : undefined;
  // Keep showing the last shade while the panel animates away.
  const [shown, setShown] = useState(shade);
  // Stepping to another shade is announced; opening one is not, because the dialog already reads its title.
  const isOpen = Boolean(shade) && !dismissed;
  useEffect(() => setDismissed(false), [code, setDismissed]);
  const [wasOpen, setWasOpen] = useState(isOpen);
  const [stepped, setStepped] = useState(false);
  if (isOpen !== wasOpen) { setWasOpen(isOpen); setStepped(false); }
  else if (shade && shade !== shown) setStepped(true);
  if (shade && shade !== shown) setShown(shade);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) closeShade(); }}>
      <DialogContent showCloseButton={false} className="block h-dvh max-w-none overflow-hidden rounded-none p-0 text-base duration-200 sm:max-w-none lg:h-[min(52rem,calc(100dvh-3rem))] lg:w-[calc(100%-4rem)] lg:max-w-[84rem] lg:rounded-xl" onCloseAutoFocus={(e) => { e.preventDefault(); focusOpener(shown?.code); }} onOpenAutoFocus={(e) => { e.preventDefault(); rememberOpener(); (e.currentTarget as HTMLElement).focus(); }}>
        <div className="flex h-full flex-col overflow-y-auto lg:grid lg:grid-cols-[1.25fr_1fr] lg:grid-rows-1 lg:overflow-hidden">{shown && <ShadePanel shade={shown} />}</div>
        <p role="status" className="sr-only">{stepped && shown ? `${shown.name}, ${shown.code}` : ""}</p>
        <DialogClose asChild><Button size="icon" aria-label="Close" className="absolute top-4 right-4 lg:top-7 lg:right-7"><X /></Button></DialogClose>
      </DialogContent>
    </Dialog>
  );
}
