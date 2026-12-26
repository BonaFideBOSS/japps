// Marina Residence behind the entrance of the metro: two wings of blue-grey panels
// round a deep recess, bay windows at the corners, stacks of balconies, cream
// bands, slatted vaults on the roofs. After photographs from the street, December
// 2026; the sides away from the station, which none of them shows, are drawn on.
import { facade, louvres, metal, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { column } from "./marsa-behind";
import { before, boxed, hung, strips } from "./marsa-kit";
import type { Street } from "./street-kit";

/** Outline of the house, from the foot of the western wing on. */
const RING: Point[] = [
  [-216.3, 592.1],
  [-226.1, 602.3],
  [-206.2, 620.6],
  [-196.9, 611.5],
  [-201.5, 606.9],
  [-197.6, 603.3],
  [-190.6, 603.2],
  [-185.9, 606.5],
  [-191.1, 612.5],
  [-181.7, 621.8],
  [-163.5, 601.5],
  [-174.9, 592.9],
  [-178.1, 596.5],
  [-187.2, 588.5],
  [-200.9, 588.9],
  [-209.6, 598.2],
];
/** Storey, number of rows, foot of the lowest row, edge of the roof. */
const [F, N, FOOT, TOP] = [3.4, 16, 1.75, 57.8];
const HIGH = FOOT + N * F;
const GREY = "#9dabb0";
const CREAM = "#e2c196";
const TEAL = "#3f8fa8";
const grey = hung(GREY, 1.7, F, 0.38, 0.06);
const cream = paint(CREAM, 0.12);
const plain = paint("#a3b0b4", 0.06);
/** Floor of the storey that is `k` from the top. */
const floor = (k: number) => HIGH - (k + 1) * F + 0.95;

const bayGlass = facade("#e3e7e6", TEAL, {
  pane: 1.05,
  storey: F,
  band: 0.38,
  pier: 0.09,
  depth: 0.06,
});

/** Column of bay windows along an outline, a grey apron under each. */
function bay(m: Street, path: Point[]) {
  curtain(m, path, FOOT, HIGH, bayGlass, FOOT);
  const f = new Faces();
  // The aprons stand a hand's breadth before the glass.
  const [cx, cz] = [
    path.reduce((s, p) => s + p[0], 0) / path.length,
    path.reduce((s, p) => s + p[1], 0) / path.length,
  ];
  const out = path.map(([x, z]): Point => {
    const l = Math.hypot(x - cx, z - cz) || 1;
    return [x + ((x - cx) / l) * 0.16, z + ((z - cz) / l) * 0.16];
  });
  for (let k = 0; k < N; k++) {
    const y = FOOT + k * F;
    f.slab(out, y - 0.08, y + 1.22, true);
  }
  f.slab(out, HIGH - 0.1, HIGH + 1.2, true);
  f.into(m, plain, paint("#8593a0", 0.05));
}

/** Balconies from x0 to x1: grey with glass, some storeys solid in cream. */
function balconies(
  m: Street,
  [x0, x1]: Point,
  out: number,
  rows: [number, number],
  solid: [number, number] = [-1, -1],
) {
  const [front, rail, warm] = [new Faces(), new Faces(), new Faces()];
  for (let k = rows[0]; k < rows[1]; k++) {
    const y = floor(k);
    if (k >= solid[0] && k < solid[1])
      warm.slab(
        boxed(x0 - 0.2, x1 + 0.2, out + 0.1),
        y - 0.35,
        y + 1.1,
        true,
        y,
      );
    else
      strips(front, rail, boxed(x0, x1, out), [y], {
        low: 0.4,
        high: 0.45,
        rail: 1.15,
      });
  }
  front.into(m, plain, paint("#7f8c96", 0.06));
  warm.into(m, cream, paint("#c49a70", 0.06));
  rail.into(m, paint("#9db9bd", 0.08));
  // Doors and glass behind them, in the shade of the slab above.
  column(m, [x0 + 0.2, x1 - 0.2], [FOOT, HIGH], 0.03, GREY, "#4a6b78", [
    F,
    2.45,
    0.5,
  ]);
}

const windows = (m: Street, x0: number, x1: number, z = 0.03) =>
  column(m, [x0, x1], [FOOT, HIGH], z, GREY, TEAL, [F, 2.05, 0.12]);

/** Flat cream panel over some storeys, windows cut into it. */
function panel(m: Street, [x0, x1]: Point, [y0, y1]: Point, z = 0.05) {
  m.box([(x0 + x1) / 2, y0, z], [x1 - x0, y1 - y0, 0.06], cream);
}

/**
 * Broad front, 27 m, from the far corner (x = 0) to the bay windows at the recess
 * side; `flip` mirrors it for the other wing.
 */
function broad(m: Street, l: number, flip: boolean) {
  const place = (x: number) => (flip ? l - x : x);
  const span = (a: number, b: number): Point =>
    flip ? [place(b), place(a)] : [a, b];
  // Cream to both sides of the balconies, up to the fourth storey from the top.
  const edge = HIGH - 4 * F + 0.9;
  panel(m, span(1.7, 4.3), [FOOT, edge]);
  panel(m, span(21.3, 23.4), [FOOT, edge]);
  panel(m, span(4.3, 5.2), [edge - 3.4 * F, edge], 0.04);
  panel(m, span(15.8, 21.3), [edge - 3.4 * F, edge], 0.04);
  windows(m, ...span(4.3, 5.2), 0.08);
  windows(m, ...span(15.9, 17.5), 0.08);
  windows(m, ...span(18, 18.7), 0.08);
  windows(m, ...span(20, 21.3), 0.08);
  for (const x of [17.7, 19.2])
    m.box([place(x), 0, 0.2], [0.36, TOP + 0.4, 0.45], plain);
  balconies(m, span(5.4, 15.7), 1.9, [0, N], [3, 7]);
  // A blade divides the three highest balconies and rises over the roof.
  m.box(
    [place(10.8), floor(2) - 0.6, 1.1],
    [0.32, TOP + 3 - floor(2), 2.3],
    plain,
  );
  // Narrow bay at the far corner.
  const far: Point[] = [
    [0, -1.4],
    [-0.5, -0.9],
    [-0.5, 0.3],
    [0.1, 0.75],
    [1.6, 0.75],
    [1.6, 0],
  ];
  bay(m, flip ? far.map(([x, z]): Point => [place(x), z]).reverse() : far);
}

/** Eight-sided bay round the corner between a broad and a narrow front. */
function turret(m: Street, l: number, flip: boolean) {
  const path: Point[] = [
    [l - 3.6, 0],
    [l - 3.6, 0.45],
    [l - 2.8, 1],
    [l - 1, 1],
    [l + 1, -1],
    [l + 1, -2.6],
    [l + 0.45, -3.4],
    [l, -3.4],
  ];
  bay(m, flip ? path.map(([x, z]): Point => [l - x, z]).reverse() : path);
}

/** Narrow front of the western wing: a grid of steel over the four top storeys. */
function west(m: Street, l: number) {
  panel(m, [3.5, 4.6], [FOOT, HIGH - 4 * F + 0.9]);
  windows(m, 4.9, 6.3);
  balconies(m, [6.8, 11], 1.5, [4, N]);
  windows(m, 11.5, l - 0.5);
  const [x0, x1, y0, y1] = [4.7, 11.4, floor(3) - 0.4, TOP + 0.8];
  m.box(
    [(x0 + x1) / 2, y0, 0.5],
    [x1 - x0, y1 - y0, 0.12],
    paint("#8696a0", 0.06),
  );
  const steel = metal("#b3bfc5", 0.06);
  for (let i = 0; i <= 8; i++)
    m.box([x0 + ((x1 - x0) * i) / 8, y0, 0.58], [0.06, y1 - y0, 0.08], steel);
  for (let y = y0; y <= y1; y += 0.92)
    m.box([(x0 + x1) / 2, y, 0.58], [x1 - x0, 0.06, 0.08], steel);
}

/** Narrow front of the eastern wing: two stacks of balconies, a blade between. */
function east(m: Street, l: number) {
  windows(m, 0.4, 1.4);
  balconies(m, [1.7, 5.3], 1.3, [0, N]);
  balconies(m, [5.7, 9.4], 1.7, [0, N]);
  m.box([5.5, 0, 0.95], [0.26, TOP + 5, 1.9], plain);
  panel(m, [l - 4.3, l - 3.5], [FOOT, HIGH - 5 * F]);
}

/** Back of the recess: two rows of white windows, floors with glass before them. */
function recess(m: Street, l: number) {
  const [front, rail] = [new Faces(), new Faces()];
  sheetOf(m, l);
  for (let k = 1; k < N; k++) {
    const y = floor(k);
    front.slab(boxed(0.2, l - 0.2, 0.8), y - 0.35, y + 0.25, true);
    rail.band(
      [
        [0.2, 0.8],
        [l - 0.2, 0.8],
      ],
      y + 0.25,
      y + 1,
    );
  }
  front.into(m, plain, paint("#6f7c86", 0.05));
  rail.into(m, paint("#9db9bd", 0.08));
  for (const x of [0.25, l / 2, l - 0.25])
    m.box([x, 0, 0.75], [0.3, HIGH - F, 0.4], plain);
  // Barrel roof of slats, its round end to the street.
  const r = l / 2 + 0.3;
  const y = HIGH - F + 0.6;
  m.sheet(
    16,
    1,
    (u, v): Vec => [
      l / 2 - Math.cos(u * Math.PI) * r,
      y + Math.sin(u * Math.PI) * r * 0.95,
      2 - v * 9,
    ],
    louvres("#c5cdd1", 1.2, 0.3),
    [Math.PI * r, 9],
  );
  m.sheet(
    16,
    1,
    (u, v): Vec => [
      l / 2 - Math.cos(u * Math.PI) * r * v,
      y + Math.sin(u * Math.PI) * r * 0.95 * v,
      1.2,
    ],
    paint("#39454d", 0.05),
  );
}

const sheetOf = (m: Street, l: number) =>
  curtain(
    m,
    [
      [0, 0.04],
      [l, 0.04],
    ],
    FOOT,
    HIGH - F,
    facade("#e3e7e6", "#3b7f98", {
      pane: l / 4,
      storey: F,
      band: 0.3,
      pier: 0.08,
      depth: 0.08,
    }),
    FOOT,
  );

/** Slatted vault on the roof of a wing, a mast beside it, frames of steel. */
function vault(m: Street, at: Point, turn: number, flip: number) {
  m.at(at[0], TOP, at[1], turn, () => {
    const slats = louvres("#e6dfc9", 2.2, 0.42);
    const [a, b, h] = [8.8, 5.6, 6.6];
    m.sheet(
      20,
      6,
      (u, v): Vec => {
        const t = u * Math.PI * 2;
        const k = Math.cos((v * Math.PI) / 2);
        // Flat ends: a vault, not a dome.
        const c = Math.cos(t);
        return [
          Math.sign(c) * Math.abs(c) ** 0.6 * a * k ** 0.5,
          0.6 + Math.sin((v * Math.PI) / 2) * h,
          Math.sin(t) * b * k,
        ];
      },
      slats,
      [44, 9],
    );
    m.box([0, 0, 0], [17.8, 0.7, 11.2], plain);
    const mast = paint("#7f8d97", 0.05);
    m.bar(
      [
        [9.6 * flip, 0, 4.4],
        [9.6 * flip, 13.5, 4.4],
      ],
      0.24,
      mast,
      4,
      0.03,
    );
    // Frames for the cradles lean out over the edge.
    const steel = metal("#aab4ba", 0.05);
    m.at(10.4 * flip, -2.6, 1.4, 0.5 * flip, () => {
      for (let i = 0; i <= 4; i++) {
        m.box([i * 0.9 * flip, i * 0.25, 0], [0.07, 4.2, 0.07], steel);
        m.bar(
          [
            [0, i * 1.05, 0],
            [3.6 * flip, i * 1.05 + 1, 0],
          ],
          0.035,
          steel,
          4,
        );
      }
    });
  });
}

export function marinaResidence(m: Street, near: (p: Point) => Point) {
  const ring = RING.map(near);
  m.solid(ring, -0.3, TOP, grey, paint("#8d9296"));
  const side = (k: number, build: (l: number) => void) =>
    before(m, ring[k], ring[(k + 1) % ring.length], build);
  side(1, (l) => {
    broad(m, l, false);
    turret(m, l, false);
  });
  side(2, (l) => west(m, l));
  side(8, (l) => east(m, l));
  side(9, (l) => {
    broad(m, l, true);
    turret(m, l, true);
  });
  side(5, (l) => recess(m, l));
  for (const k of [4, 6]) side(k, (l) => windows(m, 0.6, l - 0.6));
  for (const k of [3, 7]) side(k, (l) => windows(m, 1.4, l - 1.6));
  // Away from the station: windows in pairs, one stack of balconies on each side.
  for (const k of [0, 10])
    side(k, (l) => {
      windows(m, 1.4, 3);
      balconies(m, [l / 2 - 2.6, l / 2 + 2.6], 1.4, [0, N], [3, 7]);
      windows(m, l - 3, l - 1.4);
    });
  for (const k of [12, 13, 14, 15])
    side(k, (l) => {
      windows(m, l * 0.12, l * 0.42);
      windows(m, l * 0.58, l * 0.88);
    });
  for (const [p, flip, a, b] of [
    [[-208.8, 610.4], 1, 1, 2],
    [[-179.6, 611.2], -1, 9, 10],
  ] as [Point, number, number, number][]) {
    const [u, v] = [ring[a], ring[b]];
    vault(m, near(p), Math.atan2(u[1] - v[1], v[0] - u[0]), flip);
  }
  // Foot in the shade of the trees.
  m.solid(
    ring.map(([x, z]): Point => [x * 1.004, z * 1.004]),
    -0.3,
    FOOT - 0.1,
    paint("#8b969b", 0.06),
    plain,
  );
}
