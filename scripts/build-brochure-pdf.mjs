// Writes public/swarajya-brochure.pdf from /brochure/print on a running site.
// Usage: node scripts/build-brochure-pdf.mjs
//   BASE_URL  site to print from (default http://localhost:3000)
//   SITE_URL  origin used for links inside the PDF (default: the page's canonical address).
//             While that is still localhost, links to pages are left out, because they would not work for a reader.
import { access, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const out = path.join(publicDir, "swarajya-brochure.pdf");
const draft = `${out}.tmp`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(110_000);

  // Chromium stores WebP and AVIF uncompressed in PDFs but passes JPEG through untouched, so pictures are served as JPEG at print size. Pictures with see-through parts have to stay PNG.
  const missing = [];
  await page.route("**/_next/image*", async (route) => {
    const params = new URL(route.request().url()).searchParams;
    const file = path.join(publicDir, params.get("url") ?? "");
    if (!file.startsWith(publicDir + path.sep)) return route.abort();
    try {
      await access(file);
      const picture = sharp(file).resize({ width: Math.round(Number(params.get("w")) * 2), withoutEnlargement: true });
      const { hasAlpha } = await sharp(file).metadata();
      const body = await (hasAlpha ? picture.png() : picture.jpeg({ quality: 88, mozjpeg: true })).toBuffer();
      return route.fulfill({ body, contentType: hasAlpha ? "image/png" : "image/jpeg" });
    } catch {
      missing.push(params.get("url"));
      return route.abort();
    }
  });

  const response = await page.goto(`${base}/brochure/print`, { waitUntil: "load" });
  if (!response?.ok() || (await page.locator(".bk-print").count()) < 3) throw new Error(`${base}/brochure/print is not the brochure (status ${response?.status()}). Is this site running there? The PDF was left as it was.`);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(async () => {
    document.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((done) => { img.onload = img.onerror = done; }))));
  });

  // Links must lead to the public site, never to the machine that printed the file.
  const offline = await page.evaluate((origin) => {
    const site = origin ?? new URL(document.querySelector('link[rel="canonical"]')?.href ?? location.href).origin;
    const local = /\/\/(localhost|127\.)/.test(site);
    document.documentElement.toggleAttribute("data-offline", local);
    document.querySelectorAll('a[href^="/"]').forEach((a) => (local ? a.removeAttribute("href") : a.setAttribute("href", site + a.getAttribute("href"))));
    return local;
  }, process.env.SITE_URL?.replace(/\/$/, "") ?? null);

  if (missing.length) throw new Error(`Missing pictures: ${[...new Set(missing)].join(", ")}. The PDF was left as it was.`);

  // Written next to the real file first, so a failed run never leaves a broken brochure behind.
  await page.pdf({ path: draft, width: "297mm", height: "210mm", printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
  await rename(draft, out);
  const { size } = await stat(out);
  console.log(`${path.relative(process.cwd(), out)}: ${(size / 1024 / 1024).toFixed(2)} MB`);
  if (offline) console.warn("No public address yet, so links to web pages were left out. Set SITE_URL and run this again before launch.");
} finally {
  await browser.close();
  await rm(draft, { force: true });
}
