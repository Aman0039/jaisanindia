// Paths have no leading slash ("." is home), because Git Bash rewrites them.
// Usage: node scripts/shot.mjs <path> <outfile-prefix> [--full] [--mobile] [--reduced] [--scroll=0.5] [--wait=1200]
// Screenshots the running site (BASE_URL, default http://localhost:3000) and prints console errors.
import { chromium } from "@playwright/test";
const [rawPath = ".", out = "shot", ...flags] = process.argv.slice(2);
const path = rawPath === "." ? "/" : `/${rawPath.replace(/^\//, "")}`;
const has = (f) => flags.includes(`--${f}`);
const val = (f, d) => Number(flags.find((x) => x.startsWith(`--${f}=`))?.split("=")[1] ?? d);
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: has("mobile") ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: has("mobile"), hasTouch: has("mobile"), reducedMotion: has("reduced") ? "reduce" : "no-preference" });
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) console.log(`[${m.type()}]`, m.text().slice(0, 400)); });
page.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 400)));
await page.goto((process.env.BASE_URL ?? "http://localhost:3000") + path, { waitUntil: "load" });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
if (overflow > 0) console.log(`[layout] page is ${overflow}px wider than the screen`);
if (has("full")) {
  // Walk down the page first so lazy images load and scroll reveals fire.
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.6) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 180)); } scrollTo({ top: 0, behavior: "instant" }); });
}
const at = val("scroll", -1);
if (at >= 0) await page.evaluate((f) => scrollTo({ top: f <= 1 ? f * (document.body.scrollHeight - innerHeight) : f, behavior: "instant" }), at);
await page.waitForTimeout(val("wait", 1200));
await page.screenshot({ path: `${out}.png`, fullPage: has("full") });
await browser.close();
