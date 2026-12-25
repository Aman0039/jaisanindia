struct Node { lo: vec3f, left: u32, hi: vec3f, count: u32 }
struct Inst { r0: vec4f, r1: vec4f, r2: vec4f, root: u32, mat: u32, noShadow: u32, pad: u32 }
struct Mat {
  base: vec3f, rough: f32,
  coat: f32, coatRough: f32, metal: f32, ior: f32,
  emit: vec3f, trans: f32,
  sigA: vec3f, sigS: f32,
  flop: vec3f, flopPow: f32,
  bumpScale: f32, bump: f32, mottle: f32, thin: f32,
}
struct Light { c: vec3f, soft: f32, u: vec3f, area: f32, v: vec3f, prob: f32, n: vec3f, cdf: f32, e: vec3f, pad: f32 }
struct Params {
  eye: vec3f, focus: f32,
  right: vec3f, aperture: f32,
  up: vec3f, tanHalf: f32,
  fwd: vec3f, clampMax: f32,
  envTop: vec3f, nLights: u32,
  envMid: vec3f, maxBounce: u32,
  envLow: vec3f, frame: u32,
  size: vec2u, y0: u32, spp: u32,
}
struct Hit { t: f32, u: f32, v: f32, tri: u32, inst: u32 }

@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var<storage, read> nodes: array<Node>;
@group(0) @binding(2) var<storage, read> tris: array<vec4f>;
@group(0) @binding(3) var<storage, read> norms: array<vec4f>;
@group(0) @binding(4) var<storage, read> insts: array<Inst>;
@group(0) @binding(5) var<storage, read> mats: array<Mat>;
@group(0) @binding(6) var<storage, read> lights: array<Light>;
@group(0) @binding(7) var<storage, read_write> accum: array<vec4f>;

const PI = 3.14159265;
const FAR = 1e20;
const NONE = 0xffffffffu;

var<private> seed: u32;
fn rnd() -> f32 {
  seed = seed * 747796405u + 2891336453u;
  let w = ((seed >> ((seed >> 28u) + 4u)) ^ seed) * 277803737u;
  return f32(((w >> 22u) ^ w) >> 8u) / 16777216.0;
}
fn mixSeed(a: u32, b: u32) -> u32 {
  var x = a * 1664525u + b * 1013904223u + 374761393u;
  x ^= x >> 15u; x *= 2246822519u; x ^= x >> 13u; x *= 3266489917u; x ^= x >> 16u;
  return x;
}

// ---- intersection -------------------------------------------------------
fn box(lo: vec3f, hi: vec3f, o: vec3f, inv: vec3f, tMax: f32) -> f32 {
  let a = (lo - o) * inv; let b = (hi - o) * inv;
  let mn = min(a, b); let mx = max(a, b);
  let t0 = max(max(mn.x, mn.y), max(mn.z, 0.0));
  let t1 = min(min(mx.x, mx.y), min(mx.z, tMax));
  return select(FAR, t0, t0 <= t1);
}
fn safeInv(d: vec3f) -> vec3f {
  let s = select(vec3f(-1.0), vec3f(1.0), d >= vec3f(0.0));
  return s / max(abs(d), vec3f(1e-9));
}
// One stack walks both levels. A node reference packs the leaf size into the top three bits.
fn refOf(n: Node) -> u32 { return n.left | (n.count << 29u); }
fn trace(wo: vec3f, wd: vec3f, tMax: f32, any: bool) -> Hit {
  var best = Hit(tMax, 0.0, 0.0, NONE, NONE);
  var stack: array<u32, 44>;
  var sp = 0u; var ref_ = refOf(nodes[0]); var inst = NONE;
  var o = wo; var d = wd; var inv = safeInv(d);
  for (var guard = 0u; guard < 4096u; guard++) {
    let count = ref_ >> 29u; let left = ref_ & 0x1fffffffu;
    if (count == 0u) {
      let L = nodes[left]; let R = nodes[left + 1u];
      let a = box(L.lo, L.hi, o, inv, best.t); let b = box(R.lo, R.hi, o, inv, best.t);
      if (min(a, b) < FAR) {
        let near = select(refOf(R), refOf(L), a <= b);
        if (max(a, b) < FAR) { stack[sp] = select(refOf(L), refOf(R), a <= b); sp++; }
        ref_ = near; continue;
      }
    } else if (inst == NONE) {
      if (!(any && insts[left].noShadow == 1u)) {
        let r0 = insts[left].r0; let r1 = insts[left].r1; let r2 = insts[left].r2;
        o = vec3f(dot(r0, vec4f(wo, 1.0)), dot(r1, vec4f(wo, 1.0)), dot(r2, vec4f(wo, 1.0)));
        d = vec3f(dot(r0.xyz, wd), dot(r1.xyz, wd), dot(r2.xyz, wd)); inv = safeInv(d);
        let root = insts[left].root;
        if (box(nodes[root].lo, nodes[root].hi, o, inv, best.t) < FAR) {
          inst = left; stack[sp] = NONE; sp++; ref_ = refOf(nodes[root]); continue;
        }
        o = wo; d = wd; inv = safeInv(d);
      }
    } else {
      for (var i = left; i < left + count; i++) {
        let e1 = tris[i * 3u + 1u].xyz; let e2 = tris[i * 3u + 2u].xyz;
        let p = cross(d, e2); let f = 1.0 / dot(e1, p); let s = o - tris[i * 3u].xyz;
        let u = f * dot(s, p); let q = cross(s, e1); let v = f * dot(d, q); let t = f * dot(e2, q);
        if (u >= 0.0 && v >= 0.0 && u + v <= 1.0 && t > 1e-5 && t < best.t) { best = Hit(t, u, v, i, inst); }
      }
      if (any && best.inst != NONE) { return best; }
    }
    if (sp == 0u) { break; }
    sp--; ref_ = stack[sp];
    if (ref_ == NONE) {
      inst = NONE; o = wo; d = wd; inv = safeInv(d);
      if (sp == 0u) { break; }
      sp--; ref_ = stack[sp];
    }
  }
  return best;
}

