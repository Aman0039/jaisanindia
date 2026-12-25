import * as THREE from "three";
import { rng } from "./studio.js";

// Position-based rigid bodies for short rounded cylinders (diameter about 1).
// Contacts test points on one pellet against the exact distance field of the other.
const ROUND = 0.12;

function surfacePoints(r, h) {
  const pts = [], k = ROUND * 0.293;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) { const a = ((i + (s > 0 ? 0.5 : 0)) / 8) * Math.PI * 2; pts.push(Math.cos(a) * (r - k), s * (h - k), Math.sin(a) * (r - k)); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; pts.push(Math.cos(a) * r * 0.5, s * h, Math.sin(a) * r * 0.5); }
  }
  for (const y of [-0.45, 0, 0.45]) for (let i = 0; i < 8; i++) { const a = ((i + y) / 8) * Math.PI * 2; pts.push(Math.cos(a) * r, y * h, Math.sin(a) * r); }
  return pts;
}

/** Settling is slow, so finished beds are kept in the tool's cache folder. */
export async function settled(options) {
  const text = JSON.stringify(options, (_, v) => (typeof v === "function" ? String(v) : v)) + settle;
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const key = `/cache/bed-${[...new Uint8Array(hash)].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("")}`;
  const hit = await fetch(key);
  const list = hit.ok ? await hit.json() : settle(options).map((b) => ({ ...b, pos: b.pos.toArray(), quat: b.quat.toArray() }));
  if (!hit.ok) await fetch(key, { method: "PUT", body: JSON.stringify(list) });
  return list.map((b) => ({ ...b, pos: new THREE.Vector3(...b.pos), quat: new THREE.Quaternion(...b.quat) }));
}

