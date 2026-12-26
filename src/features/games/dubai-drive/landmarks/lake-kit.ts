// What the buildings round Burj Lake share: walls with real openings, arches,
// columns, balustrades and rows of bulbs. Plans are in world metres (x east,
// z south), heights in metres above the zero of the map, so that quays, floors
// and bridges of different models meet.
import * as THREE from "three";
import {
  type Finish,
  facade,
  lamp,
  Model,
  metal,
  paint,
  paved,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { groundAt } from "./lake-ground";
import { nightLines, walkSkin } from "./marina-walk-skin";
import { Street } from "./street-kit";

export { groundAt };

/** A model drawn in world metres; it stands at `at` on the ground there. */
export function placed(at: Point, reach: number, draw: (m: Model) => void) {
  const m = new Model(reach);
  m.at(-at[0], -groundAt(...at), -at[1], 0, () => draw(m));
  return m.build();
}
/**
 * The same with words, shades and plants of the street kit, and with bricks,
 * hedges and light of the promenades. Small parts take shadows but cast none,
 * they bring soft shades of their own; `level` ground casts none at all.
 */
export function placedRich(
  at: Point,
  reach: number,
  draw: (m: Street) => void,
  level = false,
) {
  const m = new Street(reach);
  m.at(-at[0], -groundAt(...at), -at[1], 0, () => draw(m));
  const group = m.build(walkSkin());
  const quiet = (o: THREE.Object3D) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.userData.ghost = true;
    o.receiveShadow = true;
  };
  for (const part of group.children)
    if (level || part instanceof THREE.LOD) part.traverse(quiet);
  return group;
}

/** The upright plane over a line; its front is on the right of the way. */
export interface Plane {
  l: number;
  turn: number;
  /** Along the line, up, and out from it. */
  at: (u: number, y: number, d?: number) => Vec;
  out: Point;
}
export function plane(a: Point, b: Point, shift = 0): Plane {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return {
    l,
    turn: Math.atan2(-tz, tx),
    out: [-tz, tx],
    at: (u, y, d = 0) => [
      a[0] + tx * u - tz * (d + shift),
      y,
      a[1] + tz * u + tx * (d + shift),
    ],
  };
}

/** Block on a plane from u0 to u1, y0 to y1 and d0 to d1 in front of it. */
export function slab(
  m: Model,
  f: Plane,
  [u0, u1, y0, y1, d0, d1]: number[],
  finish: Finish,
) {
  m.box(
    f.at((u0 + u1) / 2, y0, (d0 + d1) / 2),
    [u1 - u0, y1 - y0, d1 - d0],
    finish,
    f.turn,
  );
}

/** Thin upright field on a plane, for lattices and screens. */
export const panel = (
  m: Model,
  f: Plane,
  [u0, u1, y0, y1]: number[],
  d: number,
  finish: Finish,
) =>
  flat(
    m,
    [f.at(u0, y0, d), f.at(u1, y0, d), f.at(u1, y1, d), f.at(u0, y1, d)],
    finish,
  );

export interface Opening {
  /** Middle along the wall, height of its foot, size, and the top of it. */
  u: number;
  y: number;
  w: number;
  h: number;
  top?: "flat" | "pointed" | "round" | "low";
  /** How far the back lies behind the wall, and what it is. */
  deep?: number;
  back?: Finish | null;
}

/** Outline of an opening from its left foot over the top to the right. */
function shape({ u, y, w, h, top = "flat" }: Opening, steps: number): Point[] {
  const r = w / 2;
  if (top === "flat")
    return [
      [u - r, y],
      [u - r, y + h],
      [u + r, y + h],
      [u + r, y],
    ];
  const rise = top === "pointed" ? r * 1.22 : top === "round" ? r : r * 0.42;
  const spring = y + h - rise;
  const right = Array.from({ length: steps + 1 }, (_, k): Point => {
    const t = k / steps;
    if (top !== "pointed") {
      const a = (t * Math.PI) / 2;
      return [Math.cos(a) * r, Math.sin(a) * rise];
    }
    // Two arcs, each struck from beyond the opposite foot.
    const c = (rise ** 2 - r ** 2) / (2 * r);
    const a = Math.acos(c / (r + c)) * t;
    return [Math.cos(a) * (r + c) - c, Math.sin(a) * (r + c)];
  });
  return [
    [u - r, y],
    ...right.map(([a, b]): Point => [u - a, spring + b]),
    ...right
      .slice(0, -1)
      .reverse()
      .map(([a, b]): Point => [u + a, spring + b]),
    [u + r, y],
  ];
}

