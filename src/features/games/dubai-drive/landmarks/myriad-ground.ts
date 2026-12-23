// Paving, kerbs, railings and furniture of the ground at The Myriad Dubai.
import * as THREE from "three";
import {
  type Finish,
  lamp,
  type Model,
  metal,
  paint,
  paved,
  type Vec,
} from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { A, along, B, sheet } from "./myriad-blocks";
import { DECK } from "./myriad-walls";

export const RED = paved("#8d4c52", 0.4, 0.2, 0.1);

export const SLABS = paved("#8f9397", 0.9, 0.6, 0.12);

export const LANE_SLABS = paved("#8b8c8a", 0.6, 0.3, 0.08);

export const ASPHALT = paint("#343436");

export const LINE = paint("#d8d8d2");

export const YELLOW = paint("#c9a02f");

export const RENDER = paint("#cfccc3", 0.3);

export const STONE = paint("#8f9296", 0.16);

export const SOIL = paint("#6b4a33");

export const LAWN: Finish = {
  color: [58, 104, 44, 7],
  tint: [58, 104, 44, 0],
  grid: [0, 0, 0, 0],
};

export const HERBS: Finish = {
  color: [84, 104, 52, 7],
  tint: [84, 104, 52, 0],
  grid: [0, 0, 0, 0],
};

export const GLOW = lamp("#ffe0ac", 0.9);

export const BLACK = metal("#23252a");

/** A line moved to its right by d metres, seen along its way. */
export function beside(path: Point[], d: number): Point[] {
  const n = (a: Point, b: Point): Point => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
  };
  return path.map((p, i) => {
    const before = i ? n(path[i - 1], p) : n(p, path[1]);
    const after = i < path.length - 1 ? n(p, path[i + 1]) : before;
    const k =
      d / Math.max(1 + before[0] * after[0] + before[1] * after[1], 0.6);
    return [
      p[0] + (before[0] + after[0]) * k,
      p[1] + (before[1] + after[1]) * k,
    ];
  });
}

export const high = (path: Point[], y: number) =>
  path.map(([x, z]): Vec => [x, y, z]);

/** Turn that lays x along a front. */
export const turnOf = (ring: Point[], i = 0) => {
  const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
  return Math.atan2(a[1] - b[1], b[0] - a[0]);
};

export const flat = (w: number): Point[] => [
  [w / 2, 0],
  [-w / 2, 0],
];

/** Low wall or kerb along a line, w wide and h high. */
export const wall = (
  m: Model,
  path: Point[],
  y: number,
  w: number,
  h: number,
  finish: Finish,
) =>
  m.run(
    high(path, y),
    [
      [w / 2, 0],
      [w / 2, h],
      [-w / 2, h],
      [-w / 2, 0],
    ],
    finish,
  );

/** Points every `step` metres along a line. */
export function steps(path: Point[], step: number): Point[] {
  const out: Point[] = [];
  let left = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; left < l; left += step)
      out.push([
        a[0] + ((b[0] - a[0]) * left) / l,
        a[1] + ((b[1] - a[1]) * left) / l,
      ]);
    left -= l;
  }
  return out;
}

/** Kerb painted black and white by the metre; the road lies on its left. */
export function checked(m: Model, path: Point[]) {
  const line = steps(path, 1);
  const paints = [new Faces(), new Faces()];
  const outer = beside(line, 0.24);
  for (let i = 1; i < line.length; i++) {
    const [a, b, c, d] = [line[i - 1], line[i], outer[i], outer[i - 1]];
    const f = paints[i % 2];
    f.quad(
      [b[0], 0, b[1]],
      [a[0], 0, a[1]],
      [a[0], 0.2, a[1]],
      [b[0], 0.2, b[1]],
    );
    f.quad(
      [a[0], 0.2, a[1]],
      [d[0], 0.2, d[1]],
      [c[0], 0.2, c[1]],
      [b[0], 0.2, b[1]],
    );
  }
  paints[0].into(m, paint("#e4e3de"));
  paints[1].into(m, paint("#232426"));
}

