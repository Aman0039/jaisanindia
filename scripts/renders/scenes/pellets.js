import * as THREE from "three";
import { Studio, lin, rng } from "../engine/studio.js";
import { settled } from "../engine/settle.js";
import { pelletMatrix, pelletSet } from "../engine/pellet.js";

const mixLin = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

/** A bed of settled pellets. `paint(body, rand)` returns the material for each one. */
export async function bed({ paint, glow = 0, width = 30, depth = 26, layers = 3.4, floor, seed = 3, length, under = "#222222" }) {
  const s = new Studio(), set = pelletSet(), rand = rng(seed * 91);
  const count = Math.round((width * depth * layers) / (1.18 * 1.18));
  for (const b of await settled({ count, width, depth, floor, seed, length })) s.add(set[b.id % set.length], paint(b, rand, s), pelletMatrix(b));
  s.add(new THREE.PlaneGeometry(200, 200), { color: under, coat: 0, emit: lin(under).map((c) => c * glow) }, new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, -1.2, 0));
  return s;
}

const dune = (a, b, c) => Object.assign((x, z) => a * Math.sin(x * 0.21 + z * 0.12 + b) + a * 0.6 * Math.sin(z * 0.27 - x * 0.09 + c), { toString: () => `dune ${a} ${b} ${c}` });

const BANDS = ["#ff7a00", "#e8231a", "#d0106a", "#6a2bb8", "#1b49c8", "#008f96", "#12964a", "#ffc400"];

export async function colourMasterbatch() {
  const cols = BANDS.map(lin);
  const s = await bed({
    width: 44, depth: 40, layers: 3, seed: 11, floor: dune(0.9, 0.4, 1.2),
    paint: (b, r) => {
      const { x, z } = b.pos;
      const u = (x * 0.66 - z * 0.4 + 3.6 * Math.sin(z * 0.14 + x * 0.04 + 0.4)) / 2.75 + 3.6 + (r() - 0.5) * 0.34;
      const c = cols[Math.max(0, Math.min(7, Math.floor(u)))], t = 0.88 + r() * 0.2;
      return { color: c.map((v) => v * t), coatRough: 0.2 + r() * 0.1, bumpScale: 2.4, bump: 0.035 };
    },
  });
  s.camera({ eye: [0, 28, 20], target: [0, 2, 0.4], fov: 34, aperture: 0.28 });
  s.env = { top: [0.42, 0.44, 0.48], mid: [0.3, 0.3, 0.32], low: [0.1, 0.1, 0.1] };
  s.light({ pos: [-20, 20, -16], w: 18, h: 14, power: 12, soft: 0.5 });
  s.light({ pos: [22, 16, 10], w: 8, h: 16, power: 3, soft: 0.6 });
  s.grade = { spp: 120, exposure: 1.0, contrast: 0.2 };
  return s;
}

export async function blackMasterbatch() {
  const s = await bed({ width: 30, depth: 28, seed: 21, floor: dune(0.7, 1.4, 0.2), paint: (b, r) => ({ color: [0.006, 0.006, 0.0068], coatRough: 0.13 + r() * 0.1, bumpScale: 2.2, bump: 0.05 }), under: "#050505" });
  s.camera({ eye: [0, 16.5, 16], target: [0, 2.1, 0.2], fov: 31, aperture: 0.28 });
  s.env = { top: [0.2, 0.21, 0.235], mid: [0.13, 0.135, 0.15], low: [0.01, 0.01, 0.01] };
  s.light({ pos: [-6, 18, -22], w: 32, h: 13, power: 8.5, soft: 0.8 });
  s.light({ pos: [21, 13, 4], w: 6, h: 20, power: 5, soft: 0.6, color: "#dfe8ff" });
  s.light({ pos: [-22, 15, 6], w: 12, h: 14, power: 5, soft: 0.8 });
  s.grade = { spp: 150, exposure: 1.5, contrast: 0.08 };
  return s;
}

export async function whiteMasterbatch() {
  const s = await bed({ width: 30, depth: 28, seed: 33, floor: dune(0.8, 2.2, 0.8), paint: (b, r) => ({ color: mixLin([0.86, 0.86, 0.85], [0.9, 0.895, 0.88], r()), coatRough: 0.24 + r() * 0.1, bumpScale: 2.2, bump: 0.04 }), under: "#ddddda" });
  s.camera({ eye: [0, 17, 15.5], target: [0, 2.1, 0.2], fov: 32, aperture: 0.28 });
  s.env = { top: [0.42, 0.435, 0.46], mid: [0.28, 0.29, 0.31], low: [0.1, 0.1, 0.1] };
  s.light({ pos: [-34, 26, -20], w: 20, h: 20, power: 13, soft: 0.4, color: "#fff9ee" });
  s.grade = { spp: 150, bounces: 8, exposure: 1.5, contrast: 0.12, saturation: 1 };
  return s;
}

