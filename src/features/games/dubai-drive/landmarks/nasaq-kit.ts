// What the models round Nasaq Street and Al Seba Street in Dubai Marina share:
// places in the plan of the Marina, the level of the street, walls with real
// openings, railings and garden walls. Measured on photographs from the street,
// December 2026.
import * as THREE from "three";
import { type Finish, facade, metal, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import { adopt, type Point } from "./kit";
import { block, near, pane, rod, Street } from "./street-kit";
import { faces, raw } from "./street-shapes";

/** Origin of the plan: metres east and south of it, as in marina-east-plans.ts. */
const PLAN: Point = [-13600, 13200];

/**
 * Bare ground of the map in decimetres above the sea, every 50 m from the place
 * (-800, 800) of the plan to the east and, row by row, to the south.
 */
const LIE = [
  [0, 0, 8, 16, 16, 16, 16],
  [0, 4, 16, 16, 16, 16, 16],
  [0, 8, 16, 16, 16, 16, 16],
  [0, 14, 18, 17, 17, 17, 17],
  [20, 19, 19, 19, 19, 19, 19],
  [21, 20, 20, 20, 20, 20, 20],
  [22, 21, 21, 21, 21, 20, 20],
];
/** Its height at a place, on the same triangles as the ground, see grid.ts. */
export function lie([x, z]: Point) {
  const [u, v] = [(x + 800) / 50, (z - 800) / 50];
  const i = Math.min(Math.max(Math.floor(u), 0), 5);
  const j = Math.min(Math.max(Math.floor(v), 0), 5);
  const [p, q] = [u - i, v - j];
  const [a, b, c, d] = [
    LIE[j][i],
    LIE[j][i + 1],
    LIE[j + 1][i],
    LIE[j + 1][i + 1],
  ];
  return (
    (p > q ? a + p * (b - a) + q * (d - b) : a + q * (c - a) + p * (d - c)) / 10
  );
}
/** Top of the pavements above the sea, a finger over those of the map. */
export const walk = (p: Point) => lie(p) + 0.25;

export interface Part {
  name: string;
  at: Point;
  build: () => THREE.Group;
}

/**
 * A model of this street with its middle at a place of the plan. Heights count
 * from the sea, `to` turns places of the plan into x and z of the model.
 */
export function part(
  name: string,
  at: Point,
  build: (m: Street, to: (p: Point) => Point) => unknown,
  [reach, span] = [120, 230],
): { group: THREE.Group; at: Point } {
  const group = new THREE.Group();
  group.name = name;
  group.userData.placed = true;
  group.userData.raise = () => {
    // Heights count from the sea, not from the ground of the map.
    group.position.y = 0;
    const m = new Street(reach, span);
    // What it gives back beside the parts, such as the ground, goes in as well.
    const more = build(m, ([x, z]) => [x - at[0], z - at[1]]);
    adopt(group, m.build());
    if (more instanceof THREE.Object3D) group.add(more);
  };
  return { group, at: [PLAN[0] + at[0], PLAN[1] + at[1]] };
}

/** Whole numbers `from` to `to`, both included. */
export const count = (from: number, to: number) =>
  Array.from({ length: Math.max(to - from + 1, 0) }, (_, i) => from + i);

export const long = (a: Point, b: Point) =>
  Math.hypot(b[0] - a[0], b[1] - a[1]);
/** A place `t` metres from a towards b and `out` metres to the right of it. */
export function off(a: Point, b: Point, t: number, out = 0): Point {
  const l = long(a, b);
  const [u, w] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return [a[0] + u * t - w * out, a[1] + w * t + u * out];
}
/** The turn that lays x along a line, so that z looks out to its right. */
export const along = (a: Point, b: Point) =>
  Math.atan2(a[1] - b[1], b[0] - a[0]);

/**
 * Works on a wall whose left end, as seen from outside, is a: x runs along it
 * from a, y up from `y`, z away from it.
 */
export const on = (
  m: Street,
  a: Point,
  b: Point,
  y: number,
  build: (wide: number) => void,
) => m.at(a[0], y, a[1], along(a, b), () => build(long(a, b)));

/** An opening: left, right, foot and head. */
export type Hole = [x0: number, x1: number, y0: number, y1: number];

/** A wall at z with rectangular openings, which it leaves free. */
export function pierced(
  f: Faces,
  [x0, x1, y0, y1]: Hole,
  holes: Hole[],
  z = 0,
) {
  const cuts = [x0, x1, ...holes.flat()]
    .filter((x) => x >= x0 && x <= x1)
    .sort((a, b) => a - b)
    .filter((x, i, all) => !i || x - all[i - 1] > 1e-4);
  const quad = (a: number, b: number, p: number, q: number) => {
    if (q - p > 1e-4) f.quad([a, p, z], [b, p, z], [b, q, z], [a, q, z]);
  };
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    const mid = (a + b) / 2;
    const mine = holes
      .filter(([p, q]) => p < mid && q > mid)
      .sort((p, q) => p[2] - q[2]);
    let y = y0;
    for (const [, , p, q] of mine) {
      quad(a, b, y, Math.min(p, y1));
      y = Math.max(y, q);
    }
    quad(a, b, y, y1);
  }
  return f;
}

/** Cheeks, floor and ceiling of an opening from z0 (front) back to z1. */
export function lining(f: Faces, [a, b, p, q]: Hole, z0: number, z1: number) {
  f.quad([a, p, z0], [a, q, z0], [a, q, z1], [a, p, z1]);
  f.quad([b, p, z1], [b, q, z1], [b, q, z0], [b, p, z0]);
  f.quad([a, p, z0], [a, p, z1], [b, p, z1], [b, p, z0]);
  return f.quad([a, q, z1], [a, q, z0], [b, q, z0], [b, q, z1]);
}

