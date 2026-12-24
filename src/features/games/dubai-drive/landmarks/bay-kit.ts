// Building blocks for the towers of Business Bay. A tower is dressed flank by
// flank: a flank is a stretch of its mapped outline without a corner, listed
// left to right as seen from outside.
import {
  every,
  type Finish,
  facade,
  grow,
  lamp,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { boxy, DEEP, Faces } from "./jlt-kit";
import type { Point } from "./kit";

export interface Flank {
  path: Point[];
  long: number;
  /** Where the wall looks, in degrees clockwise from north. */
  heading: number;
}

/** Windows of one wall; metres as in `facade`. */
export interface Look {
  wall: string;
  glass: string;
  pane?: number;
  storey?: number;
  band?: number;
  pier?: number;
  depth?: number;
}

export const ring = (text: string) =>
  text.split(" ").map((p): Point => {
    const [x, z] = p.split(",").map(Number);
    return [x, z];
  });

const gap = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export const length = (path: Point[]) =>
  path.slice(1).reduce((sum, p, i) => sum + gap(path[i], p), 0);

/** A place on a path: its point and the way outwards. */
export function spot(path: Point[], d: number): { p: Point; n: Point } {
  let left = Math.max(d, 0);
  for (let i = 1; ; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = gap(a, b) || 1e-6;
    if (left <= l || i === path.length - 1) {
      const t = Math.min(left / l, 1);
      return {
        p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
        n: [(a[1] - b[1]) / l, (b[0] - a[0]) / l],
      };
    }
    left -= l;
  }
}

/** Moves a path outwards. */
export function pushed(path: Point[], out: number): Point[] {
  return path.map((b, i) => {
    const a = path[i - 1];
    const c = path[i + 1];
    const n = (p: Point, q: Point): Point => {
      const l = gap(p, q) || 1e-6;
      return [(p[1] - q[1]) / l, (q[0] - p[0]) / l];
    };
    const before = a ? n(a, b) : n(b, c);
    const after = c ? n(b, c) : before;
    const k =
      out / Math.max(1 + before[0] * after[0] + before[1] * after[1], 0.6);
    return [
      b[0] + (before[0] + after[0]) * k,
      b[1] + (before[1] + after[1]) * k,
    ];
  });
}

/** The part of a path from a to b metres, `out` metres in front of it. */
export function piece(path: Point[], a: number, b: number, out = 0): Point[] {
  const list = [spot(path, a).p];
  let run = 0;
  for (let i = 1; i < path.length - 1; i++) {
    run += gap(path[i - 1], path[i]);
    if (run > a + 0.05 && run < b - 0.05) list.push(path[i]);
  }
  list.push(spot(path, b).p);
  return out ? pushed(list, out) : list;
}

/** Evenly spaced points, so that windows keep their width around a bend. */
export function even(path: Point[], pieces: number): Point[] {
  const l = length(path);
  return Array.from(
    { length: pieces + 1 },
    (_, i) => spot(path, (l * i) / pieces).p,
  );
}

const turnOf = (a: Point, b: Point) =>
  (Math.atan2(a[1] - b[1], a[0] - b[0]) * 180) / Math.PI;

const flank = (path: Point[]): Flank => ({
  path,
  long: length(path),
  heading: (turnOf(path[0], path[path.length - 1]) + 360) % 360,
});

/** Splits an outline where it turns by more than `crease` radians. */
export function flanks(outline: Point[], crease = 0.45): Flank[] {
  const n = outline.length;
  const way = outline.map((a, i) => {
    const b = outline[(i + 1) % n];
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  });
  const corners = way.flatMap((w, i) => {
    const d = Math.abs(w - way[(i + n - 1) % n]);
    return Math.min(d, Math.PI * 2 - d) > crease ? [i] : [];
  });
  if (!corners.length) return [flank([...outline, outline[0]])];
  return corners.map((from, k) => {
    const to = corners[(k + 1) % corners.length];
    const count = (to - from + n) % n || n;
    return flank(
      Array.from({ length: count + 1 }, (_, i) => outline[(from + i) % n]),
    );
  });
}

/** How far two headings lie apart. */
export const apart = (a: number, b: number) =>
  Math.abs(((a - b + 540) % 360) - 180);

/** The longest flank that looks roughly towards a heading. */
export const towards = (list: Flank[], heading: number) =>
  list.reduce((best, f) =>
    f.long *
      Math.max(Math.cos((apart(f.heading, heading) * Math.PI) / 180), 0) >
    best.long *
      Math.max(Math.cos((apart(best.heading, heading) * Math.PI) / 180), 0)
      ? f
      : best,
  );

export const cloth = (l: Look): Finish => facade(l.wall, l.glass, l);

const nearest = (v: number) => Math.round(v * 20) / 20;

/** Windows on a wall that fill it exactly, from its left to its right end. */
export function dress(
  m: Model,
  path: Point[],
  y0: number,
  y1: number,
  look: Look,
  finish = cloth(look),
) {
  const { pane = 3.6, storey = 3.4 } = look;
  const l = length(path);
  const straight = path.length < 3;
  const line = straight
    ? path
    : even(path, Math.max(path.length - 1, Math.ceil(l / 5)));
  const n = line.length - 1;
  m.sheet(
    n,
    1,
    (u, v): Vec => {
      const [x, z] = line[Math.round(u * n)];
      return [x, y0 + (y1 - y0) * v, z];
    },
    finish,
    [
      Math.max(Math.round(l / pane), 1) * nearest(pane),
      ((y1 - y0) / storey) * nearest(storey),
    ],
  );
}

/** Dresses a whole outline, each flank by the look `pick` names for it. */
export function clad(
  m: Model,
  outline: Point[],
  y0: number,
  y1: number,
  pick: Look | ((f: Flank, i: number) => Look | null),
  lid?: Finish,
) {
  flanks(outline).forEach((f, i) => {
    const look = typeof pick === "function" ? pick(f, i) : pick;
    if (look) dress(m, f.path, y0, y1, look);
  });
  if (lid) m.plate({ y: y1, p: outline }, lid);
}

/** Slabs in front of a wall at the given heights, with a parapet of `up`. */
export function decks(
  f: Faces,
  path: Point[],
  levels: number[],
  out: number,
  { thick = 0.3, up = 0 }: { thick?: number; up?: number } = {},
) {
  const front = pushed(path, out);
  const line = [path[0], ...front, path[path.length - 1]];
  for (const y of levels) f.slab(line, y - thick, y + up, true, y);
  return f;
}

/** Glass or bars of balconies above such slabs. */
export function rails(
  f: Faces,
  path: Point[],
  levels: number[],
  out: number,
  high = 1.05,
) {
  const front = pushed(path, out);
  for (const y of levels)
    f.band([path[0], ...front, path[path.length - 1]], y, y + high);
  return f;
}

/** Upright fins of `wide` by `out` metres at the given metres of a wall. */
export function fins(
  f: Faces,
  path: Point[],
  at: number[],
  y0: number,
  y1: number,
  out: number,
  wide: number,
) {
  for (const d of at) {
    const { p, n } = spot(path, d);
    const [tx, tz] = [(n[1] * wide) / 2, (-n[0] * wide) / 2];
    const a: Point = [p[0] - tx, p[1] - tz];
    const b: Point = [p[0] + tx, p[1] + tz];
    const far = (q: Point): Point => [q[0] + n[0] * out, q[1] + n[1] * out];
    f.slab([a, far(a), far(b), b], y0, y1, true);
  }
  return f;
}

/** Works on the wall at its left end: x runs along it, z points outwards. */
export function facing(m: Model, { path }: Flank, build: () => void) {
  const [a, b] = [path[0], path[path.length - 1]];
  m.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), build);
}

