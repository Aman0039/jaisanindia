import * as THREE from "three";
import { PelletBed } from "./bed";
import { duneHeight } from "./pack";
import { pelletMaterial, studioEnvironment } from "./studio";

export type PelletScene = {
  /** Spreads a new colour through the bed from the given screen point (or the middle of the bed). */
  setColour: (hex: string, from?: { x: number; y: number }) => void;
  setPointer: (point: { x: number; y: number } | null) => void;
  setRunning: (running: boolean) => void;
  dispose: () => void;
};
type SceneOptions = { host: HTMLElement; hex: string; still: boolean; /** Something the bed should stay under. It is not measured while hidden. */ under?: Element | null; onReady: () => void; onLost: () => void; onTooSlow: () => void };

const RADIUS = 0.3;

/** Throws when WebGL is not available; the caller keeps the poster in that case. */
export async function createPelletScene({ host, hex, still, under, onReady, onLost, onTooSlow }: SceneOptions): Promise<PelletScene> {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  const canvas = renderer.domElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  host.appendChild(canvas);
  // Linear, so a lit pellet has the same colour as the swatch the visitor picked.
  renderer.toneMapping = THREE.LinearToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;

  const small = host.clientWidth < 768;
  const scene = new THREE.Scene();
  const environment = studioEnvironment(renderer);
  scene.environment = environment.texture;
  const camera = new THREE.PerspectiveCamera(small ? 30 : 25, 1, 1, 80);
  const key = new THREE.DirectionalLight("#fff4e6", 2.3);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 3;
  scene.add(key, key.target);

  scene.add(new THREE.HemisphereLight("#ffffff", "#d8cbb8", 0.35));

  const material = pelletMaterial(RADIUS);
  const ground = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial());
  scene.add(ground);

  let bed: PelletBed | null = null;
  let halfWidth = 0, colour = hex, disposed = false, running = false, frame = 0, last = 0, clock = 0, drawn = 0;
  let slowFrames = 0, calm = false, ratio = Math.min(window.devicePixelRatio, 1.75), shadowTick = 0;
  let pointer: THREE.Vector3 | null = null, pointerSeen = 0;
  const ray = new THREE.Raycaster(), probe = new THREE.Vector3();

  const tintGround = () => ground.material.color.set(colour).multiplyScalar(0.03);

  function build(aspect: number) {
    bed?.dispose();
    if (bed) scene.remove(bed.mesh);
    // Half of the visible width at the crest of the dune, so the shape is composed for every screen.
    halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 25 * aspect;
    const visible = (x: number, y: number, z: number) => { probe.set(x, y, z).project(camera); return Math.abs(probe.x) < 1.1 && probe.y > -1.16; };
    bed = new PelletBed({ material, halfWidth, radius: RADIUS, budget: small ? 1300 : 3200, layers: 2, pour: small ? 110 : 260, sides: small ? 14 : 18, visible });
    bed.paint(colour, clock);
    scene.add(bed.mesh);

    const plane = new THREE.PlaneGeometry(halfWidth * 3.2, 18, 90, 40).rotateX(-Math.PI / 2).translate(0, 0, 3.4);
    const p = plane.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, duneHeight(p.getX(i), p.getZ(i), halfWidth) + 0.05);
    ground.geometry.dispose();
    ground.geometry = plane;

    key.position.set(-halfWidth * 0.5, 17, 1);
    key.target.position.set(0, 0, 3);
    const box = key.shadow.camera, span = halfWidth * 1.35;
    box.left = -span; box.right = span; box.top = 13; box.bottom = -13; box.near = 1; box.far = 50;
    box.updateProjectionMatrix();
  }

  /** How far down, in pixels, the picture has to move for the crest to clear the element above it. A short window never loses more than a quarter of the bed. */
  function drop(h: number) {
    const box = under?.getBoundingClientRect();
    if (!box?.height || !bed) return 0;
    // The crest is measured at the middle of a pellet, so there is room for the other half and a little air.
    const limit = box.bottom - host.getBoundingClientRect().top + h * 0.045;
    return Math.round(Math.min(h * 0.25, Math.max(0, limit - ((1 - bed.crest(camera)) / 2) * h)));
  }

  function fit() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 9.2, 23.5);
    camera.lookAt(0, small ? 4.6 : 3.85, 0);
    camera.clearViewOffset();
    camera.updateMatrixWorld();
    const wanted = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 25 * camera.aspect;
    if (!bed || Math.abs(wanted / halfWidth - 1) > 0.12) build(camera.aspect);
    camera.setViewOffset(w, h, 0, -drop(h), w, h);
    renderer.shadowMap.needsUpdate = true;
    draw(0);
  }

  function draw(delta: number) {
    bed?.update(clock, delta, pointer, still ? 0 : 1);
    renderer.render(scene, camera);
  }

  function loop(time: number) {
    if (!running) return;
    frame = requestAnimationFrame(loop);
    // Full speed while something is happening, half speed while the bed only breathes.
    const busy = clock < (bed?.busyUntil ?? 0) + 0.2 || time - pointerSeen < 1200;
    if (!busy && (calm || time - drawn < 30)) return;
    const elapsed = last ? (time - last) / 1000 : 0, delta = Math.min(0.1, elapsed);
    last = drawn = time;
    clock += delta;
    renderer.shadowMap.needsUpdate = busy || ++shadowTick % 3 === 0;
    draw(delta);
    if (busy) watchSpeed(elapsed);
  }

  /** Lightens the picture when the device cannot keep up, then stops the idle breathing or hands back to the still picture. */
  function watchSpeed(elapsed: number) {
    // A very late frame counts several times, so a struggling device gets help within a second or two.
    const limit = ratio > 1 ? 0.026 : 0.045;
    slowFrames = elapsed > limit ? slowFrames + Math.min(8, Math.floor(elapsed / limit)) : Math.max(0, slowFrames - 1);
    if (slowFrames < 24) return;
    slowFrames = 0;
    if (ratio <= 1) {
      calm = true;
      if (elapsed > 0.12) onTooSlow();
      return;
    }
    ratio = Math.max(1, ratio - 0.35);
    renderer.setPixelRatio(ratio);
  }

  const toBed = (point: { x: number; y: number }) => {
    const box = host.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((point.x - box.left) / box.width) * 2 - 1, 1 - ((point.y - box.top) / box.height) * 2), camera);
    const { origin, direction } = ray.ray;
    for (let t = 12; t < 40; t += 0.25) {
      const x = origin.x + direction.x * t, y = origin.y + direction.y * t, z = origin.z + direction.z * t;
      if (z > -6 && y < duneHeight(x, z, halfWidth) + RADIUS) return new THREE.Vector3(x, y, z);
    }
    return null;
  };

  const lost = (event: Event) => { event.preventDefault(); running = false; cancelAnimationFrame(frame); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);
  const observer = new ResizeObserver(() => { if (!disposed) fit(); });

  const api: PelletScene = {
    setColour(next, from) {
      if (next === colour) return;
      colour = next;
      tintGround();
      bed?.paint(next, clock, still ? undefined : (from && toBed(from)) ?? new THREE.Vector3(0, 0, 4));
      if (still) draw(0);
    },
    setPointer(point) { pointer = point && toBed(point); pointerSeen = performance.now(); },
    setRunning(next) {
      if (still || disposed || next === running) return;
      running = next; last = 0;
      cancelAnimationFrame(frame);
      if (running) frame = requestAnimationFrame(loop);
    },
    dispose() {
      if (disposed) return;
      disposed = true; running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      bed?.dispose(); material.dispose(); ground.geometry.dispose(); ground.material.dispose(); key.dispose(); environment.dispose();
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };

  tintGround();
  fit();
  await renderer.compileAsync(scene, camera);
  if (disposed) return api;
  if (!still) bed!.pour(clock + 0.5);
  renderer.shadowMap.needsUpdate = true;
  draw(0);
  observer.observe(host);
  onReady();
  return api;
}
