import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { enquiryEmail } from "@/lib/email/enquiry-email";
import { emailConfig } from "@/lib/email/send";
import { MAX_SHADES } from "@/lib/enquiry/options";
import { allowRequest, resetRateLimit } from "@/lib/enquiry/rate-limit";
import { check, contactSchema, sampleSchema, type ContactEnquiry, type SampleEnquiry } from "@/lib/enquiry/schema";
import { submitEnquiry } from "@/lib/enquiry/submit";
import { mailtoFor, summarise } from "@/lib/enquiry/summary";
import { SHORTLIST_LIMIT } from "@/lib/shortlist";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({ Resend: class { emails = { send }; } }));

const sample: SampleEnquiry = {
  kind: "sample", product: "colour-masterbatch", shades: ["SWJ-101", "SWJ-604"], reference: "Pantone 021 C",
  polymer: "PP", process: "Injection moulding", endUse: "Bottle caps", quantity: "Trial only", foodContact: true, outdoor: false,
  name: "Asha Rao", company: "Test Plastics", email: "asha@example.com", phone: "+91 98765 43210", city: "Pune", country: "India", message: "", consent: true,
  website: "", elapsed: 20_000,
};
const contact: ContactEnquiry = { kind: "contact", topic: "datasheet", product: "black-masterbatch", name: "Asha Rao", company: "", email: "asha@example.com", phone: "", message: "Please send the pipe grade sheet.", consent: true, website: "", elapsed: 20_000 };

const configure = () => {
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("ENQUIRY_TO_EMAIL", "sales@example.com");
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
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: "sales@example.com", from: "Website <web@example.com>", replyTo: "asha@example.com", subject: "Sample request: Colour Masterbatch, Test Plastics" }));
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
  });
  it("leaves out empty answers and names the shades", () => {
    const rows = summarise(sample);
    expect(rows.some((r) => r.label === "Message")).toBe(false);
    expect(rows.find((r) => r.label === "Shades")?.value).toBe("Swarajya Saffron (SWJ-101), Arabian Sea (SWJ-604)");
  });
  it("cuts a long message without breaking an emoji", () => {
    for (let n = 1380; n < 1400; n++) expect(() => mailtoFor({ ...contact, message: "a".repeat(n) + "\u{1F3A8}".repeat(120) }, "sales@example.com")).not.toThrow();
  });

  it("builds a usable mail link", () => {
    const link = mailtoFor({ ...contact, message: "a & b?" }, "sales@example.com");
    expect(link.startsWith("mailto:sales@example.com?subject=")).toBe(true);
    expect(decodeURIComponent(link)).toContain("a & b?");
  });
});
