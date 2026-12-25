import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RenderImage } from "@/components/site/render-image";
import { getProduct, pigments } from "@/content/products";
import { brochureCopy } from "@/content/brochure";
import { Sample } from "@/components/site/sample-note";
import { GradeTable, PAGE_IMAGE_SIZES, pageButton, Sheet, SpreadImage, type PageProps } from "./parts";

const black = getProduct("black-masterbatch")!;
const white = getProduct("white-masterbatch")!;

const SampleData = () => <p className="text-xs text-faint"><Sample />Ask for the data sheet of your grade.</p>;
const ProductButton = ({ slug, children }: { slug: string; children: React.ReactNode }) => (
  <Button asChild variant="outline" className={pageButton}><Link href={`/products/${slug}`}>{children}</Link></Button>
);

export function BlackImage() {
  return (
    <Sheet className="on-ink">
      <RenderImage src={black.image} alt={black.imageAlt} tone={black.tone} sizes={PAGE_IMAGE_SIZES} className="absolute inset-0 rounded-none" />
    </Sheet>
  );
}

export function BlackText({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink">
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-5xl tracking-[-0.04em]">{black.headline}</h2>
        <p className="mt-4 max-w-[46ch] text-soft">{black.description}</p>
        <dl className="mt-auto grid grid-cols-2 gap-x-8 gap-y-3 pt-6">
          {black.specs.slice(0, 4).map((s) => <div key={s.label} className="flex flex-col-reverse"><dt className="text-xs text-faint">{s.label}</dt><dd className="data text-lg leading-snug">{s.value}</dd></div>)}
        </dl>
        <GradeTable grades={black.grades} caption="Black masterbatch grades" className="mt-5" />
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3"><ProductButton slug={black.slug}>See black masterbatch</ProductButton><SampleData /></div>
      </div>
    </Sheet>
  );
}

export function WhiteHeadline({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="bg-card">
      <SpreadImage src={white.image} alt={white.imageAlt} tone={white.tone} side="left" className="h-[41%] shrink-0 max-[960px]:h-[42svh]" />
      <div className="flex flex-1 flex-col px-12 pt-10 pb-16">
        <h2 className="max-w-[9ch] text-6xl leading-[0.9] tracking-[-0.045em]">{white.headline}</h2>
        <p className="mt-auto max-w-[44ch] pt-8 text-soft">{white.description}</p>
      </div>
    </Sheet>
  );
}

export function WhiteDetail({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="bg-card">
      <SpreadImage src={white.image} alt={white.imageAlt} tone={white.tone} side="right" className="h-[41%] shrink-0 max-[960px]:h-[30svh]" />
      <div className="flex flex-1 flex-col px-12 pt-10 pb-16">
        <ul className="grid grid-cols-3 gap-6 max-[960px]:mb-8 max-[960px]:grid-cols-1">
          {white.benefits.map((b) => <li key={b.title}><h3 className="text-base">{b.title}</h3><p className="mt-1.5 text-xs leading-normal text-soft">{b.body}</p></li>)}
        </ul>
        <GradeTable grades={white.grades} caption="White masterbatch grades" className="mt-auto pt-6" />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"><ProductButton slug={white.slug}>See white masterbatch</ProductButton><SampleData /></div>
      </div>
    </Sheet>
  );
}

const [organic, ...others] = pigments;

export function PigmentLead({ folio }: PageProps) {
  return (
    <Sheet folio={folio}>
      <RenderImage src={organic.image} alt={organic.imageAlt} tone={organic.tone} sizes={PAGE_IMAGE_SIZES} className="h-[50%] shrink-0 rounded-none max-[960px]:h-[42svh]" />
      <div className="flex flex-1 flex-col px-12 pt-10 pb-16">
        <h2 className="text-4xl leading-[1.02]">{brochureCopy.pigments.title}</h2>
        <PigmentEntry slug={organic.slug} name={organic.name} headline={organic.headline} specs={organic.specs} className="mt-auto pt-8" />
      </div>
    </Sheet>
  );
}

export function PigmentRange({ folio }: PageProps) {
  return (
    <Sheet folio={folio}>
      <ul className="flex flex-1 flex-col">
        {others.map((p) => (
          <li key={p.slug} className="grid min-h-48 flex-1 grid-cols-[2fr_3fr]">
            <RenderImage src={p.image} alt={p.imageAlt} tone={p.tone} sizes="(min-width: 960px) 22vw, 42vw" className="rounded-none" />
            <PigmentEntry slug={p.slug} name={p.name} headline={p.headline} specs={p.specs} className="self-center px-9 py-5 pr-12" />
          </li>
        ))}
      </ul>
      <div className="py-5 pr-20 pl-12 text-pretty"><SampleData /></div>
    </Sheet>
  );
}

function PigmentEntry({ slug, name, headline, specs, className }: { slug: string; name: string; headline: string; specs: { label: string; value: string }[]; className?: string }) {
  const heat = specs.find((s) => s.label === "Heat stability")!.value.replace("Up to", "to").replace(/^(?=\d)/, "at ").replaceAll(" °C", "\u00a0°C");
  return (
    <div className={className}>
      <h3 className="text-xl"><Link href={`/products/${slug}`} className="link-draw">{name}</Link></h3>
      <p className="mt-2 leading-snug">{headline}</p>
      <p className="mt-2 text-sm leading-normal text-soft">{specs[0].value}. Heat stable {heat}.</p>
    </div>
  );
}
