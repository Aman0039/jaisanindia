"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { SampleNote } from "@/components/site/sample-note";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { mailtoFor, summarise, type SummaryRow } from "@/lib/enquiry/summary";
import type { Enquiry } from "@/lib/enquiry/schema";
import type { Finished, Problem } from "./use-enquiry";

const { salesEmail, phone, phoneHref } = site.contact;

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

/** Something went wrong. The form stays filled in and two other ways to reach us are offered. */
export function ProblemNote({ problem, enquiry }: { problem: Problem | null; enquiry: Enquiry }) {
  return (
    <div role="alert">
      {problem && (
        <div className="mb-8 rounded-lg border border-destructive bg-card p-5">
          <p className="font-medium">{messages[problem]}</p>
          {problem !== "invalid" && <p className="mt-2 text-soft">You can also <a href={mailtoFor(enquiry, salesEmail)} className="underline underline-offset-4">email the same details</a> or call <a href={phoneHref} className="data underline underline-offset-4">{phone}</a>.</p>}
        </div>
      )}
    </div>
  );
}

/** Replaces the form once it has been handled. In demo mode it says plainly that nothing was sent. */
export function Outcome({ finished, onEdit }: { finished: Finished; onEdit: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { status, enquiry } = finished;
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div>
      <h2 ref={heading} tabIndex={-1} className="display-md scroll-mt-4 outline-none">{status === "sent" ? "We have your details." : "Nothing was sent. This is a demo form."}</h2>
      <p className="lede mt-5 max-w-[46ch]">
        {status === "sent"
          ? <>Our team will reply to {enquiry.email}. A copy of what you sent is below.</>
          : <>Email is not connected on this site yet, so your details were not passed on or stored. You can send them from your own mail program instead.</>}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {status === "sent"
          ? <Button asChild size="lg"><Link href="/colour-studio">Open the Colour Studio</Link></Button>
          : <><Button asChild size="lg"><a href={mailtoFor(enquiry, salesEmail)}>Open in my email</a></Button><Button size="lg" variant="outline" onClick={onEdit}>Edit the details</Button></>}
      </div>
      {status === "demo" && <SampleNote className="mt-4">The address {salesEmail} is a sample and may not be read by anyone.</SampleNote>}
      <h3 className="display-sm mt-14 mb-5">What you entered</h3>
      <Details rows={summarise(enquiry)} />
    </div>
  );
}
