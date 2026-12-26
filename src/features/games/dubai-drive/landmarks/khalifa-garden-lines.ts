// Lines and pieces of the terraces between the Burj Khalifa and the lake. The
// surfaces themselves come from terraces.ts; here they are cut into the courses
// of stone that lie on them, and their edges are asked what lies beyond them.
import { type Terrace, terraceAt, terraces } from "../terraces";
import type { Finish, Model, Vec } from "./coat";
import type { Point } from "./kit";
import { groundAt } from "./lake-ground";
import { PUSH } from "./street-core";

export const surface = (id: string): Terrace => {
  const found = terraces().find((t) => t.id === id);
  if (!found) throw new Error(`No terrace ${id}`);
  return found;
};

/** Corners round a surface with their heights; what lies beyond is on the right. */
export function ringOf({ corners: c }: Terrace): Vec[] {
  const ring: Vec[] = [];
  for (let i = 0; i < c.length; i += 3) ring.push([c[i], c[i + 1], c[i + 2]]);
  return ring;
}

/** The rim of a surface from the corner next to one place to that next to another. */
export function rim(id: string, from: Point, to: Point): Point[] {
  const ring = ringOf(surface(id));
  const n = ring.length;
  const next = ([x, z]: Point) => {
    let [best, at] = [Number.POSITIVE_INFINITY, 0];
    ring.forEach((p, i) => {
      const d = Math.hypot(p[0] - x, p[2] - z);
      if (d < best) [best, at] = [d, i];
    });
    return at;
  };
  const [a, b] = [next(from), next(to)];
  const walk = (step: number) => {
    const list: Point[] = [];
    for (let i = a; ; i = (i + step + n) % n) {
      list.push([ring[i][0], ring[i][2]]);
      if (i === b) return list;
    }
  };
  const long = (p: Point[]) =>
    p.reduce(
      (l, q, i) =>
        i ? l + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0,
      0,
    );
  const [on, back] = [walk(1), walk(-1)];
  return long(on) < long(back) ? on : back;
}

/** A line through the plan that courses of stone follow. */
export class Guide {
  readonly p: Point[];
  private s: number[] = [0];
  readonly l: number;
  constructor(p: Point[]) {
    this.p = p;
    for (let i = 1; i < p.length; i++)
      this.s.push(
        this.s[i - 1] +
          Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]),
      );
    this.l = this.s[p.length - 1];
  }
  /** The place `u` metres along the line and `d` metres to its right. */
  at(u: number, d = 0): Point {
    const { p, s } = this;
    let i = 1;
    while (i < p.length - 1 && s[i] < u) i++;
    const l = s[i] - s[i - 1];
    const [tx, tz] = [(p[i][0] - p[i - 1][0]) / l, (p[i][1] - p[i - 1][1]) / l];
    const t = u - s[i - 1];
    return [p[i - 1][0] + tx * t - tz * d, p[i - 1][1] + tz * t + tx * d];
  }
  /** Metres along the line and to its right; it goes on straight at both ends. */
  place(x: number, z: number): Point {
    const { p, s } = this;
    let best = Number.POSITIVE_INFINITY;
    let at: Point = [0, 0];
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1];
      const l = s[i] - s[i - 1];
      const [tx, tz] = [(p[i][0] - ax) / l, (p[i][1] - az) / l];
      const u = (x - ax) * tx + (z - az) * tz;
      const v = (z - az) * tx - (x - ax) * tz;
      const low = i > 1 ? 0 : Number.NEGATIVE_INFINITY;
      const high = i < p.length - 1 ? l : Number.POSITIVE_INFINITY;
      const w = Math.min(Math.max(u, low), high);
      // Beside a bend the distance is taken from its corner.
      const d = Math.hypot(u - w, v);
      if (d < best) {
        best = d;
        at = [s[i - 1] + w, v < 0 ? -d : d];
      }
    }
    return at;
  }
}

/** A corner with its place in the pattern of the stone. */
export interface Spot {
  p: Vec;
  at: Point;
}
export type Tri = [Spot, Spot, Spot];

const between = (a: Spot, b: Spot, t: number): Spot => ({
  p: a.p.map((v, i) => v + (b.p[i] - v) * t) as Vec,
  at: [a.at[0] + (b.at[0] - a.at[0]) * t, a.at[1] + (b.at[1] - a.at[1]) * t],
});

