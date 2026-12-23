// Shared parts of Uptown Dubai. Everything is measured in the axes of the
// tower: u runs out of its office side towards the villas, v towards Jumeirah
// Lakes Towers, both from the middle of the shaft; y is height over the street.
import * as THREE from "three";
import { type Finish, type Model, paint, type Vec } from "./coat";
import type { Point } from "./kit";

const [C, S] = [0.9588, 0.284];

/** From the axes of the tower to metres east and south of its middle. */
export const at = (u: number, v: number): Point => [
  u * C + v * S,
  u * S - v * C,
];
export const p3 = (u: number, v: number, y: number): Vec => {
  const [x, z] = at(u, v);
  return [x, y, z];
};
/** Turn about y that lines a box up with u (its x) and v (its -z). */
export const TURN = -Math.atan2(S, C);

/** Rough fall of the ground around the site, in metres from the tower's own. */
export const ground = (x: number, z: number) => x * 0.0028 + z * 0.003;

/** The deck of the offices, and the higher one of the hotel and the ramp. */
export const DECK = 24.4;
export const HIGH = 27;

export const SILVER = paint("#9da0a1", 0.1);
export const PALE = paint("#b4b4af", 0.14);

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/**
 * A flat many-sided face. It looks away from `inside`, by default the point of
 * the tower's axis at the same height.
 */
export function face(m: Model, points: Vec[], finish: Finish, inside?: Vec) {
  const [a, b, c] = points;
  const [e, f] = [sub(b, a), sub(c, a)];
  let n: Vec = [
    e[1] * f[2] - e[2] * f[1],
    e[2] * f[0] - e[0] * f[2],
    e[0] * f[1] - e[1] * f[0],
  ];
  const l = Math.hypot(...n) || 1;
  const from = sub(a, inside ?? [0, a[1], 0]);
  const flip = n[0] * from[0] + n[1] * from[1] + n[2] * from[2] < 0;
  const k = (flip ? -1 : 1) / l;
  n = [n[0] * k, n[1] * k, n[2] * k];
  const position: number[] = [];
  const normal: number[] = [];
  for (let i = 1; i + 1 < points.length; i++)
    for (const q of flip ? [0, i + 1, i] : [0, i, i + 1]) {
      position.push(...points[q]);
      normal.push(...n);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  return m.add(g, finish);
}

/** A floor of any outline with holes; `y` may follow the ground. */
export function floor(
  m: Model,
  ring: Point[],
  y: number | ((x: number, z: number) => number),
  finish: Finish,
  holes: Point[][] = [],
) {
  const flat = (r: Point[]) => r.map(([x, z]) => new THREE.Vector2(x, z));
  const all = [ring, ...holes].flat();
  const position: number[] = [];
  const normal: number[] = [];
  for (const t of THREE.ShapeUtils.triangulateShape(
    flat(ring),
    holes.map(flat),
  )) {
    const [a, b, c] = t.map((i) => all[i]);
    const up = (b[0] - a[0]) * (c[1] - a[1]) < (b[1] - a[1]) * (c[0] - a[0]);
    for (const [x, z] of up ? [a, b, c] : [a, c, b]) {
      position.push(x, typeof y === "number" ? y : y(x, z), z);
      normal.push(0, 1, 0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  return m.add(g, finish);
}

/** Points every `step` metres or so along a path. */
export function even(path: Point[], step: number): Point[] {
  const far = path.map(() => 0);
  for (let i = 1; i < path.length; i++)
    far[i] =
      far[i - 1] +
      Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  const long = far[far.length - 1];
  const n = Math.max(Math.round(long / step), 1);
  return Array.from({ length: n + 1 }, (_, k) => {
    const s = (k / n) * long;
    const i = Math.max(
      far.findIndex((d) => d >= s - 1e-6),
      1,
    );
    const t = (s - far[i - 1]) / (far[i] - far[i - 1] || 1);
    const [a, b] = [path[i - 1], path[i]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
}

export const length = (path: Point[]) =>
  path.reduce(
    (sum, p, i) =>
      i ? sum + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0,
    0,
  );

/** A smooth line through points (Catmull-Rom); `closed` joins the ends. */
export function curve(points: Point[], closed = false, steps = 6): Point[] {
  const n = points.length;
  const get = (i: number) =>
    closed ? points[(i + n) % n] : points[Math.min(Math.max(i, 0), n - 1)];
  const out: Point[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push(
        [0, 1].map(
          (q) =>
            0.5 *
            (2 * b[q] +
              (c[q] - a[q]) * t +
              (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
              (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t),
        ) as Point,
      );
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

/**
 * An upright wall along a path listed left to right as seen from outside. The
 * pattern may be stretched: `scale` is metres of pattern per metre of wall.
 */
export function wall(
  m: Model,
  path: Point[],
  y0: number,
  y1: number,
  finish: Finish,
  scale = 1,
) {
  return m.sheet(
    path.length - 1,
    1,
    (s, t): Vec => {
      const [x, z] = path[Math.round(s * (path.length - 1))];
      return [x, y0 + (y1 - y0) * t, z];
    },
    finish,
    [length(path) * scale, (y1 - y0) * scale],
  );
}
