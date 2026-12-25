import { encode } from "uqr";
import { Mark } from "@/components/brand/mark";
import { RenderImage } from "@/components/site/render-image";
import { brochureCopy } from "@/content/brochure";
import { addressLines, companies, director, leadCompany, mailHref, mapHref, telHref, whatsappHref, type Company } from "@/content/companies";
import { Sheet, type PageProps } from "../../pages/parts";

const { steps, askTitle, ask } = brochureCopy.order;

export function OrderPage({ folio }: PageProps) {
  return (
    <Sheet folio={folio} className="on-ink jx-carbon">
      <RenderImage src="/renders/lab-plaques.webp" alt="A fan of moulded colour plaques, from white through every hue to black" tone="#cfc6b8" sizes="(min-width: 960px) 50vw, 110vw" className="min-h-[24cqw] flex-1 rounded-none max-[960px]:h-[30svh] max-[960px]:flex-none" imgClassName="object-[50%_36%]" />
      <div className="shrink-0 px-12 pt-8 pb-17">
        <h2 className="text-4xl">{brochureCopy.order.title}</h2>
        <ol className="grid grid-cols-2 gap-x-8 gap-y-4 pt-6 max-[960px]:grid-cols-1">
          {steps.map((s) => <li key={s.title} className="border-t border-line pt-3"><h3 className="jx-thin text-2xl">{s.title}</h3><p className="mt-1.5 text-sm leading-normal text-soft">{s.body}</p></li>)}
        </ol>
        <p className="mt-6 border-t-2 border-(--jx-flame) pt-3 text-sm leading-normal"><strong className="font-medium">{askTitle}.</strong> <span className="text-soft">{ask}</span></p>
      </div>
    </Sheet>
  );
}

/** Opens the company's WhatsApp chat. Drawn as one path, so it stays sharp on paper. */
function ChatCode({ company }: { company: Company }) {
  const { size, data } = encode(whatsappHref(company, `Hello ${company.name}`), { border: 4, ecc: "M" });
  const d = data.flatMap((line, y) => line.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`QR code that opens a WhatsApp chat with ${company.name}`} shapeRendering="crispEdges" className="block w-[25cqw] bg-white"><path d={d} fill="#100e0d" /></svg>;
}

const chat = { target: "_blank", rel: "noopener" } as const;

export function ContactPage({ folio }: PageProps) {
  const [, ...others] = companies;
  return (
    <Sheet folio={folio} className="on-ink">
      <div className="bk-pad flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-6">
          <div><h2 className="text-6xl leading-[0.9]">{leadCompany.name}</h2><p className="mt-4 text-lg max-[960px]:text-base max-[960px]:whitespace-nowrap">{director.name}, {director.role}</p></div>
          <Mark company="jaisan" className="size-[14cqw] shrink-0" />
        </div>
        <div className="mt-8 flex items-start justify-between gap-6 border-t max-[960px]:gap-3 border-line pt-6">
          <div className="flex flex-col items-start gap-2 text-lg leading-tight">
            <a href={telHref(leadCompany)} className="jx-link data">{leadCompany.phone}</a>
            <a href={whatsappHref(leadCompany)} {...chat} className="jx-link">WhatsApp</a>
            <a href={mailHref(leadCompany)} className="jx-link text-base">{leadCompany.email}</a>
            <a href={mapHref} {...chat} className="mt-3 text-sm leading-normal text-soft hover:underline">{addressLines.map((line) => <span key={line} className="block">{line}</span>)}</a>
          </div>
          <figure className="shrink-0"><ChatCode company={leadCompany} /><figcaption className="mt-2 w-[25cqw] text-xs leading-snug">Scan to open a WhatsApp chat with Jaisan India</figcaption></figure>
        </div>
        <ul className="mt-auto grid grid-cols-2 gap-8 pt-8 max-[960px]:grid-cols-1">
          {others.map((c) => (
            <li key={c.id} className="flex flex-col items-start gap-0.5 border-t border-line pt-4 text-sm leading-snug">
              <span className="mb-2 flex min-h-[2.5em] items-center gap-3 text-base leading-tight font-medium"><Mark company={c.id} className="size-10 shrink-0" />{c.name}</span>
              <a href={telHref(c)} className="jx-link data">{c.phone}</a>
              <a href={whatsappHref(c)} {...chat} className="jx-link" aria-label={`WhatsApp ${c.name}`}>WhatsApp</a>
              <a href={mailHref(c)} className="jx-link">{c.email}</a>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
