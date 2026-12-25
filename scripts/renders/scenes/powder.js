import * as THREE from "three";
import { Studio, V, lin, rng, xf } from "../engine/studio.js";

/** Smooth value noise with an integer lattice, for shaping powder on the CPU. */
function noise2(seed) {
  const h = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
  };
}

/** Height field mesh. `height(x, z)` in scene units, `colour(x, z, y)` optional linear RGB. */
function field(width, depth, nx, nz, height, colour, cz = 0) {
  const g = new THREE.PlaneGeometry(width, depth, nx, nz).rotateX(-Math.PI / 2).translate(0, 0, cz), p = g.attributes.position;
  const col = colour ? new Float32Array(p.count * 3) : null;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = height(x, z); p.setY(i, y); if (col) col.set(colour(x, z, y), i * 3); }
  if (col) g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** A crumb of clumped powder. */
function crumb(seed) {
  const g = new THREE.IcosahedronGeometry(1, 3), n = noise2(seed), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 0.75 + 0.5 * n(v.x * 1.7 + 9 + v.z, v.y * 1.7 + 5 - v.z); p.setXYZ(i, v.x * k, v.y * k * 0.8, v.z * k); }
  g.computeVertexNormals();
  return g;
}

/** Cone of powder at its angle of repose: rounded tip, slumped flanks and a thin skirt at the foot. */
function heap({ x: cx, z: cz, r, h, seed, tip = 0.13 }) {
  const n = noise2(seed), m = noise2(seed + 5), edge = noise2(seed + 9);
  return (x, z) => {
    const dx = x - cx, dz = z - cz, a = Math.atan2(dz, dx), len = Math.hypot(dx, dz);
    if (len > r * 1.7) return 0;
    const warp = (m(x * 0.7 + 50, z * 0.7 + 50) - 0.5) * 0.2 + (edge(x * 3.1 + 70, z * 3.1 + 70) - 0.5) * 0.06 + (edge(x * 10 + 170, z * 10 + 170) - 0.5) * 0.03;
    const wob = 1 + 0.1 * Math.sin(a * 2 + seed) + 0.05 * Math.sin(a * 5 + seed * 2), d = len / (r * wob) + warp * Math.min(1, len / (r * 0.35));
    const t = 1 - (Math.sqrt(d * d + tip * tip) - tip * 0.35), slope = 0.5 * (t + Math.sqrt(t * t + 0.006)) - 0.012;
    if (slope <= 0) return 0;
    const run = n(a * 5 + 40, d * 1.8 + seed) - 0.5;
    return h * slope * (1 + run * 0.16 * Math.min(1, d * 3) * Math.max(0, 1.1 - d));
  };
}

/** A round-ended scoop drawn through the powder, leaving a crisp lip. */
const scoop = ({ x: cx, z: cz, dir, len, r, floor, rise, seed }) => {
  const n = noise2(seed), cs = Math.cos(dir), sn = Math.sin(dir);
  return (x, z) => {
    const u = (x - cx) * cs + (z - cz) * sn, across = -(x - cx) * sn + (z - cz) * cs, s = Math.max(0, Math.min(len, u)), w = Math.hypot(across, u - s) * (1 + 0.05 * (n(x * 2.6 + 40, z * 2.6 + 40) - 0.5));
    return floor + rise * s + (w * w) / r;
  };
};

const grainy = (seed, amp, coarse = 1.6) => { const a = noise2(seed), b = noise2(seed + 1), c = noise2(seed + 2); return (x, z) => amp * ((a(x * 5 + 99, z * 5 + 99) - 0.5) * coarse + (b(x * 14 + 99, z * 14 + 99) - 0.5) * 0.9 + (c(x * 36 + 99, z * 36 + 99) - 0.5) * 0.7); };

function scatter(s, surface, { count, spread, seed, mat, size = [0.015, 0.075], centre = [0, 0] }) {
  const rand = rng(seed), shapes = [1, 2, 3, 4].map((k) => crumb(k + seed)), lots = shapes.map(() => []);
  for (let i = 0; i < count; i++) {
    const a = rand() * 6.283, d = spread[0] + (spread[1] - spread[0]) * Math.pow(rand(), 0.8), x = centre[0] + Math.cos(a) * d, z = centre[1] + Math.sin(a) * d;
    const k = size[0] + (size[1] - size[0]) * Math.pow(rand(), 5);
    lots[i % 4].push(xf([x, surface(x, z) + k * 0.25, z], [rand() * 6, rand() * 6, rand() * 6], k));
  }
  shapes.forEach((g, i) => s.add(g, mat, lots[i]));
}

