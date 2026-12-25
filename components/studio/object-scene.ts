import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Finish } from "@/content/shades";
import { bottleCap, bottleProfile, closure, plaque, type ObjectForm } from "./object-profile";

export type ObjectSpec = { hex: string; finish: Finish; form: ObjectForm };

function makeMaterial({ hex, finish }: ObjectSpec) {
  const color = new THREE.Color(hex);
  const base = new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.25, side: THREE.DoubleSide });
  if (finish === "Pearl") base.setValues({ roughness: 0.32, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.7, iridescenceIOR: 1.7, sheen: 1, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.4 });
  if (finish === "Metallic") base.setValues({ roughness: 0.3, metalness: 0.72, clearcoat: 0.6, clearcoatRoughness: 0.12 });
  if (finish === "Fluorescent") base.setValues({ emissive: color, emissiveIntensity: 0.32, roughness: 0.45, clearcoat: 0.2 });
  if (finish === "Translucent") base.setValues({ color: new THREE.Color("#ffffff"), transmission: 1, thickness: 0.32, attenuationColor: color, attenuationDistance: 0.6, roughness: 0.16, ior: 1.42, clearcoat: 0 });
  return base;
}

/** Turned cap with a shallow recessed top, then grip ribs pressed into the side wall. */
function ribbedCap(radius: number, height: number, ribs: number, depth: number) {
  const round = radius * 0.09, rim = radius * 0.8, recess = radius * 0.035;
  const outline: [number, number][] = [[0, 0], [radius - round * 0.4, 0], [radius, round * 0.4]];
  for (let i = 1; i < 16; i++) outline.push([radius, round * 0.4 + ((height - round * 1.4) * i) / 16]);
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); outline.push([radius - round + Math.cos(a) * round, height - round + Math.sin(a) * round]); }
  outline.push([rim + recess, height]);
  for (let i = 1; i <= 4; i++) outline.push([rim + recess * (1 - i / 4), height - recess * (0.5 - 0.5 * Math.cos((i / 4) * Math.PI))]);
  outline.push([0, height - recess]);

  const geometry = new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(r, y)), ribs * 10);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const r = Math.hypot(x, z);
    if (r < radius * 0.985) continue;
    const fade = THREE.MathUtils.smoothstep(y, 0.02 * height, 0.12 * height) * (1 - THREE.MathUtils.smoothstep(y, 0.8 * height, 0.92 * height));
    const scale = (r - depth * fade * (0.5 + 0.5 * Math.cos(Math.atan2(z, x) * ribs)) ** 2) / r;
    position.setXYZ(i, x * scale, y, z * scale);
  }
  return toCreasedNormals(geometry, 0.9);
}

function makeObject(form: ObjectForm, material: THREE.MeshPhysicalMaterial) {
  const group = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, y = 0, own = material) => { const mesh = new THREE.Mesh(geometry, own); mesh.position.y = y; mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh); };
  if (form === "bottle") {
    add(new THREE.LatheGeometry(bottleProfile.map(([r, y]) => new THREE.Vector2(r, y)), 128));
    add(ribbedCap(bottleCap.radius, bottleCap.height, 48, 0.018), bottleCap.base);
  } else if (form === "closure") {
    add(ribbedCap(closure.radius, closure.height, 84, 0.03));
  } else {
    // One slab per wall thickness, flush at the back, so a translucent shade visibly deepens step by step.
    const { width, stepHeight, depths } = plaque, bevel = 0.02;
    depths.forEach((depth, i) => {
      const face = new THREE.Shape([[-width / 2, 0], [width / 2, 0], [width / 2, stepHeight], [-width / 2, stepHeight]].map(([x, y]) => new THREE.Vector2(x, y)));
      const geometry = new THREE.ExtrudeGeometry(face, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 4 }).translate(0, 0, bevel - depths[1] / 2);
      const own = material.clone();
      own.thickness = depth * 1.5;
      add(toCreasedNormals(geometry, 0.6), i * stepHeight, own);
    });
    group.rotation.y = 0.45;
  }
  return group;
}

/** A photographer's set: grey room, two tall soft boxes and one overhead. */
function makeStudio(renderer: THREE.WebGLRenderer) {
  const studio = new THREE.Scene();
  const panel = (w: number, h: number, power: number, position: [number, number, number]) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  };
  studio.add(new THREE.Mesh(new THREE.SphereGeometry(12, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.52, 0.52, 0.52), side: THREE.BackSide })));
  panel(2.4, 9, 9, [-7, 1.5, 3.5]);
  panel(1, 8, 5, [7.5, 1, 1.5]);
  panel(7, 5, 3.2, [0, 8, 1]);
  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(studio, 0.015);
  generator.dispose();
  studio.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  return target;
}

export function createObjectScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  const environment = makeStudio(renderer);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.85;
  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 60);
  const key = new THREE.DirectionalLight("#ffffff", 1.1);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 9;
  key.shadow.blurSamples = 20;
  key.shadow.bias = -0.0006;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.receiveShadow = true;
  // A white card behind see-through parts, edge in view, so the light has something to come through from.
  const card = new THREE.Mesh(new THREE.PlaneGeometry(12, 24).translate(-6, 0, 0), new THREE.MeshBasicMaterial({ color: "#f5f3ee", toneMapped: false }));
  card.position.set(0.3, 0, -1.6);
  scene.add(key, floor, card);

  let object: THREE.Group | null = null;
  let material: THREE.MeshPhysicalMaterial | null = null;
  let form: ObjectForm = "bottle";
  let clearance = 1.1;
  let frame = 0;
  const render = () => { frame ||= requestAnimationFrame(() => { frame = 0; renderer.render(scene, camera); }); };

  const clearObject = () => {
    object?.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
    if (object) scene.remove(object);
    material?.dispose();
  };
  const frameObject = () => {
    const view = { bottle: { y: 1.4, half: 1.65, wide: 0.95, tilt: 0.12 }, closure: { y: 0.3, half: 0.95, wide: 1.2, tilt: 0.5 }, plaque: { y: 1.16, half: 1.62, wide: 1.2, tilt: 0.14 } }[form];
    const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const distance = Math.max(view.half / slope, view.wide / (slope * camera.aspect)) * clearance;
    camera.position.set(0, view.y + Math.sin(view.tilt) * distance, Math.cos(view.tilt) * distance);
    camera.lookAt(0, view.y, 0);
    camera.updateProjectionMatrix();
  };

  return {
    show(spec: ObjectSpec) {
      clearObject();
      form = spec.form;
      material = makeMaterial(spec);
      object = makeObject(form, material);
      scene.background = new THREE.Color(spec.hex);
      card.visible = spec.finish === "Translucent";
      floor.material.opacity = card.visible ? 0.16 : 0.3;
      scene.add(object);
      frameObject();
      render();
    },
    /** Swings the whole lighting set around the object. Radians, 0 is the resting position. */
    light(angle: number) {
      scene.environmentRotation.set(0, angle, 0);
      key.position.set(Math.sin(angle - 0.75) * 6, 6.5, Math.cos(angle - 0.75) * 6);
      render();
    },
    resize(width: number, height: number) {
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // Leaves room for the controls above and below the object.
      clearance = height / (height - (height < 560 ? 136 : 90));
      frameObject();
      render();
    },
    dispose() {
      cancelAnimationFrame(frame);
      clearObject();
      floor.geometry.dispose();
      floor.material.dispose();
      card.geometry.dispose();
      card.material.dispose();
      key.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
