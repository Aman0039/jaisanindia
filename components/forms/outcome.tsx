"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { getCompany, telHref } from "@/content/companies";
import { mailtoFor, summarise, whatsappFor, type SummaryRow } from "@/lib/enquiry/summary";
import type { Enquiry } from "@/lib/enquiry/schema";
import type { Finished, Problem } from "./use-enquiry";

export function Details({ rows }: { rows: SummaryRow[] }) {
  return (
    <dl className="border-b border-line">
      {rows.map((row) => (
        <div key={row.label} className="grid gap-x-6 border-t border-line py-3 sm:grid-cols-[10rem_1fr]">
          <dt className="text-faint">{row.label}</dt>
          <dd className="data min-w-0 wrap-anywhere whitespace-pre-line">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const messages: Record<Problem, string> = {
  invalid: "Some answers need another look before we can send this.",
  blocked: "Our spam check stopped this. Check your details and press send once more.",
  limited: "You have sent several requests in a short time. Try again in ten minutes.",
  failed: "We could not send this. Your details are still here, so you can try again.",
};

/** Something went wrong. The form stays filled in and three other ways to reach the chosen company are offered. */
export function ProblemNote({ problem, enquiry }: { problem: Problem | null; enquiry: Enquiry }) {
  const company = getCompany(enquiry.sendTo);
  return (
    <div role="alert">
      {problem && (
        <div className="mb-8 rounded-lg border border-destructive bg-card p-5">
          <p className="font-medium">{messages[problem]}</p>
          {problem !== "invalid" && <p className="mt-2 text-soft">You can also send the same details <a href={whatsappFor(enquiry)} target="_blank" rel="noopener" className="underline underline-offset-4">by WhatsApp</a> or <a href={mailtoFor(enquiry)} className="underline underline-offset-4">from your own email</a>, or call {company.name} on <a href={telHref(company)} className="data whitespace-nowrap underline underline-offset-4">{company.phone}</a>.</p>}
        </div>
      )}
    </div>
  );
}

/** Replaces the form once it has been handled. When email is not set up it says plainly that nothing was sent, and offers two ways that do work. */
export function Outcome({ finished, onEdit }: { finished: Finished; onEdit: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { status, enquiry } = finished, company = getCompany(enquiry.sendTo);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div>
      <h2 ref={heading} tabIndex={-1} className="display-md scroll-mt-4 outline-none">{status === "sent" ? "We have your details." : "Nothing has been sent yet."}</h2>
      <p className="lede mt-5 max-w-[46ch]">
        {status === "sent"
          ? <>{company.name} will reply to {enquiry.email}. A copy of what you sent is below.</>
          : <>This form is not connected to email yet, so your details were not passed on or stored. Send them to {company.name} yourself: the message is already written.</>}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {status === "sent"
          ? <Button asChild size="lg"><Link href="/colour-studio">Open the Colour Studio</Link></Button>
          : <><Button asChild size="lg"><a href={whatsappFor(enquiry)} target="_blank" rel="noopener">Send by WhatsApp</a></Button><Button asChild size="lg" variant="outline"><a href={mailtoFor(enquiry)}>Send from my email</a></Button><Button size="lg" variant="ghost" onClick={onEdit}>Edit the details</Button></>}
      </div>
      {status === "demo" && <p className="mt-5 text-soft">Or call <a href={telHref(company)} className="data whitespace-nowrap underline underline-offset-4">{company.phone}</a>.</p>}
      <h3 className="display-sm mt-14 mb-5">What you entered</h3>
      <Details rows={summarise(enquiry)} />
    </div>
  );
}
