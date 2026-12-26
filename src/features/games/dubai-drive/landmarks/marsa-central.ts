// Central 1 Dubai at the corner of Al Marsa and Al Sayorah Street: block A with
// seventeen floors and block B with seven, white panels behind long balconies of
// brown metal and round ones on the corners. Counted and measured on photographs
// from the street, December 2026. The shops below are in marsa-central-shops.ts.
import { type Finish, facade, finned, lamp, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import {
  before,
  boxed,
  clearRail,
  DARK,
  drum,
  hung,
  roofRail,
  sheet,
  strips,
} from "./marsa-kit";
import { SOFT, square, veil } from "./street-core";
import { near as close, type Street } from "./street-kit";

/** Height of the first floor above the street, and of every storey. */
export const FOOT = 5.4;
const F = 3.35;
/** Balconies stand so far before the white walls. */
const OUT = 1.4;
/** On the short sides they stand further out, and round bays look out so far. */
const DEEP = 2.72;
const ROUND = 2.54;

export const BROWN = "#5a5350";
/** Block B is warmer: brown bands on sand. */
export const UMBER = "#86776a";
const SAND = "#ddcdb0";
const PANEL = "#b8ae9b";
/** Upright strips of pale metal beside the round bays. */
const METAL = "#8d9297";
const brown = hung(BROWN, 1.2, 12, 0.9);
const umber = hung(UMBER, 1.2, 12, 0.9);
const white = hung(PANEL, 1.2, F, 0.5);
/** Dark planks under the balconies, and what the glass and its tube are made of. */
const soffit = paint("#343130");
const tube = paint("#c6cacb", 0.08);
/** Parapets reach from under the floor to the knee, glass from there to the hip. */
const FRONT = { low: 0.92, high: 0.6, rail: 0.6 };
const GLASS: Point = [0.6, 1.08];
const room = "#cbc3b6";

const floor = (k: number) => FOOT + F * (k - 1);
const floors = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => floor(from + i));

/** Doors at the back of balconies, `pane` metres from one to the next. */
const doors = (w: number, n: number): Finish =>
  facade(room, "#2f4a4c", {
    pane: w / n,
    storey: F,
    band: (F - 2.25) / F,
    pier: 0.4,
    depth: 0.1,
  });
/** One window above the other in a white wall. */
const column = (w: number, high: number): Finish =>
  facade(PANEL, "#4c7f80", {
    pane: w,
    storey: F,
    band: (F - high) / F,
    pier: 0,
    depth: 0.12,
  });

/** Outline of block A on the ground: east, north, west and both south corners. */
export const RING_A: Point[] = [
  [-396.9, 897.8],
  [-430.8, 867.8],
  [-450.1, 890.1],
  [-423, 912.7],
  [-409.1, 911.4],
];
/** Its white walls stand back from there: east, north, west, south. */
const CORE_A: Point[] = [
  [-402.7, 894.15],
  [-431.49, 869.06],
  [-448.95, 889.23],
  [-420.67, 912.42],
];
export const RING_B: Point[] = [
  [-471.5, 825.8],
  [-479.1, 826.3],
  [-491.2, 840.3],
  [-491.4, 848.9],
  [-477.9, 861.1],
  [-457.9, 838.1],
];

interface Row {
  /** Metres along the wall: first and last, and the piers between. */
  span: Point;
  piers: [x: number, wide: number][];
  /** Numbers of doors in the bays, from the left. */
  bays: number[];
  floors: Point;
}

