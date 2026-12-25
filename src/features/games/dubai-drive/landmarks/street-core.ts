// `Street` is a `Model` that also carries what coat.ts cannot draw: soft shades on
// the ground, glass, nets, light on walls and pools of lamp light, and whatever
// the other files of the kit note with `own`. See scripts/dubai-map/KIT.md.

import * as THREE from "three";
import { mirror } from "../facade";
import { fading, LIT, stage } from "../layers";
import { patch } from "../shaders";
import { type Finish, Model, paint, type Vec } from "./coat";
import type { Point } from "./kit";

export const [FAR, CLOSE, PUSH] = ["far", "close", "push"] as const;

export interface Piece {
  position: number[];
  normal: number[];
  at: number[];
  index: number[];
  finish: Finish;
}

/** Corners and the ways they face after every `at` around them. */
export interface Placed<T> {
  position: ArrayLike<number>;
  normal: ArrayLike<number>;
  data: T;
}

/** Makes one mesh of all things of its kind, shown up to `reach` metres. */
export type Maker<T> = (
  list: Placed<T>[],
  reach: number,
) => THREE.Object3D | null;

/** `reach` is how far fine parts show, `span` how far shades, glass and leaves do. */
export class Street extends Model {
  private notes = new Map<object, { make: Maker<never>; data: unknown }>();
  private span: number;

  constructor(reach = 90, span = reach) {
    super(reach);
    this.span = span;
  }

  /**
   * Notes something that `make` will draw. Its corners follow `at` like all
   * others. What is not `always` there waits until somebody comes near.
   */
  own<T>(
    make: Maker<T>,
    position: number[],
    normal: number[],
    data: T,
    always = false,
  ) {
    if (stage.early && !always) return this;
    const piece = {
      position,
      normal,
      at: [],
      index: [],
      finish: paint("#fff"),
    };
    this[FAR].push(piece);
    this.notes.set(piece, { make: make as Maker<never>, data });
    return this;
  }

  private take() {
    const lists = new Map<Maker<never>, Placed<never>[]>();
    for (const key of [FAR, CLOSE] as const)
      this[key] = this[key].filter((piece) => {
        const note = this.notes.get(piece);
        if (!note) return true;
        const { position, normal } = piece;
        const list = lists.get(note.make) ?? [];
        list.push({ position, normal, data: note.data as never });
        lists.set(note.make, list);
        return false;
      });
    return [...lists].flatMap(([make, list]) => make(list, this.span) ?? []);
  }

  build(material?: THREE.Material) {
    const own = this.take();
    const group = super.build(material as THREE.MeshStandardMaterial);
    if (own.length) group.add(...own);
    return group;
  }

  fineOnly(reach: number) {
    const own = this.take();
    const group = super.fineOnly(reach);
    if (own.length) group.add(...own);
    return group;
  }
}

/** What a see-through quad shows, see the shader below. */
export const SOFT = {
  box: 0,
  round: 1,
  wash: 2,
  halo: 3,
  glass: 4,
  net: 5,
  trunk: 6,
};

interface Soft {
  /** Place of each corner in metres from the middle. */
  spot: number[];
  /** Half sizes, softness of the rim, strength. */
  box: number[];
  /** Colour and one of `SOFT`. */
  tint: number[];
}

