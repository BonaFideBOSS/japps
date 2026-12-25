// What the plants of gardens and plazas are made of: cards with sprigs of
// leaves, blades cut out by their own shape and round limbs, all in one material
// with one drawing. Any number of kinds in a garden is one draw call; plants that
// come again and again are instanced.
import * as THREE from "three";
import { casts, fading, stage } from "../layers";
import { patch } from "../shaders";
import { windShader } from "../wind";
import type { Vec } from "./coat";
import { gardenAtlas, SPRIG, type Sprigs } from "./garden-atlas";

/** Red, green and blue as light, 0 to 1. */
export type Tint = readonly [number, number, number];

let shared: THREE.MeshStandardMaterial | null = null;
export function gardenMaterial() {
  shared ??= patch(
    new THREE.MeshStandardMaterial({
      alphaMap: gardenAtlas(),
      alphaTest: 0.42,
      alphaToCoverage: true,
      side: THREE.DoubleSide,
      roughness: 0.7,
    }),
    "dubai-garden",
    {
      vertexHead: `attribute vec4 aTint; varying vec4 vTint; varying float vOwn;\n${windShader}`,
      // A plant turns grey-green or yellow by where it stands; tips give way.
      vertexMain: /* glsl */ `
#ifdef USE_INSTANCING
vec3 root_ = (modelMatrix * instanceMatrix[3]).xyz, there_ = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz;
#else
vec3 there_ = (modelMatrix * vec4(position, 1.)).xyz, root_ = floor(there_ * 1.4);
#endif
vOwn = fract(dot(floor(root_.xz * 3.), vec2(.61803399, .75487767)));
// What holds still is wood and keeps its own colour.
vTint = vec4(aTint.rgb, step(aTint.a, .002));
if (uWind.w > 0.) {
  float gust = gustAt(there_.xz) * uWind.w * aTint.a, t = uGust.w;
  vec4 w = wave4(vec4(t * .52 + vOwn, t * .43 + vOwn * 1.7, t * 2.3 + dot(there_, vec3(1.7, 2.1, 1.3)), t * 2.9 + dot(there_, vec3(2.3, 1.1, 1.9))));
  transformed.xz += gust * (vec2(.05, .03) * w.xy + vec2(.018, .014) * w.zw);
}`,
      fragmentHead: "varying vec4 vTint; varying float vOwn;",
      color: /* glsl */ `
vec4 sprig = texture2D(alphaMap, vAlphaMapUv);
vec3 tint_ = vTint.rgb * vTint.rgb;
vec3 green_ = tint_ * mix(vec3(.86, .93, 1.), vec3(1.14, 1.05, .86), vOwn);
vec3 brown_ = mix(vec3(1.34, 1., .66) * dot(tint_, vec3(.333)), tint_, vTint.a);
float tone_ = sprig.r * 1.9;
#ifdef USE_COLOR
green_ *= vColor.rgb; // of each plant, see Copy.hue
#endif
diffuseColor.rgb = mix(green_, brown_, sprig.b) * tone_ * tone_ * .82 + green_ * .04;
diffuseColor.a = 1.25;
float wood_ = sprig.b;
gRough = .8;`,
      normal: "normal = normalize(vNormal);",
      leaves: /* glsl */ `
{
  // Sun behind a leaf shines through it, yellower than it reflects.
  float back = max(-dot(normal, directLight.direction), 0.) * .5 + .5 * pow(max(dot(geometryViewDir, -directLight.direction), 0.), 4.);
  reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.25, 1.2, .5) * directLight.color * back * .1 * (1. - wood_);
  reflectedLight.directSpecular *= .12 * smoothstep(.1, .5, dot(normal, geometryViewDir));
}`,
      lift: ".22",
    },
  );
  return shared;
}

