// Parts that many towers of Jumeirah Lakes Towers have in common: stacks of
// balconies, upright and curved ribs, slatted crowns. Used by jlt-towers-*.ts.
import { type Finish, grow, type Model, metal, paint, type Vec } from "./coat";
import { Faces, plank } from "./jlt-kit";
import type { Point } from "./kit";

export const ROOF = paint("#aaa9a3");
export const SHADE = paint("#8b8f91");
export const CONCRETE = paint("#8a8071", 0.03);
/** Glass balustrades, seen from outside against the shade of a balcony. */
export const RAIL = metal("#a3bec4");

type Path = Point[] | ((y: number) => Point[]);
const at = (path: Path, y: number) =>
  typeof path === "function" ? path(y) : path;

/** The same slab on every floor: from `down` below it to `up` above it. */
export function stack(
  f: Faces,
  path: Path,
  floors: number[],
  down: number,
  up: number,
) {
  for (const y of floors) f.slab(at(path, y), y - down, y + up);
  return f;
}

/** Glass balustrades on the slabs of a stack. */
export function guards(
  f: Faces,
  path: Path,
  floors: number[],
  from: number,
  to: number,
) {
  for (const y of floors) f.band(at(path, y), y + from, y + to);
  return f;
}

/** A box on a side of a tower: x0 to x1, y0 to y1, standing z0 to z1 out. */
export const slat = (
  f: Faces,
  [x0, x1]: Point,
  [y0, y1]: Point,
  [z0, z1]: Point,
) =>
  plank(
    f,
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    z0,
    z1,
  );

/**
 * A rib that runs up a side while it bends and thins: `line` gives the middle
 * and the half width at every one of `ys`.
 */
export function rib(
  f: Faces,
  ys: number[],
  line: (y: number) => Point,
  z0: number,
  z1: number,
) {
  for (let i = 0; i + 1 < ys.length; i++) {
    const [[a, p], [b, q]] = [line(ys[i]), line(ys[i + 1])];
    const [y0, y1] = [ys[i], ys[i + 1]];
    f.quad([a - p, y0, z1], [a + p, y0, z1], [b + q, y1, z1], [b - q, y1, z1]);
    f.quad([a + p, y0, z1], [a + p, y0, z0], [b + q, y1, z0], [b + q, y1, z1]);
    f.quad([a - p, y0, z0], [a - p, y0, z1], [b - q, y1, z1], [b - q, y1, z0]);
  }
  return f;
}

/** A panel whose left and right edges change with height. */
export const shaped = (
  m: Model,
  ys: number[],
  edges: (y: number) => Point,
  z: number,
  finish: Finish,
) => {
  const n = ys.length - 1;
  // Pattern coordinates follow the wall itself, so floors stay level.
  for (let i = 0; i < n; i++) {
    const [y0, y1] = [ys[i], ys[i + 1]];
    const [a, b] = [edges(y0), edges(y1)];
    const f = new Faces();
    f.quad([a[0], y0, z], [a[1], y0, z], [b[1], y1, z], [b[0], y1, z]);
    f.into(m, finish);
  }
  return m;
};

/** A flat panel whose storeys count from the ground, not from its own foot. */
export const pane = (
  m: Model,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  finish: Finish,
) =>
  new Faces()
    .quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
    .into(m, finish);

/** Panels side by side between the given edges, all with one finish. */
export const columns = (
  m: Model,
  spans: Point[],
  y0: number,
  y1: number,
  z: number,
  finish: Finish,
) => {
  for (const [a, b] of spans) pane(m, a, b, y0, y1, z, finish);
  return m;
};

/** Mirror a path to the other side; it still runs from left to right. */
export const flip = (path: Point[]): Point[] =>
  path.map(([x, z]): Point => [-x, z]).reverse();

/** Middle of a ring, and the ring around that middle. */
export function centred(ring: Point[]): [Point, Point[]] {
  const n = ring.length;
  const x = ring.reduce((s, p) => s + p[0], 0) / n;
  const z = ring.reduce((s, p) => s + p[1], 0) / n;
  return [[x, z], ring.map((p): Point => [p[0] - x, p[1] - z])];
}

