import * as THREE from "three";
import { Studio, lin, rng, xf } from "../engine/studio.js";
import { settled } from "../engine/settle.js";
import { pelletGeometry, pelletMatrix, pelletSet } from "../engine/pellet.js";
import { weldSeam } from "./shapes.js";

const flat = (y = 0) => new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, 0);

/** Starting points for a loose heap: a jittered grid, filled up to `height(x, z)` above `floor`. */
function heaped({ x0, x1, z0, z1, height, seed, floor = () => 0, gap = 1.12 }) {
  const r = rng(seed), at = [];
  for (let k = 0; k < 9; k++) for (let x = x0; x <= x1; x += gap) for (let z = z0; z <= z1; z += gap) {
    const X = x + (r() - 0.5) * 0.5 + (k % 2) * 0.5, Z = z + (r() - 0.5) * 0.5 + (k % 2) * 0.5;
    if (height(X, Z) > k * gap) at.push([X, floor(X, Z) + 0.75 + k * gap, Z]);
  }
  return at;
}

/** Settles pellets from `at` and adds them, leaving out any that ended up squeezed into a neighbour. `paint(body, rand)` gives each its material. */
async function drop(s, { at, seed, paint, fence, floor, grip, steps = 260 }) {
  const set = pelletSet(), rand = rng(seed * 91), size = 2 * Math.max(...at.map(([x, , z]) => Math.max(Math.abs(x), Math.abs(z)))) + 24;
  const kept = [];
  for (const b of await settled({ at, width: size, depth: size, seed, steps, fence, floor, grip })) {
    if (kept.some((k) => k.pos.distanceToSquared(b.pos) < 0.66)) continue;
    kept.push(b); s.add(set[b.id % set.length], paint(b, rand), pelletMatrix(b));
  }
}
const plastic = (hex, spread = 0.2) => { const c = lin(hex); return (b, r) => { const t = 1 - spread / 2 + r() * spread; return { color: c.map((v) => v * t), coatRough: 0.13 + r() * 0.09, bumpScale: 2.4, bump: 0.032 }; }; };

/** The outline of a petal in the Jaisan mark: half its width at `u`, 0 at the point and 1 at the round end. */
const petalHalf = (u, half) => (u <= 0 || u >= 1 ? 0 : half * (u < 0.7 ? Math.sin((u / 0.7) * (Math.PI / 2)) ** 1.45 : Math.sqrt(1 - ((u - 0.7) / 0.3) ** 2)));

export async function groupPetals() {
  const s = new Studio(), length = 35, half = 6.7, gap = 0.9;
  for (const [i, [deg, hex]] of [[6, "#ffb41c"], [47, "#ff7a08"], [88, "#f54203"]].entries()) {
    const a = (deg * Math.PI) / 180, dx = Math.sin(a), dz = -Math.cos(a), r = rng(i + 40);
    const place = (x, z) => [(x * dx + z * dz - gap) / length, x * -dz + z * dx];
    const height = (x, z) => { const [u, v] = place(x, z), edge = petalHalf(u, half) - Math.abs(v); return edge <= 0 || u < 0.05 ? 0 : 0.3 + 4.4 * Math.sin(Math.min(1, edge / 5.4) * 1.57); };
    // Centres stay half a pellet inside the outline, so the edge reads as a drawn line.
    const fence = (x, z) => {
      const [u, v] = place(x, z), t = Math.min(0.985, Math.max(0.012, u)), w = Math.max(0.5, petalHalf(t, half) - 0.35), du = (t - u) * length, dv = Math.max(-w, Math.min(w, v)) - v;
      return [dx * du - dz * dv, dz * du + dx * dv];
    };
    await drop(s, { at: heaped({ x0: -8, x1: 40, z0: -40, z1: 8, height, seed: i + 3 }), seed: 7 + i, paint: plastic(hex), fence });
    const stray = Array.from({ length: 6 }, () => { const u = 0.45 + r() * 0.62, v = (r() < 0.5 ? -1 : 1) * (petalHalf(Math.min(u, 0.98), half) * (u > 1 ? r() : 1) + 0.9 + r() * 1.3); return [dx * u * length - dz * v, 0.7, dz * u * length + dx * v]; });
    await drop(s, { at: stray, seed: 17 + i, paint: plastic(hex) });
  }
  s.add(new THREE.PlaneGeometry(400, 400), { color: "#110f0d", coat: 0.6, ior: 1.3, coatRough: 0.28, bumpScale: 3, bump: 0.012 }, flat());
  s.camera({ eye: [12, 92, 46], target: [12, 0, -15.2], fov: 25.5, aperture: 0.8 });
  s.env = { top: [0.2, 0.19, 0.19], mid: [0.1, 0.095, 0.1], low: [0.02, 0.02, 0.02] };
  s.light({ pos: [-74, 40, -44], target: [12, 0, -14], w: 44, h: 22, power: 52, soft: 0.6, color: "#fff4e6" });
  s.light({ pos: [84, 36, -52], target: [12, 0, -14], w: 40, h: 18, power: 30, soft: 0.7, color: "#ffe9d6" });
  s.grade = { spp: 120, exposure: 1.3, contrast: 0.2 };
  return s;
}

