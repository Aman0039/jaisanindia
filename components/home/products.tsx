import Image from "next/image";
import Link from "next/link";
import { SampleNote } from "@/components/site/sample-note";
import { products } from "@/content/products";
import { RangeList } from "./range";

const masterbatches = products.filter((p) => p.kind === "masterbatch").map(({ slug, name, summary, image, imageAlt, tone, specs }) => ({ slug, name, summary, image, imageAlt, tone, specs }));
const pigments = products.filter((p) => p.kind === "pigment");

export function ProductRange() {
  return (
    <section aria-labelledby="range-title" className="overflow-hidden pb-[clamp(5rem,11vw,10rem)]">
      <div className="shell mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <h2 id="range-title" className="display-md max-w-[16ch]">Four masterbatches, matched to your resin.</h2>
        <Link href="/products" className="link-draw font-medium">See all products</Link>
      </div>
      <RangeList items={masterbatches} />
      <SampleNote className="shell mt-4 lg:text-right">Sample data</SampleNote>
      <div className="shell mt-16 grid gap-8 md:mt-24 lg:grid-cols-12">
        <p className="lede lg:col-span-4">Prefer to compound it yourself? We make the pigments too.</p>
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:col-span-8 xl:grid-cols-4">
          {pigments.map((p) => (
            <li key={p.slug}>
              <Link href={`/products/${p.slug}`} className="group flex items-center gap-4 xl:flex-col xl:items-start">
                <span className="relative block h-12 w-20 shrink-0 overflow-hidden rounded-full xl:h-20 xl:w-full" style={{ backgroundColor: p.tone }}>
                  <Image src={p.image} alt="" fill sizes="(min-width: 1280px) 16rem, 5rem" className="object-cover transition-transform duration-700 ease-soft group-hover:scale-110" />
                </span>
                <span className="font-medium">{p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