/**
 * Walks along an outline from one of its corners, left to right as seen from
 * outside. The result gives the stretch between two distances, `out` metres
 * in front of the wall; `back` walks the other way but still runs that way.
 */
export function walk(ring: Point[], start: number, back = false) {
  const area = ring.reduce((s, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return s + x * v - u * z;
  }, 0);
  const all = area < 0 ? ring : [...ring].reverse();
  const from = all.indexOf(ring[start]);
  const n = all.length;
  const step = back ? -1 : 1;
  const order = Array.from(
    { length: n + 1 },
    (_, i) => all[(((from + step * i) % n) + n) % n],
  );
  const runs = [0];
  for (let i = 1; i <= n; i++)
    runs.push(
      runs[i - 1] +
        Math.hypot(
          order[i][0] - order[i - 1][0],
          order[i][1] - order[i - 1][1],
        ),
    );
  const hint = order.map((_, i): Point => {
    const [a, b, c] = [
      order[(i + n - 1) % n],
      order[i % n],
      order[(i + 1) % n],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const k = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const s = back ? -1 : 1;
    const p = [((a[1] - b[1]) / l) * s, ((b[0] - a[0]) / l) * s];
    const q = [((b[1] - c[1]) / k) * s, ((c[0] - b[0]) / k) * s];
    const m = Math.max(1 + p[0] * q[0] + p[1] * q[1], 0.5);
    return [(p[0] + q[0]) / m, (p[1] + q[1]) / m];
  });
  const total = runs[n];
  return (s0: number, s1: number, out = 0): Point[] => {
    const at = (s: number): Point => {
      let i = 1;
      while (i < n && s > runs[i]) i++;
      const t = (s - runs[i - 1]) / (runs[i] - runs[i - 1]);
      const [a, b] = [order[i - 1], order[i]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = (back ? -1 : 1) / l;
      return [
        a[0] + (b[0] - a[0]) * t + (a[1] - b[1]) * k * out,
        a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * k * out,
      ];
    };
    const list = [at(s0)];
    runs.forEach((r, i) => {
      if (r > s0 + 0.05 && r < s1 - 0.05)
        list.push([
          order[i][0] + hint[i][0] * out,
          order[i][1] + hint[i][1] * out,
        ]);
    });
    list.push(at(Math.min(s1, total)));
    return back ? list.reverse() : list;
  };
}

/** A path with its two ends drawn back to the wall behind it. */
export const shelf = (
  path: (s0: number, s1: number, out?: number) => Point[],
  s0: number,
  s1: number,
  out: number,
  into = 0,
): Point[] => {
  const p = path(s0, s1, out);
  const w = path(s0, s1, -into);
  return [w[0], ...p, w[w.length - 1]];
};

/** Cuts the blunt corners of a ring twice, so that a drawn curve is one. */
export function soften(ring: Point[], sharp = 0.7): Point[] {
  let list = ring;
  for (let round = 0; round < 2; round++)
    list = list.flatMap((b, i): Point[] => {
      const a = list[(i + list.length - 1) % list.length];
      const c = list[(i + 1) % list.length];
      const u = [b[0] - a[0], b[1] - a[1]];
      const v = [c[0] - b[0], c[1] - b[1]];
      const [p, q] = [Math.hypot(u[0], u[1]), Math.hypot(v[0], v[1])];
      const turn = (u[0] * v[0] + u[1] * v[1]) / p / q;
      if (turn < sharp || turn > 0.995) return [b];
      const k = Math.min(p, q) * 0.28;
      return [
        [b[0] - (u[0] / p) * k, b[1] - (u[1] / p) * k],
        [b[0] + (v[0] / q) * k, b[1] + (v[1] / q) * k],
      ];
    });
  return list;
}

const GLOOM = paint("#3f3a34");

/**
 * Storeys of a building site: raw slabs on every floor, cross walls between
 * them and darkness behind. Nothing here is lit at night.
 */
export function bareStoreys(
  m: Model,
  ring: Point[],
  floors: number[],
  storey: number,
  { apart = 6, deep = 3, hem = 0.45 } = {},
) {
  const [y0, y1] = [floors[0], floors[floors.length - 1] + storey];
  m.solid(grow(ring, -deep), y0, y1 - 0.2, GLOOM, CONCRETE);
  const f = new Faces();
  const closed = [...ring, ring[0]];
  for (const y of [...floors, y1]) {
    f.band(closed, y - hem, y);
    m.fine = true;
    m.plate({ y: y - hem, p: ring }, SHADE);
    m.fine = false;
  }
  m.plate({ y: y1, p: ring }, CONCRETE);
  const near = new Faces();
  const inner = grow(ring, -0.5);
  inner.forEach((a, i) => {
    const b = inner[(i + 1) % inner.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l / apart), 1);
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    // Outwards is to the right of the way from a to b, seen from above.
    const o = [-u[1], u[0]];
    for (let k = 0; k < n; k++) {
      const [x, z] = [a[0] + u[0] * l * (k / n), a[1] + u[1] * l * (k / n)];
      const w = 0.45;
      const front: Point[] = [
        [x - u[0] * w, z - u[1] * w],
        [x + u[0] * w, z + u[1] * w],
      ];
      f.band(front, y0, y1);
      for (const [p, s] of [
        [front[0], -1],
        [front[1], 1],
      ] as const) {
        const q: Point = [p[0] - o[0] * deep * 0.8, p[1] - o[1] * deep * 0.8];
        near.band(s > 0 ? [p, q] : [q, p], y0, y1);
      }
    }
  });
  f.into(m, CONCRETE);
  m.fine = true;
  near.into(m, CONCRETE);
  m.fine = false;
  return m;
}

/** Rounds every corner of a ring with arcs of radius r. */
export function rounded(ring: Point[], r: number, steps = 3): Point[] {
  return ring.flatMap((b, i): Point[] => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const c = ring[(i + 1) % ring.length];
    const p = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const q = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(r, p * 0.4, q * 0.4);
    const from = [
      b[0] + ((a[0] - b[0]) / p) * k,
      b[1] + ((a[1] - b[1]) / p) * k,
    ];
    const to = [b[0] + ((c[0] - b[0]) / q) * k, b[1] + ((c[1] - b[1]) / q) * k];
    return Array.from({ length: steps + 1 }, (_, j): Point => {
      const t = j / steps;
      const [u, v, w] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
      return [
        u * from[0] + v * b[0] + w * to[0],
        u * from[1] + v * b[1] + w * to[1],
      ];
    });
  });
}

