"use client";
import { useEffect } from "react";

type Keys = { step: (by: 1 | -1) => void; go: (spread: number) => void; last: number; enabled: boolean };

/** Arrows, Home and End turn pages unless the focused control needs those keys itself. */
export function useBrochureKeys({ step, go, last, enabled }: Keys) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if ((event.target as HTMLElement).closest?.('input, textarea, select, [contenteditable], [role="radiogroup"], [role="dialog"]')) return;
      const action = { ArrowRight: () => step(1), ArrowLeft: () => step(-1), Home: () => go(0), End: () => go(last) }[event.key];
      if (action) { event.preventDefault(); action(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, go, last, enabled]);
}