const flatten = (list: Vec[]) => new Float32Array(list.flat());
function piece(m: Model, points: Vec[], index: number[], finish: Finish) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(flatten(points), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  m.add(g, finish);
}
/** Any flat polygon, counter-clockwise from its front. */
export const flat = (m: Model, points: Vec[], finish: Finish) =>
  piece(
    m,
    points,
    points.slice(2).flatMap((_, i) => [0, i + 1, i + 2]),
    finish,
  );

/**
 * Wall with openings cut out of it, each with its reveal and what lies behind.
 * Reveals belong to the close-up parts, except in walls with `solid`.
 */
export function pierced(
  m: Model,
  f: Plane,
  [u0, u1, y0, y1]: number[],
  holes: Opening[],
  wall: Finish,
  {
    d = 0,
    steps = 3,
    solid = false,
    reveal = wall,
    upTo = 99,
  }: {
    d?: number;
    steps?: number;
    solid?: boolean;
    reveal?: Finish;
    /** Openings above this height get no reveal. */
    upTo?: number;
  } = {},
) {
  const outline: Point[] = [
    [u0, y0],
    [u1, y0],
    [u1, y1],
    [u0, y1],
  ];
  // Openings that reach down to the foot of the wall are notches in it.
  const eps = 0.004;
  const rings = holes.map((h) =>
    shape(h.y <= y0 + eps ? { ...h, y: y0 + eps, h: h.h - eps } : h, steps),
  );
  const v2 = (r: Point[]) => r.map(([x, y]) => new THREE.Vector2(x, y));
  const all = [outline, ...rings].flat();
  const tri = THREE.ShapeUtils.triangulateShape(v2(outline), rings.map(v2));
  const turned = tri.flatMap(([a, b, c]) => {
    const s =
      (all[b][0] - all[a][0]) * (all[c][1] - all[a][1]) -
      (all[b][1] - all[a][1]) * (all[c][0] - all[a][0]);
    return s > 0 ? [a, b, c] : [a, c, b];
  });
  piece(
    m,
    all.map(([u, y]) => f.at(u, y, d)),
    turned,
    wall,
  );
  holes.forEach((h, i) => {
    const ring = rings[i];
    const { deep = 0.35, back } = h;
    const was = m.fine;
    if (!solid) m.fine = true;
    const points: Vec[] = [];
    const index: number[] = [];
    ring.forEach((p, k) => {
      const q = ring[(k + 1) % ring.length];
      if (k === ring.length - 1 && h.y <= y0 + eps) return;
      const n = points.length;
      points.push(
        f.at(p[0], p[1], d),
        f.at(q[0], q[1], d),
        f.at(q[0], q[1], d - deep),
        f.at(p[0], p[1], d - deep),
      );
      index.push(n, n + 1, n + 2, n, n + 2, n + 3);
    });
    if (h.y < upTo) piece(m, points, index, reveal);
    m.fine = was;
    if (back)
      flat(
        m,
        [...ring].reverse().map((p) => f.at(p[0], p[1], d - deep)),
        back,
      );
  });
}

/** Evenly spaced openings between two points of a wall. */
export const row = (
  u0: number,
  u1: number,
  count: number,
  make: Omit<Opening, "u">,
): Opening[] =>
  Array.from({ length: count }, (_, i) => ({
    ...make,
    u: u0 + ((i + 0.5) / count) * (u1 - u0),
  }));