/** Turn for `Model.at` so that a front looks towards a compass heading. */
export function towards(heading: number) {
  const h = (heading * Math.PI) / 180;
  return Math.atan2(Math.sin(h), -Math.cos(h));
}

/** Walls over a ring whose top changes from corner to corner, with a lid. */
export function sloped(
  m: Model,
  ring: Point[],
  y0: number,
  top: (p: Point) => number,
  wall: Finish,
  lid: Finish,
) {
  const f = new Faces();
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    // Rings run clockwise from above, so seen from outside b lies left of a.
    f.quad(
      [b[0], y0, b[1]],
      [a[0], y0, a[1]],
      [a[0], top(a), a[1]],
      [b[0], top(b), b[1]],
    );
  });
  f.into(m, wall);
  const [mid] = centred(ring);
  const c: Vec = [
    mid[0],
    ring.reduce((s, p) => s + top(p), 0) / ring.length,
    mid[1],
  ];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const v: Vec = [a[0], top(a), a[1]];
    f.quad(v, [b[0], top(b), b[1]], c, c);
  });
  return f.into(m, lid);
}

/**
 * Slab edges on every floor of a tower, `down` below and `up` above it; their
 * undersides and the glass on them only show up close.
 */
export function hoops(
  m: Model,
  path: Point[],
  floors: number[],
  [down, up]: Point,
  edge: Finish,
  under: Finish,
  rail: Finish | null = RAIL,
) {
  const f = new Faces();
  for (const y of floors) f.band(path, y - down, y + up);
  f.into(m, edge);
  m.fine = true;
  if (path.length > 2)
    for (const y of floors) m.plate({ y: y - down, p: path }, under);
  if (rail) guards(f, path, floors, up, 1.1).into(m, rail);
  m.fine = false;
  return m;
}
