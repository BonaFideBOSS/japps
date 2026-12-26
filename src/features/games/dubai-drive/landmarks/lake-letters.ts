// The white letters "I ♥ DUBAI" on the walk beside Burj Lake, 1.6 m high: each a
// box of white metal with a sunk face of rose-copper mirror full of globe bulbs.
import * as THREE from "three";
import { lamp, type Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { groundAt, type Plane, plane, quads } from "./lake-kit";
import { LIFT, SHORE, shoreAt } from "./lake-shore";

const BODY = paint("#efeeea", 0.4);
const COPPER = metal("#c79a88", 0.35);
const BULB = lamp("#fff1d6", 1);

type Glyph = { wide: number; ring: Point[]; holes?: Point[][] };
const TALL = 1.6;
/** Quarter turns of a rounded stroke: middle, radii, from and to in degrees. */
const bow = (
  x: number,
  y: number,
  [rx, ry]: Point,
  a: number,
  b: number,
  n = 7,
) =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [x + Math.cos(t) * rx, y + Math.sin(t) * ry];
  });

/** Slab-serif capitals; outlines run against the clock, holes with it. */
const I: Glyph = {
  wide: 0.74,
  ring: [
    [0, 0],
    [0.74, 0],
    [0.74, 0.27],
    [0.54, 0.27],
    [0.54, 1.33],
    [0.74, 1.33],
    [0.74, 1.6],
    [0, 1.6],
    [0, 1.33],
    [0.2, 1.33],
    [0.2, 0.27],
    [0, 0.27],
  ],
};
const D: Glyph = {
  wide: 1.36,
  ring: [
    [0, 0],
    ...bow(0.62, 0.74, [0.74, 0.74], -90, 0),
    ...bow(0.62, 0.86, [0.74, 0.74], 0, 90),
    [0, 1.6],
    [0, 1.33],
    [0.16, 1.33],
    [0.16, 0.27],
    [0, 0.27],
  ],
  holes: [
    [
      [0.5, 0.29],
      [0.5, 1.31],
      ...bow(0.62, 0.84, [0.39, 0.47], 90, 0, 5),
      ...bow(0.62, 0.76, [0.39, 0.47], 0, -90, 5),
    ],
  ],
};
const U: Glyph = {
  wide: 1.44,
  ring: [
    ...bow(0.72, 0.56, [0.56, 0.56], 180, 360, 12),
    [1.28, 1.33],
    [1.44, 1.33],
    [1.44, 1.6],
    [0.8, 1.6],
    [0.8, 1.33],
    [0.94, 1.33],
    [0.94, 0.58],
    ...bow(0.72, 0.56, [0.22, 0.26], 0, -180, 7),
    [0.5, 1.33],
    [0.64, 1.33],
    [0.64, 1.6],
    [0, 1.6],
    [0, 1.33],
    [0.16, 1.33],
  ],
};
const B: Glyph = {
  wide: 1.3,
  ring: [
    [0, 0],
    ...bow(0.84, 0.46, [0.46, 0.46], -90, 62, 9),
    ...bow(0.78, 1.17, [0.43, 0.43], -52, 90, 8),
    [0, 1.6],
    [0, 1.33],
    [0.16, 1.33],
    [0.16, 0.27],
    [0, 0.27],
  ],
  holes: [
    [[0.5, 0.27], [0.5, 0.68], ...bow(0.8, 0.475, [0.17, 0.205], 90, -90, 5)],
    [[0.5, 0.95], [0.5, 1.34], ...bow(0.74, 1.145, [0.16, 0.195], 90, -90, 5)],
  ],
};
const A: Glyph = {
  wide: 1.56,
  ring: [
    [0, 0],
    [0.62, 0],
    [0.62, 0.27],
    [0.52, 0.27],
    [0.57, 0.42],
    [0.99, 0.42],
    [1.04, 0.27],
    [0.94, 0.27],
    [0.94, 0],
    [1.56, 0],
    [1.56, 0.27],
    [1.4, 0.27],
    [0.98, 1.6],
    [0.58, 1.6],
    [0.16, 0.27],
    [0, 0.27],
  ],
  holes: [
    [
      [0.65, 0.68],
      [0.78, 1.14],
      [0.91, 0.68],
    ],
  ],
};
const HEART: Glyph = {
  wide: 1.72,
  ring: Array.from({ length: 28 }, (_, i): Point => {
    const a = (i / 28) * Math.PI * 2;
    const y =
      13 * Math.cos(a) -
      5 * Math.cos(2 * a) -
      2 * Math.cos(3 * a) -
      Math.cos(4 * a);
    return [0.86 - 0.86 * Math.sin(a) ** 3, 0.94 + y * 0.0545];
  }),
};

