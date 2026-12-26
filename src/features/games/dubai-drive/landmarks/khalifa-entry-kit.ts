// Ground of the entry side of the Burj Khalifa: surfaces, beds and walls that
// follow a height of their own. The ground of the map lies lower than in reality
// here, so only the garden in the motor court rises above it.
import * as THREE from "three";
import { type Finish, type Model, paint, stone, type Vec } from "./coat";
import type { Point } from "./kit";
import { curtain, groundAt, quads } from "./lake-kit";
import { clipped } from "./marina-walk-skin";

/** Metres above the lake at a place. */
export type Relief = (x: number, z: number) => number;

export const COPING = stone("#d6d2c7", 0.12);
export const KERB = stone("#b7b1a5", 0.12);
export const WALL = stone("#8d8a83", 0.18);
export const DARK = paint("#26282b", 0.3);
/** Ground cover and hedges as they look from the road. */
export const COVER = clipped("#4b6630", "#66803c");
export const FRESH = clipped("#7d9436", "#9fae4c");
export const HEDGE = clipped("#59782c", "#7c9838");

/** From 0 at `a` to 1 at `b` without a corner; `b` may be the smaller one. */
export const soft = (a: number, b: number, v: number) => {
  const t = Math.min(Math.max((v - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

/** Part of a convex piece on one side of a line of the plan. */
function part(piece: Point[], k: 0 | 1, edge: number, side: 1 | -1) {
  const out: Point[] = [];
  piece.forEach((p, i) => {
    const q = piece[(i + 1) % piece.length];
    const [a, b] = [(p[k] - edge) * side, (q[k] - edge) * side];
    if (a >= 0) out.push(p);
    if (a >= 0 === b >= 0) return;
    const t = a / (a - b);
    out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
  });
  return out;
}

const turnOf = (loop: Point[]) =>
  loop.reduce((sum, [x, z], i) => {
    const [u, v] = loop[(i + 1) % loop.length];
    return sum + x * v - u * z;
  }, 0);

/** Ground of any outline laid over a relief in cells of `step` metres. */
export function drape(
  m: Model,
  outline: Point[],
  relief: Relief,
  look: Finish,
  { step = 2.5, lift = 0, holes = [] as Point[][] } = {},
) {
  const all = [outline, ...holes].flat();
  const flat = ([x, z]: Point) => new THREE.Vector2(x, z);
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const add = (piece: Point[]) => {
    if (piece.length < 3 || Math.abs(turnOf(piece)) < 0.01) return;
    const first = position.length / 3;
    const up = turnOf(piece) < 0;
    for (const [x, z] of piece) {
      const [dx, dz] = [
        relief(x - 0.4, z) - relief(x + 0.4, z),
        relief(x, z - 0.4) - relief(x, z + 0.4),
      ];
      const l = Math.hypot(dx, 0.8, dz);
      position.push(x, relief(x, z) + lift, z);
      normal.push(dx / l, 0.8 / l, dz / l);
    }
    for (let i = 2; i < piece.length; i++)
      index.push(first, first + (up ? i - 1 : i), first + (up ? i : i - 1));
  };
  for (const face of THREE.ShapeUtils.triangulateShape(
    outline.map(flat),
    holes.map((h) => h.map(flat)),
  )) {
    const tri = face.map((i) => all[i]);
    const range = (list: Point[], k: 0 | 1) => {
      const v = list.map((p) => p[k] / step);
      return [Math.floor(Math.min(...v)), Math.ceil(Math.max(...v))];
    };
    const [i0, i1] = range(tri, 0);
    for (let i = i0; i < i1; i++) {
      const row = part(part(tri, 0, i * step, 1), 0, (i + 1) * step, -1);
      if (row.length < 3) continue;
      const [j0, j1] = range(row, 1);
      for (let j = j0; j < j1; j++)
        add(part(part(row, 1, j * step, 1), 1, (j + 1) * step, -1));
    }
  }
  const at = position.filter((_, i) => i % 3 !== 1);
  const push = "push" as const;
  m[push]({ position, normal, at, index, finish: look });
}

/** Plants of one height over any outline, with their sides. */
export function bush(
  m: Model,
  outline: Point[],
  relief: Relief,
  high: number,
  look: Finish,
  step = 2.5,
) {
  drape(m, outline, relief, look, { step, lift: high });
  const loop = turnOf(outline) > 0 ? [...outline].reverse() : outline;
  const path = [...loop, loop[0]];
  const y = path.map(([x, z]) => relief(x, z));
  curtain(
    m,
    path,
    (i) => y[i] - 0.05,
    (i) => y[i] + high,
    look,
  );
}

/** A kerb, coping or low wall along a line, from `low` to `high` metres. */
export function edge(
  m: Model,
  line: Point[],
  relief: Relief,
  [wide, low, high]: Vec,
  look: Finish,
  closed = false,
) {
  const loop = closed ? [...line, line[0]] : line;
  const path = loop.map(([x, z]): Vec => [x, relief(x, z), z]);
  const w = wide / 2;
  m.run(
    path,
    [
      [w, low],
      [w, high],
      [-w, high],
      [-w, low],
    ],
    look,
    closed ? [path[path.length - 2], path[1]] : undefined,
  );
  if (closed) return;
  for (const [p, q] of [
    [path[0], path[1]],
    [path[path.length - 1], path[path.length - 2]],
  ]) {
    const [u, v] = [q[0] - p[0], q[2] - p[2]];
    const l = Math.hypot(u, v) || 1;
    m.box(
      [p[0] + (u / l) * 0.02, p[1] + low, p[2] + (v / l) * 0.02],
      [wide, high - low, 0.04],
      look,
      Math.atan2(u, v),
    );
  }
}

/** A band between two lines in space, seen with `low` in front of `high`. */
export function ribbon(m: Model, low: Vec[], high: Vec[], look: Finish) {
  const corners: Vec[] = [];
  const at: Point[] = [];
  let s = 0;
  for (let i = 1; i < low.length; i++) {
    const [a, b, c, d] = [low[i - 1], low[i], high[i], high[i - 1]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [h0, h1] = [
      Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]),
      Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]),
    ];
    corners.push(a, b, c, d);
    at.push([s, 0], [s + l, 0], [s + l, h1], [s, h0]);
    s += l;
  }
  quads(m, corners, at, look);
}

/** A hand's breadth above the ground of the map, as behind a kerb. */
export const behindKerb: Relief = (x, z) => groundAt(x, z) + 0.2;