/** Panes of one opening, `nx` by `ny` of them; its place decides which are lit. */
export function glazed(
  m: Street,
  [a, b, p, q]: Hole,
  z: number,
  [nx, ny]: Point,
  look: { frame?: string; glass?: string; bar?: number; depth?: number } = {},
) {
  const {
    frame = "#d9d9d4",
    glass = "#3b4f55",
    bar = 0.05,
    depth = 0.05,
  } = look;
  const [w, h] = [(b - a) / nx, (q - p) / ny];
  // The finish knows sizes in steps of 5 cm: its own measure fits any opening.
  const [u, v] = [
    Math.max(Math.round(w * 20), 1) / 20,
    Math.max(Math.round(h * 20), 1) / 20,
  ];
  const luck = Math.abs(Math.sin(a * 12.9 + p * 78.2 + z * 37.7) * 4375.85) % 1;
  const [i, j] = [Math.floor(luck * 14), Math.floor((luck * 224) % 16)];
  raw(m, {
    position: [a, p, z, b, p, z, b, q, z, a, q, z],
    normal: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    at: [
      i * nx * u,
      j * ny * v,
      (i + 1) * nx * u,
      j * ny * v,
      (i + 1) * nx * u,
      (j + 1) * ny * v,
      i * nx * u,
      (j + 1) * ny * v,
    ],
    index: [0, 1, 2, 0, 2, 3],
    finish: facade(frame, glass, {
      pane: u,
      storey: v,
      band: Math.min(bar / h, 0.4),
      pier: Math.min(bar / w, 0.4),
      depth,
    }),
  });
}

/** Tones of the clear panes in railings and before balconies. */
export const CLEAR = { hex: "#b7d2cc", body: 0.18 };
export const GREEN = { hex: "#7fb0a6", body: 0.34 };
export const SMOKE = { hex: "#33454f", body: 0.62 };
const STEEL = metal("#b4b8ba", 0.05);

/**
 * Railing of glass along a path, listed left to right as seen from outside:
 * panes between y and y + high under a rail, posts where they are wanted.
 */
export function glassRail(
  m: Street,
  path: Point[],
  y: number,
  {
    high = 1,
    gap = 0.05,
    tone = CLEAR,
    rail = STEEL as Finish | null,
    posts = 0,
    thick = 0.045,
  } = {},
) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    pane(
      m,
      [
        [a[0], y + gap, a[1]],
        [b[0], y + gap, b[1]],
        [b[0], y + high, b[1]],
        [a[0], y + high, a[1]],
      ],
      tone,
    );
    if (!rail) continue;
    const turn = along(a, b);
    const l = long(a, b);
    m.box(
      [(a[0] + b[0]) / 2, y + high, (a[1] + b[1]) / 2],
      [l + thick, thick, thick],
      rail,
      turn,
    );
    if (!posts) continue;
    const n = Math.max(Math.round(l / posts), 1);
    near(m, () => {
      for (const k of count(0, n)) {
        const [x, z] = off(a, b, (l * k) / n, -0.03);
        m.box([x, y, z], [0.035, high, 0.035], rail, turn);
      }
    });
  }
}

/** Railing of upright bars; seen from close by only, its rails from further. */
export function barRail(
  m: Street,
  path: Point[],
  y: number,
  look: Finish,
  { high = 1, step = 0.12, low = 0.08, bar = 0.022 } = {},
) {
  const f = new Faces();
  for (const h of [low, high - 0.04]) f.band(path, y + h, y + h + 0.045);
  f.into(m, look);
  near(m, () => {
    const g = new Faces();
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const l = long(a, b);
      const n = Math.max(Math.round(l / step), 1);
      for (const k of count(0, n)) {
        const [p, q] = [
          off(a, b, (l * k) / n - bar / 2),
          off(a, b, (l * k) / n + bar / 2),
        ];
        g.band([p, q], y + low, y + high);
      }
    }
    g.into(m, look);
  });
}

/** A box from corner to corner, for slabs, piers and frames. */
export function chest(
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  [z0, z1]: Point,
  look: Finish,
) {
  return m.box(
    [(x0 + x1) / 2, y0, (z0 + z1) / 2],
    [x1 - x0, y1 - y0, z1 - z0],
    look,
  );
}

/** Lamp ball on a short neck, as they stand on garden walls. */
export function globe(
  m: Street,
  at: Vec,
  r: number,
  glow: Finish,
  foot: Finish,
) {
  const [x, y, z] = at;
  m.bar(
    [
      [x, y, z],
      [x, y + r * 0.7, z],
    ],
    r * 0.34,
    foot,
    6,
  );
  const g = new THREE.SphereGeometry(r, 10, 7);
  g.deleteAttribute("uv");
  m.add(g.translate(x, y + r * 1.5, z), glow);
}

/** A garden wall along a line, its coping, and piers at places along it. */
export function yardWall(
  m: Street,
  path: Point[],
  y: (p: Point) => number,
  {
    high = 1,
    thick = 0.2,
    look = paint("#dcd3ba", 0.12),
    cap = null as Finish | null,
    over = 0.04,
    lid = 0.06,
  } = {},
) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = long(a, b);
    const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const foot = Math.min(y(a), y(b));
    m.box(
      [mid[0], foot - 0.4, mid[1]],
      [l + thick, high + 0.4, thick],
      look,
      along(a, b),
    );
    if (cap)
      m.box(
        [mid[0], foot + high, mid[1]],
        [l + thick + over * 2, lid, thick + over * 2],
        cap,
        along(a, b),
      );
  }
}

export { block, Faces, faces, near, pane, rod, Street };