/** Turn about y of a wall, for words on it. */
export const turned = ({ path }: Flank) => {
  const [a, b] = [path[0], path[path.length - 1]];
  return Math.atan2(a[1] - b[1], b[0] - a[0]);
};

/** A place in front of a flank for words: metres along it, up and out. */
export function sign(
  f: Flank,
  along: number,
  y: number,
  out: number,
): [Vec, number] {
  const { p, n } = spot(f.path, along);
  return [[p[0] + n[0] * out, y, p[1] + n[1] * out], Math.atan2(n[0], n[1])];
}

/** Flat roof with a parapet and a few plant boxes. */
export function roof(
  m: Model,
  outline: Point[],
  y: number,
  wall: Finish,
  { up = 1.4, plant = 4, floor = paint("#a9a79f") } = {},
) {
  m.plate({ y: y - 0.05, p: outline }, floor);
  const inner = grow(outline, -0.35);
  m.tower(
    [
      { y: y - 0.1, p: outline },
      { y: y + up, p: outline },
      { y: y + up + 0.01, p: inner },
      { y, p: inner },
    ],
    wall,
    null,
  );
  if (!plant) return;
  const xs = outline.map(([x]) => x);
  const zs = outline.map(([, z]) => z);
  const mid: Point = [
    xs.reduce((a, b) => a + b, 0) / xs.length,
    zs.reduce((a, b) => a + b, 0) / zs.length,
  ];
  m.tower(
    [0, plant].map((h) => ({
      y: y + h,
      p: outline.map(
        ([x, z]): Point => [
          mid[0] + (x - mid[0]) * 0.42,
          mid[1] + (z - mid[1]) * 0.42,
        ],
      ),
    })),
    wall,
    floor,
  );
}

