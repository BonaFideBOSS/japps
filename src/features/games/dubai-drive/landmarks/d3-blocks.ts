// The office blocks of Dubai Design District: smooth glass over a tall shop
// floor, with folded white plates that shade it from the low sun. Outlines are
// the mapped ones; the plates stand where photographs show them.
import * as THREE from "three";
import {
  type Finish,
  facade,
  goods,
  grow,
  type Model,
  metal,
  paint,
  paved,
  type Storey,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

/** Two panes carry one plate, and every storey is as high as the next. */
export const BAY = 2.8;
export const ROW = 3.9;
/** Height of the shop floor with its gallery, where the offices begin. */
export const FOOT = 7.8;
const EDGE = 7.45;

export const GLASS = facade("#4d5b62", "#263a4e", {
  pane: 1.4,
  storey: ROW,
  band: 0.14,
  pier: 0.03,
  depth: 0.05,
});
function shopGlass(storey: number) {
  return facade("#6c7678", "#3f5757", {
    pane: 2.8,
    storey,
    band: 0.1,
    pier: 0.04,
    depth: 0.12,
  });
}
/** Shop floor: rooms with the light on, and rooms where hardly any is. */
const OPEN = shopGlass(4.55);
const SHUT = shopGlass(4.4);
const WARES = [
  goods("#4a443c", "#9b8a6c", 1.4, 1.35, 0.52, 0.3),
  goods("#55524d", "#8d7a5c", 0.95, 0.95, 0.52, 0.25),
  goods("#3e4144", "#a79f90", 1.9, 1.35, 0.52, 0.35),
];
export const SPANDREL = paved("#5b686d", 1.4, 1.2);
export const PLATE = paint("#dbd8ce", 0.1);
export const SCREEN = paved("#c4c2bb", 1.4, 1.5, 0.9);
/** Broad flat roofs, lit from below at night. */
export const BRIM = paved("#a19f99", 2.8, 1.5, 0.7);
export const ROOF = paint("#77726a");
const GRAVEL = paint("#c2bbad");
export const STEEL = metal("#9ba1a3");
export const SOFFIT = paint("#8b9294", 0.25);
const FIN = metal("#8a9195");

/**
 * A wall along the outline, from corner to corner as seen from outside, left to
 * right. `plates` lists the storeys from the top: the letter says in which
 * corner of its bay a plate is folded, a and b above, c and d below.
 */
export interface Wall {
  path: Point[];
  plates?: string[];
}

/** The regular pattern of the sunny walls: one letter for every column. */
export const woven = (columns: string, rows: number) =>
  Array.from({ length: rows }, (_, r) =>
    columns.replace(/[A-D]/g, (k) =>
      [0, 1, 1, 0, 0, 1][r] ? "cdab"["ABCD".indexOf(k)] : k.toLowerCase(),
    ),
  );

const along = (path: Point[]) => {
  const at = [0];
  for (let i = 1; i < path.length; i++)
    at.push(
      at[i - 1] +
        Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
    );
  return at;
};

/** Point at `s` metres along a path, and the way outwards there. */
export function walk(path: Point[], s: number): [Point, Point] {
  const at = along(path);
  let i = 1;
  while (i < path.length - 1 && s > at[i]) i++;
  const [a, b, l] = [path[i - 1], path[i], at[i] - at[i - 1]];
  const t = (s - at[i - 1]) / l;
  return [
    [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
    [-(b[1] - a[1]) / l, (b[0] - a[0]) / l],
  ];
}

/** Folded plates, each two triangles that meet in a point before the glass. */
export class Plates {
  private p: number[] = [];
  private n: number[] = [];

  private face(a: Vec, b: Vec, c: Vec, out: Point) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const l = Math.hypot(...n);
    const way = n[0] * out[0] + n[2] * out[1] < 0 ? -1 : 1;
    n = n.map((k) => (k * way) / l);
    this.p.push(...a, ...(way > 0 ? [...b, ...c] : [...c, ...b]));
    this.n.push(...n, ...n, ...n);
  }

  /** One plate in the bay from s0 to s1 between two heights. */
  add(
    at: (s: number, y: number, out: number) => Vec,
    out: Point,
    [s0, s1]: Point,
    [y0, y1]: Point,
    kind: string,
  ) {
    const left = kind === "a" || kind === "c";
    const top = kind === "a" || kind === "b";
    const [s, far] = left ? [s0, s1] : [s1, s0];
    const [y, end] = top ? [y1, y0] : [y0, y1];
    const corner = at(s, y, 0.05);
    const tip = at(s + (left ? 0.8 : -0.8), y + (top ? -0.68 : 0.68), 0.95);
    this.face(corner, at(s, end, 0.05), tip, out);
    this.face(corner, at(far, y, 0.05), tip, out);
  }

  into(m: Model, finish = PLATE) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    this.p = [];
    this.n = [];
    return m.add(g, finish);
  }
}

