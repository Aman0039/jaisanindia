"use client";
import { useSyncExternalStore } from "react";
import type { CompanyId } from "@/content/companies";

/** The petals and the company panels are on facing pages, so the chosen company lives outside both. */
let chosen: CompanyId = "jaisan";
const listeners = new Set<() => void>();

export function choose(next: CompanyId) {
  chosen = next;
  listeners.forEach((notify) => notify());
}
export const useChosen = () => useSyncExternalStore((notify) => { listeners.add(notify); return () => listeners.delete(notify); }, () => chosen, () => "jaisan" as const);
