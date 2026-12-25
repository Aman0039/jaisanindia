"use server";
import { headers } from "next/headers";
import { submitEnquiry, type SubmitResult } from "./submit";

/**
 * The address is used only as a key for the rate limit. It is kept in memory and never logged.
 * Visitors can send these headers too, so only the part written by the host is trusted: the header named in
 * CLIENT_IP_HEADER, or else the last entry of x-forwarded-for, which the nearest proxy adds.
 */
async function visitorKey() {
  const h = await headers();
  const value = h.get(process.env.CLIENT_IP_HEADER || "x-forwarded-for");
  return value?.split(",").at(-1)?.trim() || "unknown";
}

export async function sendEnquiryAction(input: unknown): Promise<SubmitResult> {
  return submitEnquiry(input, await visitorKey());
}
