"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { processSteps } from "@/content/process";
import { cn } from "@/lib/utils";
import { machines } from "./machines";
import { getStep, setStep, useStep } from "./process-store";

/** Three of the six steps: their part of the line, and what happens there. */
export function ProcessHalf({ offset }: { offset: 0 | 3 }) {
  const current = useStep();
  const steps = processSteps.slice(offset, offset + 3);
  return (
    <>
      <svg viewBox="0 0 600 250" aria-hidden="true" className="block w-full shrink-0">
        <rect y="222" width="600" height="28" fill="var(--ink)" />
        {steps.map((step, i) => {
          const Machine = machines[step.id];
          const active = offset + i === current;
          return (
            <g key={step.id} transform={`translate(${i * 200} 0)`} onClick={() => setStep(offset + i)} className="bk-machine cursor-pointer" style={{ color: active ? "var(--pigment)" : "color-mix(in srgb, var(--ink) 16%, var(--paper-deep))", transition: "color .5s" }}>
              <rect width="200" height="222" fill="transparent" />
              <Machine />
            </g>
          );
        })}
      </svg>
      <ol start={offset + 1} className="flex flex-1 flex-col px-12 pt-1 pb-13">
        {steps.map((step, i) => {
          const active = offset + i === current;
          return (
            <li key={step.id} className="relative grid flex-1 grid-cols-[4fr_9fr] content-center gap-x-6 border-b border-line py-2.5 last:border-0">
              <p><span className="data block font-display text-2xl leading-none tracking-[-0.03em] whitespace-nowrap">{step.figure.value}</span><span className="mt-1.5 block text-xs leading-tight text-soft">{step.figure.label}</span></p>
              <div>
                <h3 className="text-lg leading-none">
                  <button type="button" aria-pressed={active} onClick={() => setStep(offset + i)} className="inline-flex min-h-6 items-center gap-2.5 text-left after:absolute after:inset-0">
                    <span aria-hidden="true" className={cn("bk-live-only size-3 rounded-full ring-1 ring-ink/50 transition-colors duration-500", active && "bg-pigment ring-ink")} />{step.title}
                  </button>
                </h3>
                <Fold open={!active} className="bk-live-only text-soft">{step.summary}</Fold>
                <Fold open={active} className="bk-detail">{step.detail}</Fold>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function Fold({ open, className, children }: { open: boolean; className: string; children: React.ReactNode }) {
  return (
    <div className={cn("grid text-sm leading-normal transition-[grid-template-rows,opacity] duration-500 ease-soft", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0", className)}>
      <p className="overflow-hidden"><span className="block pt-1.5">{children}</span></p>
    </div>
  );
}

/** Walks through all six steps, then stops. */
export function RunLine() {
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (getStep() >= processSteps.length - 1) return setRunning(false);
      setStep(getStep() + 1);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [running]);
  return <Button variant="outline" onClick={() => { if (!running) setStep(0); setRunning(!running); }} className="bk-live-only h-auto shrink-0 px-6 py-3 text-sm max-[960px]:hidden">{running ? "Stop the line" : "Run the line"}</Button>;
}
