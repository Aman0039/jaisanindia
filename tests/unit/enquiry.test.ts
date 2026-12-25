import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { companies, getCompany } from "@/content/companies";
import { enquiryEmail } from "@/lib/email/enquiry-email";
import { emailConfig, recipientOf } from "@/lib/email/send";
import { companyFromLink, MAX_SHADES } from "@/lib/enquiry/options";
import { allowRequest, resetRateLimit } from "@/lib/enquiry/rate-limit";
import { check, contactSchema, sampleSchema, type ContactEnquiry, type SampleEnquiry } from "@/lib/enquiry/schema";
import { submitEnquiry } from "@/lib/enquiry/submit";
import { cutForLink, mailtoFor, summarise, whatsappFor } from "@/lib/enquiry/summary";
import { SHORTLIST_LIMIT } from "@/lib/shortlist";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({ Resend: class { emails = { send }; } }));

const sample: SampleEnquiry = {
  kind: "sample", sendTo: "jaisan", product: "colour-masterbatch", shades: ["SWJ-101", "SWJ-604"], reference: "Pantone 021 C",
  polymer: "PP", process: "Injection moulding", endUse: "Bottle caps", quantity: "Trial only", foodContact: true, outdoor: false,
  name: "Asha Rao", company: "Test Plastics", email: "asha@example.com", phone: "+91 98765 43210", city: "Pune", country: "India", message: "", consent: true,
  website: "", elapsed: 20_000,
};
const contact: ContactEnquiry = { kind: "contact", sendTo: "jaisan", topic: "datasheet", product: "black-masterbatch", name: "Asha Rao", company: "", email: "asha@example.com", phone: "", message: "Please send the pipe grade sheet.", consent: true, website: "", elapsed: 20_000 };

const configure = () => {
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("ENQUIRY_FROM_EMAIL", "Website <web@example.com>");
};

beforeEach(() => {
  resetRateLimit();
  send.mockReset().mockResolvedValue({ data: { id: "1" }, error: null });
  for (const name of ["RESEND_API_KEY", "ENQUIRY_TO_EMAIL", "ENQUIRY_FROM_EMAIL"]) vi.stubEnv(name, "");
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("schema", () => {
  it("accepts complete enquiries", () => {
    expect(check(sampleSchema, sample)).toEqual({});
    expect(check(contactSchema, contact)).toEqual({});
  });
  it("gives one message per missing field", () => {
    const errors = check(sampleSchema, { ...sample, product: "", endUse: " ", email: "", consent: false });
    expect(Object.keys(errors).sort()).toEqual(["consent", "email", "endUse", "product"]);
    expect(errors.email).toBe("Enter your email address");
  });
  it("rejects bad email, phone, unknown shades and long text", () => {
    expect(check(sampleSchema, { ...sample, email: "asha@", phone: "12", shades: ["SWJ-000"], message: "x".repeat(2001) })).toMatchObject({ email: expect.any(String), phone: expect.any(String), shades: expect.any(String), message: expect.any(String) });
  });
  it("rejects line breaks in single-line fields", () => {
    expect(check(sampleSchema, { ...sample, company: "Acme\r\nBcc: victim@example.com" })).toHaveProperty("company");
    expect(check(contactSchema, { ...contact, email: "a@example.com\nBcc: b@example.com" })).toHaveProperty("email");
  });
  it("allows as many shades as the shortlist holds", () => expect(MAX_SHADES).toBe(SHORTLIST_LIMIT));
});

describe("submission", () => {
  it("says demo and sends nothing when email is not set up", async () => {
    expect(await submitEnquiry(sample, "ip")).toEqual({ status: "demo" });
    expect(send).not.toHaveBeenCalled();
  });
  it("stays in demo mode when one variable is missing", async () => {
    configure();
    vi.stubEnv("ENQUIRY_FROM_EMAIL", " ");
    expect(emailConfig()).toBeNull();
    expect(await submitEnquiry(sample, "ip")).toEqual({ status: "demo" });
  });
  it("sends with reply-to set to the visitor", async () => {
    configure();
    expect(await submitEnquiry(sample, "ip")).toEqual({ status: "sent" });
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: getCompany("jaisan").email, from: "Website <web@example.com>", replyTo: "asha@example.com", subject: "Sample request for Jaisan India: Colour Masterbatch, Test Plastics" }));
  });
  it("reports failure without logging personal data", async () => {
    configure();
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    send.mockResolvedValueOnce({ data: null, error: { name: "validation_error", message: "bad address asha@example.com" } });
    expect(await submitEnquiry(sample, "ip")).toEqual({ status: "failed" });
    send.mockRejectedValueOnce(new Error("could not reach asha@example.com"));
    expect(await submitEnquiry(sample, "ip")).toEqual({ status: "failed" });
    expect(JSON.stringify(log.mock.calls)).not.toContain("asha");
  });
  it("blocks the honeypot and forms filled too fast", async () => {
    configure();
    expect(await submitEnquiry({ ...sample, website: "http://spam.example" }, "ip")).toEqual({ status: "blocked" });
    expect(await submitEnquiry({ ...sample, elapsed: 400 }, "ip")).toEqual({ status: "blocked" });
    expect(send).not.toHaveBeenCalled();
  });
  it("returns field errors for bad input", async () => {
    expect(await submitEnquiry({ ...contact, message: "" }, "ip")).toEqual({ status: "invalid", errors: { message: "Write a short message" } });
    expect(await submitEnquiry(null, "ip")).toMatchObject({ status: "invalid" });
  });
  it("limits one visitor without affecting another", async () => {
    configure();
    for (let i = 0; i < 5; i++) expect(await submitEnquiry(contact, "a")).toEqual({ status: "sent" });
    expect(await submitEnquiry(contact, "a")).toEqual({ status: "limited" });
    expect(await submitEnquiry(contact, "b")).toEqual({ status: "sent" });
    expect(send).toHaveBeenCalledTimes(6);
  });
  it("lets a visitor back in after the window", () => {
    for (let i = 0; i < 5; i++) allowRequest("c", 0);
    expect(allowRequest("c", 1000)).toBe(false);
    expect(allowRequest("c", 10 * 60 * 1000 + 1)).toBe(true);
  });
});