export interface Base {
  /** Height of its roof. */
  top: number;
  /** Wall above the shops. */
  body: Look | Finish;
  /** Belts, piers and parapet. */
  trim: Finish;
  /** Ends of the shops' storey. */
  shops?: number;
  glass?: string;
  /** Metres between piers in front of the shops, 0 for none. */
  piers?: number;
  /** Depth by which the shops stand back behind their piers. */
  back?: number;
  floor?: Finish;
  /** Headings with a canopy and doors. */
  doors?: number[];
}

/** Podium: shops behind piers, a clad body and a terrace with a glass rail. */
export function base(m: Model, plot: Point[], o: Base) {
  const { top, body, trim, shops = 5, piers = 8, back = 1.6 } = o;
  const floor = o.floor ?? paint("#c9c3b6");
  const inner = back ? grow(plot, -back) : plot;
  // Shops start a whole number of storeys below their ceiling.
  const low = shops - 4.55 * Math.ceil(shops / 4.55);
  m.tower(
    [DEEP, low].map((y) => ({ y, p: inner })),
    trim,
    null,
  );
  clad(m, inner, low, shops, {
    wall: "#3a3d3f",
    glass: o.glass ?? "#4d6166",
    pane: 3.2,
    storey: 4.55,
    band: 0.1,
    pier: 0.05,
    depth: 0.12,
  });
  if (back)
    m.tower(
      [
        { y: shops, p: inner },
        { y: shops + 0.01, p: plot },
      ],
      trim,
      null,
    );
  if ("color" in body) m.solid(plot, shops, top, body, floor);
  else clad(m, plot, shops, top, body, floor);
  const belt = new Faces();
  const pillars = new Faces();
  const list = flanks(plot);
  for (const f of list) {
    decks(belt, f.path, [shops + 0.5], 0.35, { thick: 0.6 });
    const n = piers ? Math.round(f.long / piers) : 0;
    if (n)
      fins(
        pillars,
        pushed(f.path, -0.9),
        Array.from({ length: n + 1 }, (_, i) =>
          Math.min(Math.max((f.long * i) / n, 0.45), f.long - 0.45),
        ),
        DEEP,
        shops,
        0.85,
        0.8,
      );
  }
  m.tower(
    [
      { y: top - 0.1, p: plot },
      { y: top + 0.5, p: plot },
      { y: top + 0.51, p: grow(plot, -0.4) },
      { y: top, p: grow(plot, -0.4) },
    ],
    trim,
    null,
  );
  belt.into(m, trim);
  m.fine = true;
  pillars.into(m, trim);
  m.fine = false;
  for (const heading of o.doors ?? []) porch(m, towards(list, heading), trim);
  m.fine = true;
  const glass = new Faces();
  glass.band([...grow(plot, -0.2), grow(plot, -0.2)[0]], top + 0.5, top + 1.5);
  glass.into(m, metal("#a9bcbc"));
  m.fine = false;
}

