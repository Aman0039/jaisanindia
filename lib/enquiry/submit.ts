import { emailConfig, sendEnquiry } from "@/lib/email/send";
import { allowRequest } from "./rate-limit";
import { enquirySchema, fieldErrors, type FieldErrors } from "./schema";

export const MIN_FILL_MS = 3000;

export type SubmitResult =
  | { status: "sent" }
  /** Email is not set up. Nothing was sent, and the visitor is told so. */
  | { status: "demo" }
  | { status: "invalid"; errors: FieldErrors }
  /** Looked automatic (honeypot or too fast). */
  | { status: "blocked" }
  | { status: "limited" }
  | { status: "failed" };

export async function submitEnquiry(input: unknown, visitor: string): Promise<SubmitResult> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) return { status: "invalid", errors: fieldErrors(parsed.error) };

  const enquiry = parsed.data;
  if (enquiry.website !== "" || enquiry.elapsed < MIN_FILL_MS) return { status: "blocked" };

  const config = emailConfig();
  if (!config) return { status: "demo" };
  if (!allowRequest(visitor)) return { status: "limited" };
  return { status: (await sendEnquiry(enquiry, config)) ? "sent" : "failed" };
}
