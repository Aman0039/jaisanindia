import * as THREE from "three";
import { Studio, V, xf } from "../engine/studio.js";
import { box, cabinet, loft, ring, turned } from "./shapes.js";

const facing = (z = 0) => new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0, z);

export function automotive() {
  const s = new Studio();
  s.backdrop("#3d4b59", { back: -7, radius: 5, y: -7 });
  const paint = s.mat({ color: "#7d858d", metal: 0.85, rough: 0.42, coat: 1, coatRough: 0.1, flop: [0.05, 0.06, 0.075], flopPow: 2.2 });
  const dark = s.mat({ color: "#0c0d0f", coatRough: 0.35 }), rubber = s.mat({ color: "#121314", coat: 0.6, coatRough: 0.55, bumpScale: 9, bump: 0.03 });
  const tyre = turned([[4.95, -1.8, 0.1], [5.15, -1.7, 0.2], [6.2, -1.9, 0.6], [6.75, -1.2, 0.3], [6.75, 1.0, 0.45], [6.3, 1.35, 0.5], [5.3, 1.05, 0.25], [5.05, 0.72, 0.12], [4.95, 0.6]], 220);
  s.add(tyre, rubber, facing()); for (const [r, z] of [[5.55, 1.13], [6.05, 1.27]]) s.add(ring(r, 0.035, 240), rubber, xf([0, 0, z]));
  s.add(turned([[4.0, -1.6, 0.05], [4.04, 0.0, 0.1], [4.34, 0.24, 0.2], [4.74, 0.72, 0.14], [5.02, 0.8, 0.1], [5.12, 0.55, 0.1], [5.0, -1.6]], 256), paint, facing());
  // Twelve paired blades, twisted slightly and flared into hub and rim.
  const blade = (side) => loft((t) => {
    const r = 0.95 + t * 3.76, a = Math.PI / 2 + side * (0.2 - 0.088 * Math.sin(t * Math.PI * 0.62) + 0.03 * t) + 0.16 * t * t, z = 0.72 - 0.5 * (1 - t) ** 2 * 0.3 + 0.36 * Math.sin(t * Math.PI) - 0.33 * t;
    const flare = 1 + 0.9 * Math.exp(-t * 16) + 0.45 * Math.exp(-(1 - t) * 14), rad = V(Math.cos(a), Math.sin(a), 0), tan = V(-Math.sin(a), Math.cos(a), 0.34 * side).normalize();
    return { c: rad.multiplyScalar(r).add(V(0, 0, z - 0.3)), u: tan, v: V(0, 0, 1).addScaledVector(tan, -tan.z).normalize(), w: (0.155 + 0.03 * t) * flare, h: 0.33 };
  }, 110, 56, 3.4);
  const pair = [blade(1), blade(-1)];
  for (let i = 0; i < 9; i++) pair.forEach((g) => s.add(g, paint, xf([0, 0, 0], [0, 0, (i / 9) * Math.PI * 2])));
  s.add(turned([[1.42, -0.2], [1.42, 0.5, 0.25], [1.12, 0.86, 0.2], [0.78, 0.9, 0.06], [0.74, 0.78, 0.05], [0, 0.78]], 200), paint, facing());
  s.add(turned([[0.7, 0.7], [0.7, 0.9, 0.05], [0.6, 0.97, 0.1], [0, 1.0]], 160), s.mat({ color: "#15181b", coatRough: 0.12 }), facing()); s.add(ring(0.64, 0.022, 160), paint, xf([0, 0, 0.955]));
  // Brake disc behind, so the gaps read as depth.
  s.add(turned([[0, -1.15], [3.5, -1.15, 0.03], [3.5, -1.3]], 160), { color: "#777a7d", metal: 0.9, rough: 0.35, coat: 0 }, facing()); s.add(turned([[0, -1.55], [4.6, -1.55]], 96), dark, facing());
  s.camera({ eye: [-7.8, 2.6, 13.2], target: [0.55, 0.35, 0.1], fov: 33, focus: [-0.9, 0.5, 0.8], aperture: 0.13 });
  s.env = { top: [0.24, 0.26, 0.29], mid: [0.13, 0.145, 0.165], low: [0.04, 0.045, 0.05] };
  s.light({ pos: [-9, 13, 7], target: [0, 0, 0], w: 14, h: 8, power: 10, soft: 0.5 });
  s.light({ pos: [14, 3, 9], target: [0, 0, 0], w: 3, h: 14, power: 7, soft: 0.5, color: "#dce8ff" });
  s.light({ pos: [-15, -3, 5], target: [0, 0, 0], w: 3, h: 10, power: 3, soft: 0.6 });
  s.grade = { spp: 120, exposure: 1.25, contrast: 0.18 };
  return s;
}