describe("company routing", () => {
  it.each(companies.map((c) => [c.id, c] as const))("sends an enquiry for %s to that company and names it", async (id, company) => {
    configure();
    expect(await submitEnquiry({ ...contact, sendTo: id }, id)).toEqual({ status: "sent" });
    const mail = send.mock.calls[0][0];
    expect(mail.to).toBe(company.email);
    expect(mail.subject).toBe(`Enquiry for ${company.name}: A data sheet, Asha Rao`);
    expect(mail.text).toContain(company.name);
    expect(mail.html).toContain(company.name);
  });
  it("goes to the lead company when none was named", async () => {
    configure();
    const { sendTo, ...rest } = contact;
    void sendTo;
    expect(await submitEnquiry(rest, "ip")).toEqual({ status: "sent" });
    expect(send.mock.calls[0][0].to).toBe(getCompany("jaisan").email);
  });
  it("refuses an unknown company, and an address in place of one", async () => {
    configure();
    for (const sendTo of ["acme", "", "thief@example.com", "__proto__", null, ["jaisan"]]) expect(await submitEnquiry({ ...contact, sendTo }, "ip")).toMatchObject({ status: "invalid", errors: { sendTo: expect.any(String) } });
    expect(send).not.toHaveBeenCalled();
  });
  it("ignores any address sent by the browser", async () => {
    configure();
    await submitEnquiry({ ...contact, sendTo: "swarajya", to: "thief@example.com", override: "thief@example.com" }, "ip");
    expect(JSON.stringify(send.mock.calls)).not.toContain("thief");
    expect(send.mock.calls[0][0].to).toBe(getCompany("swarajya").email);
  });
  it("lets ENQUIRY_TO_EMAIL receive everything", async () => {
    configure();
    vi.stubEnv("ENQUIRY_TO_EMAIL", " test@example.com ");
    for (const { id } of companies) await submitEnquiry({ ...sample, sendTo: id }, "ip");
    expect(send.mock.calls.map(([mail]) => mail.to)).toEqual(Array(3).fill("test@example.com"));
    expect(send.mock.calls[2][0].subject).toContain("Parashar Colour Chem Industries");
  });
  it("needs only the key and the sender", () => {
    expect(emailConfig({ RESEND_API_KEY: "k", ENQUIRY_FROM_EMAIL: "f" })).toEqual({ apiKey: "k", from: "f" });
    expect(emailConfig({ RESEND_API_KEY: "k", ENQUIRY_TO_EMAIL: "t" })).toBeNull();
    expect(recipientOf({ ...contact, sendTo: "parashar" }, { apiKey: "k", from: "f" })).toBe(getCompany("parashar").email);
  });
  it("reads the company from a link by id or slug", () => {
    expect(["swarajya", "parashar-colour-chem", "acme", ""].map(companyFromLink)).toEqual(["swarajya", "parashar", "", ""]);
  });
});

