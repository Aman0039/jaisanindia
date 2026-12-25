"use client";
import { useSyncExternalStore } from "react";
import { PinnedProcess } from "./pinned";
import { StackedProcess } from "./stacked";

const QUERY = "(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";
const subscribe = (change: () => void) => { const q = window.matchMedia(QUERY); q.addEventListener("change", change); return () => q.removeEventListener("change", change); };

/** The server always sends the stacked version, so the text is complete without JavaScript. */
export function Process() {
  const pinned = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  return pinned ? <PinnedProcess /> : <StackedProcess />;
}
