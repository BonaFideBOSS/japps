// Leaves, sprigs and blossoms of the street kit, all in the material of
// garden-sprays.ts and in one mesh for all that lies together.
import * as THREE from "three";
import { casts } from "../layers";
import { seeded } from "../leaf-atlas";
import { type Finish, leaf, type Model, type Vec } from "./coat";
import { SPRIG, type Sprigs } from "./garden-atlas";
import {
  blend,
  gardenMaterial,
  once,
  Sprays,
  shaded,
  type Tint,
  upperSide,
} from "./garden-sprays";
import type { Point } from "./kit";
import { type Maker, nested, Street } from "./street-core";
import { dice, raw } from "./street-shapes";

export type Three = THREE.Vector3;

export type Random = () => number;

export const TURN = Math.PI * 2;

/** Metres up to which leaves show, and whole trees with theirs. */
const LEAVES = 75;

export const TREES = 190;

/** A colour as light, which is what leaves are tinted with. */
export const tint = (hex: string): Tint =>
  [1, 3, 5].map(
    (i) => (Number.parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2,
  ) as unknown as Tint;

/** Two shades that every plant of a kind drifts between, and its body. */
export type Greens = [Tint, Tint, string];

export const GREENS = {
  box: [[0.1, 0.145, 0.034], [0.21, 0.265, 0.06], "#465326"],
  ficus: [[0.06, 0.115, 0.03], [0.15, 0.24, 0.062], "#3a5023"],
  olive: [[0.165, 0.19, 0.135], [0.36, 0.385, 0.29], "#5f6652"],
  dark: [[0.036, 0.07, 0.028], [0.088, 0.14, 0.046], "#2f3f22"],
  grey: [[0.2, 0.22, 0.17], [0.36, 0.38, 0.3], "#6d7159"],
  lime: [[0.17, 0.25, 0.035], [0.36, 0.45, 0.075], "#66792a"],
  straw: [[0.3, 0.27, 0.12], [0.5, 0.42, 0.2], "#867742"],
} satisfies Record<string, Greens>;

export type Green = keyof typeof GREENS;

/** Colours of blossoms by the names gardeners use. */
export const PETALS = {
  magenta: "#d0248f",
  pink: "#f06ea9",
  white: "#f7f5ee",
  red: "#d42a2a",
  orange: "#ee7a22",
  yellow: "#f3c91f",
  purple: "#7a3fb0",
  coral: "#f0705c",
};

export type Petal = keyof typeof PETALS;

interface Leafage {
  uv: ArrayLike<number>;
  tint: ArrayLike<number>;
  index: ArrayLike<number>;
}

const leafy: Maker<Leafage> = (list, reach) =>
  nested(list, Math.min(reach, LEAVES), (some) => {
    const count = some.reduce((n, { position }) => n + position.length / 3, 0);
    const position = new Float32Array(count * 3);
    const normal = new Int8Array(count * 4);
    const uv = new Float32Array(count * 2);
    const tints = new Uint8Array(count * 4);
    const index: number[] = [];
    let k = 0;
    for (const { position: p, normal: n, data } of some) {
      position.set(p, k * 3);
      uv.set(data.uv, k * 2);
      tints.set(data.tint, k * 4);
      for (let i = 0; i < n.length / 3; i++)
        for (let q = 0; q < 3; q++)
          normal[(k + i) * 4 + q] = Math.round(n[i * 3 + q] * 127);
      for (let i = 0; i < data.index.length; i++) index.push(k + data.index[i]);
      k += p.length / 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(normal, 4, true));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setAttribute("aTint", new THREE.BufferAttribute(tints, 4, true));
    g.setIndex(index);
    const mesh = new THREE.Mesh(g, gardenMaterial());
    mesh.receiveShadow = true;
    mesh.userData.ghost = true;
    casts(mesh, "leaves");
    return mesh;
  });

/** Leaves of `shape` at a place; `size` along x, y and z, `hue` for its tint. */
export function sprout(
  m: Model,
  shape: THREE.BufferGeometry,
  [x, y, z]: Vec,
  turn = 0,
  size: Vec = [1, 1, 1],
  hue: Tint = [1, 1, 1],
) {
  if (!(m instanceof Street)) return;
  const [p, n, uv, t] = ["position", "normal", "uv", "aTint"].map(
    (name) => shape.getAttribute(name) as THREE.BufferAttribute,
  );
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const position: number[] = [];
  const normal: number[] = [];
  const tints: number[] = [];
  const roots = hue.map(Math.sqrt);
  for (let i = 0; i < p.count; i++) {
    const [px, py, pz] = [
      p.getX(i) * size[0],
      p.getY(i) * size[1],
      p.getZ(i) * size[2],
    ];
    position.push(x + px * c + pz * s, y + py, z - px * s + pz * c);
    const [nx, nz] = [n.getX(i), n.getZ(i)];
    normal.push(nx * c + nz * s, n.getY(i), nz * c - nx * s);
    for (let k = 0; k < 3; k++)
      tints.push(Math.min(t.array[i * 4 + k] * roots[k], 255));
    tints.push(t.array[i * 4 + 3]);
  }
  m.own(leafy, position, normal, {
    uv: uv.array,
    tint: tints,
    index: shape.index?.array ?? [],
  });
}

/** Draws a plant once for every seed and size, however often it is planted. */
export const drawn = (
  key: string,
  seed: number,
  draw: (s: Sprays, next: Random) => void,
) =>
  once(`street ${key} ${seed}`, () => {
    const sprays = new Sprays();
    draw(sprays, seeded(seed * 97 + key.length * 31 + 7));
    return sprays.shape();
  });

export const round5 = (v: number) => Math.max(Math.round(v * 20) / 20, 0.05);

export const v3 = (p: Vec) => new THREE.Vector3(...p);

/** Each plant is a little lighter, yellower or greyer than its neighbours. */
export const hueOf = (seed: number): Tint => {
  const [a, b] = [dice(seed, 31), dice(seed, 37)];
  return [0.86 + 0.3 * a, 0.9 + 0.2 * a, 0.82 + 0.3 * b];
};

/** Points and corners of a ball; `parts` 0 has 20 faces, 1 has 80. */
const ICO = [0, 1].map((parts) => {
  const g = new THREE.IcosahedronGeometry(1, parts);
  const p = g.getAttribute("position");
  const known = new Map<string, number>();
  const points: Vec[] = [];
  const index: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const q: Vec = [p.getX(i), p.getY(i), p.getZ(i)];
    const key = q.map((v) => Math.round(v * 1e3)).join();
    if (!known.has(key)) known.set(key, points.push(q) - 1);
    index.push(known.get(key) as number);
  }
  return { points, index };
});

