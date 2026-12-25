"use client";
import { useSyncExternalStore } from "react";

/** A value that two facing pages share. */
export function sharedState<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  const subscribe = (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify); }; };
  const set = (next: T) => { value = next; listeners.forEach((notify) => notify()); };
  const useValue = () => useSyncExternalStore(subscribe, () => value, () => initial);
  return [useValue, set] as const;
}
