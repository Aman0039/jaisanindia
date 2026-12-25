import { Contact, Mail, MessageCircle, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { mailHref, telHref, whatsappHref, type Company, type CompanyId } from "@/content/companies";
import { cn } from "@/lib/utils";
import { vcardPath } from "@/lib/vcard";
import { CopyNumber } from "./copy-number";
import { Accents, groundOf } from "./field";

/** Petals and dots run off the top right corner, in tones that stay behind the text. */
const art: Record<CompanyId, { className: string; tones?: readonly string[] }> = {
  jaisan: { className: "-top-10 -right-10 h-52 lg:h-64" },
  swarajya: { className: "-top-16 -right-9 h-64 lg:h-80", tones: ["#ffb347", "#ffa938", "#f98b12", "#f27a06", "#e56a00"] },
  parashar: { className: "-top-24 -right-3 h-64 lg:-top-32 lg:h-80" },
};
const action = "h-12 gap-2.5 px-4 text-[0.9375rem]";

/** A company's business card with everything on it in working order. */
export function ContactCard({ company: c }: { company: Company }) {
  return (
    <article aria-label={c.name} style={groundOf(c)} className="relative isolate flex min-h-[23rem] flex-col overflow-hidden rounded-[1.5rem] p-6 lg:min-h-[27rem] lg:p-7">
      <Accents company={c.id} tones={art[c.id].tones} className={cn("absolute -z-10", art[c.id].className)} />
      <Logo company={c.id} mono={c.id === "swarajya"} className="self-start text-[1.0625rem]" />
      <div className="mt-auto pt-16">
        <p className="flex items-center justify-between gap-2"><a href={telHref(c)} className="data font-display text-[clamp(min(1.875rem,7.6vw),2.75vw,2.75rem)] leading-tight tracking-[-0.035em] whitespace-nowrap">{c.phone}</a><CopyNumber company={c} className="-mr-2" /></p>
        <p><a href={mailHref(c)} className="inline-block py-1 wrap-anywhere text-soft underline decoration-line underline-offset-4 transition-colors hover:text-foreground hover:decoration-current">{c.email}</a></p>
        <div className="mt-5 grid grid-cols-2 gap-2 max-[20rem]:grid-cols-1">
          <Button asChild className={action}><a href={telHref(c)}><Phone />Call<span className="sr-only"> {c.name}</span></a></Button>
          <Button asChild className={action}><a href={whatsappHref(c)} target="_blank" rel="noopener"><MessageCircle />WhatsApp<span className="sr-only"> {c.name}</span></a></Button>
          <Button asChild variant="outline" className={action}><a href={mailHref(c, "Enquiry from the website")}><Mail />Email<span className="sr-only"> {c.name}</span></a></Button>
          <Button asChild variant="outline" className={action}><a href={vcardPath(c)}><Contact />Save contact<span className="sr-only"> of {c.name}</span></a></Button>
        </div>
      </div>
    </article>
  );
}