/** Glass in dark frames, lit here and there after dark. */
export const PANES = facade("#4a4038", "#3f6a72", {
  pane: 1.1,
  storey: 1.6,
  band: 0.07,
  pier: 0.1,
  depth: 0.05,
});
/** Rooms behind arches: shops and restaurants, warm all evening. */
export const GLOW = facade("#3d3129", "#3a4a4a", {
  pane: 1.5,
  // Glass of this height is lit all evening, see coat.ts.
  storey: 4.55,
  band: 0.03,
  pier: 0.07,
  depth: 0.06,
});
export const WOOD = paint("#4b322c");
export const TIMBER = paint("#6a4636");
export const BULBS = lamp("#ffd58a", 1);
export const IRON = metal("#17191a");
const LATTICE = weave("#5a3b33", "#1d1512", 0.22, 0.15);
export const SCREEN = LATTICE;

/** Row of warm bulbs from a to b: a thin thread from afar, beads near by. */
export function bulbs(m: Model, points: Vec[], gap = 1) {
  const was = m.fine;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    m.fine = true;
    const n = Math.max(Math.round(l / gap), 1);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const p = a.map((v, j) => v + (b[j] - v) * t) as Vec;
      m.blade([p[0], p[1] - 0.05, p[2]], 0.12, 0.12, 0.4, BULBS);
    }
    m.fine = was;
  }
}

/** Thread of light along an edge, for the view from across the water. */
export function thread(m: Model, a: Vec, b: Vec, thick = 0.07, glow = 0.55) {
  m.bar([a, b], thick, lamp("#dcb673", glow * 1.5), 3);
}

/** Dark railing: posts, two rails and a lattice or bars between them. */
export function railing(
  m: Model,
  path: Vec[],
  finish: Finish,
  { high = 1.05, step = 2.2, bars = 0.22, rail = 0.045 } = {},
) {
  const was = m.fine;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (l < 0.3) continue;
    const at = (t: number, h: number): Vec => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t + h,
      a[2] + (b[2] - a[2]) * t,
    ];
    m.bar([at(0, high), at(1, high)], rail, finish, 4);
    m.fine = true;
    flat(m, [at(0, 0.09), at(1, 0.09), at(1, 0.15), at(0, 0.15)], finish);
    const posts = Math.max(Math.round(l / step), 1);
    const turn = Math.atan2(a[2] - b[2], b[0] - a[0]);
    for (let k = 0; k <= posts; k++)
      m.blade(at(k / posts, 0), 0.13, high + 0.1, turn, finish);
    const n = Math.round(l / bars);
    for (let k = 1; k < n; k++) {
      const [p, q] = [at((k - 0.09) / n, 0.12), at((k + 0.09) / n, 0.12)];
      const up = (v: Vec): Vec => [v[0], v[1] + high - 0.12, v[2]];
      flat(m, [p, q, up(q), up(p)], finish);
    }
    m.fine = was;
  }
}

/** Round column on a square block, with a leafed capital. */
export function column(
  m: Model,
  [x, y, z]: Vec,
  h: number,
  r: number,
  stone: Finish,
  turn = 0,
  block = 0,
) {
  if (block)
    m.box([x, y, z], [r * 3.1, block, r * 3.1], stone, turn).box(
      [x, y + block, z],
      [r * 3.5, 0.12, r * 3.5],
      stone,
      turn,
    );
  m.bar(
    [
      [x, y + block, z],
      [x, y + h - 0.35, z],
    ],
    r,
    stone,
    8,
    r * 0.9,
  );
  m.bar(
    [
      [x, y + h - 0.62, z],
      [x, y + h - 0.12, z],
    ],
    r * 0.95,
    stone,
    8,
    r * 1.5,
  );
  m.box([x, y + h - 0.14, z], [r * 3.3, 0.14, r * 3.3], stone, turn);
}

