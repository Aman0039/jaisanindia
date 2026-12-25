"use client";
import { useRef, type PointerEvent } from "react";
import type { PageTurner } from "./page-turner";

type Grab = { id: number; startX: number; startY: number; forward: boolean | null; moved: boolean; spine: number; width: number };

/**
 * Turning by hand. The outer edges can be grabbed with any pointer; a finger can swipe from anywhere.
 * The page edge follows the pointer around the spine.
 */
export function usePageDrag(turner: PageTurner, enabled: boolean) {
  const grab = useRef<Grab | null>(null);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!enabled || event.button !== 0) return;
    // A slider is dragged for its own sake.
    if ((event.target as HTMLElement).closest('input[type="range"]')) return;
    const book = event.currentTarget;
    const side = zoneOf(event);
    // With a mouse the rest of the page stays free for selecting text.
    if (!side && event.pointerType === "mouse") return;
    const stage = book.parentElement!.getBoundingClientRect();
    grab.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, forward: side ? side === "right" : null, moved: false, spine: stage.left + stage.width / 2, width: book.clientWidth / 2 };
    if (side) { event.preventDefault(); book.setPointerCapture(event.pointerId); turner.hold(side === "right"); }
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const g = grab.current;
    if (!g || event.pointerId !== g.id) return;
    const dx = event.clientX - g.startX, dy = event.clientY - g.startY;
    if (!g.moved && Math.hypot(dx, dy) < 7) return;
    if (g.forward === null) {
      g.forward = dx < 0;
      if (Math.abs(dy) > Math.abs(dx) || !turner.hold(g.forward)) { grab.current = null; return; }
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    g.moved = true;
    turner.drag(progressAt(g, event.clientX));
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const g = grab.current;
    if (!g || event.pointerId !== g.id) return;
    grab.current = null;
    if (g.forward === null) return;
    // Colour that runs to the page edge lies under the grab zone: a plain click there belongs to the swatch.
    const control = g.moved ? null : controlAt(event.clientX, event.clientY);
    if (control) { turner.unpeek(); control.focus({ preventScroll: true }); control.click(); } else turner.release(!g.moved);
  };

  const onPointerCancel = () => { grab.current = null; turner.unpeek(); };
  const onPointerLeave = () => { if (!grab.current) turner.unpeek(); };
  const onPointerOver = (event: PointerEvent<HTMLElement>) => {
    if (!enabled || grab.current || event.pointerType !== "mouse") return;
    const side = zoneOf(event);
    if (side) turner.peek(side === "right"); else turner.unpeek();
  };

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onPointerOver, onPointerLeave };
}

const zoneOf = (event: PointerEvent<HTMLElement>) => (event.target as HTMLElement).closest<HTMLElement>(".bk-zone")?.dataset.side;

const controlAt = (x: number, y: number) => document.elementsFromPoint(x, y).map((el) => el.closest<HTMLElement>(".bk-page button, .bk-page a")).find((el) => el) ?? null;

/** Turns pointer movement into the angle of the page. Movement is scaled so a grab in mid page still carries the edge all the way over. */
function progressAt({ startX, spine, width, forward }: Grab, x: number) {
  const start = startX - spine;
  const travel = Math.max(width * 0.7, forward ? start + width : width - start);
  const edge = (forward ? width : -width) + ((x - startX) * 2 * width) / travel;
  return Math.acos(Math.max(-1, Math.min(1, edge / width))) / Math.PI;
}