/** Triangles of a surface, none of their sides longer than `size` metres. */
export function pieces({ corners: c, index }: Terrace, size = 99): Tri[] {
  const spot = (i: number): Spot => ({
    p: [c[i * 3], c[i * 3 + 1], c[i * 3 + 2]],
    at: [c[i * 3], c[i * 3 + 2]],
  });
  const long = (a: Spot, b: Spot) =>
    Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) > size;
  // Sides that are too long are halved, so neighbours still meet corner by corner.
  const cut = ([a, b, d]: Tri): Tri[] => {
    const [ab, bd, da] = [long(a, b), long(b, d), long(d, a)];
    if (!ab && !bd && !da) return [[a, b, d]];
    if (ab && bd && da) {
      const [p, q, r] = [
        between(a, b, 0.5),
        between(b, d, 0.5),
        between(d, a, 0.5),
      ];
      return (
        [
          [a, p, r],
          [p, b, q],
          [r, q, d],
          [p, q, r],
        ] as Tri[]
      ).flatMap(cut);
    }
    if (!ab || (bd && da)) return cut([b, d, a]);
    const p = between(a, b, 0.5);
    if (bd) {
      const q = between(b, d, 0.5);
      return (
        [
          [p, b, q],
          [a, p, q],
          [a, q, d],
        ] as Tri[]
      ).flatMap(cut);
    }
    return (
      [
        [a, p, d],
        [p, b, d],
      ] as Tri[]
    ).flatMap(cut);
  };
  const list: Tri[] = [];
  for (let i = 0; i < index.length; i += 3)
    list.push(...cut([spot(index[i]), spot(index[i + 1]), spot(index[i + 2])]));
  return list;
}

/** The same triangles, marked with their places along and beside a line. */
export const laid = (list: Tri[], guide: Guide, side = 1): Tri[] =>
  list.map(
    (tri) =>
      tri.map(({ p }): Spot => {
        const [s, d] = guide.place(p[0], p[2]);
        return { p, at: [s, d * side] };
      }) as Tri,
  );

/** Cuts triangles where `value` is 0: what lies below, and what lies above. */
export function parted(
  list: Tri[],
  value: (s: Spot) => number,
): [Tri[], Tri[]] {
  const [low, high]: [Tri[], Tri[]] = [[], []];
  for (const tri of list) {
    const v = tri.map(value);
    if (v.every((q) => q <= 1e-6)) low.push(tri);
    else if (v.every((q) => q >= -1e-6)) high.push(tri);
    else {
      const [under, over]: [Spot[], Spot[]] = [[], []];
      tri.forEach((a, i) => {
        const j = (i + 1) % 3;
        (v[i] < 0 ? under : over).push(a);
        if (v[i] < 0 === v[j] < 0) return;
        const m = between(a, tri[j], v[i] / (v[i] - v[j]));
        under.push(m);
        over.push(m);
      });
      for (const [ring, into] of [
        [under, low],
        [over, high],
      ] as const)
        for (let i = 2; i < ring.length; i++)
          into.push([ring[0], ring[i - 1], ring[i]]);
    }
  }
  return [low, high];
}

/** Draws triangles that lie about level, `lift` metres higher. */
export function lay(m: Model, list: Tri[], finish: Finish, lift = 0) {
  if (!list.length) return;
  // Corners that are the same point of the same pattern are drawn once.
  const known = new Map<string, number>();
  const position: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  for (const tri of list)
    for (const { p, at: q } of tri) {
      const key = `${p[0].toFixed(3)},${p[2].toFixed(3)},${q[0].toFixed(3)},${q[1].toFixed(3)}`;
      let k = known.get(key);
      if (k === undefined) {
        k = known.size;
        known.set(key, k);
        position.push(p[0], p[1] + lift, p[2]);
        at.push(q[0], q[1]);
      }
      index.push(k);
    }
  const normal = position.map((_, i) => (i % 3 === 1 ? 1 : 0));
  m[PUSH]({ position, normal, at, index, finish });
}

/** What lies just beyond an edge: another surface, or the ground of the map. */
export function beyond(a: Vec, b: Vec): { y: number; open: boolean } {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
  const [x, z] = [
    (a[0] + b[0]) / 2 - ((b[2] - a[2]) / l) * 0.04,
    (a[2] + b[2]) / 2 + ((b[0] - a[0]) / l) * 0.04,
  ];
  const y = terraceAt(x, z);
  return y === null ? { y: groundAt(x, z), open: true } : { y, open: false };
}
/** The same at one corner, `d` metres out along the way that both edges share. */
export function outside(before: Vec, at: Vec, after: Vec, d = 0.06) {
  const [tx, tz] = [after[0] - before[0], after[2] - before[2]];
  const l = Math.hypot(tx, tz) || 1;
  const [x, z] = [at[0] - (tz / l) * d, at[2] + (tx / l) * d];
  return terraceAt(x, z) ?? groundAt(x, z);
}