let turnOf = 0;
/** Glass from one storey line to another; `rows` counts whole storeys. */
export function glazing(
  m: Model,
  path: Point[],
  bottom: number,
  rows: number,
  finish: Finish = GLASS,
) {
  const at = along(path);
  const l = at[at.length - 1];
  const bays = Math.max(Math.round(l / BAY), 1);
  const cols = path.length > 2 ? bays : 1;
  // Empty columns before the wall shift its windows, so that no two walls have
  // the same rooms lit.
  const skip = (turnOf++ * 5) % 4;
  const more = path.length > 2 ? skip * 3 : skip;
  m.sheet(
    cols + more,
    1,
    (u, v): Vec => {
      const k = Math.max(Math.round(u * (cols + more)) - more, 0) / cols;
      const [x, z] = walk(path, k * l)[0];
      return [x, bottom + v * rows * ROW, z];
    },
    finish,
    [((bays * BAY) / cols) * (cols + more), rows * ROW],
  );
  return bays;
}

/** Offices on one wall: glass, and the plates before it. */
export function offices(
  m: Model,
  { path, plates }: Wall,
  rows: number,
  folded: Plates,
  bottom = FOOT,
) {
  const bays = glazing(m, path, bottom, rows);
  if (!plates) return;
  const at = along(path);
  const step = at[at.length - 1] / bays;
  plates.slice(0, rows).forEach((line, r) => {
    const y = bottom + (rows - 1 - r) * ROW + 0.5;
    for (let k = 0; k < bays; k++) {
      const kind = line[k % line.length];
      if (kind === ".") continue;
      const [, out] = walk(path, (k + 0.5) * step);
      folded.add(
        (s, h, o) => {
          const [q] = walk(path, s);
          return [q[0] + out[0] * o, h, q[1] + out[1] * o];
        },
        out,
        [k * step, (k + 1) * step],
        [y, y + ROW],
        kind,
      );
    }
  });
}

/** Rings at several heights, given as distance outwards and height. */
export const lift = (ring: Point[], profile: Point[]): Storey[] =>
  profile.map(([d, y]) => ({ y, p: d ? grow(ring, d) : ring }));

/** The glass walls of a shop floor, room by room. */
export function shopFloor(m: Model, foot: Point[]) {
  foot.forEach((a, i) => {
    const b = foot[(i + 1) % foot.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l / 8.4), 1);
    for (let k = 0; k < n; k++) {
      const [s0, s1] = [(l * k) / n, (l * (k + 1)) / n];
      const pick = Math.abs(Math.sin(a[0] * 12.9 + a[1] * 7.3 + k * 4.7)) * 9;
      const part = (y0: number, y1: number, gap: number, o: number) => {
        const [[p, out], [q]] = [
          walk([a, b], s0 + gap),
          walk([a, b], s1 - gap),
        ];
        return (u: number, v: number): Vec => [
          p[0] + (q[0] - p[0]) * u + out[0] * o,
          y0 + (y1 - y0) * v,
          p[1] + (q[1] - p[1]) * u + out[1] * o,
        ];
      };
      const wide = Math.max(Math.round((s1 - s0) / BAY), 1) * BAY;
      m.sheet(1, 1, part(0, EDGE, 0, 0), pick % 1 < 0.45 ? OPEN : SHUT, [
        wide,
        EDGE,
      ]);
      // Goods in the window of some of the darker rooms.
      if (pick % 1 >= 0.62 && s1 - s0 > 5)
        m.sheet(1, 1, part(0.5, 3.3, 0.5, 0.05), WARES[k % 3], [
          s1 - s0 - 1,
          2.8,
        ]);
    }
  });
}

