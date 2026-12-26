// Opal Tower on Al Seba Street: piers of white stone, between them balconies whose
// solid rails run out to a point under dark blue glass, a field of blue mirror glass
// in the front, two square plates tilted over the roof, and at its foot loggias
// behind pillars with the restaurant Occasions. Read off photographs from the street,
// December 2026; the two sides away from the street follow the others (a guess).
import { metal, paint, paved, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  glazed,
  hedgeBlock,
  lining,
  near,
  on,
  pane,
  type Street,
} from "./nasaq-kit";
import { palm } from "./street-green";
import { shade } from "./street-kit";
import { letters, picture } from "./street-signs";

/** Front and depth of the tower, height of a storey, foot and head of the balconies. */
const WIDE = 21.4;
const DEEP = 36.4;
const F = 3.33;
const FIRST = 14.5;
const LAST = 25;
const y = (k: number) => FIRST + F * k;
const TOP = y(LAST) + 5.2;

const STONE = paved("#e0dbd0", 1.3, 0.66, 0.1);
const PLAIN = paint("#e0dbd0", 0.12);
const UNDER = paint("#cdc6b8", 0.1);
const DARK = paint("#23282d", 0.05);
const RAIL = { hex: "#1d3f7a", body: 0.72 };
const BAY = { frame: "#d9d6cd", glass: "#3c74bd", bar: 0.06, depth: 0.04 };
const FIELD = { frame: "#8fa6bd", glass: "#2a62aa", bar: 0.07, depth: 0.03 };
const DOOR = { frame: "#d8d6cf", glass: "#27343d", bar: 0.08, depth: 0.05 };

/** What fills a side from left to right: piers, blue glass, balconies. */
type Bay =
  | { kind: "pier" | "glass" | "field"; x: Point }
  /** The rail runs from the left end out to its corner and back to the right end. */
  | { kind: "balcony"; x: Point; corner: Point; ends: Point };

const FRONT: Bay[] = [
  { kind: "pier", x: [0, 0.9] },
  { kind: "balcony", x: [0.9, 8.2], corner: [3.3, 2.3], ends: [0.7, 0.25] },
  { kind: "field", x: [8, 13.5] },
  { kind: "balcony", x: [13.3, 21], corner: [15.6, 2.3], ends: [0.4, 0.35] },
  { kind: "pier", x: [20.5, WIDE] },
];
const SIDE: Bay[] = [
  { kind: "pier", x: [0, 3] },
  { kind: "balcony", x: [3, 7.7], corner: [5.7, 1.7], ends: [0.25, 0.3] },
  { kind: "glass", x: [7.7, 11] },
  { kind: "pier", x: [11, 14] },
  { kind: "balcony", x: [14, 22.4], corner: [19.6, 1.9], ends: [0.3, 0.3] },
  { kind: "pier", x: [22.4, 25.4] },
  { kind: "glass", x: [25.4, 28.7] },
  { kind: "balcony", x: [28.7, 33.4], corner: [31.2, 1.7], ends: [0.3, 0.25] },
  { kind: "pier", x: [33.4, DEEP] },
];

