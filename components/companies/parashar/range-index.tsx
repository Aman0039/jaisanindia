"use client";
import Link from "next/link";
import { useState } from "react";
import { RenderImage } from "@/components/site/render-image";
import type { ProductKind } from "@/content/products";
import { cn } from "@/lib/utils";

export type RangeItem = { slug: string; name: string; kind: ProductKind; summary: string; image: string; tone: string };

/** All eight ranges as a list of dots. The one you point at, or reach with the keyboard, fills the large dot beside the list. */
export function RangeIndex({ items }: { items: RangeItem[] }) {
  const [at, setAt] = useState(0);
  return (
    <div className="grid items-start gap-x-8 lg:grid-cols-12">
      <ul className="border-b border-line lg:col-span-7">
        {items.map((p, i) => (
          <li key={p.slug} className="border-t border-line">
            <Link href={`/products/${p.slug}`} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} className="group grid grid-cols-[4.5rem_1fr] items-center gap-x-5 py-4 lg:grid-cols-[2.75rem_1fr] lg:py-[1.125rem]">
              <span aria-hidden="true" className="relative size-[4.5rem] overflow-hidden rounded-full lg:size-11 lg:scale-[0.45] lg:transition-transform lg:duration-500 lg:ease-soft lg:group-hover:scale-100 lg:group-focus-visible:scale-100" style={{ backgroundColor: p.tone }}>
                <RenderImage src={p.image} alt="" tone={p.tone} sizes="72px" className="absolute inset-0 rounded-full lg:hidden" />
              </span>
              <span className="lg:transition-transform lg:duration-500 lg:ease-soft lg:group-hover:translate-x-2">
                <span className="block text-[1.375rem] leading-tight font-medium tracking-[-0.03em] lg:text-[2rem]">{p.name}</span>
                <span className="mt-1.5 block max-w-[52ch] leading-snug text-soft">{p.summary}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="sticky top-28 col-span-5 -mr-[8vw] ml-6 aspect-square max-lg:hidden">
        {items.map((p, i) => <RenderImage key={p.slug} src={p.image} alt="" tone={p.tone} sizes="45vw" className={cn("pc-lens absolute inset-0 rounded-full", i === at && "pc-lens-on")} />)}
      </div>
    </div>
  );
}