export interface Block {
  ring: Point[];
  rows: number;
  walls: Wall[];
  /** Outline of the shop floor, where it is not just set back a little. */
  foot?: Point[];
  /** Round columns under the offices. */
  columns?: Point[];
  /** How far the white screen round the machines on the roof stands back. */
  screen?: Point[] | number;
  /** A flat roof that reaches out over the walls instead of the screen. */
  brim?: boolean;
  /** Pale gravel on the edge of the roof. */
  pale?: boolean;
  /** Corners with a tall steel fin. */
  fins?: Point[];
}

export function block(m: Model, b: Block, folded: Plates) {
  const top = FOOT + b.rows * ROW;
  const foot = b.foot ?? grow(b.ring, -0.9);
  shopFloor(m, foot);
  m.plate({ y: EDGE, p: b.ring }, SOFFIT);
  m.tower(
    lift(b.ring, [
      [0, EDGE],
      [0, FOOT],
    ]),
    SPANDREL,
    null,
  );
  for (const w of b.walls) offices(m, w, b.rows, folded);
  m.tower(
    lift(b.ring, [
      [0, top],
      [0, top + 1.1],
    ]),
    SPANDREL,
    null,
  );
  if (b.brim) {
    m.tower(
      lift(b.ring, [
        [0, top + 1.1],
        [1.7, top + 1.9],
        [1.8, top + 3.3],
        [1.5, top + 3.35],
        [1.4, top + 2.9],
      ]),
      BRIM,
      ROOF,
    );
  } else {
    m.plate({ y: top + 0.7, p: b.ring }, b.pale ? GRAVEL : ROOF);
    const high = top + 4.2;
    const inner = Array.isArray(b.screen)
      ? b.screen
      : grow(b.ring, -(b.screen ?? 4));
    m.tower(
      [
        { y: top + 0.7, p: inner },
        { y: high, p: inner },
      ],
      SCREEN,
      null,
    );
    m.plate({ y: high - 0.35, p: inner }, ROOF);
  }
  for (const [x, z] of b.fins ?? [])
    m.box([x, EDGE, z], [0.3, top + 1.4 - EDGE, 0.3], FIN, 0.4);
  for (const [x, z] of b.columns ?? []) column(m, x, z, EDGE);
}

/** Round steel column under an overhanging floor. */
export const column = (m: Model, x: number, z: number, high: number) =>
  m.bar(
    [
      [x, 0, z],
      [x, high, z],
    ],
    0.5,
    STEEL,
    10,
  );

/** Barrel-shaped glass roof over an inner court, from a to b. */
export function vault(m: Model, a: Point, b: Point, wide: number, y: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const glass = facade("#c9cbc9", "#56666c", {
    pane: 2.4,
    storey: 2.4,
    band: 0.06,
    pier: 0.06,
    depth: 0.04,
  });
  const arch = (t: number): Point => [
    (-Math.cos(t) * wide) / 2,
    (Math.sin(t) * wide) / 4,
  ];
  m.sheet(
    1,
    8,
    (u, v): Vec => {
      const [s, h] = arch(v * Math.PI);
      const k = u * l;
      return [a[0] + ux * k + uz * s, y + h, a[1] + uz * k - ux * s];
    },
    glass,
    [l, wide * 1.2],
  );
  // White ends.
  for (const p of [a, b])
    m.sheet(
      8,
      1,
      (u, v): Vec => {
        const [s, h] = arch(u * Math.PI);
        return [p[0] + uz * s, y + h * v, p[1] - ux * s];
      },
      paint("#dcdbd6", 0.4),
    );
}

export const line = (ring: Point[], from: number, to: number): Point[] =>
  Array.from(
    { length: ((to - from + ring.length) % ring.length) + 1 },
    (_, k) => ring[(from + k) % ring.length],
  );
