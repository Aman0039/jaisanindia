import Link from "next/link";
import { encode } from "uqr";
import { Mark } from "@/components/brand/mark";
import { Button } from "@/components/ui/button";
import { addressLines, director, getCompany, mailHref, mapHref, telHref, whatsappHref } from "@/content/companies";
import { pageButton, type PageProps } from "../../pages/parts";
import { hueAt } from "./dots";
import { SavedDots } from "./live/saved-dots";
import { Plate } from "./plate";

const steps = [
  { title: "Send the colour", body: "A chip, a Pantone or RAL reference, or a finished part." },
  { title: "Tell us where it goes", body: "The polymer, the process and the wall or film thickness. Say if the part touches food or lives outdoors." },
  { title: "Approve the plaque", body: "We match the colour in the polymer you run and mould a plaque for you to sign off." },
  { title: "Try it on your line", body: "Run a trial lot at the recommended dosage before you commit to a batch." },
];

/** A speck that grows into a full swatch, one step at a time. */
export function Order({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-6xl leading-[0.9]">From a chip to a batch.</h2>
        <ol className="mt-auto pt-6">
          {steps.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[17cqw_1fr] items-center gap-8 py-[0.9cqw] max-[960px]:grid-cols-[22vw_1fr] max-[960px]:gap-5 max-[960px]:py-2">
              <span aria-hidden="true" className="mx-auto aspect-square rounded-full" style={{ width: `${[16, 38, 66, 100][i]}%`, backgroundColor: hueAt(i / 3) }} />
              <div><h3 className="text-xl tracking-[-0.02em]">{step.title}</h3><p className="mt-1 text-sm leading-snug text-soft">{step.body}</p></div>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button asChild className={pageButton}><Link href="/request-sample?company=parashar">Request a sample</Link></Button>
          <SavedDots />
        </div>
      </div>
    </Plate>
  );
}

const company = getCompany("parashar");
const qr = encode(whatsappHref(company), { ecc: "M", border: 0 });
const modules = qr.data.map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : "")).join("")).join("");

export function Contact({ folio }: PageProps) {
  return (
    <Plate folio={folio} tab="#fff" className="pr-crimson">
      <div className="bk-pad flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-8">
          <h2 className="max-w-[11ch] text-4xl">{company.name}</h2>
          <Mark company="parashar" mono className="size-28 shrink-0" />
        </div>
        <p className="mt-4 text-lg leading-snug">{director.name}<br />{director.role}</p>
        <a href={telHref(company)} className="data mt-auto self-start pt-8 text-[8.6cqw] leading-none font-medium tracking-[-0.055em] whitespace-nowrap max-[960px]:text-[9.6vw]">{company.phone}</a>
        <a href={mailHref(company)} className="link-draw mt-4 self-start py-1 text-xl tracking-[-0.02em] max-[960px]:text-lg">{company.email}</a>
        <div className="mt-8 grid grid-cols-[auto_1fr] items-end gap-8 border-t border-line pt-8 max-[960px]:grid-cols-1 max-[960px]:items-start">
          <a href={whatsappHref(company)} aria-label={`Open a WhatsApp chat with ${company.name}`} className="block size-[31cqw] bg-white p-[2.4cqw] max-[960px]:size-44 max-[960px]:p-3">
            <svg viewBox={`0 0 ${qr.size} ${qr.size}`} aria-hidden="true" shapeRendering="crispEdges" className="size-full"><path d={modules} fill="#141210" /></svg>
          </a>
          <div className="text-sm leading-relaxed">
            <p>Scan to open a WhatsApp chat with us, or <a href={whatsappHref(company)} className="py-1 font-medium underline underline-offset-4">tap here</a>.</p>
            <address className="mt-4 not-italic">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
            <a href={mapHref} className="mt-1 inline-block py-1 font-medium underline underline-offset-4">Open the map</a>
          </div>
        </div>
      </div>
    </Plate>
  );
}