export function organicPigments() {
  const s = new Studio(), colour = [0.56, 0.03, 0.17];
  const main = heap({ x: 0.2, z: -0.6, r: 5.6, h: 4.1, seed: 3 }), side = heap({ x: -4.6, z: 1.5, r: 2.5, h: 1.25, seed: 8 }), low = heap({ x: 4.9, z: 2.0, r: 2.1, h: 0.85, seed: 14 });
  const cut = scoop({ x: 0.75, z: 0.35, dir: 1.15, len: 6, r: 1.5, floor: 1.6, rise: -0.4, seed: 12 }), g = grainy(4, 0.045, 0.6), roll = noise2(77);
  const y = (x, z) => { const a = main(x, z), b = side(x, z), c = low(x, z), k = 5; const far = Math.min(1, Math.max(0, (z + 10) / 5)); const pile = Math.log(Math.exp(k * a) + Math.exp(k * b) + Math.exp(k * c) - 2) / k; return Math.min(pile, cut(x, z)) + (g(x, z) + 0.4 * roll(x * 0.35 + 30, z * 0.35 + 30)) * far; };
  s.add(field(22, 20, 1400, 1270, y, null, -2.5), { color: colour, coat: 0, bumpScale: 34, bump: 0.42, mottle: 0.12 });
  s.backdrop(colour, { back: -15, radius: 8, y: -0.02, front: -9, coat: 0 });
  scatter(s, y, { count: 4200, spread: [0.6, 8], seed: 5, mat: { color: colour, coat: 0 }, size: [0.008, 0.045] });
  s.camera({ eye: [0, 5.8, 13.6], target: [0.1, 1.45, 0], fov: 32, focus: [0, 2, 1.4], aperture: 0.13 });
  s.env = { top: [0.36, 0.33, 0.38], mid: [0.26, 0.22, 0.26], low: [0.1, 0.05, 0.07] };
  s.light({ pos: [-14, 8.5, 1.5], target: [0, 1, 0], w: 5, h: 5, power: 42, soft: 0.5, color: "#fff3ec" });
  s.light({ pos: [10, 7, 10], target: [0, 1, 0], w: 9, h: 9, power: 2.2, soft: 0.7, color: "#ffe3f4" });
  s.grade = { spp: 96, exposure: 1.05, contrast: 0.22 };
  return s;
}

export function inorganicPigments() {
  const s = new Studio(), ground = lin("#c9bcac");
  const piles = [[{ x: -3.5, z: 0.7, r: 2.7, h: 2.3, seed: 21 }, "#9c2a17"], [{ x: 0.35, z: -2.2, r: 3.3, h: 3.0, seed: 34 }, "#d8901a"], [{ x: 3.45, z: 1.1, r: 2.5, h: 2.1, seed: 55 }, "#1c2fb4"]].map(([o, c]) => ({ o, f: heap(o), c: lin(c) }));
    s.backdrop(ground, { back: -17, radius: 9, coat: 0 });
  piles.forEach(({ o, f, c }, i) => {
    const g = grainy(60 + i * 9, 0.04), y = (x, z) => { const b = f(x + o.x, z + o.z) - 0.012; return b > 0 ? b + g(x + 9, z + 9) * Math.min(1, b * 5) : -0.05; };
    const mat = { color: c, coat: 0, bumpScale: 26, bump: 0.22, mottle: 0.1 };
    s.add(field(o.r * 3.1, o.r * 3.1, 760, 760, y), mat, xf([o.x, 0, o.z]));
    const here = (x, z) => Math.max(0, f(x, z));
    scatter(s, here, { count: 900, spread: [o.r * 0.25, o.r * 1.1], seed: 80 + i, mat: { color: c, coat: 0 }, centre: [o.x, o.z], size: [0.012, 0.06] });
    scatter(s, here, { count: 1500, spread: [o.r * 0.95, o.r * 1.5], seed: 90 + i, mat: { color: c, coat: 0 }, centre: [o.x, o.z], size: [0.006, 0.04] });
  });
  s.camera({ eye: [0, 5.4, 12.4], target: [0.05, 1.05, -0.2], fov: 31, focus: [0, 1, 1.0], aperture: 0.12 });
  s.env = { top: [0.6, 0.6, 0.63], mid: [0.5, 0.49, 0.5], low: [0.12, 0.11, 0.1] };
  s.light({ pos: [-14, 7.5, 3], target: [0, 0.8, 0], w: 5, h: 5, power: 34, soft: 0.5, color: "#fff4e6" });
  s.light({ pos: [10, 7, 9], target: [0, 1, 0], w: 9, h: 9, power: 1.4, soft: 0.7 });
  s.grade = { spp: 96, exposure: 1.14, contrast: 0.18 };
  return s;
}
