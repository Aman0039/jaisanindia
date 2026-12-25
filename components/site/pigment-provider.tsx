"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { defaultShade, getShade, type Shade } from "@/content/shades";
import { INK, inkOn, PAPER, readableOn } from "@/lib/color";

type PigmentContext = { shade: Shade; setShade: (shade: Shade) => void };
const Context = createContext<PigmentContext>({ shade: defaultShade, setShade: () => {} });
const KEY = "swarajya:pigment";

function paint(hex: string) {
  const root = document.documentElement.style;
  root.setProperty("--pigment", hex);
  root.setProperty("--on-pigment", inkOn(hex));
  root.setProperty("--pigment-text", readableOn(hex, PAPER));
  root.setProperty("--pigment-text-dark", readableOn(hex, INK));
}

/** The whole site takes on the shade the visitor picks. */
export function PigmentProvider({ children }: { children: React.ReactNode }) {
  const [shade, setState] = useState<Shade>(defaultShade);

  const setShade = useCallback((next: Shade) => {
    setState(next);
    paint(next.hex);
    try { sessionStorage.setItem(KEY, next.code); } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    let saved: Shade | undefined;
    try { saved = getShade(sessionStorage.getItem(KEY) ?? ""); } catch { /* storage unavailable */ }
    // Restoring a saved choice has to wait for the client; the server always renders the default.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) { setState(saved); paint(saved.hex); }
  }, []);

  const value = useMemo(() => ({ shade, setShade }), [shade, setShade]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const usePigment = () => useContext(Context);
