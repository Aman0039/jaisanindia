// Renders the site's still images with a small WebGPU path tracer running in Chromium.
// Usage: node scripts/renders/render.mjs [name...] [--draft] [--spp=2] [--scale=0.5] [--out=dir] [--regrade] [--verbose]
//   --draft    small and quick, for checking composition
//   --regrade  reuse the last light data and only redo exposure, contrast and WebP
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { grade } from "./grade.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../..");
const args = process.argv.slice(2), names = args.filter((a) => !a.startsWith("--"));
const flag = (f) => args.includes(`--${f}`);
const value = (f, d) => args.find((a) => a.startsWith(`--${f}=`))?.slice(f.length + 3) ?? d;
const outDir = path.resolve(value("out", path.join(root, "public/renders"))), cache = path.join(tmpdir(), "swarajya-renders");
const scale = Number(value("scale", flag("draft") ? 0.4 : 1)), sppScale = Number(value("spp", flag("draft") ? 0.25 : 1));
const mime = { ".html": "text/html", ".js": "text/javascript", ".wgsl": "text/plain" };

await mkdir(outDir, { recursive: true }); await mkdir(cache, { recursive: true });
const finish = async (name, meta) => {
  const raw = await readFile(path.join(cache, `${name}.f32`));
  const px = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  const { kb, quality } = await grade(px, meta.width, meta.height, path.join(outDir, `${name}.webp`), meta.grade);
  console.log(`${name}: ${meta.width}x${meta.height}, ${kb} KB at q${quality}. ${meta.info}`);
};

const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const cached = path.join(cache, path.basename(url));
    if (req.method === "GET" && url.startsWith("/cache/")) { const hit = await readFile(cached); return res.end(hit); }
    if (req.method === "PUT") {
      const parts = []; for await (const c of req) parts.push(c);
      await writeFile(cached, Buffer.concat(parts)); return res.end("ok");
    }
    const file = path.join(root, url), allowed = [here, path.join(root, "node_modules/three")];
    if (!allowed.some((dir) => file.startsWith(dir + path.sep))) throw new Error("not served");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": mime[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));

const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--enable-unsafe-webgpu", "--enable-dawn-features=use_dxc,disable_robustness"] });
try {
  const open = async () => {
    const page = await browser.newPage();
    page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && console.log("[page]", m.text().slice(0, 600)));
    if (flag("verbose")) page.on("console", (m) => m.type() === "info" && console.log(m.text()));
    page.on("pageerror", (e) => console.log("[page]", e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/scripts/renders/page.html`);
    await page.waitForFunction(() => window.ready, null, { timeout: 15000 });
    return page;
  };
  const probe = await open(), all = await probe.evaluate(() => window.ready); await probe.close();
  for (const name of names.length ? names : all) {
    if (!all.includes(name)) { console.log(`Unknown scene "${name}". Scenes: ${all.join(", ")}`); process.exitCode = 1; continue; }
    const metaFile = path.join(cache, `${name}.json`), page = await open();
    try {
      let meta;
      if (flag("regrade")) {
        meta = JSON.parse(await readFile(metaFile, "utf8"));
        meta.grade = await page.evaluate((n) => window.gradeOf(n), name);
      } else {
        meta = await page.evaluate(([n, o]) => window.run(n, o), [name, { scale, sppScale }]);
        await writeFile(metaFile, JSON.stringify(meta));
      }
      await finish(name, meta);
    } catch (e) { console.log(`${name}: ${e.message}`); process.exitCode = 1; }
    await page.close();
  }
} finally { await browser.close(); server.close(); }
