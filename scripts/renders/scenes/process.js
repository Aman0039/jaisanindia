import * as THREE from "three";
import { Studio, V, lin, rng, xf } from "../engine/studio.js";
import { roundedRect, slab, tube, turned } from "./shapes.js";

const ramp = (stops, t) => { const k = Math.min(stops.length - 1.0001, Math.max(0, t * (stops.length - 1))), i = Math.floor(k), f = k - i, a = lin(stops[i]), b = lin(stops[i + 1]); return a.map((x, j) => x + (b[j] - x) * f); };

export function processStrands() {
  const s = new Studio(), N = 37, gap = 0.62, r = 0.17, stops = ["#ffb000", "#ff7a00", "#f04a12", "#dc1f2b", "#c4124f", "#8f1a7a", "#5a1f96"];
  const steel = s.mat({ color: "#b9bcc0", metal: 1, rough: 0.27, coat: 0 }), matt = s.mat({ color: "#7b8088", metal: 0.6, rough: 0.42, coat: 0.5, coatRough: 0.3 });
  s.add(new THREE.PlaneGeometry(200, 200), { color: "#17161a", coat: 0.6, coatRough: 0.5 }, new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, -3.2, 0));
  s.add(new THREE.PlaneGeometry(200, 60), { color: "#5a4a50", coat: 0 }, xf([0, 0, -34]));
  const wide = N * gap + 1.4, half = wide / 2;
  // Grooved guide rollers: one near, one far.
  const groove = []; for (let i = 0; i <= N * 16; i++) { const u = (i / (N * 16)) * N, d = Math.abs((u % 1) - 0.5) * gap; groove.push(new THREE.Vector2(1 - Math.sqrt(Math.max(0, 0.19 ** 2 - d * d)) * 0.8, (u - N / 2) * gap)); }
  const roller = new THREE.LatheGeometry([new THREE.Vector2(1e-4, -half), new THREE.Vector2(0.97, -half), new THREE.Vector2(1, -half + 0.03), ...groove, new THREE.Vector2(1, half - 0.03), new THREE.Vector2(0.97, half), new THREE.Vector2(1e-4, half)], 120);
  const across = (y, z) => new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(0, y, z);
  s.add(roller, steel, across(-0.02, 1.2)); s.add(roller, steel, across(-0.02, -9.2));
  const rand = rng(12);
  for (let i = 0; i < N; i++) {
    const x = (i - (N - 1) / 2) * gap, sag = 0.4 + rand() * 0.22, w = rand() * 6, top = 1 - 0.152 + r - 0.02 - 0.17, pts = [];
    for (let k = 0; k <= 60; k++) {
      const z = 16 - (k / 60) * 29.2, span = z > 1.2 ? (z - 1.2) / 14.8 : z > -9.2 ? (1.2 - z) / 10.4 : (-9.2 - z) / 4;
      const y = top + 0.17 - (z > 1.2 ? sag * 1.4 * Math.sin(Math.min(1, span) * Math.PI) * 0.8 - span * 0.5 : z > -9.2 ? sag * Math.sin(span * Math.PI) : -span * 0.12);
      pts.push(V(x + 0.025 * Math.sin(z * 0.6 + w) * Math.min(1, Math.abs(z - 1.2) * 0.5), y, z));
    }
    s.add(tube(pts, r, { steps: 420, radial: 26 }), { color: ramp(stops, (i - 10) / (N - 11)), coatRough: 0.07 + rand() * 0.03, bumpScale: 1.4, bump: 0.02 });
  }
  // Cutter: feed roll and helical rotor inside a dark housing.
  const rotor = new THREE.CylinderGeometry(1.5, 1.5, wide, 420, 160), p = rotor.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.hypot(x, z); if (d < 1.4) continue; const t = (((Math.atan2(z, x) / 6.28319) * 22 + y * 0.32) % 1 + 1) % 1, k = (1.5 - 0.3 * t ** 1.6) / d; p.setX(i, x * k); p.setZ(i, z * k); }
  rotor.computeVertexNormals(); s.add(rotor, steel, across(0.95, -14.6));
  s.add(slab(roundedRect(wide + 4, 3.4, 0.35), 3.4, 0.14), matt, xf([0, 5.15, -15.2])); s.add(slab(roundedRect(wide + 4, 3.0, 0.3), 3.4, 0.14), matt, xf([0, -1.95, -15.2]));
  for (const x of [-half - 1.1, half + 1.1]) s.add(slab(roundedRect(1.5, 8, 0.3), 4.2, 0.16), matt, xf([x, 0.6, -15]));
  s.camera({ eye: [-6.2, 5.6, 14.6], target: [0.7, -0.15, -1.6], fov: 31, focus: [0, 0.6, 1.6], aperture: 0.11 });
  s.env = { top: [0.22, 0.22, 0.24], mid: [0.17, 0.165, 0.175], low: [0.03, 0.03, 0.03] };
  s.light({ pos: [-10, 12, -9], target: [0, 0, 0], w: 16, h: 3, power: 13, soft: 0.5 }); s.light({ pos: [13, 10, 6], target: [0, 0, 0], w: 3, h: 14, power: 4, soft: 0.6, color: "#ffe0c4" });
  s.light({ pos: [14, 4, -22], target: [10, 1, -34], w: 8, h: 8, power: 3.5, soft: 0.8, color: "#ffd9c4" });
  s.grade = { width: 2000, height: 1125, spp: 114, exposure: 1.1, contrast: 0.16 };
  return s;
}