export const blend = (a: Tint, b: Tint, t: number): Tint => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
export const shaded = ([r, g, b]: Tint, k: number): Tint => [
  r * k,
  g * k,
  b * k,
];
export const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
/** Smooth noise along a garden, -1 to 1. */
export const drift = (x: number, z: number) =>
  Math.sin(x * 1.31 + Math.sin(z * 0.83) * 1.7) *
  Math.sin(z * 1.17 + Math.sin(x * 0.71) * 1.9);

/** Height of the ground at x, z. */
export type Terrain = (x: number, z: number) => number;

const UP = new THREE.Vector3(0, 1, 0);

/** Collects cards, blades, leaves and limbs. */
export class Sprays {
  private position: number[] = [];
  private normal: number[] = [];
  private uv: number[] = [];
  private tint: number[] = [];
  private index: number[] = [];

  /** Number of the next point. */
  get count() {
    return this.position.length / 3;
  }

  point(
    p: Vec | THREE.Vector3,
    n: THREE.Vector3,
    u: number,
    v: number,
    tint: Tint,
    loose: number,
  ) {
    const [x, y, z] = p instanceof THREE.Vector3 ? p.toArray() : p;
    this.position.push(x, y, z);
    this.normal.push(n.x, n.y, n.z);
    this.uv.push(u, v);
    // Stored as square roots: dark greens need the finer steps.
    for (const c of tint) this.tint.push(Math.sqrt(clamp(c)));
    this.tint.push(clamp(loose));
    return this.count - 1;
  }

  face(a: number, b: number, c: number) {
    this.index.push(a, b, c);
  }

