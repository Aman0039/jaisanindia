"use client";
import { useEffect, useRef, useState } from "react";
import { timeline } from "@/content/company";
import { cn } from "@/lib/utils";

const DIGITS = "0123456789";

/** Large year whose digits roll like a counter. Decorative: every entry also prints its own year. */
function RollingYear({ year }: { year: string }) {
  return (
    <p aria-hidden="true" className="data flex font-display text-[clamp(7rem,16vw,16rem)] leading-none select-none">
      {[...year].map((digit, i) => (
        <span key={i} className="-mr-[0.05em] inline-block h-[1.12em] overflow-hidden pr-[0.05em] leading-[1.12]">
          <span className="block transition-transform duration-700 ease-soft" style={{ transform: `translateY(-${Number(digit) * 10}%)` }}>
            {[...DIGITS].map((d) => <span key={d} className="block h-[1.12em]">{d}</span>)}
          </span>
        </span>
      ))}
    </p>
  );
}

export function Timeline() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const items = Array.from(list.current?.children ?? []);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActive(items.indexOf(entry.target));
    }, { rootMargin: "-45% 0px -45% 0px" });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid gap-x-8 lg:grid-cols-12">
      <div className="max-lg:hidden lg:col-span-7">
        <div className="sticky top-[calc(50svh-8vw)] pb-[8vw]"><RollingYear year={timeline[active].year} /></div>
      </div>
      <ol ref={list} className="lg:col-span-5 lg:py-[18svh]">
        {timeline.map((entry, i) => (
          <li key={entry.year} className={cn("border-t border-line py-8 transition-opacity duration-500 lg:flex lg:min-h-[42svh] lg:flex-col lg:justify-center lg:border-0 lg:py-0", i !== active && "lg:opacity-70")}>
            <p className="data text-lg text-soft max-lg:font-display max-lg:text-5xl max-lg:tracking-[-0.03em]">{entry.year}</p>
            <h3 className="display-md mt-3">{entry.title}</h3>
            <p className="mt-4 max-w-[42ch] text-lg text-soft">{entry.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
