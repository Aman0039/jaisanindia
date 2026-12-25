import * as THREE from "three";
import { Studio, V, rng, xf } from "../engine/studio.js";
import { knurl, tube, turned } from "./shapes.js";

const plastic = (color, o = {}) => ({ color, coatRough: 0.15, ...o });

/** Lays a tapered part on its side: the two radius/height pairs touch the ground. */
function onSide(r0, h0, r1, h1, yaw, x, z) {
  const a = Math.atan2(r1 - r0, h1 - h0), y = (r0 - (h0 * (r1 - r0)) / (h1 - h0)) * Math.cos(a);
  return new THREE.Matrix4().makeRotationZ(a - Math.PI / 2).premultiply(new THREE.Matrix4().makeRotationY(yaw)).setPosition(x, y, z);
}

export function packaging() {
  const s = new Studio();
  s.backdrop("#dc4a24", { back: -13, radius: 9 });
  const capped = (body, cap, bc, cc, x, z, o) => { s.add(body, plastic(bc, o), xf([x, 0, z])); s.add(cap, plastic(cc, { coatRough: 0.19 }), xf([x, 0, z])); };
  const tall = turned([[0, 0.12], [1.05, 0.02, 0.1], [1.25, 0, 0.2], [1.3, 0.3, 0.2], [1.3, 4.6, 1.1], [0.55, 5.5, 0.35], [0.52, 5.9]]);
  const tallCap = knurl(turned([[0.5, 5.78], [0.66, 5.78, 0.03], [0.66, 6.72, 0.1], [0, 6.72]], 576), 5.84, 6.6, 48, 0.04);
  const round = turned([[0, 0.1], [1.2, 0.02, 0.1], [1.55, 0, 0.35], [1.72, 1.4, 1.2], [1.45, 2.9, 0.9], [0.62, 3.45, 0.3], [0.6, 3.8]]);
  const roundCap = turned([[0.6, 3.66], [0.78, 3.66, 0.04], [0.74, 5.0, 0.16], [0, 5.05]]);
  const jar = turned([[0, 0.1], [1.5, 0.02, 0.1], [1.75, 0, 0.25], [1.78, 1.7, 0.2], [1.6, 1.85, 0.1], [1.58, 2.0]]);
  const jarLid = turned([[1.6, 1.88], [1.84, 1.88, 0.04], [1.84, 2.62, 0.14], [0, 2.66]]);
  const slim = turned([[0, 0.1], [0.7, 0.02, 0.1], [0.86, 0, 0.16], [0.88, 0.3, 0.2], [0.88, 3.3, 0.5], [0.42, 3.75, 0.2], [0.4, 4.1]]);
  const slimCap = turned([[0.4, 3.95], [0.52, 3.95, 0.03], [0.46, 5.05, 0.2], [0, 5.1]]);
  capped(tall, tallCap, "#f2ece2", "#e8321c", -1.15, -1.2);
  capped(round, roundCap, "#ff8a1f", "#f4eee4", 1.9, -0.3);
  capped(jar, jarLid, "#7c1636", "#ffb21c", -3.55, 1.0);
  capped(slim, slimCap, "#ffb21c", "#7c1636", 0.35, 1.75);
  capped(slim, slimCap, "#e8321c", "#f2ece2", 4.35, 0.7);
  s.add(roundCap, plastic("#ffb21c"), xf([-1.35, -3.66, 2.5]));
  s.camera({ eye: [0, 4.6, 18.5], target: [-0.08, 2.8, 0], fov: 26.4, focus: [0, 2, 1], aperture: 0.13 });
  s.env = { top: [0.5, 0.48, 0.47], mid: [0.42, 0.38, 0.36], low: [0.2, 0.12, 0.1] };
  s.light({ pos: [-13, 11, 5], target: [0, 2, 0], w: 7, h: 11, power: 9.5, soft: 0.35, color: "#fff6ec" });
  s.light({ pos: [12, 7, 6], target: [0, 2, 0], w: 3, h: 11, power: 3.4, soft: 0.5 });
  s.grade = { spp: 108, exposure: 1.05, contrast: 0.18 };
  return s;
}

