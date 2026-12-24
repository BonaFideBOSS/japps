// Shared parts of the towers in and around Dubai International Financial
// Centre. Outlines are metres east and south of (480, -1900) on the map.
import * as THREE from "three";
import { type Finish, type Model, paint, type Vec } from "./coat";
import { type Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { floor } from "./uptown-kit";

/** World position of the middle that all outlines of the district refer to. */
export const DIFC: Point = [480, -1900];

export type Top = number | ((x: number, z: number) => number);
const height = (y: Top, [x, z]: Point) => (typeof y === "number" ? y : y(x, z));

/** Local axes: u along (cos a, sin a) from east towards south, v to its right. */
export interface Axes {
  at: (u: number, v: number) => Point;
  /** Angle for `Model.at` that lines x up with u and z with v. */
  turn: number;
  mid: Point;
}
export function axes(mid: Point, degrees: number): Axes {
  const a = (degrees * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return {
    mid,
    turn: -a,
    at: (u, v) => [mid[0] + u * c - v * s, mid[1] + u * s + v * c],
  };
}
/** Corners of a box in local axes, starting at low u and v: north, east, south, west. */
export const boxRing = (
  f: Axes,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
): Point[] => [f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)];

/**
 * A mass with upright walls; every wall may have a finish of its own (null
 * leaves it open), the pattern starts at each corner and at `y0`. The top may
 * slope.
 */
export function mass(
  m: Model,
  ring: Point[],
  y0: number,
  top: Top,
  walls: Finish | (Finish | null)[],
  lid: Finish | null = ROOF,
) {
  return m.at(0, y0, 0, 0, () => {
    ring.forEach((a, i) => {
      const finish = Array.isArray(walls) ? walls[i % walls.length] : walls;
      if (!finish) return;
      const b = ring[(i + 1) % ring.length];
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const p = u ? b : a;
          return [p[0], v ? height(top, p) - y0 : 0, p[1]];
        },
        finish,
      );
    });
    if (lid)
      floor(
        m,
        ring,
        typeof top === "number" ? top - y0 : (x, z) => top(x, z) - y0,
        lid,
      );
  });
}

/** A box standing in local axes. */
export function slab(
  m: Model,
  f: Axes,
  [u0, u1, v0, v1]: [number, number, number, number],
  y0: number,
  y1: Top,
  walls: Finish | (Finish | null)[],
  lid: Finish | null = ROOF,
) {
  return mass(m, boxRing(f, u0, u1, v0, v1), y0, y1, walls, lid);
}

/** Works in local axes with y: x runs along u and z along v. */
export const within = (m: Model, f: Axes, build: () => void) =>
  m.at(f.mid[0], 0, f.mid[1], f.turn, build);

/**
 * Works on the wall from a to b, listed left to right from outside: x runs
 * along it from its middle, z towards the viewer.
 */
export function onWall(
  m: Model,
  a: Point,
  b: Point,
  build: (wide: number) => void,
) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  return m.at(
    (a[0] + b[0]) / 2,
    0,
    (a[1] + b[1]) / 2,
    Math.atan2(-dz, dx),
    () => build(Math.hypot(dx, dz)),
  );
}

/** Place and turn of a name on the wall from a to b, seen from the middle o. */
export function plaque(
  [ox, oz]: Point,
  a: Point,
  b: Point,
  t: number,
  y: number,
  out = 0.2,
): [Vec, number] {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dz);
  return [
    [
      a[0] + dx * t - ox - (dz / l) * out,
      y,
      a[1] + dz * t - oz + (dx / l) * out,
    ],
    Math.atan2(-dz, dx),
  ];
}

export const ROOF = paint("#b7b4ab");
export const DARK = paint("#2b2f33");

/** Point on the way from a to b. */
export const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Upright bars standing out from a wall at z = 0, seen from three sides. */
export function ribs(
  f: Faces,
  xs: number[],
  y0: number,
  y1: number,
  wide: number,
  out: number,
  z = 0,
) {
  for (const x of xs) {
    const [l, r] = [x - wide / 2, x + wide / 2];
    f.quad(
      [l, y0, z + out],
      [r, y0, z + out],
      [r, y1, z + out],
      [l, y1, z + out],
    );
    f.quad([l, y0, z], [l, y0, z + out], [l, y1, z + out], [l, y1, z]);
    f.quad([r, y0, z + out], [r, y0, z], [r, y1, z], [r, y1, z + out]);
  }
  return f;
}

/** Evenly spaced places between two ends, without the ends themselves. */
export const spread = (from: number, to: number, n: number) =>
  Array.from({ length: n }, (_, i) => from + ((to - from) * (i + 1)) / (n + 1));

/** Beams from point to point as square bars. */
export function strut(m: Model, a: Vec, b: Vec, thick: number, finish: Finish) {
  return m.bar([a, b], thick / Math.SQRT2, finish, 4);
}

/** Flat ring between two outlines with equal corners. */
export function rim(
  m: Model,
  outer: Point[],
  inner: Point[],
  y0: Top,
  y1: Top,
  finish: Finish,
) {
  const n = outer.length;
  const put = (p: Point, y: Top): Vec => [p[0], height(y, p), p[1]];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const quad = (a: Vec, b: Vec, c: Vec, d: Vec) =>
      m.sheet(1, 1, (u, v) => (v ? (u ? c : d) : u ? b : a), finish);
    quad(
      put(outer[i], y0),
      put(outer[j], y0),
      put(outer[j], y1),
      put(outer[i], y1),
    );
    quad(
      put(inner[i], y1),
      put(inner[j], y1),
      put(inner[j], y0),
      put(inner[i], y0),
    );
    quad(
      put(outer[i], y1),
      put(outer[j], y1),
      put(inner[j], y1),
      put(inner[i], y1),
    );
    quad(
      put(inner[i], y0),
      put(inner[j], y0),
      put(outer[j], y0),
      put(outer[i], y0),
    );
  }
  return m;
}

/** Sail or roof over any outline, seen from both sides. */
export { floor, panel };

/** Joins finished groups into one. */
export function joined(...parts: THREE.Object3D[]) {
  const group = new THREE.Group();
  group.add(...parts);
  return group;
}
