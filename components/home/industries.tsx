import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { Reveal } from "@/components/site/reveal";
import { industries } from "@/content/industries";
import { cn } from "@/lib/utils";

/** Column span, picture shape and vertical offset for each tile, in the order of the content file. `sizes` is the drawn width of a 4:3 picture, which is wider than a tall tile. */
const tiles = [
  { cell: "lg:col-span-7", shape: "aspect-[4/3] lg:aspect-[7/5]", sizes: "58vw" },
  { cell: "lg:col-span-4 lg:col-start-9 lg:mt-40", shape: "aspect-[4/3] lg:aspect-[4/5]", sizes: "54vw" },
  { cell: "lg:col-span-4 lg:-mt-8", shape: "aspect-[4/3] lg:aspect-square", sizes: "43vw" },
  { cell: "lg:col-span-7 lg:col-start-6 lg:mt-24", shape: "aspect-[4/3] lg:aspect-[16/9]", sizes: "58vw" },
  { cell: "lg:col-span-5 lg:col-start-2", shape: "aspect-[4/3] lg:aspect-[5/6]", sizes: "62vw" },
  { cell: "lg:col-span-5 lg:col-start-8 lg:mt-52", shape: "aspect-[4/3] lg:aspect-square", sizes: "54vw" },
];

export function IndustryTiles() {
  return (
    <section aria-labelledby="industries-title" className="section">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="industries-title" className="display-lg max-w-[12ch]">Where our colour ends up.</h2>
          <Link href="/industries" className="link-draw font-medium">See all industries</Link>
        </div>
        <ul className="mt-12 grid gap-x-8 gap-y-12 md:mt-20 md:grid-cols-2 lg:grid-cols-12 lg:items-start lg:gap-y-20">
          {industries.map((item, i) => {
            const tile = tiles[i % tiles.length];
            return (
              <li key={item.slug} className={tile.cell}>
                <Reveal>
                  <Link href={`/industries/${item.slug}`} className="group block">
                    <RenderImage src={item.image} alt={item.imageAlt} tone={item.tone} sizes={`(min-width: 1024px) ${tile.sizes}, (min-width: 768px) 50vw, 100vw`} className={tile.shape} imgClassName="transition-transform duration-1000 ease-soft group-hover:scale-[1.04]" />
                    <h3 className="display-sm mt-5"><span className={cn("bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-500 ease-soft group-hover:bg-[length:100%_1px]")}>{item.name}</span></h3>
                    <p className="mt-1.5 max-w-[44ch] text-soft">{item.summary}</p>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
