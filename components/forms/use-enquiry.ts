"use client";
import { useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";
import { sendEnquiryAction } from "@/lib/enquiry/actions";
import type { Enquiry, FieldErrors } from "@/lib/enquiry/schema";
import type { SubmitResult } from "@/lib/enquiry/submit";

export type Problem = Exclude<SubmitResult["status"], "sent" | "demo">;
export type Finished = { status: "sent" | "demo"; enquiry: Enquiry };

/** Errors, focus and sending, shared by both forms. */
export function useEnquiry() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState<Problem | null>(null);
  const [finished, setFinished] = useState<Finished | null>(null);
  const [pending, startTransition] = useTransition();

  /** Shows the errors and moves focus to the first field, in page order, that has one. Returns true when there are none. */
  function report(next: FieldErrors): boolean {
    flushSync(() => setErrors(next));
    const first = Array.from(form.current?.querySelectorAll<HTMLElement>("[data-field]") ?? []).find((el) => (el.dataset.field ?? "") in next);
    first?.focus();
    return Object.keys(next).length === 0;
  }

  function forget(fields: string[]) {
    if (fields.some((f) => f in errors)) setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !fields.includes(k))));
  }

  function send(enquiry: Enquiry, onResult?: (result: SubmitResult) => void) {
    setProblem(null);
    startTransition(async () => {
      const result = await sendEnquiryAction(enquiry).catch((): SubmitResult => ({ status: "failed" }));
      if (result.status === "sent" || result.status === "demo") setFinished({ status: result.status, enquiry });
      else setProblem(result.status);
      onResult?.(result);
    });
  }

  return { form, errors, report, forget, send, pending, problem, setProblem, finished, setFinished };
}
