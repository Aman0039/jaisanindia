import { encode } from "uqr";
import { addressLines, director, getCompany, mailHref, mapHref, telHref, whatsappHref } from "@/content/companies";
import type { PageProps } from "../../pages/parts";
import { Fan } from "./fan";
import { Page } from "./page";

const company = getCompany("swarajya");

const steps = [
  { numeral: "१", title: "Send us the colour", body: "A chip, a Pantone or RAL reference, or a part you already make." },
  { numeral: "२", title: "Approve a plaque", body: "We match it in your polymer and mould a plaque for you to hold up to the light." },
  { numeral: "३", title: "Run a trial", body: "Try a small lot on your own machine, at the dosage we suggest." },
  { numeral: "४", title: "Order the batch", body: "The plaque you approved is the standard. Quote the grade when you order again." },
];

export function OrderPage({ folio }: PageProps) {
  return (
    <Page folio={folio} className="bg-paper-deep">
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="max-w-[16ch] text-5xl tracking-[-0.04em]">Four steps from your colour to our batch.</h2>
        <ol className="mt-auto space-y-4 pt-6">
          {steps.map((s) => (
            <li key={s.title} className="grid grid-cols-[13cqw_1fr] items-start gap-5">
              <span aria-hidden="true" lang="mr" className="font-deva text-[12cqw] leading-[0.95] text-[var(--ed-deep)]">{s.numeral}</span>
              <div className="pt-1.5"><h3 className="font-display text-2xl leading-none font-normal tracking-[-0.02em]">{s.title}</h3><p className="mt-2 text-sm leading-normal text-soft">{s.body}</p></div>
            </li>
          ))}
        </ol>
        <div className="mt-auto border-t border-line pt-5">
          <h3 className="text-base">With your first message, tell us</h3>
          <p className="mt-1 text-sm leading-normal text-soft">the polymer and how you process it, the wall or film thickness, whether the part touches food or lives outdoors, and the weight of a usual batch.</p>
        </div>
      </div>
    </Page>
  );
}

/** Dark modules as one path. The white edge a scanner needs is part of the tile. */
function WhatsAppCode({ className }: { className?: string }) {
  const { data, size } = encode(whatsappHref(company, `Hello ${company.name}`), { ecc: "M", border: 0 });
  const cells = data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1Z`] : []))).join("");
  return <svg viewBox={`-3 -3 ${size + 6} ${size + 6}`} role="img" aria-label="QR code that opens a WhatsApp chat with Swarajya Industries" shapeRendering="crispEdges" className={className}><rect x="-3" y="-3" width={size + 6} height={size + 6} fill="#fff" /><path d={cells} fill="#141210" /></svg>;
}

const link = "inline-flex min-h-[24px] items-center underline decoration-1 underline-offset-4 hover:decoration-2 max-[960px]:min-h-[2.75rem]";

export function ContactPage({ folio }: PageProps) {
  return (
    <Page folio={folio} mono className="sw-saffron">
      <Fan open={1} turn={52} tones={["#ffae42", "#ffa630", "#f98f14", "#f58206", "#ee7600"]} className="absolute top-[23%] left-0 w-[146%] max-w-none -translate-1/2" />
      <div className="bk-pad relative flex flex-1 flex-col pb-22">
        <h2 className="max-w-[8ch] text-6xl leading-[0.9] tracking-[-0.05em]">{company.name}</h2>
        <p className="mt-6 text-lg leading-snug">{director.name}<br />{director.role}</p>
        <div className="mt-auto pt-10">
          <p className="data font-display text-5xl leading-none tracking-[-0.04em] whitespace-nowrap max-[960px]:text-[min(10.6vw,4rem)]"><a href={telHref(company)} className="hover:underline hover:decoration-1 hover:underline-offset-8">{company.phone}</a></p>
          <div className="mt-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-8 gap-y-4 max-[960px]:gap-x-5">
            <p className="leading-snug max-[960px]:col-span-2"><a href={whatsappHref(company)} target="_blank" rel="noreferrer" className={link}>Write on WhatsApp</a><br /><a href={mailHref(company)} className={link}>{company.email}</a></p>
            <address className="leading-snug not-italic">{addressLines.map((l) => <span key={l} className="block">{l}</span>)}<a href={mapHref} target="_blank" rel="noreferrer" className={`${link} mt-1.5`}>Open the map</a></address>
            <div className="col-start-2 row-span-2 row-start-1 w-[25cqw] text-center max-[960px]:row-span-1 max-[960px]:row-start-2 max-[960px]:w-[31vw]"><WhatsAppCode className="w-full rounded-md" /><p className="mt-2 text-xs leading-tight">Scan to open our WhatsApp chat</p></div>
          </div>
        </div>
      </div>
    </Page>
  );
}
