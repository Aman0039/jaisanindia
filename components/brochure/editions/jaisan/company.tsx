import { Mark } from "@/components/brand/mark";
import { addressLines, companies, director, mapHref } from "@/content/companies";
import { Sheet, type PageProps } from "../../pages/parts";
import { CompanyPanels, PetalPicker } from "./group";
import { PetalLines } from "./petals";

export function Group({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink">
      <div className="bk-pad flex flex-1 flex-col gap-6">
        <h2 className="text-[7cqw] whitespace-nowrap max-[960px]:text-4xl max-[960px]:whitespace-normal">Three petals, three companies.</h2>
        <PetalPicker />
      </div>
    </Sheet>
  );
}

export const Panels = () => <Sheet className="jx-flame"><CompanyPanels /></Sheet>;

/** The plot number, as large as the page allows. */
export function Address({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink overflow-hidden">
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="max-w-[12ch] text-4xl">One address for all three.</h2>
        <p aria-hidden="true" className="jx-thin -ml-[2cqw] mt-auto text-[50cqw] leading-[0.8] tracking-[-0.06em] whitespace-nowrap text-(--jx-metal)">T53</p>
        <div className="mt-10 grid grid-cols-[1fr_auto] items-end gap-6 max-[960px]:grid-cols-1 max-[960px]:justify-items-start border-t border-line pt-5">
          <address className="text-lg leading-snug not-italic">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
          <a href={mapHref} target="_blank" rel="noopener" className="jx-link text-base">Open the map</a>
        </div>
      </div>
    </Sheet>
  );
}

/** Three marks, three lines, one name. */
export function DirectorPage({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink jx-carbon">
      <div className="bk-pad flex flex-1 flex-col">
        <ul className="grid grid-cols-3">
          {companies.map((c) => (
            <li key={c.id} className="flex flex-col items-center gap-4 text-center text-sm leading-tight"><Mark company={c.id} className="size-[15cqw]" /><span className="max-w-[13ch]">{c.name}</span></li>
          ))}
        </ul>
        <svg viewBox="0 0 300 90" aria-hidden="true" className="mt-4 w-full overflow-visible"><path d="M50 0V24C50 56 150 40 150 90M150 0V90M250 0V24C250 56 150 40 150 90" className="jx-line" /></svg>
        <div className="mt-6 text-center">
          <h2 className="text-5xl">{director.name}</h2>
          <p className="mt-3 text-lg">{director.role}</p>
        </div>
        <p className="mx-auto mt-auto max-w-[40ch] pt-8 text-center text-lg leading-snug text-soft">All three companies do the same work: masterbatch and pigment. Ring whichever number you have. The answer comes from the same address.</p>
      </div>
    </Sheet>
  );
}

const standards = [
  { title: "Matched in your polymer", body: "The same pigment looks different in PP and PET, so a match is made in the resin you run." },
  { title: "Measured, then judged", body: "The gap between your standard and a batch is written down as a number, ΔE. We agree the limit with you first." },
  { title: "Your signature first", body: "You approve a moulded plaque and try a trial lot before you commit to a batch." },
  { title: "The same recipe again", body: "Bags carry the grade and the batch number, so a repeat order starts where the last one ended." },
];

export function Standards({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink overflow-hidden">
      <div className="bk-pad flex flex-1 flex-col">
        <div className="relative flex-1">
          {/* Bleeds off the top and the right; its foot stands on the first line of the list. */}
          <svg viewBox="56 25 28 28.8" preserveAspectRatio="xMinYMax slice" aria-hidden="true" className="absolute -top-[7.2cqw] -right-[7.2cqw] bottom-0 left-[53%] h-[calc(100%+7.2cqw)] w-[calc(47%+7.2cqw)] max-[960px]:left-[58%] max-[960px]:w-[calc(42%+9vw)]"><PetalLines from={0.12} to={1.6} step={0.08} /></svg>
          <h2 className="relative max-w-[7ch] pb-10 text-5xl">What we hold to</h2>
        </div>
        <dl>
          {standards.map((s) => (
            <div key={s.title} className="grid grid-cols-[5fr_6fr] items-baseline gap-6 border-t border-line py-3.5 max-[960px]:grid-cols-1 max-[960px]:gap-1">
              <dt className="jx-thin text-2xl leading-[1.08]">{s.title}</dt>
              <dd className="text-sm leading-normal text-soft">{s.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Sheet>
  );
}