const softShader = /* glsl */ `
float kind_ = floor(vTint.a * 255. + .5), trunk_ = step(5.5, kind_);
kind_ = mix(kind_, 2., trunk_);
vec3 hue = pow(vTint.rgb, vec3(2.2));
vec2 p = abs(vSpot);
if (kind_ > 3.5) {
  vec3 V = normalize(vPlace - cameraPosition), N = normalize(vFace);
  if (dot(V, N) > 0.) N = -N;
  float fr = .05 + .95 * pow(1. + clamp(dot(V, N), -1., 0.), 5.), body = vBox.w;
  if (kind_ > 4.5) {
    // Wire mesh: threads up close, a veil from afar.
    vec2 q = vSpot / vBox.z, w = fwidth(q);
    float on = max(stripe(q.x + q.y, .2, w.x + w.y), stripe(q.x - q.y, .2, w.x + w.y));
    body = max(on, .0) * vBox.w; fr = .0;
  }
  vec3 R = reflect(V, N);
  vec3 c = hue * body * (.42 * uDay * gSunny + .12 * uNight + .1) + fr * cityMirror(R, vPlace) * mix(1., .6, uNight);
  c += uSunColor * pow(max(dot(R, uSun), 0.), 900.) * 9. * GLINT * step(kind_, 4.5);
  gl_FragColor = vec4(c, max(body, fr));
} else if (kind_ > 1.5) {
  // Light on a wall or a trunk from a lamp at its foot, or round a lamp.
  float up = max(vSpot.y / vBox.y, 0.), wide = vBox.z + (1. - vBox.z) * sqrt(up);
  float on = kind_ > 2.5
    ? pow(max(1. - length(vSpot / vBox.xy), 0.), 2.2)
    : exp(-up * 2.6) * smoothstep(1., .72, up) * max(smoothstep(1., .35, p.x / (vBox.x * wide)), trunk_) * smoothstep(-.02, .03, vSpot.y);
  // Many fields stand round a trunk: those at its sides must not show beyond it.
  on *= mix(1., smoothstep(.45, .95, abs(dot(normalize(vFace), normalize(vPlace - cameraPosition)))), trunk_);
  gl_FragColor = vec4(hue * on * vBox.w * max(uNight * 1.2 - .2, 0.), 0.);
} else {
  float d = kind_ > .5
    ? smoothstep(.45, 1., length(vSpot / (vBox.xy + vBox.z)))
    : smoothstep(0., 1., length(max(p - vBox.xy + vBox.z * .7, 0.)) / (vBox.z * 1.7));
  gl_FragColor = vec4(0., 0., 0., vBox.w * (1. - d) * mix(1., .75, uNight));
}
return;`;

const varyings = /* glsl */ `
varying vec2 vSpot; varying vec4 vBox; varying vec4 vTint; varying vec3 vPlace; varying vec3 vFace;`;

let softSkin: THREE.MeshStandardMaterial | null = null;

