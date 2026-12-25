// Writes public/brochures/<Company>-Brochure.pdf (names as in content/companies.ts) from /brochure/<company>/print on a running site.
// Usage: node scripts/build-brochure-pdf.mjs [company...]   (default: all three)
//   BASE_URL  site to print from (default http://localhost:3000)
//   SITE_URL  origin used for links inside the PDF (default https://jaisan.vercel.app)
import { access, mkdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const site = (process.env.SITE_URL ?? "https://jaisan.vercel.app").replace(/\/$/, "");
const names = { "jaisan-india": "Jaisan-India", "swarajya-industries": "Swarajya-Industries", "parashar-colour-chem": "Parashar-Colour-Chem" };
const slugs = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(names);
const unknown = slugs.find((slug) => !names[slug]);
if (unknown) throw new Error(`There is no company "${unknown}". Choose from: ${Object.keys(names).join(", ")}`);
await mkdir(path.join(publicDir, "brochures"), { recursive: true });

const browser = await chromium.launch();
try {
  for (const slug of slugs) await print(slug);
} finally {
  await browser.close();
}

async function print(slug) {
  const out = path.join(publicDir, "brochures", `${names[slug]}-Brochure.pdf`), draft = `${out}.tmp`, address = `${base}/brochure/${slug}/print`;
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

  const response = await page.goto(address, { waitUntil: "load" });
  if (!response?.ok() || (await page.locator(".bk-print").count()) < 3) throw new Error(`${address} is not a brochure (status ${response?.status()}). Is this site running there? The PDF was left as it was.`);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(async () => {
    document.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((done) => { img.onload = img.onerror = done; }))));
  });

  // Links must lead to the public site, never to the machine that printed the file.
  await page.evaluate((origin) => {
    document.querySelectorAll('a[href^="/"]').forEach((a) => a.setAttribute("href", origin + a.getAttribute("href")));
  }, site);

  if (missing.length) throw new Error(`Missing pictures: ${[...new Set(missing)].join(", ")}. The PDF was left as it was.`);

  try {
    // Written next to the real file first, so a failed run never leaves a broken brochure behind.
    await page.pdf({ path: draft, width: "297mm", height: "210mm", printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
    await rename(draft, out);
    const { size } = await stat(out);
    console.log(`${path.relative(process.cwd(), out)}: ${(size / 1024 / 1024).toFixed(2)} MB`);
  } finally {
    await rm(draft, { force: true });
    await page.close();
  }
}
