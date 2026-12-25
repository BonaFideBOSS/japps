// The two houses beside the Burj Khalifa are built alike: tall panes between
// slender uprights, and at every floor a broad slatted eave. Its edges run on
// past the corners of the house until they meet, so it ends in long points.
import {
  chrome,
  type Finish,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { quads, Way } from "./lake-kit";

export const BLACK = chrome("#434347");
export const SILVER = metal("#bdbdb6", 0.16);
export const WHITE = paint("#d0cec4", 0.22);
export const GREY = metal("#8f959a", 0.12);
/** Pale bronze slats: light above, dark brown from below. */
export const EAVE = {
  top: louvres("#d9d2bf", 1.5, 0.1),
  under: louvres("#625b4c", 1.5, 0.1),
  edge: metal("#a29a87", 0.14),
  gap: paint("#4a4a44"),
};
export const LINE = lamp("#eef1f0", 0.75);

/** Points of a flat bow from `a` to `b`, `rise` metres to its right in the middle. */
export function bow(a: Point, b: Point, rise: number, n = 14): Point[] {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dz);
  const h = Math.abs(rise);
  const r = (l * l * 0.25 + h * h) / (2 * h);
  return Array.from({ length: n + 1 }, (_, i): Point => {
    const t = i / n;
    const s = (t - 0.5) * l;
    const k = ((Math.sqrt(r * r - s * s) - (r - h)) * Math.sign(rise)) / l;
    return [a[0] + dx * t - dz * k, a[1] + dz * t + dx * k];
  });
}

/** Heights are metres above the lake, as measured on the pictures. */
export type Span = [number, number];

const up = ([x, z]: Point, y: number): Vec => [x, y, z];
const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Sides of a plan, corner to corner, each with its outside on the right. */
export class Sides {
  readonly ways: Way[];
  /** Panes along each side; every one is `pane` metres wide or nearly so. */
  readonly count: number[];
  readonly pane: number;

  constructor(sides: Point[][], pane = 1.5) {
    this.pane = pane;
    this.ways = sides.map((s) => new Way(s));
    this.count = this.ways.map((w) => Math.round(w.l / pane));
  }

  /** Where the lines `d` metres outside two sides meet. */
  private corner(i: number, d: number): Point {
    const n = this.ways.length;
    const [a, b] = [this.ways[(i + n) % n], this.ways[(i + 1) % n]];
    const [s, t] = [a.along(a.l), b.along(0)];
    const p = b.at(0);
    const k = d / (1 + s[0] * t[0] + s[1] * t[1]);
    return [p[0] - (s[1] + t[1]) * k, p[1] + (s[0] + t[0]) * k];
  }

  /** Every `skip`th joint of side `i`, `d` metres outside, corners included. */
  line(i: number, d: number, skip = 1): Point[] {
    const [w, n] = [this.ways[i], this.count[i]];
    const list: Point[] = [this.corner(i - 1, d)];
    for (let k = skip; k < n; k += skip) list.push(w.at((k / n) * w.l, d));
    return [...list, this.corner(i, d)];
  }

  /** The outline `d` metres outside the house. */
  ring(d: number, skip = 2): Point[] {
    return this.ways.flatMap((_, i) => this.line(i, d, skip).slice(0, -1));
  }

  /** Number of the joint behind each point of `line`. */
  joints(i: number, skip = 1) {
    const n = this.count[i];
    const list = [0];
    for (let k = skip; k < n; k += skip) list.push(k);
    return [...list, n];
  }

  /** Wall over some panes of a side; the pattern starts anew at every joint. */
  wall(
    m: Model,
    i: number,
    d: number,
    [y0, y1]: Span,
    look: Finish,
    {
      skip = 2,
      from = 0,
      to = this.count[i],
      zero = y0,
    }: { skip?: number; from?: number; to?: number; zero?: number } = {},
  ) {
    const [line, joints] = [this.line(i, d), this.joints(i)];
    const corners: Vec[] = [];
    const at: Point[] = [];
    for (let k = from; k < to; ) {
      // Steps end where the wall does, so a gap for a door stays exact.
      const next = Math.min(k + skip - (k % skip), to);
      const [a, b] = [line[k], line[next]];
      corners.push(up(a, y0), up(b, y0), up(b, y1), up(a, y1));
      const [u, v] = [joints[k] * this.pane, joints[next] * this.pane];
      at.push([u, y0 - zero], [v, y0 - zero], [v, y1 - zero], [u, y1 - zero]);
      k = next;
    }
    quads(m, corners, at, look);
  }

  /** Level strip from `d0` to `d1` metres outside, seen from above or below. */
  strip(
    m: Model,
    i: number,
    [d0, d1]: Span,
    y: number,
    look: Finish,
    down = false,
    [from, to]: Span = [0, this.count[i]],
  ) {
    const [a, b] = [this.line(i, d0), this.line(i, d1)];
    const corners: Vec[] = [];
    const at: Point[] = [];
    for (let k = from; k < to; ) {
      const next = Math.min(k + 2 - (k % 2), to);
      const q = [a[k], b[k], b[next], a[next]].map((p) => up(p, y));
      const [u, v] = [k * this.pane, next * this.pane];
      const w: Point[] = [
        [u, d0],
        [u, d1],
        [v, d1],
        [v, d0],
      ];
      corners.push(...(down ? q.reverse() : q));
      at.push(...(down ? w.reverse() : w));
      k = next;
    }
    quads(m, corners, at, look, [0, down ? -1 : 1, 0]);
  }