/** The outline moved inwards by `d` metres. */
function inset(ring: Point[], d: number): Point[] {
  const n = ring.length;
  return ring.map((p, i) => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
    const dir = (q: Point, r: Point): Point => {
      const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
      return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
    };
    const [u, v] = [dir(a, p), dir(p, b)];
    // Left of the way round is the inside.
    const [x, y] = [-(u[1] + v[1]) / 2, (u[0] + v[0]) / 2];
    const l = Math.max(x * x + y * y, 0.3);
    return [p[0] + (x / l) * d, p[1] + (y / l) * d];
  });
}

const DEEP = 0.45;
const RIM = 0.045;
const SUNK = 0.07;

function solid(m: Model, f: Plane, x: number, y: number, g: Glyph) {
  const at = ([u, v]: Point, d: number): Vec => f.at(x + u, y + v, d);
  const rings = [g.ring, ...(g.holes ?? [])];
  const wall = (ring: Point[], d0: number, d1: number, out: boolean) => {
    const corners: Vec[] = [];
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      const [a, b] = out ? [p, q] : [q, p];
      corners.push(at(a, d0), at(b, d0), at(b, d1), at(a, d1));
    });
    quads(
      m,
      corners,
      corners.map((_, i): Point => [i % 4 === 1 || i % 4 === 2 ? 1 : 0, 0]),
      BODY,
    );
  };
  const face = (
    list: Point[][],
    d: number,
    look: typeof BODY,
    back = false,
  ) => {
    const flat = list.flat();
    const v = list.map((r) => r.map(([a, b]) => new THREE.Vector2(a, b)));
    const corners: Vec[] = [];
    for (const t of THREE.ShapeUtils.triangulateShape(v[0], v.slice(1))) {
      const [p, q, r] = (back ? [...t].reverse() : t).map((k) => flat[k]);
      corners.push(at(p, d), at(q, d), at(r, d), at(r, d));
    }
    quads(
      m,
      corners,
      corners.map((_, i): Point => [i, 0]),
      look,
      back ? [-f.out[0], 0, -f.out[1]] : [f.out[0], 0, f.out[1]],
    );
  };
  const inner = rings.map((r) => inset(r, RIM));
  rings.forEach((ring, k) => {
    wall(ring, -DEEP / 2, DEEP / 2, true);
    wall(inner[k], DEEP / 2 - SUNK, DEEP / 2, false);
    // The rim round the sunk face.
    const corners: Vec[] = [];
    ring.forEach((p, i) => {
      const j = (i + 1) % ring.length;
      const d = DEEP / 2;
      corners.push(
        at(p, d),
        at(ring[j], d),
        at(inner[k][j], d),
        at(inner[k][i], d),
      );
    });
    quads(
      m,
      corners,
      corners.map((): Point => [0, 0]),
      BODY,
      [f.out[0], 0, f.out[1]],
    );
  });
  face(inner, DEEP / 2 - SUNK, COPPER);
  face(rings, -DEEP / 2, BODY, true);
  // Globe bulbs along the middle of the strokes: every place of a grid that
  // lies far enough inside the outline.
  m.fine = true;
  const inside = (p: Point) => {
    let within = false;
    let near = 1;
    for (const ring of rings)
      ring.forEach(([ax, ay], i) => {
        const [bx, by] = ring[(i + 1) % ring.length];
        if (
          ay > p[1] !== by > p[1] &&
          p[0] < ((bx - ax) * (p[1] - ay)) / (by - ay) + ax
        )
          within = !within;
        const [dx, dy] = [bx - ax, by - ay];
        const t = Math.min(
          Math.max(
            ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1),
            0,
          ),
          1,
        );
        near = Math.min(
          near,
          Math.hypot(ax + dx * t - p[0], ay + dy * t - p[1]),
        );
      });
    return within && near > 0.085;
  };
  for (let v = 0.13; v < TALL; v += 0.135)
    for (let u = 0.1; u < g.wide; u += 0.135)
      if (inside([u, v])) {
        const d = DEEP / 2 - SUNK;
        m.bar(
          [at([u, v], d), at([u, v], d + 0.035), at([u, v], d + 0.07)],
          0.02,
          BULB,
          5,
          0.035,
        );
      }
  m.fine = false;
}

/** The whole line, 1.7 m from the railing, read from the square. */
export function lakeLetters(m: Model) {
  const word = [I, HEART, D, U, B, A, I];
  const gaps = [0.42, 0.42, 0.15, 0.16, 0.13, 0.13, 0];
  const long = word.reduce((s, g, i) => s + g.wide + gaps[i], 0);
  const [u0, u1] = [shoreAt([397.4, 203.4]), shoreAt([385.4, 191.8])];
  const f = plane(SHORE.at(u0, -2), SHORE.at(u1, -2));
  let x = (f.l - long) / 2;
  word.forEach((g, i) => {
    const [px, , pz] = f.at(x + g.wide / 2, 0, 0);
    const y = groundAt(px, pz) + LIFT;
    solid(m, f, x, y + 0.02, g);
    x += g.wide + gaps[i];
  });
}
