// The edge that all raised decks of Jumeirah Lakes Towers share: a low plastered
// wall under a sloping coping of terrazzo, on it a leaning railing of grey tubes
// between flat steel posts, outside a smooth beam with one brown line. The same
// tubes run along the stairs and the lakes. Measured in photographs of
// Cluster M of December 2026; metres above the paving.
import * as THREE from "three";
import { type Finish, lamp, type Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { raw } from "./street-shapes";

export const STEEL = paint("#6c6a6b", 0.05);
const COPING = paint("#8f8c86");
const EDGE = paint("#76726b");
const MORTAR = paint("#aaa7a0");
const PLASTER = paint("#d3cfc5", 0.08);
const SCUFF = paint("#aba69c");
const BROWN = paint("#8a7469");
const FRAME = metal("#3b3a39");
const GLASS = lamp("#d9d3c2", 0.9);

/** Height of the parapet, and of the beam below it that shows outside. */
export const WALL = 0.48;
export const BEAM = -0.78;
const THICK = 0.3;

/** Tubes by radius, place inwards from the line and height; and flat posts. */
export interface Rails {
  tubes: readonly (readonly [r: number, inward: number, high: number])[];
  /** Inward place, height and width from the foot up. */
  post: readonly (readonly [number, number, number])[];
  /** Metres from post to post. */
  gap: number;
}
/** On the parapet: a thick tube over three thin ones, all leaning inwards. */
export const ON_WALL: Rails = {
  tubes: [
    [0.027, 0.4, 1.07],
    [0.0145, 0.31, 0.92],
    [0.0145, 0.25, 0.775],
    [0.0145, 0.19, 0.63],
  ],
  post: [
    [0.13, 0.46, 0.15],
    [0.385, 1.06, 0.075],
  ],
  gap: 1.22,
};
/** From the ground, by the water and along stairs: six thin ones, bowed posts. */
export const FROM_GROUND: Rails = {
  tubes: [
    [0.027, 0.2, 1.06],
    ...[0.14, 0.29, 0.44, 0.59, 0.74, 0.89].map(
      (h): [number, number, number] => [0.0135, bow(h), h],
    ),
  ],
  post: [
    [0.12, -0.04, 0.11],
    [0.05, 0.34, 0.1],
    [0.07, 0.72, 0.085],
    [0.19, 1.05, 0.06],
  ],
  gap: 1.5,
};
/** How far the bowed posts stand in at a height. */
function bow(h: number) {
  return 0.05 + 0.13 * ((h - 0.42) / 0.62) ** 2;
}

/** The way to the right of a path at each of its points, longer at bends. */
function rights(path: Vec[]): Point[] {
  const across = (a: Vec, b: Vec): Point => {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    return [(a[2] - b[2]) / l, (b[0] - a[0]) / l];
  };
  return path.map((p, i) => {
    const before = i ? across(path[i - 1], p) : across(p, path[1]);
    const after = i < path.length - 1 ? across(p, path[i + 1]) : before;
    const k =
      1 / Math.max(1 + before[0] * after[0] + before[1] * after[1], 0.5);
    return [(before[0] + after[0]) * k, (before[1] + after[1]) * k];
  });
}

/**
 * A profile drawn along a path, listed as for `Model.run`. Straight pieces stay
 * flat to the light up to their mitred corners; only slight bends are smooth.
 */
export function strip(m: Model, path: Vec[], profile: Point[], finish: Finish) {
  const side = rights(path);
  const own = path.slice(1).map((q, i): Point => {
    const p = path[i];
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1;
    return [(p[2] - q[2]) / l, (q[0] - p[0]) / l];
  });
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  let along = 0;
  own.forEach((n, i) => {
    const long = Math.hypot(
      path[i + 1][0] - path[i][0],
      path[i + 1][2] - path[i][2],
    );
    const ends = [0, 1].map((e): Point => {
      const next = own[i + e * 2 - 1];
      if (!next || n[0] * next[0] + n[1] * next[1] < 0.88) return n;
      const l = Math.hypot(n[0] + next[0], n[1] + next[1]);
      return [(n[0] + next[0]) / l, (n[1] + next[1]) / l];
    });
    for (let k = 1; k < profile.length; k++) {
      const [p, q] = [profile[k - 1], profile[k]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const [out, up] = [(q[1] - p[1]) / l, (p[0] - q[0]) / l];
      const first = position.length / 3;
      for (const e of [0, 1])
        for (const [d, h] of [p, q]) {
          const [x, y, z] = path[i + e];
          const [u, v] = side[i + e];
          position.push(x + u * d, y + h, z + v * d);
          normal.push(ends[e][0] * out, up, ends[e][1] * out);
          at.push(
            ...(Math.abs(up) > 0.7
              ? [d, along + e * long]
              : [along + e * long, h]),
          );
        }
      index.push(first, first + 2, first + 3, first, first + 3, first + 1);
    }
    along += long;
  });
  raw(m, { position, normal, at, index, finish });
}

/** Corners of a line of the plan turned into short arcs. */
export function rounded(line: Point[], r: number): Point[] {
  const out: Point[] = [line[0]];
  for (let i = 1; i < line.length - 1; i++) {
    const [a, b, c] = [line[i - 1], line[i], line[i + 1]];
    const [la, lc] = [
      Math.hypot(a[0] - b[0], a[1] - b[1]),
      Math.hypot(c[0] - b[0], c[1] - b[1]),
    ];
    const cut = Math.min(r, la * 0.45, lc * 0.45);
    const p: Point = [
      b[0] + ((a[0] - b[0]) * cut) / la,
      b[1] + ((a[1] - b[1]) * cut) / la,
    ];
    const q: Point = [
      b[0] + ((c[0] - b[0]) * cut) / lc,
      b[1] + ((c[1] - b[1]) * cut) / lc,
    ];
    const straight =
      ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) /
      (la * lc);
    const n = straight > 0.97 ? 1 : 5;
    for (let k = 0; k <= n; k++) {
      const [t, s] = [k / n, 1 - k / n];
      out.push([
        p[0] * s * s + 2 * b[0] * s * t + q[0] * t * t,
        p[1] * s * s + 2 * b[1] * s * t + q[1] * t * t,
      ]);
    }
  }
  out.push(line[line.length - 1]);
  return out;
}

/** A round tube beside a path, `inward` metres to its right and `high` over it. */
export function tube(
  m: Model,
  path: Vec[],
  r: number,
  inward: number,
  high: number,
  finish: Finish = STEEL,
  sides = r > 0.02 ? 7 : 4,
) {
  const side = rights(path);
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  let along = 0;
  path.forEach(([x, y, z], i) => {
    if (i) along += Math.hypot(x - path[i - 1][0], z - path[i - 1][2]);
    const [u, v] = side[i];
    const l = Math.hypot(u, v) || 1;
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      position.push(
        x + u * inward + (u / l) * c * r,
        y + high + s * r,
        z + v * inward + (v / l) * c * r,
      );
      normal.push((u / l) * c, s, (v / l) * c);
      at.push(along, a * r);
      if (!i || !k) continue;
      const q = i * (sides + 1) + k;
      const p = q - sides - 1;
      index.push(p - 1, p, q, p - 1, q, q - 1);
    }
  });
  raw(m, { position, normal, at, index, finish });
}

