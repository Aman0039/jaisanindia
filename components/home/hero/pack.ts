/** Seeded random numbers, so every visit (and the poster) shows the same bed. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Height of the dune. u runs from -1 (left edge of the screen) to 1 (right edge). */
export function duneHeight(x: number, z: number, halfWidth: number) {
  const u = x / halfWidth;
  const crest = 0.35 + 2.9 * smooth(-0.35, 1, u) + 0.35 * Math.sin(u * 3.4 + 2.2);
  const ridge = -2.6 + Math.sin(u * 2.4) * 1.1;
  const d = z - ridge;
  const slope = d > 0 ? Math.exp(-((d / 7.5) ** 2)) : Math.exp(-((d / 3.4) ** 2));
  return crest * slope + 0.16 * Math.sin(x * 0.55 + z * 0.4) + 0.1 * Math.sin(z * 0.9 - x * 0.3);
}

export type Pack = { count: number; bed: number; position: Float32Array; surface: Float32Array };
type PackOptions = {
  halfWidth: number; radius: number; budget: number; layers: number; pour: number;
  /** Keeps pellets that the camera can never see out of the count. */
  visible: (x: number, y: number, z: number) => boolean;
};

const BACK = -6.5, FRONT = 13;

/**
 * Drops pellets one at a time and lets each roll to the lowest free place near where it landed.
 * Height is measured from the dune, so the bed keeps an even depth on the slope.
 */
export function packBed({ halfWidth, radius, budget, layers, pour, visible }: PackOptions): Pack {
  const random = seeded(71);
  const height = (x: number, z: number) => duneHeight(x, z, halfWidth);
  const reach = halfWidth * 1.7;

  const spots: [number, number][] = [];
  const step = radius * 2;
  for (let z = BACK; z <= FRONT; z += step) for (let x = -reach; x <= reach; x += step) if (visible(x, height(x, z), z)) spots.push([x, z]);

  const bed = Math.min(budget - pour, Math.round(spots.length * layers));
  const count = bed + pour;
  const position = new Float32Array(count * 3);
  const surface = new Float32Array(count);

  const cell = radius * 2;
  const grid = new Map<number, number[]>();
  const key = (cx: number, cz: number) => cx * 4096 + cz;
  const near = (x: number, z: number, visit: (i: number) => void) => {
    const cx = Math.floor(x / cell), cz = Math.floor(z / cell);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) grid.get(key(cx + a, cz + b))?.forEach(visit);
  };
  const restHeight = (x: number, z: number) => {
    const floor = height(x, z);
    let top = floor + radius;
    near(x, z, (i) => {
      const d2 = (position[i * 3] - x) ** 2 + (position[i * 3 + 2] - z) ** 2;
      if (d2 < cell * cell) top = Math.max(top, position[i * 3 + 1] + Math.sqrt(cell * cell - d2));
    });
    return top - floor;
  };

  for (let i = 0; i < count; i++) {
    let x: number, z: number;
    if (i < bed) {
      const spot = spots[Math.floor(random() * spots.length)];
      x = spot[0] + (random() - 0.5) * step; z = spot[1] + (random() - 0.5) * step;
    } else {
      // The poured pellets land loosely along the high side of the dune.
      x = halfWidth * (0.42 + (random() + random() + random() - 1.5) * 0.5); z = -1.6 + (random() + random() - 1) * 4.2;
    }
    let depth = restHeight(x, z);
    for (let k = 0, reachStep = radius * 0.7; k < 9; k++) {
      const turn = random() * Math.PI * 2;
      let best = depth, bx = x, bz = z;
      for (let s = 0; s < 6; s++) {
        const nx = x + Math.cos(turn + s * 1.047) * reachStep, nz = z + Math.sin(turn + s * 1.047) * reachStep;
        const d = restHeight(nx, nz);
        if (d < best) { best = d; bx = nx; bz = nz; }
      }
      if (best >= depth) reachStep *= 0.6;
      depth = best; x = bx; z = bz;
    }
    position[i * 3] = x; position[i * 3 + 1] = height(x, z) + depth; position[i * 3 + 2] = z;
    const k = key(Math.floor(x / cell), Math.floor(z / cell));
    const bucket = grid.get(k);
    if (bucket) bucket.push(i); else grid.set(k, [i]);
  }

  for (let i = 0; i < count; i++) {
    const x = position[i * 3], y = position[i * 3 + 1], z = position[i * 3 + 2];
    let top = y;
    near(x, z, (j) => {
      if (i < bed && j >= bed) return;
      const d = Math.hypot(position[j * 3] - x, position[j * 3 + 2] - z);
      if (d < cell * 0.9) top = Math.max(top, position[j * 3 + 1]);
    });
    surface[i] = top;
  }

  // Front pellets first, so the GPU can skip the ones hidden behind them.
  const order = Array.from({ length: count }, (_, i) => i);
  const front = [...order.slice(0, bed).sort((a, b) => position[b * 3 + 2] - position[a * 3 + 2]), ...order.slice(bed)];
  return {
    count, bed,
    position: Float32Array.from(front.flatMap((i) => [position[i * 3], position[i * 3 + 1], position[i * 3 + 2]])),
    surface: Float32Array.from(front, (i) => surface[i]),
  };
}
