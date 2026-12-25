import { getCompany } from "@/content/companies";
import { subjectFor, summarise, summaryText } from "@/lib/enquiry/summary";
import type { Enquiry } from "@/lib/enquiry/schema";

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => entities[c]);

const cell = "padding:10px 16px 10px 0;border-top:1px solid #dcd7cc;vertical-align:top;font-size:15px;line-height:1.5";

export function enquiryEmail(e: Enquiry) {
  const title = `${e.kind === "sample" ? "New sample request" : "New website enquiry"} for ${getCompany(e.sendTo).name}`;
  const rows = summarise(e)
    .map((r) => `<tr><th scope="row" align="left" style="${cell};width:140px;font-weight:400;color:#6b645b">${escapeHtml(r.label)}</th><td style="${cell};color:#141210">${escapeHtml(r.value).replace(/\n/g, "<br>")}</td></tr>`)
    .join("");
  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:32px 20px;background:#f5f3ee;font-family:Helvetica,Arial,sans-serif"><table role="presentation" width="100%" style="max-width:640px;margin:0 auto"><tr><td><h1 style="margin:0 0 20px;font:400 30px Georgia,serif;color:#141210">${title}</h1><table width="100%" cellspacing="0" cellpadding="0">${rows}</table><p style="margin:24px 0 0;font-size:14px;color:#6b645b">Reply to this email to answer the sender directly.</p></td></tr></table></body></html>`;
  return { subject: subjectFor(e), html, text: `${title}\n\n${summaryText(e)}\n\nReply to this email to answer the sender directly.` };
}