export function appliances() {
  const s = new Studio();
  s.backdrop("#5e8c8a", { back: -10, radius: 7 });
  const W = 6, H = 7.6, D = 5.6, F = D / 2, cy = 3.25, y0 = 0.25;
  const shell = s.mat({ color: "#a9cfca", coatRough: 0.2 }), pale = s.mat({ color: "#e9f0ec", coatRough: 0.2 }), ink = s.mat({ color: "#12211f", coatRough: 0.08 }), steel = s.mat({ color: "#c9ced0", metal: 1, rough: 0.24, coat: 0 }), gap = s.mat({ color: "#233a38", coat: 0 });
  s.add(cabinet({ w: W, h: H, d: D, r: 0.55, edge: 0.2, cx: 0, cy, hole: 1.95, y: y0 + H / 2 }), shell);
  for (const x of [-2.3, 2.3]) for (const z of [-2, 2]) s.add(turned([[0, 0], [0.32, 0, 0.05], [0.28, 0.4], [0, 0.4]], 48), gap, xf([x, 0, z]));
  // Panel line, drawer, dial, display.
  s.add(box(W - 0.42, 0.035, 0.03, 0.01), gap, xf([0, 6.3, F - 0.006])); s.add(box(1.75, 0.86, 0.08, 0.035), pale, xf([-1.82, 7.02, F + 0.01])); s.add(box(0.9, 0.09, 0.05, 0.024), gap, xf([-1.82, 6.76, F + 0.045]));
  s.add(turned([[0.62, 0], [0.62, 0.05, 0.03], [0, 0.05]], 128), pale, facing(F).setPosition(0.05, 7.02, F)); s.add(turned([[0.44, 0], [0.42, 0.36, 0.08], [0.3, 0.36, 0.04], [0.26, 0.32], [0, 0.32]], 128), steel, facing(F).setPosition(0.05, 7.02, F));
  s.add(box(0.05, 0.2, 0.02, 0.01), s.mat({ color: "#f07a1c" }), xf([0.05, 7.27, F + 0.365]));
  s.add(box(1.55, 0.6, 0.06, 0.028), ink, xf([1.85, 7.02, F + 0.01])); for (let i = 0; i < 3; i++) s.add(box(0.2, 0.035, 0.02, 0.009), s.mat({ color: "#bff5ea", emit: [0.5, 0.9, 0.8] }), xf([1.42 + i * 0.42, 6.9, F + 0.042]));
  // Door: pale bezel, dark gasket ring, domed glass, steel drum behind.
  const door = (g, m, z = F, o) => s.add(g, m, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, cy, z), o);
  door(turned([[2.2, -0.02], [2.24, 0.16, 0.12], [2.08, 0.3, 0.12], [1.72, 0.22, 0.08], [1.56, 0.02, 0.05], [1.5, -0.3]], 256), pale); door(turned([[1.62, 0.12], [1.56, 0.16, 0.03], [1.48, 0.06, 0.03], [1.42, -0.4]], 200), ink);
  const dome = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * 1.12; dome.push(new THREE.Vector2(Math.max(1e-4, 1.72 * Math.sin(a)), 0.34 - 1.0 * (1 - Math.cos(a)) * 0.62)); }
  door(new THREE.LatheGeometry(dome, 160), { glass: 1, thin: 1, ior: 1.5, coatRough: 0.02, color: "#dfeeea" }, F, { noShadow: true });
  door(turned([[1.95, -0.05], [1.95, -0.7, 0.2], [2.4, -0.9, 0.2], [2.4, -4.3, 0.4], [0, -4.4]], 200), steel);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283 + 0.6; s.add(box(0.5, 0.42, 2.8, 0.18), steel, new THREE.Matrix4().makeRotationZ(a + Math.PI / 2).setPosition(Math.cos(a) * 2.2, cy + Math.sin(a) * 2.2, F - 2.6)); }
  const dots = []; for (let r = 0; r < 9; r++) for (let i = 0; i < 40; i++) { const a = ((i + (r % 2) / 2) / 40) * 6.283; dots.push(xf([Math.cos(a) * 2.39, cy + Math.sin(a) * 2.39, F - 1.2 - r * 0.34], [0, 0, a], [0.25, 1, 1])); }
  s.add(new THREE.SphereGeometry(0.055, 16, 12), gap, dots);
  s.add(box(0.2, 0.95, 0.24, 0.09), ink, xf([1.98, cy, F + 0.24])); s.add(box(1.3, 0.75, 0.05, 0.02), shell, xf([-1.95, 0.88, F + 0.004]));
  s.camera({ eye: [-8.2, 6, 18.2], target: [0.2, 3.72, 0], fov: 28, focus: [-0.4, 3.5, 3], aperture: 0.1 });
  s.env = { top: [0.5, 0.52, 0.52], mid: [0.42, 0.45, 0.45], low: [0.16, 0.2, 0.2] };
  s.light({ pos: [-15, 13, 7], target: [0, 3, 0], w: 9, h: 11, power: 7.5, soft: 0.4, color: "#fff7ec" }); s.light({ pos: [11, 9, 13], target: [0, 3, 0], w: 4, h: 12, power: 2.6, soft: 0.5 });
  s.grade = { spp: 120, exposure: 1.18, contrast: 0.18, bounces: 9 };
  return s;
}
