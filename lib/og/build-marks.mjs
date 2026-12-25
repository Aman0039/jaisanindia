// Redraws the Devanagari marks used by the icons and social images.
// The image renderer cannot shape Devanagari, so the marks are drawn by a browser and stored as PNG.
// Usage, with the site running: node lib/og/build-marks.mjs
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";

const INK = "#141210", SAFFRON = "#FF6B00";
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(process.env.BASE_URL ?? "http://localhost:3000", { waitUntil: "networkidle" });
const fontName = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--font-tiro"));

async function draw({ text, width, height, fontSize, color, background = "transparent", radius = 0, shift = 0 }) {
  await page.setViewportSize({ width, height });
  await page.evaluate(async (o) => {
    document.documentElement.style.background = "transparent";
    document.body.style.cssText = "margin:0;background:transparent";
    const box = document.createElement("div"), word = document.createElement("span");
    box.style.cssText = `width:${o.width}px;height:${o.height}px;display:grid;place-items:center;overflow:hidden;background:${o.background};border-radius:${o.radius}px`;
    word.style.cssText = `font:400 ${o.fontSize}px/1.4 ${o.fontName};color:${o.color};white-space:nowrap;transform:translateY(${o.shift}px)`;
    word.lang = "mr";
    word.textContent = o.text;
    box.append(word);
    document.body.replaceChildren(box);
    await document.fonts.load(`${o.fontSize}px ${o.fontName}`, o.text);
    await document.fonts.ready;
  }, { text, width, height, fontSize, color, background, radius, shift, fontName });
  return page.screenshot({ omitBackground: true });
}

const word = { text: "स्वराज्य", width: 900, height: 340, fontSize: 250 };
await writeFile("lib/og/mark-ink.png", await draw({ ...word, color: INK }));
await writeFile("lib/og/mark-white.png", await draw({ ...word, color: "#FFFFFF" }));

const icon = (size, radius) => draw({ text: "स्व", width: size, height: size, fontSize: size * 0.62, color: INK, background: SAFFRON, radius, shift: size * 0.03 });
await writeFile("app/icon.png", await icon(512, 116));
await writeFile("app/apple-icon.png", await icon(180, 0));

// An .ico file can hold a PNG: a 6 byte header, one 16 byte entry, then the image.
const png = await icon(48, 11);
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
head.writeUInt8(48, 6); head.writeUInt8(48, 7);
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
await writeFile(process.env.FAVICON_OUT ?? "app/favicon.ico", Buffer.concat([head, png]));
await browser.close();
