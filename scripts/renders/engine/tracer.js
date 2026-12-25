const U = { STORAGE: 0x80, UNIFORM: 0x40, COPY_SRC: 0x04, COPY_DST: 0x08, MAP_READ: 0x01 };

async function shader(dev, file) {
  const code = dev.createShaderModule({ code: await (await fetch(new URL(file, import.meta.url))).text() });
  const errors = (await code.getCompilationInfo()).messages.filter((m) => m.type === "error").map((m) => `${file} ${m.lineNum}: ${m.message}`);
  if (errors.length) throw new Error(errors.join("\n"));
  return code;
}

/** Path traces a studio on WebGPU, removes the remaining noise and returns linear RGB floats. */
export async function render(studio, { width, height, spp, bounces = 6, clamp = 8, denoise = 0.55, onProgress }) {
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
  const { maxStorageBufferBindingSize, maxBufferSize } = adapter.limits;
  const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize, maxBufferSize } });
  let failed = null;
  dev.addEventListener("uncapturederror", (e) => { failed ??= e.error.message; });
  dev.lost.then((i) => { if (i.reason !== "destroyed") failed ??= `device lost: ${i.message}`; });

  const pipe = (code, entryPoint) => dev.createComputePipelineAsync({ layout: "auto", compute: { module: code, entryPoint } });
  const bind = (pipeline, list) => dev.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: list.map(([binding, buffer]) => ({ binding, resource: { buffer } })) });
  const buffer = (size, usage) => dev.createBuffer({ size, usage });
  const upload = (src) => { const b = buffer(src.byteLength, U.STORAGE | U.COPY_DST); dev.queue.writeBuffer(b, 0, src); return b; };
  // Work goes out in short horizontal tiles, well under the Windows GPU watchdog.
  const tile = async (pipeline, group, y, rows) => {
    const enc = dev.createCommandEncoder(), pass = enc.beginComputePass(), t = performance.now();
    pass.setPipeline(pipeline); pass.setBindGroup(0, group);
    pass.dispatchWorkgroups(Math.ceil(width / 8), Math.ceil(Math.min(rows, height - y) / 8)); pass.end();
    dev.queue.submit([enc.finish()]); await dev.queue.onSubmittedWorkDone();
    if (failed) throw new Error(failed);
    return performance.now() - t;
  };

  const trace = await pipe(await shader(dev, "./shader.wgsl"), "main");
  onProgress?.("shader compiled");
  const data = studio.pack(), count = width * height;
  const params = buffer(128, U.UNIFORM | U.COPY_DST), accum = buffer(count * 32, U.STORAGE);
  const group = bind(trace, [params, ...[data.nodes, data.tris, data.norms, data.insts, data.mats, data.lights].map(upload), accum].map((b, i) => [i, b]));
  const raw = new ArrayBuffer(128), f = new Float32Array(raw), u = new Uint32Array(raw), v = studio.view, e = studio.env;
  f.set([...v.eye, v.focus, ...v.right, v.aperture, ...v.up, v.tanHalf, ...v.fwd, clamp, ...e.top, 0, ...e.mid, 0, ...e.low, 0]);
  u[19] = studio.lights.length; u[23] = bounces; u.set([width, height, 0, 1], 28);

  const started = performance.now();
  let rows = 32, slowest = 0;
  for (let frame = 0; frame < spp; frame++) {
    slowest = 0;
    for (let y = 0; y < height; y += rows) {
      u[27] = frame; u[30] = y; dev.queue.writeBuffer(params, 0, raw);
      slowest = Math.max(slowest, await tile(trace, group, y, rows));
    }
    if (frame < 4) rows = Math.min(Math.ceil(height / 8) * 8, Math.max(8, Math.floor((rows * 250) / Math.max(slowest, 5) / 8) * 8));
    if (frame % 16 === 0) onProgress?.(`frame ${frame + 1} of ${spp}, ${Math.round((performance.now() - started) / 1000)} s`);
  }

  const work = buffer(count * 32, U.STORAGE), result = buffer(count * 32, U.STORAGE | U.COPY_SRC), dn = buffer(16, U.UNIFORM | U.COPY_DST);
  const filters = await shader(dev, "./denoise.wgsl"), dRaw = new ArrayBuffer(16);
  new Uint32Array(dRaw).set([width, height]); new Float32Array(dRaw)[3] = denoise;
  for (const [name, used, step] of [["prepare", [0, 1, 2], 256], ["variance", [0, 2, 3], 128], ["filterImage", [0, 2, 3], 16]]) {
    const p = await pipe(filters, name), g = bind(p, [[0, dn], [1, accum], [2, work], [3, result]].filter(([i]) => used.includes(i)));
    for (let y = 0; y < height; y += step) { new Uint32Array(dRaw)[2] = y; dev.queue.writeBuffer(dn, 0, dRaw); await tile(p, g, y, step); }
  }
  onProgress?.(`denoised, ${Math.round((performance.now() - started) / 1000)} s`);

  const read = buffer(count * 16, U.COPY_DST | U.MAP_READ), enc = dev.createCommandEncoder();
  enc.copyBufferToBuffer(result, count * 16, read, 0, count * 16); dev.queue.submit([enc.finish()]);
  await read.mapAsync(1);
  const src = new Float32Array(read.getMappedRange()), pixels = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) for (let k = 0; k < 3; k++) pixels[i * 3 + k] = src[i * 4 + k];
  dev.destroy();
  return { pixels, stats: data.stats };
}