// ---- noise --------------------------------------------------------------
fn hash3(p: vec3i) -> f32 {
  let h = mixSeed((bitcast<u32>(p.x) * 73856093u) ^ (bitcast<u32>(p.y) * 19349663u), bitcast<u32>(p.z) * 83492791u);
  return f32(h >> 8u) / 16777216.0;
}
fn vnoise(p: vec3f) -> f32 {
  let i = vec3i(floor(p)); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
  let a = mix(mix(hash3(i), hash3(i + vec3i(1, 0, 0)), w.x), mix(hash3(i + vec3i(0, 1, 0)), hash3(i + vec3i(1, 1, 0)), w.x), w.y);
  let b = mix(mix(hash3(i + vec3i(0, 0, 1)), hash3(i + vec3i(1, 0, 1)), w.x), mix(hash3(i + vec3i(0, 1, 1)), hash3(i + vec3i(1, 1, 1)), w.x), w.y);
  return mix(a, b, w.z);
}
fn fbm(p: vec3f) -> f32 { return vnoise(p) * 0.55 + vnoise(p * 2.13 + 7.1) * 0.3 + vnoise(p * 4.41 + 3.7) * 0.15; }

// ---- microfacet helpers -------------------------------------------------
fn onb(n: vec3f) -> mat3x3f {
  let s = select(-1.0, 1.0, n.z >= 0.0);
  let a = -1.0 / (s + n.z); let b = n.x * n.y * a;
  return mat3x3f(vec3f(1.0 + s * n.x * n.x * a, s * b, -s * n.x), vec3f(b, s + n.y * n.y * a, -n.y), n);
}
fn schlick(f0: vec3f, c: f32) -> vec3f { return f0 + (1.0 - f0) * pow(saturate(1.0 - c), 5.0); }
fn f0of(ior: f32) -> f32 { let r = (ior - 1.0) / (ior + 1.0); return r * r; }
fn ggxD(nh: f32, a: f32) -> f32 { let a2 = a * a; let d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (PI * d * d); }
fn lam(c: f32, a: f32) -> f32 { let c2 = c * c; return 0.5 * (sqrt(1.0 + a * a * (1.0 - c2) / max(c2, 1e-6)) - 1.0); }
fn ggxSpec(no: f32, ni: f32, nh: f32, a: f32) -> f32 { return ggxD(nh, a) / ((1.0 + lam(no, a) + lam(ni, a)) * 4.0 * no); }
fn ggxPdf(no: f32, nh: f32, a: f32) -> f32 { return ggxD(nh, a) / ((1.0 + lam(no, a)) * 4.0 * no); }
fn vndf(wo: vec3f, n: vec3f, a: f32) -> vec3f {
  let B = onb(n); let v = wo * B;
  let vh = normalize(vec3f(a * v.x, a * v.y, v.z));
  let phi = 2.0 * PI * rnd(); let z = (1.0 - rnd()) * (1.0 + vh.z) - vh.z;
  let s = sqrt(saturate(1.0 - z * z));
  let h = vec3f(s * cos(phi), s * sin(phi), z) + vh;
  return normalize(B * normalize(vec3f(a * h.x, a * h.y, max(1e-6, h.z))));
}
fn fresnelD(c: f32, eta: f32) -> f32 {
  let g2 = eta * eta - 1.0 + c * c;
  if (g2 <= 0.0) { return 1.0; }
  let g = sqrt(g2); let a = (g - c) / (g + c); let b = (c * (g + c) - 1.0) / (c * (g - c) + 1.0);
  return 0.5 * a * a * (1.0 + b * b);
}
struct Surf { base: vec3f, coat: f32, ac: f32, ab: f32, metal: f32, f0: f32, pc: f32 }
fn evalS(s: Surf, n: vec3f, wo: vec3f, wi: vec3f) -> vec4f {
  let ni = dot(n, wi); let no = max(dot(n, wo), 1e-3);
  if (ni <= 0.0) { return vec4f(0.0); }
  let h = normalize(wo + wi); let nh = saturate(dot(n, h)); let vh = saturate(dot(wo, h));
  let att = (1.0 - s.coat * schlick(vec3f(s.f0), no).x) * (1.0 - s.coat * schlick(vec3f(s.f0), ni).x);
  var f = s.coat * schlick(vec3f(s.f0), vh) * ggxSpec(no, ni, nh, s.ac);
  f += att * (1.0 - s.metal) * s.base * ni / PI;
  f += att * s.metal * schlick(s.base, vh) * ggxSpec(no, ni, nh, s.ab);
  let pdf = s.pc * ggxPdf(no, nh, s.ac) + (1.0 - s.pc) * (s.metal * ggxPdf(no, nh, s.ab) + (1.0 - s.metal) * ni / PI);
  return vec4f(f, pdf);
}
fn sampleS(s: Surf, n: vec3f, wo: vec3f) -> vec3f {
  if (rnd() < s.pc) { return reflect(-wo, vndf(wo, n, s.ac)); }
  if (rnd() < s.metal) { return reflect(-wo, vndf(wo, n, s.ab)); }
  let phi = 2.0 * PI * rnd(); let r2 = rnd(); let r = sqrt(r2);
  return onb(n) * vec3f(r * cos(phi), r * sin(phi), sqrt(1.0 - r2));
}

