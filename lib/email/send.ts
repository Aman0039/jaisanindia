import { Resend } from "resend";
import { getCompany } from "@/content/companies";
import type { Enquiry } from "@/lib/enquiry/schema";
import { enquiryEmail } from "./enquiry-email";

export type EmailConfig = { apiKey: string; from: string; /** Receives everything instead of the chosen company, for example while testing. */ override?: string };

/** Null until the key and the sender exist. Without them nothing is sent and the visitor is told so. */
export function emailConfig(env: Record<string, string | undefined> = process.env): EmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim(), from = env.ENQUIRY_FROM_EMAIL?.trim(), override = env.ENQUIRY_TO_EMAIL?.trim();
  return apiKey && from ? { apiKey, from, ...(override && { override }) } : null;
}

/** The address always comes from our own list, looked up by company id. */
export const recipientOf = (e: Enquiry, config: EmailConfig) => config.override ?? getCompany(e.sendTo).email;

export async function sendEnquiry(e: Enquiry, config: EmailConfig): Promise<boolean> {
  try {
    const { error } = await new Resend(config.apiKey).emails.send({ from: config.from, to: recipientOf(e, config), replyTo: e.email, ...enquiryEmail(e) });
    // Only the error name is logged: the message can repeat an address.
    if (error) console.error("Enquiry email was refused:", error.name);
    return !error;
  } catch (error) {
    console.error("Enquiry email failed:", error instanceof Error ? error.name : "unknown error");
    return false;
  }
}
