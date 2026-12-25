"use client";
import { use, useRef, useState } from "react";
import { browser } from "react-dom";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ADVISE, productName, productOptions, topicOptions } from "@/lib/enquiry/options";
import { check, contactSchema, type ContactEnquiry } from "@/lib/enquiry/schema";
import { focusAfter } from "@/lib/focus";
import { areaClass, Choice, Field, Honeypot, selectClass } from "./field";
import { Outcome, ProblemNote } from "./outcome";
import { ConsentField, PersonFields } from "./person-fields";
import { useDraft } from "./use-draft";
import { useEnquiry } from "./use-enquiry";

type ContactDraft = Omit<ContactEnquiry, "kind" | "website" | "elapsed"> & { startedAt: number; fromLink: string };
const empty: ContactDraft = { topic: "general", product: "", name: "", company: "", email: "", phone: "", message: "", consent: false, startedAt: 0, fromLink: "" };
const listed = productOptions.filter((p) => p.value !== ADVISE);

const askFor = (product: string) => `Please send me the data sheet for ${productName(product)}.`;

/** Applies ?topic= and ?product= once, then leaves the visitor's own changes alone. Words the visitor typed are never replaced. */
function prepare(saved: ContactDraft, topicParam: string, productParam: string): ContactDraft {
  const next = { ...saved, startedAt: saved.startedAt || Date.now() };
  const topic = topicOptions.some((t) => t.value === topicParam) ? topicParam : "";
  const product = listed.some((p) => p.value === productParam) ? productParam : "";
  const fromLink = `${topic}|${product}`;
  if ((!topic && !product) || fromLink === saved.fromLink) return next;
  const untouched = !saved.message.trim() || listed.some((p) => saved.message === askFor(p.value));
  const message = !untouched ? saved.message : topic === "datasheet" && product ? askFor(product) : "";
  return { ...next, topic: topic || saved.topic, product: product || saved.product, message, fromLink };
}

export function ContactForm() {
  use(browser("The form restores answers saved in this tab."));
  const params = useSearchParams();
  const topic = params.get("topic") ?? "", product = params.get("product") ?? "";
  return <Form key={`${topic}|${product}`} topic={topic} product={product} />;
}

function Form({ topic, product }: { topic: string; product: string }) {
  const { draft, update, clear } = useDraft("swarajya:contact", empty, (saved) => prepare(saved, topic, product));
  const { form, errors, report, forget, send, pending, problem, finished, setFinished } = useEnquiry();
  const heading = useRef<HTMLHeadingElement>(null);
  const [website, setWebsite] = useState("");
  const patch = (next: Partial<ContactDraft>) => { update(next); forget(Object.keys(next)); };

  const toEnquiry = (): ContactEnquiry => {
    const { startedAt, fromLink, ...answers } = draft;
    void fromLink;
    return { kind: "contact", ...answers, website, elapsed: Date.now() - startedAt };
  };

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const enquiry = toEnquiry();
    if (pending || !report(check(contactSchema, enquiry))) return;
    send(enquiry, (result) => {
      if (result.status === "sent") clear();
      if (result.status === "blocked") setWebsite("");
      if (result.status === "invalid") report(result.errors);
    });
  }

  if (finished) return <Outcome finished={finished} onEdit={() => { setFinished(null); focusAfter(() => heading.current); }} />;

  return (
    <form ref={form} onSubmit={onSubmit} noValidate aria-label="Enquiry" className="relative grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h2 ref={heading} tabIndex={-1} className="display-md mb-9 outline-none">Send a message</h2>
        <Choice name="topic" legend="What is it about?" options={topicOptions} value={draft.topic} onChange={(value) => patch({ topic: value })} error={errors.topic} />
      </div>
      <Field name="product" label="Product" optional error={errors.product} className="sm:col-span-2">
        {({ name, ...c }) => (
          <Select name={name} value={draft.product} onValueChange={(value) => patch({ product: value })}>
            <SelectTrigger {...c} className={selectClass}><SelectValue placeholder="Choose one if it helps" /></SelectTrigger>
            <SelectContent position="popper" sideOffset={6} className="max-h-80">{listed.map((p) => <SelectItem key={p.value} value={p.value} className="py-2.5 pl-4 text-base">{p.label}</SelectItem>)}</SelectContent>
          </Select>
        )}
      </Field>
      <PersonFields value={draft} update={patch} errors={errors} companyOptional />
      <Field name="message" label="Message" error={errors.message} className="sm:col-span-2">{(c) => <Textarea {...c} maxLength={2000} className={areaClass} value={draft.message} onChange={(e) => patch({ message: e.target.value })} />}</Field>
      <ConsentField value={draft} update={patch} errors={errors} className="sm:col-span-2" />
      <Honeypot value={website} onChange={setWebsite} />
      <div className="sm:col-span-2">
        <ProblemNote problem={problem} enquiry={{ kind: "contact", ...draft, website, elapsed: 0 }} />
        <Button type="submit" size="lg" aria-disabled={pending} className="min-w-44">{pending ? "Sending" : "Send message"}</Button>
        <p role="status" className="sr-only">{pending ? "Sending your message" : ""}</p>
      </div>
    </form>
  );
}