export async function additiveMasterbatch() {
  const s = await bed({
    width: 26, depth: 24, layers: 2.7, seed: 44, floor: dune(0.6, 0.2, 2.2), under: "#ffd890", glow: 0.4,
    paint: (b, r) => { const k = 0.75 + r() * 0.6; return { glass: 0.68, color: [0.95, 0.5 / k ** 0.3, 0.06], ior: 1.49, coatRough: 0.13 + r() * 0.06, absorb: [0.04 * k, 0.36 * k, 1.8 * k], scatter: 0, bumpScale: 2, bump: 0.02 }; },
  });
  s.camera({ eye: [0, 15.5, 13.5], target: [0, 1.9, 0.2], fov: 29, aperture: 0.28 });
  s.env = { top: [0.2, 0.18, 0.15], mid: [0.42, 0.34, 0.22], low: [0.3, 0.2, 0.1] };
  s.light({ pos: [-8, 15, -18], w: 22, h: 14, power: 13, soft: 0.6, color: "#fff4e0" });
  s.light({ pos: [18, 12, 6], w: 8, h: 14, power: 3, soft: 0.6 });
  s.grade = { spp: 76, exposure: 1.42, contrast: 0.18, clamp: 6 };
  return s;
}

export async function effectPigments() {
  const s = await bed({
    width: 30, depth: 28, seed: 57, floor: dune(0.8, 3.2, 1.8), under: "#2a2140",
    paint: (b, r) => {
      const t = Math.max(0, Math.min(1, 0.46 + b.pos.x * 0.058 - b.pos.z * 0.045 + 0.16 * Math.sin(b.pos.z * 0.4 + b.pos.x * 0.2) + (r() - 0.5) * 0.3));
      const violet = [0.24, 0.13, 0.62], rose = [0.55, 0.2, 0.42], gold = [0.95, 0.56, 0.15];
      return { color: t < 0.5 ? mixLin(violet, rose, t * 2) : mixLin(rose, gold, t * 2 - 1), flop: mixLin([1, 0.66, 0.26], [0.62, 0.36, 0.95], t), flopPow: 1.05, metal: 0.9, rough: 0.33, coatRough: 0.12 + r() * 0.08, bumpScale: 2.4, bump: 0.04 };
    },
  });
  s.camera({ eye: [0, 16.5, 16], target: [0, 2.1, 0.2], fov: 31, aperture: 0.28 });
  s.env = { top: [0.42, 0.4, 0.5], mid: [0.32, 0.28, 0.32], low: [0.1, 0.08, 0.1] };
  s.light({ pos: [-14, 16, -18], w: 20, h: 13, power: 8.5, soft: 0.6, color: "#fff2e2" });
  s.light({ pos: [18, 12, 10], w: 8, h: 14, power: 3, soft: 0.7, color: "#efe6ff" });
  s.grade = { spp: 135, exposure: 1.1, contrast: 0.18, saturation: 1.1 };
  return s;
}

export async function specialtyPigments() {
  const s = await bed({
    width: 30, depth: 28, seed: 68, floor: dune(0.8, 4.2, 0.8), under: "#030604",
    paint: (b, r) => { const lit = r() < 0.46, k = lit ? 0.45 + r() * 1.25 : 0.02; return { color: lit ? [0.2, 0.5, 0.2] : [0.035, 0.13, 0.05], emit: [0.13 * k, 0.72 * k, 0.12 * k], coatRough: 0.17 + r() * 0.1, bumpScale: 2, bump: 0.04 }; },
  });
  s.camera({ eye: [0, 16.5, 16], target: [0, 2.1, 0.2], fov: 31, aperture: 0.28 });
  s.env = { top: [0.012, 0.018, 0.03], mid: [0.008, 0.012, 0.02], low: [0, 0, 0] };
  s.light({ pos: [-12, 12, -20], w: 26, h: 10, power: 2.4, soft: 0.6, color: "#9fc4ff" });
  s.grade = { spp: 150, exposure: 1, contrast: 0.15 };
  return s;
}