/** One flat post that stands across the path at a point of it. */
function post(
  m: Model,
  [x, y, z]: Vec,
  [u, v]: Point,
  shape: Rails["post"],
  finish: Finish,
) {
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const thin = 0.008;
  const face = (corners: [number, number, number][], n: Vec) => {
    const first = position.length / 3;
    for (const [d, h, e] of corners) {
      position.push(x + u * d - v * e, y + h, z + v * d + u * e);
      normal.push(u * n[0] - v * n[2], n[1], v * n[0] + u * n[2]);
    }
    index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  };
  for (let i = 1; i < shape.length; i++) {
    const [[d0, h0, w0], [d1, h1, w1]] = [shape[i - 1], shape[i]];
    const [a, b, c, d] = [d0 - w0 / 2, d0 + w0 / 2, d1 + w1 / 2, d1 - w1 / 2];
    face(
      [
        [a, h0, thin],
        [b, h0, thin],
        [c, h1, thin],
        [d, h1, thin],
      ],
      [0, 0, 1],
    );
    face(
      [
        [b, h0, -thin],
        [a, h0, -thin],
        [d, h1, -thin],
        [c, h1, -thin],
      ],
      [0, 0, -1],
    );
    face(
      [
        [b, h0, thin],
        [b, h0, -thin],
        [c, h1, -thin],
        [c, h1, thin],
      ],
      [1, 0, 0],
    );
    face(
      [
        [a, h0, -thin],
        [a, h0, thin],
        [d, h1, thin],
        [d, h1, -thin],
      ],
      [-1, 0, 0],
    );
  }
  raw(m, {
    position,
    normal,
    at: new Array((position.length / 3) * 2).fill(0),
    index,
    finish,
  });
}

