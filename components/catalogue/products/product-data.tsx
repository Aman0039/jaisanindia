import Link from "next/link";
import { SampleNote } from "@/components/site/sample-note";
import type { Product } from "@/content/products";
import { joinList, lowerFirst, toSlug } from "../text";

export function SpecSection({ product }: { product: Product }) {
  return (
    <section aria-labelledby="specs" className="section shell grid gap-12 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <h2 id="specs" className="sr-only">Description and key figures</h2>
        <p className="font-display text-[clamp(1.5rem,2.3vw,2.125rem)] leading-[1.3] tracking-[-0.015em]">{product.description}</p>
      </div>
      <div className="lg:col-span-6 lg:col-start-7">
        <table className="w-full border-collapse">
          <caption className="sr-only">Key figures for {product.name}</caption>
          <tbody>
            {product.specs.map((spec) => (
              <tr key={spec.label} className="border-b border-line first:border-t">
                <th scope="row" className="py-4 pr-6 text-left align-baseline font-normal text-soft">{spec.label}</th>
                <td className="display-sm data py-4 text-right align-baseline">{spec.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <SampleNote className="mt-5">Sample data. The approved data sheet replaces it before launch.</SampleNote>
      </div>
    </section>
  );
}

/** Rows fold into stacked entries on small screens; explicit roles keep the table readable to assistive tech. */
export function GradeSection({ product }: { product: Product }) {
  const cell = "block md:table-cell md:py-7 md:pr-8 md:align-baseline";
  return (
    <section aria-labelledby="grades" className="section shell">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 id="grades" className="display-md">Grades</h2>
        <SampleNote>Sample data, to be verified before launch</SampleNote>
      </div>
      <table role="table" aria-labelledby="grades" className="mt-8 block w-full border-collapse md:mt-12 md:table">
        <thead role="rowgroup" className="max-md:sr-only">
          <tr role="row" className="text-left text-sm text-faint">
            {["Grade", "Code", "Use", "Dosage"].map((h) => <th key={h} role="columnheader" scope="col" className="pb-3 font-normal last:text-right">{h}</th>)}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group">
          {product.grades.map((grade) => (
            <tr key={grade.code} role="row" className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-line py-5 last:border-b md:table-row md:p-0">
              <th role="rowheader" scope="row" className={`${cell} display-sm text-left`}>{grade.name}</th>
              <td role="cell" className={`${cell} data self-baseline text-soft max-md:text-right`}>{grade.code}</td>
              <td role="cell" className={`${cell} text-soft`}>{grade.use}</td>
              <td role="cell" className="display-sm data block self-baseline text-right md:table-cell md:py-7 md:align-baseline">{grade.dosage}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-16 grid gap-10 md:mt-24 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-4">
          <dt className="text-faint">Runs in</dt>
          <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {product.polymers.map((polymer) => <Link key={polymer} href={`/products?polymer=${toSlug(polymer)}`} aria-label={`${polymer}: see all products that run in it`} className="display-sm py-1 underline decoration-line decoration-1 underline-offset-6 hover:decoration-current">{polymer}</Link>)}
          </dd>
        </div>
        <div className="md:col-span-4"><dt className="text-faint">Used for</dt><dd className="display-sm mt-3">{joinList(product.processes.map((p, i) => (i ? lowerFirst(p) : p)))}</dd></div>
        <div className="md:col-span-4"><dt className="text-faint">Ends up in</dt><dd className="display-sm mt-3">{joinList(product.applications.map((a, i) => (i ? lowerFirst(a) : a)))}</dd></div>
      </dl>
    </section>
  );
}
