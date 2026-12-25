import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/** Lathe from [radius, height, cornerRadius?] points. Corners are filleted so edges catch the light. */
export function turned(points, segments = 128) {
  const out = [], P = points.map(([x, y, r = 0]) => ({ v: new THREE.Vector2(x, y), r }));
  P.forEach(({ v, r }, i) => {
    const a = P[i - 1]?.v, b = P[i + 1]?.v;
    if (!r || !a || !b) { out.push(v); return; }
    const da = a.clone().sub(v), db = b.clone().sub(v), la = da.length(), lb = db.length(); da.divideScalar(la); db.divideScalar(lb);
    const k = Math.min(r, la * 0.49, lb * 0.49), s = v.clone().addScaledVector(da, k), e = v.clone().addScaledVector(db, k);
    for (let j = 0; j <= 10; j++) { const t = j / 10, u = 1 - t; out.push(new THREE.Vector2(u * u * s.x + 2 * u * t * v.x + t * t * e.x, u * u * s.y + 2 * u * t * v.y + t * t * e.y)); }
  });
  const clean = out.filter((p, i) => i === 0 || p.distanceTo(out[i - 1]) > 1e-5);
  // Split long straight runs so smooth normals stay close to the fillets.
  const fine = [];
  clean.forEach((p, i) => { const q = clean[i - 1]; if (q) { const d = p.distanceTo(q); if (d > 0.06) { const e = Math.min(0.015, d * 0.1) / d; fine.push(q.clone().lerp(p, e)); for (let k = 1; k < 4; k++) fine.push(q.clone().lerp(p, e + (1 - 2 * e) * (k / 4))); fine.push(q.clone().lerp(p, 1 - e)); } } fine.push(p); });
  return weldSeam(new THREE.LatheGeometry(fine.map((p) => new THREE.Vector2(Math.max(p.x, 1e-4), p.y)), segments), fine.length, segments);
}

/** Recomputes normals and joins them where a lathe closes. */
export function weldSeam(g, row, seg) {
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let j = 0; j < row; j++) {
    const a = j, b = seg * row + j, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

/** Vertical ribs around a turned part between two heights (screw caps). */
export function knurl(g, y0, y1, count, depth) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z);
    if (y < y0 || y > y1 || r < 1e-3) continue;
    const e = Math.min(1, (y - y0) / 0.06, (y1 - y) / 0.06), k = 1 - (depth / r) * e * Math.pow(0.5 + 0.5 * Math.cos(Math.atan2(z, x) * count), 3);
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

export const box = (w, h, d, r, seg = 8) => new RoundedBoxGeometry(w, h, d, seg, r);
export const tube = (points, radius, { steps = 600, radial = 20, closed = false } = {}) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), steps, radius, radial, closed);
export const ring = (r, t, seg = 128) => new THREE.TorusGeometry(r, t, 24, seg);

