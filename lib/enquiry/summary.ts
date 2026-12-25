import { getCompany, whatsappHref } from "@/content/companies";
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
  return [{ label: "Send to", value: getCompany(e.sendTo).name }, ...rows].map((r) => ({ ...r, value: r.value.trim() })).filter((r) => r.value !== "");
}

/** Cuts by whole characters. Half an emoji would make encodeURIComponent throw. */
const cut = (text: string, max: number) => Array.from(text).slice(0, max).join("").replace(/\p{Cs}/gu, "\uFFFD");

/** Safe to use in an email header: one line, no control characters, limited length. */
export const headerSafe = (value: string, max = 150) => cut(value.replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, " ").trim(), max);

export function subjectFor(e: Enquiry): string {
  const who = e.company || e.name;
  const { name } = getCompany(e.sendTo);
  return headerSafe(e.kind === "sample" ? `Sample request for ${name}: ${productName(e.product)}, ${who}` : `Enquiry for ${name}: ${topicLabel(e.topic)}, ${who}`);
}

export const summaryText = (e: Enquiry) => summarise(e).map((r) => `${r.label}: ${r.value}`).join("\n");

/** Cuts so that the text stays under a length once it is written into a link. One Devanagari letter takes nine characters there. */
export function cutForLink(text: string, max: number): string {
  let size = 0, out = "";
  for (const char of cut(text, Infinity)) {
    size += encodeURIComponent(char).length;
    if (size > max) return `${out.trimEnd()}...`;
    out += char;
  }
  return out;
}

/** Opens the visitor's own mail program with the details filled in, addressed to the company they chose. Long messages are cut, because mail links have a length limit. */
export const mailtoFor = (e: Enquiry) => `mailto:${getCompany(e.sendTo).email}?subject=${encodeURIComponent(subjectFor(e))}&body=${encodeURIComponent(cutForLink(summaryText(e), 1800))}`;

/** Opens a WhatsApp chat with the chosen company, with the same details ready to send. */
export function whatsappFor(e: Enquiry): string {
  const rows = summarise(e).filter((r) => r.label !== "Send to").map((r) => `${r.label}: ${r.value}`).join("\n");
  return whatsappHref(getCompany(e.sendTo), cutForLink(`${e.kind === "sample" ? "Sample request" : "Enquiry"} from the website\n\n${rows}`, 3000));
}
