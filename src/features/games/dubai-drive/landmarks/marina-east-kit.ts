// Building blocks for the towers between Dubai Marina and Sheikh Zayed Road.
// A building stands on its mapped outline; every wall is a row of bays written
// as a line such as "p1 b4 g2": the letter names the bay, the number its share.
import {
  type Finish,
  facade,
  grow,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  tile,
  type Vec,
  weave,
} from "./coat";
import { bow, boxy, Faces, panel, wall } from "./jlt-kit";
import type { Point } from "./kit";
import {
  type Bay,
  blank,
  decks,
  type Look,
  type Place,
  ROOF,
  type Slab,
  windows,
} from "./marina-west-kit";

export interface Kind extends Omit<Bay, "w"> {
  /** Glass or bars before every opening of a recessed balcony. */
  rail?: Finish;
}
export type Kinds = Record<string, Kind>;

const DOWN = -2.5;

/** Bays from "p1 b4 g2": letter of the kind and share of the wall. */
const row = (plan: string, kinds: Kinds) =>
  plan.split(" ").map((word) => ({
    w: Number(word.slice(1)) || 1,
    ...kinds[word[0]],
  }));

/** A recessed balcony behind a solid front `band` of a storey high. */
export const loggia = (
  hex: string,
  {
    band = 0.34,
    inside = "#4a4a46",
    pier = 0.04,
    pane = 100,
    depth = 1.5,
  } = {},
): Look => windows(hex, inside, pane, band, pier, depth);
/** Panes of glass between slim frames. */
export const curtain = (
  frame: string,
  glass: string,
  { pane = 1.5, band = 0.1, pier = 0.05, depth = 0.08 } = {},
): Look => windows(frame, glass, pane, band, pier, depth);
/** Pierced screens and lattices. */
export const screen =
  (hex: string, gap: string, size: number, glow = 0): Look =>
  () =>
    weave(hex, gap, size, glow);

export const BLUE = metal("#4d7f9c");
export const TEAL = metal("#527573");
export const CLEAR = metal("#93a9ae");
export const STEEL = metal("#b9bec1");
export const DARK = paint("#26292c");
export const WARM = lamp("#ffd9a0", 0.9);

/** Openings of shops with lit rooms behind them. */
export const shops = (hex: string, storey: number): Finish =>
  facade(hex, "#7d8a86", {
    pane: 3.2,
    storey,
    band: 0.05,
    pier: 0.1,
    depth: 0.35,
  });

export class House {
  readonly place: Place;
  readonly m: Model;
  readonly ring: Point[];
  private kinds: Kinds;
  private storey: number;
  private trim: Finish;

  constructor(
    place: Place,
    ring: Point[],
    storey: number,
    trim: Finish,
    kinds: Kinds = {},
  ) {
    this.place = place;
    this.m = place.m;
    this.ring = ring;
    this.storey = storey;
    this.trim = trim;
    this.kinds = kinds;
  }

  corners(k: number): [Point, Point] {
    const n = this.ring.length;
    return [this.ring[k % n], this.ring[(k + 1) % n]];
  }

