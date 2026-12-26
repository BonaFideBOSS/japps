// Helpers for the large places in the west of the city. Each one is drawn in the
// axes of its own plan: x to the right, z towards the back, y up from the ground
// at its middle; `place` turns it into the map.
import * as THREE from "three";
import {
  type Finish,
  fabric,
  facade,
  lamp,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { Front, mass } from "./emirates-mall-kit";
import type { Point } from "./kit";
import { Street } from "./street-core";
import { letters } from "./street-signs";

export { Front };

/** Ground of the map at nodes 50 m apart, above the middle of a place. */
export interface Rise {
  from: Point;
  rows: number[][];
}
export interface Place {
  name: string;
  at: Point;
  build: () => THREE.Group;
}

/** Turns plan metres into the map and tells how high the ground lies there. */
export class Land {
  readonly turn: number;
  private readonly at: Point;
  private readonly rise: Rise;
  constructor(at: Point, bearing: number, rise: Rise) {
    this.at = at;
    this.turn = ((90 - bearing) * Math.PI) / 180;
    this.rise = rise;
  }

  /** Height of the ground at a point of the plan, on the triangles of the map. */
  y(x: number, z: number) {
    const [c, s] = [Math.cos(this.turn), Math.sin(this.turn)];
    const { from, rows } = this.rise;
    const u = (this.at[0] + x * c + z * s - from[0]) / 50;
    const v = (this.at[1] + z * c - x * s - from[1]) / 50;
    const i = Math.min(Math.max(Math.floor(u), 0), rows[0].length - 2);
    const j = Math.min(Math.max(Math.floor(v), 0), rows.length - 2);
    const [fx, fz] = [u - i, v - j];
    const [a, b] = [rows[j][i], rows[j][i + 1]];
    const [p, q] = [rows[j + 1][i], rows[j + 1][i + 1]];
    return fx > fz
      ? a + fx * (b - a) + fz * (q - b)
      : a + fz * (p - a) + fx * (q - p);
  }
}

/** A place whose x axis points to a compass bearing. */
export const place = (
  name: string,
  at: Point,
  bearing: number,
  rise: Rise,
  reach: number,
  build: (m: Street, land: Land) => void,
): Place => ({
  name,
  at,
  build: () => {
    const m = new Street(reach, Math.max(reach, 700));
    const land = new Land(at, bearing, rise);
    m.at(0, 0, 0, land.turn, () => build(m, land));
    return m.build();
  },
});

/** Walls go down this far, as the ground falls away along so long a house. */
export const DEEP = -5;

export const ROOF = paint("#b9b4a9");
export const PALE_ROOF = paint("#cfccc4", 0.02);
export const DUCT = paint("#c9c9c4");
export const UNIT = paint("#b2b4b2");
export const FAN = paint("#4a4d4f");
export const WHITE = paint("#e9e6de", 0.12);
export const STEEL = metal("#b4b9bb", 0.05);
export const DARK = metal("#34383b");
export const LINE = paint("#e4e2da");
export const TAR = paint("#55575a");
export const SLAB = paint("#a5a39c");
/** Rooms behind glass that are lit in the evening like shops. */
export const shopGlass = (frame = "#3a3d40", glass = "#2c3a42", pane = 2.4) =>
  facade(frame, glass, {
    pane,
    storey: 4.55,
    band: 0.05,
    pier: 0.05,
    depth: 0,
  });
/** Panes of a roof light, seen from above. */
export const roofGlass = (frame = "#dfe2e2", glass = "#5f7f90", pane = 2.2) =>
  facade(frame, glass, {
    pane,
    storey: 4.55,
    band: 0.07,
    pier: 0.1,
    depth: 0,
  });

export const rect = (x0: number, z0: number, x1: number, z1: number): Point[] =>
  [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ] as Point[];

/** Walls with a coping round a roof that lies a little lower. */
export const hall = (
  m: Model,
  ring: Point[],
  top: number,
  wall: Finish,
  {
    roof = ROOF,
    foot = DEEP,
    lip = 0.9,
    trim = wall,
  }: { roof?: Finish; foot?: number; lip?: number; trim?: Finish } = {},
) => mass(m, ring, foot, top, wall, roof, { edge: lip, trim });

/** The same numbers between 0 and 1 on every visit. */
export const chance = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Machines on a roof by rule: rows of cooling units, a duct beside some, all in
 * cells of about 11 by 9 m; `share` of the cells are used.
 */
export function machines(
  m: Model,
  [x0, z0, x1, z1]: [number, number, number, number],
  y: number,
  seed: number,
  share = 0.5,
  high = 2.1,
) {
  const [nx, nz] = [
    Math.max(Math.floor((x1 - x0) / 11), 1),
    Math.max(Math.floor((z1 - z0) / 9), 1),
  ];
  const [cx, cz] = [(x1 - x0) / nx, (z1 - z0) / nz];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const r = chance(seed + i * 3.1, j * 7.7 + seed);
      if (r > share) continue;
      const k = chance(seed + j, i * 5.3);
      const [w, d, h] = [
        Math.min(3.4 + 4.4 * k, cx - 1),
        Math.min(2.2 + 1.6 * chance(i, j + seed), cz - 1),
        high * (0.7 + 0.5 * k),
      ];
      const x = x0 + (i + 0.5) * cx;
      const z = z0 + (j + 0.5) * cz;
      m.box([x, y, z], [w, h, d], k > 0.55 ? UNIT : DUCT);
      if (r < share * 0.35)
        m.box([x, y, z + d / 2 + 1.4], [cx * 0.98, 0.7, 0.9], DUCT);
      const near = m.fine;
      m.fine = true;
      for (let f = 0; f < 2; f++)
        m.plate(
          {
            y: y + h + 0.03,
            p: disk([x + (f - 0.5) * w * 0.46, z], Math.min(d, w / 2) * 0.36),
          },
          FAN,
        );
      m.fine = near;
    }
}

