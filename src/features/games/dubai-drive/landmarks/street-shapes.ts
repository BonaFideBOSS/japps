// Shapes the parts of the street kit are made of: rods, turned bodies, blocks
// with worn edges, bands and loose faces. Metres; y is up, fronts look to +z.
import * as THREE from "three";
import type { Finish, Model, Vec } from "./coat";
import type { Point } from "./kit";
import { type Piece, PUSH } from "./street-core";

type Three = THREE.Vector3;

const v3 = (p: Vec) => new THREE.Vector3(...p);

/** Points, each of its own or all in one row of numbers. */
export type Rows<T> = T[] | number[];

const rowsOf = <T extends number[]>(list: Rows<T>, size: number): T[] =>
  typeof list[0] === "number"
    ? Array.from(
        { length: list.length / size },
        (_, i) => list.slice(i * size, (i + 1) * size) as T,
      )
    : (list as T[]);

/** A shape given by its points; `at` are the metres its pattern runs over. */
export const raw = (m: Model, piece: Piece) => m[PUSH](piece);

/** What `build` adds shows from close by only. */
export function near(m: Model, build: () => void) {
  const was = m.fine;
  m.fine = true;
  build();
  m.fine = was;
}

/** A soft curve through points, `n` steps from one to the next. */
export function curve(points: Rows<Vec>, n = 2): Vec[] {
  const list = rowsOf<Vec>(points, 3);
  const line = new THREE.CatmullRomCurve3(list.map(v3), false, "centripetal");
  return line.getPoints((list.length - 1) * n).map((p) => p.toArray() as Vec);
}

/** A bent rod through points, open at both ends; four sides look round. */
export function rod(
  m: Model,
  points: Rows<Vec>,
  r: number,
  finish: Finish,
  sides = 4,
  r1 = r,
) {
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  const list = rowsOf<Vec>(points, 3).map(v3);
  const across = new THREE.Vector3();
  let along = 0;
  list.forEach((p, i) => {
    const way = (list[i + 1] ?? p)
      .clone()
      .sub(list[i - 1] ?? p)
      .normalize();
    if (!i) across.set(way.z, way.x, way.y);
    // The ring only leans with the rod, or its faces would twist.
    across.addScaledVector(way, -across.dot(way));
    if (across.lengthSq() < 1e-4) across.set(way.y, -way.x, 0);
    across.normalize();
    const other = way.clone().cross(across);
    if (i) along += p.distanceTo(list[i - 1]);
    const k = r + ((r1 - r) * i) / Math.max(list.length - 1, 1);
    for (let q = 0; q <= sides; q++) {
      const a = ((q + 0.5) / sides) * Math.PI * 2;
      const n = across
        .clone()
        .multiplyScalar(Math.cos(a))
        .addScaledVector(other, Math.sin(a));
      position.push(p.x + n.x * k, p.y + n.y * k, p.z + n.z * k);
      normal.push(n.x, n.y, n.z);
      at.push(a * k, along);
      if (!i || !q) continue;
      const b = i * (sides + 1) + q;
      const c = b - sides - 1;
      index.push(c - 1, c, b, c - 1, b, b - 1);
    }
  });
  m[PUSH]({ position, normal, at, index, finish });
}

/**
 * Turned on a lathe: [radius, height] from the foot up. Every stretch keeps its
 * edge, or all of it is one soft curve.
 */
