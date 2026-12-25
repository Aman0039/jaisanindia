"use client";
import { useSyncExternalStore } from "react";
import { PinnedProcess } from "./pinned";
import { StackedProcess } from "./stacked";

/** In rem, so a visitor with larger text gets the stacked version, which has room for it. */
const QUERY = "(min-width: 64rem) and (min-height: 38.75rem) and (prefers-reduced-motion: no-preference)";
const subscribe = (change: () => void) => { const q = window.matchMedia(QUERY); q.addEventListener("change", change); return () => q.removeEventListener("change", change); };

/** The server always sends the stacked version, so the text is complete without JavaScript. */
export function Process() {
  const pinned = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  return pinned ? <PinnedProcess /> : <StackedProcess />;
}
