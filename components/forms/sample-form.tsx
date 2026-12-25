"use client";
import { use, useEffect, useRef, useState } from "react";
import { browser } from "react-dom";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { getShade } from "@/content/shades";
import { check } from "@/lib/enquiry/schema";
import { focusAfter } from "@/lib/focus";
import { useShortlist } from "@/lib/shortlist";
import { Honeypot } from "./field";
import { Outcome, ProblemNote } from "./outcome";
import { Progress } from "./progress";
import { SampleCard } from "./sample-card";
import { emptySample, prepareSample, stepOf, steps, stepSchema, toEnquiry } from "./sample-draft";
import { StepApplication } from "./step-application";
import { StepReview } from "./step-review";
import { StepWhat } from "./step-what";
import { StepYou } from "./step-you";
import { useDraft } from "./use-draft";
import { useEnquiry } from "./use-enquiry";

export function SampleForm() {
  use(browser("The form restores answers saved in this tab."));
  const link = useSearchParams().get("product") ?? "";
  const [current, setCurrent] = useState(link);
  if (link && link !== current) setCurrent(link);

  // The product is in the draft now. Taking it out of the address means a reload keeps the visitor's own choice, while a new click on a product link always counts.
  useEffect(() => {
    if (!link) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("product");
    window.history.replaceState(window.history.state, "", url);
  }, [link]);

  return <GuidedForm key={current} link={current} />;
}

function GuidedForm({ link }: { link: string }) {
  const { draft, update, clear } = useDraft("swarajya:sample-request", emptySample, (saved) => prepareSample(saved, link));
  const shades = useShortlist().filter((code) => getShade(code));
  const { form, errors, report, forget, send, pending, problem, setProblem, finished, setFinished } = useEnquiry();
  const [website, setWebsite] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(draft.step);
  const reduced = useReducedMotion();

  // After a step change the new heading takes focus, so keyboard and screen reader users start at its top.
  useEffect(() => {
    if (shownStep.current === draft.step) return;
    shownStep.current = draft.step;
    heading.current?.focus({ preventScroll: true });
    form.current?.scrollIntoView({ block: "start" });
  }, [draft.step, form]);

  const enquiry = toEnquiry(draft, shades, website);
  const patch = (next: Partial<typeof draft>) => { update(next); forget(Object.keys(next)); };
  const goTo = (step: number) => { setProblem(null); update({ step }); };

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    const schema = stepSchema(draft.step);
    if (schema) {
      if (report(check(schema, enquiry))) goTo(draft.step + 1);
      return;
    }
    // A restored draft can reach the review with a gap in it, so every step is checked again.
    for (const [i] of steps.slice(0, 3).entries()) {
      const found = check(stepSchema(i)!, enquiry);
      if (Object.keys(found).length > 0) { goTo(i); report(found); return; }
    }
    send(toEnquiry(draft, shades, website), (result) => {
      if (result.status === "sent") clear();
      if (result.status === "blocked") setWebsite("");
      if (result.status === "invalid") { goTo(stepOf(Object.keys(result.errors)[0])); report(result.errors); }
    });
  }

  const step = steps[draft.step];
  const isReview = step.id === "review";
  const parts = { draft, patch, errors };

  return (
    <>
      <div className="lg:col-span-7 lg:row-start-2">
        {finished ? <Outcome finished={finished} onEdit={() => { setFinished(null); focusAfter(() => heading.current); }} /> : (
          <form ref={form} onSubmit={onSubmit} noValidate aria-label="Sample request" className="relative scroll-mt-2">
            <Progress current={draft.step} onSelect={goTo} />
            <motion.div key={step.id} initial={reduced ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
              <h2 ref={heading} tabIndex={-1} className="display-sm mt-9 mb-8 outline-none">{step.title}</h2>
              {step.id === "what" && <StepWhat {...parts} shades={shades} />}
              {step.id === "application" && <StepApplication {...parts} />}
              {step.id === "you" && <StepYou {...parts} />}
              {isReview && <StepReview enquiry={enquiry} onEdit={goTo} />}
            </motion.div>
            <Honeypot value={website} onChange={setWebsite} />
            <div className="mt-12"><ProblemNote problem={problem} enquiry={enquiry} /></div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" size="lg" aria-disabled={pending} className="min-w-44">{isReview ? (pending ? "Sending" : "Send request") : draft.step === 2 ? "Review request" : "Continue"}</Button>
              {draft.step > 0 && <Button type="button" size="lg" variant="ghost" onClick={() => goTo(draft.step - 1)}>Back</Button>}
              <p role="status" className="sr-only">{pending ? "Sending your request" : ""}</p>
            </div>
          </form>
        )}
      </div>
      <SampleCard enquiry={finished?.enquiry.kind === "sample" ? finished.enquiry : enquiry} />
    </>
  );
}
