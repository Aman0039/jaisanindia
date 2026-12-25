import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { brochureCopy } from "@/content/brochure";
import { industries, type Industry } from "@/content/industries";
import { cn } from "@/lib/utils";
import { Sheet, type PageProps } from "./parts";

const [packaging, automotive, agriculture, pipes, textiles, appliances] = industries;

export function IndustriesLeft({ folio }: PageProps) {
  return (
    <Sheet folio={folio}>
      <div className="bk-pad flex flex-1 flex-col gap-6">
        <h2 className="text-4xl">{brochureCopy.industries.title}</h2>
        <Plate industry={packaging} large />
        <div className="grid grid-cols-2 gap-8"><Plate industry={automotive} /><Plate industry={agriculture} /></div>
      </div>
    </Sheet>
  );
}

export function IndustriesRight({ folio }: PageProps) {
  return (
    <Sheet folio={folio}>
      <div className="bk-pad flex flex-1 flex-col gap-8">
        <div className="grid grid-cols-2 gap-8"><Plate industry={pipes} /><Plate industry={textiles} /></div>
        <Plate industry={appliances} large />
      </div>
    </Sheet>
  );
}

function Plate({ industry, large = false }: { industry: Industry; large?: boolean }) {
  return (
    <Link href={`/industries/${industry.slug}`} className={cn("group block", large && "flex min-h-56 flex-1 flex-col")}>
      <RenderImage src={industry.image} alt={industry.imageAlt} tone={industry.tone} sizes={large ? "(min-width: 960px) 45vw, 90vw" : "(min-width: 960px) 22vw, 45vw"} className={large ? "flex-1" : "aspect-[3/2]"} imgClassName="object-[50%_28%] transition-transform duration-1000 ease-soft group-hover:scale-105" />
      <h3 className={cn("mt-2.5", large ? "text-xl" : "text-lg leading-tight")}>{industry.name}</h3>
      <p className="mt-1 text-sm leading-normal text-soft">{large ? industry.summary : industry.headline}</p>
    </Link>
  );
}