/** Pergola of dark timbers on thin posts, sloping down outwards. */
export function pergola(
  m: Model,
  f: Plane,
  [u0, u1, floor, y, d0, d1]: number[],
  finish: Finish = TIMBER,
) {
  const drop = 0.5;
  const at = (u: number, d: number, h = 0): Vec =>
    f.at(u, y - (drop * (d - d0)) / (d1 - d0) + h, d);
  // The roof itself is closed boarding between its beams.
  flat(m, [at(u0, d1), at(u1, d1), at(u1, d0), at(u0, d0)], finish);
  slab(m, f, [u0, u1, y - drop - 0.18, y - drop + 0.04, d1 - 0.14, d1], finish);
  const n = Math.max(Math.round((u1 - u0) / 3.2), 1);
  for (let i = 0; i <= n; i++) {
    const u = u0 + 0.1 + ((u1 - u0 - 0.2) * i) / n;
    slab(
      m,
      f,
      [u - 0.09, u + 0.09, floor, y - drop, d1 - 0.35, d1 - 0.17],
      finish,
    );
  }
  const was = m.fine;
  m.fine = true;
  const k = Math.round((u1 - u0) / 0.8);
  for (let i = 0; i <= k; i++) {
    const u = u0 + ((u1 - u0) * i) / k;
    // Seen from above and past the edge only, so a flat lath will do.
    const [a, b] = [u - 0.07, u + 0.07];
    flat(
      m,
      [
        at(a, d1 + 0.35, 0.12),
        at(b, d1 + 0.35, 0.12),
        at(b, d0, 0.12),
        at(a, d0, 0.12),
      ],
      finish,
    );
  }
  m.fine = was;
}

/** Low hipped roof with a wide overhang, as on the towers of Old Town. */
export function hipped(m: Model, ring: Point[], y: number, h: number) {
  const n = ring.length;
  const [cx, cz] = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / n);
  const top = ring.map(
    ([x, z]): Point => [cx + (x - cx) * 0.18, cz + (z - cz) * 0.18],
  );
  const roof = paint("#97826a");
  m.tower(
    [
      { y, p: ring },
      { y: y + 0.18, p: ring },
      { y: y + h, p: top },
    ],
    roof,
    roof,
  );
  piece(
    m,
    ring.map(([x, z]): Vec => [x, y, z]),
    THREE.ShapeUtils.triangulateShape(
      ring.map(([x, z]) => new THREE.Vector2(x, z)),
      [],
    ).flat(),
    TIMBER,
  );
}

/** Floor of stone slabs with an edge that runs down to `foot`. */
export function floor(
  m: Model,
  ring: Point[],
  y: number,
  foot: number,
  top: Finish,
  edge: Finish,
) {
  m.solid(ring, foot, y, edge, top);
}

export const SAND = paint("#d8bb87", 0.62);
export const PALE = paint("#e3dccd", 0.62);
export const TRIM = paint("#e0c797", 0.7);
export const SLABS = paved("#b79a83", 1.1, 0.7, 0.45);
export const YELLOW = paved("#d2ae72", 0.6, 0.6, 0.45);

// ----- lines along the shore -----

const PUSH = "push" as const;
/**
 * Loose quads, four corners each, counter-clockwise from their front, with the
 * places of their corners in the pattern of the finish.
 */