export async function saffronPour() {
  const s = new Studio(), r = rng(71), paint = plastic("#ffa610", 0.12);
  // `t` runs from the upper right corner of the frame down to the lower left.
  const along = (x, z) => (-x * 0.8 + z * 0.62 + 21) / 30, edge = (x, z) => 0.08 * Math.sin(x * 0.3 + z * 0.26 + 3.4) + 0.035 * Math.sin(z * 0.75 + x * 0.35 + 2.4);
  const height = (x, z) => { const t = along(x, z) + edge(x, z); return t > 0.46 ? 0 : 0.4 + 5 * Math.min(1, (0.46 - t) / 0.5) ** 0.8; };
  // Runaways thin out with distance.
  const loose = [];
  for (let i = 0; i < 1500 && loose.length < 105; i++) {
    const x = -20 + r() * 44, z = -26 + r() * 40, t = along(x, z) + edge(x, z);
    if (t < 0.48 || r() > Math.exp(-(t - 0.48) * 8.5) || loose.some(([a, , b]) => Math.hypot(a - x, b - z) < 1.15)) continue;
    loose.push([x, 0.7, z]);
  }
  await drop(s, { at: [...heaped({ x0: -12, x1: 30, z0: -30, z1: 14, height, seed: 9 }), ...loose], seed: 21, paint });
  s.add(new THREE.PlaneGeometry(400, 400), { color: "#f3eee4", coat: 0, bumpScale: 5, bump: 0.05 }, flat());
  s.camera({ eye: [0, 46, 27], target: [0, 0, -2.6], fov: 32, focus: [2, 1, -3], aperture: 0.7 });
  s.env = { top: [0.55, 0.55, 0.56], mid: [0.5, 0.49, 0.47], low: [0.2, 0.18, 0.15] };
  s.light({ pos: [-51, 45, -51], target: [2, 0, -2], w: 17, h: 17, power: 80, soft: 0.4, color: "#fff9f0" });
  s.light({ pos: [30, 34, 24], target: [0, 0, -4], w: 22, h: 22, power: 1.6, soft: 0.7 });
  s.grade = { spp: 110, exposure: 1.2, contrast: 0.12, saturation: 1.08, shoulder: 0.84, vignette: 0.03 };
  return s;
}