/** Balconies side by side in one long row before a wall, on every floor. */
function row(
  m: Street,
  f: Faces,
  s: Faces,
  { span: [x0, x1], piers, bays, floors: [a, b] }: Row,
  top = floor(b + 1) - 0.73,
) {
  // On the first floor the band over the shops is the parapet.
  const all = floors(Math.max(a, 2), b);
  const path = boxed(x0, x1, OUT);
  strips(f, s, path, all, FRONT);
  clearRail(m, s, path, all, GLASS);
  const foot = floor(a) - (a === 1 ? 0.8 : 0);
  const cream = paint("#cbbfa9");
  for (const [x, w] of piers) {
    m.box([x, foot, OUT - 0.14], [w, top - foot, 0.4], brown);
    // Behind every pier a wall parts the flats.
    if (x > x0 + 0.5 && x < x1 - 0.5)
      m.box([x, foot, OUT / 2 - 0.16], [0.2, top - foot, OUT - 0.34], cream);
  }
  const cuts = [x0, ...piers.map(([x]) => x), x1].filter(
    (x, i, all) => !i || x - all[i - 1] > 0.6,
  );
  cuts.slice(1).forEach((x, i) => {
    const w = x - cuts[i];
    const [y0, y1] = [floor(a) + 2.25 - F, floor(b) + 2.25];
    sheet(m, [cuts[i], x], [y0, y1], 0.02, doors(w, bays[i] ?? 1));
    // The balconies above keep the daylight from the doors.
    veil(
      m,
      [
        [cuts[i], y0, 0.06],
        [x, y0, 0.06],
        [x, y1, 0.06],
        [cuts[i], y1, 0.06],
      ],
      square(w / 2, (y1 - y0) / 2),
      [w / 2, (y1 - y0) / 2, 0.2, 0.52],
      "#000000",
      SOFT.box,
    );
  });
}

/** A corner of the tower, and the way its bay looks: away from both neighbours. */
function bayAt([x, z]: Point, a: Point, b: Point) {
  const to = ([px, pz]: Point): Point => {
    const l = Math.hypot(px - x, pz - z);
    return [(px - x) / l, (pz - z) / l];
  };
  const [p, q] = [to(a), to(b)];
  const [ox, oz] = [-p[0] - q[0], -p[1] - q[1]];
  const l = Math.hypot(ox, oz);
  // The middle of the round lies inside the corner.
  const c: Point = [x - (ox / l) * 1.61, z - (oz / l) * 1.61];
  return { c, turn: Math.atan2(ox, oz) };
}

