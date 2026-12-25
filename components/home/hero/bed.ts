import * as THREE from "three";
import { packBed, seeded, type Pack } from "./pack";
import { pelletGeometry } from "./studio";

const WAVE_SPEED = 15;
const TURN = 0.42; // seconds one pellet takes to change colour
const FALL = 0.95, SETTLE = 0.4;
const REACH = 2.7; // how far around the cursor pellets move aside

type BedOptions = { material: THREE.Material; halfWidth: number; radius: number; budget: number; layers: number; pour: number; sides: number; visible: (x: number, y: number, z: number) => boolean };

/** All pellet movement and colour. One instanced mesh, one small matrix update per pellet per frame. */
export class PelletBed {
  readonly mesh: THREE.InstancedMesh;
  private readonly pack: Pack;
  private readonly spin: Float32Array;
  private readonly offset: Float32Array;
  private readonly tint: Float32Array;
  private readonly from: Float32Array;
  private readonly to: Float32Array;
  private readonly flipAt: Float32Array;
  private readonly dropAt: Float32Array;
  private readonly colour: Float32Array;
  private waveEnds = -1;
  private pourEnds = -1;

  constructor(options: BedOptions) {
    this.pack = packBed(options);
    const { count, surface } = this.pack;
    const geometry = pelletGeometry(options.radius * 0.96, options.radius * 2.15, options.sides);
    geometry.setAttribute("surface", new THREE.InstancedBufferAttribute(surface, 1));
    this.mesh = new THREE.InstancedMesh(geometry, options.material, count);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.colour = new Float32Array(count * 3);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(this.colour, 3).setUsage(THREE.DynamicDrawUsage);

    this.spin = new Float32Array(count * 4);
    this.offset = new Float32Array(count * 3);
    this.tint = new Float32Array(count);
    this.from = new Float32Array(count * 3);
    this.to = new Float32Array(count * 3);
    this.flipAt = new Float32Array(count).fill(-10);
    this.dropAt = new Float32Array(count).fill(-10);

    const random = seeded(9);
    const euler = new THREE.Euler(), q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      // Most pellets lie on their side, some stand on a cut end.
      const tilt = random() < 0.16 ? (random() - 0.5) * 0.7 : Math.PI / 2 + (random() - 0.5) * 0.9;
      q.setFromEuler(euler.set(tilt, 0, random() * Math.PI * 2, "ZXY"));
      const yaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), random() * Math.PI * 2);
      yaw.multiply(q).toArray(this.spin, i * 4);
      this.tint[i] = 0.93 + random() * 0.13;
    }
  }

  get busyUntil() { return Math.max(this.waveEnds, this.pourEnds); }

  /** Sends the new colour outwards from a point on the bed. Without an origin the change is immediate. */
  paint(hex: string, now: number, origin?: THREE.Vector3) {
    const c = new THREE.Color(hex);
    const { count, position } = this.pack;
    let last = now;
    for (let i = 0; i < count; i++) {
      const k = i * 3, tint = this.tint[i];
      this.to[k] = c.r * tint; this.to[k + 1] = c.g * tint; this.to[k + 2] = c.b * tint;
      if (origin) {
        for (let a = 0; a < 3; a++) this.from[k + a] = this.colour[k + a];
        const d = Math.hypot(position[k] - origin.x, position[k + 2] - origin.z);
        this.flipAt[i] = now + d / WAVE_SPEED + (tint - 0.93) * 1.1;
        last = Math.max(last, this.flipAt[i]);
      } else {
        for (let a = 0; a < 3; a++) this.colour[k + a] = this.to[k + a];
        this.flipAt[i] = -10;
      }
    }
    this.waveEnds = origin ? last + TURN : now;
    this.mesh.instanceColor!.needsUpdate = true;
  }

  /** Height of the highest pellet on screen, from -1 at the bottom to 1 at the top. */
  crest(camera: THREE.Camera) {
    const { count, position } = this.pack, p = new THREE.Vector3();
    let top = -1;
    for (let i = 0; i < count; i++) { p.fromArray(position, i * 3).project(camera); if (Math.abs(p.x) < 1) top = Math.max(top, p.y); }
    return top;
  }

  /** Pours the last pellets of the pack onto the bed. */
  pour(now: number) {
    const { count, bed } = this.pack;
    for (let i = bed; i < count; i++) this.dropAt[i] = now + ((i - bed) / (count - bed)) * 1.9 + this.tint[i] * 0.4 - 0.37;
    this.pourEnds = now + 1.9 + 0.1 + FALL + SETTLE;
  }

  /** Moves every pellet to where it should be at this moment. */
  update(now: number, delta: number, pointer: THREE.Vector3 | null, breathe: number) {
    const { count, position } = this.pack;
    const m = this.mesh.instanceMatrix.array as Float32Array;
    const ease = 1 - Math.exp(-delta * 7);
    const waving = now < this.waveEnds + 0.1;

    for (let i = 0; i < count; i++) {
      const k = i * 3;
      const px = position[k], py = position[k + 1], pz = position[k + 2];
      let tx = 0, ty = 0, tz = 0;
      if (pointer) {
        const dx = px - pointer.x, dz = pz - pointer.z, d = Math.hypot(dx, dz);
        if (d < REACH) { const f = (1 - d / REACH) ** 2, n = 1 / (d + 0.15); tx = dx * n * f * 1.25; tz = dz * n * f * 1.25; ty = f * 0.3 - (d < 0.8 ? 0.3 : 0); }
      }
      const ox = (this.offset[k] += (tx - this.offset[k]) * ease);
      const oy = (this.offset[k + 1] += (ty - this.offset[k + 1]) * ease);
      const oz = (this.offset[k + 2] += (tz - this.offset[k + 2]) * ease);

      let x = px + ox, y = py + oy, z = pz + oz;
      y += breathe * 0.07 * (Math.sin(now * 0.7 + px * 0.28) + Math.sin(now * 0.45 + pz * 0.5));
      let roll = Math.hypot(ox, oz) * 1.3, ax = oz, az = -ox;

      if (waving) {
        const t = (now - this.flipAt[i]) / TURN;
        if (t > 0 && t < 1.2) {
          const mix = Math.min(1, t), e = mix * mix * (3 - 2 * mix);
          for (let a = 0; a < 3; a++) this.colour[k + a] = this.from[k + a] + (this.to[k + a] - this.from[k + a]) * e;
          const hop = Math.sin(Math.PI * mix);
          y += hop * 0.42; roll += hop * 0.5;
          if (ax === 0 && az === 0) ax = 1;
        } else if (t >= 1.2) for (let a = 0; a < 3; a++) this.colour[k + a] = this.to[k + a];
      }

      const drop = now - this.dropAt[i];
      if (drop < FALL + SETTLE) {
        if (drop < FALL) {
          const left = 1 - Math.max(0, drop / FALL) ** 2;
          y += left * 17; x += left * 2.4; z += left * 1.2;
          roll += left * 9; ax = this.tint[i] - 0.99; az = 0.05;
        } else { const s = (drop - FALL) / SETTLE; y += Math.abs(Math.sin(s * Math.PI * 2)) * (1 - s) ** 2 * 0.5; }
      }

      this.write(m, i, x, y, z, roll, ax, az);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (waving) this.mesh.instanceColor!.needsUpdate = true;
  }

  /** Writes position and rotation straight into the instance buffer (no per-pellet objects). */
  private write(m: Float32Array, i: number, x: number, y: number, z: number, roll: number, ax: number, az: number) {
    let qx = this.spin[i * 4], qy = this.spin[i * 4 + 1], qz = this.spin[i * 4 + 2], qw = this.spin[i * 4 + 3];
    const axis = Math.hypot(ax, az);
    if (roll > 1e-4 && axis > 1e-6) {
      const s = Math.sin(roll / 2) / axis, c = Math.cos(roll / 2), rx = ax * s, rz = az * s;
      const nx = c * qx + rx * qw - rz * qy, ny = c * qy + rz * qx - rx * qz, nz = c * qz + rz * qw + rx * qy, nw = c * qw - rx * qx - rz * qz;
      qx = nx; qy = ny; qz = nz; qw = nw;
    }
    const o = i * 16;
    m[o] = 1 - 2 * (qy * qy + qz * qz); m[o + 1] = 2 * (qx * qy + qw * qz); m[o + 2] = 2 * (qx * qz - qw * qy); m[o + 3] = 0;
    m[o + 4] = 2 * (qx * qy - qw * qz); m[o + 5] = 1 - 2 * (qx * qx + qz * qz); m[o + 6] = 2 * (qy * qz + qw * qx); m[o + 7] = 0;
    m[o + 8] = 2 * (qx * qz + qw * qy); m[o + 9] = 2 * (qy * qz - qw * qx); m[o + 10] = 1 - 2 * (qx * qx + qy * qy); m[o + 11] = 0;
    m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
  }

  dispose() { this.mesh.geometry.dispose(); this.mesh.dispose(); }
}
