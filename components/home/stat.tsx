"use client";
import { useEffect, useRef, useState } from "react";
import CountUp from "@/components/react-bits/CountUp";

/** Prints the real figure in the HTML and only counts up when it is still below the fold. */
export function Stat({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [counts, setCounts] = useState(false);
  useEffect(() => {
    const below = (ref.current?.getBoundingClientRect().top ?? 0) > window.innerHeight;
    // The choice depends on scroll position and motion settings, which only the browser knows.
     
    if (below && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setCounts(true);
  }, []);
  const text = `${value.toLocaleString("en-IN")}${suffix}`;
  return (
    <span ref={ref} className="data">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{counts ? <CountUp to={value} separator="," suffix={suffix} duration={1.6} /> : text}</span>
    </span>
  );
}