/** One side of the tower: x from its left end, z out of the wall. */
function side(m: Street, bays: Bay[], detail: boolean) {
  const [stone, white, under, dark] = [
    new Faces(),
    new Faces(),
    new Faces(),
    new Faces(),
  ];
  for (const bay of bays) {
    const [a, b] = bay.x;
    if (bay.kind === "pier") {
      const z = 0.35;
      stone.quad([a, 13, z], [b, 13, z], [b, TOP, z], [a, TOP, z]);
      stone.quad([b, 13, z], [b, 13, -1.4], [b, TOP, -1.4], [b, TOP, z]);
      stone.quad([a, 13, -1.4], [a, 13, z], [a, TOP, z], [a, TOP, -1.4]);
      continue;
    }
    if (bay.kind !== "balcony") {
      const look = bay.kind === "field" ? FIELD : BAY;
      const n = Math.round((b - a) / (bay.kind === "field" ? 1.35 : 1.65));
      for (const k of count(0, LAST)) {
        const foot = bay.kind === "field" ? 0 : 0.95;
        glazed(m, [a, b, y(k) + foot, y(k) + F], 0, [n, 2], look);
        if (foot)
          white.quad(
            [a, y(k), 0.12],
            [b, y(k), 0.12],
            [b, y(k) + foot, 0.12],
            [a, y(k) + foot, 0.12],
          );
        else
          white.quad(
            [a, y(k) - 0.05, 0.05],
            [b, y(k) - 0.05, 0.05],
            [b, y(k) + 0.07, 0.05],
            [a, y(k) + 0.07, 0.05],
          );
      }
      continue;
    }
    const [c, z] = bay.corner;
    const path: Point[] = [
      [a, bay.ends[0]],
      [c, z],
      [b, bay.ends[1]],
    ];
    dark.quad(
      [a, FIRST, -1.35],
      [b, FIRST, -1.35],
      [b, y(LAST) + F, -1.35],
      [a, y(LAST) + F, -1.35],
    );
    for (const k of count(0, LAST)) {
      const h = y(k);
      white.band(path, h, h + 1);
      under.quad([a, h, -1.35], [b, h, -1.35], [b, h, path[2][1]], [c, h, z]);
      under.quad(
        [a, h, -1.35],
        [a + 0.01, h, -1.35],
        [c, h, z],
        [a, h, path[0][1]],
      );
      const wide = (b - a - 0.7) / (b - a > 6 ? 2 : 1);
      for (const i of count(0, b - a > 6 ? 1 : 0)) {
        const x = a + 0.35 + i * wide;
        glazed(
          m,
          [x + 0.15, x + wide - 0.15, h + 0.35, h + 2.75],
          -1.3,
          [Math.max(Math.round(wide / 1.1), 2), 1],
          DOOR,
        );
      }
      if (k > 13 && !detail) continue;
      for (const i of [1, 2]) {
        const [p, q] = [path[i - 1], path[i]];
        pane(
          m,
          [
            [p[0], h + 1.02, p[1] - 0.08],
            [q[0], h + 1.02, q[1] - 0.08],
            [q[0], h + 1.74, q[1] - 0.08],
            [p[0], h + 1.74, p[1] - 0.08],
          ],
          RAIL,
        );
      }
    }
  }
  stone.into(m, STONE);
  white.into(m, PLAIN);
  under.into(m, UNDER);
  dark.into(m, DARK);
}

/** Head of the tower: a set-back storey of glass, open frames, the tilted plates. */
function crown(m: Street) {
  chest(
    m,
    [0.4, WIDE - 0.4],
    [TOP - 5.2, TOP - 0.6],
    [-DEEP + 0.4, -0.6],
    PLAIN,
  );
  for (const [a, b, turn, x, z] of [
    [2.4, 18.8, 0, 0, -0.5],
    [3, 33, Math.PI / 2, WIDE - 0.3, 0],
    [3, 33, -Math.PI / 2, 0.3, -DEEP],
  ])
    m.at(x, 0, z, turn, () => {
      for (const i of [0, 1])
        glazed(
          m,
          [a, b, TOP - 4.8 + i * 2.2, TOP - 3.1 + i * 2.2],
          0.05,
          [Math.round((b - a) / 1.6), 1],
          FIELD,
        );
    });
  // Upper storeys stand back, with bands of blue glass between white slabs.
  chest(m, [4.5, WIDE - 2], [TOP - 0.6, TOP + 7.6], [-DEEP + 5, -3.2], PLAIN);
  on(m, [4.5, -3.15], [WIDE - 2, -3.15], TOP, (w) => {
    for (const i of [0, 1])
      glazed(m, [0.4, w - 0.4, 0.7 + i * 3.3, 2.9 + i * 3.3], 0, [9, 1], FIELD);
  });
  // Frame of four posts and four beams over the long balconies of each side.
  const frame = new Faces();
  for (const s of [0, 1])
    m.at(s ? WIDE : 0, 0, s ? 0 : -DEEP, s ? Math.PI / 2 : -Math.PI / 2, () => {
      for (const i of count(0, 3))
        chest(
          m,
          [13.9 + i * 2.55, 14.75 + i * 2.55],
          [TOP - 1.6, TOP + 7.4],
          [-0.9, 0.3],
          PLAIN,
        );
      for (const i of count(0, 3))
        chest(
          m,
          [13.9, 22.4],
          [TOP - 1.4 + i * 2.75, TOP - 0.6 + i * 2.75],
          [-0.8, 0.2],
          PLAIN,
        );
    });
  frame.into(m, PLAIN);
  // Two square plates that rise outwards, one over the street, one at the rear.
  const plate = (x: number, z: number, turn: number) =>
    m.at(x, TOP + 6.4, z, turn, () => {
      const f = new Faces();
      const [w, lift, reach] = [5.4, 7.2, 8.4];
      const slope = (u: number, v: number, d: number): Vec => [
        u * w,
        v * lift - d * 0.7,
        v * reach + d * 0.55,
      ];
      f.quad(slope(-1, 0, 0), slope(1, 0, 0), slope(1, 1, 0), slope(-1, 1, 0));
      f.quad(slope(-1, 0, 1), slope(-1, 1, 1), slope(1, 1, 1), slope(1, 0, 1));
      for (const s of [-1, 1]) {
        const q = [
          slope(s, 0, 0),
          slope(s, 1, 0),
          slope(s, 1, 1),
          slope(s, 0, 1),
        ];
        if (s > 0) f.quad(q[0], q[3], q[2], q[1]);
        else f.quad(q[0], q[1], q[2], q[3]);
      }
      f.quad(slope(-1, 1, 1), slope(-1, 1, 0), slope(1, 1, 0), slope(1, 1, 1));
      f.into(m, paved("#e6d9bd", 1.1, 1.1, 0.12));
      for (const u of [-3.2, 3.2])
        m.box([u, -6.6, 0.6], [0.9, 7.4, 0.9], PLAIN);
    });
  plate(WIDE - 6.2, -4.6, 0.12);
  plate(4.6, -DEEP + 9.4, -Math.PI / 2 + 0.1);
}

