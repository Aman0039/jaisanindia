import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { companies, mailHref, telHref, whatsappHref } from "@/content/companies";

/** The three companies as a register: who they are, what they open with, and every way to reach them. */
export function GroupList() {
  return (
    <ul>
      {companies.map((c) => (
        <li key={c.id} className="group/row relative grid gap-x-8 gap-y-6 border-t border-line py-10 last:border-b lg:grid-cols-12 lg:items-center lg:py-14">
          <h3 className="flex items-center gap-5 lg:col-span-6 lg:gap-8">
            <Mark company={c.id} className="size-20 shrink-0 transition-transform duration-700 ease-soft group-hover/row:scale-110 lg:size-32" />
            <span><span className="display-lg block">{c.short}</span><span className="mt-1.5 block text-lg text-soft lg:mt-3">{c.tail}</span></span>
          </h3>
          <div className="lg:col-span-3">
            <p className="max-w-[30ch] text-lg">{c.intro}</p>
            <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
              {c.id !== "jaisan" && <Link href={c.path} className="link-draw inline-block font-medium">Visit {c.short}<span className="sr-only"> {c.tail}</span></Link>}
              <Link href={c.brochure.path} className="link-draw inline-block font-medium">Open the brochure<span className="sr-only"> of {c.name}</span></Link>
            </p>
          </div>
          <ul className="lg:col-span-3">
            <li><a href={telHref(c)} className="data display-sm inline-block py-1"><span className="sr-only">Call {c.name}, </span>{c.phone}</a></li>
            <li><a href={mailHref(c)} className="inline-block py-1 break-all text-soft hover:text-foreground">{c.email}</a></li>
            <li><a href={whatsappHref(c)} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-soft hover:text-foreground">WhatsApp<span className="sr-only"> {c.name}, opens in a new tab</span></a></li>
          </ul>
        </li>
      ))}
    </ul>
  );
}