/** Shades, light on walls and glass: one material that only adds and covers. */
function veils() {
  softSkin ??= patch(
    new THREE.MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      // The alpha of the picture belongs to what lies behind, see pipeline.ts.
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
    }),
    "dubai-street-soft",
    {
      vertexHead: `attribute vec2 aSpot; attribute vec4 aBox; attribute vec4 aTint;${varyings}`,
      vertexMain: `vSpot = aSpot; vBox = aBox; vTint = aTint; vFace = mat3(modelMatrix) * objectNormal;
vPlace = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `${varyings}${mirror}`,
      color: softShader,
      // A shade wins against the paving it lies on.
      nearer: "4e-6",
    },
  );
  return softSkin;
}

const floats = (list: number[], size: number) =>
  new THREE.Float32BufferAttribute(list, size);

/** One mesh of quads, four corners each. */
export function quadMesh(
  list: Placed<unknown>[],
  extra: Record<string, THREE.BufferAttribute>,
  material: THREE.Material,
) {
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  for (const q of list) {
    const k = position.length / 3;
    for (let i = 0; i < q.position.length; i++) {
      position.push(q.position[i]);
      normal.push(q.normal[i]);
    }
    for (let i = k; i < position.length / 3; i += 4)
      index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", floats(position, 3));
  g.setAttribute("normal", floats(normal, 3));
  for (const [name, a] of Object.entries(extra)) g.setAttribute(name, a);
  g.setIndex(index);
  const mesh = new THREE.Mesh(g, material);
  // It throws no shadow, see `shade` in town.ts.
  mesh.userData.ghost = true;
  return mesh;
}

/**
 * One mesh for all that lies together, up to `reach` metres from its middle.
 * What spreads over more than `size` metres is cut in two first: distances are
 * taken from the middle, and that of a long street is far from both its ends.
 */
export function nested<T>(
  list: Placed<T>[],
  reach: number,
  make: (some: Placed<T>[]) => THREE.Mesh,
  size = 90,
): THREE.Object3D {
  const bounds = new THREE.Box3();
  const p = new THREE.Vector3();
  const mids = list.map(({ position: q }) => {
    for (let i = 0; i < q.length; i += 3)
      bounds.expandByPoint(p.set(q[i], q[i + 1], q[i + 2]));
    return [q[0], q[2]];
  });
  const [wide, mid] = [
    bounds.getSize(new THREE.Vector3()),
    bounds.getCenter(new THREE.Vector3()),
  ];
  const k = wide.x > wide.z ? 0 : 1;
  const half = k ? mid.z : mid.x;
  const [a, b] = [
    list.filter((_, i) => mids[i][k] < half),
    list.filter((_, i) => mids[i][k] >= half),
  ];
  if (Math.max(wide.x, wide.z) > size && a.length && b.length)
    return new THREE.Group().add(
      nested(a, reach, make, size),
      nested(b, reach, make, size),
    );
  const mesh = make(list);
  mesh.geometry.translate(-mid.x, -mid.y, -mid.z);
  const shown = fading(mesh, reach + Math.hypot(wide.x, wide.z) / 2);
  shown.position.copy(mid);
  return shown;
}

const softly: Maker<Soft> = (list, reach) =>
  nested(list, Math.min(reach, 110), (some) => {
    const all = (pick: (s: Soft) => number[]) =>
      some.flatMap(({ data }) => pick(data));
    const mesh = quadMesh(
      some,
      {
        aSpot: floats(
          all((s) => s.spot),
          2,
        ),
        aBox: floats(
          all((s) => s.box),
          4,
        ),
        aTint: new THREE.Uint8BufferAttribute(
          all((s) => s.tint),
          4,
          true,
        ),
      },
      veils(),
    );
    mesh.renderOrder = 1;
    return mesh;
  });

let poolSkin: THREE.MeshStandardMaterial | null = null;

/** Light on the ground as the map of lamp light has it, see lamp-light.ts. */
function pools() {
  poolSkin ??= patch(
    new THREE.MeshStandardMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    }),
    "dubai-street-pool",
    {
      vertexHead:
        "attribute vec2 aSpot; attribute vec3 aGlow; varying vec2 vSpot; varying vec4 vGlow;",
      vertexMain:
        "vSpot = aSpot; vGlow = vec4(aGlow, (modelMatrix * vec4(transformed, 1.)).y);",
      // The map is drawn without any lights, whose names the rest still uses.
      fragmentHead: `varying vec2 vSpot; varying vec4 vGlow;
#if NUM_HEMI_LIGHTS == 0
struct HemisphereLight { vec3 direction; vec3 skyColor; vec3 groundColor; };
#endif`,
      color: `float r = length(vSpot);
vec3 c = vGlow.rgb * pow(1. + r * r * 3.6, -1.5) * smoothstep(1., .5, r);
gl_FragColor = vec4(c, dot(c, vec3(1.)) * vGlow.w);
return;`,
    },
  );
  return poolSkin;
}

const pooled: Maker<number[]> = (list) => {
  const mesh = quadMesh(
    list,
    {
      aSpot: floats(
        list.flatMap(() => [-1, -1, 1, -1, 1, 1, -1, 1]),
        2,
      ),
      aGlow: floats(
        list.flatMap(({ data }) => [data, data, data, data].flat()),
        3,
      ),
    },
    pools(),
  );
  // Only the camera that maps the light sees it: neither the view nor, inside a
  // level of detail, the mirror of still water.
  mesh.layers.set(LIT);
  const holder = new THREE.LOD();
  holder.addLevel(mesh, 0);
  return holder;
};

export const rgb = (hex: string) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

/** A see-through quad; `spots` say where its corners lie in metres. */
export function veil(
  m: Model,
  corners: Vec[],
  spots: Point[],
  box: number[],
  hex: string,
  kind: number,
) {
  if (!(m instanceof Street)) return;
  const [a, b, , d] = corners.map((c) => new THREE.Vector3(...c));
  const n = b.sub(a).cross(d.sub(a)).normalize().toArray();
  m.own(
    softly,
    corners.flat(),
    corners.flatMap(() => n),
    {
      spot: spots.flat(),
      box: corners.flatMap(() => box),
      tint: corners.flatMap(() => [...rgb(hex), kind]),
    },
  );
}