/** Block A from its first floor to the roof. */
export function blockA(m: Street, near: (p: Point) => Point) {
  const core = CORE_A.map(near);
  const [e, n, w, s] = core;
  const top = floor(18) - 0.73;
  const roof = top + 3;
  m.solid([e, n, w, s], FOOT - 1, roof - 0.35, white, paint("#b9b3a6"));
  const f = new Faces();
  const steel = new Faces();
  const pale = hung(METAL, 1.2, F, 0.4);
  const metalStrip = (x0: number, x1: number, out: number) =>
    m.box(
      [(x0 + x1) / 2, FOOT - 0.5, out / 2],
      [x1 - x0, roof + 0.9 - FOOT + 0.5, out],
      pale,
    );
  // Towards Al Sayorah Street. Below the bays of the west corner, up to the
  // seventh floor, the row runs on to the corner.
  const front = (l: number, mirrored: boolean) => {
    const x = (v: number) => (mirrored ? l - v : v);
    const pair = (a: number, b: number): Point =>
      mirrored ? [l - b, l - a] : [a, b];
    const piers: [number, number][] = [
      [x(6.26), 0.42],
      [x(10.12), mirrored ? 0.45 : 0.28],
      [x(17.66), 0.28],
      [x(25.28), mirrored ? 0.28 : 0.45],
      [x(29.22), 0.4],
    ];
    const bays = [1, 2, 2, 1];
    row(m, f, steel, {
      span: pair(6.05, 29.42),
      piers: mirrored ? [...piers].reverse() : piers,
      bays: mirrored ? [...bays].reverse() : bays,
      floors: [1, 17],
    });
    metalStrip(...pair(29.44, 30.9), 0.6);
    // Between the bay and the first pier: a window, in the west above the row.
    const low = mirrored ? 1 : 8;
    sheet(
      m,
      pair(2.4, 4.1),
      [floor(low) + 2.2 - F, floor(17) + 2.2],
      0.03,
      column(1.7, 1.35),
    );
    if (!mirrored)
      row(m, f, steel, {
        span: [0, 6.3],
        piers: [],
        bays: [1],
        floors: [2, 7],
      });
    // The wall beside the bay of the other end: a small window, then a wide one.
    for (const [a, b, high] of [
      [31.3, 31.85, 1.3],
      [l - 4.6, l - 2.6, 1.35],
    ])
      sheet(
        m,
        pair(a, b),
        [floor(1) + 2.2 - F, floor(17) + 2.2],
        0.03,
        column(b - a, high),
      );
    // Closed front above the last balconies.
    m.box(
      [(x(6.05) + x(29.42)) / 2, top, OUT / 2],
      [23.37, roof - top, OUT],
      brown,
    );
    f.into(m, brown, soffit);
    steel.into(m, tube);
  };
  before(m, w, s, (l) => front(l, false));
  before(m, e, n, (l) => front(l, true));
  // The short sides: two boxes, a dark blade between them, and a strip of pale
  // metal between either box and the round bay.
  for (const [a, b] of [
    [s, e],
    [n, w],
  ])
    before(m, a, b, (l) => {
      const mid = l / 2;
      const first = 6.4;
      const all = floors(2, 17);
      for (const path of [
        boxed(first, mid, DEEP),
        boxed(mid, l - first, DEEP),
      ]) {
        strips(f, steel, path, all, FRONT);
        clearRail(m, steel, path, all, GLASS);
      }
      m.box(
        [mid, FOOT - 0.5, DEEP / 2 + 0.1],
        [0.42, roof + 0.2 - FOOT + 0.5, DEEP + 0.2],
        brown,
      );
      metalStrip(first - 1.65, first, 0.6);
      metalStrip(l - first, l - first + 1.65, 0.6);
      for (const [x0, x1] of [
        [first, mid - 0.2],
        [mid + 0.2, l - first],
      ])
        sheet(
          m,
          [x0, x1],
          [FOOT + 2.25 - F, floor(17) + 2.25],
          0.02,
          doors(x1 - x0, 2),
        );
      m.box([mid, top, DEEP / 2], [l - first * 2, roof - top, DEEP], brown);
      f.into(m, brown, soffit);
      steel.into(m, tube);
    });
  // Round bays at the corners; those in the west begin on the eighth floor.
  const spots: Vec[] = [];
  core.forEach((corner, i) => {
    const { c, turn } = bayAt(corner, core[(i + 3) % 4], core[(i + 1) % 4]);
    const from = i === 2 ? 8 : 2;
    const wide = (109 * Math.PI) / 180;
    const path = drum(c, ROUND, turn - wide, turn + wide, 13);
    const all = floors(from, 16);
    strips(f, steel, path, all, FRONT);
    clearRail(m, steel, path, all, GLASS);
    // The topmost ring is closed and higher.
    f.slab(path, floor(17) - 0.92, floor(17) + 1.6, true);
    for (const y of floors(from, from + 4))
      for (const side of [-0.55, 0.55])
        spots.push([
          c[0] + Math.sin(turn + side) * 1.75,
          y - 0.945,
          c[1] + Math.cos(turn + side) * 1.75,
        ]);
  });
  f.into(m, brown, soffit);
  steel.into(m, tube);
  close(m, () => {
    for (const at of spots) m.box(at, [0.17, 0.02, 0.17], lamp("#fff0d2", 0.5));
  });
  // Steel rail of the window cleaners round the roof.
  const rail = [w, s, e, n];
  const out = 2;
  const ring: [number, number, number][] = [];
  const inner: [number, number, number][] = [];
  rail.forEach(([x0, z0], i) => {
    const [x1, z1] = rail[(i + 1) % 4];
    const l = Math.hypot(x1 - x0, z1 - z0);
    const [ux, uz] = [(x1 - x0) / l, (z1 - z0) / l];
    const steps = Math.round(l / 3);
    for (let k = 0; k <= steps; k++) {
      const q = 1.2 + ((l - 2.4) * k) / steps;
      ring.push([x0 + ux * q - uz * out, roof - 0.2, z0 + uz * q + ux * out]);
      inner.push([x0 + ux * q - uz * 0.9, roof - 0.5, z0 + uz * q + ux * 0.9]);
    }
  });
  roofRail(m, [...ring, ring[0]], 2.6, inner);
}

/** The floors of block B over its shops: four faces, a notch at every corner. */
const CORE_B: Point[] = [
  [-480.5, 828.5],
  [-490.4, 839.8],
  [-486.5, 843.1],
  [-490.6, 847.8],
  [-480.6, 856.4],
  [-476.9, 852.2],
  [-473.3, 855.3],
  [-463.1, 843.6],
  [-467.5, 839.8],
  [-463.9, 835.7],
  [-473.6, 827.3],
  [-477.2, 831.4],
];

