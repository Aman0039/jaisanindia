import { Logo } from "@/components/brand/logo";
import { RenderImage } from "@/components/site/render-image";
import { folioOfSpread } from "@/content/brochure";
import { addressLines, leadCompany, mapHref, telHref } from "@/content/companies";
import { jaisan } from "@/content/editions/jaisan";
import { site } from "@/content/site";
import { Sheet, type PageProps } from "../../pages/parts";
import { PetalField, PetalLines } from "./petals";

const { spreads } = jaisan;

export function Cover() {
  return (
    <Sheet className="on-ink overflow-hidden">
      <PetalField viewBox="54.6 28 26 40" />
      <div className="relative mt-auto flex items-end justify-between gap-6 px-12 pb-12">
        <Logo company="jaisan" className="text-2xl" />
        <p className="max-w-[14ch] text-right text-sm leading-snug text-soft">Masterbatch and pigment</p>
      </div>
    </Sheet>
  );
}

/** The coloured endpaper inside the cover: flame, engraved with the petals. */
export function Endpaper() {
  return (
    <Sheet className="jx-flame overflow-hidden">
      <svg viewBox="55 14 40 40.6" preserveAspectRatio="xMinYMax slice" aria-hidden="true" className="min-h-0 w-full flex-1"><PetalLines from={0.12} to={2.6} step={0.08} className="stroke-(--jx-black) opacity-55" /></svg>
      <p className="jx-thin max-w-[10ch] border-t border-line pt-10 pb-14 mx-12 text-6xl leading-[0.92]">{site.motto}</p>
    </Sheet>
  );
}

export function Contents({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink">
      <nav aria-label="Brochure contents" className="bk-pad flex flex-1 flex-col">
        <h2 className="text-5xl">Contents</h2>
        <ol className="mt-auto pt-8">
          {spreads.slice(2, -1).map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="group grid grid-cols-[1fr_3fr] items-baseline border-t border-line py-[0.95cqw] max-[960px]:py-2">
                <span className="data text-base text-(--jx-metal)">{folioOfSpread(i + 2, spreads)}</span>
                <span className="jx-thin text-2xl leading-[1.15] transition-transform duration-500 ease-soft group-hover:translate-x-3">{s.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </Sheet>
  );
}

/** The drawn petals of the front cover, now in real pellets. */
export function BackCover() {
  return (
    <Sheet className="on-ink overflow-hidden">
      <RenderImage src="/renders/group-petals.webp" alt="Three petals laid out in amber, orange and red pellets, meeting at one point" tone="#141210" sizes="(min-width: 960px) 60vw, 180vw" className="min-h-0 flex-1 rounded-none" imgClassName="object-[62%_50%]" />
      <div className="grid grid-cols-[1fr_auto] items-end gap-8 border-t border-line p-12 min-[960px]:pr-16 max-[960px]:grid-cols-1">
        <Logo company="jaisan" className="text-2xl" />
        <div className="text-sm leading-normal">
          <address className="not-italic"><a href={mapHref} target="_blank" rel="noopener" className="hover:underline">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</a></address>
          <a href={telHref(leadCompany)} className="jx-link data mt-2">{leadCompany.phone}</a>
        </div>
      </div>
    </Sheet>
  );
}

/** Full A4 landscape: the petals run across the whole sheet. */
export function PrintFront() {
  return (
    <div className="bk-page col-span-2">
      <Sheet className="on-ink overflow-hidden">
        <PetalField viewBox="52.4 26 52 36.8" align="xMinYMid" />
        <div className="relative mt-auto flex items-end justify-between px-[4.5cqw] pb-[4.5cqw]">
          <Logo company="jaisan" className="text-[2.1cqw]" />
          <p className="bg-(--jx-black) px-[1cqw] py-[0.4cqw] text-[1.3cqw]">Masterbatch and pigment</p>
        </div>
      </Sheet>
    </div>
  );
}