  /** A card that starts at `root` and reaches `length` along `up`. */
  card(
    root: THREE.Vector3,
    up: THREE.Vector3,
    side: THREE.Vector3,
    half: number,
    length: number,
    sprig: Sprigs,
    tint: Tint,
    light: THREE.Vector3,
    loose = 0.5,
    shade = 0.72,
  ) {
    const [u, v, w, h] = SPRIG[sprig];
    const rim = 0.004;
    const first = this.count;
    for (const [p, q] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ])
      this.point(
        root
          .clone()
          .addScaledVector(side, p * half)
          .addScaledVector(up, q * length),
        light,
        u + rim + ((w - rim * 2) * (p + 1)) / 2,
        v + rim + (h - rim * 2) * (1 - q),
        q ? tint : shaded(tint, shade),
        q ? loose : loose * 0.2,
      );
    this.face(first, first + 1, first + 2);
    this.face(first, first + 2, first + 3);
  }

  /** Sprigs that lie on a surface like shingles, a few sticking out of it. */
  shingle(
    at: Vec,
    out: THREE.Vector3,
    size: number,
    sprig: Sprigs,
    tint: Tint,
    random: () => number,
    loose = 0.35,
  ) {
    const away = random() < 0.24;
    const up = new THREE.Vector3(
      random() - 0.5,
      random() - 0.5 + (away ? 0 : 0.25),
      random() - 0.5,
    );
    up.addScaledVector(out, -up.dot(out)).normalize();
    up.addScaledVector(out, away ? 1.5 : 0.15 + random() * 0.4).normalize();
    const side = up.clone().cross(out);
    if (side.lengthSq() < 0.02) side.set(1, 0, 0);
    side.normalize();
    const s = size * (0.78 + random() * 0.5);
    const root = new THREE.Vector3(...at)
      .addScaledVector(up, -s * (away ? 0.6 : 0.5))
      .addScaledVector(out, (random() - 0.35) * 0.035);
    const light = out
      .clone()
      .addScaledVector(up, 0.25)
      .add(
        new THREE.Vector3(
          random() - 0.5,
          random() * 0.4,
          random() - 0.5,
        ).multiplyScalar(0.42),
      )
      .normalize();
    this.card(root, up, side, s / 2, s, sprig, tint, light, loose, 0.88);
  }

  /**
   * One long leaf in two halves that rise from its rib, `way` it points and
   * `up` its upper side. The rim is lighter than the rib.
   */
  leaf(
    root: THREE.Vector3,
    way: THREE.Vector3,
    up: THREE.Vector3,
    length: number,
    wide: number,
    tint: Tint,
    loose = 0.7,
  ) {
    const [u, v, w, h] = SPRIG.plain;
    const side = way.clone().cross(up).normalize();
    const tip = root
      .clone()
      .addScaledVector(way, length)
      .addScaledVector(up, -length * 0.16);
    const broad = root
      .clone()
      .addScaledVector(way, length * 0.42)
      .addScaledVector(up, wide * 0.2);
    for (const s of [-1, 1]) {
      const n = up
        .clone()
        .addScaledVector(side, -s * 0.42)
        .normalize();
      const at = (p: THREE.Vector3, k: number, give: number) =>
        this.point(p, n, u + w * 0.5, v + h * 0.5, shaded(tint, k), give);
      const first = at(root, 0.62, loose * 0.4);
      at(broad.clone().addScaledVector(side, (s * wide) / 2), 1.32, loose);
      at(tip, 1, loose);
      if (s > 0) this.face(first, first + 1, first + 2);
      else this.face(first, first + 2, first + 1);
    }
  }

  /** A blade of grass in two bends. */
  blade(
    root: Vec,
    tip: Vec,
    bend: number,
    wide: number,
    foot: Tint,
    top: Tint,
  ) {
    const [a, b] = [new THREE.Vector3(...root), new THREE.Vector3(...tip)];
    const mid = a.clone().lerp(b, 0.52);
    mid.y += bend;
    const side = new THREE.Vector3(-(b.z - a.z), 0, b.x - a.x);
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    side.normalize().multiplyScalar(wide / 2);
    const light = new THREE.Vector3(b.x - a.x, 0.7, b.z - a.z).normalize();
    const [u, v, w, h] = SPRIG.plain;
    const put = (p: THREE.Vector3, s: number, t: number) =>
      this.point(
        p.clone().addScaledVector(side, s),
        light,
        u + w * 0.5,
        v + h * (0.97 - 0.94 * t),
        blend(foot, top, t),
        t * 1.6,
      );
    const k = put(a, -1, 0);
    put(a, 1, 0);
    put(mid, -0.85, 0.52);
    put(mid, 0.85, 0.52);
    put(b, 0, 1);
    this.face(k, k + 1, k + 3);
    this.face(k, k + 3, k + 2);
    this.face(k + 2, k + 3, k + 4);
  }

  /** A stem or a limb: x, y, z and radius of its points. */
  limb(
    path: number[][],
    sides = 6,
    sprig: Sprigs = "bark",
    repeat = 0.5,
    bark: Tint = [0.155, 0.115, 0.08],
  ) {
    const [u, v, w, h] = SPRIG[sprig];
    const points = path.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const across = new THREE.Vector3(1, 0, 0);
    let along = 0;
    let last = -1;
    points.forEach((p, i) => {
      // Rings stand across the way the limb grows, or it would look like a board.
      const way = (points[i + 1] ?? p)
        .clone()
        .sub(points[i - 1] ?? p)
        .normalize();
      across.addScaledVector(way, -across.dot(way));
      if (across.lengthSq() < 1e-3) across.set(way.y, -way.x, 0);
      across.normalize();
      const other = way.clone().cross(across);
      if (i) along += p.distanceTo(points[i - 1]);
      // Inside its cell of the drawing the bark runs up and down again.
      const t = (along / repeat) % 2;
      const row = v + h * (0.02 + 0.96 * (t > 1 ? 2 - t : t));
      const first = this.count;
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2;
        const n = across
          .clone()
          .multiplyScalar(Math.cos(a))
          .addScaledVector(other, Math.sin(a));
        this.point(
          p.clone().addScaledVector(n, path[i][3]),
          n,
          u + w * (0.02 + (0.96 * k) / sides),
          row,
          bark,
          0,
        );
        if (i && k) {
          this.face(last + k - 1, first + k - 1, last + k);
          this.face(first + k - 1, first + k, last + k);
        }
      }
      last = first;
    });
  }

  shape() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    const n = new Int8Array(this.count * 4);
    for (let i = 0; i < this.count; i++)
      for (let k = 0; k < 3; k++)
        n[i * 4 + k] = Math.round(this.normal[i * 3 + k] * 127);
    g.setAttribute("normal", new THREE.BufferAttribute(n, 4, true));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute(
      "aTint",
      new THREE.BufferAttribute(
        Uint8Array.from(this.tint, (c) => Math.round(c * 255)),
        4,
        true,
      ),
    );
    g.setIndex(this.index);
    return g;
  }

  /** One mesh that shows up to `reach` metres. */
  build(reach: number, shadow = false) {
    if (stage.early || !this.count) return new THREE.Group();
    // Distances are taken from the middle of the bed.
    const shape = this.shape();
    shape.computeBoundingBox();
    const middle = new THREE.Vector3();
    shape.boundingBox?.getCenter(middle);
    shape.translate(-middle.x, -middle.y, -middle.z);
    const mesh = new THREE.Mesh(shape, gardenMaterial());
    mesh.receiveShadow = true;
    if (shadow) casts(mesh, "leaves");
    const near = fading(mesh, reach);
    near.position.copy(middle);
    return near;
  }
}

