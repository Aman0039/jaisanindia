import { Resend } from "resend";
import type { Enquiry } from "@/lib/enquiry/schema";
import { enquiryEmail } from "./enquiry-email";

export type EmailConfig = { apiKey: string; to: string; from: string };

/** Null until all three variables exist. Without them the forms run in demo mode and send nothing. */
export function emailConfig(env: Record<string, string | undefined> = process.env): EmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim(), to = env.ENQUIRY_TO_EMAIL?.trim(), from = env.ENQUIRY_FROM_EMAIL?.trim();
  return apiKey && to && from ? { apiKey, to, from } : null;
}

export async function sendEnquiry(e: Enquiry, config: EmailConfig): Promise<boolean> {
  try {
    const { error } = await new Resend(config.apiKey).emails.send({ from: config.from, to: config.to, replyTo: e.email, ...enquiryEmail(e) });
    // Only the error name is logged: the message can repeat an address.
    if (error) console.error("Enquiry email was refused:", error.name);
    return !error;
  } catch (error) {
    console.error("Enquiry email failed:", error instanceof Error ? error.name : "unknown error");
    return false;
  }
}
