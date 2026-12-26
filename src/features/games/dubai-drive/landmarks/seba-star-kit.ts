// What the body of Marina Star is made of: panels with two joints to a storey, panes
// in their frames, slabs of balconies along a curve and trays before deep loggias.
import { type Finish, facade, lamp, paint, type Vec } from "./coat";
import { Skin, slabs } from "./kg-kit";
import type { Point } from "./kit";
import { pane, type Street } from "./street-kit";
import { faces, near } from "./street-shapes";

/** Height of a storey, and of the band of panels before its slab. */
export const FLOOR = 3.35;
export const BAND = 0.585;
/** Underside of slab `k` above the pavement; storey 0 stands on the ledge over the ramp. */
export const level = (k: number) => 8.07 + (k - 1) * FLOOR;

const PANEL = "#9d9c99";
/** The same panels in the depth of loggias and behind balconies, always in shade. */
const DEEP_PANEL = "#77736b";
const GLASS = "#3b6795";
const FRAME = "#7f7c76";
export const UNDER = paint("#4f493f", 0.05);
const TOP = paint("#8d8981", 0.03);
const CLEAR = { hex: "#a9c9c2", body: 0.24 };

const apart = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const v = ([x, z]: Point, y: number): Vec => [x, y, z];

/** All panels of the house in one piece. Walls run left to right as seen from outside. */
export class Clad {
  private skin = new Skin();
  private shade = new Skin();

  private piece(
    a: Point,
    b: Point,
    y0: number,
    y1: number,
    on: number[],
    skin = this.skin,
  ) {
    skin.quad([v(a, y0), v(b, y0), v(b, y1), v(a, y1)], on);
  }

  /** `deep` for a wall in the shade of a loggia or a balcony. */
  wall(a: Point, b: Point, y0: number, y1: number, deep = false) {
    const l = apart(a, b);
    const n = Math.max(Math.round(l / 1.15), 1);
    const [s, t] = l < 0.9 ? [0.1, 0.9] : [0.7, n + 0.7];
    const up = (y: number) => y - level(1) + 2 * FLOOR;
    this.piece(
      a,
      b,
      y0,
      y1,
      [s, up(y0), t, up(y0), t, up(y1), s, up(y1)],
      deep ? this.shade : this.skin,
    );
  }

  walls(path: Point[], y0: number, y1: number) {
    for (let i = 1; i < path.length; i++)
      this.wall(path[i - 1], path[i], y0, y1);
  }

  /** Front of a slab: upright joints alone, counted from `s` on. */
  band(a: Point, b: Point, y0: number, y1: number, s = 0.6) {
    const t = s + apart(a, b) / 1.7;
    this.piece(a, b, y0, y1, [s, 0.75, t, 0.75, t, 1.35, s, 1.35]);
    return t;
  }

  into(m: Street) {
    this.skin.into(m, slabs(PANEL, BAND / FLOOR, 0.05, FLOOR));
    this.shade.into(m, slabs(DEEP_PANEL, BAND / FLOOR, 0.05, FLOOR));
  }
}

/** Windows, those of one size in one piece, each with a room of its own. */
export class Panes {
  private sizes = new Map<string, { skin: Skin; finish: Finish }>();
  private count = 0;

  /** `n` panes between x0 and x1 metres from a, y0 to y1 above the pavement. */
  piece(
    a: Point,
    b: Point,
    [x0, x1]: Point,
    [y0, y1]: Point,
    n = 1,
    out = 0.015,
  ) {
    const step = (d: number) => Math.max(Math.round(d * 20), 1) / 20;
    const [w, h] = [step((x1 - x0) / n), step(y1 - y0)];
    const key = `${w} ${h} ${n > 1}`;
    const pier = n > 1 ? 0.075 / w : 0;
    const size = this.sizes.get(key) ?? {
      skin: new Skin(),
      finish: facade(n > 1 ? "#bab7b0" : FRAME, GLASS, {
        pane: w,
        storey: h,
        band: 0,
        pier,
        depth: 0.2,
      }),
    };
    this.sizes.set(key, size);
    const l = apart(a, b);
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const p = (x: number, y: number): Vec => [
      a[0] + ux * x - uz * out,
      y,
      a[1] + uz * x + ux * out,
    ];
    const seed = this.count++;
    const [i, j] = [(seed * 7) % 53, (seed * 3) % 31];
    const [s, t] = [i * w + 0.004, (i + n) * w - 0.004];
    const [q, r] = [j * h + 0.004, (j + 1) * h - 0.004];
    size.skin.quad(
      [p(x0, y0), p(x1, y0), p(x1, y1), p(x0, y1)],
      [s, q, t, q, t, r, s, r],
    );
  }