/** Places every `gap` metres along a path, with the way to the right there. */
function paced(path: Vec[], gap: number, ends = 0.3): [Vec, Point][] {
  const lengths = path.map((p, i) =>
    i
      ? Math.hypot(
          p[0] - path[i - 1][0],
          p[1] - path[i - 1][1],
          p[2] - path[i - 1][2],
        )
      : 0,
  );
  const total = lengths.reduce((a, b) => a + b, 0) - ends * 2;
  if (total < 0.1) return [];
  const n = Math.max(Math.round(total / gap), 1);
  const out: [Vec, Point][] = [];
  let [i, gone] = [1, 0];
  for (let k = 0; k <= n; k++) {
    const s = ends + (total * k) / n;
    while (i < path.length - 1 && gone + lengths[i] < s) gone += lengths[i++];
    const [a, b] = [path[i - 1], path[i]];
    const t = (s - gone) / (lengths[i] || 1);
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    out.push([
      [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
      ],
      [(a[2] - b[2]) / l, (b[0] - a[0]) / l],
    ]);
  }
  return out;
}

/** Tubes and posts along a path; people stand on its right. */
export function railing(
  m: Model,
  path: Vec[],
  rails: Rails = FROM_GROUND,
  finish: Finish = STEEL,
) {
  for (const [r, inward, high] of rails.tubes)
    tube(m, path, r, inward, high, finish);
  for (const [p, side] of paced(path, rails.gap))
    post(m, p, side, rails.post, finish);
}

/** Lifts a line of the plan to one height. */
export const level = (line: Point[], y: number): Vec[] =>
  line.map(([x, z]) => [x, y, z]);

/** Closes both ends of a wall with its coping. */
function caps(m: Model, path: Vec[], low: number) {
  const side = rights(path);
  for (const [i, j] of [
    [0, 1],
    [path.length - 1, path.length - 2],
  ]) {
    const [p, q] = [path[i], path[j]];
    const l = Math.hypot(p[0] - q[0], p[2] - q[2]) || 1;
    const normal: Vec = [(p[0] - q[0]) / l, 0, (p[2] - q[2]) / l];
    for (const [ring, finish] of [
      [
        [
          [0, low],
          [THICK, low],
          [THICK, WALL - 0.12],
          [0, WALL - 0.12],
        ],
        PLASTER,
      ],
      [
        [
          [-0.06, WALL - 0.12],
          [0.36, WALL - 0.12],
          [0.36, WALL - 0.045],
          [0.13, WALL],
          [-0.06, WALL],
        ],
        COPING,
      ],
    ] as [Point[], Finish][]) {
      const index: number[] = [];
      for (let k = 2; k < ring.length; k++)
        index.push(...(i ? [0, k, k - 1] : [0, k - 1, k]));
      raw(m, {
        position: ring.flatMap(([d, h]) => [
          p[0] + side[i][0] * d,
          p[1] + h,
          p[2] + side[i][1] * d,
        ]),
        normal: ring.flatMap(() => normal),
        at: ring.flat(),
        index,
        finish,
      });
    }
  }
}

/** Lets a line turn off to its left before an end that lies near one of `at`. */
function curled(line: Point[], at: Point[]): Point[] {
  const R = 0.3;
  const one = (list: Point[], s: number): Point[] => {
    const [p, q] = [list[list.length - 1], list[list.length - 2]];
    const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (l < R * 2) return list;
    if (!at.some(([x, z]) => Math.hypot(p[0] - x, p[1] - z) < 0.6)) return list;
    const [tx, tz] = [(p[0] - q[0]) / l, (p[1] - q[1]) / l];
    const arc = [0, 0.35, 0.7, 1.05, 1.4, 1.65].map((a): Point => {
      const [on, off] = [R * Math.sin(a) - R, s * R * (1 - Math.cos(a))];
      return [p[0] + tx * on + tz * off, p[1] + tz * on - tx * off];
    });
    return [...list.slice(0, -1), ...arc];
  };
  return one(one(line, 1).reverse(), -1).reverse();
}

/**
 * The edge of a deck along a line of the plan; its paving lies on the right.
 * `low` is how far the wall goes down outside, `floor` the height of the paving,
 * `turns` where the rails bend round an end of the wall towards some stairs.
 */