export const disk = ([x, z]: Point, r: number, n = 8): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });

/** A glazed ridge between two points: a long roof light over a mall street. */
export function ridge(
  m: Model,
  [x0, z0]: Point,
  [x1, z1]: Point,
  wide: number,
  y: number,
  rise: number,
  glass: Finish,
  curb: Finish = WHITE,
  sill = 1.1,
) {
  const l = Math.hypot(x1 - x0, z1 - z0) || 1;
  const [a, b] = [(x1 - x0) / l, (z1 - z0) / l];
  const p = (s: number, d: number): Point => [
    x0 + a * s - b * d,
    z0 + b * s + a * d,
  ];
  const w = wide / 2;
  const ring = [p(0, -w), p(l, -w), p(l, w), p(0, w)];
  m.solid(ring, y, y + sill, curb, curb);
  const n = Math.min(w, l / 3);
  const [s, e] = [p(n * 0.6, 0), p(l - n * 0.6, 0)];
  const at = (q: Point, h: number): Vec => [q[0], h, q[1]];
  const [low, top] = [y + sill + 0.02, y + sill + rise];
  quad(m, [at(ring[0], low), at(ring[1], low), at(e, top), at(s, top)], glass);
  quad(m, [at(ring[2], low), at(ring[3], low), at(s, top), at(e, top)], glass);
  quad(m, [at(ring[3], low), at(ring[0], low), at(s, top), at(s, top)], glass);
  quad(m, [at(ring[1], low), at(ring[2], low), at(e, top), at(e, top)], glass);
}

/** One flat face; its pattern runs along the first side. */
export function quad(m: Model, c: [Vec, Vec, Vec, Vec], finish: Finish) {
  const d = (p: Vec, q: Vec) =>
    Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
  const mix = (p: Vec, q: Vec, t: number): Vec => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
    p[2] + (q[2] - p[2]) * t,
  ];
  return m.sheet(
    1,
    1,
    (u, v) => mix(mix(c[0], c[1], u), mix(c[3], c[2], u), v),
    finish,
    [d(c[0], c[1]), d(c[0], c[3])],
  );
}

/** Flat painted strips on the ground or on a deck, two triangles each. */
export class Marks {
  private p: number[] = [];
  /** A strip of a width from one point to another. */
  line([ax, az]: Point, [bx, bz]: Point, y: number, wide = 0.14, y1 = y) {
    const l = Math.hypot(bx - ax, bz - az) || 1;
    const [n, k] = [((az - bz) / l) * (wide / 2), ((bx - ax) / l) * (wide / 2)];
    const [a, b, c, d] = [
      [ax + n, y, az + k],
      [ax - n, y, az - k],
      [bx - n, y1, bz - k],
      [bx + n, y1, bz + k],
    ];
    this.p.push(...a, ...d, ...c, ...a, ...c, ...b);
    return this;
  }

  /** A row of parking bays from a to b, `deep` metres to the right of it. */
  bays([ax, az]: Point, [bx, bz]: Point, deep: number, y: number, wide = 2.5) {
    const l = Math.hypot(bx - ax, bz - az);
    const n = Math.max(Math.floor(l / wide), 1);
    const [u, v] = [(bx - ax) / l, (bz - az) / l];
    for (let i = 0; i <= n; i++) {
      const [x, z] = [ax + u * i * wide, az + v * i * wide];
      this.line([x, z], [x - v * deep, z + u * deep], y);
    }
    return this;
  }