  /** The same on storey `k`, from its band up to `low` metres under the next slab. */
  add(a: Point, b: Point, x: Point, k: number, n = 1, low = 0.02) {
    this.piece(a, b, x, [level(k) + BAND, level(k) + FLOOR - low], n);
  }

  into(m: Street) {
    for (const { skin, finish } of this.sizes.values()) skin.into(m, finish);
  }
}

/** `n` + 1 points on the straight line between two places. */
export const chord = (a: Point, b: Point, n: number) =>
  Array.from(
    { length: n + 1 },
    (_, i): Point => [
      a[0] + ((b[0] - a[0]) * i) / n,
      a[1] + ((b[1] - a[1]) * i) / n,
    ],
  );

/** A long front told by its corners: metres to the north, metres to the east. */
export interface Side {
  /** A place `u` metres along it from left to right, `out` metres before the wall. */
  at(u: number, out?: number): Point;
  run(a: number, b: number): number;
}
/** `way` is 1 where one looks at it from the east, -1 from the west. */
export function side(table: Point[], way: 1 | -1): Side {
  const at = (u: number, out = 0): Point => {
    const n = u * way;
    let i = 1;
    while (i < table.length - 1 && table[i][0] < n) i++;
    const [[a, p], [b, q]] = [table[i - 1], table[i]];
    return [p + ((q - p) * (n - a)) / (b - a) + out * way, -n];
  };
  return { at, run: (a, b) => apart(at(a), at(b)) };
}

/** A flat strip on a wall, x0 to x1 metres from a. */
export function strip(
  m: Street,
  a: Point,
  b: Point,
  [x0, x1]: Point,
  [y0, y1]: Point,
  finish: Finish,
  out = 0.012,
) {
  const l = apart(a, b);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const p = (x: number, y: number): Vec => [
    a[0] + ux * x - uz * out,
    y,
    a[1] + uz * x + ux * out,
  ];
  faces(m, [p(x0, y0), p(x1, y0), p(x1, y1), p(x0, y1)], finish);
}

/** A round lamp or vent of ten corners in the plane of `u` and `w`. */
export function round(
  m: Street,
  at: Vec,
  r: number,
  u: Vec,
  w: Vec,
  f: Finish,
) {
  const p = (i: number): Vec => {
    const [c, s] = [Math.cos(i * 0.6283) * r, Math.sin(i * 0.6283) * r];
    return [
      at[0] + u[0] * c + w[0] * s,
      at[1] + u[1] * c + w[1] * s,
      at[2] + u[2] * c + w[2] * s,
    ];
  };
  const list: Vec[] = [];
  for (let i = 0; i < 4; i++) list.push(p(i), p(i + 1), p(8 - i), p(9 - i));
  faces(m, list, f);
}

/** Lamps in the soffits: most are off by day, their glass is cream. */
const soffitLamp = (m: Street, [x, z]: Point, y: number, k: number) =>
  round(
    m,
    [x, y - 0.012, z],
    0.15,
    [1, 0, 0],
    [0, 0, 1],
    k % 11 === 1 ? lamp("#ffd98c", 1) : paint("#b9b299", 0.5),
  );

export interface Deck {
  /** Rim of the slab and the wall behind it, as many points of each. */
  edge: Point[];
  wall: Point[];
  lamp: Point;
}

