"use client";
import { useCallback, useSyncExternalStore, type RefObject } from "react";

function subscribe(notify: () => void) {
  document.addEventListener("fullscreenchange", notify);
  return () => document.removeEventListener("fullscreenchange", notify);
}
/** null where the browser has no full screen for elements. */
const read = () => (document.fullscreenEnabled ? document.fullscreenElement !== null : null);

export function useFullscreen(target: RefObject<HTMLElement | null>) {
  const fullscreen = useSyncExternalStore(subscribe, read, () => null);
  const toggleFullscreen = useCallback(() => {
    const change = document.fullscreenElement ? document.exitFullscreen() : target.current?.requestFullscreen();
    change?.catch(() => { /* refused by the browser: stay as we are */ });
  }, [target]);
  return { fullscreen, toggleFullscreen };
}
