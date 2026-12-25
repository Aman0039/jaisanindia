import { describe, expect, it } from "vitest";
import { GET, generateStaticParams } from "@/app/contacts/[file]/route";
import { companies, director, getCompany, type Company } from "@/content/companies";
import { vcard, vcardPath } from "@/lib/vcard";

const site = "https://example.com";
const unfold = (card: string) => card.replace(/\r\n /g, "");
const swarajya = getCompany("swarajya");

describe("vcard", () => {
  it.each(companies.map((c) => [c.name, c] as const))("holds the contact details of %s", (_, c) => {
    const card = unfold(vcard(c, site)), lines = card.split("\r\n");
    expect(lines.slice(0, 2)).toEqual(["BEGIN:VCARD", "VERSION:3.0"]);
    expect(lines.slice(-2)).toEqual(["END:VCARD", ""]);
    expect(lines).toContain(`ORG:${c.name}`);
    expect(lines).toContain(`FN:${director.name}\\, ${c.name}`);
    expect(lines).toContain("N:Pathak;Jai;Santosh;;");
    expect(lines).toContain(`TEL;TYPE=WORK,CELL,VOICE:+${c.number}`);
    expect(lines).toContain(`EMAIL;TYPE=INTERNET,WORK:${c.email}`);
    expect(lines).toContain(`URL:${site}${c.path}`);
    expect(card).toContain(";Maharashtra;421302;India");
  });
  it("uses CRLF everywhere and keeps lines within 75 bytes", () => {
    const long: Company = { ...swarajya, name: "स्वराज्य ".repeat(20).trim() };
    for (const c of [...companies, long]) {
      const card = vcard(c, site);
      expect(card.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
      for (const line of card.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
    expect(unfold(vcard(long, site))).toContain(`ORG:${long.name}\r\n`);
  });
  it("escapes characters that have a meaning", () => {
    expect(vcard({ ...swarajya, name: "A, B; C\\D\r\nEND:VCARD" }, site)).toContain("ORG:A\\, B\\; C\\\\D\\nEND:VCARD\r\n");
  });
  it("is served as text/vcard at the address the pages link to", async () => {
    expect(generateStaticParams().map(({ file }) => `/contacts/${file}`)).toEqual(companies.map(vcardPath));
    const get = (file: string) => GET(new Request(site), { params: Promise.resolve({ file }) });
    const found = await get("swarajya-industries.vcf");
    expect(found.headers.get("content-type")).toBe("text/vcard; charset=utf-8");
    expect(await found.text()).toContain(swarajya.email);
    expect((await get("nobody.vcf")).status).toBe(404);
  });
});
