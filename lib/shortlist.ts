"use client";
import { useSyncExternalStore } from "react";
import { getShade } from "@/content/shades";

/** Shade codes the visitor has saved. Kept in localStorage, never sent until they submit a request. */
const KEY = "swarajya:shortlist";
export const SHORTLIST_LIMIT = 8;
const EMPTY: string[] = [];
let cache: string[] | null = null;
const listeners = new Set<() => void>();

function read(): string[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    // Codes that have left the library, and repeats, are dropped, so they cannot take up room the visitor cannot see.
    cache = Array.isArray(parsed) ? [...new Set(parsed)].filter((v): v is string => typeof v === "string" && Boolean(getShade(v))).slice(0, SHORTLIST_LIMIT) : EMPTY;
  } catch { cache = EMPTY; }
  return cache;
}
function write(next: string[]) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; listener(); } };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

export const shortlist = {
  /** Returns false when the list is full. */
  toggle(code: string): boolean {
    const now = read();
    if (now.includes(code)) { write(now.filter((c) => c !== code)); return true; }
    if (now.length >= SHORTLIST_LIMIT) return false;
    write([...now, code]);
    return true;
  },
  remove: (code: string) => write(read().filter((c) => c !== code)),
  clear: () => write([]),
};
export const useShortlist = () => useSyncExternalStore(subscribe, read, () => EMPTY);
