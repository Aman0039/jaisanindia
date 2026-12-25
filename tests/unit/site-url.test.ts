import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_URL, resolveSiteUrl } from "@/lib/site-url";

const vercel = { onVercel: "1", vercelDomain: "jaisan.vercel.app" };

describe("resolveSiteUrl", () => {
  it("uses the setting, without a slash at the end", () => {
    expect(resolveSiteUrl({ ...vercel, configured: "https://example.com/" })).toBe("https://example.com");
    expect(resolveSiteUrl({ configured: " example.com " })).toBe("https://example.com");
  });
  it("survives an empty or mistyped setting", () => {
    for (const configured of [undefined, "", "  ", "https://", "not an address", "ftp://example.com"]) {
      expect(resolveSiteUrl({ configured })).toBe(DEFAULT_SITE_URL);
      expect(resolveSiteUrl({ ...vercel, vercelDomain: "new-name.vercel.app", configured })).toBe("https://new-name.vercel.app");
    }
  });
  it("allows localhost on a computer but never on Vercel", () => {
    expect(resolveSiteUrl({ configured: "http://localhost:3000" })).toBe("http://localhost:3000");
    for (const configured of ["http://localhost:3000", "localhost:3000", "http://127.0.0.1:3000"]) expect(resolveSiteUrl({ ...vercel, configured })).toBe("https://jaisan.vercel.app");
  });
});
