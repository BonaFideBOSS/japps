// Walls with real openings for houses one walks past: windows set back in their
// reveals, loggias with a room behind the glass, tiles with straight joints. All in
// the plane of one wall, x metres from its left end as seen from outside, y up.
import { type Finish, facade, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { pane, type Street } from "./street-kit";
import { block, faces, frontOf, near, raw, rod } from "./street-shapes";

/** A part of a wall: left, foot, right, top. */
export type Rect = [x0: number, y0: number, x1: number, y1: number];

const rgb = (hex: string) => {
  const v = Number.parseInt(hex.slice(1), 16);
  return [v >> 16, (v >> 8) & 255, v & 255];
};
/** Tiles or panels of w by h metres hung on a wall with thin straight joints. */
export const hung = (
  hex: string,
  w: number,
  h: number,
  glow = 0.03,
): Finish => ({
  color: [...rgb(hex), 6],
  tint: [...rgb(hex), Math.round(glow * 255)],
  grid: [Math.round(w * 20), Math.round(h * 20), 255, 0],
});

/** One pane or a wall of panes `w` by `h` metres, glass a hand behind its face. */
export const glazing = (
  glass: string,
  w = 1.2,
  h = 1.6,
  frame = "#4a4f52",
  line = 0,
) =>
  facade(frame, glass, {
    pane: w,
    storey: h,
    band: line,
    pier: line,
    depth: 0.05,
  });

export const TUBE = metal("#c2c5c4", 0.08);

export interface Opening {
  /** Metres the glass or the room lies behind the wall. */
  deep?: number;
  glass?: string;
  frame?: string;
  /** Bars at these shares of the width, and of the height. */
  bars?: number[];
  rows?: number[];
  /** Colour of the reveal; that of the wall where it is left out. */
  side?: string;
}

export class Front {
  readonly m: Street;
  readonly wide: number;
  private seed = 0;

  constructor(m: Street, wide: number) {
    this.m = m;
    this.wide = wide;
  }

  /** A flat piece with openings cut out; the pattern counts from `from`. */
  wall(
    [x0, y0, x1, y1]: Rect,
    finish: Finish,
    holes: Rect[] = [],
    z = 0,
    from: Point = [0, 0],
  ) {
    const inside = holes
      .map(
        ([a, b, c, d]): Rect => [
          Math.max(a, x0),
          Math.max(b, y0),
          Math.min(c, x1),
          Math.min(d, y1),
        ],
      )
      .filter(([a, b, c, d]) => c - a > 0.001 && d - b > 0.001);
    const cuts = (i: 0 | 1) =>
      [
        ...new Set(
          [
            i ? y0 : x0,
            i ? y1 : x1,
            ...inside.flatMap((h) => [h[i], h[i + 2]]),
          ].map((v) => Math.round(v * 1e4) / 1e4),
        ),
      ].sort((a, b) => a - b);
    const [xs, ys] = [cuts(0), cuts(1)];
    const position: number[] = [];
    const at: number[] = [];
    const index: number[] = [];
    // Runs of free cells of one row become one piece; equal rows are joined.
    let open: { a: number; b: number; y: number }[] = [];
    const close = (runs: typeof open, top: number) => {
      for (const { a, b, y } of runs) {
        const k = position.length / 3;
        for (const [x, h] of [
          [a, y],
          [b, y],
          [b, top],
          [a, top],
        ]) {
          position.push(x, h, z);
          at.push(x - from[0], h - from[1]);
        }
        index.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
    };
    for (let j = 1; j < ys.length; j++) {
      const mid = (ys[j] + ys[j - 1]) / 2;
      const runs: typeof open = [];
      for (let i = 1; i < xs.length; i++) {
        const x = (xs[i] + xs[i - 1]) / 2;
        const free = !inside.some(
          ([a, b, c, d]) => x > a && x < c && mid > b && mid < d,
        );
        const last = runs[runs.length - 1];
        if (!free) continue;
        if (last && last.b === xs[i - 1]) last.b = xs[i];
        else runs.push({ a: xs[i - 1], b: xs[i], y: ys[j - 1] });
      }
      const same = (p: { a: number; b: number }) =>
        open.find((q) => q.a === p.a && q.b === p.b);
      const gone = open.filter(
        (q) => !runs.some((p) => p.a === q.a && p.b === q.b),
      );
      close(gone, ys[j - 1]);
      open = runs.map((p) => same(p) ?? p);
    }
    close(open, ys[ys.length - 1]);
    const normal = position.flatMap((_, i) => (i % 3 ? [] : [0, 0, 1]));
    if (index.length) raw(this.m, { position, normal, at, index, finish });
    return this;
  }

  /** The four sides of an opening, `deep` metres to the back. */
  reveal([x0, y0, x1, y1]: Rect, deep: number, side: Finish, floor = side) {
    const b = -deep;
    faces(
      this.m,
      [
        [x0, y0, 0],
        [x0, y0, b],
        [x0, y1, b],
        [x0, y1, 0],
        [x1, y0, b],
        [x1, y0, 0],
        [x1, y1, 0],
        [x1, y1, b],
        [x0, y1, b],
        [x1, y1, b],
        [x1, y1, 0],
        [x0, y1, 0],
      ],
      side,
    );
    faces(
      this.m,
      [
        [x0, y0, 0],
        [x1, y0, 0],
        [x1, y0, b],
        [x0, y0, b],
      ],
      floor,
    );
    return this;
  }

  /** Glass that fills one cell of its finish, so that every pane differs. */
  glass([x0, y0, x1, y1]: Rect, z: number, hex: string, frame = "#4a4f52") {
    const [w, h] = [x1 - x0, y1 - y0];
    const k = this.seed++;
    const [i, j] = [k % 53, Math.floor(k / 53) + 1];
    const e = 0.004;
    raw(this.m, {
      position: [x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z],
      normal: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
      at: [
        i * w + e,
        j * h + e,
        (i + 1) * w - e,
        j * h + e,
        (i + 1) * w - e,
        (j + 1) * h - e,
        i * w + e,
        (j + 1) * h - e,
      ],
      index: [0, 1, 2, 0, 2, 3],
      finish: facade(frame, hex, {
        pane: w,
        storey: h,
        band: 0,
        pier: 0,
        depth: 0.05,
      }),
    });
    return this;
  }

  /** Frame of a window and the bars that part it, seen from close by. */
  bars(
    [x0, y0, x1, y1]: Rect,
    z: number,
    hex: string,
    bars: number[] = [],
    rows: number[] = [],
    thick = 0.05,
  ) {
    const f = metal(hex, 0.04);
    const [w, h] = [x1 - x0, y1 - y0];
    near(this.m, () => {
      const list: Vec[] = [];
      for (const s of [0, ...bars, 1]) {
        const x = x0 + s * w + (s === 0 ? thick / 2 : s === 1 ? -thick / 2 : 0);
        list.push(...frontOf(thick, y0, h, z, x));
      }
      for (const s of [0, ...rows, 1]) {
        const y = y0 + s * h - (s === 0 ? 0 : s === 1 ? thick : thick / 2);
        list.push(...frontOf(w, y, thick, z + 0.004, (x0 + x1) / 2));
      }
      faces(this.m, list, f);
    });
    return this;
  }

  window(r: Rect, wall: Finish, look: Opening = {}) {
    const { deep = 0.16, glass = "#2f5a6e", frame = "#8d9496" } = look;
    this.reveal(r, deep, look.side ? paint(look.side) : wall);
    this.glass(r, -deep, glass, frame);
    return this.bars(r, -deep + 0.03, frame, look.bars, look.rows);
  }

  /** An open balcony inside the wall, glass doors at its back. */
  loggia(
    r: Rect,
    wall: Finish,
    {
      deep = 1.5,
      glass = "#34525c",
      frame = "#6d7274",
      bars = [0.25, 0.5, 0.75],
      rows = [0.7],
      side,
      door = [0, 1],
      floor = "#8e8a83",
    }: Opening & {
      /** Which part of the back wall is glass. */
      door?: Point;
      floor?: string;
    } = {},
  ) {
    const [x0, y0, x1, y1] = r;
    const inner = side ? paint(side) : wall;
    this.reveal(r, deep, inner, paint(floor));
    const w = x1 - x0;
    const g: Rect = [x0 + door[0] * w, y0, x0 + door[1] * w, y1 - 0.25];
    if (door[1] - door[0] < 0.99 || y1 - g[3] > 0.01)
      this.wall(r, inner, [g], -deep);
    this.glass(g, -deep - 0.02, glass, frame);
    return this.bars(g, -deep + 0.03, frame, bars, rows);
  }

  /** Clear screens under a steel tube between two points of the wall. */
  rail(
    [x0, x1]: Point,
    y: number,
    {
      high = 1.05,
      z = -0.06,
      hex = "#a9c4c0",
      gap = 0.05,
      body = 0.22,
      tube = TUBE as Finish,
      sag = 0,
    } = {},
  ) {
    const n = sag ? 6 : 1;
    const p = (t: number): Point => [
      x0 + (x1 - x0) * t,
      z + sag * Math.sin(t * Math.PI),
    ];
    const line: Vec[] = [];
    for (let i = 0; i <= n; i++) {
      const [x, d] = p(i / n);
      line.push([x, y + high, d]);
      if (!i) continue;
      const [q, e] = p((i - 1) / n);
      pane(
        this.m,
        [
          [q, y + gap, e],
          [x, y + gap, d],
          [x, y + high - 0.03, d],
          [q, y + high - 0.03, e],
        ],
        { hex, body },
      );
    }
    near(this.m, () => rod(this.m, line, 0.026, tube, 5));
    return this;
  }

  /** A box on the wall, its left foot at x0, y0. */
  box([x0, y0, x1, y1]: Rect, [z0, z1]: Point, finish: Finish) {
    this.m.box(
      [(x0 + x1) / 2, y0, (z0 + z1) / 2],
      [x1 - x0, y1 - y0, z1 - z0],
      finish,
    );
    return this;
  }

  /** Thin line that stands out or marks a joint. */
  line(
    x0: number,
    x1: number,
    y: number,
    finish: Finish,
    thick = 0.05,
    out = 0.04,
  ) {
    near(this.m, () =>
      block(this.m, [(x0 + x1) / 2, y, out / 2], [x1 - x0, thick, out], finish),
    );
    return this;
  }
}

/** Works on the wall from a to b, left to right as seen from outside. */
export function onWall(
  m: Street,
  a: Point,
  b: Point,
  build: (f: Front) => void,
  y = 0,
) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  m.at(a[0], y, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
    build(new Front(m, l)),
  );
}

/** Works in front of a point of a wall that looks along `turn`. */
export const facingTo = (a: Point, b: Point) =>
  Math.atan2(a[1] - b[1], b[0] - a[0]);

/** A curved wall as a row of straight ones with even widths. */
export function alongCurve(
  m: Street,
  path: Point[],
  build: (f: Front, i: number, from: number) => void,
  y = 0,
) {
  let from = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    onWall(m, a, b, (f) => build(f, i - 1, from), y);
    from += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
}
