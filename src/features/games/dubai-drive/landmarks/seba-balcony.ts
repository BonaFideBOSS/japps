// Balconies and rows of openings for the houses on Al Seba Street, told in the plane
// of one wall like everything in seba-walls.ts: x along it, y up, z out of it.
import { type Finish, facade, metal, type Vec } from "./coat";
import type { Point } from "./kit";
import type { Front } from "./seba-walls";
import { pane, type Street } from "./street-kit";
import { faces, near, raw, rod } from "./street-shapes";

/** A line of points along x with the depth `out` tells for each share of it. */
export const wave = (
  x0: number,
  x1: number,
  n: number,
  out: (t: number) => number,
) =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const t = i / n;
    return [x0 + (x1 - x0) * t, out(t)];
  });
/** The same for a front that bows out by `out`, fuller as `full` falls below 1. */
export const bow = (x0: number, x1: number, out: number, n = 6, full = 0.6) =>
  wave(x0, x1, n, (t) => out * Math.sin(t * Math.PI) ** full);

export interface Skin {
  front: Finish;
  lid?: Finish;
  under?: Finish;
}

/** A parapet along such a line with its lid, its ends and its underside, which reach back to `back`. */
export function skirt(
  f: Front,
  line: Point[],
  y0: number,
  y1: number,
  { front, lid = front, under = front }: Skin,
  back = 0,
) {
  const { m } = f;
  const n = line.length - 1;
  m.sheet(
    n,
    1,
    (u, v) => {
      const [x, z] = line[Math.round(u * n)];
      return [x, y0 + (y1 - y0) * v, z];
    },
    front,
  );
  for (const [k, s] of [
    [0, 1],
    [n, -1],
  ]) {
    const [x, z] = line[k];
    const quad: Vec[] = [
      [x, y0, back],
      [x, y0, z],
      [x, y1, z],
      [x, y1, back],
    ];
    if (z > back + 0.05) faces(m, s > 0 ? quad : [...quad].reverse(), lid);
  }
  const flat = (y: number, up: boolean) => {
    const list: Vec[] = [];
    for (let i = 1; i <= n; i++) {
      const [[a, p], [b, q]] = [line[i - 1], line[i]];
      const quad: Vec[] = [
        [a, y, p],
        [b, y, q],
        [b, y, back],
        [a, y, back],
      ];
      list.push(...(up ? quad : quad.reverse()));
    }
    faces(m, list, up ? lid : under);
  };
  flat(y0, false);
  flat(y1, true);
}

/** Glass on a parapet, along the same line, with a tube on top. */
export function glassRail(
  f: Front,
  line: Point[],
  y: number,
  { high = 0.42, hex = "#8fbfae", body = 0.42, back = 0.06 } = {},
) {
  const { m } = f;
  for (let i = 1; i < line.length; i++) {
    const [[a, p], [b, q]] = [line[i - 1], line[i]];
    pane(
      m,
      [
        [a, y, p - back],
        [b, y, q - back],
        [b, y + high, q - back],
        [a, y + high, p - back],
      ],
      { hex, body },
    );
  }
  near(m, () => tube(f, line, y + high, back));
}
/** One steel tube along the line. */
export const tube = (
  f: Front,
  line: Point[],
  y: number,
  back = 0.06,
  finish = metal("#bfc1bc", 0.06),
) =>
  rod(
    f.m,
    line.map(([x, z]): Vec => [x, y, z - back]),
    0.024,
    finish,
    4,
  );

export interface Cells {
  storey: number;
  /** Width and height of an opening. */
  open: Point;
  wall: string;
  glass: string;
  /** Metres the glass lies behind the wall. */
  deep?: number;
  /** Openings side by side. */
  across?: number;
  z?: number;
}

/**
 * `n` storeys of equal openings in a flat strip from x0 to x1, the foot of the
 * lowest at `foot`. The glass lies truly behind the wall when one walks past; the
 * whole strip is two triangles.
 */
export function cells(
  f: Front,
  [x0, x1]: Point,
  foot: number,
  n: number,
  { storey, open, wall, glass, deep = 0.3, across = 1, z = 0 }: Cells,
) {
  const wide = (x1 - x0) / across;
  const [band, pier] = [1 - open[1] / storey, 1 - open[0] / wide];
  // The finish counts in steps of 5 cm; its pattern is stretched to the strip.
  const [p, s] = [Math.round(wide * 20) / 20, Math.round(storey * 20) / 20];
  const [i, j] = [
    Math.abs(Math.round(x0 * 7 + foot)) % 40,
    (Math.abs(Math.round(x0 * 3)) % 30) + 1,
  ];
  const y0 = foot - band * storey;
  const y1 = y0 + n * storey;
  raw(f.m, {
    position: [x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z],
    normal: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    at: [
      i * p,
      j * s,
      (i + across) * p,
      j * s,
      (i + across) * p,
      (j + n) * s,
      i * p,
      (j + n) * s,
    ],
    index: [0, 1, 2, 0, 2, 3],
    finish: facade(wall, glass, {
      pane: p,
      storey: s,
      band: Math.max(band, 0),
      pier: Math.max(pier, 0),
      depth: deep,
    }),
  });
  return [y0, y1] as Point;
}

