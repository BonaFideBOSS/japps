// A short way to write down a tower: its mapped outline, storeys, and for every
// wall the strips it is made of from left to right.
import {
  type Base,
  base,
  decks,
  dress,
  type Flank,
  fins,
  flanks,
  type Look,
  length,
  piece,
  pushed,
  rails,
  ring,
  staggered,
} from "./bay-kit";
import {
  every,
  type Finish,
  facade,
  grow,
  Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { DEEP, Faces } from "./jlt-kit";
import type { Point } from "./kit";

export const look = (
  wall: string,
  glass: string,
  pane = 3.6,
  storey = 3.4,
  band = 0.25,
  pier = 0.15,
  depth = 0.3,
): Look => ({ wall, glass, pane, storey, band, pier, depth });

/** A strip of a wall up to `to` (share of its length). */
export interface Strip {
  to?: number;
  look: Look;
  /** Metres by which balconies stand out, and the height of their parapets. */
  deck?: number;
  up?: number;
  /** Metres in front of (or behind) the wall. */
  out?: number;
  /** Look of every second storey, shifted by half a window. */
  odd?: Look;
  /** Heights between which it is there; the whole tower if left out. */
  from?: number;
  until?: number;
}
export type Walls = Strip[] | ((f: Flank, i: number) => Strip[]);

export interface Shaft {
  ring: Point[];
  y0: number;
  y1: number;
  walls: Walls;
  /** Slabs, parapets and roof edge. */
  trim: Finish;
  /** Height of the plant room on the roof, 0 for none. */
  plant?: number;
  /** Height of the parapet. */
  rim?: number;
  floor?: Finish;
}

const GLASSY = metal("#a3b7bd");
const GREY = paint("#a5a49c");

export const middle = (p: Point[]): Point => [
  p.reduce((s, [x]) => s + x, 0) / p.length,
  p.reduce((s, [, z]) => s + z, 0) / p.length,
];

/** An outline drawn towards its middle. */
export const shrunk = (p: Point[], k: number, kz = k): Point[] => {
  const [cx, cz] = middle(p);
  return p.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * kz]);
};

/** One tower: walls in strips, balconies, roof and plant room. */
export function shaft(m: Model, s: Shaft) {
  const slabs = new Faces();
  const glass = new Faces();
  flanks(s.ring).forEach((f, i) => {
    let a = 0;
    for (const strip of typeof s.walls === "function"
      ? s.walls(f, i)
      : s.walls) {
      const b = f.long * (strip.to ?? 1);
      const [y0, y1] = [
        strip.from ?? s.y0,
        Math.min(strip.until ?? s.y1, s.y1),
      ];
      const line = piece(f.path, a, b, strip.out ?? 0);
      const { storey = 3.4 } = strip.look;
      if (strip.odd)
        staggered(
          m,
          line,
          y0,
          Math.floor((y1 - y0) / storey),
          strip.look,
          strip.odd,
        );
      else dress(m, line, y0, y1, strip.look);
      if (strip.out && strip.out > 0.2)
        fins(
          slabs,
          piece(f.path, a, b),
          [0.1, b - a - 0.1],
          y0,
          y1,
          strip.out,
          0.2,
        );
      if (strip.deck) {
        const levels = every(y0 + storey, y1 - 1, storey);
        m.fine = true;
        decks(slabs, line, levels, strip.deck, {
          thick: 0.3,
          up: strip.up ?? 0,
        });
        if (!strip.up) rails(glass, line, levels, strip.deck - 0.04);
        slabs.into(m, s.trim);
        glass.into(m, GLASSY);
        m.fine = false;
      }
      a = b;
    }
  });
  slabs.into(m, s.trim);
  flat(m, s.ring, s.y1, s.trim, s.rim ?? 1.3, s.plant ?? 3.5, s.floor);
}

/** Roof with its parapet and a plant room in the middle. */
export function flat(
  m: Model,
  p: Point[],
  y: number,
  trim: Finish,
  rim = 1.3,
  plant = 3.5,
  floor = GREY,
) {
  m.plate({ y: y - 0.05, p }, floor);
  if (rim)
    m.tower(
      [
        { y: y - 0.05, p },
        { y: y + rim, p },
        { y: y + rim + 0.01, p: grow(p, -0.35) },
        { y, p: grow(p, -0.35) },
      ],
      trim,
      null,
    );
  if (plant) m.solid(shrunk(p, 0.45), y, y + plant, trim, floor);
}

/** Walls with an uneven upper edge above a level one, and their lid. */
export function wedge(
  m: Model,
  p: Point[],
  y0: number,
  topAt: (q: Point) => number,
  wall: Finish,
  lid: Finish = GREY,
  sunk = 1,
) {
  for (const { path } of flanks(p, 9))
    m.sheet(
      path.length - 1,
      1,
      (u, v): Vec => {
        const q = path[Math.round(u * (path.length - 1))];
        return [q[0], y0 + (topAt(q) - y0) * v, q[1]];
      },
      wall,
    );
  const [c, f] = [middle(p), new Faces()];
  const mid: Vec = [c[0], topAt(c) - sunk, c[1]];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const [q, r]: Vec[] = [
      [a[0], topAt(a) - sunk, a[1]],
      [b[0], topAt(b) - sunk, b[1]],
    ];
    f.quad(mid, r, q, q);
  });
  f.into(m, lid);
}