/** Pillars, two storeys of loggias and the white band with the name of the house. */
function foot(m: Street) {
  const [W, H0, H1] = [27.6, 11.9, 13.5];
  chest(m, [0.3, 21], [-0.4, H1], [-DEEP, -3], paint("#4a4f52", 0.12));
  chest(m, [-1, W], [H0, H1], [-9, 1.2], PLAIN);
  chest(m, [-1, 2], [H0 - 0.6, H1 - 0.3], [-DEEP, -9], PLAIN);
  const pillars: Point[] = [
    [1.3, 3.3],
    [5.7, 7.9],
    [18.4, 20.5],
    [23.3, 25.2],
  ];
  for (const [a, b] of pillars)
    chest(m, [a, b], [-0.5, H0], [-1.3, 0.75], STONE);
  for (const z of [-6.4, -13, -19.6, -26.2, -33])
    chest(m, [-0.6, 0.9], [-0.5, H0], [z - 1.6, z], STONE);
  for (const [k, h] of [
    [0, 5.75],
    [1, 8.7],
  ]) {
    chest(m, [-0.6, W - 1], [h, h + 0.95], [-3, 0.35], PLAIN);
    chest(m, [-0.6, 1], [h, h + 0.95], [-DEEP, -3], PLAIN);
    for (const [a, b] of [
      [-0.5, 1.3],
      [3.3, 5.7],
      [7.9, 18.4],
      [20.5, 23.3],
    ])
      pane(
        m,
        [
          [a, h + 0.97, 0.2],
          [b, h + 0.97, 0.2],
          [b, h + 1.7, 0.2],
          [a, h + 1.7, 0.2],
        ],
        RAIL,
      );
    // Rooms behind them.
    const n = k ? 8 : 7;
    glazed(m, [0.4, 20.9, h + 0.95, h + 2.9], -2.95, [n * 2, 1], DOOR);
  }
  m.at(0.25, 0, -DEEP, -Math.PI / 2, () => {
    for (const h of [0.2, 6.7, 9.65])
      glazed(m, [0.5, DEEP - 3.4, h, h + 2.2], 0.02, [22, 1], DOOR);
  });
  letters(m, "OPAL TOWER", [5.5, 12.75, 1.22], 0, {
    high: 1.02,
    wide: 9.2,
    font: "serif",
    color: "#2b2d30",
    side: "#1c1d1f",
    deep: 0.12,
  });
  letters(m, "برج اوبال", [21.9, 12.85, 1.22], 0, {
    high: 0.95,
    wide: 8.4,
    color: "#2b2d30",
    side: "#1c1d1f",
    deep: 0.12,
  });
}

