"use client";
import Link from "next/link";
import { useState } from "react";
import { RenderImage } from "@/components/site/render-image";
import type { Product } from "@/content/products";
import { cn } from "@/lib/utils";

type RangeItem = Pick<Product, "slug" | "name" | "summary" | "image" | "imageAlt" | "tone" | "specs">;

/** Four names on the left, one large picture on the right that follows the pointer or keyboard focus. */
export function RangeList({ items }: { items: RangeItem[] }) {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState([0]);
  const show = (i: number) => { setActive(i); setSeen((s) => (s.includes(i) ? s : [...s, i])); };

  return (
    <div className="grid lg:grid-cols-12 lg:items-stretch">
      <ul className="flex flex-col justify-between gap-14 px-[var(--gutter)] lg:col-span-5 lg:gap-0 lg:py-2 lg:pr-8 min-[96rem]:pl-[calc((100vw-96rem)/2+var(--gutter))]">
        {items.map((p, i) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`} onPointerEnter={() => show(i)} onFocus={() => show(i)} className="group block lg:py-5">
              <RenderImage src={p.image} alt={p.imageAlt} tone={p.tone} sizes="(min-width: 1024px) 1px, 100vw" className="mb-5 aspect-[5/4] lg:hidden" />
              <h3 className={cn("display-md transition-[color,transform] duration-500 ease-soft", active === i ? "lg:translate-x-3" : "lg:text-faint")}>{p.name.replace(" Masterbatch", "")}<span className="sr-only"> masterbatch</span></h3>
              <p className={cn("mt-2 max-w-[42ch] text-soft transition-transform duration-500 ease-soft", active === i && "lg:translate-x-3")}>{p.summary}</p>
              <span className="link-draw mt-4 inline-block font-medium lg:hidden">See grades and data</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="relative hidden min-h-[44rem] lg:col-span-7 lg:block">
        {items.map((p, i) => seen.includes(i) && (
          <div key={p.slug} aria-hidden={active !== i} className={cn("absolute inset-0 transition-[clip-path,opacity] duration-700 ease-soft", active === i ? "z-10 opacity-100 [clip-path:inset(0_round_0.5rem_0_0_0.5rem)]" : "opacity-0 delay-500 [clip-path:inset(0_0_0_100%)]", "starting:[clip-path:inset(0_0_0_100%)]")}>
            <RenderImage src={p.image} alt={p.imageAlt} tone={p.tone} sizes="(min-width: 1024px) 60vw, 1px" className="h-full rounded-none" />
            <dl className="absolute bottom-0 left-0 flex rounded-tr-lg bg-background pt-5 pr-8 pl-6">
              {p.specs.slice(0, 3).map((s) => <div key={s.label} className="flex min-w-36 flex-col-reverse pr-6"><dt className="text-sm text-soft">{s.label}</dt><dd className="data display-sm">{s.value}</dd></div>)}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
