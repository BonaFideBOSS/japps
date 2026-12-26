// Restaurant terraces before the sandstone fronts of the Dubai Mall: three pale
// stone steps along the whole walk, clipped hedges and slatted benches on the
// top one, and behind them tables below parasols, each house in its own colour.
import { lamp, type Model, paint, type Vec } from "./coat";
import { EAST, EAST_EDGE, WEST, WEST_EDGE } from "./dubai-mall-lines";
import type { Point } from "./kit";
import { groundAt, quads, type Way } from "./lake-kit";
import { LIFT } from "./lake-shore";
import { flags } from "./marina-walk-skin";
import { clipped, planter } from "./street-green";
import {
  bench,
  type ParasolLook,
  parasol,
  type Street,
  type TerraceSet,
  terrace,
} from "./street-kit";

const STEP = flags("#c3beb1", "#a19c90", 1.2, 0.5, 0.4);
const FLOOR = flags("#ab9f8f", "#887e71", 0.9, 0.6, 0.45);
const CUBE = paint("#cfcac0", 0.3);
const DOT = lamp("#ffe7bd", 1);

const RISE = 0.16;
const TREAD = 0.42;
/** Height of the terrace over the walk. */
export const UP = LIFT + RISE * 3;

/** Level strip along a front between two distances from it. */
function strip(
  m: Model,
  w: Way,
  [u0, u1]: Point,
  [near, far]: ((u: number) => number)[],
  up: number,
  look: typeof STEP,
) {
  const [a, b] = [near, far].map((d) => w.beside(d, u0, u1, 3));
  const top: Vec[] = [];
  const at: Point[] = [];
  const face: Vec[] = [];
  const marks: Point[] = [];
  const v = ([x, z]: Point, h: number): Vec => [x, groundAt(x, z) + h, z];
  for (let i = 1; i < a.length; i++) {
    const [s, t] = [(i - 1) * 3, i * 3];
    top.push(v(b[i - 1], up), v(b[i], up), v(a[i], up), v(a[i - 1], up));
    at.push([s, 0], [t, 0], [t, TREAD], [s, TREAD]);
    const low = up - RISE;
    face.push(v(b[i - 1], low), v(b[i], low), v(b[i], up), v(b[i - 1], up));
    marks.push([s, 0], [t, 0], [t, RISE], [s, RISE]);
  }
  quads(m, top, at, look, [0, 1, 0]);
  quads(m, face, marks, STEP);
}

interface House {
  /** Stretch of the front, and what its guests sit under. */
  from: number;
  to: number;
  shade?: ParasolLook;
  sets: TerraceSet[];
  seed: number;
}
const wood: TerraceSet = {
  seats: 4,
  chair: { kind: "wood", color: "#5b3a28" },
  table: { shape: "square", size: 0.8 },
};
const cane: TerraceSet = {
  seats: 4,
  chair: { kind: "cane" },
  table: { shape: "round" },
};
const metal: TerraceSet = {
  seats: 2,
  chair: { kind: "metal", color: "#2b2b2c" },
  table: { shape: "square", size: 0.7 },
};
const sofa: TerraceSet = { sofa: { long: 1.9, pad: "#e6e0d3" } };
const RED = "#c31f2b";
const CREAM = "#ece5d6";

const EASTERN: House[] = [
  { from: 6, to: 13, shade: { color: RED, wide: 2.6 }, sets: [metal], seed: 1 },
  {
    from: 14,
    to: 25,
    shade: { color: CREAM, wide: 3.6, stand: "arm", pole: "#2c2b2b" },
    sets: [cane, sofa],
    seed: 2,
  },
  { from: 26, to: 46, shade: { color: RED, wide: 3 }, sets: [wood], seed: 3 },
  {
    from: 47,
    to: 56,
    shade: { color: "#e9e7e1", wide: 3.4, stand: "arm", tilt: 0.7 },
    sets: [metal, wood],
    seed: 4,
  },
  {
    from: 57,
    to: 64,
    shade: { color: "#262628", wide: 2.8 },
    sets: [wood],
    seed: 5,
  },
  {
    from: 65,
    to: 73,
    shade: { color: "#1e6b4c", wide: 2.8 },
    sets: [metal],
    seed: 6,
  },
  { from: 74, to: 80, shade: { color: RED, wide: 2.8 }, sets: [wood], seed: 7 },
];
const WESTERN: House[] = [
  {
    from: 2,
    to: 12,
    shade: { color: "#2f9c9c", wide: 2.8 },
    sets: [metal],
    seed: 11,
  },
  {
    from: 13,
    to: 31,
    shade: { color: CREAM, wide: 3.2 },
    sets: [cane],
    seed: 12,
  },
  {
    from: 32,
    to: 44,
    shade: { color: "#2a5f9e", wide: 2.8 },
    sets: [wood],
    seed: 13,
  },
  {
    from: 45,
    to: 60,
    shade: { color: "#2f9c9c", wide: 2.8 },
    sets: [metal, wood],
    seed: 14,
  },
  {
    from: 61,
    to: 71,
    shade: { color: RED, wide: 2.8 },
    sets: [wood],
    seed: 15,
  },
  {
    from: 72,
    to: 90,
    shade: { color: "#262628", wide: 3 },
    sets: [wood, sofa],
    seed: 16,
  },
  {
    from: 91,
    to: 108,
    shade: { color: CREAM, wide: 3.4 },
    sets: [cane, sofa],
    seed: 17,
  },
];

