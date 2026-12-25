// Central 1 Dubai at the corner of Al Marsa and Al Sayorah Street: block A with
// seventeen floors and block B with seven, white panels behind long balconies of
// brown metal and round ones on the corners. Counted and measured on photographs
// from the street, December 2026. The shops below are in marsa-central-shops.ts.
import { type Finish, facade, finned, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import {
  before,
  boxed,
  DARK,
  drum,
  hung,
  RAIL,
  roofRail,
  sheet,
  strips,
} from "./marsa-kit";
import type { Street } from "./street-kit";

/** Height of the first floor above the street, and of every storey. */
export const FOOT = 5.4;
const F = 3.35;
/** Balconies stand so far before the white walls. */
const OUT = 1.4;

export const BROWN = "#7c7775";
/** Block B is warmer: brown bands on sand. */
export const UMBER = "#86776a";
const SAND = "#ddcdb0";
const PANEL = "#d6d5d1";
const brown = hung(BROWN, 1.2, 12, 0.9);
const umber = hung(UMBER, 1.2, 12, 0.9);
const white = hung(PANEL, 1.2, F, 0.5);
const soffit = paint("#5b5755");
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
  [-404.44, 893],
  [-431.49, 869.06],
  [-448.95, 889.23],
  [-421.56, 912.08],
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
  g: Faces,
  { span: [x0, x1], piers, bays, floors: [a, b] }: Row,
  top = floor(b + 1) - 0.73,
) {
  strips(f, g, boxed(x0, x1, OUT), floors(a, b));
  const foot = floor(a) - (a === 1 ? 0.8 : 0);
  for (const [x, w] of piers)
    m.box([x, foot, OUT / 2 + 0.02], [w, top - foot, OUT + 0.04], brown);
  const cuts = [x0, ...piers.map(([x]) => x), x1].filter(
    (x, i, all) => !i || x - all[i - 1] > 0.6,
  );
  cuts.slice(1).forEach((x, i) => {
    const w = x - cuts[i];
    sheet(
      m,
      [cuts[i], x],
      [floor(a) + 2.25 - F, floor(b) + 2.25],
      0.02,
      doors(w, bays[i] ?? 1),
    );
  });
}

/** Block A from its first floor to the roof. */
export function blockA(m: Street, near: (p: Point) => Point) {
  const [e, n, w, s] = CORE_A.map(near);
  const top = floor(18) - 0.73;
  const roof = top + 3;
  m.solid([e, n, w, s], FOOT - 1, roof - 0.35, white, paint("#b9b3a6"));
  const f = new Faces();
  const g = new Faces();
  // Towards Al Sayorah Street. Below the drums of the west corner, up to the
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
    row(m, f, g, {
      span: pair(6.05, 29.42),
      piers: mirrored ? [...piers].reverse() : piers,
      bays: mirrored ? [...bays].reverse() : bays,
      floors: [2, 17],
    });
    sheet(
      m,
      pair(6.4, 29.1),
      [FOOT + 2.25 - F, FOOT + 2.25],
      0.02,
      doors(22.7, 6),
    );
    // Between the drum and the first pier: a window, in the west above the row.
    const low = mirrored ? 1 : 8;
    sheet(
      m,
      pair(2.4, 4.1),
      [floor(low) + 2.2 - F, floor(17) + 2.2],
      0.03,
      column(1.7, 1.35),
    );
    if (!mirrored)
      row(m, f, g, { span: [0, 6.3], piers: [], bays: [1], floors: [2, 7] });
    // The white wall beside the drum of the other end.
    sheet(
      m,
      pair(29.8, 30.3),
      [floor(1) + 2.2 - F, floor(17) + 2.2],
      0.03,
      column(0.5, 1.3),
    );
    sheet(
      m,
      pair(31.9, 33.6),
      [floor(1) + 2.2 - F, floor(17) + 2.2],
      0.03,
      column(1.7, 1.35),
    );
    // Closed front above the last balconies.
    m.box(
      [(x(6.05) + x(29.42)) / 2, top, OUT / 2],
      [23.37, roof - top, OUT],
      brown,
    );
    f.into(m, brown, soffit);
    g.into(m, RAIL);
  };
  before(m, w, s, (l) => front(l, false));
  before(m, e, n, (l) => front(l, true));
  // The short sides: two boxes with a wall between them that stands out.
  for (const [a, b, first] of [
    [s, e, 4.6],
    [n, w, 5.4],
  ] as const)
    before(m, a, b, (l) => {
      const mid = l / 2;
      const all = floors(2, 17);
      strips(f, g, boxed(first, mid, OUT), all);
      strips(f, g, boxed(mid, l - first, OUT), all);
      m.box(
        [mid, FOOT, OUT / 2 + 0.1],
        [0.42, top - FOOT + 3, OUT + 0.2],
        brown,
      );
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
      sheet(
        m,
        [first - 1.6, first - 1.1],
        [FOOT + 2.2 - F, floor(17) + 2.2],
        0.03,
        column(0.5, 1.3),
      );
      m.box([mid, top, OUT / 2], [l - first * 2, roof - top, OUT], brown);
      f.into(m, brown, soffit);
      g.into(m, RAIL);
    });
  // Drums round the corners; the one in the west begins on the eighth floor.
  const turn = Math.PI / 180;
  for (const [[x, z], t, from] of [
    [s, 4.1, 2],
    [e, 93.3, 2],
    [n, 183.8, 2],
    [w, 274.6, 8],
  ] as [Point, number, number][]) {
    const c: Point = [
      x + Math.sin(t * turn) * 0.35,
      z + Math.cos(t * turn) * 0.35,
    ];
    const path = drum(c, 2.15, (t - 133) * turn, (t + 133) * turn, 11);
    strips(f, g, path, floors(from, 17));
    f.slab(path, roof - 1.6, roof - 0.3, true);
  }
  f.into(m, brown, soffit);
  g.into(m, RAIL);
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
      strips(f, g, boxed(0.2, mid - 0.15, OUT), rows);
      strips(f, g, boxed(mid + 0.15, l - 0.2, OUT), rows);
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
      g.into(m, RAIL);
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
    strips(f, g, path, rows);
    f.into(m, umber, soffit);
    g.into(m, RAIL);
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