/** Canopy, warm light and doors at `along` metres of a flank. */
export function porch(
  m: Model,
  f: Flank,
  trim: Finish,
  { along = f.long / 2, wide = 9, high = 4.4, out = 4.2, back = 1.5 } = {},
) {
  facing(m, f, () => {
    const [a, b] = [along - wide / 2, along + wide / 2];
    const roofed = new Faces();
    roofed.slab(boxy(a, b, out), high, high + 0.5, true);
    roofed.into(m, trim);
    m.box(
      [along, high - 0.08, out - 1.2],
      [wide - 1, 0.06, 0.3],
      lamp("#ffdfae", 0.9),
    );
    m.box([along, 0, -back + 0.1], [wide * 0.5, 3, 0.12], lamp("#8a7a5c", 0.4));
    m.fine = true;
    const steel = new Faces();
    for (const x of every(along - wide / 4, along + wide / 4 + 0.01, wide / 8))
      steel.band(boxy(x - 0.05, x + 0.05, 0.12, -back + 0.16), 0, 3.05);
    steel.band(
      boxy(along - wide / 4, along + wide / 4, 0.12, -back + 0.17),
      3,
      3.14,
    );
    steel.into(m, metal("#8d9498"));
    m.fine = false;
  });
}

/** Always the same number from 0 to 1 for a pair of numbers. */
export const chance = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Rows of windows of which every second one is shifted by half a pane, as
 * where boxes stand on the gaps of the row below.
 */
export function staggered(
  m: Model,
  path: Point[],
  y0: number,
  rows: number,
  look: Look,
  other = look,
) {
  const { pane = 3.6, storey = 3.4 } = look;
  const l = length(path);
  const n = Math.max(Math.round(l / pane), 1);
  const w = l / n;
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * storey, y0 + (r + 1) * storey];
    if (r % 2 === 0) dress(m, path, a, b, { ...look, pane: w });
    else {
      dress(m, piece(path, w / 2, l - w / 2), a, b, { ...other, pane: w });
      for (const [p, q] of [
        [0, w / 2],
        [l - w / 2, l],
      ])
        dress(m, piece(path, p, q), a, b, { ...other, pane: w / 2 });
    }
  }
}

/** Boxes standing out from a wall: front, underside and both cheeks. */
export function boxes(
  f: Faces,
  path: Point[],
  a: number,
  b: number,
  y0: number,
  y1: number,
  out: number,
  lid = true,
) {
  const [p, q] = [spot(path, a), spot(path, b)];
  const far = ({ p: [x, z], n }: { p: Point; n: Point }): Point => [
    x + n[0] * out,
    z + n[1] * out,
  ];
  f.slab([p.p, far(p), far(q), q.p], y0, y1, lid);
  return f;
}

/** A frame around the wall between a and b metres: posts, sill and head. */
export function portal(
  f: Faces,
  path: Point[],
  [a, b]: Point,
  [y0, y1]: Point,
  out: number,
  wide: number,
  sill = false,
) {
  boxes(f, path, a, a + wide, y0, y1, out);
  boxes(f, path, b - wide, b, y0, y1, out);
  boxes(f, path, a + wide, b - wide, y1 - wide, y1, out);
  if (sill) boxes(f, path, a + wide, b - wide, y0, y0 + wide, out);
  return f;
}
