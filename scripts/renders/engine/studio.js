import * as THREE from "three";
import { buildBvh } from "./bvh.js";

export const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const xf = (pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) => new THREE.Matrix4().compose(
  V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), typeof scale === "number" ? V(scale, scale, scale) : V(...scale));

/** Small deterministic random generator so renders repeat exactly. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const DEFAULT = { color: "#ffffff", rough: 0.5, coat: 1, coatRough: 0.2, metal: 0, ior: 1.5, emit: [0, 0, 0], glass: 0, absorb: [0, 0, 0], scatter: 0, flop: [0, 0, 0], flopPow: 0, bumpScale: 0, bump: 0, mottle: 0, thin: 0 };
const rgb = (c) => (Array.isArray(c) ? c : lin(c));

/** Collects geometry, materials, softboxes and a camera, then packs them for the GPU. */
export class Studio {
  geos = []; insts = []; mats = []; lights = [];
  env = { top: [0.5, 0.5, 0.5], mid: [0.35, 0.35, 0.35], low: [0.15, 0.15, 0.15] };
  view = {}; grade = {};

  mat(o) { this.mats.push({ ...DEFAULT, ...o }); return this.mats.length - 1; }

  /** `mat` is an options object or an index returned by mat(). `at` is one matrix or a list. */
  add(geometry, mat, at = xf(), { noShadow = false } = {}) {
    let g = this.geos.indexOf(geometry);
    if (g < 0) g = this.geos.push(geometry) - 1;
    const m = typeof mat === "number" ? mat : this.mat(mat);
    for (const matrix of Array.isArray(at) ? at : [at]) this.insts.push({ g, m, matrix, noShadow });
  }

  /** A rectangular softbox. `soft` 0..1 feathers its edge. It lights the scene but is never seen directly. */
  light({ pos, target = [0, 0, 0], w, h, color = "#ffffff", power = 5, soft = 0.5, roll = 0 }) {
    const c = V(...pos), n = V(...target).sub(c).normalize();
    const u = V(0, 1, 0).cross(n); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize().applyAxisAngle(n, roll);
    const v = n.clone().cross(u);
    this.lights.push({ c, n, u: u.multiplyScalar(w / 2), v: v.multiplyScalar(h / 2), area: w * h, e: rgb(color).map((x) => x * power), soft });
  }

  /** Sweeping studio backdrop: floor, large-radius curve, wall. */
  backdrop(color, { back = -30, radius = 14, width = 160, front = 80, height = 80, y = 0, ...mat } = {}) {
    const prof = [[front, 0]];
    for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI / 2; prof.push([back + radius - Math.sin(a) * radius, radius - Math.cos(a) * radius]); }
    prof.push([back, height]);
    const pos = [], nor = [], idx = [];
    prof.forEach(([z, yy], i) => {
      const a = i === 0 ? 0 : i > 48 ? Math.PI / 2 : ((i - 1) / 48) * Math.PI / 2;
      for (const x of [-width / 2, width / 2]) { pos.push(x, yy + y, z); nor.push(0, Math.cos(a), Math.sin(a)); }
    });
    for (let i = 0; i < prof.length - 1; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    this.add(g, { color, coat: 0.35, coatRough: 0.6, ...mat });
  }

  camera({ eye, target, fov = 30, focus, aperture = 0 }) {
    const e = V(...eye), t = V(...target), fwd = t.clone().sub(e).normalize();
    const right = fwd.clone().cross(V(0, 1, 0)).normalize(), up = right.clone().cross(fwd);
    const f = focus ? (typeof focus === "number" ? focus : V(...focus).sub(e).dot(fwd)) : t.distanceTo(e);
    this.view = { eye: e, fwd, right, up, tanHalf: Math.tan((fov * Math.PI) / 360), focus: f, aperture };
  }

