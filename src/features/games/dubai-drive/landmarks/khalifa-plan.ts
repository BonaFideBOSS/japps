// Plan of the Burj Khalifa: three equal wings round an axis, each a row of bays
// that bow out between cusps and end in a point. Measured with solved cameras on
// street views, an aerial view and walks of December 2026, to about half a metre.
// Heights are metres above the zero of the map.
import type { Point } from "./kit";

export type Wing = "south" | "west" | "north";
export const WINGS: Wing[] = ["south", "west", "north"];
/** Middle of the tower, metres east and south of the zero of the map. */
export const AXIS: Point = [-22, -2];
const TURN: Record<Wing, number> = { south: 96.6, west: 216.6, north: -23.4 };

const turned = (degrees: number): Point => {
  const t = (degrees * Math.PI) / 180;
  return [Math.cos(t), Math.sin(t)];
};

/** Place `a` metres out along a wing and `w` to the left of its middle line. */
export function wingAt(wing: Wing, a: number, w: number): Point {
  const [x, z] = turned(TURN[wing]);
  return [AXIS[0] + a * x + w * z, AXIS[1] + a * z - w * x];
}

/**
 * Ground before the three entrances: the plaza of terraces.ts, and the map's own
 * ground on the other sides. In reality those lie one and two storeys higher.
 */
export const FLOOR = { lake: 4.87, hotel: 2.4, town: 2.3 };

/** The way from the axis to an entry drum, between two wings, and `d` metres out. */
export function drumAt(degrees: number, d: number, side = 0): Point {
  const [x, z] = turned(degrees);
  return [AXIS[0] + d * x - side * z, AXIS[1] + d * z + side * x];
}

/**
 * Arc from one place to the next in `n` equal steps; it bows `sag` metres to the
 * right of the way.
 */
export function bow(from: Point, to: Point, sag: number, n: number): Point[] {
  const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
  const l = Math.hypot(dx, dz);
  if (!sag || n < 2)
    return Array.from({ length: n + 1 }, (_, i) => [
      from[0] + (dx * i) / n,
      from[1] + (dz * i) / n,
    ]);
  const r = (l * l) / 8 / sag + sag / 2;
  const half = Math.asin(Math.min(l / 2 / r, 1));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = half * ((2 * i) / n - 1);
    const [u, h] = [0.5 + (Math.sin(t) * r) / l, r * Math.cos(t) - r + sag];
    return [from[0] + dx * u - (dz / l) * h, from[1] + dz * u + (dx / l) * h];
  });
}

/** Length of the arc over a chord of `l` metres. */
const arcLength = (l: number, sag: number) => {
  if (!sag) return l;
  const r = (l * l) / 8 / sag + sag / 2;
  return 2 * r * Math.asin(Math.min(l / 2 / r, 1));
};

/** One side of a wing from its point inwards, along it and beside its middle. */
export interface Leaf {
  cusps: Point[];
  /** How far the wall between two cusps bows out. */
  sags: number[];
}

/** The podium: three terraces, each shorter and slimmer than the one below. */
export const LOW: Leaf = {
  cusps: [
    [93.9, 0],
    [54.5, 14.4],
    [30.5, 14.9],
    [9.2, 15.95],
  ],
  sags: [4, 1.2, 0.7],
};
export const MIDDLE: Leaf = {
  cusps: [
    [74.4, 0],
    [43, 11.3],
    [20.7, 13.6],
    [8.4, 14.6],
  ],
  sags: [4.6, 1.3, 0.5],
};
export const HIGH: Leaf = {
  cusps: [
    [64.8, 0],
    [47.4, 8.3],
  ],
  sags: [3.3],
};

/** Cusps between the bays of the shaft, from the core outwards. */
export const VALLEYS: Point[] = [
  [12.2, 12.72],
  [20.7, 11.44],
  [29.4, 10.24],
  [38.4, 9.17],
];
/** How far a bay bows out, how far a wing reaches beyond its last cusp. */
export const BAY = { sag: 1.46, tip: 15.04, round: 4.32 };

/** A row of flat panes; its outside lies on the right of the way. */
export class Front {
  /** Joints between the panes. */
  readonly p: Point[];
  /** The way out at every joint; a little longer where the wall bends. */
  readonly out: Point[];
  /** Numbers of the joints where two bays meet. */
  readonly cusps: number[] = [];

  constructor(bays: Point[][]) {
    this.p = [];
    for (const bay of bays) {
      if (this.p.length) this.cusps.push(this.p.length - 1);
      this.p.push(...(this.p.length ? bay.slice(1) : bay));
    }
    const { p } = this;
    const face = (i: number): Point => {
      const [a, b] = [p[i], p[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
    };
    this.out = p.map((_, i) => {
      const a = face(Math.max(i - 1, 0));
      const b = face(Math.min(i, p.length - 2));
      const k = 1 / Math.max(1 + a[0] * b[0] + a[1] * b[1], 0.8);
      return [(a[0] + b[0]) * k, (a[1] + b[1]) * k];
    });
  }

  get count() {
    return this.p.length - 1;
  }
  /** Joint `i`, `d` metres before the wall. */
  at(i: number, d = 0): Point {
    const [p, n] = [this.p[i], this.out[i]];
    return [p[0] + n[0] * d, p[1] + n[1] * d];
  }
  /** The whole line, `d` metres before the wall. */
  line(d = 0): Point[] {
    return this.p.map((_, i) => this.at(i, d));
  }
}

/** Panes about `pane` metres wide along an arc. */
export const panes = (from: Point, to: Point, sag: number, pane: number) =>
  bow(
    from,
    to,
    sag,
    Math.max(
      Math.round(
        arcLength(Math.hypot(to[0] - from[0], to[1] - from[1]), sag) / pane,
      ),
      1,
    ),
  );

/**
 * One side of a wing: 1 is the left one as seen from the axis, which runs from
 * the point inwards; -1 runs from the root to the point.
 */
export function sideOf(wing: Wing, leaf: Leaf, side: 1 | -1, pane: number) {
  const at = leaf.cusps.map(([a, w]) => wingAt(wing, a, w * side));
  const bays = leaf.sags.map((sag, i) =>
    side > 0
      ? panes(at[i], at[i + 1], sag, pane)
      : panes(at[i + 1], at[i], sag, pane),
  );
  return new Front(side > 0 ? bays : bays.reverse());
}
