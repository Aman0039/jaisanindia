// Dual-buffer non-local means (after Rousselle et al. 2012). The frames are split into two halves;
// each half is filtered with weights measured on the other, so noise is not mistaken for detail.
struct D { size: vec2u, y0: u32, strength: f32 }
@group(0) @binding(0) var<uniform> U: D;
@group(0) @binding(1) var<storage, read> accum: array<vec4f>;
@group(0) @binding(2) var<storage, read_write> work: array<vec4f>;
@group(0) @binding(3) var<storage, read_write> result: array<vec4f>;

fn at(p: vec2i) -> u32 { let q = clamp(p, vec2i(0), vec2i(U.size) - 1); return u32(q.y) * U.size.x + u32(q.x); }
fn total() -> u32 { return U.size.x * U.size.y; }

@compute @workgroup_size(8, 8)
fn prepare(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2u(id.x, id.y + U.y0); if (p.x >= U.size.x || p.y >= U.size.y) { return; }
  let i = p.y * U.size.x + p.x;
  for (var h = 0u; h < 2u; h++) { let c = accum[i + h * total()]; work[i + h * total()] = vec4f(log(1.0 + c.xyz / max(c.w, 1.0)), 0.0); }
}

@compute @workgroup_size(8, 8)
fn variance(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(vec2u(id.x, id.y + U.y0)); if (p.x >= i32(U.size.x) || p.y >= i32(U.size.y)) { return; }
  var s = 0.0;
  for (var y = -3; y <= 3; y++) { for (var x = -3; x <= 3; x++) { let k = at(p + vec2i(x, y)); let d = work[k].xyz - work[k + total()].xyz; s += dot(d, d); } }
  result[at(p)] = vec4f(s / (49.0 * 6.0));
}

fn dist(h: u32, p: vec2i, q: vec2i, vp: f32, vq: f32) -> f32 {
  var s = 0.0;
  for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) { let o = vec2i(x, y); let d = work[at(p + o) + h].xyz - work[at(q + o) + h].xyz; s += dot(d, d); } }
  return max(0.0, s / 75.0 - (vp + min(vp, vq))) / (1e-7 + U.strength * U.strength * (vp + vq));
}

@compute @workgroup_size(8, 8)
fn filterImage(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(vec2u(id.x, id.y + U.y0)); if (p.x >= i32(U.size.x) || p.y >= i32(U.size.y)) { return; }
  let n = total(); let i = at(p); let vp = accumVar(i);
  var a = vec4f(0.0); var b = vec4f(0.0);
  for (var y = -6; y <= 6; y++) { for (var x = -6; x <= 6; x++) {
    let q = p + vec2i(x, y); let k = at(q); let vq = accumVar(k);
    a += vec4f(work[k].xyz, 1.0) * exp(-dist(n, p, q, vp, vq)); b += vec4f(work[k + n].xyz, 1.0) * exp(-dist(0u, p, q, vp, vq));
  } }
  let clean = 0.5 * (a.xyz / a.w + b.xyz / b.w); let noisy = 0.5 * (work[i].xyz + work[i + n].xyz);
  result[i + n] = vec4f(exp(mix(clean, noisy, 0.12)) - 1.0, 1.0);
}
fn accumVar(i: u32) -> f32 { return result[i].x; }
