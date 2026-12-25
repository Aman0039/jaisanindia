/** Asked before three.js is fetched, so devices without WebGL, or without a graphics chip to run it, never download it. */
let answer: boolean | undefined;
export const canRun3D = () => (answer ??= detect());

function detect() {
  const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!context) return false;
  // Not every browser reports a software renderer as a caveat, so its name is checked too.
  const info = context.getExtension("WEBGL_debug_renderer_info");
  const name = String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER));
  context.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|basic render/i.test(name);
}