/** Sweeps a rounded-rectangle section along a path. `at(t)` gives { c, u, v, w, h } (centre, axes, half sizes). */
export function loft(at, steps = 80, around = 48, power = 4) {
  const pos = [], idx = [], row = around + 1;
  for (let i = 0; i <= steps; i++) {
    const { c, u, v, w, h } = at(i / steps);
    for (let k = 0; k <= around; k++) {
      const a = (k / around) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a), m = (Math.abs(cs) ** power + Math.abs(sn) ** power) ** (-1 / power);
      pos.push(c.x + u.x * w * cs * m + v.x * h * sn * m, c.y + u.y * w * cs * m + v.y * h * sn * m, c.z + u.z * w * cs * m + v.z * h * sn * m);
      if (i < steps && k < around) { const p = i * row + k; idx.push(p, p + row, p + 1, p + 1, p + row, p + row + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let i = 0; i <= steps; i++) { const a = i * row, b = a + around, v = new THREE.Vector3().fromBufferAttribute(n, a).add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}

export function roundedRect(w, h, r, x = 0, y = 0) {
  const s = new THREE.Shape(), a = x - w / 2, b = y - h / 2;
  s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.absarc(a + w - r, b + r, r, -Math.PI / 2, 0); s.lineTo(a + w, b + h - r); s.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2);
  s.lineTo(a + r, b + h); s.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
/** Extrusion with a true rounded edge; the outline keeps its size. Creases are kept only between flat faces. */
export function slab(shape, depth, edge, segments = 8, curves = 48) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - edge * 2, bevelEnabled: true, bevelThickness: edge, bevelSize: edge, bevelOffset: -edge, bevelSegments: segments, curveSegments: curves }).translate(0, 0, edge - depth / 2);
  return creased(g, 0.6);
}
/** Smooth normals across small angles only (three's toCreasedNormals, kept local for speed). */
export function creased(g, limit) {
  const p = g.index ? g.toNonIndexed() : g, a = p.attributes.position, n = a.count, key = new Map(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), out = new Float32Array(n * 3), fn = [];
  for (let i = 0; i < n; i += 3) {
    A.fromBufferAttribute(a, i); B.fromBufferAttribute(a, i + 1); C.fromBufferAttribute(a, i + 2);
    const f = B.sub(A).cross(C.sub(A)).clone(); fn.push(f);
    for (let k = 0; k < 3; k++) { const id = `${Math.round(a.getX(i + k) * 1e4)},${Math.round(a.getY(i + k) * 1e4)},${Math.round(a.getZ(i + k) * 1e4)}`; const l = key.get(id); if (l) l.push(i + k); else key.set(id, [i + k]); }
  }
  const unit = fn.map((f) => f.clone().normalize()), c = Math.cos(limit);
  for (const l of key.values()) for (const i of l) {
    A.set(0, 0, 0); const u = unit[(i / 3) | 0];
    let flat = null; // big flat faces keep their own normal, so bevels never shade them
    for (const j of l) { const t = (j / 3) | 0; if (unit[t].dot(u) > c) { A.add(fn[t]); if (Math.abs(unit[t].z) > 0.99999) flat = unit[t]; } }
    if (flat) A.copy(flat);
    A.normalize().toArray(out, i * 3);
  }
  p.setAttribute("normal", new THREE.BufferAttribute(out, 3));
  return p;
}

/** Rounded box with a round opening in its front face, built from clean rings so the flat front stays flawless. */
export function cabinet({ w, h, d, r, edge, cx, cy, hole, x = 0, y = 0, around = 960 }) {
  const inside = (px, py, inset) => { const qx = Math.abs(px - x) - (w / 2 - r), qy = Math.abs(py - y) - (h / 2 - r); return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r + inset < 0; };
  const reach = (a, inset) => { let lo = 0, hi = w + h; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (inside(cx + Math.cos(a) * m, cy + Math.sin(a) * m, inset)) lo = m; else hi = m; } return lo; };
  const rings = [], arc = (fn, n = 10) => { for (let i = 0; i <= n; i++) rings.push(fn((i / n) * Math.PI / 2)); }, F = d / 2;
  rings.push({ hole: true, inset: 0, z: F - 1.2 });
  arc((t) => ({ hole: true, inset: edge * 0.4 * (1 - Math.cos(t)), z: F - edge * 0.4 * (1 - Math.sin(t)) }));
  arc((t) => ({ inset: edge * (1 - Math.sin(t)), z: F - edge * (1 - Math.cos(t)) }));
  arc((t) => ({ inset: edge * (1 - Math.cos(t)), z: -F + edge * (1 - Math.sin(t)) }));
  const angles = Array.from({ length: around + 1 }, (_, k) => (k / around) * Math.PI * 2), pos = [], idx = [], row = around + 1;
  rings.forEach((g, i) => angles.forEach((a, k) => {
    const m = g.hole ? hole + g.inset : reach(a, g.inset);
    pos.push(cx + Math.cos(a) * m, cy + Math.sin(a) * m, g.z);
    if (i + 1 < rings.length && k < around) { const p = i * row + k; idx.push(p, p + row, p + 1, p + 1, p + row, p + row + 1); }
  }));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return creased(g, 0.6);
}