describe("whatsapp", () => {
  const textOf = (link: string) => new URL(link).searchParams.get("text")!;
  it("opens a chat with the chosen company, message ready", () => {
    const link = whatsappFor({ ...contact, sendTo: "parashar", message: "5% & more?\nRange #2 + रंग" });
    expect(link.startsWith(`https://wa.me/${getCompany("parashar").number}?text=`)).toBe(true);
    expect(textOf(link)).toMatch(/^Enquiry from the website\n\nTopic: A data sheet\n/);
    expect(textOf(link)).toContain("5% & more?\nRange #2 + रंग");
    expect(link.match(/[?&#]/g)).toHaveLength(1);
  });
  it("stays a usable length for any script and never splits a character", () => {
    for (const filler of ["a", "रंग", "\u{1F3A8}", "\uD83C"]) {
      const link = whatsappFor({ ...contact, message: filler.repeat(Math.floor(2000 / filler.length)) });
      expect(link.length).toBeLessThan(3100);
      expect(textOf(link)).not.toMatch(/\p{Cs}/u);
      if (filler !== "a") expect(textOf(link).endsWith("...")).toBe(true);
    }
  });
  it("marks a cut and leaves short text alone", () => {
    expect(cutForLink("abcdef", 4)).toBe("abcd...");
    expect(cutForLink("abcd", 4)).toBe("abcd");
    expect(cutForLink("रंग", 9)).toBe("र...");
  });
});

describe("email", () => {
  it("escapes what the visitor typed", () => {
    const { html, text } = enquiryEmail({ ...contact, message: `<img src=x onerror="alert(1)">\nsecond line` });
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;<br>second line");
    expect(html).not.toContain("<img");
    expect(text).toContain("second line");
  });
  it("keeps the subject on one line", () => {
    const { subject } = enquiryEmail({ ...contact, company: "Acme\r\nBcc: victim@example.com" });
    expect(subject).not.toMatch(/[\r\n]/);
    expect(enquiryEmail({ ...sample, sendTo: "swarajya", company: "Acme\u2028\u0000Bcc: x@example.com" }).subject).toBe("Sample request for Swarajya Industries: Colour Masterbatch, Acme Bcc: x@example.com");
  });
  it("leaves out empty answers and names the shades", () => {
    const rows = summarise(sample);
    expect(rows.some((r) => r.label === "Message")).toBe(false);
    expect(rows.find((r) => r.label === "Shades")?.value).toBe("Swarajya Saffron (SWJ-101), Arabian Sea (SWJ-604)");
  });
  it("cuts a long message without breaking an emoji", () => {
    for (let n = 1380; n < 1400; n++) expect(() => mailtoFor({ ...contact, message: "a".repeat(n) + "\u{1F3A8}".repeat(120) })).not.toThrow();
  });

  it("builds a usable mail link", () => {
    const link = mailtoFor({ ...contact, sendTo: "swarajya", message: "a & b?" });
    expect(link.startsWith(`mailto:${getCompany("swarajya").email}?subject=`)).toBe(true);
    expect(decodeURIComponent(link)).toContain("a & b?");
  });
});
