// Draws the three company marks and writes components/brand/marks.ts and public/logos/*.svg.
// One family: a crescent, a monogram cut from the site's display face, and an accent that tells the companies apart.
//   Jaisan India     three petals, one for each company
//   Swarajya         a fan of five petals
//   Parashar         colour released as dots, from red to violet
// Also writes public/logos/*.png for places that need pixels, and the site icons from a bolder cut of the Jaisan mark.
// Usage: node scripts/build-logos.mjs
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import sharp from "sharp";

const file = await readFile(new URL("../lib/og/fonts/Newsreader-Regular.ttf", import.meta.url));
const font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const n = (v) => +v.toFixed(2);
const rad = (deg) => (deg * Math.PI) / 180;

/** The space between two circles, opening to the right. */
function crescent(cx, cy, R, dx, dy, r) {
  const d = Math.hypot(dx, dy), a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(R * R - a * a), ux = dx / d, uy = dy / d;
  const top = [cx + a * ux - h * uy, cy + a * uy + h * ux], end = [cx + a * ux + h * uy, cy + a * uy - h * ux];
  return `M${n(top[0])} ${n(top[1])}A${R} ${R} 0 1 1 ${n(end[0])} ${n(end[1])}A${r} ${r} 0 1 0 ${n(top[0])} ${n(top[1])}Z`;
}

/** Letters centred on a point, with cap height `height`. */
function letters(text, cx, cy, height, track = 0) {
  const scale = height / font.charToGlyph("I").getBoundingBox().y2;
  const draw = (x0, y0) => { let x = x0; return [...text].map((c) => { const g = font.charToGlyph(c), p = g.getPath(x, y0, scale * font.unitsPerEm); x += (g.advanceWidth + track) * scale; return p; }); };
  const boxes = draw(0, 0).map((p) => p.getBoundingBox());
  const mid = (lo, hi) => (Math.min(...boxes.map((b) => b[lo])) + Math.max(...boxes.map((b) => b[hi]))) / 2;
  return draw(cx - mid("x1", "x2"), cy - mid("y1", "y2")).map((p) => p.toPathData(2)).join("");
}

function petal(px, py, angle, gap, length, w) {
  const at = (x, y) => { const c = Math.cos(rad(angle)), s = Math.sin(rad(angle)), v = y - gap; return `${n(px + x * c - v * s)} ${n(py + x * s + v * c)}`; };
  const shoulder = -length + w * 0.42;
  return `M${at(0, 0)}C${at(-w * 0.35, -length * 0.28)} ${at(-w * 0.62, -length * 0.55)} ${at(-w * 0.5, shoulder)}A${n(w / 2)} ${n(w / 2)} 0 0 1 ${at(w * 0.5, shoulder)}C${at(w * 0.62, -length * 0.55)} ${at(w * 0.35, -length * 0.28)} ${at(0, 0)}Z`;
}
const fan = (px, py, petals) => petals.map(([angle, length, width, fill]) => ({ d: petal(px, py, angle, 3.5, length, width), fill }));

const dot = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0Z`;
const spectrum = ["#E8362B", "#F57C00", "#FBC02D", "#7CB342", "#00A08A", "#1E88E5", "#7E57C2"];
const dots = spectrum.flatMap((fill, i) => {
  const angle = -57 + i * 19, ring = (r, size, turn = 0) => dot(43 + Math.cos(rad(angle + turn)) * r, 48 + Math.sin(rad(angle + turn)) * r, size);
  return [{ d: ring(33.5, 4.3) + ring(49, 1.9) + (i < 6 ? ring(42, 3, 9.5) : ""), fill }];
});

const ring = crescent(46, 48, 44, 7, -1, 41);
const marks = {
  jaisan: { from: "#FF7A1A", to: "#D9340A", ring, letter: letters("JI", 36.5, 48, 37, 14), weight: 1.6, accents: fan(55.5, 54.5, [[22, 33.5, 12, "#FFB938"], [58, 36.5, 12.6, "#FF9A1F"], [94, 33.5, 12, "#F9760F"]]) },
  swarajya: { from: "#FF9A1F", to: "#E65100", ring, letter: letters("S", 34.5, 48, 44), weight: 2, accents: fan(53, 54, [[14, 35, 8.6, "#FFC64A"], [40, 38, 9.2, "#FFB02E"], [66, 41, 9.4, "#FF9A1F"], [92, 38, 9.2, "#F98410"], [118, 35, 8.6, "#EF6C00"]]) },
  parashar: { from: "#FF5A1F", to: "#B5122E", ring, letter: letters("P", 38.5, 48, 40), weight: 2, accents: dots },
};

await writeFile(new URL("../components/brand/marks.ts", import.meta.url), `// Written by scripts/build-logos.mjs. Change the script, not this file.
export type MarkShape = { from: string; to: string; ring: string; letter: string; weight: number; accents: { d: string; fill: string }[] };

export const marks: Record<"jaisan" | "swarajya" | "parashar", MarkShape> = ${JSON.stringify(marks, null, 1)};
`);

const gradient = ({ from, to }) => `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="8" y1="6" x2="80" y2="92"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>`;
const paths = (m, { ring = true, weight = m.weight, accents = m.accents } = {}) => `${ring ? `<path d="${m.ring}" fill="url(#g)"/>` : ""}<path d="${m.letter}" fill="url(#g)" stroke="url(#g)" stroke-width="${weight}" stroke-linejoin="round"/>${accents.map((a) => `<path d="${a.d}" fill="${a.fill}"/>`).join("")}`;

for (const [name, m] of Object.entries(marks)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">${gradient(m)}${paths(m)}</svg>\n`;
  await writeFile(new URL(`../public/logos/${name}.svg`, import.meta.url), svg);
  await sharp(Buffer.from(svg), { density: 384 }).resize(512, 512).png({ compressionLevel: 9 }).toFile(at(`../public/logos/${name}.png`));
}

// At 16 pixels the crescent turns to noise, so the icons keep only the letters and the petals, larger and heavier.
const bold = { ...marks.jaisan, from: "#FF8B2E", to: "#F2480C", letter: letters("JI", 31, 49, 47, 20), accents: fan(55, 58, [[24, 40, 15.5, "#FFB938"], [59, 43, 16.5, "#FF9A1F"], [98, 39, 15.5, "#F9760F"]]) };
const icon = (size, radius, weight = 3.4) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">${gradient(bold)}<rect width="96" height="96" rx="${radius}" fill="#141210"/><g transform="translate(48 48) scale(.86) translate(-54 -48)">${paths(bold, { ring: false, weight })}</g></svg>`), { density: Math.max(72, size * 0.75) }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
await writeFile(at("../app/icon.png"), await icon(512, 21));
await writeFile(at("../app/apple-icon.png"), await icon(180, 0));

// An .ico file can hold a PNG: a 6 byte header, one 16 byte entry, then the image.
const png = await icon(48, 10, 4.4), head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
head.writeUInt8(48, 6); head.writeUInt8(48, 7);
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
await writeFile(at("../app/favicon.ico"), Buffer.concat([head, png]));
console.log("Marks, logo pictures and icons written.");
