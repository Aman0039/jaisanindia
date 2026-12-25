"use client";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { usePigment } from "@/components/site/pigment-provider";
import { Button } from "@/components/ui/button";
import { companies, leadCompany, telHref, whatsappHref, type Company } from "@/content/companies";

function Chat({ company }: { company: Company }) {
  return <a href={whatsappHref(company)} target="_blank" rel="noopener noreferrer" className="link-draw">WhatsApp<span className="sr-only"> {company.name}, opens in a new tab</span></a>;
}

export function Closing() {
  const { shade } = usePigment();
  return (
    <section aria-labelledby="closing-title" className="on-pigment">
      <div className="shell flex min-h-[92svh] flex-col justify-between gap-16 pt-[clamp(4rem,8vw,7rem)] pb-10">
        <h2 id="closing-title" className="display-lg max-w-[17ch] lg:text-[clamp(5rem,9vw,9rem)]">Hold {shade.name} in your hand.</h2>
        <div>
          <div className="grid items-end gap-x-8 gap-y-8 lg:grid-cols-12">
            <p className="max-w-[38ch] text-xl leading-snug lg:col-span-5">Tell {leadCompany.name} your polymer, your process and the shade you want. A few lines are enough to start.</p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4 text-lg lg:col-span-7 lg:justify-end">
              <Chat company={leadCompany} />
              <a href={telHref(leadCompany)} className="link-draw data"><span className="sr-only">Call {leadCompany.name}, </span>{leadCompany.phone}</a>
              <Button asChild size="lg" className="hover:bg-on-pigment/85 hover:text-pigment"><Link href="/request-sample">Request a sample</Link></Button>
            </div>
          </div>
          <ul aria-label="The other two companies" className="mt-14 grid gap-x-8 border-t border-line md:grid-cols-2 lg:mt-20">
            {companies.slice(1).map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6 max-md:not-first:border-t max-md:not-first:border-line md:not-first:border-l md:not-first:border-line md:not-first:pl-8">
                <Link href={c.path}><Logo company={c.id} mono /></Link>
                <p className="flex flex-wrap items-center gap-x-6 gap-y-2"><Chat company={c} /><a href={telHref(c)} className="link-draw data"><span className="sr-only">Call {c.name}, </span>{c.phone}</a></p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