export function labPlaques() {
  const s = new Studio();
  s.add(new THREE.PlaneGeometry(200, 200), { color: "#d9d2c6", coat: 0.25, coatRough: 0.7 }, new THREE.Matrix4().makeRotationX(-Math.PI / 2));
  const cols = ["#f4f1ea", "#ffd21f", "#ffa200", "#ff6b00", "#e8321c", "#c2183a", "#c2185b", "#7a2a8c", "#3b2f9c", "#1f5fc0", "#0e86a8", "#0f8f7a", "#2c8a3c", "#8fb52a", "#b98a52", "#6d7378", "#141416"];
  const w = 2.5, len = 9.2, th = 0.17, shape = roundedRect(w, len, 0.32, 0, len / 2 - 0.9), hole = new THREE.Path(); hole.absarc(0, 0, 0.24, 0, Math.PI * 2, true); shape.holes.push(hole);
  const plate = slab(shape, th, 0.035, 6, 40), n = cols.length, a0 = 1.34, a1 = -1.34;
  cols.forEach((c, i) => {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    s.add(plate, { color: c, coatRough: 0.13, bumpScale: 0.8, bump: 0.006 }, new THREE.Matrix4().makeRotationX(-Math.PI / 2).premultiply(new THREE.Matrix4().makeRotationY(a)).setPosition(0, th * (0.5 + i) + 0.003 * i, 0));
  });
  s.add(turned([[0.215, 0], [0.215, n * th + 0.12], [0.42, n * th + 0.12, 0.02], [0.42, n * th + 0.26, 0.08], [0, n * th + 0.3]], 96), { color: "#c9ccd0", metal: 1, rough: 0.2, coat: 0 });
  s.camera({ eye: [0, 13.5, 10.8], target: [0.35, 0.6, -3.3], fov: 34.5, focus: [0, 2.2, -3.2], aperture: 0.12 });
  s.env = { top: [0.45, 0.46, 0.48], mid: [0.42, 0.42, 0.43], low: [0.2, 0.19, 0.18] };
  s.light({ pos: [-15, 11, -9], target: [0, 1, -2], w: 8, h: 10, power: 9, soft: 0.4, color: "#fff6ea" }); s.light({ pos: [14, 10, 5], target: [0, 1, -2], w: 5, h: 10, power: 1.8, soft: 0.6 });
  s.grade = { width: 2000, height: 1125, spp: 108, exposure: 1.2, contrast: 0.16 };
  return s;
}