/** Any direction upwards or sideways, `flat` keeps it from the vertical. */
export const anyWay = (random: () => number, low: number, high: number) => {
  const a = random() * Math.PI * 2;
  const rise = low + (high - low) * random();
  const c = Math.cos(rise);
  return new THREE.Vector3(Math.cos(a) * c, Math.sin(rise), Math.sin(a) * c);
};
/** The upper side of a leaf that points `way`. */
export const upperSide = (way: THREE.Vector3) => {
  const up = UP.clone().addScaledVector(way, -way.y);
  if (up.lengthSq() < 1e-3) up.set(1, 0, 0);
  return up.normalize();
};

const copies = new Map<string, THREE.BufferGeometry>();
/** Shapes that are the same everywhere are made once. */
export const once = (key: string, make: () => THREE.BufferGeometry) => {
  const known = copies.get(key) ?? make();
  copies.set(key, known);
  return known;
};

export interface Copy {
  at: Vec;
  turn?: number;
  size?: number;
  /** Height against width, 1 as drawn. */
  tall?: number;
  /** Shifts its green, 1 for each part as drawn. */
  hue?: Tint;
}

/**
 * Many of one plant, up to `reach` metres from the middle of them; `skin` for
 * plants with a drawing of their own.
 */
export function planted(
  shape: () => THREE.BufferGeometry,
  list: Copy[],
  reach: number,
  shadow: "leaves" | "small" | null = "leaves",
  skin: () => THREE.Material = gardenMaterial,
) {
  // Close-up parts are left out at first, see `stage`.
  if (stage.early || !list.length) return new THREE.Group();
  const mesh = new THREE.InstancedMesh(shape(), skin(), list.length);
  const middle = new THREE.Vector3();
  for (const { at } of list)
    middle.add(new THREE.Vector3(...at).divideScalar(list.length));
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  list.forEach(({ at: [x, y, z], turn = 0, size = 1, tall = 1, hue }, i) => {
    matrix
      .makeRotationY(turn)
      .scale(new THREE.Vector3(size, size * tall, size))
      .setPosition(x - middle.x, y - middle.y, z - middle.z);
    mesh.setMatrixAt(i, matrix);
    if (hue) mesh.setColorAt(i, color.setRGB(...hue));
  });
  mesh.receiveShadow = true;
  mesh.userData.ghost = true;
  if (shadow === "leaves") casts(mesh, "leaves");
  else if (shadow) casts(mesh, "small");
  const near = fading(mesh, reach);
  near.position.copy(middle);
  return near;
}
