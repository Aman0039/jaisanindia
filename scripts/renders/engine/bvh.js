// Binned SAH BVH over axis-aligned boxes. Children of an inner node are stored next to each other.
const BINS = 14;

export function buildBvh(lo, hi, count, maxLeaf) {
  const order = new Uint32Array(count).map((_, i) => i);
  const cen = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) cen[i] = (lo[i] + hi[i]) * 0.5;
  const nodes = { lo: new Float32Array(count * 6), hi: new Float32Array(count * 6), left: new Uint32Array(count * 2), count: new Uint32Array(count * 2), size: 1 };
  const bounds = (n, start, end) => {
    const a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity];
    for (let i = start; i < end; i++) {
      const p = order[i] * 3;
      for (let k = 0; k < 3; k++) { if (lo[p + k] < a[k]) a[k] = lo[p + k]; if (hi[p + k] > b[k]) b[k] = hi[p + k]; }
    }
    nodes.lo.set(a, n * 3); nodes.hi.set(b, n * 3);
  };
  const area = (b, o) => { const x = b[o + 3] - b[o], y = b[o + 4] - b[o + 1], z = b[o + 5] - b[o + 2]; return x < 0 ? 0 : x * y + y * z + z * x; };
  const bin = new Float64Array(BINS * 6), num = new Uint32Array(BINS), rightCost = new Float64Array(BINS);
  const acc = new Float64Array(6);
  const reset = (b) => { for (let i = 0; i < b.length; i += 6) { b[i] = b[i + 1] = b[i + 2] = Infinity; b[i + 3] = b[i + 4] = b[i + 5] = -Infinity; } };
  const merge = (b, o) => { for (let k = 0; k < 3; k++) { if (b[o + k] < acc[k]) acc[k] = b[o + k]; if (b[o + k + 3] > acc[k + 3]) acc[k + 3] = b[o + k + 3]; } };

  bounds(0, 0, count);
  const stack = [[0, 0, count]];
  while (stack.length) {
    const [n, start, end] = stack.pop();
    const total = end - start;
    if (total <= maxLeaf) { nodes.left[n] = start; nodes.count[n] = total; continue; }
    const cl = [Infinity, Infinity, Infinity], ch = [-Infinity, -Infinity, -Infinity];
    for (let i = start; i < end; i++) { const p = order[i] * 3; for (let k = 0; k < 3; k++) { const c = cen[p + k]; if (c < cl[k]) cl[k] = c; if (c > ch[k]) ch[k] = c; } }
    let best = Infinity, axis = -1, split = 0;
    for (let k = 0; k < 3; k++) {
      const ext = ch[k] - cl[k];
      if (ext < 1e-12) continue;
      reset(bin); num.fill(0);
      const scale = (BINS * 0.9999) / ext;
      for (let i = start; i < end; i++) {
        const p = order[i] * 3, b = ((cen[p + k] - cl[k]) * scale) | 0, o = b * 6;
        num[b]++;
        for (let j = 0; j < 3; j++) { if (lo[p + j] < bin[o + j]) bin[o + j] = lo[p + j]; if (hi[p + j] > bin[o + j + 3]) bin[o + j + 3] = hi[p + j]; }
      }
      reset(acc); let c = 0;
      for (let b = BINS - 1; b > 0; b--) { merge(bin, b * 6); c += num[b]; rightCost[b] = c ? area(acc, 0) * c : Infinity; }
      reset(acc); c = 0;
      for (let b = 0; b < BINS - 1; b++) {
        merge(bin, b * 6); c += num[b];
        const cost = (c ? area(acc, 0) * c : Infinity) + rightCost[b + 1];
        if (cost < best) { best = cost; axis = k; split = b; }
      }
    }
    let mid;
    if (axis < 0) mid = (start + end) >> 1;
    else {
      const scale = (BINS * 0.9999) / (ch[axis] - cl[axis]);
      let i = start, j = end - 1;
      while (i <= j) {
        if ((((cen[order[i] * 3 + axis] - cl[axis]) * scale) | 0) <= split) i++;
        else { const t = order[i]; order[i] = order[j]; order[j] = t; j--; }
      }
      mid = i;
      if (mid === start || mid === end) mid = (start + end) >> 1;
    }
    const l = nodes.size; nodes.size += 2;
    nodes.left[n] = l; nodes.count[n] = 0;
    bounds(l, start, mid); bounds(l + 1, mid, end);
    stack.push([l, start, mid], [l + 1, mid, end]);
  }
  return { nodes, order };
}
