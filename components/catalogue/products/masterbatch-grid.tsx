"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { RenderImage } from "@/components/site/render-image";
import { cn } from "@/lib/utils";
import type { CatalogueItem } from "./catalogue-items";

type Cell = { span: string; ratio: string; sizes: string };
const wide = { span: "md:col-span-12", ratio: "md:aspect-[21/9]", sizes: "100vw" };
const half = { span: "md:col-span-6", ratio: "md:aspect-[4/3]", sizes: "(min-width: 768px) 50vw, 100vw" };

/** The composition changes with the number of results, so a filtered page still looks composed. */
const layouts: Record<number, Cell[]> = {
  1: [wide],
  2: [{ ...half, span: "md:col-span-7" }, { ...half, span: "md:col-span-5 md:self-end", ratio: "md:aspect-square" }],
  3: [wide, half, half],
  4: [
    { span: "md:col-span-8", ratio: "md:aspect-[16/10]", sizes: "(min-width: 768px) 66vw, 100vw" },
    { span: "md:col-span-4 md:self-end", ratio: "md:aspect-square", sizes: "(min-width: 768px) 33vw, 100vw" },
    { span: "md:col-span-5", ratio: "md:aspect-[4/5]", sizes: "(min-width: 768px) 42vw, 100vw" },
    { span: "md:col-span-7 md:self-end", ratio: "md:aspect-[4/3]", sizes: "(min-width: 768px) 58vw, 100vw" },
  ],
};

export function MasterbatchGrid({ items }: { items: CatalogueItem[] }) {
  const layout = layouts[items.length] ?? layouts[4];
  return (
    <section aria-labelledby="masterbatches" className="shell pb-24 md:pb-36">
      <div className="grid gap-4 pb-10 md:grid-cols-12 md:items-baseline md:pb-14">
        <h2 id="masterbatches" className="display-md md:col-span-7">Masterbatches</h2>
        <p className="max-w-[44ch] text-soft md:col-span-5">Colour or function, concentrated in a carrier resin. It goes in at the hopper with your natural polymer.</p>
      </div>
      <ul className="grid gap-x-6 gap-y-14 md:grid-cols-12 md:gap-y-20 lg:gap-x-8">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item, i) => {
            const cell = layout[i % layout.length];
            return (
              <motion.li key={item.slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className={cell.span}>
                <Link href={`/products/${item.slug}`} className="group block">
                  <RenderImage src={item.image} alt={item.imageAlt} tone={item.tone} sizes={cell.sizes} eager={i === 0} className={cn("aspect-[4/3]", cell.ratio)} imgClassName="transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.04]" />
                  <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                    <h3 className="display-sm"><span className="link-draw">{item.name}</span></h3>
                    <p className="data text-sm text-faint">{item.polymers.join(", ")}</p>
                  </div>
                  <p className="mt-2 max-w-[48ch] text-soft">{item.summary}</p>
                </Link>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </section>
  );
}
