// Trees, palms and shrubs made of leaf cards. Each plant has a detailed mesh
// for close up and a six-triangle stand-in, photographed from that same mesh,
// for everything further away.
import * as THREE from "three";
import { patch } from "./shaders";

export type Plant = "tree" | "palm" | "shrub";
export interface Foliage {
  near: Record<Plant, THREE.BufferGeometry>;
  far: Record<Plant, THREE.BufferGeometry>;
  nearMaterial: THREE.MeshStandardMaterial;
  farMaterial: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/** Regions of the leaf atlas: u, v, width, height. */
const LEAVES = [0, 0, 0.5, 1];
const FROND = [0.5, 0, 0.25, 1];
const BARK = [0.75, 0, 0.25, 1];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function atlas() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const random = seeded(5);
  if (ctx) {
    // A spray of leaves, darker at the back and paler towards the tips.
    const leaf = (x: number, y: number, a: number, l: number, tone: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.fillStyle = `rgb(${tone * 0.93},${tone},${tone * 0.72})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(l * 0.5, -l * 0.34, l, 0);
      ctx.quadraticCurveTo(l * 0.5, l * 0.34, 0, 0);
      ctx.fill();
      ctx.restore();
    };
    ctx.strokeStyle = "#5b4c38";
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + random();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.lineTo(256 + Math.cos(a) * 170, 256 + Math.sin(a) * 170);
      ctx.stroke();
    }
    for (let i = 0; i < 620; i++) {
      const r = 225 * Math.sqrt(random());
      const a = random() * Math.PI * 2;
      const edge = 1 - 0.18 * Math.sin(a * 5 + 1) ** 2;
      const tone = 105 + (i / 620) * 95 + random() * 45;
      leaf(
        256 + Math.cos(a) * r * edge,
        256 + Math.sin(a) * r * edge,
        a + (random() - 0.5) * 2.2,
        20 + random() * 18,
        tone,
      );
    }
    // One palm frond, base at the bottom.
    ctx.strokeStyle = "rgb(196,190,120)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(640, 510);
    ctx.lineTo(640, 14);
    ctx.stroke();
    for (let i = 0; i < 62; i++) {
      const y = 480 - i * 7.5;
      const t = i / 62;
      const l =
        118 * Math.sin(Math.min(t * 2.4 + 0.25, 1.57)) * (1 - t ** 3 * 0.7);
      for (const side of [-1, 1]) {
        const tone = 150 + random() * 90;
        ctx.strokeStyle = `rgb(${tone * 0.94},${tone},${tone * 0.74})`;
        ctx.lineWidth = 3.1;
        ctx.beginPath();
        ctx.moveTo(640, y);
        ctx.quadraticCurveTo(
          640 + side * l * 0.55,
          y - 34,
          640 + side * l,
          y - 44 - random() * 12,
        );
        ctx.stroke();
      }
    }
    // Bark with leaf scars.
    ctx.fillStyle = "#b9a88e";
    ctx.fillRect(768, 0, 256, 512);
    for (let i = 0; i < 900; i++) {
      const tone = 90 + random() * 120;
      ctx.fillStyle = `rgba(${tone},${tone * 0.9},${tone * 0.76},.5)`;
      const y = Math.floor(random() * 26) * 20;
      ctx.fillRect(
        768 + random() * 250,
        y + random() * 8,
        6 + random() * 22,
        9,
      );
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.premultiplyAlpha = true;
  texture.anisotropy = 4;
  texture.flipY = false;
  return texture;
}

/** Collects quads with hand-set normals and shading. */
class Cards {
  position: number[] = [];
  normal: number[] = [];
  uv: number[] = [];
  color: number[] = [];
  index: number[] = [];
  point(p: number[], n: number[], uv: number[], c: number[]) {
    this.position.push(...p);
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    this.normal.push(n[0] / l, n[1] / l, n[2] / l);
    this.uv.push(...uv);
    this.color.push(...c);
    return this.position.length / 3 - 1;
  }
  quad(a: number) {
    this.index.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }
  build() {
    const g = new THREE.BufferGeometry();
    const set = (name: string, data: number[], size: number) =>
      g.setAttribute(name, new THREE.Float32BufferAttribute(data, size));
    set("position", this.position, 3);
    set("normal", this.normal, 3);
    set("uv", this.uv, 2);
    set("color", this.color, 3);
    g.setIndex(this.index);
    return g;
  }
}

function trunk(
  cards: Cards,
  from: number[],
  to: number[],
  r0: number,
  r1: number,
  shade: number[],
  sides = 6,
) {
  const first = cards.position.length / 3;
  const [u, v, w, h] = BARK;
  for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const x = u + 0.02 + (i / sides) * (w - 0.04);
    const rise = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    cards.point(
      [from[0] + c * r0, from[1], from[2] + s * r0],
      [c, 0, s],
      [x, v + 0.01],
      shade,
    );
    cards.point(
      [to[0] + c * r1, to[1], to[2] + s * r1],
      [c, 0, s],
      [x, v + Math.min(rise / 7, 1) * h * 0.98],
      shade,
    );
    if (i) {
      const k = first + i * 2;
      cards.index.push(k - 2, k - 1, k, k - 1, k + 1, k);
    }
  }
}

/** Leaf cards scattered over a cluster of round boughs. */
function crown(
  cards: Cards,
  boughs: number[][],
  each: number,
  size: number,
  tint: number[],
  random: () => number,
) {
  const [u, v, w, h] = LEAVES;
  const centre = [0, 0, 0];
  let low = Infinity;
  let high = -Infinity;
  for (const [x, y, z, r] of boughs) {
    centre[0] += x / boughs.length;
    centre[1] += y / boughs.length;
    centre[2] += z / boughs.length;
    low = Math.min(low, y - r);
    high = Math.max(high, y + r);
  }
  for (const [bx, by, bz, r] of boughs)
    for (let i = 0; i < each; i++) {
      // Even spread over a sphere, squashed a little.
      const t = (i + 0.5) / each;
      const lift = 1 - 1.75 * t;
      const ring = Math.sqrt(Math.max(1 - lift * lift, 0));
      const a = i * 2.39996 + bx * 3;
      const d = [Math.cos(a) * ring, lift, Math.sin(a) * ring];
      const depth = 0.55 + random() * 0.45;
      const c = [
        bx + d[0] * r * depth,
        by + d[1] * r * depth * 0.8,
        bz + d[2] * r * depth,
      ];
      const n = new THREE.Vector3(
        d[0] + (random() - 0.5) * 1.1,
        d[1] + (random() - 0.5) * 1.1 + 0.25,
        d[2] + (random() - 0.5) * 1.1,
      ).normalize();
      const side = new THREE.Vector3(random() - 0.5, random() - 0.5, random())
        .cross(n)
        .normalize();
      const up = n.clone().cross(side);
      const s = size * (0.8 + random() * 0.45);
      const out = [
        c[0] - centre[0],
        (c[1] - centre[1]) * 1.2 + r * 0.5,
        c[2] - centre[2],
      ];
      // Inner and lower leaves sit in the shade of the others.
      const light =
        (0.42 + 0.58 * ((c[1] - low) / (high - low))) * (0.5 + 0.5 * depth);
      const tone = tint.map((q) => q * light * (0.85 + random() * 0.3));
      const first = cards.position.length / 3;
      for (const [p, q] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        cards.point(
          [
            c[0] + (side.x * p + up.x * q) * s,
            c[1] + (side.y * p + up.y * q) * s,
            c[2] + (side.z * p + up.z * q) * s,
          ],
          out,
          [u + ((p + 1) / 2) * w * 0.98, v + ((q + 1) / 2) * h],
          tone,
        );
      cards.quad(first);
    }
}

function tree() {
  const cards = new Cards();
  const random = seeded(11);
  const bark = [0.33, 0.32, 0.3];
  trunk(cards, [0, -0.2, 0], [0.1, 1.9, 0], 0.24, 0.17, bark);
  const boughs = [
    [0, 4.5, 0, 1.75],
    [1.45, 3.7, 0.5, 1.45],
    [-1.2, 3.8, -0.85, 1.5],
    [-0.55, 3.5, 1.35, 1.35],
    [0.7, 3.6, -1.5, 1.3],
  ];
  for (const [x, y, z] of boughs)
    trunk(cards, [0.1, 1.8, 0], [x * 0.8, y, z * 0.8], 0.13, 0.04, bark, 4);
  crown(cards, boughs, 13, 0.92, [0.2, 0.27, 0.09], random);
  return cards.build();
}

function shrub() {
  const cards = new Cards();
  crown(
    cards,
    [
      [0, 0.55, 0, 0.75],
      [0.8, 0.45, 0.3, 0.6],
      [-0.6, 0.4, 0.5, 0.6],
    ],
    7,
    0.52,
    [0.21, 0.3, 0.1],
    seeded(23),
  );
  return cards.build();
}

function palm() {
  const cards = new Cards();
  const random = seeded(31);
  const H = 6.8;
  trunk(cards, [0, -0.2, 0], [0.12, H, 0], 0.27, 0.2, [0.4, 0.38, 0.35], 7);
  const [u, v, w, h] = FROND;
  const fronds = 34;
  for (let i = 0; i < fronds; i++) {
    const a = i * 2.39996;
    const t = i / (fronds - 1);
    // Young fronds stand up in the middle, old ones hang.
    const rise = 1.25 - t * 1.75;
    const length = 3 + random() * 0.6 - t * 0.35;
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    const tone = (0.62 + 0.38 * (1 - t)) * (0.88 + random() * 0.24);
    const old = t > 0.88 ? 1 : 0;
    const color = old
      ? [0.36 * tone, 0.28 * tone, 0.15 * tone]
      : [0.215 * tone, 0.275 * tone, 0.115 * tone];
    let [x, y, z] = [dx * 0.12 + 0.12, H - 0.15 + (1 - t) * 0.4, dz * 0.12];
    let pitch = rise;
    const steps = 4;
    let last = -1;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const half = 0.5;
      const first = cards.position.length / 3;
      for (const side of [-1, 1])
        cards.point(
          [x - dz * half * side, y - 0.12 * (1 - k), z + dx * half * side],
          [dx * 0.5 - dz * side * 0.35, 1, dz * 0.5 + dx * side * 0.35],
          [u + (side > 0 ? 0.97 : 0.03) * w, v + (1 - k) * h],
          color,
        );
      if (last >= 0)
        cards.index.push(last, last + 1, first, last + 1, first + 1, first);
      last = first;
      x += dx * Math.cos(pitch) * (length / steps);
      z += dz * Math.cos(pitch) * (length / steps);
      y += Math.sin(pitch) * (length / steps);
      pitch -= 0.52 + t * 0.12;
    }
  }
  return cards.build();
}

/** Plants closer than this show every leaf; set per device. */
export const leafRange = { value: 170 };

/** Each plant folds away in the shader when its other form should show. */
const looks = (close: boolean) => ({
  uniforms: { uLeafRange: leafRange },
  vertexHead: "varying float vTone; uniform float uLeafRange;",
  vertexMain: `vTone = .5;
#ifdef USE_INSTANCING
vec3 root = (modelMatrix * instanceMatrix[3]).xyz;
vTone = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
if (distance(root, cameraPosition) ${close ? ">" : "<="} uLeafRange * (.9 + .1 * vTone)) transformed *= 0.;
#endif`,
  fragmentHead: "varying float vTone;",
});

/** Leaves stay lit from behind, and never turn dark because a card faces away. */
const leafColor = /* glsl */ `
diffuseColor.rgb /= max(diffuseColor.a, .08);
diffuseColor.a = clamp(diffuseColor.a * 1.45, 0., 1.);
diffuseColor.rgb *= mix(vec3(.84, .95, 1.02), vec3(1.2, 1.06, .86), vTone);
gGlow = diffuseColor.rgb * uSunColor * uDay * .14;`;

function material(map: THREE.Texture, key: string, close: boolean) {
  return patch(
    new THREE.MeshStandardMaterial({
      map,
      vertexColors: true,
      alphaTest: 0.42,
      roughness: 0.85,
      side: THREE.DoubleSide,
    }),
    key,
    {
      ...looks(close),
      color: leafColor,
      normal: "normal = normalize(vNormal);",
    },
  );
}

/** Two crossed side views and one from above. */
function standIn(slot: number, half: number, height: number, base: number) {
  const cards = new Cards();
  const u = slot / 3;
  const w = 1 / 3;
  const white = [1, 1, 1];
  const mid = base + height * 0.6;
  for (let i = 0; i < 2; i++) {
    const [dx, dz] = i ? [0, 1] : [1, 0];
    const first = cards.position.length / 3;
    for (const [p, q] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ])
      cards.point(
        [dx * p * half, base + q * height, dz * p * half],
        [dx * p + dz * 0.4, 0.9, dz * p + dx * 0.4],
        [u + ((p + 1) / 2) * w, q * 0.5],
        white,
      );
    cards.quad(first);
  }
  const first = cards.position.length / 3;
  for (const [p, q] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    cards.point(
      [p * half, mid, q * half],
      [p * 0.45, 1, q * 0.45],
      [u + ((p + 1) / 2) * w, 0.5 + ((1 - q) / 2) * 0.5],
      white,
    );
  cards.quad(first);
  return cards.build();
}

export function buildFoliage(renderer: THREE.WebGLRenderer): Foliage {
  const leaves = atlas();
  const near = { tree: tree(), palm: palm(), shrub: shrub() };
  const nearMaterial = material(leaves, "dubai-leaves", true);

  // Photograph each plant from the side and from above.
  const cell = 256;
  const target = new THREE.WebGLRenderTarget(cell * 3, cell * 2, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    colorSpace: THREE.NoColorSpace,
  });
  const flat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { map: { value: leaves } },
    vertexShader: `varying vec2 vUv; varying vec3 vC; attribute vec3 color;
void main() { vUv = uv; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vC; uniform sampler2D map;
void main() { vec4 t = texture2D(map, vUv); if (t.a < .4) discard; gl_FragColor = vec4(sqrt(t.rgb / t.a * vC), 1.); }`,
  });
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(
    near.tree,
    flat,
  );
  scene.add(mesh);
  const camera = new THREE.OrthographicCamera();
  const before = {
    target: renderer.getRenderTarget(),
    color: renderer.getClearColor(new THREE.Color()),
    alpha: renderer.getClearAlpha(),
    auto: renderer.autoClear,
  };
  renderer.setRenderTarget(target);
  renderer.setClearColor(0, 0);
  renderer.clear();
  renderer.autoClear = false;
  const far = {} as Record<Plant, THREE.BufferGeometry>;
  const frames: [Plant, number, number, number][] = [
    ["tree", 3.7, 7.4, -0.2],
    ["palm", 3.7, 9.6, -0.2],
    ["shrub", 1.9, 2.1, -0.4],
  ];
  frames.forEach(([plant, half, height, base], i) => {
    mesh.geometry = near[plant];
    for (const above of [0, 1]) {
      camera.left = -half;
      camera.right = half;
      camera.top = above ? half : height / 2;
      camera.bottom = above ? -half : -height / 2;
      camera.near = 0.1;
      camera.far = 60;
      camera.position.set(0, above ? 30 : base + height / 2, above ? 0 : 30);
      camera.up.set(0, above ? 0 : 1, above ? -1 : 0);
      camera.lookAt(0, above ? 0 : base + height / 2, 0);
      camera.updateProjectionMatrix();
      target.viewport.set(i * cell, above * cell, cell, cell);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
    }
    far[plant] = standIn(i, half, height, base);
  });
  renderer.setRenderTarget(before.target);
  renderer.setClearColor(before.color, before.alpha);
  renderer.autoClear = before.auto;
  flat.dispose();

  const farMaterial = material(target.texture, "dubai-leaves-far", false);
  const plain = farMaterial.onBeforeCompile;
  farMaterial.onBeforeCompile = (shader, r) => {
    plain.call(farMaterial, shader, r);
    // The photographs are stored with a square-root curve.
    shader.fragmentShader = shader.fragmentShader.replace(
      "diffuseColor.rgb /= max(diffuseColor.a, .08);",
      "diffuseColor.rgb /= max(diffuseColor.a, .08); diffuseColor.rgb *= diffuseColor.rgb;",
    );
  };
  return {
    near,
    far,
    nearMaterial,
    farMaterial,
    dispose() {
      for (const g of [...Object.values(near), ...Object.values(far)])
        g.dispose();
      leaves.dispose();
      target.dispose();
      nearMaterial.dispose();
      farMaterial.dispose();
    },
  };
}