  /** Works in front of wall k: x along it from its middle, z away from it. */
  on(k: number, build: (m: Model, wide: number) => void) {
    const [a, b] = this.place.ring(this.corners(k));
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    this.m.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, turn, () =>
      build(this.m, l),
    );
    return this;
  }

  /** One wall between two heights; `at` shares of its length limit it. */
  wall(
    k: number,
    plan: string,
    y0: number,
    y1: number,
    { at = [0, 1], out = 0 }: { at?: Point; out?: number } = {},
  ) {
    const [a, b] = this.corners(k);
    const mix = (t: number): Point => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
    ];
    const [p, q] = at.map(mix);
    const bays = row(plan, this.kinds);
    this.place.wall(p, q, y0, y1, this.storey, bays, this.trim, out);
    const railed = bays.some((bay) => bay.rail);
    if (!railed) return this;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const sum = bays.reduce((s, bay) => s + bay.w, 0);
    const all = Math.hypot(b[0] - a[0], b[1] - a[1]);
    this.on(k, (m) => {
      m.fine = true;
      let x = -all / 2 + at[0] * all;
      for (const bay of bays) {
        const w = (bay.w / sum) * l;
        if (bay.rail) {
          const f = new Faces();
          const z = (bay.out ?? 0) + out + 0.04;
          const [lo = y0, hi = y1] = bay.y ?? [];
          for (let y = lo; y < hi - 1; y += this.storey)
            f.band(
              [
                [x, z],
                [x + w, z],
              ],
              y + 0.15,
              y + 1.15,
            );
          f.into(m, bay.rail);
        }
        x += w;
      }
      m.fine = false;
    });
    return this;
  }

  /** All walls in the order of the outline, and the roof. */
  walls(plans: string[], y0: number, y1: number, lid: Finish | null = ROOF) {
    this.ring.forEach((_, k) => {
      const plan = plans[k % plans.length];
      if (plan) this.wall(k, plan, y0, y1);
    });
    if (lid) this.m.plate({ y: y1 - 0.9, p: this.place.ring(this.ring) }, lid);
    return this;
  }

  /** Plain body with one finish, from below the ground when `y0` is 0. */
  body(y0: number, y1: number, look: Finish, lid: Finish = ROOF, out = 0) {
    this.place.solid(out ? grow(this.ring, out) : this.ring, y0, y1, look, lid);
    return this;
  }

  /** Every wall in one pattern, whole panes on each, floors counted from y0. */
  wrap(y0: number, y1: number, look: Look, lid: Finish | null = ROOF) {
    this.ring.forEach((_, k) => {
      const [a, b] = this.corners(k);
      this.place.wall(a, b, y0, y1, this.storey, [{ w: 1, look }], this.trim);
    });
    if (lid) this.m.plate({ y: y1 - 0.9, p: this.place.ring(this.ring) }, lid);
    return this;
  }

  /** Outline from corner i to corner j, for `curved`. */
  path(i: number, j: number): Point[] {
    const n = this.ring.length;
    const count = (j - i + n) % n || n;
    return Array.from({ length: count + 1 }, (_, k) => this.ring[(i + k) % n]);
  }

  /** Cornice, canopy or belt around the outline. */
  belt(y0: number, y1: number, out: number, finish = this.trim) {
    this.place.rim(this.ring, y0, y1, out, finish);
    return this;
  }

  /** Thin floor edges all around, seen up close. */
  edges(y0: number, y1: number, out: number, thick = 0.3, finish = this.trim) {
    const p = this.place.ring(this.ring);
    const path = [...grow(p, out), grow(p, out)[0]];
    this.m.fine = true;
    const f = new Faces();
    for (let y = y0; y < y1; y += this.storey)
      f.band(path, y - thick / 2, y + thick / 2);
    f.into(this.m, finish);
    this.m.fine = false;
    return this;
  }

  sign(
    k: number,
    right: number,
    y: number,
    text: string,
    high: number,
    color = "#2b2e31",
    glow = false,
    out = 0.2,
  ) {
    const [a, b] = this.corners(k);
    // Counted from the middle of the wall, like everything else here.
    const middle = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
    this.place.sign(a, b, middle + right, y, text, high, color, glow, out);
    return this;
  }

  /** Shops along wall k with a fascia, and boards in several colours. */
  shopfront(k: number, y1: number, hex: string, boards: string[] = []) {
    return this.on(k, (m, l) => {
      panel(
        m,
        -l / 2 + 0.6,
        l / 2 - 0.6,
        0,
        y1 - 1.3,
        0.05,
        shops(hex, y1 - 1.3),
      );
      boards.forEach((board, i) => {
        const w = (l - 2) / boards.length;
        if (board)
          m.box(
            [-l / 2 + 1 + w * (i + 0.5), y1 - 1.25, 0.12],
            [w - 0.5, 1.05, 0.24],
            paint(board, 0.55),
          );
      });
    });
  }
}