/** Slabs `from` to `to` of one column of round balconies with their clear panes. */
export function decks(
  m: Street,
  clad: Clad,
  { edge, wall, lamp: spot }: Deck,
  from: number,
  to: number,
) {
  const n = edge.length - 1;
  const [below, above, brim]: Vec[][] = [[], [], []];
  // The panes stand a hand behind the rim.
  const rail = edge.map((e, i): Point => {
    const l = apart(e, wall[i]) || 1;
    const s = Math.min(0.06 / l, 1);
    return [e[0] + (wall[i][0] - e[0]) * s, e[1] + (wall[i][1] - e[1]) * s];
  });
  for (let k = from; k <= to; k++) {
    const y = level(k);
    let s = 0.55;
    for (let i = 1; i <= n; i++) {
      const [a, b, c, d] = [edge[i - 1], edge[i], wall[i], wall[i - 1]];
      s = clad.band(a, b, y, y + BAND, s);
      below.push(v(d, y), v(c, y), v(b, y), v(a, y));
      above.push(
        v(a, y + 0.36),
        v(b, y + 0.36),
        v(c, y + 0.36),
        v(d, y + 0.36),
      );
      const [p, q] = [rail[i - 1], rail[i]];
      brim.push(v(a, y + BAND), v(b, y + BAND), v(q, y + BAND), v(p, y + BAND));
      const top = y + BAND + 1.14;
      pane(m, [v(p, y + BAND), v(q, y + BAND), v(q, top), v(p, top)], CLEAR);
    }
  }
  faces(m, below, UNDER);
  faces(m, above, TOP);
  faces(m, brim, TOP);
  near(m, () => {
    const edges: Vec[] = [];
    for (let k = from; k <= to; k++) {
      const y = level(k);
      soffitLamp(m, spot, y, k);
      for (let i = 1; i <= n; i++) {
        const [p, q] = [rail[i - 1], rail[i]];
        const t = y + BAND + 1.14;
        edges.push(v(p, t), v(q, t), v(q, t + 0.018), v(p, t + 0.018));
      }
    }
    faces(m, edges, lamp("#dcebe4", 0.12));
  });
}

type Window = [from: number, to: number, panes: number];
export interface Bay {
  /** Storeys that stand open; the others have their windows in the front. */
  open: (k: number) => boolean;
  windows: Window[];
  shut?: (k: number) => Window[];
  /** The highest storey of the bay. */
  last?: number;
}

/** How far a tray stands out, and how deep the room behind it is. */
const [OUT, DEEP] = [0.53, 1.35];

/** A column of loggias with trays before them, from u0 to u1 along a side. */
export function trays(
  m: Street,
  clad: Clad,
  panes: Panes,
  s: Side,
  [u0, u1]: Point,
  { open, windows, shut, last = 24 }: Bay,
) {
  const [a, b] = [s.at(u0), s.at(u1)];
  const [c, d] = [s.at(u0, -DEEP), s.at(u1, -DEEP)];
  const [e, f] = [s.at(u0, OUT), s.at(u1, OUT)];
  const [low, top] = [level(0), level(last + 1)];
  clad.wall(c, d, low, top, true);
  clad.wall(a, c, low, top, true);
  clad.wall(d, b, low, top, true);
  const [below, above]: Vec[][] = [[], []];
  const spots: [Point, number][] = [];
  for (let k = 0; k <= last + 1; k++) {
    const y = level(k);
    const free = k <= last && open(k);
    if (k <= last && !free) {
      clad.wall(a, b, y, y + FLOOR);
      for (const [x0, x1, n] of shut?.(k) ?? [])
        panes.add(a, b, [x0, x1], k, n);
    }
    // Over an open storey lies a soffit even where the next one is shut.
    if (!free && !open(k - 1)) continue;
    const [p, q] = free || k > last ? [e, f] : [a, b];
    below.push(v(c, y), v(d, y), v(q, y), v(p, y));
    spots.push([[(c[0] + q[0]) / 2, (c[1] + q[1]) / 2], k]);
    if (!free && k <= last) continue;
    above.push(v(p, y + 0.4), v(q, y + 0.4), v(d, y + 0.4), v(c, y + 0.4));
    clad.band(a, e, y, y + BAND, 0.2);
    clad.band(e, f, y, y + BAND);
    clad.band(f, b, y, y + BAND, 0.2);
    if (k > last) continue;
    for (const [x0, x1, n] of windows) panes.add(c, d, [x0, x1], k, n, 0.28);
    const [g, h] = [s.at(u0 + 0.05, OUT - 0.05), s.at(u1 - 0.05, OUT - 0.05)];
    const [i, j] = [s.at(u0 + 0.05), s.at(u1 - 0.05)];
    const [y0, y1] = [y + 0.4, y + BAND + 1.1];
    for (const [t, w] of [
      [i, g],
      [g, h],
      [h, j],
    ])
      pane(m, [v(t, y0), v(w, y0), v(w, y1), v(t, y1)], CLEAR);
  }
  faces(m, below, UNDER);
  faces(m, above, TOP);
  near(m, () => {
    for (const [at, k] of spots) soffitLamp(m, at, level(k), k);
  });
}