/** A lump of leaves as one sees it from afar: x, y and z are half sizes. */
export function blob(
  m: Model,
  [x, y, z]: Vec,
  [a, b, c]: Vec,
  finish: Finish,
  seed = 1,
  rough = 0.12,
) {
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const { points, index } = ICO[Math.max(a, b, c) > 0.42 ? 1 : 0];
  points.forEach(([u, v, w], i) => {
    const k = 1 - rough + 2 * rough * dice(seed, i);
    position.push(x + u * a * k, y + v * b * k, z + w * c * k);
    const l = Math.hypot(u / a, v / b, w / c);
    normal.push(u / a / l, v / b / l, w / c / l);
    at.push(Math.atan2(w, u) * a, v * b);
  });
  raw(m, { position, normal, at, index, finish });
}

/** The same colour in the shade of leaves. */
export const dim = (hex: string, k: number) =>
  `#${[1, 3, 5]
    .map((i) =>
      Math.round(Number.parseInt(hex.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

/** What is left of a small plant from afar: its dark heart, well inside of the leaves. */
export const heart = (
  m: Model,
  [x, y, z]: Vec,
  r: number,
  h: number,
  hex: string,
  seed: number,
) =>
  blob(
    m,
    [x, y + h * 0.5, z],
    [r * 0.36, h * 0.27, r * 0.36],
    leaf(dim(hex, 0.7)),
    seed,
    0.18,
  );

/** Sprigs like shingles all over a ball or a drum of leaves about its middle. */
export function clothe(
  s: Sprays,
  next: Random,
  at: Vec,
  [a, b, c]: Vec,
  {
    sprig = "dense" as Sprigs,
    size = 0.24,
    greens = GREENS.box as Greens,
    thick = 2.7,
    low = 0.5,
  } = {},
) {
  const area =
    TURN *
    2 *
    ((a * b) ** 1.6 / 3 + (a * c) ** 1.6 / 3 + (b * c) ** 1.6 / 3) ** (1 / 1.6);
  const n = Math.max(Math.round((area * thick) / size ** 2), 10);
  for (let i = 0; i < n; i++) {
    const v = 1 - (1.9 * (i + 0.5)) / n;
    const ring = Math.sqrt(1 - v * v);
    const w = i * 2.39996 + next() * 0.4;
    const out = new THREE.Vector3(
      (Math.cos(w) * ring) / a,
      v / b,
      (Math.sin(w) * ring) / c,
    ).normalize();
    const p: Vec = [
      at[0] + Math.cos(w) * ring * a,
      at[1] + v * b,
      at[2] + Math.sin(w) * ring * c,
    ];
    const light = low + (1 - low) * (v * 0.5 + 0.5);
    s.shingle(
      p,
      out,
      size,
      sprig,
      shaded(
        blend(greens[0], greens[1], next()),
        light * (0.82 + 0.36 * next()),
      ),
      next,
    );
  }
}

/** Sprigs that stand out of a loose shrub on all sides. */
export function bristle(
  s: Sprays,
  next: Random,
  [x, y, z]: Vec,
  [a, b]: Point,
  n: number,
  {
    sprig = "paired" as Sprigs,
    size = 0.3,
    greens = GREENS.ficus as Greens,
    rise = 0.5,
  } = {},
) {
  for (let i = 0; i < n; i++) {
    const v = 1 - (1.35 * (i + 0.5)) / n;
    const ring = Math.sqrt(Math.max(1 - v * v, 0));
    const w = i * 2.39996 + next();
    const out = new THREE.Vector3(
      Math.cos(w) * ring,
      Math.max(v, -0.2),
      Math.sin(w) * ring,
    );
    const up = out
      .clone()
      .add(
        new THREE.Vector3(
          (next() - 0.5) * 0.7,
          rise + (next() - 0.5) * 0.5,
          (next() - 0.5) * 0.7,
        ),
      )
      .normalize();
    const side = new THREE.Vector3(next() - 0.5, 0.35, next() - 0.5)
      .cross(up)
      .normalize();
    const l = size * (0.8 + 0.45 * next());
    const deep = 0.5 + 0.5 * next() ** 0.6;
    const root = new THREE.Vector3(
      x + out.x * a * deep,
      y + out.y * b * deep,
      z + out.z * a * deep,
    ).addScaledVector(up, -l * 0.55);
    const light = out
      .clone()
      .add(new THREE.Vector3(0, 0.5, 0))
      .normalize();
    const dark =
      (0.5 + 0.5 * deep) * (0.6 + 0.4 * Math.max(v, 0)) * (0.8 + 0.4 * next());
    s.card(
      root,
      up,
      side,
      l * 0.5,
      l,
      sprig,
      shaded(blend(greens[0], greens[1], next()), dark * 1.15),
      light,
      0.7,
    );
  }
}

/** Blossoms strewn over a mound: small cards of papery petals. */
export function blossoms(
  s: Sprays,
  next: Random,
  [x, y, z]: Vec,
  [a, b]: Point,
  n: number,
  colors: string[],
  size = 0.13,
  from = -0.2,
) {
  const lights = colors.map(tint);
  for (let i = 0; i < n; i++) {
    const v = 1 - ((1 - from) * (i + 0.5)) / n;
    const ring = Math.sqrt(Math.max(1 - v * v, 0));
    const w = i * 2.39996 + next();
    const out = new THREE.Vector3(Math.cos(w) * ring, v, Math.sin(w) * ring);
    const p: Vec = [x + out.x * a, y + out.y * b, z + out.z * a];
    s.shingle(
      p,
      out,
      size * (0.8 + 0.5 * next()),
      "dense",
      shaded(lights[Math.floor(next() * lights.length)], 0.75 + 0.5 * next()),
      next,
      0.7,
    );
  }
}

/** Long leaves from one foot: how many, how long and wide, how steep and how bent. */
export function straps(
  s: Sprays,
  next: Random,
  n: number,
  [long, wide]: Point,
  [steep, flat]: Point,
  greens: Greens,
  { foot = 0.04, y = 0, sag = 0.3, stalk = 0 } = {},
) {
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const a = i * 2.39996 + (next() - 0.5) * 0.4;
    const rise = steep + (flat - steep) * t + (next() - 0.5) * 0.15;
    const l = long * (0.75 + 0.35 * next());
    const dir = new THREE.Vector3(
      Math.cos(a) * Math.cos(rise),
      Math.sin(rise),
      Math.sin(a) * Math.cos(rise),
    );
    const root = new THREE.Vector3(Math.cos(a) * foot, y, Math.sin(a) * foot);
    const color = shaded(
      blend(greens[0], greens[1], next()),
      0.75 + 0.4 * next(),
    );
    if (stalk) {
      const end = root.clone().addScaledVector(dir, l * stalk);
      s.blade(
        root.toArray() as Vec,
        end.toArray() as Vec,
        0.02,
        0.018,
        shaded(color, 0.6),
        color,
      );
      const way = dir
        .clone()
        .add(new THREE.Vector3(0, -sag, 0))
        .normalize();
      s.leaf(end, way, upperSide(way), l * (1 - stalk), wide, color, 0.7);
      continue;
    }
    // Two pieces, so that a long leaf can bend.
    const mid = root.clone().addScaledVector(dir, l * 0.55);
    const way = dir
      .clone()
      .add(new THREE.Vector3(0, -sag * (0.4 + t), 0))
      .normalize();
    s.blade(
      root.toArray() as Vec,
      mid
        .clone()
        .addScaledVector(way, l * 0.45)
        .toArray() as Vec,
      sag * l * 0.16,
      wide,
      shaded(color, 0.62),
      color,
    );
  }
}

/** Feathered fronds that arch from a foot. */
export function feathers(
  s: Sprays,
  next: Random,
  n: number,
  long: number,
  half: number,
  greens: Greens,
  [steep, flat]: Point,
  y = 0,
  bend = 0.42,
) {
  const [u, v, w, h] = SPRIG.frond;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const a = i * 2.39996 + (next() - 0.5) * 0.5;
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const cross = new THREE.Vector3(-dir.z, 0, dir.x);
    let angle = steep + (flat - steep) * t;
    const l = long * (0.8 + 0.3 * next());
    const color = shaded(
      blend(greens[0], greens[1], next()),
      0.8 + 0.3 * next(),
    );
    let p = new THREE.Vector3(dir.x * 0.05, y, dir.z * 0.05);
    const parts = 4;
    const first = s.count;
    for (let k = 0; k <= parts; k++) {
      const q = k / parts;
      const along = new THREE.Vector3(
        dir.x * Math.cos(angle),
        Math.sin(angle),
        dir.z * Math.cos(angle),
      );
      const face = cross.clone().cross(along).normalize();
      if (face.y < 0) face.negate();
      const wide =
        half *
        (0.25 + Math.sin(Math.min(q * 3 + 0.2, 1.75)) * 0.8) *
        (1 - 0.45 * q * q);
      for (const e of [-1, 1])
        s.point(
          p.clone().addScaledVector(cross, e * wide),
          face
            .clone()
            .addScaledVector(cross, e * 0.45)
            .normalize(),
          u + w * (0.01 + 0.98 * q),
          v + h * (0.5 + 0.48 * e),
          shaded(color, 0.6 + 0.4 * q),
          0.05 + q,
        );
      p = p.clone().addScaledVector(along, l / parts);
      angle -= bend;
    }
    for (let k = 0; k < parts; k++) {
      const c = first + k * 2;
      s.face(c, c + 1, c + 3);
      s.face(c, c + 3, c + 2);
    }
  }
}