/** The same line with corners spaced evenly along it. */
export function evenly(path: Point[], steps: number): Point[] {
  const far = [0];
  path.forEach((q, i) => {
    if (i)
      far.push(
        far[i - 1] + Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]),
      );
  });
  return Array.from({ length: steps + 1 }, (_, k): Point => {
    const at = (far[far.length - 1] * k) / steps;
    let i = 1;
    while (i < far.length - 1 && far[i] < at) i++;
    const t = (at - far[i - 1]) / (far[i] - far[i - 1] || 1);
    const [a, b] = [path[i - 1], path[i]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
}

/** A curved wall in one pattern along points seen from left to right. */
export function curved(
  place: Place,
  path: Point[],
  y0: number,
  y1: number,
  storey: number,
  look: Look,
  slab?: Slab,
) {
  const p = place.ring(path);
  let l = 0;
  p.forEach((q, i) => {
    if (i) l += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]);
  });
  wall(place.m, p, y0, y1, look(l, storey));
  if (!slab) return;
  const heights: number[] = [];
  const step = storey * (slab.every ?? 1);
  for (
    let y = y0 + storey * (slab.from ?? 1);
    y < (slab.to ?? y1) - 1;
    y += step
  )
    heights.push(y);
  const n = p.length - 1;
  const out = p.map(([x, z], i): Point => {
    const [a, b] = [p[Math.max(i - 1, 0)], p[Math.min(i + 1, n)]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [
      x - ((b[1] - a[1]) / d) * slab.out,
      z + ((b[0] - a[0]) / d) * slab.out,
    ];
  });
  place.m.fine = true;
  decks(place.m, [p[0], ...out, p[n]], heights, slab);
  place.m.fine = false;
}

/** Water of a pool on a deck y metres high, in a pale rim. */
export function pool(place: Place, shape: Point[], y: number) {
  const p = place.ring(shape);
  place.m.plate({ y: y + 0.12, p: grow(p, 0.5) }, paint("#d8d2c4"));
  place.m.plate({ y: y + 0.16, p }, tile("#3fa3c4", 0.5));
}

/** Fence of painted sheets round a building site. */
export function hoarding(place: Place, ring: Point[], hex: string) {
  const p = place.ring(ring);
  const levels = [-0.8, 2.5].map((y) => ({ y, p }));
  place.m.tower(levels, louvres(hex, 2.4, 2.4, 0), null);
  place.m.tower(
    [
      { y: 2.4, p: grow(p, 0.06) },
      { y: 2.6, p: grow(p, 0.06) },
    ],
    paint("#d9dcdd"),
    null,
  );
}

/** Points on an arc from a to b that swells `out` to its outer side. */
export function arc(a: Point, b: Point, out: number, steps = 10): Point[] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return bow(0, l, out, steps).map(([x, z]) => [
    a[0] + ux * x - uz * z,
    a[1] + uz * x + ux * z,
  ]);
}

/** Flat frame around an opening, x0 to x1 and y0 to y1, standing out by z. */
export function frame(
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  thick: number,
  z: number,
  finish: Finish,
  back = 0,
) {
  const d = z - back;
  for (const [x, y, w, h] of [
    [x0 + thick / 2, y0, thick, y1 - y0],
    [x1 - thick / 2, y0, thick, y1 - y0],
    [(x0 + x1) / 2, y1 - thick, x1 - x0, thick],
  ])
    m.box([x, y, back + d / 2], [w, h, d], finish);
}

/** Slats of a pergola or a louvred roof between two corners. */
export function slats(
  m: Model,
  [x0, x1]: Point,
  y: number,
  [z0, z1]: Point,
  step: number,
  finish: Finish,
) {
  const f = new Faces();
  for (let x = x0; x <= x1; x += step)
    f.quad(
      [x, y, z1],
      [x + step * 0.4, y, z1],
      [x + step * 0.4, y, z0],
      [x, y, z0],
    ).band(
      [
        [x, z1],
        [x + step * 0.4, z1],
      ],
      y - 0.25,
      y,
    );
  f.into(m, finish);
}

/** Glass doors under a flat canopy in a wall at z = 0. */
export function door(
  m: Model,
  x: number,
  wide: number,
  high: number,
  finish: Finish,
  reach = 3,
) {
  panel(
    m,
    x - wide / 2,
    x + wide / 2,
    0,
    high,
    0.1,
    facade("#33383a", "#6c7a78", {
      pane: 1.5,
      storey: high,
      band: 0.03,
      pier: 0.06,
      depth: 0.12,
    }),
  );
  new Faces()
    .slab(
      boxy(x - wide / 2 - 0.8, x + wide / 2 + 0.8, reach),
      high,
      high + 0.5,
      true,
    )
    .into(m, finish);
  m.box([x, high - 0.08, reach / 2], [wide - 1, 0.06, 0.3], WARM);
}

export type { Vec };
export { blank, DOWN, type Look, windows };