export async function groupThree() {
  const s = new Studio(), R = 10, gap = 21;
  // Loose pellets would slump flat, so each heap is a skin over a hidden cone.
  const cone = (d) => 7.2 * Math.max(0, 1.01 - Math.sqrt((d / (R - 0.9)) ** 2 + 0.002)), floor = Object.assign((x, z) => cone(Math.hypot(x, z)), { toString: () => `cone ${cone}` });
  const core = new THREE.LatheGeometry(Array.from({ length: 40 }, (_, i) => new THREE.Vector2(Math.max(1e-4, 9 - (i / 39) * 9), cone(9 - (i / 39) * 9) - 0.15)), 64);
  const fence = (x, z) => { const d = Math.hypot(x, z), k = d > R - 0.4 ? (R - 0.4) / d - 1 : 0; return [x * k, z * k]; };
  for (const [i, hex] of ["#ff5a06", "#ffab14", "#c01028"].entries()) {
    const heap = new Studio(), place = new THREE.Matrix4().makeTranslation((i - 1) * gap, 0, 0);
    const at = heaped({ x0: -R, x1: R, z0: -R, z1: R, floor, seed: 60 + i, height: (x, z) => { const d = Math.hypot(x, z) / R; return d > 1 ? 0 : 0.4 + 2 * Math.min(1, (1 - d) * 2.6); } });
    await drop(heap, { at, seed: 31 + i, paint: plastic(hex), floor, fence, grip: 4 });
    for (const it of heap.insts) s.add(heap.geos[it.g], heap.mats[it.m], it.matrix.premultiply(place));
    s.add(core, { color: lin(hex).map((v) => v * 0.5), coat: 0 }, place);
  }
  s.backdrop("#231d1a", { back: -110, radius: 60, width: 500, coat: 0.3, coatRough: 0.55, bumpScale: 0.7, bump: 0.12, mottle: 0.6 });
  s.camera({ eye: [0, 30, 86], target: [0, 2.2, 0], fov: 30.5, focus: [0, 4, 4], aperture: 0.8 });
  s.env = { top: [0.2, 0.19, 0.19], mid: [0.12, 0.11, 0.11], low: [0.02, 0.02, 0.02] };
  s.light({ pos: [-58, 62, 6], target: [0, 2, 0], w: 28, h: 24, power: 62, soft: 0.6, color: "#fff4e6" });
  s.light({ pos: [66, 40, -38], target: [0, 2, 0], w: 18, h: 28, power: 26, soft: 0.7, color: "#ffe6d2" });
  s.grade = { spp: 120, exposure: 1.15, contrast: 0.2 };
  return s;
}

/** One pellet at a size where the knife marks on its cut end show. */
function closeUp() {
  const g = pelletGeometry(5, 14), p = g.attributes.position, wave = (x, a, b) => Math.sin(x * a + b);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rim = Math.hypot(x, z), end = Math.max(0, Math.abs(y) - 0.44) / 0.06, a = Math.atan2(z, x), q = x * 0.94 + z * 0.34;
    const cut = Math.min(1, end) * (0.0011 * wave(q, 58, 1 + z * 0.8) * wave(q, 11, 2) + 0.0005 * wave(q, 121, 2 + z * 1.5) + 0.009 * wave(q, 6, 0.6 + z)), die = (1 - Math.min(1, end)) * (0.0007 * wave(a, 9, 1) + 0.0016 * wave(y, 9, a * 2));
    p.setXYZ(i, x * (1 + die / Math.max(rim, 0.1)), y + Math.sign(y) * cut, z * (1 + die / Math.max(rim, 0.1)));
  }
  return weldSeam(g, g.parameters.points.length, g.parameters.segments);
}

export async function pelletMacro() {
  const s = new Studio(), pellet = closeUp(), pose = xf([0, 0, 0], [0, 0.94, Math.PI / 2], [7.6, 8.4, 7.6]);
  const rest = -new THREE.Box3().setFromBufferAttribute(pellet.clone().applyMatrix4(pose).attributes.position).min.y;
  s.add(pellet, { color: lin("#ff9a0a"), coatRough: 0.16, bumpScale: 9, bump: 0.006, mottle: 0.03 }, pose.premultiply(new THREE.Matrix4().makeTranslation(1, rest, 0)));
  s.backdrop("#efe8dc", { back: -70, radius: 40, width: 400, coat: 0 });
  s.camera({ eye: [0, 11, 27], target: [0, 3.5, 0], fov: 25, focus: [-1.4, 5, 4.4], aperture: 0.14 });
  s.env = { top: [0.62, 0.62, 0.62], mid: [0.6, 0.59, 0.57], low: [0.25, 0.22, 0.18] };
  s.light({ pos: [-38, 24, -13], target: [0, 3, 0], w: 22, h: 20, power: 24, soft: 0.5, color: "#fff7ea" });
  s.light({ pos: [8, 24, -20], target: [1, 4, 0], w: 26, h: 7, power: 10, soft: 0.5 });
  s.grade = { spp: 240, exposure: 1.15, contrast: 0.2, saturation: 1.1, shoulder: 0.8, vignette: 0.03 };
  return s;
}
