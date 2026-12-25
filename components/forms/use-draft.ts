"use client";
import { useCallback, useEffect, useState } from "react";

function load<T extends object>(key: string, empty: T): T {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (!saved || typeof saved !== "object") return empty;
    // Only known fields of the right type are restored.
    const known = Object.entries(saved).filter(([k, v]) => k in empty && typeof v === typeof empty[k as keyof T]);
    return { ...empty, ...Object.fromEntries(known) };
  } catch { return empty; }
}

/** Form answers that survive a reload of this tab. Render only in the browser: the first value comes from sessionStorage. */
export function useDraft<T extends object>(key: string, empty: T, prepare: (saved: T) => T) {
  const [draft, setDraft] = useState<T>(() => prepare(load(key, empty)));
  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify(draft)); } catch { /* storage unavailable */ }
  }, [key, draft]);
  const update = useCallback((patch: Partial<T>) => setDraft((d) => ({ ...d, ...patch })), []);
  const clear = useCallback(() => setDraft(empty), [empty]);
  return { draft, update, clear };
}