// ---- lights -------------------------------------------------------------
fn profile(a: f32, b: f32, soft: f32) -> f32 {
  if (soft <= 0.0) { return 1.0; }
  return smoothstep(0.0, soft, 1.0 - abs(a)) * smoothstep(0.0, soft, 1.0 - abs(b));
}
fn env(d: vec3f) -> vec3f {
  if (d.y > 0.0) { return mix(P.envMid, P.envTop, smoothstep(0.0, 0.9, d.y)); }
  return mix(P.envMid, P.envLow, smoothstep(0.0, 0.5, -d.y));
}
fn lightHits(o: vec3f, d: vec3f, tMax: f32, pdfB: f32, spec: bool) -> vec3f {
  var sum = vec3f(0.0);
  for (var i = 0u; i < P.nLights; i++) {
    let L = lights[i]; let c = -dot(d, L.n);
    if (c <= 0.0) { continue; }
    let t = dot(o - L.c, L.n) / c;
    if (t <= 0.0 || t >= tMax) { continue; }
    let q = o + d * t - L.c;
    let a = dot(q, L.u) / dot(L.u, L.u); let b = dot(q, L.v) / dot(L.v, L.v);
    if (abs(a) > 1.0 || abs(b) > 1.0) { continue; }
    var w = 1.0;
    if (!spec) { let pl = L.prob * t * t / (c * L.area); w = pdfB * pdfB / (pdfB * pdfB + pl * pl); }
    sum += L.e * profile(a, b, L.soft) * w;
  }
  return sum;
}
fn direct(p: vec3f, n: vec3f, s: Surf, wo: vec3f) -> vec3f {
  let r = rnd(); var k = 0u;
  while (k + 1u < P.nLights && r > lights[k].cdf) { k++; }
  let L = lights[k];
  let a = rnd() * 2.0 - 1.0; let b = rnd() * 2.0 - 1.0;
  let q = L.c + L.u * a + L.v * b - p;
  let d2 = dot(q, q); let d = sqrt(d2); let wi = q / d; let c = -dot(wi, L.n);
  if (c <= 0.0) { return vec3f(0.0); }
  let f = evalS(s, n, wo, wi);
  if (f.w <= 0.0) { return vec3f(0.0); }
  if (trace(p, wi, d * 0.9999, true).inst != NONE) { return vec3f(0.0); }
  let pl = L.prob * d2 / (c * L.area);
  return f.xyz * L.e * profile(a, b, L.soft) / pl * (pl * pl / (pl * pl + f.w * f.w));
}

