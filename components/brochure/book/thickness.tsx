"use client";
import { useMotionValueEvent, type MotionValue } from "motion/react";
import { useRef } from "react";

const DEPTH = 16;


/** Page block and lower board of the closed book. Hidden while the book lies open, where they would be edge-on. */
export function Thickness({ closed }: { closed: MotionValue<number> }) {
  const front = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  useMotionValueEvent(closed, "change", (value) => {
    if (front.current) front.current.style.visibility = value > 0.02 ? "visible" : "hidden";
    if (back.current) back.current.style.visibility = value < -0.02 ? "visible" : "hidden";
  });
  return (
    <>
      <Block ref={front} right />
      <Block ref={back} hidden />
    </>
  );
}

function Block({ ref, right = false, hidden = false }: { ref: React.Ref<HTMLDivElement>; right?: boolean; hidden?: boolean }) {
  const half = { left: right ? "50%" : 0, width: "50%" };
  const outer = right ? "right" : "left";
  return (
    <div ref={ref} aria-hidden="true" className="bk-solid" style={{ visibility: hidden ? "hidden" : "visible" }}>
      <div className="bk-side" style={{ "--bk-grain": right ? "90deg" : "270deg", top: 0, bottom: 0, [outer]: 0, width: DEPTH, transformOrigin: `${outer} center`, transform: `rotateY(${right ? -90 : 90}deg)` } as React.CSSProperties} />
      <div className="bk-side" style={{ "--bk-grain": "0deg", ...half, bottom: 0, height: DEPTH, transformOrigin: "center bottom", transform: "rotateX(90deg)" } as React.CSSProperties} />
      <div className="bk-board" data-side={right ? "right" : "left"} style={{ transform: `translateZ(-${DEPTH}px)` }} />
    </div>
  );
}
