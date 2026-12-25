import * as THREE from "three";
import { rng } from "./studio.js";

/** A strand-cut pellet: unit radius 0.5 and half length 0.5, rounded edges, slightly uneven. `detail` multiplies the mesh for close-ups. */
export function pelletGeometry(seed, detail = 1) {
  const r = rng(seed), round = 0.1, prof = [];
  const dome = 0.012 + r() * 0.03, seg = 9 * detail, cap = 8 * detail, side = 6 * detail, around = 56 * detail;
  for (let i = 0; i <= cap; i++) { const t = (i / cap) * (0.5 - round); prof.push([t, -0.5 - dome * (1 - (t / 0.4) ** 2)]); }
  for (let i = 1; i <= seg; i++) { const a = (i / seg) * Math.PI / 2; prof.push([0.5 - round + Math.sin(a) * round, -0.5 + round - Math.cos(a) * round]); }
  for (let i = 1; i <= side; i++) prof.push([0.5, -0.4 + (i / side) * 0.8]);
  for (let i = 1; i <= seg; i++) { const a = (i / seg) * Math.PI / 2; prof.push([0.5 - round + Math.cos(a) * round, 0.4 + Math.sin(a) * round]); }
  for (let i = 1; i <= cap; i++) { const t = (1 - i / cap) * (0.5 - round); prof.push([t, 0.5 + dome * (1 - (t / 0.4) ** 2)]); }
  const g = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(Math.max(x, 1e-4), y)), around);
  const p = g.attributes.position, oval = 0.02 + r() * 0.05, ph = r() * 6.28, slant = (r() - 0.5) * 0.14, sa = r() * 6.28, waist = (r() - 0.35) * 0.05;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = Math.atan2(z, x), k = 1 + oval * Math.cos(2 * (a - ph)) + 0.012 * Math.cos(3 * a + ph) - waist * (1 - (y / 0.5) ** 2);
    x *= k; z *= k; y += slant * (x * Math.cos(sa) + z * Math.sin(sa)) * (y > 0 ? 1 : -0.6);
    p.setXYZ(i, x, y, z);
  }
  // Recompute normals, then weld the lathe seam.
  g.computeVertexNormals();
  const n = g.attributes.normal, row = prof.length;
  for (let j = 0; j < row; j++) {
    const a = j, b = around * row + j, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}
export const pelletSet = (n = 7) => Array.from({ length: n }, (_, i) => pelletGeometry(i * 77 + 5));
export const pelletMatrix = (b) => new THREE.Matrix4().compose(b.pos, b.quat, new THREE.Vector3(b.radius * 2, b.half * 2, b.radius * 2));
