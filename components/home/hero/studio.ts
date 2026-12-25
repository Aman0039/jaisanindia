import * as THREE from "three";

/** A photographer's softbox set, built from plain emissive panels and baked into an environment map. */
export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const panel = (w: number, h: number, power: number, tint: string, at: [number, number, number]) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  const shell = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color("#cfc8bb").multiplyScalar(0.15), side: THREE.BackSide }));
  room.add(shell);
  panel(26, 9, 7, "#fffaf2", [-6, 17, -15]);
  panel(7, 18, 5, "#ffffff", [-20, 9, 6]);
  panel(5, 14, 3.2, "#f3f6ff", [21, 8, 2]);
  panel(60, 60, 0.25, "#8d8375", [0, -14, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.02);
  pmrem.dispose();
  room.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  return target;
}

/** A cut pellet: a short cylinder with softened edges and slightly domed ends. */
export function pelletGeometry(radius: number, length: number, sides: number) {
  const h = length / 2, b = radius * 0.24, mid = b * (1 - Math.SQRT1_2);
  const half: [number, number][] = [[0, h + radius * 0.05], [radius - b, h], [radius - mid, h - mid], [radius, h - b]];
  const profile = [...half.map(([x, y]) => new THREE.Vector2(x, -y)), ...half.toReversed().map(([x, y]) => new THREE.Vector2(x, y))];
  return new THREE.LatheGeometry(profile, sides);
}

/** Glossy polymer. Pellets sitting below the surface of the bed are darkened, and keep their colour as they darken. */
export function pelletMaterial(radius: number) {
  const material = new THREE.MeshPhysicalMaterial({ roughness: 0.5, metalness: 0, specularIntensity: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.16, envMapIntensity: 1 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float surface;\nvarying float vDepth;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvDepth = (modelMatrix * instanceMatrix * vec4(position, 1.0)).y - surface;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vDepth;")
      .replace("#include <aomap_fragment>", `
        float open = smoothstep(${(-1.9 * radius).toFixed(3)}, ${(0.24 * radius).toFixed(3)}, vDepth);
        open = mix(0.05, 1.0, open);
        vec3 bounce = max(vec3(open), ((open * (2.0404 * diffuseColor.rgb - 0.3324) + (0.6417 - 4.7951 * diffuseColor.rgb)) * open + (2.7552 * diffuseColor.rgb + 0.6903)) * open);
        reflectedLight.indirectDiffuse *= bounce;
        reflectedLight.directDiffuse *= mix(vec3(1.0), bounce, 0.55);
        reflectedLight.indirectSpecular *= open * open;
        reflectedLight.directSpecular *= open;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= open * open;
          clearcoatSpecularDirect *= open;
        #endif`);
  };
  return material;
}