  done(m: Model, finish: Finish = LINE) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute(
      "normal",
      new THREE.Float32BufferAttribute(
        this.p.map((_, i) => (i % 3 === 1 ? 1 : 0)),
        3,
      ),
    );
    m.add(g, finish);
    this.p = [];
  }
}

/** Rows of bays on a deck: pairs of rows back to back with lanes between. */
export function deckBays(
  m: Model,
  [x0, z0, x1, z1]: [number, number, number, number],
  y: number,
  wide = 2.5,
) {
  const marks = new Marks();
  const pitch = 16.2;
  const n = Math.max(Math.floor((z1 - z0) / pitch), 1);
  const gap = (z1 - z0 - n * pitch) / 2;
  for (let i = 0; i < n; i++) {
    const z = z0 + gap + i * pitch;
    marks.bays([x0, z], [x1, z], 5, y, wide);
    marks.bays([x1, z + pitch], [x0, z + pitch], 5, y, wide);
    if (i) marks.line([x0, z], [x1, z], y);
  }
  marks.done(m);
}

const CLOTH = fabric("#d8d2c4", 0.1);
/** A shade over parked cars: a sail between posts, two corners pulled down. */
export function sail(
  m: Model,
  [x, z]: Point,
  y: number,
  w: number,
  d: number,
  high = 3.4,
  cloth: Finish = CLOTH,
  sag = 0.8,
) {
  m.sheet(
    4,
    3,
    (u, v) => [
      x + (u - 0.5) * w,
      y +
        high +
        (u - 0.5) * (v - 0.5) * 4 * sag -
        0.35 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI),
      z + (v - 0.5) * d,
    ],
    cloth,
  );
  for (const [a, b] of [
    [-1, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
  ])
    m.box(
      [x + (a * w) / 2, y, z + (b * d) / 2],
      [0.14, high + a * b * sag, 0.14],
      STEEL,
    );
}

/** Cantilevered shade over a row of cars: posts and one flat roof. */
export function carport(
  m: Model,
  [ax, az]: Point,
  [bx, bz]: Point,
  y: number,
  deep = 5,
  cloth: Finish = CLOTH,
  high = 2.9,
) {
  const l = Math.hypot(bx - ax, bz - az) || 1;
  const [u, v] = [(bx - ax) / l, (bz - az) / l];
  const p = (s: number, d: number, h: number): Vec => [
    ax + u * s - v * d,
    y + h,
    az + v * s + u * d,
  ];
  quad(
    m,
    [
      p(0, deep, high - 0.3),
      p(l, deep, high - 0.3),
      p(l, 0, high + 0.3),
      p(0, 0, high + 0.3),
    ],
    cloth,
  );
  const n = Math.max(Math.round(l / 5), 1);
  for (let i = 0; i <= n; i++) {
    const [x, , z] = p((l * i) / n, 0.2, 0);
    m.box([x, y, z], [0.16, high + 0.25, 0.16], STEEL);
  }
}

/** Lamp mast of a car park with one or two arms. */
export function mast(
  m: Model,
  [x, y, z]: Vec,
  high = 8,
  turn = 0,
  arms = 2,
  finish: Finish = DARK,
) {
  m.box([x, y, z], [0.18, high, 0.18], finish);
  for (let i = 0; i < arms; i++) {
    const a = turn + i * Math.PI;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    m.box([x + s * 0.7, y + high, z + c * 0.7], [0.34, 0.12, 1.5], finish, a);
    m.box(
      [x + s * 1.1, y + high - 0.03, z + c * 1.1],
      [0.26, 0.03, 0.6],
      GLIM,
      a,
    );
  }
}
const GLIM = lamp("#fff1d6", 1);

type Look = NonNullable<Parameters<typeof letters>[4]>;
/** Exact words on a wall drawn with `Front`: `s` metres along it, `y` up. */
export const words = (
  m: Street,
  front: Front,
  text: string,
  s: number,
  y: number,
  look: Look,
  out = 0.08,
) => letters(m, text, front.at(s, y, out), front.turn, look);

/** Glass doors of an entrance: leaves, a head and the light of the hall behind. */
export function entrance(
  front: Front,
  s0: number,
  s1: number,
  y: number,
  high: number,
  { d = 0.02, frame = DARK }: { d?: number; frame?: Finish } = {},
) {
  front.windows(shopGlass(), s0, s1, y, y + high, d);
  const w = (s1 - s0) / Math.max(Math.round((s1 - s0) / 2.4), 1);
  for (let s = s0; s < s1 + 0.01; s += w)
    front.block(frame, s - 0.05, s + 0.05, y, y + high, d + 0.12, d);
  front.block(frame, s0, s1, y + 2.5, y + 2.64, d + 0.13, d);
  front.block(
    frame,
    s0 - 0.12,
    s1 + 0.12,
    y + high,
    y + high + 0.22,
    d + 0.2,
    d,
  );
}
