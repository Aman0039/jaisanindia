import { address, director, type Company } from "@/content/companies";

/** Line breaks, commas, semicolons and backslashes have a meaning in a vCard. */
const esc = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/[,;]/g, "\\$&");

/** Lines hold at most 75 bytes. Longer ones continue on the next line after a space, never inside a character. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let out = "", size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) { out += "\r\n "; size = 1; }
    out += char;
    size += bytes;
  }
  return out;
}

export const vcardPath = (c: Company) => `/contacts/${c.slug}.vcf`;

/** One company as an address book entry, vCard 3.0. The Director is the person to ask for. */
export function vcard(c: Company, siteUrl: string): string {
  const names = director.name.split(" "), family = names.at(-1)!, given = names[0], middle = names.slice(1, -1).join(" ");
  return [
    "BEGIN:VCARD", "VERSION:3.0", "PRODID:-//Jaisan India//Website//EN",
    `N:${[family, given, middle, "", ""].map(esc).join(";")}`,
    `FN:${esc(`${director.name}, ${c.name}`)}`,
    `ORG:${esc(c.name)}`,
    `TITLE:${esc(director.role)}`,
    `TEL;TYPE=WORK,CELL,VOICE:+${c.number}`,
    `EMAIL;TYPE=INTERNET,WORK:${c.email}`,
    `ADR;TYPE=WORK:${["", "", address.street, `${address.city}, ${address.district}`, address.region, address.postalCode, address.countryName].map(esc).join(";")}`,
    `URL:${siteUrl}${c.path}`,
    "END:VCARD",
  ].map(fold).join("\r\n") + "\r\n";
}
