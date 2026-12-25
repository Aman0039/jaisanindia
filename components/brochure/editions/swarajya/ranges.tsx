import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { Button } from "@/components/ui/button";
import { getProduct, type Grade } from "@/content/products";
import { Sample } from "@/components/site/sample-note";
import { PAGE_IMAGE_SIZES, pageButton, type PageProps } from "../../pages/parts";
import { fanAngle, petal } from "./fan";
import { FanDeck } from "./fan-deck";
import { Facts, Note, Page, spec } from "./page";

const colour = getProduct("colour-masterbatch")!, black = getProduct("black-masterbatch")!, white = getProduct("white-masterbatch")!, additive = getProduct("additive-masterbatch")!;

const Grades = ({ grades, className }: { grades: Grade[]; className?: string }) => (
  <ul className={className}>
    {grades.map((g) => (
      <li key={g.code} className="flex items-baseline justify-between gap-6 border-t border-line py-2 text-sm">
        <span><span className="font-medium">{g.name}</span> <span className="text-soft">{g.use}</span></span><span className="data shrink-0">{g.dosage}</span>
      </li>
    ))}
  </ul>
);

const More = ({ slug, children }: { slug: string; children: string }) => <Button asChild variant="outline" className={pageButton}><Link href={`/products/${slug}`}>{children}</Link></Button>;

export function ColourLead({ folio }: PageProps) {
  return (
    <Page folio={folio}>
      <div className="px-12 pt-12">
        <h2 className="text-6xl leading-[0.9] tracking-[-0.05em]">Any colour you can hold up to the light.</h2>
        <div className="mt-8 grid grid-cols-[5fr_4fr] gap-10 max-[960px]:grid-cols-1 max-[960px]:gap-6">
          <p className="text-soft">{colour.description}</p>
          <Facts items={[spec(colour.specs, "Pigment loading"), spec(colour.specs, "Typical dosage")]} className="grid-cols-2" />
        </div>
      </div>
      <RenderImage src={colour.image} alt={colour.imageAlt} tone={colour.tone} sizes={PAGE_IMAGE_SIZES} className="mt-10 min-h-[44svh] flex-1 rounded-none min-[960px]:min-h-0" imgClassName="object-[50%_60%]" />
      <Note className="py-5 pr-12 pl-24"><Sample />Every colour grade is on the last pages of this book.</Note>
    </Page>
  );
}

export const ColourFan = ({ folio }: PageProps) => <Page folio={folio} className="[--background:#fff]"><FanDeck /></Page>;

export function Black({ folio }: PageProps) {
  return (
    <Page folio={folio} className="on-ink">
      <RenderImage src={black.image} alt={black.imageAlt} tone={black.tone} sizes={PAGE_IMAGE_SIZES} className="h-[41%] shrink-0 rounded-none max-[960px]:h-[42svh]" />
      <h2 className="relative -mt-[13cqw] px-12 text-[27cqw] leading-[0.8] tracking-[-0.07em]">Black</h2>
      <div className="flex flex-1 flex-col px-12 pt-7 pb-16">
        <p className="font-display-italic text-2xl leading-tight">Black that stays black outdoors.</p>
        <p className="mt-3 text-sm text-soft">{black.description}</p>
        <Grades grades={black.grades} className="mt-auto pt-6" />
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3"><More slug={black.slug}>See black masterbatch</More><Note><Sample /></Note></div>
      </div>
    </Page>
  );
}

/** One word behind five strips of film, each with more white in it than the last. */
const films = [{ share: "No film", hide: 0 }, { share: "2%", hide: 0.42 }, { share: "4%", hide: 0.7 }, { share: "6%", hide: 0.88 }, { share: "8%", hide: 0.965 }];

export function White({ folio }: PageProps) {
  return (
    <Page folio={folio} className="[--background:#fff]">
      <div className="relative h-[37%] shrink-0 max-[960px]:h-[42svh]" role="img" aria-label="The word Opaque in black behind strips of white film. With more masterbatch in the film, less of the word shows.">
        <p aria-hidden="true" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[54%] font-display text-[29.4cqw] leading-none tracking-[-0.05em] whitespace-nowrap text-ink">Opaque</p>
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-5">
          {films.map((f, i) => <div key={f.share} className={i ? "border-l border-ink/15" : undefined} style={{ backgroundColor: `rgb(255 255 255 / ${f.hide})` }} />)}
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-4 grid grid-cols-5">{films.map((f) => <span key={f.share} className="data px-3 text-xs">{f.share}</span>)}</div>
      </div>
      <div className="flex flex-1 flex-col border-t border-ink/15 px-12 pt-7 pb-16">
        <h2 className="text-5xl tracking-[-0.04em]">White is what you cannot see through.</h2>
        <p className="mt-4 text-sm text-soft">{white.description}</p>
        <Grades grades={white.grades} className="mt-auto pt-6" />
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 pr-20"><More slug={white.slug}>See white masterbatch</More><Note><Sample />The film above is an illustration.</Note></div>
      </div>
    </Page>
  );
}

/** The picture is cut out by the fan. A data address, because the turning leaf copies pages without their ids. */
const petalMask = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" preserveAspectRatio="xMinYMax slice"><g transform="translate(-34 668) scale(6.7)">${[0, 1, 2, 3, 4].map((i) => `<path d="${petal}" transform="rotate(${fanAngle(i, 0.85, 52)})"/>`).join("")}</g></svg>`)}")`;

export function AdditivePicture({ folio }: PageProps) {
  return (
    <Page folio={folio} className="bg-paper-deep [&>.bk-folio]:text-ink">
      <div className="absolute inset-0" style={{ mask: `${petalMask} 0 0 / 100% 100% no-repeat` }}>
        <RenderImage src={additive.image} alt={additive.imageAlt} tone={additive.tone} sizes="(min-width: 960px) 70vw, 140vw" className="absolute inset-0 rounded-none" />
      </div>
    </Page>
  );
}

const worries = [
  { ask: "Does it turn brittle in the sun?", code: "SA-100" },
  { ask: "Does film stick to itself?", code: "SA-200" },
  { ask: "Does it gather dust and static?", code: "SA-300" },
  { ask: "Must it resist flame?", code: "SA-400" },
];

export function AdditiveAnswers({ folio }: PageProps) {
  return (
    <Page folio={folio} mono className="sw-saffron">
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-4xl">The pellet that adds no colour.</h2>
        <p className="mt-4 max-w-[46ch]">{additive.description}</p>
        <dl className="mt-auto pt-6">
          {worries.map(({ ask, code }) => {
            const grade = additive.grades.find((g) => g.code === code)!;
            return (
              <div key={code} className="border-t border-line py-2.5">
                <dt className="font-display-italic text-3xl leading-[1.05] tracking-[-0.02em]">{ask}</dt>
                <dd className="data mt-2 flex justify-between gap-6 text-sm"><span>{grade.name}, {code}</span><span>{grade.dosage}</span></dd>
              </div>
            );
          })}
        </dl>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3 pr-28"><More slug={additive.slug}>See additive masterbatch</More><Note><Sample />Dosage depends on gauge and climate.</Note></div>
      </div>
    </Page>
  );
}
