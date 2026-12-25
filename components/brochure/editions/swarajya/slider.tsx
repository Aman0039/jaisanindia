"use client";
import { useId } from "react";

type SliderProps = { label: string; value: number; min: number; max: number; step: number; text: string; onChange: (value: number) => void; ends?: readonly [string, string] };

export function Slider({ label, value, min, max, step, text, onChange, ends }: SliderProps) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-6 text-sm"><label htmlFor={id}>{label}</label>{!ends && <span aria-hidden="true" className="data text-lg font-medium">{text}</span>}</div>
      {/* The book turns a page when a finger moves sideways, so the slider keeps its own drag to itself. */}
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} onPointerDown={(e) => e.stopPropagation()} className="sw-range mt-1" />
      {ends && <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-soft"><span>{ends[0]}</span><span>{ends[1]}</span></div>}
    </div>
  );
}