export function pipes() {
  const s = new Studio();
  s.backdrop("#1f5fa8", { back: -26, radius: 12 });
  const L = 13, body = turned([[0.8, 0, 0.025], [1, 0, 0.035], [1, L], [0.8, L], [0.8, 0]], 160), rand = rng(9);
  // Co-extruded stripes run through the outer skin, so they also show on the cut end.
  const sector = (a, w) => {
    const h = new THREE.Shape(); h.absarc(0, 0, 1.007, a - w / 2, a + w / 2, false); h.absarc(0, 0, 0.93, a + w / 2, a - w / 2, true);
    return new THREE.ExtrudeGeometry(h, { depth: L, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, -0.004, 0);
  };
  const four = [0, 1, 2, 3].map((k) => sector((k * Math.PI) / 2 + 0.4, 0.21));
  const black = s.mat({ color: "#191a1d", coatRough: 0.22, bumpScale: 3, bump: 0.012 }), blue = s.mat(plastic("#2f8cf5", { coatRough: 0.3 })), yellow = s.mat(plastic("#ffc21a", { coatRough: 0.3 }));
  for (let row = 0; row < 6; row++) for (let i = -6; i <= 5; i++) {
    const x = (i + (row % 2) / 2) * 2.02, y = 1 + row * 1.752;
    if ((row === 5 && i > -2) || (row === 4 && i > 0) || (row === 3 && i > 2)) continue;
    const m = new THREE.Matrix4().makeRotationX(-Math.PI / 2).premultiply(new THREE.Matrix4().makeRotationZ(rand() * 6.28)).setPosition(x, y, rand() ** 1.5 * 2.6 - 0.8);
    const hue = (i * 7 + row * 3 + 70) % 5 < 2 ? yellow : blue;
    s.add(body, black, m); four.forEach((g) => s.add(g, hue, m));
  }
  s.camera({ eye: [9.5, 9.2, 16.5], target: [0.2, 4.7, 0], fov: 30, focus: [0.5, 5, 1.2], aperture: 0.1 });
  s.env = { top: [0.4, 0.43, 0.48], mid: [0.25, 0.3, 0.38], low: [0.06, 0.08, 0.12] };
  s.light({ pos: [-9, 14, 17], target: [0, 4, 0], w: 12, h: 9, power: 11, soft: 0.5 });
  s.light({ pos: [16, 10, 2], target: [0, 4, 0], w: 5, h: 14, power: 9, soft: 0.6, color: "#eaf1ff" });
  s.light({ pos: [0, 22, -10], target: [0, 5, -4], w: 18, h: 8, power: 5, soft: 0.6 });
  s.grade = { spp: 108, exposure: 1.3, contrast: 0.12 };
  return s;
}

/** One continuous yarn wound back and forth around a tapering cone. */
function yarn(seed) {
  // 26.382 turns per round trip never lines up with itself, so the thread covers the cone evenly.
  const pts = [], n = 76000, passes = 90, turns = (passes / 2) * 26.382, rand = rng(seed); let drift = 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n, pass = t * passes, k = pass % 2 < 1 ? pass % 1 : 1 - (pass % 1), ease = k - Math.sin(k * 6.283) * 0.012, lay = t * 0.12;
    drift += (rand() - 0.5) * 0.0006; drift *= 0.98;
    const y = 0.42 + ease * 3.5, edge = Math.min(1, ease * 9, (1 - ease) * 9), r = 1.36 - ease * 0.62 + lay + drift - (1 - Math.sqrt(1 - (1 - edge) ** 2)) * 0.16, a = t * turns * 6.283;
    pts.push(V(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  return fastTube(pts, 0.018, 5);
}
function fastTube(pts, r, radial) {
  const n = pts.length, pos = new Float32Array(n * radial * 3), nor = new Float32Array(n * radial * 3), idx = new Uint32Array((n - 1) * radial * 6), T = V(0, 0, 0), A = V(0, 0, 0), B = V(0, 0, 0), N = V(0, 0, 0);
  for (let i = 0; i < n; i++) {
    T.copy(pts[Math.min(n - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); A.set(pts[i].x, 0, pts[i].z).addScaledVector(T, -T.dot(A)).normalize(); B.crossVectors(T, A);
    for (let k = 0; k < radial; k++) {
      const a = (k / radial) * 6.283185, o = (i * radial + k) * 3; N.copy(A).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
      N.toArray(nor, o); pos[o] = pts[i].x + N.x * r; pos[o + 1] = pts[i].y + N.y * r; pos[o + 2] = pts[i].z + N.z * r;
      if (i < n - 1) { const q = (i * radial + k) * 6, k2 = (k + 1) % radial, a0 = i * radial + k, a1 = i * radial + k2; idx.set([a0, a0 + radial, a1, a1, a0 + radial, a1 + radial], q); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

export function textiles() {
  const s = new Studio();
  s.backdrop("#842a55", { back: -12, radius: 8 });
  const wound = [yarn(1), yarn(2)], under = turned([[1.0, 0.44], [1.4, 0.44, 0.03], [0.76, 3.9, 0.03], [0.5, 3.9]]), core = turned([[1.02, 0, 0.02], [1.12, 0, 0.03], [0.5, 4.45, 0.04], [0.42, 4.45, 0.04], [0.94, 0, 0.02]]);
  const cone = (c, x, z, ry, k = 0, y = 0, tilt = [0, 0, 0]) => {
    const m = xf([x, y, z], [tilt[0], ry, tilt[2]]);
    s.add(wound[k], { color: c, coat: 0.5, coatRough: 0.5, ior: 1.45 }, m); s.add(under, { color: c, coat: 0 }, m); s.add(core, plastic("#efe7da", { coatRough: 0.3 }), m);
  };
  cone("#c21d4f", -3.2, 0.2, 0.3, 0); cone("#f08a1d", 0.05, -0.9, 1.4, 1); cone("#2a2f8f", 3.25, 0.1, 2.5, 0);
  cone("#0f7f80", -5.7, -3.0, 0.8, 1); cone("#e9b52a", 5.9, -3.2, 0.2, 0); cone("#6b2a8c", -1.9, -4.1, 0.9, 1); cone("#e25a77", 2.3, -4.2, 0.2, 0);
  const lying = onSide(1.48, 0.42, 0.86, 3.92, 2.5, 3.7, 3.6), c = "#e6d9c6";
  s.add(wound[1], { color: c, coat: 0.5, coatRough: 0.5 }, lying); s.add(under, { color: c, coat: 0 }, lying); s.add(core, plastic("#c21d4f"), lying);
  s.camera({ eye: [0, 6.0, 18.5], target: [0, 2.0, 0.3], fov: 26, focus: [0, 2, 1.6], aperture: 0.17 });
  s.env = { top: [0.45, 0.42, 0.45], mid: [0.34, 0.3, 0.33], low: [0.14, 0.08, 0.1] };
  s.light({ pos: [-13, 11, 4], target: [0, 2, 0], w: 7, h: 9, power: 13, soft: 0.4, color: "#fff3e8" });
  s.light({ pos: [13, 7, 6], target: [0, 2, 0], w: 5, h: 10, power: 3, soft: 0.6 });
  s.grade = { spp: 108, exposure: 1.2, contrast: 0.18 };
  return s;
}

export function agriculture() {
  const s = new Studio();
  s.backdrop("#64894f", { back: -13, radius: 9 });
  const pot = turned([[0, 0.13], [0.8, 0.13, 0.04], [0.85, 0, 0.04], [1.05, 0, 0.08], [1.45, 2.2, 0.02], [1.62, 2.2, 0.05], [1.68, 2.62, 0.05], [1.56, 2.62, 0.05], [1.36, 2.1], [0.98, 0.24, 0.1], [0, 0.24]], 160);
  const stack = (x, z, cols, lean = 0) => cols.forEach((c, i) => s.add(pot, plastic(c, { coatRough: 0.32, bumpScale: 3, bump: 0.02 }), xf([x + i * lean, i * 0.52, z], [0, i, 0], 1)));
  stack(-3.1, -0.7, ["#c65a2a", "#c65a2a", "#c65a2a", "#d86f38", "#c65a2a"]);
  stack(0.35, -2.0, ["#22412a", "#22412a", "#2d5636", "#22412a", "#22412a", "#2d5636", "#22412a"]);
  s.add(pot, plastic("#f0a63a", { coatRough: 0.3 }), onSide(1.05, 0, 1.68, 2.62, 2.55, -1.6, 2.7));
  const drain = [0, 1, 2, 3, 4].map((k) => onSide(1.05, 0, 1.68, 2.62, 2.55, -1.6, 2.7).multiply(xf([Math.cos(k * 1.2566) * 0.5, 0.127, Math.sin(k * 1.2566) * 0.5])));
  s.add(new THREE.CylinderGeometry(0.095, 0.095, 0.02, 40), { color: "#1c0f04", coat: 0 }, drain);
  // Coil: overlapping helices, each loop resting on the one below.
  const pts = [], r = 0.17;
  for (let layer = 0; layer < 5; layer++) for (let j = 0; j < 160; j++) {
    const t = j / 160, loop = layer + t, rr = 2.0 + 0.1 * Math.sin(loop * 2.4) + 0.05 * Math.sin(t * 12.56 + layer);
    pts.push(V(Math.cos(loop * 6.283) * rr, r + loop * r * 2.03, Math.sin(loop * 6.283) * rr));
  }
  const inner = [];
  for (let layer = 0; layer < 5; layer++) for (let j = 0; j < 160; j++) { const loop = layer + j / 160, rr = 1.56 + 0.06 * Math.sin(loop * 1.9 + 1); inner.push(V(Math.cos(loop * 6.283 + 2) * rr, r + loop * r * 2.03, Math.sin(loop * 6.283 + 2) * rr)); }
  const hose = { color: "#0e0f10", coatRough: 0.25 };
  // The free end swings clear of the coil, drops to the floor and trails away.
  const end = [], ease = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, last = pts[pts.length - 1], r0 = Math.hypot(last.x, last.z);
  for (let j = 1; j <= 60; j++) { const t = j / 60, rr = r0 + 0.95 * ease(0, 0.4, t) + 0.5 * t * t, a = t * 0.4 * 6.283; end.push(V(Math.cos(a) * rr, last.y - (last.y - r) * ease(0.18, 0.75, t), Math.sin(a) * rr)); }
  s.add(tube([...pts, ...end], r, { steps: 3000, radial: 24 }), hose, xf([3.1, 0, 0.35]));
  s.add(tube(inner, r, { steps: 2600, radial: 24 }), hose, xf([3.1, 0, 0.35]));
  s.camera({ eye: [0, 6.4, 18.5], target: [0.1, 1.95, 0], fov: 28, focus: [0, 1.5, 1], aperture: 0.13 });
  s.env = { top: [0.45, 0.47, 0.42], mid: [0.46, 0.48, 0.42], low: [0.1, 0.14, 0.08] };
  s.light({ pos: [-13, 12, 4], target: [0, 1, 0], w: 7, h: 8, power: 15, soft: 0.4, color: "#fff5df" });
  s.light({ pos: [13, 7, 5], target: [0, 1, 0], w: 5, h: 10, power: 4, soft: 0.6 });
  s.grade = { spp: 108, exposure: 1.05, contrast: 0.18 };
  return s;
}