export function quads(
  m: Model,
  corners: Vec[],
  at: Point[],
  finish: Finish,
  /** One way they all face; else each has its own. */
  way?: Vec,
) {
  if (!corners.length) return;
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  for (let i = 0; i < corners.length; i += 4) {
    const [a, b, c, d] = corners.slice(i, i + 4);
    let n = way;
    if (!n) {
      const [u, v] = [c, d].map((p, k) => p.map((q, j) => q - (k ? b : a)[j]));
      const w = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      const l = Math.hypot(...w) || 1;
      n = w.map((q) => q / l) as Vec;
    }
    for (const p of [a, b, c, d]) {
      position.push(...p);
      normal.push(...n);
    }
    index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  m[PUSH]({ position, normal, at: at.flat(), index, finish });
}

/** A wall along a path, seen from its right side; `s` metres along it. */
export function curtain(
  m: Model,
  path: Point[],
  y0: number | ((i: number) => number),
  y1: number | ((i: number) => number),
  finish: Finish,
  /** Height from which the pattern of the finish counts. */
  zero = 0,
) {
  const n = path.length;
  const way = path.map((_, i): Point => {
    const [a, b] = [path[Math.max(i - 1, 0)], path[Math.min(i + 1, n - 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
  });
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  let s = 0;
  path.forEach(([x, z], i) => {
    if (i) s += Math.hypot(x - path[i - 1][0], z - path[i - 1][1]);
    for (const h of [y0, y1]) {
      const y = typeof h === "number" ? h : h(i);
      position.push(x, y, z);
      normal.push(way[i][0], 0, way[i][1]);
      at.push(s, y - zero);
    }
    const k = i * 2;
    if (i) index.push(k - 2, k, k + 1, k - 2, k + 1, k - 1);
  });
  m[PUSH]({ position, normal, at, index, finish });
}

/** Level ground or ceiling between two lines with as many points each. */
export function between(
  m: Model,
  left: Point[],
  right: Point[],
  y: number,
  finish: Finish,
  down = false,
) {
  const corners: Vec[] = [];
  const at: Point[] = [];
  for (let i = 1; i < left.length; i++) {
    const q = [left[i - 1], left[i], right[i], right[i - 1]];
    let sum = 0;
    q.forEach(([x, z], k) => {
      const [u, v] = q[(k + 1) % 4];
      sum += x * v - u * z;
    });
    // Seen from above, a front runs against the clock of the map.
    if (sum > 0 !== down) q.reverse();
    corners.push(...q.map(([x, z]): Vec => [x, y, z]));
    at.push(...q);
  }
  quads(m, corners, at, finish, [0, down ? -1 : 1, 0]);
}

/** Light alone: a sheet that is not there by day. */
const gleam = (hex: string, glow = 1) => nightLines(hex, 2, 1, glow);
/** That finish draws lines; this place lies in the middle of one. */
const LIT: Point = [0, 0.09];
/** Quads that shine at night and are not there by day. */
export function shine(
  m: Model,
  corners: Vec[],
  hex: string,
  glow = 1,
  way?: Vec,
) {
  const at = corners.map(() => LIT);
  quads(m, corners, at, gleam(hex, glow), way);
}
const HALO: [number, number, number][] = [
  [0, 0.12, 1],
  [0.12, 0.34, 0.5],
  [0.34, 0.66, 0.24],
  [0.66, 1.1, 0.09],
];
/**
 * Golden light on a wall round an opening, strongest at its edge. `sides` says
 * where: l, r, t and b.
 */
export function halo(
  m: Model,
  f: Plane,
  [u0, u1, y0, y1]: number[],
  d: number,
  sides = "lrt",
  hex = "#ffc552",
  strong = 1,
) {
  for (const [a, b, glow] of HALO) {
    const corners: Vec[] = [];
    const add = (p: Point, q: Point, r: Point, s: Point) => {
      for (const [u, y] of [p, q, r, s]) corners.push(f.at(u, y, d));
    };
    const [top, low] = [
      sides.includes("t") ? 1 : 0,
      sides.includes("b") ? 1 : 0,
    ];
    if (sides.includes("l"))
      add(
        [u0 - b, y0 - b * low],
        [u0 - a, y0 - a * low],
        [u0 - a, y1 + a * top],
        [u0 - b, y1 + b * top],
      );
    if (sides.includes("r"))
      add(
        [u1 + a, y0 - a * low],
        [u1 + b, y0 - b * low],
        [u1 + b, y1 + b * top],
        [u1 + a, y1 + a * top],
      );
    if (top)
      add(
        [u0 - a, y1 + a],
        [u1 + a, y1 + a],
        [u1 + b, y1 + b],
        [u0 - b, y1 + b],
      );
    if (low)
      add(
        [u0 - b, y0 - b],
        [u1 + b, y0 - b],
        [u1 + a, y0 - a],
        [u0 - a, y0 - a],
      );
    shine(m, corners, hex, glow * strong, [f.out[0], 0, f.out[1]]);
  }
}

/** A round pool of light on a ceiling (down) or a floor. */
export function pool(
  m: Model,
  [x, y, z]: Vec,
  r: number,
  hex: string,
  glow: number,
  down = true,
) {
  const n = 8;
  [1, 0.62, 0.32].forEach((k, i) => {
    const corners: Vec[] = [];
    const h = (down ? -1 : 1) * (0.012 + i * 0.006);
    for (let j = 0; j < n; j += 2) {
      const p = (q: number): Vec => {
        const a = ((down ? q : -q) / n) * Math.PI * 2;
        return [x + Math.cos(a) * r * k, y + h, z + Math.sin(a) * r * k];
      };
      corners.push([x, y + h, z], p(j), p(j + 1), p(j + 2));
    }
    const share = [0.16, 0.36, 1][i];
    shine(m, corners, hex, glow * share, [0, down ? -1 : 1, 0]);
  });
}

/** Line through points of the map: places along it and beside it. */
export class Way {
  readonly l: number;
  private p: Point[];
  private s: number[] = [0];
  constructor(points: Point[], soft = true) {
    this.p = points;
    if (soft) {
      const line = new THREE.CatmullRomCurve3(
        points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
        false,
        "centripetal",
      );
      this.p = line
        .getSpacedPoints(Math.round(line.getLength()))
        .map((v): Point => [v.x, v.z]);
    }
    this.p.forEach((q, i) => {
      if (i)
        this.s.push(
          this.s[i - 1] +
            Math.hypot(q[0] - this.p[i - 1][0], q[1] - this.p[i - 1][1]),
        );
    });
    this.l = this.s[this.s.length - 1];
  }
  /** Number of the point at the end of the stretch that holds `u`. */
  private stretch(u: number) {
    const { s, l } = this;
    const last = s.length - 1;
    // The points lie about evenly, so this guess is close.
    let i = Math.min(Math.max(Math.ceil((u / l) * last), 1), last);
    while (i > 1 && s[i - 1] >= u) i--;
    while (i < last && s[i] < u) i++;
    return i;
  }
  /** Unit vector along the line at `u`. */
  along(u: number): Point {
    const { p, s } = this;
    const i = this.stretch(u);
    const l = s[i] - s[i - 1] || 1;
    return [(p[i][0] - p[i - 1][0]) / l, (p[i][1] - p[i - 1][1]) / l];
  }
  /** `u` metres along it, `d` to its right; it goes on straight at its ends. */
  at(u: number, d = 0): Point {
    const { p, s } = this;
    const i = this.stretch(u);
    const [t, e] = [this.along(u), u - s[i - 1]];
    // The way across turns evenly from one stretch to the next.
    const [a, b] = [this.along(u - 1.2), this.along(u + 1.2)];
    const n = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
    const [cx, cz] = [(a[0] + b[0]) / n, (a[1] + b[1]) / n];
    return [p[i - 1][0] + t[0] * e - cz * d, p[i - 1][1] + t[1] * e + cx * d];
  }
  /** The line beside it from u0 to u1, a point every `step` metres or so. */
  beside(
    d: number | ((u: number) => number),
    u0 = 0,
    u1 = this.l,
    step = 2,
  ): Point[] {
    const n = Math.max(Math.round(Math.abs(u1 - u0) / step), 1);
    return Array.from({ length: n + 1 }, (_, i) => {
      const u = u0 + ((u1 - u0) * i) / n;
      return this.at(u, typeof d === "number" ? d : d(u));
    });
  }
  /** Flat piece of wall from u0 to u1, `d` metres to the right. */
  face(u0: number, u1: number, d = 0): Plane {
    return plane(this.at(u0, d), this.at(u1, d));
  }
}
