"use client";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { toast } from "sonner";
import { getShade, shades, type Shade } from "@/content/shades";
import { SHORTLIST_LIMIT, shortlist } from "@/lib/shortlist";
import { filterShades, noFilters, sortShades, type Filters, type SortKey } from "./studio-utils";

type Studio = {
  filters: Filters; setFilters: (next: Partial<Filters>) => void; resetFilters: () => void;
  sort: SortKey; setSort: (key: SortKey) => void;
  results: Shade[];
  /** Colour being matched. `ownTarget` is false while the example colour is showing. */
  target: string; ownTarget: boolean; setTarget: (hex: string) => void;
  openShade: (code: string) => void; closeShade: () => void;
  /** True from the moment a shade is closed until the address has caught up, so closing never waits for the router. */
  dismissed: boolean; setDismissed: (value: boolean) => void;
  rememberOpener: () => void; focusOpener: (code?: string) => void;
  toggleSaved: (code: string) => void;
};

const Context = createContext<Studio | null>(null);
export const EXAMPLE_COLOUR = "#6E8F3C";

export function useStudio() {
  const value = useContext(Context);
  if (!value) throw new Error("useStudio must be used inside StudioProvider");
  return value;
}

function toggleSaved(code: string) {
  if (shortlist.toggle(code)) return;
  toast.error(`Your shortlist holds ${SHORTLIST_LIMIT} shades`, { position: "top-center", description: `Remove one to make room for ${getShade(code)?.name ?? "this shade"}.` });
}

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [filters, setAll] = useState<Filters>(noFilters);
  const [sort, setSort] = useState<SortKey>("library");
  const [own, setOwn] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const pushed = useRef(false);
  const opener = useRef<Element | null>(null);
  const target = own ?? EXAMPLE_COLOUR;

  const setFilters = useCallback((next: Partial<Filters>) => setAll((now) => ({ ...now, ...next })), []);
  const resetFilters = useCallback(() => setAll(noFilters), []);

  // The open shade lives in the address (?shade=SWJ-101), so it can be linked to and Back closes it.
  const openShade = useCallback((code: string) => {
    setDismissed(false);
    const url = new URL(window.location.href);
    const alreadyOpen = url.searchParams.has("shade");
    url.searchParams.set("shade", code);
    if (alreadyOpen) window.history.replaceState(null, "", url);
    else { window.history.pushState(null, "", url); pushed.current = true; }
  }, []);
  const closeShade = useCallback(() => {
    setDismissed(true);
    if (pushed.current) { pushed.current = false; window.history.back(); return; }
    const url = new URL(window.location.href);
    url.searchParams.delete("shade");
    window.history.replaceState(null, "", url);
  }, []);

  // A shade can be opened from a tile, the tray, the table or a shared link. Focus returns to where it was opened, or else to its tile.
  const rememberOpener = useCallback(() => { opener.current = document.activeElement === document.body ? null : document.activeElement; }, []);
  const focusOpener = useCallback((code?: string) => {
    const from = opener.current;
    opener.current = null;
    if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
    else (document.querySelector<HTMLElement>(`[data-shade="${code}"]`) ?? document.getElementById("library-heading"))?.focus();
  }, []);

  const matchKey = sort === "match" ? target : "";
  const results = useMemo(() => sortShades(filterShades(shades, filters), sort, matchKey), [filters, sort, matchKey]);

  const value = useMemo<Studio>(
    () => ({ filters, setFilters, resetFilters, sort, setSort, results, target, ownTarget: own !== null, setTarget: setOwn, openShade, closeShade, dismissed, setDismissed, rememberOpener, focusOpener, toggleSaved }),
    [filters, setFilters, resetFilters, sort, results, target, own, openShade, closeShade, dismissed, rememberOpener, focusOpener],
  );
  return <MotionConfig reducedMotion="user"><Context.Provider value={value}>{children}</Context.Provider></MotionConfig>;
}
