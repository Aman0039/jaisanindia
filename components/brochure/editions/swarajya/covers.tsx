import { Logo } from "@/components/brand/logo";
import { Mark } from "@/components/brand/mark";
import { RenderImage } from "@/components/site/render-image";
import { folioOfSpread } from "@/content/brochure";
import { getCompany, telHref } from "@/content/companies";
import { swarajya } from "@/content/editions/swarajya";
import { Sheet, type PageProps } from "../../pages/parts";
import { Fan } from "./fan";
import { Page } from "./page";

const company = getCompany("swarajya");
/** On saffron the petals start where the paper ends: from amber down to a burnt orange. */
const deepTones = ["#f98410", "#f27405", "#ea6500", "#dd5500", "#cc4700"];

/** The name runs round the book: the front cover has its beginning, the back cover its end. */
export function Cover() {
  return (
    <Sheet className="sw-saffron overflow-hidden">
      <Fan open={0.02} turn={52} tones={deepTones} className="absolute top-[104%] left-[-4%] w-[230%] max-w-none -translate-1/2 max-[960px]:top-[88%]" />
      <Logo company="swarajya" mono className="relative m-12 text-2xl max-[960px]:text-xl" />
      <p aria-hidden="true" lang="mr" className="sw-word absolute top-[19%] left-[-6cqw] text-[97cqw] text-[var(--ed-letter)]">स्वराज्य</p>
      <p className="font-display-italic absolute right-12 bottom-10 text-3xl leading-none tracking-[-0.02em]">The book of masterbatch</p>
    </Sheet>
  );
}

export function Inside() {
  return (
    <Sheet className="bg-[#f3ede2]">
      <RenderImage src="/renders/saffron-pour.webp" alt="Saffron pellets spilling across warm white paper" tone="#f3ede2" sizes="(min-width: 960px) 80vw, 150vw" className="absolute inset-0 rounded-none" imgClassName="object-[58%_50%] max-[960px]:object-[44%_50%]" />
      <p className="font-display-italic absolute bottom-14 left-12 max-w-[11ch] text-4xl leading-[1.04] tracking-[-0.02em]">Colour, in the one form that behaves.</p>
    </Sheet>
  );
}

export function Contents({ folio }: PageProps) {
  const { spreads } = swarajya;
  return (
    <Page folio={folio}>
      {/* Strict containment: without it Chromium counts the hidden part of the fan as page width and prints every sheet smaller. */}
      <div className="absolute inset-0 contain-strict"><Fan open={0.09} turn={-17} className="absolute top-[108%] left-[106.5%] w-[186%] max-w-none -translate-1/2 max-[960px]:w-[112%]" /></div>
      <div className="bk-pad relative flex flex-1 flex-col">
        <h2 className="text-5xl">Contents</h2>
        <nav aria-label="Brochure contents" className="mt-auto pt-8">
          <ol>
            {spreads.slice(2, -1).map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="group flex min-h-6 items-baseline gap-6 py-[0.85cqw] max-[960px]:min-h-[2.75rem]">
                  <span className="data w-16 shrink-0 text-sm text-[var(--ed-deep)]">{folioOfSpread(i + 2, spreads)}</span>
                  <span className="font-display text-2xl leading-none tracking-[-0.02em] transition-transform duration-500 ease-soft group-hover:translate-x-2">{s.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </Page>
  );
}

export function Back() {
  return (
    <Sheet className="sw-saffron overflow-hidden">
      <p aria-hidden="true" lang="mr" className="sw-word absolute top-[12cqw] right-[-6cqw] text-[97cqw] text-[var(--ed-letter)]">स्वराज्य</p>
      <div className="relative mt-auto flex items-end justify-between gap-8 p-12 pb-14 min-[960px]:pr-22">
        <div>
          <h2 className="text-2xl">{company.name}</h2>
          <p className="mt-2 text-sm">Masterbatch and pigments, made in Bhiwandi</p>
          <p className="data mt-1 text-sm"><a href={telHref(company)} className="inline-block py-1 underline underline-offset-4">{company.phone}</a></p>
        </div>
        <Mark company="swarajya" mono className="size-28 shrink-0" />
      </div>
    </Sheet>
  );
}

/** Front of the PDF: the whole name across an A4 sheet, running off both sides. */
export function PrintFront() {
  return (
    <div className="sw-saffron relative col-span-2 h-full overflow-hidden bg-[var(--ed-cover)] text-[var(--ed-on-cover)]" style={{ containerType: "size" }}>
      <Fan open={0.02} turn={64} tones={deepTones} className="absolute top-[108%] left-[2%] w-[190%] max-w-none -translate-1/2" />
      <Logo company="swarajya" mono className="absolute top-[14mm] left-[14mm] text-[7mm]" />
      <p aria-hidden="true" lang="mr" className="sw-word absolute top-[24%] left-1/2 -translate-x-1/2 text-[39cqw] text-[var(--ed-letter)]">स्वराज्य</p>
      <p className="font-display-italic absolute right-[14mm] bottom-[13mm] text-[9mm] leading-none tracking-[-0.02em]">The book of masterbatch</p>
    </div>
  );
}

export const PrintBack = () => (
  <>
    <div className="bk-page"><Back /></div>
    <div className="bk-page">
      <Sheet className="sw-saffron overflow-hidden"><Fan open={1} turn={62} tones={deepTones} className="absolute top-[62%] left-0 w-[176%] max-w-none -translate-1/2" /></Sheet>
    </div>
  </>
);