  pack() {
    const blas = this.geos.map(packGeometry);
    const n = this.insts.length, lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), box = new THREE.Box3();
    this.insts.forEach((it, i) => {
      const s = blas[it.g];
      box.min.fromArray(s.bvh.nodes.lo, 0); box.max.fromArray(s.bvh.nodes.hi, 0); box.applyMatrix4(it.matrix);
      box.min.toArray(lo, i * 3); box.max.toArray(hi, i * 3);
    });
    const tlas = buildBvh(lo, hi, n, 1);
    const nodeTotal = tlas.nodes.size + blas.reduce((a, b) => a + b.bvh.nodes.size, 0);
    const triTotal = blas.reduce((a, b) => a + b.count, 0);
    const nodes = new ArrayBuffer(nodeTotal * 32), nf = new Float32Array(nodes), nu = new Uint32Array(nodes);
    const tris = new Float32Array(triTotal * 12), norms = new Float32Array(triTotal * 12);
    let nOff = 0, tOff = 0;
    const put = (src, primOff) => {
      for (let i = 0; i < src.size; i++) {
        const o = (nOff + i) * 8, leaf = src.count[i] > 0;
        nf.set(src.lo.subarray(i * 3, i * 3 + 3), o); nf.set(src.hi.subarray(i * 3, i * 3 + 3), o + 4);
        nu[o + 3] = src.left[i] + (leaf ? primOff : nOff); nu[o + 7] = src.count[i];
      }
      const root = nOff; nOff += src.size; return root;
    };
    put(tlas.nodes, 0);
    for (const b of blas) { b.root = put(b.bvh.nodes, tOff); tris.set(b.tris, tOff * 12); norms.set(b.norms, tOff * 12); tOff += b.count; }

    const insts = new ArrayBuffer(n * 64), inf = new Float32Array(insts), inu = new Uint32Array(insts), inv = new THREE.Matrix4();
    tlas.order.forEach((src, i) => {
      const it = this.insts[src], e = inv.copy(it.matrix).invert().elements, o = i * 16;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) inf[o + r * 4 + c] = e[c * 4 + r];
      inu.set([blas[it.g].root, it.m, it.noShadow ? 1 : 0, src], o + 12);
    });
    const mats = new Float32Array(this.mats.length * 24);
    this.mats.forEach((m, i) => mats.set([...rgb(m.color), m.rough, m.coat, m.coatRough, m.metal, m.ior, ...rgb(m.emit), m.glass, ...m.absorb, m.scatter, ...rgb(m.flop), m.flopPow, m.bumpScale, m.bump, m.mottle, m.thin], i * 24));
    const power = this.lights.map((l) => Math.max(...l.e) * Math.sqrt(l.area)), sum = power.reduce((a, b) => a + b, 0) || 1;
    const lights = new Float32Array(Math.max(1, this.lights.length) * 20); let cdf = 0;
    this.lights.forEach((l, i) => { const p = power[i] / sum; cdf += p; lights.set([...l.c, l.soft, ...l.u, l.area, ...l.v, p, ...l.n, cdf, ...l.e, 0], i * 20); });
    return { nodes, tris, norms, insts, mats, lights, stats: { triangles: triTotal, instances: n } };
  }
}

function packGeometry(g) {
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, nr = g.attributes.normal, col = g.attributes.color, ix = g.index?.array;
  const count = (ix ? ix.length : p.count) / 3;
  const lo = new Float32Array(count * 3), hi = new Float32Array(count * 3);
  const at = (t, k) => (ix ? ix[t * 3 + k] : t * 3 + k);
  for (let t = 0; t < count; t++) {
    const a = at(t, 0), b = at(t, 1), c = at(t, 2);
    for (let k = 0; k < 3; k++) {
      const x = p.array[a * 3 + k], y = p.array[b * 3 + k], z = p.array[c * 3 + k];
      lo[t * 3 + k] = Math.min(x, y, z); hi[t * 3 + k] = Math.max(x, y, z);
    }
  }
  const bvh = buildBvh(lo, hi, count, 3), tris = new Float32Array(count * 12), norms = new Float32Array(count * 12);
  bvh.order.forEach((t, i) => {
    const o = i * 12, v = [at(t, 0), at(t, 1), at(t, 2)];
    for (let k = 0; k < 3; k++) {
      const a = p.array[v[0] * 3 + k];
      tris[o + k] = a; tris[o + 4 + k] = p.array[v[1] * 3 + k] - a; tris[o + 8 + k] = p.array[v[2] * 3 + k] - a;
      tris[o + k * 4 + 3] = col ? (col.array[v[0] * 3 + k] + col.array[v[1] * 3 + k] + col.array[v[2] * 3 + k]) / 3 : 1;
      for (let j = 0; j < 3; j++) norms[o + j * 4 + k] = nr.array[v[j] * 3 + k];
    }
  });
  return { bvh, tris, norms, count };
}
