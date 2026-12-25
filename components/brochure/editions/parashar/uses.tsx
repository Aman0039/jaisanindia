import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { industries } from "@/content/industries";
import type { PageProps } from "../../pages/parts";
import { Plate } from "./plate";

/** Six pictures packed like grains, each touching the next. */
export function Uses({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="flex flex-1 flex-col px-12 pt-12 pb-16">
        <h2 className="text-4xl">Where the colour goes</h2>
        <ul className="mt-auto pr-chain flex flex-col pt-4 pb-[calc(var(--d)*0.15)] max-[960px]:gap-3">
          {industries.map((industry, i) => (
            <li key={industry.slug} className="h-[calc(var(--d)*0.7)] max-[960px]:h-auto">
              <Link href={`/industries/${industry.slug}`} className="group grid h-full grid-cols-[calc(var(--d)*1.76)_1fr] items-center gap-6 max-[960px]:grid-cols-[34vw_1fr] max-[960px]:gap-4">
                <RenderImage src={industry.image} alt={industry.imageAlt} tone={industry.tone} sizes="(min-width: 960px) 12vw, 30vw" className={`aspect-square w-(--d) rounded-full max-[960px]:w-[25vw] ${i % 2 ? "translate-x-[72%] max-[960px]:translate-x-[9vw]" : ""}`} imgClassName="transition-transform duration-1000 ease-soft group-hover:scale-108" />
                <div>
                  <h3 className="text-lg leading-tight group-hover:underline">{industry.name}</h3>
                  <p className="mt-1 text-sm leading-snug text-soft">{industry.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Plate>
  );
}