/** Black railing of upright bars along a line that may rise. */
export function railing(m: Model, path: Vec[], tall = 1.1) {
  const bars = new Faces();
  const rails = new Faces();
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [u, v] = [(b[0] - a[0]) / l, (b[2] - a[2]) / l];
    const n = Math.max(Math.round(l / 0.21), 1);
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const [x, y, z] = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * t);
      const w = k % 12 ? 0.022 : 0.045;
      bars.quad(
        [x - u * w, y, z - v * w],
        [x + u * w, y, z + v * w],
        [x + u * w, y + tall, z + v * w],
        [x - u * w, y + tall, z - v * w],
      );
    }
    for (const [h, w] of [
      [0.1, 0.05],
      [tall, 0.07],
    ])
      rails.quad(
        [a[0], a[1] + h, a[2]],
        [b[0], b[1] + h, b[2]],
        [b[0], b[1] + h + w, b[2]],
        [a[0], a[1] + h + w, a[2]],
      );
  }
  rails.into(m, BLACK);
  m.fine = true;
  bars.into(m, BLACK);
  m.fine = false;
}

/** Slender black post with its light in the uppermost metre. */
export function post(m: Model, [x, z]: Point, y = DECK, tall = 4.2) {
  m.box([x, y, z], [0.16, tall - 1, 0.16], BLACK);
  m.box([x, y + tall - 1, z], [0.1, 0.9, 0.1], lamp("#fff1d2", 1));
  m.box([x, y + tall - 0.1, z], [0.18, 0.08, 0.18], BLACK);
}

/** Black bench of slats with a back, looking to +z. */
export function bench(m: Model, [x, z]: Point, turn: number, y = DECK) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0.42, 0], [1.6, 0.06, 0.48], BLACK);
    m.box([0, 0.55, -0.26], [1.6, 0.36, 0.05], BLACK);
    for (const s of [-0.72, 0.72]) m.box([s, 0, 0], [0.06, 0.42, 0.45], BLACK);
  });
}

/** White cube with pebbles round the foot of a tree. */
export function cube(m: Model, [x, z]: Point, turn: number, y = DECK, w = 1.8) {
  m.box([x, y, z], [w, 1, w], RENDER, turn);
  m.box([x, y + 0.99, z], [w - 0.35, 0.03, w - 0.35], paint("#c9c8c2"), turn);
}

/**
 * Young tree with a thin stem and an airy crown, `y` metres over the street;
 * the plants of the map are all broader than these.
 */
export function sapling(m: Model, [x, z]: Point, y: number, seed: number) {
  const r = (k: number) => {
    const v = Math.sin(seed * 12.9 + k * 78.2) * 43758.5;
    return v - Math.floor(v);
  };
  const lean = (r(1) - 0.5) * 0.5;
  m.fine = true;
  m.bar(
    [
      [x, y, z],
      [x + lean, y + 1.7, z + (r(2) - 0.5) * 0.4],
      [x + lean * 1.6, y + 2.7, z],
    ],
    0.05,
    BARK,
    4,
    0.025,
  );
  for (let k = 0; k < 6; k++) {
    const a = k * 2.4 + r(3) * 6;
    const d = k ? 0.45 + 0.5 * r(k + 4) : 0;
    const size = 0.42 + 0.22 * r(k + 14);
    m.add(
      new THREE.IcosahedronGeometry(size)
        .scale(1.25, 0.5, 1.25)
        .rotateX((r(k + 24) - 0.5) * 0.9)
        .translate(
          x + lean * 1.5 + Math.cos(a) * d,
          y + 1.9 + 1.2 * r(k + 34) + (k ? 0 : 0.7),
          z + Math.sin(a) * d,
        ),
      LEAVES,
    );
  }
  m.fine = false;
}
const BARK = paint("#8b7d68");
const LEAVES: Finish = {
  color: [100, 124, 50, 7],
  tint: [100, 124, 50, 0],
  grid: [0, 0, 0, 0],
};

/** Raised bed inside a low white wall. */
export function bed(
  m: Model,
  ring: Point[],
  y: number,
  h: number,
  inside = SOIL,
) {
  const closed = [...ring, ring[0]];
  wall(m, closed, y, 0.24, h, RENDER);
  sheet(m, ring, y + h - 0.08, inside);
}

export const near = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Like `along`, but goes on past the start of a front. */
export function past(ring: Point[], i: number, s: number, t: number): Point {
  const [p, q] = [along(ring, i, 0, t), along(ring, i, 1, t)];
  return [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
}

/** Places before A and B: metres along the front from its left end, and out. */
export const front = (s: number, t: number) => past(A, 0, s, t);

export const second = (s: number, t: number) => along(B, 0, s, t);

export const center = ([x, z]: Point, y: number): Vec => [x, y, z];

export const lift = ([x, z]: Point): Vec => [x, DECK, z];