  /** Slatted eave with a bright edge; close by its panels show their gaps. */
  eave(
    m: Model,
    i: number,
    [d0, d1]: Span,
    y: number,
    { top, under, edge, gap }: Record<"top" | "under" | "edge" | "gap", Finish>,
    { thick = 0.13, span = [0, this.count[i]] as Span, gaps = true } = {},
  ) {
    const [from, to] = span;
    this.strip(m, i, [d0, d1], y + thick, top, false, span);
    this.strip(m, i, [d0, d1], y, under, true, span);
    this.wall(m, i, d1, [y, y + thick], edge, { from, to });
    if (!gaps) return;
    const was = m.fine;
    m.fine = true;
    const [a, b] = [this.line(i, d0), this.line(i, d1)];
    const w = this.ways[i];
    const corners: Vec[] = [];
    for (let k = Math.max(from, 1); k < Math.min(to, this.count[i]); k++) {
      const t = w.along((k / this.count[i]) * w.l);
      const half: Point = [t[0] * 0.028, t[1] * 0.028];
      const o = mix(a[k], b[k], 1.006);
      const p = (q: Point, s: number, h: number): Vec => [
        q[0] + half[0] * s,
        y + h,
        q[1] + half[1] * s,
      ];
      const h = thick + 0.012;
      corners.push(p(a[k], -1, h), p(o, -1, h), p(o, 1, h), p(a[k], 1, h));
      corners.push(p(o, -1, -0.012), p(o, 1, -0.012), p(o, 1, h), p(o, -1, h));
    }
    const at = corners.map((): Point => [0, 0]);
    quads(m, corners, at, gap);
    m.fine = was;
  }

  /** Flat uprights at the joints, `wide` across, from `d0` out to `d1`. */
  fins(
    m: Model,
    i: number,
    [d0, d1]: Span,
    [y0, y1]: Span,
    wide: number,
    look: Finish,
    {
      from = 0,
      to = this.count[i] + 1,
      every = 1,
      skipped = (_: number): boolean => false,
    } = {},
  ) {
    const w = this.ways[i];
    const corners: Vec[] = [];
    for (let k = from; k < to; k += every) {
      if (skipped(k)) continue;
      const u = (k / this.count[i]) * w.l;
      const t = w.along(u);
      const [a, b] = [w.at(u, d0), w.at(u, d1)];
      const p = (q: Point, s: number, y: number): Vec => [
        q[0] + (t[0] * wide * s) / 2,
        y,
        q[1] + (t[1] * wide * s) / 2,
      ];
      corners.push(
        ...[p(b, -1, y0), p(b, 1, y0), p(b, 1, y1), p(b, -1, y1)],
        ...[p(a, -1, y0), p(b, -1, y0), p(b, -1, y1), p(a, -1, y1)],
        ...[p(b, 1, y0), p(a, 1, y0), p(a, 1, y1), p(b, 1, y1)],
      );
    }
    const at = corners.map(([x, y, z]): Point => [x + z, y]);
    quads(m, corners, at, look);
  }

  /**
   * Bright upright streaks where single panes catch the sky: `pick` gives the
   * part of a pane that shines, or nothing.
   */
  streaks(
    m: Model,
    i: number,
    d: number,
    [y0, y1]: Span,
    look: Finish,
    pick: (k: number) => Span | null,
    [from, to]: Span = [0, this.count[i]],
  ) {
    const line = this.line(i, d);
    const corners: Vec[] = [];
    for (let k = from; k < to; k++) {
      const part = pick(k);
      if (!part) continue;
      const [a, b] = part.map((t) => mix(line[k], line[k + 1], t));
      corners.push(up(a, y0), up(b, y0), up(b, y1), up(a, y1));
    }
    const at = corners.map(([x, y, z]): Point => [x + z, y]);
    quads(m, corners, at, look);
  }

  /** Thin lines of light in a wall: side, height, first and last joint. */
  lines(m: Model, rows: [number, number, number, number][]) {
    const was = m.fine;
    m.fine = true;
    for (const [i, y, from, to] of rows)
      this.wall(m, i, 0.015, [y, y + 0.07], LINE, { from, to });
    m.fine = was;
  }

  /** Arms that carry an eave: deep at the house, thin where they peep out. */
  arms(
    m: Model,
    i: number,
    [d0, d1]: Span,
    y: number,
    look: Finish,
    deep = 0.2,
    wide = 0.05,
  ) {
    const w = this.ways[i];
    const corners: Vec[] = [];
    for (let k = 1; k < this.count[i]; k++) {
      const u = (k / this.count[i]) * w.l;
      const t = w.along(u);
      const [a, b] = [w.at(u, d0), w.at(u, d1)];
      const p = (q: Point, s: number, h: number): Vec => [
        q[0] + (t[0] * wide * s) / 2,
        h,
        q[1] + (t[1] * wide * s) / 2,
      ];
      const [low, tip] = [y - deep, y - 0.03];
      corners.push(
        ...[p(a, -1, low), p(b, -1, tip), p(b, -1, y), p(a, -1, y)],
        ...[p(b, 1, tip), p(a, 1, low), p(a, 1, y), p(b, 1, y)],
        ...[p(a, 1, low), p(b, 1, tip), p(b, -1, tip), p(a, -1, low)],
        ...[p(b, -1, tip), p(b, 1, tip), p(b, 1, y), p(b, -1, y)],
      );
    }
    const at = corners.map(([x, h, z]): Point => [x + z, h]);
    quads(m, corners, at, look);
  }
}