fn radiance(ro: vec3f, rd: vec3f) -> vec3f {
  var o = ro; var d = rd; var thr = vec3f(1.0); var sum = vec3f(0.0);
  var spec = true; var pdfB = 1.0; var med = NONE; var bounce = 0u; var primary = true;
  for (var step = 0u; step < 160u; step++) {
    let h = trace(o, d, FAR, false);
    if (med != NONE) {
      let M = mats[med];
      var s = FAR;
      if (M.sigS > 0.0) { s = -log(max(rnd(), 1e-9)) / M.sigS; }
      if (s < h.t) {
        o += d * s; thr *= exp(-M.sigA * s);
        let g = 0.4; let q = (1.0 - g * g) / (1.0 - g + 2.0 * g * rnd());
        let c = (1.0 + g * g - q * q) / (2.0 * g); let sn = sqrt(saturate(1.0 - c * c)); let phi = 2.0 * PI * rnd();
        d = normalize(onb(d) * vec3f(sn * cos(phi), sn * sin(phi), c));
        let k = max(thr.x, max(thr.y, thr.z));
        if (k < 0.1) { if (rnd() > k * 10.0) { break; } thr /= k * 10.0; }
        continue;
      }
      if (h.inst != NONE) { thr *= exp(-M.sigA * h.t); } else { break; }
    }
    if (!primary) {
      var l = lightHits(o, d, h.t, pdfB, spec);
      if (h.inst == NONE) { l += env(d); }
      let c = thr * l;
      sum += c * min(1.0, P.clampMax / max(max(c.x, max(c.y, c.z)), 1e-6));
    }
    if (h.inst == NONE) { if (primary) { sum += env(d); } break; }
    let I = insts[h.inst]; let m = mats[I.mat]; let w = 1.0 - h.u - h.v;
    let nl = norms[h.tri * 3u].xyz * w + norms[h.tri * 3u + 1u].xyz * h.u + norms[h.tri * 3u + 2u].xyz * h.v;
    let gl = cross(tris[h.tri * 3u + 1u].xyz, tris[h.tri * 3u + 2u].xyz);
    var n = normalize(I.r0.xyz * nl.x + I.r1.xyz * nl.y + I.r2.xyz * nl.z);
    var ng = normalize(I.r0.xyz * gl.x + I.r1.xyz * gl.y + I.r2.xyz * gl.z);
    let entering = dot(ng, d) < 0.0;
    if (!entering) { ng = -ng; }
    if (dot(n, ng) < 0.0) { n = -n; }
    let wo = -d; let p = o + d * h.t;
    let po = vec3f(dot(I.r0, vec4f(p, 1.0)), dot(I.r1, vec4f(p, 1.0)), dot(I.r2, vec4f(p, 1.0)));
    let tint = vec3f(tris[h.tri * 3u].w, tris[h.tri * 3u + 1u].w, tris[h.tri * 3u + 2u].w);
    var base = m.base * tint;
    if (m.bumpScale > 0.0) {
      let q = po * m.bumpScale + f32(I.pad % 977u) * 1.7; let e = 0.35; let c0 = fbm(q);
      if (m.bump > 0.0) {
        let gr = vec3f(fbm(q + vec3f(e, 0.0, 0.0)), fbm(q + vec3f(0.0, e, 0.0)), fbm(q + vec3f(0.0, 0.0, e))) - c0;
        let gw = I.r0.xyz * gr.x + I.r1.xyz * gr.y + I.r2.xyz * gr.z;
        n = normalize(n - m.bump * (gw - n * dot(gw, n)) / e);
      }
      base *= 1.0 + m.mottle * (c0 * 2.0 - 1.0);
    }
    if (dot(n, wo) < 0.02) { n = normalize(n + wo * (0.03 - dot(n, wo))); }
    // Glow comes from inside the plastic, so it is strongest face-on and fades toward the edges.
    if (m.emit.y > 0.0) { let no = saturate(dot(n, wo)); sum += thr * m.emit * tint * (0.22 + 0.78 * no * no) * (0.55 + 0.9 * fbm(po * 1.6 + f32(I.pad % 613u))); }
    let eps = 1e-4 * max(1.0, h.t * 0.05);
    // Values below 1 mix a cloudy, diffuse body into the clear plastic.
    if (m.trans > 0.0 && (med != NONE || rnd() < m.trans)) {
      let hN = vndf(wo, n, max(m.coatRough * m.coatRough, 1e-4));
      let c = saturate(dot(wo, hN));
      if (m.thin > 0.5) {
        let f = fresnelD(c, m.ior); let R = 2.0 * f / (1.0 + f);
        if (rnd() < R) { d = reflect(d, hN); o = p + ng * eps; } else { o = p - ng * eps; thr *= base; if (primary) { step = max(step, 1u); } spec = true; bounce++; if (bounce > P.maxBounce * 2u) { break; } continue; }
      } else {
        let eta = select(1.0 / m.ior, m.ior, entering);
        if (rnd() < fresnelD(c, eta)) { d = reflect(d, hN); o = p + ng * eps; if (dot(d, ng) < 0.0) { d = reflect(d, ng); } }
        else {
          d = normalize(refract(d, hN, 1.0 / eta)); o = p - ng * eps;
          if (entering) { med = I.mat; } else { med = NONE; }
        }
      }
      spec = true; primary = false; bounce++;
      // Deep stacks of clear pellets: stop early and stand in the average surroundings.
      if (bounce > P.maxBounce * 2u) { sum += thr * P.envMid * 0.4; break; }
      let k = max(thr.x, max(thr.y, thr.z));
      if (k < 0.3) { if (rnd() > k / 0.3) { break; } thr /= k / 0.3; }
      continue;
    }
    primary = false;
    var s: Surf;
    s.base = base;
    if (m.flopPow > 0.0) { s.base = mix(base, m.flop, pow(1.0 - saturate(dot(n, wo)), m.flopPow)); }
    s.coat = m.coat; s.ac = max(m.coatRough * m.coatRough, 1e-3); s.ab = max(m.rough * m.rough, 1e-3);
    s.metal = m.metal; s.f0 = f0of(m.ior);
    let fr = m.coat * schlick(vec3f(s.f0), dot(n, wo)).x;
    s.pc = select(0.0, clamp(fr / (fr + (1.0 - fr) * max(s.base.x, max(s.base.y, s.base.z))), 0.12, 0.9), m.coat > 0.0);
    o = p + ng * eps;
    if (P.nLights > 0u) {
      let l = thr * direct(o, n, s, wo);
      let k = max(l.x, max(l.y, l.z));
      sum += l * min(1.0, select(P.clampMax * 4.0, P.clampMax, bounce > 0u) / max(k, 1e-6));
    }
    d = sampleS(s, n, wo);
    if (dot(d, ng) <= 0.0) { break; }
    let f = evalS(s, n, wo, d);
    if (f.w <= 1e-9) { break; }
    thr *= f.xyz / f.w; pdfB = f.w; spec = false; bounce++;
    if (bounce > P.maxBounce) { break; }
    if (bounce > 2u) {
      let k = min(0.96, max(thr.x, max(thr.y, thr.z)));
      if (rnd() > k) { break; }
      thr /= k;
    }
  }
  return sum;
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let px = vec2u(id.x, id.y + P.y0);
  if (px.x >= P.size.x || px.y >= P.size.y) { return; }
  let idx = px.y * P.size.x + px.x;
  var acc = vec4f(0.0);
  for (var k = 0u; k < P.spp; k++) {
    seed = mixSeed(idx, P.frame * 16u + k);
    // Gaussian pixel filter for clean edges.
    let g = 0.45 * sqrt(-2.0 * log(max(rnd(), 1e-6))); let a = 2.0 * PI * rnd();
    let ndc = (vec2f(px) + 0.5 + g * vec2f(cos(a), sin(a))) / vec2f(P.size) * 2.0 - 1.0;
    let asp = f32(P.size.x) / f32(P.size.y);
    let dir = P.fwd + P.right * (ndc.x * asp * P.tanHalf) - P.up * (ndc.y * P.tanHalf);
    let la = 2.0 * PI * rnd(); let lr = P.aperture * sqrt(rnd());
    let off = P.right * (lr * cos(la)) + P.up * (lr * sin(la));
    let c = radiance(P.eye + off, normalize(dir * P.focus - off));
    if (all(c >= vec3f(0.0)) && all(c < vec3f(1e6))) { acc += vec4f(c, 1.0); }
  }
  accum[idx + (P.frame & 1u) * P.size.x * P.size.y] += acc;
}
