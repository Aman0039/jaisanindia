import type { SampleEnquiry } from "@/lib/enquiry/schema";
import { sampleStepSchemas } from "@/lib/enquiry/schema";
import { companyFromLink, DEFAULT_COMPANY, productOptions } from "@/lib/enquiry/options";

type Answers = Omit<SampleEnquiry, "kind" | "shades" | "website" | "elapsed">;
/** Shades are not here: they live in the visitor's shortlist, shared with the Colour Studio. */
export type SampleDraft = Answers & { step: number; startedAt: number };

export const emptySample: SampleDraft = {
  sendTo: DEFAULT_COMPANY, product: "", reference: "",
  polymer: "", process: "", endUse: "", quantity: "", foodContact: false, outdoor: false,
  name: "", company: "", email: "", phone: "", city: "", country: "India", message: "", consent: false,
  step: 0, startedAt: 0,
};

export const steps = [
  { id: "what", label: "Colour", title: "What would you like to try?" },
  { id: "application", label: "Application", title: "How will you use it?" },
  { id: "you", label: "Your details", title: "Where should it go?" },
  { id: "review", label: "Review", title: "Check it before you send" },
] as const;

export const stepSchema = (step: number) => {
  const id = steps[step].id;
  return id === "review" ? null : sampleStepSchemas[id];
};

/** Which step holds a field, so a server error can open the right one. */
export const stepOf = (field: string) => Math.max(0, steps.findIndex((s) => s.id !== "review" && field in sampleStepSchemas[s.id].shape));

/** A product or company in the link is a fresh choice: it wins, and a new product starts the form at the first step again. */
export function prepareSample(saved: SampleDraft, link: { product: string; company: string }): SampleDraft {
  const linked = productOptions.some((p) => p.value === link.product) ? link.product : "";
  const step = saved.step >= 0 && saved.step < steps.length ? Math.trunc(saved.step) : 0;
  const next = { ...saved, step, startedAt: saved.startedAt || Date.now(), sendTo: companyFromLink(link.company) || companyFromLink(saved.sendTo) || DEFAULT_COMPANY };
  return linked && linked !== saved.product ? { ...next, step: 0, product: linked } : next;
}

export const toEnquiry = (draft: SampleDraft, shades: string[], website: string): SampleEnquiry => {
  const { step, startedAt, ...answers } = draft;
  void step;
  return { kind: "sample", ...answers, shades, website, elapsed: Date.now() - startedAt };
};
