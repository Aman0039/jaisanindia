"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { RenderImage } from "@/components/site/render-image";
import { cn } from "@/lib/utils";
import type { CatalogueItem } from "./catalogue-items";

const columns: Record<number, string> = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 xl:grid-cols-4" };
/** Columns hang to different depths, like powder poured into cylinders. */
const depths = ["md:h-[34rem]", "md:h-[27rem]", "md:h-[31rem]", "md:h-[24rem]"];

export function PigmentColumns({ items }: { items: CatalogueItem[] }) {
  return (
    <section aria-labelledby="pigments" className="on-ink">
      <div className="shell grid gap-4 pt-20 pb-12 md:grid-cols-12 md:items-baseline md:pt-32 md:pb-16">
        <h2 id="pigments" className="display-md md:col-span-7">Pigments</h2>
        <p className="max-w-[44ch] text-soft md:col-span-5">Colour before it meets a carrier, for compounders, ink makers and coating makers.</p>
      </div>
      <ul className={cn("grid", columns[items.length] ?? columns[4])}>
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item, i) => (
            <motion.li key={item.slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <Link href={`/products/${item.slug}`} className="group block h-full focus-visible:-outline-offset-4">
                <RenderImage src={item.image} alt={item.imageAlt} tone={item.tone} sizes={`(min-width: 1280px) ${Math.round(100 / items.length)}vw, (min-width: 768px) 50vw, 100vw`} className={cn("aspect-[4/3] rounded-none md:aspect-auto", depths[i % depths.length])} imgClassName="transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.05]" />
                <div className={cn("px-[var(--gutter)] pt-6 pb-14 md:pb-24", i > 0 && "xl:px-8")}>
                  <h3 className="display-sm"><span className="link-draw">{item.name}</span></h3>
                  <p className="mt-3 max-w-[36ch] text-soft">{item.summary}</p>
                  <p className="data mt-4 text-sm text-faint">{item.polymers.join(", ")}</p>
                </div>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}
