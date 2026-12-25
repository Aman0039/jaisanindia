"use client";
import { useSyncExternalStore } from "react";

/** The process diagram runs across two pages, so the chosen step lives outside both. */
let step = 0;
const listeners = new Set<() => void>();

export function setStep(next: number) {
  step = next;
  listeners.forEach((notify) => notify());
}
export const getStep = () => step;
export const useStep = () => useSyncExternalStore((notify) => { listeners.add(notify); return () => listeners.delete(notify); }, getStep, () => 0);