/** A height that rises evenly from one side of an outline to the other. */
export function slope(p: Point[], heading: number, low: number, high: number) {
  const a = (heading * Math.PI) / 180;
  const at = ([x, z]: Point) => x * Math.sin(a) - z * Math.cos(a);
  const all = p.map(at);
  const [min, max] = [Math.min(...all), Math.max(...all)];
  return (q: Point) => low + ((high - low) * (at(q) - min)) / (max - min);
}

/** A slab all around, `out` metres wider than the wall. */
export const hoop = (
  m: Model,
  p: Point[],
  y: number,
  out: number,
  high: number,
  finish: Finish,
) =>
  m.tower(
    [
      { y, p: grow(p, -0.1) },
      { y: y + 0.01, p: grow(p, out) },
      { y: y + high, p: grow(p, out) },
      { y: y + high + 0.01, p: grow(p, -0.1) },
    ],
    finish,
    null,
  );

/** Open frame on a roof: posts and a beam around the edge. */
export function cage(
  m: Model,
  p: Point[],
  y: number,
  high: number,
  finish: Finish,
  step = 5,
  thick = 0.7,
) {
  const f = new Faces();
  for (const { path, long } of flanks(p)) {
    const n = Math.max(Math.round(long / step), 1);
    fins(
      f,
      pushed(path, -thick),
      Array.from({ length: n + 1 }, (_, i) =>
        Math.min(Math.max((long * i) / n, thick / 2), long - thick / 2),
      ),
      y,
      y + high,
      thick,
      thick,
    );
    f.slab(
      [path[0], ...path, path[path.length - 1]],
      y + high - thick,
      y + high,
    );
    f.band(pushed(path, -thick).reverse(), y + high - thick, y + high);
  }
  m.tower(
    [
      { y: y + high, p },
      { y: y + high + 0.01, p: grow(p, -thick) },
    ],
    finish,
    null,
  );
  f.into(m, finish);
}

/** Leaves out corners that lie less than `off` metres from a straight line. */
export function coarse(p: Point[], off = 0.7): Point[] {
  const q = [...p];
  for (let i = 0; i < q.length && q.length > 4; ) {
    const [a, b, c] = [
      q[(i + q.length - 1) % q.length],
      q[i],
      q[(i + 1) % q.length],
    ];
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    const d =
      Math.abs((c[0] - a[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (c[1] - a[1])) /
      l;
    if (d < off) q.splice(i, 1);
    else i++;
  }
  return q;
}

/** A bare concrete frame: slabs, columns and the lift core, open all around. */
export function skeleton(
  m: Model,
  mapped: Point[],
  y0: number,
  y1: number,
  storey = 3.6,
  clad?: { until: number; look: Look },
) {
  const p = coarse(mapped);
  const concrete = paint("#aaa297");
  const shade = paint("#6f685f");
  const f = new Faces();
  const posts = new Faces();
  const list = flanks(p);
  for (const y of every(y0, y1, storey)) {
    f.band([...p, p[0]], y - 0.28, y);
    m.plate({ y, p }, concrete);
  }
  for (const { path, long } of list) {
    const n = Math.max(Math.round(long / 7), 1);
    fins(
      posts,
      pushed(path, -1.5),
      Array.from({ length: n + 1 }, (_, i) =>
        Math.min(Math.max((long * i) / n, 1.4), long - 1.4),
      ),
      y0 < 5 ? DEEP : y0,
      y1,
      0.8,
      0.8,
    );
  }
  m.fine = true;
  posts.into(m, concrete);
  m.fine = false;
  f.into(m, concrete);
  m.solid(shrunk(p, 0.5), y0 < 5 ? DEEP : y0, y1 + storey, shade, concrete);
  // Undersides are seen from the street: one dark lid under each slab.
  const soffit = new Faces();
  for (const y of every(y0 + storey, y1, storey))
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      const c = middle(p);
      soffit.quad(
        [c[0], y - 0.28, c[1]],
        [a[0], y - 0.28, a[1]],
        [b[0], y - 0.28, b[1]],
        [b[0], y - 0.28, b[1]],
      );
    });
  m.fine = true;
  soffit.into(m, shade);
  m.fine = false;
  if (clad)
    for (const { path } of list)
      dress(m, pushed(path, 0.1), y0, clad.until, clad.look);
}

/** The outlines of a neighbourhood by name. */
export const outlines =
  <T extends Record<string, string[]>>({ rings }: { rings: T }) =>
  (name: keyof T, i = 0) =>
    ring(rings[name][i]);

export { type Base, base, facade, length, Model };

/** A slice of a four-cornered outline, from share a to b along its long side. */
export function slice(p: Point[], a: number, b: number): Point[] {
  const list = flanks(p).sort((x, y) => y.long - x.long);
  const [p0, p1] = list[0].path;
  const i = p.indexOf(p0);
  const [q1, q0] = [p[(i + 2) % 4], p[(i + 3) % 4]];
  const at = (u: Point, v: Point, t: number): Point => [
    u[0] + (v[0] - u[0]) * t,
    u[1] + (v[1] - u[1]) * t,
  ];
  return [at(p0, p1, a), at(p0, p1, b), at(q0, q1, b), at(q0, q1, a)];
}