/** Drops `count` pellets into a bed and lets them come to rest. `floor(x, z)` is the ground height. `at` starts them from given points instead, `fence(x, z)` returns how far a pellet must move to stay inside a shape. More `grip` lets heaps stand steeper. */
export function settle({ count, width, depth, floor = () => 0, seed = 1, steps = 300, length = [0.42, 0.56], walls = true, spawn = 1.18, at, fence, grip = 0.5 }) {
  const rand = rng(seed), n = at?.length ?? count;
  const x = new Float32Array(n * 3), px = new Float32Array(n * 3), v = new Float32Array(n * 3), w = new Float32Array(n * 3);
  const q = new Float32Array(n * 4), pq = new Float32Array(n * 4), R = new Float32Array(n * 9), rad = new Float32Array(n), half = new Float32Array(n), pts = [];
  const nx = Math.floor(width / spawn), nz = Math.floor(depth / spawn);
  for (let i = 0; i < n; i++) {
    const layer = Math.floor(i / (nx * nz)), ix = i % nx, iz = Math.floor(i / nx) % nz;
    const X = (ix + 0.5 + (rand() - 0.5) * 0.3) * spawn - (nx * spawn) / 2, Z = (iz + 0.5 + (rand() - 0.5) * 0.3) * spawn - (nz * spawn) / 2;
    x.set(at?.[i] ?? [X, floor(X, Z) + 0.8 + layer * spawn + rand() * 0.2, Z], i * 3);
    q.set(new THREE.Quaternion(rand() - 0.5, rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().toArray(), i * 4);
    rad[i] = 0.48 + rand() * 0.04; half[i] = length[0] + rand() * (length[1] - length[0]);
    pts.push(surfacePoints(rad[i], half[i]));
  }
  const rot = (i) => {
    const a = q[i * 4], b = q[i * 4 + 1], c = q[i * 4 + 2], d = q[i * 4 + 3], o = i * 9;
    R[o] = 1 - 2 * (b * b + c * c); R[o + 1] = 2 * (a * b - c * d); R[o + 2] = 2 * (a * c + b * d);
    R[o + 3] = 2 * (a * b + c * d); R[o + 4] = 1 - 2 * (a * a + c * c); R[o + 5] = 2 * (b * c - a * d);
    R[o + 6] = 2 * (a * c - b * d); R[o + 7] = 2 * (b * c + a * d); R[o + 8] = 1 - 2 * (a * a + b * b);
  };
  const turn = (i, rx, ry, rz) => {
    const o = i * 4, a = q[o], b = q[o + 1], c = q[o + 2], d = q[o + 3];
    let A = a + 0.5 * (rx * d + ry * c - rz * b), B = b + 0.5 * (ry * d + rz * a - rx * c), C = c + 0.5 * (rz * d + rx * b - ry * a), D = d - 0.5 * (rx * a + ry * b + rz * c);
    const l = 1 / Math.hypot(A, B, C, D); q[o] = A * l; q[o + 1] = B * l; q[o + 2] = C * l; q[o + 3] = D * l; rot(i);
  };
  const IW = 7; // inverse inertia for unit inverse mass
  /** Pushes pellet i (and j, if any) apart at point P along N by depth d, with friction. */
  const push = (i, j, Px, Py, Pz, Nx, Ny, Nz, d) => {
    const ax = Px - x[i * 3], ay = Py - x[i * 3 + 1], az = Pz - x[i * 3 + 2];
    let cx = ay * Nz - az * Ny, cy = az * Nx - ax * Nz, cz = ax * Ny - ay * Nx;
    let W = 1 + IW * (cx * cx + cy * cy + cz * cz), bx = 0, by = 0, bz = 0, ex = 0, ey = 0, ez = 0;
    if (j >= 0) { bx = Px - x[j * 3]; by = Py - x[j * 3 + 1]; bz = Pz - x[j * 3 + 2]; ex = by * Nz - bz * Ny; ey = bz * Nx - bx * Nz; ez = bx * Ny - by * Nx; W += 1 + IW * (ex * ex + ey * ey + ez * ez); }
    const L = (d / W) * 0.7;
    x[i * 3] += Nx * L; x[i * 3 + 1] += Ny * L; x[i * 3 + 2] += Nz * L; turn(i, cx * L * IW, cy * L * IW, cz * L * IW);
    if (j >= 0) { x[j * 3] -= Nx * L; x[j * 3 + 1] -= Ny * L; x[j * 3 + 2] -= Nz * L; turn(j, -ex * L * IW, -ey * L * IW, -ez * L * IW); }
    let tx = x[i * 3] - px[i * 3], ty = x[i * 3 + 1] - px[i * 3 + 1], tz = x[i * 3 + 2] - px[i * 3 + 2];
    if (j >= 0) { tx -= x[j * 3] - px[j * 3]; ty -= x[j * 3 + 1] - px[j * 3 + 1]; tz -= x[j * 3 + 2] - px[j * 3 + 2]; }
    const dn = tx * Nx + ty * Ny + tz * Nz; tx -= dn * Nx; ty -= dn * Ny; tz -= dn * Nz;
    const tl = Math.hypot(tx, ty, tz); if (tl < 1e-7) return;
    const s = Math.min(1, (grip * L * 2) / tl) * (j >= 0 ? 0.5 : 1);
    x[i * 3] -= tx * s; x[i * 3 + 1] -= ty * s; x[i * 3 + 2] -= tz * s;
    if (j >= 0) { x[j * 3] += tx * s; x[j * 3 + 1] += ty * s; x[j * 3 + 2] += tz * s; }
  };
  const test = (i, j) => { // points of i against pellet j
    const P = pts[i], a = i * 9, b = j * 9, r = rad[j] - ROUND, h = half[j] - ROUND;
    const ux = x[j * 3] - x[i * 3], uy = x[j * 3 + 1] - x[i * 3 + 1], uz = x[j * 3 + 2] - x[i * 3 + 2], len = Math.hypot(ux, uy, uz) || 1e-6;
    if (len > 1.5) return;
    const vx = R[a] * ux + R[a + 3] * uy + R[a + 6] * uz, vy = R[a + 1] * ux + R[a + 4] * uy + R[a + 7] * uz, vz = R[a + 2] * ux + R[a + 5] * uy + R[a + 8] * uz, reach = len * (len - 0.76);
    let best = -0.004, bx, by, bz, gx, gy, gz;
    for (let k = 0; k < P.length; k += 3) {
      if (P[k] * vx + P[k + 1] * vy + P[k + 2] * vz < reach) continue; // this point cannot reach pellet j
      const X = R[a] * P[k] + R[a + 1] * P[k + 1] + R[a + 2] * P[k + 2] + x[i * 3], Y = R[a + 3] * P[k] + R[a + 4] * P[k + 1] + R[a + 5] * P[k + 2] + x[i * 3 + 1], Z = R[a + 6] * P[k] + R[a + 7] * P[k + 1] + R[a + 8] * P[k + 2] + x[i * 3 + 2];
      const dx = X - x[j * 3], dy = Y - x[j * 3 + 1], dz = Z - x[j * 3 + 2];
      const lx = R[b] * dx + R[b + 3] * dy + R[b + 6] * dz, ly = R[b + 1] * dx + R[b + 4] * dy + R[b + 7] * dz, lz = R[b + 2] * dx + R[b + 5] * dy + R[b + 8] * dz;
      const rl = Math.hypot(lx, lz) || 1e-6, qr = rl - r, qy = Math.abs(ly) - h;
      const d = Math.min(Math.max(qr, qy), 0) + Math.hypot(Math.max(qr, 0), Math.max(qy, 0)) - ROUND;
      if (d < best) {
        let mr = Math.max(qr, 0), my = Math.max(qy, 0); if (mr === 0 && my === 0) { if (qr > qy) mr = 1; else my = 1; }
        const m = 1 / Math.hypot(mr, my), nxl = (lx / rl) * mr * m, nyl = Math.sign(ly) * my * m, nzl = (lz / rl) * mr * m;
        best = d; bx = X; by = Y; bz = Z;
        gx = R[b] * nxl + R[b + 1] * nyl + R[b + 2] * nzl; gy = R[b + 3] * nxl + R[b + 4] * nyl + R[b + 5] * nzl; gz = R[b + 6] * nxl + R[b + 7] * nyl + R[b + 8] * nzl;
      }
    }
    if (best < -0.004) push(i, j, bx, by, bz, gx, gy, gz, -best);
  };
  const ground = (i) => {
    const P = pts[i], a = i * 9, e = 0.05;
    if (x[i * 3 + 1] - floor(x[i * 3], x[i * 3 + 2]) > 1.2) return;
    for (let k = 0; k < P.length; k += 3) {
      const X = R[a] * P[k] + R[a + 1] * P[k + 1] + R[a + 2] * P[k + 2] + x[i * 3], Y = R[a + 3] * P[k] + R[a + 4] * P[k + 1] + R[a + 5] * P[k + 2] + x[i * 3 + 1], Z = R[a + 6] * P[k] + R[a + 7] * P[k + 1] + R[a + 8] * P[k + 2] + x[i * 3 + 2];
      const f = floor(X, Z), d = f - Y; if (d <= 0) continue;
      const sx = (f - floor(X + e, Z)) / e, sz = (f - floor(X, Z + e)) / e, l = 1 / Math.hypot(sx, 1, sz);
      push(i, -1, X, Y, Z, sx * l, l, sz * l, d * l);
    }
  };
  for (let i = 0; i < n; i++) rot(i);
  const dt = 1 / 50, cell = 1.5, gw = Math.ceil(width / cell) + 6, gd = Math.ceil(depth / cell) + 6, pairs = [];
  for (let s = 0; s < steps; s++) {
    const damp = s < steps * 0.6 ? 0.985 : 0.93;
    for (let i = 0; i < n; i++) {
      v[i * 3 + 1] -= 9 * dt;
      for (let k = 0; k < 3; k++) { px[i * 3 + k] = x[i * 3 + k]; x[i * 3 + k] += v[i * 3 + k] * dt; }
      pq.set(q.subarray(i * 4, i * 4 + 4), i * 4); turn(i, w[i * 3] * dt, w[i * 3 + 1] * dt, w[i * 3 + 2] * dt);
    }
    if (s % 3 === 0) {
      pairs.length = 0; const grid = new Map();
      const key = (a, b, c) => (a + gw * (b + gd * (c + 4)));
      const co = (i) => [Math.floor((x[i * 3] + width / 2) / cell) + 3, Math.floor((x[i * 3 + 2] + depth / 2) / cell) + 3, Math.floor(x[i * 3 + 1] / cell)];
      for (let i = 0; i < n; i++) {
        const [a, b, c] = co(i);
        for (let A = a - 1; A <= a + 1; A++) for (let B = b - 1; B <= b + 1; B++) for (let C = c - 1; C <= c + 1; C++) for (const j of grid.get(key(A, B, C)) ?? []) {
          const dx = x[i * 3] - x[j * 3], dy = x[i * 3 + 1] - x[j * 3 + 1], dz = x[i * 3 + 2] - x[j * 3 + 2];
          if (dx * dx + dy * dy + dz * dz < 2.2) pairs.push(i, j);
        }
        const k = key(a, b, c), g = grid.get(k); if (g) g.push(i); else grid.set(k, [i]);
      }
    }
    for (let it = 0; it < 2; it++) {
      for (let k = 0; k < pairs.length; k += 2) { test(pairs[k], pairs[k + 1]); test(pairs[k + 1], pairs[k]); }
      for (let i = 0; i < n; i++) {
        ground(i);
        if (fence) { const [a, b] = fence(x[i * 3], x[i * 3 + 2]); x[i * 3] += a; x[i * 3 + 2] += b; }
        if (walls) { x[i * 3] = Math.max(-width / 2, Math.min(width / 2, x[i * 3])); x[i * 3 + 2] = Math.max(-depth / 2, Math.min(depth / 2, x[i * 3 + 2])); }
      }
    }
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) v[i * 3 + k] = Math.max(-6, Math.min(6, ((x[i * 3 + k] - px[i * 3 + k]) / dt) * damp));
      const o = i * 4, a = q[o], b = q[o + 1], c = q[o + 2], d = q[o + 3], A = -pq[o], B = -pq[o + 1], C = -pq[o + 2], D = pq[o + 3], sg = Math.sign(d * D - a * A - b * B - c * C) || 1, m = (2 * sg * damp * 0.97) / dt;
      w[i * 3] = (d * A + a * D + b * C - c * B) * m; w[i * 3 + 1] = (d * B - a * C + b * D + c * A) * m; w[i * 3 + 2] = (d * C + a * B - b * A + c * D) * m;
    }
  }
  return Array.from({ length: n }, (_, i) => ({ pos: V3(x, i), quat: new THREE.Quaternion(q[i * 4], q[i * 4 + 1], q[i * 4 + 2], q[i * 4 + 3]), radius: rad[i], half: half[i], id: i }));
}
const V3 = (a, i) => new THREE.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
