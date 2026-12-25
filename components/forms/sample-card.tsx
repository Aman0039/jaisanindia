"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RenderImage } from "@/components/site/render-image";
import { getProduct } from "@/content/products";
import { getShade } from "@/content/shades";
import { productName } from "@/lib/enquiry/options";
import type { SampleEnquiry } from "@/lib/enquiry/schema";

/** The request as a colour card: chosen shades side by side, with the label filling in below. */
export function SampleCard({ enquiry }: { enquiry: SampleEnquiry }) {
  const reduced = useReducedMotion();
  const product = getProduct(enquiry.product);
  const label = [
    ["Shades", enquiry.shades.length > 3 ? `${enquiry.shades.length} chosen` : enquiry.shades.join(", ") || enquiry.reference],
    ["Polymer", enquiry.polymer],
    ["Process", enquiry.process],
    ["For", enquiry.endUse],
    ["Deliver to", enquiry.city],
  ];
  return (
    <aside aria-label="Your sample so far" className="max-lg:hidden lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1">
      <div className="sticky top-[calc(var(--header-h)+1rem)] flex h-[calc(100svh-var(--header-h)-3rem)] max-h-[46rem] min-h-[32rem] flex-col overflow-hidden rounded-lg bg-card">
        <div className="relative flex flex-1 overflow-hidden bg-pigment">
          {product && <RenderImage key={product.slug} src={product.image} alt="" sizes="30vw" tone={product.tone} className="absolute inset-0 rounded-none" />}
          <AnimatePresence initial={false} mode="popLayout">
            {enquiry.shades.map((code) => (
              <motion.div key={code} layout={!reduced} initial={reduced ? false : { y: "100%" }} animate={{ y: 0 }} exit={reduced ? undefined : { y: "100%" }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="relative flex-1" style={{ backgroundColor: getShade(code)?.hex }} />
            ))}
          </AnimatePresence>
        </div>
        <div className="p-6 xl:p-8">
          <p className="display-sm">{productName(enquiry.product) || "Your sample"}</p>
          <dl className="mt-5 text-[0.9375rem]">
            {label.map(([term, value]) => (
              <div key={term} className="grid grid-cols-[6.5rem_1fr] border-t border-line py-2">
                <dt className="text-faint">{term}</dt>
                <dd className="data truncate">{value || <span className="sr-only">Not chosen yet</span>}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </aside>
  );
}