/** Steps, hedges, benches and houses along one front, `wide` metres deep at `u`. */
function front(
  m: Street,
  w: Way,
  [u0, u1]: Point,
  wide: (u: number) => number,
  houses: House[],
) {
  const edge = (k: number) => (u: number) => wide(u) - k * TREAD;
  strip(m, w, [u0, u1], [edge(1), edge(0)], LIFT + RISE, STEP);
  strip(m, w, [u0, u1], [edge(2), edge(1)], LIFT + RISE * 2, STEP);
  strip(m, w, [u0, u1], [edge(3), edge(2)], UP, STEP);
  const [a, b] = [w.beside(-3.4, u0, u1, 3), w.beside(edge(3), u0, u1, 3)];
  const v = ([x, z]: Point): Vec => [x, groundAt(x, z) + UP, z];
  const floor: Vec[] = [];
  for (let i = 1; i < a.length; i++)
    floor.push(v(b[i - 1]), v(b[i]), v(a[i]), v(a[i - 1]));
  quads(
    m,
    floor,
    floor.map(([x, , z]): Point => [x, z]),
    FLOOR,
    [0, 1, 0],
  );
  // On the top step: hedge, bench, hedge, and an open flight of stairs.
  const line = (u: number) => wide(u) - 3 * TREAD - 0.65;
  const spot = (u: number, d: number): Vec => {
    const [x, z] = w.at(u, d);
    return [x, groundAt(x, z) + UP, z];
  };
  const turn = (u: number) => {
    const [x, z] = w.along(u);
    return Math.atan2(-z, x);
  };
  let k = 0;
  for (let u = u0 + 1.6; u + 16 < u1; u += 19.4, k++) {
    for (const s of [0, 9.7]) {
      const c = u + s + 3.3;
      clipped(m, spot(c, line(c)), turn(c), {
        long: 6.6,
        wide: 1.05,
        high: 1.1,
        green: k % 3 ? "ficus" : "box",
        seed: k * 2 + s,
        twigs: 0.25,
      });
      for (const e of [-3.65, 3.65]) {
        const p = spot(c + e, line(c + e) + 0.1);
        m.box([p[0], p[1] - 0.02, p[2]], [0.5, 0.5, 0.5], CUBE, turn(c));
      }
    }
    bench(m, spot(u + 8.15, line(u + 8.15) + 0.15), turn(u + 8.15), {
      kind: "slats",
      long: 2.4,
      back: true,
      color: "#6a3527",
    });
  }
  // Small square lamps in the steps.
  m.fine = true;
  for (let u = u0 + 1; u < u1; u += 2.4)
    for (const i of [0, 2]) {
      const [x, z] = w.at(u, edge(i)(u) + 0.004);
      const y = groundAt(x, z) + LIFT + RISE * i + 0.05;
      m.box([x, y, z], [0.07, 0.06, 0.02], DOT, turn(u));
    }
  m.fine = false;
  for (const { from, to, shade, sets, seed } of houses) {
    const near = 2.9;
    const far = (u: number) => Math.max(line(u) - 0.8, near + 1);
    const ring = [
      ...w.beside(far, from, to, 4),
      ...w.beside(near, from, to, 4).reverse(),
    ];
    const mid = (from + to) / 2;
    const [x, z] = w.at(mid, (near + far(mid)) / 2);
    terrace(m, ring, {
      y: groundAt(x, z) + UP,
      seed,
      sets,
      turn: turn((from + to) / 2),
      gap: 0.8,
      aisle: 0.9,
      margin: 0.25,
    });
    const step = (shade?.wide ?? 3) + 0.35;
    const n = Math.max(Math.floor((to - from) / step), 1);
    for (let i = 0; i < n; i++) {
      const u = from + ((i + 0.5) * (to - from)) / n;
      parasol(m, spot(u, Math.max(line(u) - 2.3, 3.4)), turn(u), {
        high: 2.35,
        ...shade,
      });
    }
    // Low planters part one house from the next.
    planter(m, spot(to + 0.5, line(to) - 2.6), turn(to) + Math.PI / 2, {
      long: 3.4,
      deep: 0.45,
      high: 0.6,
      color: "#55595b",
      hedge: 0.45,
      seed,
    });
  }
}

export const westTerrace = (m: Street) =>
  front(m, WEST, [2, 110], WEST_EDGE, WESTERN);
export const eastTerrace = (m: Street) =>
  front(m, EAST, [3, 82], EAST_EDGE, EASTERN);