export function lathe(
  m: Model,
  [x, y, z]: Vec,
  rows: Rows<Point>,
  finish: Finish,
  sides = 8,
  soft = false,
) {
  const profile = rowsOf<Point>(rows, 2);
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  const slope = (i: number): Point => {
    const [a, b] = [profile[i], profile[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  };
  const slopes = profile.slice(1).map((_, i) => slope(i));
  slopes.forEach((own, i) => {
    const first = position.length / 3;
    for (const e of [0, 1]) {
      const [r, h] = profile[i + e];
      const next = soft ? (slopes[i + e * 2 - 1] ?? own) : own;
      const [out, up] = [own[0] + next[0], own[1] + next[1]];
      const l = Math.hypot(out, up) || 1;
      for (let q = 0; q <= sides; q++) {
        const a = -((q + 0.5) / sides) * Math.PI * 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        position.push(x + c * r, y + h, z + s * r);
        normal.push((c * out) / l, up / l, (s * out) / l);
        if (Math.abs(up) > Math.abs(out)) at.push(c * r, s * r);
        else at.push(-a * Math.max(profile[i][0], r), h);
      }
    }
    for (let q = 0; q < sides; q++) {
      const [a, b] = [first + q, first + sides + 1 + q];
      if (profile[i][0] > 1e-4) index.push(a, a + 1, b + 1);
      if (profile[i + 1][0] > 1e-4) index.push(a, b + 1, b);
    }
  });
  m[PUSH]({ position, normal, at, index, finish });
}

/**
 * Loose quads: four corners each, anticlockwise from their front. A `grain` of 3
 * draws the pattern of the finish three times as fine: coat.ts knows no pattern
 * below 5 cm.
 */
export function faces(m: Model, rows: Rows<Vec>, finish: Finish, grain = 1) {
  const corners = rowsOf<Vec>(rows, 3);
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  for (let i = 0; i < corners.length; i += 4) {
    const [a, b, c, d] = corners.slice(i, i + 4).map(v3);
    const [w, h] = [
      Math.max(a.distanceTo(b), c.distanceTo(d)),
      Math.max(a.distanceTo(d), b.distanceTo(c)),
    ];
    // Two corners may fall together: across its diagonals a face is never flat.
    const n = c.sub(a).cross(d.sub(b)).normalize();
    for (let k = 0; k < 4; k++) {
      position.push(...corners[i + k]);
      normal.push(n.x, n.y, n.z);
      at.push(k === 1 || k === 2 ? w * grain : 0, k > 1 ? h * grain : 0);
    }
    index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  m[PUSH]({ position, normal, at, index, finish });
}

/** A flat band `w` wide through points; `side` is the way its width runs. */
export function band(
  m: Model,
  points: Rows<Vec>,
  w: number,
  side: Vec,
  finish: Finish,
) {
  const s = v3(side).multiplyScalar(w / 2);
  const list = rowsOf<Vec>(points, 3).map(v3);
  const corners: Vec[] = [];
  const plus = (p: Three, k: number): Vec => [
    p.x + s.x * k,
    p.y + s.y * k,
    p.z + s.z * k,
  ];
  for (let i = 1; i < list.length; i++) {
    const [a, b] = [list[i - 1], list[i]];
    corners.push(plus(a, -1), plus(a, 1), plus(b, 1), plus(b, -1));
  }
  faces(m, corners, finish);
}

/**
 * A block without its underside whose upper edges are worn round by `r` metres:
 * cushions, cast stone, thick boards. Tilted about its width, then turned.
 */
export function block(
  m: Model,
  [x, y, z]: Vec,
  [w, h, d]: Vec,
  finish: Finish,
  { r = 0, turn = 0, tilt = 0, grain = 1 } = {},
) {
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const spin = ([u, v, t]: Vec): Vec => {
    const q = v * st + t * ct;
    return [u * c + q * s, v * ct - t * st, q * c - u * s];
  };
  const quad = (corners: Vec[], normals: Vec[], flat: boolean) => {
    const k = position.length / 3;
    corners.forEach((p, i) => {
      const [a, b, e] = spin(p);
      position.push(a + x, b + y, e + z);
      normal.push(...spin(normals[i]));
      const [u, v] = flat ? [p[0], p[2]] : [normals[i][0] ? p[2] : p[0], p[1]];
      at.push(u * grain, v * grain);
    });
    index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  const up: Vec = [0, 1, 0];
  const [a, b] = [w / 2, d / 2];
  for (const [e, f] of [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]) {
    // From left to right as seen from outside.
    const p = (k: number, v: number, inset: number): Vec => [
      e ? e * (a - inset) : f * k * (a - inset),
      v,
      f ? f * (b - inset) : -e * k * (b - inset),
    ];
    const n: Vec = [e, 0, f];
    quad(
      [p(-1, 0, 0), p(1, 0, 0), p(1, h - r, 0), p(-1, h - r, 0)],
      [n, n, n, n],
      false,
    );
    if (r)
      quad(
        [p(-1, h - r, 0), p(1, h - r, 0), p(1, h, r), p(-1, h, r)],
        [n, n, up, up],
        false,
      );
  }
  const [i, j] = [a - r, b - r];
  quad(
    [
      [-i, h, j],
      [i, h, j],
      [i, h, -j],
      [-i, h, -j],
    ],
    [up, up, up, up],
    true,
  );
  m[PUSH]({ position, normal, at, index, finish });
}

/** An upright square post, open above and below. */
export const post = (
  m: Model,
  [x, y, z]: Vec,
  w: number,
  h: number,
  finish: Finish,
  d = w,
) => {
  const [a, b] = [w / 2, d / 2];
  const p = (u: number, v: number, up: number): Vec => [
    x + u * a,
    y + up * h,
    z + v * b,
  ];
  faces(
    m,
    [
      [-1, 1, 1, 1],
      [1, 1, 1, -1],
      [1, -1, -1, -1],
      [-1, -1, -1, 1],
    ].flatMap(([u, v, s, t]) => [
      p(u, v, 0),
      p(s, t, 0),
      p(s, t, 1),
      p(u, v, 1),
    ]),
    finish,
  );
};

/** The same number from 0 to 1 for the same seed and place. */
export function dice(seed: number, k = 0) {
  const v = Math.sin(seed * 127.1 + k * 311.7 + 74.7) * 43758.5453;
  return v - Math.floor(v);
}

export const TEAK = "#8d5d3b";

export const BLACK = "#1f2022";

export const STEEL = "#a9adaf";

/** Corners of an upright panel at z whose foot lies at y. */
export const frontOf = (
  w: number,
  y: number,
  h: number,
  z: number,
  x = 0,
): Vec[] => [
  [x - w / 2, y, z],
  [x + w / 2, y, z],
  [x + w / 2, y + h, z],
  [x - w / 2, y + h, z],
];

/** Even places along a path, with the turn that lays x along it. */
export function paced(path: Point[], step: number, closed = false) {
  const line = closed ? [...path, path[0]] : path;
  const out: { a: Point; b: Point; turn: number; long: number }[] = [];
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 0.05) continue;
    const n = Math.max(Math.round(l / step), 1);
    const at = (t: number): Point => [
      p[0] + (q[0] - p[0]) * t,
      p[1] + (q[1] - p[1]) * t,
    ];
    for (let k = 0; k < n; k++)
      out.push({
        a: at(k / n),
        b: at((k + 1) / n),
        turn: Math.atan2(p[1] - q[1], q[0] - p[0]),
        long: l / n,
      });
  }
  return out;
}