/** Block B: seven floors, brown bands between rows of windows, a round screen. */
export function blockB(m: Street, near: (p: Point) => Point) {
  const G = 3.4;
  const at = (k: number) => FOOT + G * (k - 1);
  const ring = CORE_B.map(near);
  const top = at(8) - 0.7;
  const roof = top + 3;
  const rows = Array.from({ length: 6 }, (_, i) => at(i + 2));
  m.solid(
    ring,
    FOOT - 1,
    roof - 0.3,
    hung(SAND, 1.2, G, 0.5),
    paint("#b9b3a6"),
  );
  const f = new Faces();
  const g = new Faces();
  const bands = (l: number) => {
    const path: Point[] = [
      [0, 0.09],
      [l, 0.09],
    ];
    for (const y of rows) f.band(path, y - 0.75, y + 0.75);
    f.band(path, top, roof);
  };
  const face = (k: number, build: (l: number) => void) =>
    before(m, ring[k], ring[(k + 1) % 12], build);
  // Windows towards Al Marsa Street and on the side away from it.
  for (const [k, n] of [
    [6, 4],
    [0, 4],
  ])
    face(k, (l) => {
      sheet(
        m,
        [0.5, l - 0.5],
        [at(1) + 2.3 - G, at(7) + 2.3],
        0.03,
        facade(SAND, "#48605f", {
          pane: (l - 1) / n,
          storey: G,
          band: (G - 1.4) / G,
          pier: 1 - (2 * n) / (l - 1),
          depth: 0.14,
        }),
      );
      bands(l);
      f.into(m, umber);
    });
  // Pairs of long balconies on the two other faces.
  for (const k of [3, 9])
    face(k, (l) => {
      const mid = l * 0.46;
      for (const path of [
        boxed(0.2, mid - 0.15, OUT),
        boxed(mid + 0.15, l - 0.2, OUT),
      ]) {
        strips(f, g, path, rows, { rail: 0.6 });
        clearRail(m, g, path, rows, GLASS);
      }
      m.box([mid, FOOT, OUT / 2 + 0.1], [0.3, top - FOOT, OUT + 0.2], umber);
      sheet(
        m,
        [0.3, l - 0.3],
        [at(1) + 2.25 - G, at(7) + 2.25],
        0.03,
        doors(l - 0.6, 4),
      );
      m.box([l / 2, top, OUT / 2], [l, roof - top, OUT], umber);
      f.into(m, umber, soffit);
      g.into(m, tube);
    });
  // Round balconies fill the notches.
  for (const [k, turn] of [
    [5, -5],
    [8, 85],
    [11, 175],
    [2, 265],
  ]) {
    for (const e of [k - 1, k]) {
      const [a, b] = [ring[(e + 12) % 12], ring[(e + 1) % 12]];
      before(m, a, b, (l) => {
        bands(l);
        f.into(m, umber);
      });
    }
    const [x, z] = ring[k];
    const rad = Math.PI / 180;
    const c: Point = [
      x + Math.sin(turn * rad) * 1.9,
      z + Math.cos(turn * rad) * 1.9,
    ];
    const path = drum(c, 2.1, (turn - 105) * rad, (turn + 105) * rad, 8);
    strips(f, g, path, rows, { rail: 0.6 });
    clearRail(m, g, path, rows, GLASS);
    f.into(m, umber, soffit);
    g.into(m, tube);
  }
  // A drum of upright slats hides the plant on the roof.
  const [cx, cz] = near([-477.1, 841.9]);
  const loop = drum([cx, cz], 6.2, 0, Math.PI * 2, 32);
  f.band([...loop].reverse(), roof - 0.3, roof + 3.6);
  f.into(m, finned("#cfc6b4", "#5b5750", 0.45, 12));
  m.box([cx, roof + 0.5, cz], [7, 2.4, 7], DARK);
  const edge = [0, 1, 3, 4, 6, 7, 9, 10].map((i): Vec => {
    const [x, z] = ring[i];
    return [cx + (x - cx) * 1.2, roof - 0.6, cz + (z - cz) * 1.2];
  });
  roofRail(
    m,
    [...edge, edge[0]],
    2.6,
    [0, 1, 3, 4, 6, 7, 9, 10].map(
      (i): Vec => [ring[i][0], roof - 0.6, ring[i][1]],
    ),
  );
}
