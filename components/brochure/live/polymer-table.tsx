"use client";
import Link from "next/link";
import { useState } from "react";
import { allPolymers, products } from "@/content/products";
import { cn } from "@/lib/utils";
import { Sample } from "@/components/site/sample-note";

/** Range by resin. Choosing a resin fades the ranges that do not suit it. */
export function PolymerTable() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="mt-auto pt-6">
      <table className="w-full table-fixed text-sm">
        <caption className="sr-only">Product ranges and the polymers they are made for</caption>
        <colgroup><col className="w-[36%] max-[960px]:w-[31%]" />{allPolymers.map((p) => <col key={p} />)}</colgroup>
        <thead>
          <tr>
            <td />
            {allPolymers.map((p) => (
              <th key={p} scope="col" className="pb-3 font-medium">
                <button type="button" aria-pressed={picked === p} onClick={() => setPicked(picked === p ? null : p)} className="min-h-8 w-full max-[960px]:min-h-[2.25rem] max-[960px]:text-xs rounded-full py-1.5 text-center transition-colors hover:bg-paper-deep aria-pressed:bg-foreground aria-pressed:text-background">{p}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const suits = !picked || product.polymers.includes(picked);
            return (
              <tr key={product.slug} className={cn("border-t border-line transition-colors duration-400", !suits && "text-faint")}>
                <th scope="row" className="py-2.5 text-left leading-tight font-normal"><Link href={`/products/${product.slug}`} className="hover:underline">{product.name}</Link></th>
                {allPolymers.map((p) => (
                  <td key={p} className="py-2.5 text-center">
                    {product.polymers.includes(p)
                      ? <><span aria-hidden="true" className={cn("inline-block size-5 rounded-full align-middle ring-1 ring-ink/20 transition-[transform,opacity] duration-400 ease-soft", picked === p && "scale-140", !suits && "opacity-20")} style={{ backgroundColor: product.tone }} /><span className="sr-only">Yes</span></>
                      : <span className="sr-only">No</span>}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p role="status" className="bk-live-only mt-3 min-h-[1.6em] text-sm text-soft">{picked ? `${products.filter((p) => p.polymers.includes(picked)).length} of ${products.length} ranges are made for ${picked}.` : ""}</p>
      <p className="mt-1 text-xs text-faint"><Sample />A blank means ask us: carriers can often be changed.</p>
    </div>
  );
}
