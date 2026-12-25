import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { brochureCopy } from "@/content/brochure";
import { industries } from "@/content/industries";
import { processSteps } from "@/content/process";
import { cn } from "@/lib/utils";
import { Sheet, SpreadImage, type PageProps } from "../../pages/parts";

const strands = { src: "/renders/process-strands.webp", alt: "Strands of coloured plastic running off the extruder", tone: "#3a1a10" };

/** A single flame line runs through all six steps, across the gutter. */
function Steps({ from }: { from: 0 | 3 }) {
  return (
    <ol start={from + 1} className="relative grid grid-cols-3 gap-x-6 border-t-2 border-(--jx-flame) px-12 max-[960px]:mx-12 max-[960px]:grid-cols-1 max-[960px]:border-t-0 max-[960px]:border-l-2 max-[960px]:pr-0 max-[960px]:pl-8">
      {processSteps.slice(from, from + 3).map((s) => (
        <li key={s.id} className="relative pt-6 max-[960px]:pt-0 max-[960px]:pb-6">
          <span aria-hidden="true" className="absolute -top-[calc(var(--spacing)*1.5+1px)] left-0 size-3 rounded-full bg-(--jx-flame) max-[960px]:top-2 max-[960px]:-left-[calc(var(--spacing)*9.5+1px)]" />
          <h3 className="jx-thin text-3xl">{s.title}</h3>
          <p className="mt-3 text-sm leading-normal text-soft">{s.summary}</p>
        </li>
      ))}
    </ol>
  );
}

export function LineLeft({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink">
      <SpreadImage {...strands} side="left" className="min-h-0 flex-1 max-[960px]:h-[38svh] max-[960px]:flex-none" />
      <div className="flex h-[23%] shrink-0 items-center px-12 max-[960px]:h-auto max-[960px]:py-8"><h2 className="text-5xl">Six steps from sack to pellet.</h2></div>
      <div className="h-[28.5%] shrink-0 max-[960px]:h-auto max-[960px]:pb-16"><Steps from={0} /></div>
    </Sheet>
  );
}

export function LineRight({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink">
      <SpreadImage {...strands} side="right" className="min-h-0 flex-1 max-[960px]:h-[38svh] max-[960px]:flex-none" />
      <div className="flex h-[23%] shrink-0 items-center px-12 max-[960px]:h-auto max-[960px]:py-8"><p className="max-w-[34ch] text-lg leading-snug text-soft">Pigment arrives as clumps. It leaves as separate particles, each one wrapped in resin. Everything in between is heat, shear and measurement.</p></div>
      <div className="h-[28.5%] shrink-0 max-[960px]:h-auto max-[960px]:pb-16"><Steps from={3} /></div>
    </Sheet>
  );
}

/** Where to look in each picture when only a narrow slit of it shows. */
const focus: Record<string, string> = { packaging: "object-[56%_50%]", automotive: "object-[46%_50%]", agriculture: "object-[24%_50%]", pipes: "object-[60%_50%]", textiles: "object-[14%_50%]", appliances: "object-[66%_50%]" };

/** Six tall windows, like a colonnade. */
export function Colonnade({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink jx-carbon">
      <div className="flex flex-1 flex-col pb-14">
        <ul className="grid flex-1 grid-cols-6 gap-[1.2cqw] max-[960px]:grid-cols-3 max-[960px]:gap-y-6">
          {industries.map((i) => (
            <li key={i.slug} className="flex">
              <Link href={`/industries/${i.slug}`} className="group flex flex-1 flex-col">
                <RenderImage src={i.image} alt="" tone={i.tone} sizes="(min-width: 960px) 60vw, 110vw" className="min-h-[30svh] flex-1 rounded-none" imgClassName={cn("transition-transform duration-1000 ease-soft group-hover:scale-105", focus[i.slug])} />
                <span className="flex h-[5em] max-[960px]:h-[3.6em] items-start px-2 pt-3 text-sm leading-[1.25] group-hover:underline">{i.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <h2 className="mt-4 px-12 text-4xl">{brochureCopy.industries.title}</h2>
      </div>
    </Sheet>
  );
}