export function rim(
  m: Model,
  line: Point[],
  {
    floor = 0.12,
    low = BEAM,
    outside = PLASTER,
    rails = true,
    near = m,
    turns = [],
  }: {
    turns?: Point[];
    floor?: number;
    low?: number;
    outside?: Finish;
    rails?: boolean;
    /** Takes railing, joints and lamps, if they shall vanish earlier. */
    near?: Model;
  } = {},
) {
  if (line.length < 2) return;
  const path = level(line, floor);
  // Wall and beam in one; the inner side ends at the paving.
  strip(
    m,
    path,
    [
      [0, low - floor],
      [THICK, low - floor],
      [THICK, WALL - 0.12],
    ],
    PLASTER,
  );
  strip(
    m,
    path,
    [
      [0, WALL - 0.1],
      [0, low - floor],
    ],
    outside,
  );
  strip(
    m,
    path,
    [
      [THICK, WALL - 0.14],
      [0.36, WALL - 0.14],
      [0.36, WALL - 0.045],
    ],
    EDGE,
  );
  strip(
    m,
    path,
    [
      [0.36, WALL - 0.045],
      [0.13, WALL],
      [-0.06, WALL],
    ],
    COPING,
  );
  strip(
    m,
    path,
    [
      [-0.06, WALL],
      [-0.06, WALL - 0.12],
      [0, WALL - 0.12],
    ],
    EDGE,
  );
  strip(
    m,
    path,
    [
      [-0.014, WALL - 0.19],
      [-0.014, WALL - 0.33],
    ],
    BROWN,
  );
  caps(m, path, low - floor);
  const was = near.fine;
  near.fine = true;
  if (rails)
    railing(near, level(curled(rounded(line, 0.85), turns), floor), ON_WALL);
  for (let i = 1; i < line.length; i++)
    trimmings(near, line[i - 1], line[i], floor);
  near.fine = was;
}

/**
 * The same wall with its railing for lanes, ramps and gates: `line` has the way
 * on its right hand, `y` is its height, `low` how deep the wall goes outside.
 */
export const parapet = (m: Model, line: Point[], y = 0, low = -0.2) =>
  rim(m, line, { floor: y, low: y + low });

/** Mortar joints of the coping, lamps in the wall and where its plaster is worn. */
function trimmings(m: Model, a: Point, b: Point, floor: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (l < 1) return;
  const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const turn = Math.atan2(-tz, tx);
  // Metres along the line, and inwards from it.
  const at = (s: number, d: number, y: number): Vec => [
    a[0] + tx * s - tz * d,
    floor + y,
    a[1] + tz * s + tx * d,
  ];
  const n = Math.max(Math.round(l / 1.22), 1);
  for (let i = 1; i < n; i++) {
    const s = (l * i) / n;
    strip(
      m,
      [at(s - 0.011, 0, 0), at(s + 0.011, 0, 0)],
      [
        [0.363, WALL - 0.138],
        [0.363, WALL - 0.042],
        [0.13, WALL + 0.003],
        [-0.063, WALL + 0.003],
        [-0.063, WALL - 0.118],
      ],
      MORTAR,
    );
  }
  const lamps = Math.floor((l - 1) / 5.6);
  for (let i = 0; i < lamps; i++) {
    const s = 1.6 + i * 5.6 + ((i * 7) % 3) * 0.2;
    m.box(at(s, THICK + 0.004, 0.2), [0.25, 0.115, 0.012], FRAME, turn);
    m.box(at(s, THICK + 0.012, 0.222), [0.2, 0.07, 0.008], GLASS, turn);
  }
  for (let s = 0.9, i = 0; s < l - 0.6; s += 1.7 + ((i * 5) % 4) * 0.55, i++) {
    const [w, h] = [0.1 + ((i * 3) % 4) * 0.05, 0.05 + ((i * 5) % 3) * 0.03];
    const y = 0.03 + ((i * 7) % 5) * 0.045;
    const spot = (u: number, v: number) =>
      at(s + u * w, THICK + 0.0125, y + v * h);
    m.sheet(1, 1, (u, v) => spot(v ? 0.15 + u * 0.6 : u, v), SCUFF, [w, h]);
  }
}

/** A round pale column between two heights. */
export function column(
  m: Model,
  [x, z]: Point,
  low: number,
  high: number,
  r = 0.31,
  finish: Finish = PLASTER,
) {
  m.add(
    new THREE.CylinderGeometry(r, r, high - low, 16, 1, true).translate(
      x,
      (low + high) / 2,
      z,
    ),
    finish,
  );
}
