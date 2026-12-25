import { z } from "zod";
import { getShade } from "@/content/shades";
import { companies, type CompanyId } from "@/content/companies";
import { DEFAULT_COMPANY, MAX_SHADES, polymerOptions, processOptions, productOptions, quantityOptions, topicOptions } from "./options";

/** Everything the browser and the server agree on. Both sides run the same schema. */

// Line breaks and control characters in a single-line field are never typed by a person, and could break an email header.
const line = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`).regex(/^[^\p{Cc}]*$/u, "Remove the line breaks from this field");
const required = (message: string, max: number) => line(max).min(1, message);
const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const oneOf = (values: string[], message: string) => z.string().refine((v) => values.includes(v), message);

const person = {
  name: required("Enter your name", 80),
  email: required("Enter your email address", 160).pipe(z.email("Enter an email address like name@company.com")),
  phone: line(30).regex(/^[+()\d\s.-]*$/, "Use only digits, spaces and + ( ) -").refine((v) => v === "" || v.replace(/\D/g, "").length >= 7, "This phone number looks too short"),
  consent: z.boolean().refine((v) => v, "Tick the box so we may use these details to reply"),
};

/** The group company that should answer; `company` below is the visitor's own. An unknown id is refused, never guessed. */
const sendTo = z.enum(companies.map((c) => c.id) as [CompanyId, ...CompanyId[]], "Choose one of the three companies").default(DEFAULT_COMPANY);

/** website is a honeypot, elapsed is the time in milliseconds since the form was opened. */
const guard = { website: z.string().max(200).default(""), elapsed: z.number().default(0) };

const productValues = productOptions.map((p) => p.value);

export const sampleStepSchemas = {
  what: z.object({
    product: oneOf(productValues, "Choose a product, or ask us to advise"),
    shades: z.array(z.string().refine((code) => Boolean(getShade(code)), "Unknown shade")).max(MAX_SHADES, `Choose up to ${MAX_SHADES} shades`),
    reference: line(160),
  }),
  application: z.object({
    polymer: oneOf(polymerOptions, "Choose a polymer"),
    process: oneOf(processOptions, "Choose a process"),
    endUse: required("Tell us what you are making", 160),
    quantity: oneOf(quantityOptions, "Choose a quantity"),
    foodContact: z.boolean(),
    outdoor: z.boolean(),
  }),
  you: z.object({
    ...person,
    company: required("Enter your company name", 120),
    city: required("Enter the delivery city", 80),
    country: required("Enter the delivery country", 80),
    message: text(2000),
  }),
};

export const sampleSchema = z.object({
  kind: z.literal("sample"),
  sendTo,
  ...sampleStepSchemas.what.shape,
  ...sampleStepSchemas.application.shape,
  ...sampleStepSchemas.you.shape,
  ...guard,
});

export const contactSchema = z.object({
  kind: z.literal("contact"),
  sendTo,
  topic: oneOf(topicOptions.map((t) => t.value), "Choose a topic"),
  product: z.literal("").or(oneOf(productValues, "Choose a product from the list")),
  ...person,
  company: line(120),
  message: text(2000).min(1, "Write a short message"),
  ...guard,
});

export const enquirySchema = z.discriminatedUnion("kind", [sampleSchema, contactSchema]);

export type SampleEnquiry = z.infer<typeof sampleSchema>;
export type ContactEnquiry = z.infer<typeof contactSchema>;
export type Enquiry = z.infer<typeof enquirySchema>;
export type FieldErrors = Record<string, string>;

/** First message for each top-level field. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export function check(schema: z.ZodType, value: unknown): FieldErrors {
  const result = schema.safeParse(value);
  return result.success ? {} : fieldErrors(result.error);
}
