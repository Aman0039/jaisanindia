import { getShade } from "@/content/shades";
import { productName, topicLabel } from "./options";
import type { Enquiry } from "./schema";

export type SummaryRow = { label: string; value: string };

/** The enquiry as labelled rows, used by the review screen, the email and the mailto link. Empty answers are left out. */
export function summarise(e: Enquiry): SummaryRow[] {
  const contact = [
    { label: "Name", value: e.name },
    { label: "Company", value: e.company },
    { label: "Email", value: e.email },
    { label: "Phone", value: e.phone },
  ];
  const rows = e.kind === "sample"
    ? [
        { label: "Product", value: productName(e.product) },
        { label: "Shades", value: e.shades.map((code) => `${getShade(code)?.name ?? "Unknown"} (${code})`).join(", ") },
        { label: "Colour reference", value: e.reference },
        { label: "Polymer", value: e.polymer },
        { label: "Process", value: e.process },
        { label: "End use", value: e.endUse },
        { label: "Quantity", value: e.quantity },
        { label: "Requirements", value: [e.foodContact && "Food contact", e.outdoor && "Outdoor use"].filter(Boolean).join(", ") },
        ...contact,
        { label: "Deliver to", value: [e.city, e.country].filter(Boolean).join(", ") },
        { label: "Message", value: e.message },
      ]
    : [
        { label: "Topic", value: topicLabel(e.topic) },
        { label: "Product", value: productName(e.product) },
        ...contact,
        { label: "Message", value: e.message },
      ];
  return rows.map((r) => ({ ...r, value: r.value.trim() })).filter((r) => r.value !== "");
}

/** Cuts by whole characters. Half an emoji would make encodeURIComponent throw. */
const cut = (text: string, max: number) => Array.from(text).slice(0, max).join("").replace(/\p{Cs}/gu, "\uFFFD");

/** Safe to use in an email header: one line, no control characters, limited length. */
export const headerSafe = (value: string, max = 150) => cut(value.replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, " ").trim(), max);

export function subjectFor(e: Enquiry): string {
  const who = e.company || e.name;
  return headerSafe(e.kind === "sample" ? `Sample request: ${productName(e.product)}, ${who}` : `Enquiry: ${topicLabel(e.topic)}, ${who}`);
}

export const summaryText = (e: Enquiry) => summarise(e).map((r) => `${r.label}: ${r.value}`).join("\n");

/** Opens the visitor's own mail program with the details filled in. Long messages are cut, because mail links have a length limit. */
export function mailtoFor(e: Enquiry, to: string): string {
  const body = summaryText(e);
  return `mailto:${to}?subject=${encodeURIComponent(subjectFor(e))}&body=${encodeURIComponent(body.length > 1500 ? `${cut(body, 1500)}...` : cut(body, 1500))}`;
}