/** Restaurant in the foot: board, glass canopy, terrace of granite with its hedge. */
function occasions(m: Street) {
  glazed(m, [3.4, 18.3, 0.9, 3.7], -0.6, [9, 1], {
    frame: "#3a3d3e",
    glass: "#4a3a2c",
    bar: 0.05,
    depth: 0.05,
  });
  chest(m, [7.9, 18.4], [4.3, 5.7], [-0.2, 0.15], paint("#1f3a2c", 0.2));
  letters(m, "OCCASIONS", [13.1, 5.12, 0.17], 0, {
    high: 0.62,
    wide: 5.6,
    font: "serif",
    color: "#d8c79a",
    light: "front",
    strong: 0.6,
  });
  letters(m, "RESTAURANT & COFFEE SHOP LLC", [13.1, 4.58, 0.17], 0, {
    high: 0.17,
    wide: 4.6,
    color: "#d8c79a",
  });
  for (const [x, seed] of [
    [9, 2.4],
    [17.4, 6.1],
  ])
    picture(m, [x, 5, 0.17], 0, {
      w: 1.9,
      h: 1.2,
      seed,
      colors: ["#b8261c", "#f3c08a"],
      glow: 0.5,
    });
  // Canopy of glass on thin steel, tables of the terrace below it.
  const steel = metal("#9ba0a2", 0.08);
  chest(m, [2.4, 20], [3.82, 3.95], [0.8, 4.6], paint("#5b6b6b", 0.1));
  for (const x of [2.6, 8.4, 14.2, 19.8])
    m.box([x, 0.9, 4.4], [0.1, 3, 0.1], steel);
  const granite = paved("#8a6a55", 1, 0.5, 0.08);
  chest(m, [3.8, 18.6], [-0.4, 1.35], [6.4, 6.8], granite);
  chest(m, [3.8, 18.6], [-0.4, 0.9], [0.4, 6.4], granite);
  hedgeBlock(m, [4, 18.2], [1.2, 2.1], [5.8, 6.5]);
  // Ramp to its left behind a white cheek, steps with a rail to its right.
  const f = new Faces();
  f.quad([-3, 0, 6.6], [3.8, 0, 6.6], [3.8, 0.95, 6.6], [-3, 0.15, 6.6]);
  f.quad([-3, 0.15, 6.6], [3.8, 0.95, 6.6], [3.8, 0.95, 4.8], [-3, 0.15, 4.8]);
  f.into(m, PLAIN);
  for (const i of count(0, 4))
    chest(
      m,
      [18.6, 21.4],
      [-0.2, 0.18 * (i + 1)],
      [4.6 + (4 - i) * 0.34, 4.94 + (4 - i) * 0.34],
      granite,
    );
  shade(m, [11, 0, 4], 16, 6, 0, { dark: 0.35, rim: 0.5 });
  for (const x of [9.1, 22.5])
    palm(m, [x, 0, 7.6], "washingtonia", { high: 7.4, turn: x });
}

/** White house of the transformer with its louvred door, a hedge beside it. */
function hut(m: Street) {
  chest(m, [0, 4.1], [-0.4, 4.2], [-5.6, 0], paint("#e4e3de", 0.14));
  const f = new Faces();
  lining(f, [1.3, 3, 0.1, 2.5], 0.02, 0.01);
  f.into(m, PLAIN);
  glazed(m, [1.3, 3, 0.1, 2.5], 0.015, [2, 14], {
    frame: "#d3d3ce",
    glass: "#8d918f",
    bar: 0.05,
    depth: 0.02,
  });
  near(m, () => m.box([0.35, 2.4, 0.03], [0.05, 1.7, 0.05], metal("#8b9092")));
  hedgeBlock(m, [-7.5, -0.4], [0, 1.9], [-1.4, 0.2]);
  shade(m, [2, 0, 0], 4.2, 0.6, 0, { dark: 0.35, rim: 0.3 });
}

/** The tower from its northern corner: x along the front, z out to the street. */
export function opalTower(m: Street) {
  side(m, FRONT, true);
  m.at(0, 0, -DEEP, -Math.PI / 2, () =>
    side(m, [...SIDE].reverse().map(flip), true),
  );
  m.at(WIDE, 0, 0, Math.PI / 2, () => side(m, SIDE, false));
  m.at(WIDE, 0, -DEEP, Math.PI, () => side(m, FRONT, false));
  crown(m);
  foot(m);
  occasions(m);
  m.at(-17.1, 0, 19.9, 0.195, () => hut(m));
}

/** The same bay seen in a mirror, for the side that runs the other way. */
function flip(bay: Bay): Bay {
  const x: Point = [DEEP - bay.x[1], DEEP - bay.x[0]];
  if (bay.kind !== "balcony") return { ...bay, x };
  return {
    kind: "balcony",
    x,
    corner: [DEEP - bay.corner[0], bay.corner[1]],
    ends: [bay.ends[1], bay.ends[0]],
  };
}