export const square = (a: number, b: number): Point[] => [
  [-a, -b],
  [a, -b],
  [a, b],
  [-a, b],
];

/** A level quad turned about y, its front side up. */
const level = ([x, y, z]: Vec, spots: Point[], turn = 0): Vec[] => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return spots.map(([u, v]) => [x + u * c - v * s, y, z - u * s - v * c]);
};

/** The soft shade under something that stands on the ground, w by d metres. */
export function shade(
  m: Model,
  [x, y, z]: Vec,
  w: number,
  d: number,
  turn = 0,
  { dark = 0.5, round = false, rim = 0.14 } = {},
) {
  const spots = square(w / 2 + rim, d / 2 + rim);
  veil(
    m,
    level([x, y + 0.012, z], spots, turn),
    spots,
    [w / 2, d / 2, rim, dark],
    "#000000",
    round ? SOFT.round : SOFT.box,
  );
}

/**
 * Light of a lamp on everything around it at night, `wide` metres across on the
 * ground at `at`. It costs nothing by day and one drawing whenever the map of
 * lamp light is made anew.
 */
export function pool(
  m: Model,
  at: Vec,
  wide: number,
  hex = "#ffb768",
  strong = 0.6,
) {
  if (!(m instanceof Street)) return;
  const spots = square(wide / 2, wide / 2);
  const light = rgb(hex).map(
    (v) => (v / 255) ** 2.2 * strong * (0.35 + wide * 0.03),
  );
  m.own(
    pooled,
    level([at[0], at[1] + 0.1, at[2]], spots).flat(),
    spots.flatMap(() => [0, 1, 0]),
    light,
    true,
  );
}

/**
 * Light that runs up a wall from a lamp at its foot, or down from one above if
 * `high` is negative. `at` is the lamp's place on the wall, which faces +z after
 * `turn`; `wide` and `high` in metres.
 */
export function wash(
  m: Model,
  at: Vec,
  turn: number,
  {
    wide = 1.6,
    high = 4,
    hex = "#ffc98a",
    strong = 0.8,
    narrow = 0.3,
    trunk = false,
  } = {},
) {
  const far = Math.abs(high);
  const spots: Point[] = [
    [-wide / 2, 0],
    [wide / 2, 0],
    [wide / 2, far],
    [-wide / 2, far],
  ];
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  veil(
    m,
    spots.map(
      ([u, v]): Vec => [
        at[0] + u * c + 0.02 * s,
        at[1] + v * Math.sign(high),
        at[2] - u * s + 0.02 * c,
      ],
    ),
    spots,
    [wide / 2, far, narrow, strong],
    hex,
    trunk ? SOFT.trunk : SOFT.wash,
  );
}

/** Round light of a lamp on the wall behind it: `at` is its middle on that wall. */
export function halo(
  m: Model,
  at: Vec,
  turn: number,
  { wide = 2.4, high = 0, hex = "#ffc98a", strong = 0.5 } = {},
) {
  const spots = square(wide / 2, (high || wide) / 2);
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  veil(
    m,
    spots.map(
      ([u, v]): Vec => [
        at[0] + u * c + 0.02 * s,
        at[1] + v,
        at[2] - u * s + 0.02 * c,
      ],
    ),
    spots,
    [wide / 2, (high || wide) / 2, 0, strong],
    hex,
    SOFT.halo,
  );
}

/** A clear pane between four corners, anticlockwise from its front. */
export function pane(
  m: Model,
  corners: Vec[],
  { hex = "#9fc4bb", body = 0.12 } = {},
) {
  veil(m, corners, square(1, 1), [1, 1, 0, body], hex, SOFT.glass);
}

/** Wire mesh between four corners, `size` metres from thread to thread. */
export function net(
  m: Model,
  corners: Vec[],
  { hex = "#1d1f20", size = 0.05, body = 0.9 } = {},
) {
  const [a, b, , d] = corners.map((q) => new THREE.Vector3(...q));
  const [w, h] = [a.distanceTo(b), a.distanceTo(d)];
  const spots: Point[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  veil(m, corners, spots, [w, h, size, body], hex, SOFT.net);
}
