// Ground and small helpers for Silicon Central. Metres east and south of the
// middle of the mall, heights above the ground there.
import * as THREE from "three";
import { type Finish, type Model, metal, paint, paved, type Vec } from "./coat";
import type { Point } from "./kit";

/** Terrain above the middle of the mall, nodes 50 m apart from -245, -265. */
// biome-ignore format: a table of heights
const RELIEF = [
  [-6.86,-6.36,-5.86,-5.26,-4.66,-4.06,-3.36,-2.66,-1.86,-1.06,-0.26],
  [-6.16,-5.66,-5.16,-4.56,-3.96,-3.26,-2.56,-1.86,-1.06,-0.26,0.44],
  [-5.36,-4.86,-4.36,-3.76,-3.16,-2.46,-1.76,-1.06,-0.26,0.44,1.14],
  [-4.56,-4.06,-3.46,-2.96,-2.26,-1.66,-0.96,-0.36,0.34,1.04,1.74],
  [-3.66,-3.16,-2.66,-2.06,-1.46,-0.86,-0.26,0.34,0.94,1.54,2.14],
  [-2.76,-2.26,-1.76,-1.26,-0.66,-0.16,0.44,0.94,1.44,2.04,2.54],
  [-1.86,-1.36,-0.86,-0.46,0.04,0.54,1.04,1.44,1.94,2.34,2.74],
  [-0.96,-0.56,-0.06,0.34,0.74,1.14,1.54,1.84,2.24,2.54,2.84],
  [-0.16,0.24,0.64,1.04,1.34,1.64,1.94,2.24,2.44,2.64,2.74],
  [0.64,1.04,1.34,1.64,1.84,2.14,2.24,2.44,2.54,2.64,2.64],
  [1.34,1.64,1.84,2.14,2.24,2.44,2.44,2.54,2.54,2.54,2.54],
  [1.84,2.04,2.24,2.44,2.54,2.54,2.54,2.54,2.44,2.34,2.24],
];

/** Height of the terrain, on the triangles the game draws. */
export function ground(x: number, z: number) {
  const u = Math.min(Math.max((x + 245) / 50, 0), 9.999);
  const v = Math.min(Math.max((z + 265) / 50, 0), 10.999);
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [fx, fz] = [u - i, v - j];
  const [a, b] = [RELIEF[j][i], RELIEF[j][i + 1]];
  const [c, d] = [RELIEF[j + 1][i], RELIEF[j + 1][i + 1]];
  return fx > fz
    ? a + fx * (b - a) + fz * (d - b)
    : a + fz * (c - a) + fx * (d - c);
}

/**
 * The two long blocks of the mall lie at an angle to the map: `d` metres
 * towards the street in front of them, `s` metres along it.
 */
export const spot = (d: number, s: number): Point => [
  0.8 * d + 0.6 * s,
  -0.6 * d + 0.8 * s,
];

/** A flat piece of ground, cut small enough to follow the terrain. */
export function area(
  m: Model,
  ring: Point[],
  lift: number | ((x: number, z: number) => number),
  finish: Finish,
  size = 20,
) {
  const spots = ring.map(([x, z]): Point => [x, z]);
  const middles = new Map<string, number>();
  const long = (a: number, b: number) =>
    Math.hypot(spots[a][0] - spots[b][0], spots[a][1] - spots[b][1]);
  const middle = (a: number, b: number) => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`;
    let k = middles.get(key);
    if (k === undefined) {
      const [p, q] = [spots[a], spots[b]];
      k = spots.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]) - 1;
      middles.set(key, k);
    }
    return k;
  };
  const wait = THREE.ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new THREE.Vector2(x, z)),
    [],
  );
  const index: number[] = [];
  while (wait.length) {
    let [a, b, c] = wait.pop() as number[];
    const [ab, bc, ca] = [long(a, b), long(b, c), long(c, a)];
    // Turn the triangle until its longest side comes first.
    if (bc > ab && bc >= ca) [a, b, c] = [b, c, a];
    else if (ca > ab && ca > bc) [a, b, c] = [c, a, b];
    if (Math.max(ab, bc, ca) > size) {
      const k = middle(a, b);
      wait.push([a, k, c], [k, b, c]);
      continue;
    }
    const [p, q, r] = [spots[a], spots[b], spots[c]];
    const up =
      (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0;
    index.push(...(up ? [a, b, c] : [a, c, b]));
  }
  const at = typeof lift === "number" ? () => lift : lift;
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      spots.flatMap(([x, z]) => [x, ground(x, z) + at(x, z), z]),
      3,
    ),
  );
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      spots.flatMap(() => [0, 1, 0]),
      3,
    ),
  );
  g.setIndex(index);
  return m.add(g, finish);
}

/** Points every few metres along a path. */
export function dense(path: Point[], step = 8): Point[] {
  const out: Point[] = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step) || 1;
    for (let k = 1; k <= n; k++)
      out.push([
        a[0] + ((b[0] - a[0]) * k) / n,
        a[1] + ((b[1] - a[1]) * k) / n,
      ]);
  }
  return out;
}

export const onGround = (path: Point[], lift = 0, step = 8): Vec[] =>
  dense(path, step).map(([x, z]) => [x, ground(x, z) + lift, z]);

/** An upright body along a path: a kerb, a wall or a hedge. */
export const ridge = (
  m: Model,
  path: Point[],
  wide: number,
  [low, high]: [number, number],
  finish: Finish,
) =>
  m.run(
    onGround(path),
    [
      [wide / 2, low],
      [wide / 2, high],
      [-wide / 2, high],
      [-wide / 2, low],
    ],
    finish,
  );

/** A curve through corners, cut off at each by about `r` metres. */
export function rounded(path: Point[], r: number, closed = false): Point[] {
  const out: Point[] = [];
  const n = path.length;
  path.forEach((b, i) => {
    if (!closed && (i === 0 || i === n - 1)) {
      out.push(b);
      return;
    }
    const [a, c] = [path[(i + n - 1) % n], path[(i + 1) % n]];
    const cut = (p: Point): Point => {
      const l = Math.hypot(p[0] - b[0], p[1] - b[1]) || 1;
      const k = Math.min(r / l, 0.48);
      return [b[0] + (p[0] - b[0]) * k, b[1] + (p[1] - b[1]) * k];
    };
    const [p, q] = [cut(a), cut(c)];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      const at = (j: 0 | 1) =>
        p[j] * (1 - t) ** 2 + 2 * b[j] * t * (1 - t) + q[j] * t * t;
      out.push([at(0), at(1)]);
    }
  });
  return out;
}

/** The same numbers between 0 and 1 on every visit. */
export function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** White steel of the canopies, bright in their lamps at night. */
export const STEEL = paved("#e9e5da", 12.7, 12.7, 0.36);
export const IRON = metal("#3c4044");
export const POST = metal("#9a9d9f", 0.05);
export const SLATE = paint("#4b5158", 0.05);
export const PINK = paved("#a98478", 0.4, 0.2, 0.05);
export const PALE = paved("#c6c3bb", 0.8, 0.4, 0.1);
export const GREY = paved("#8b8e8e", 0.6, 0.3, 0.07);
export const CONCRETE = paint("#cfcbc2", 0.2);