/** A round window: one tinted pane in the wall with a cross of thin bars. */
export function porthole(
  f: Front,
  x: number,
  y: number,
  r: number,
  { glass = "#2c62ad", frame = "#4b5560", z = 0.02, bars = true } = {},
) {
  const [n, w] = [18, 2 * r + 0.1];
  const [i, j] = [
    Math.abs(Math.round(x * 3)) % 47,
    (Math.abs(Math.round(y)) % 31) + 1,
  ];
  const position: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const [c, s] = [Math.cos(a) * r, Math.sin(a) * r];
    position.push(x + c, y + s, z);
    at.push((i + 0.5) * w + c, (j + 0.5) * w + s);
    if (k > 1) index.push(0, k - 1, k);
  }
  raw(f.m, {
    position,
    normal: position.map((_, k) => (k % 3 === 2 ? 1 : 0)),
    at,
    index,
    finish: facade(frame, glass, {
      pane: w,
      storey: w,
      band: 0,
      pier: 0,
      depth: 0.05,
    }),
  });
  if (!bars) return;
  near(f.m, () => {
    const t = metal(frame, 0.04);
    f.m.box([x, y - r, z], [0.04, 2 * r, 0.03], t);
    f.m.box([x, y + r * 0.25, z], [2 * r * 0.96, 0.04, 0.03], t);
  });
}

/** Points of a curve through three places. */
export const arc = (a: Point, b: Point, c: Point, n: number) =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const t = i / n;
    const [p, q, r] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
    const mid = (k: 0 | 1) => 2 * b[k] - (a[k] + c[k]) / 2;
    return [p * a[0] + q * mid(0) + r * c[0], p * a[1] + q * mid(1) + r * c[1]];
  });

export interface DeckLook {
  front: Finish;
  under: Finish;
  floor?: Finish;
  /** Height of the solid front and of the glass on it. */
  high?: number;
  glass?: number;
  hex?: string;
  body?: number;
  tube?: Finish;
}

/**
 * One floor of balconies in the plan: a solid front along `edge`, glass and a tube
 * on it, floor and underside back to the points of `wall`, as many as of `edge`.
 */
export function deck(
  m: Street,
  edge: Point[],
  wall: Point[],
  y: number,
  {
    front,
    under,
    floor = under,
    high = 0.3,
    glass = 1,
    hex = "#a9c4c0",
    body = 0.35,
    tube: rail = metal("#c4c7c7", 0.06),
  }: DeckLook,
) {
  const n = edge.length - 1;
  m.sheet(
    n,
    1,
    (u, v) => {
      const [x, z] = edge[Math.round(u * n)];
      return [x, y + high * v, z];
    },
    front,
  );
  const flat = (h: number, up: boolean) => {
    const list: Vec[] = [];
    for (let i = 1; i <= n; i++) {
      const [a, b, c, d] = [edge[i - 1], edge[i], wall[i], wall[i - 1]];
      const quad: Vec[] = [
        [a[0], h, a[1]],
        [b[0], h, b[1]],
        [c[0], h, c[1]],
        [d[0], h, d[1]],
      ];
      list.push(...(up ? quad : quad.reverse()));
    }
    faces(m, list, up ? floor : under);
  };
  flat(y, false);
  flat(y + Math.min(high, 0.12), true);
  if (!glass) return;
  const inside = (i: number, by: number): Point => [
    edge[i][0] + (wall[i][0] - edge[i][0]) * by,
    edge[i][1] + (wall[i][1] - edge[i][1]) * by,
  ];
  const top = y + high + glass;
  for (let i = 1; i <= n; i++) {
    const [a, b] = [inside(i - 1, 0.03), inside(i, 0.03)];
    pane(
      m,
      [
        [a[0], y + high, a[1]],
        [b[0], y + high, b[1]],
        [b[0], top, b[1]],
        [a[0], top, a[1]],
      ],
      { hex, body },
    );
  }
  near(m, () =>
    rod(
      m,
      edge.map((_, i): Vec => {
        const [x, z] = inside(i, 0.03);
        return [x, top + 0.02, z];
      }),
      0.028,
      rail,
      4,
    ),
  );
}
