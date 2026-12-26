// Rove Dubai Marina: grey stone with pairs of tall blades between the windows, a
// lattice under the roof with the name in Arabic, and a dark base behind lattice
// screens under a wide flat brim. x runs along its long side to the south, z out
// of it to the west; after photographs of December 2026 and the plan.
import {
  fabric,
  facade,
  lamp,
  metal,
  paint,
  paved,
  rect,
  turned,
  type Vec,
  weave,
} from "./coat";
import { Faces } from "./jlt-kit";
import { count, opening, Skin, slabs } from "./kg-kit";
import { roveBase } from "./kg-rove-base";
import type { Point } from "./kit";
import { hedge, palm, plant, potted, tree } from "./street-green";
import { bollard, pool, rod, Street } from "./street-kit";
import { faces } from "./street-shapes";
import { letters, shape } from "./street-signs";

/** Left end of the long west side as one stands before it, and its turn. */
export const ROVE: Point = [-14779.46, 14136.73];
export const ROVE_TURN = -1.8206;

const STOREY = 3.23;
const SILL = 12.9;
/** The walls beside the long side, and the lower ones of the northern end. */
const [TOP, LOWER] = [73.4, 72.4];
/** Top of the blades, and the lattice between them. */
const [RIB, NET] = [74.2, [64.95, 72.6] as Point];
/** Two thin walls beside the hollow stand high above the roof. */
const [FIN, CORE] = [78.2, 77];
/** The plain walls to both sides of the rows of windows stand so far back. */
const STEP = 6;
/** The northern end: its face, and the two edges of it. */
const [NOSE, NEAR, FAR] = [-8.85, -STEP, -19.1];
/** A hollow between its two columns of windows. */
const [HOLLOW, LEFT, RIGHT] = [NOSE + 2.3, -15.6, -9.6];
const EAST = FAR - STEP;
const STONE = slabs("#b3ab9f", 0, 0.05, STOREY);
const BLADE = paint("#cfc4b0", 0.06);
const DARK = paint("#2c2e31", 0.02);
const BRONZE = paint("#4d4036", 0.03);
const LATTICE = weave("#c4a873", "#5a452b", 0.4, 0.3);
/** Thin lines of light on blades and pilasters. */
const LINE = lamp("#f3efe6", 0.9);
const WINDOW = opening(1.75, STOREY, "#6f9ccb", 0.12);
const SHADED = opening(1.75, STOREY, "#2c3136", 0.05);

/** Tall dark panes of the two floors at the foot. */
const BASE = facade("#1c1e20", "#4f5b5e", {
  pane: 1.75,
  storey: 3.9,
  band: 0.02,
  pier: 0.02,
  depth: 0.05,
});

/** How far the blades stand out before the windows. */
const DEEP = 0.5;

/** Two broad blades with a dark groove between them, `x` their left edge. */
function blades(m: Street, x: number, z: number, y0: number, y1: number) {
  // Their outer thirds end lower than the middle, like steps.
  for (const [u, w, less] of [
    [0.05, 0.24, 0.8],
    [0.29, 0.4, 0],
    [0.97, 0.4, 0],
    [1.37, 0.24, 0.8],
  ])
    m.box([x + u + w / 2, y0, z - DEEP / 2], [w, y1 - y0 - less, DEEP], BLADE);
  m.box([x + 0.83, y0, z - DEEP + 0.1], [0.3, y1 - y0 - 0.5, 0.2], BRONZE);
  // Bronze on the sides towards the windows.
  for (const u of [0.035, 1.625])
    m.box([x + u, y0, z - DEEP / 2 - 0.03], [0.03, y1 - y0 - 1, 0.4], BRONZE);
  // After dark a line of light runs up the groove before the lattice.
  if (y1 > 70) m.box([x + 0.83, 65, z - 0.27], [0.07, 8.6, 0.05], LINE);
}

/** Frame of one window: a sill of stone, a narrow wing that opens. */
function frames(m: Street, x: number, z: number, wide: number, dark = false) {
  for (const k of count(0, 15)) {
    const y = SILL + k * STOREY;
    m.box(
      [x + wide / 2, y + 2.8, z + 0.05],
      [wide, STOREY - 2.8, 0.14],
      dark ? BRONZE : BLADE,
    );
    m.fine = true;
    m.box([x + 0.58, y, z + 0.02], [0.05, 2.8, 0.04], DARK);
    m.box([x + 0.29, y + 1.9, z + 0.02], [0.55, 0.05, 0.04], DARK);
    m.fine = false;
  }
}

/** The long side: eight rows of windows between nine pairs of blades. */
function field(m: Street, seed: number) {
  const glass = new Skin();
  const [a, b]: Point[] = [
    [0, -DEEP],
    [30.3, -DEEP],
  ];
  const wall = new Skin().wall(a, b, SILL - 0.6, TOP, []);
  wall.into(m, STONE);
  for (const i of count(0, 7)) {
    const x = 1.45 + i * 3.56;
    for (const k of count(0, 15)) {
      const y = SILL + k * STOREY;
      glass.hole(
        a,
        b,
        [x, x + 1.9],
        [y, y + 2.8],
        seed + i * 16 + k,
        [1.75, STOREY],
        0.03,
      );
    }
  }
  glass.into(m, WINDOW);
  for (const i of count(0, 7)) frames(m, 1.45 + i * 3.56, -DEEP, 1.9);
  // Pierced plates of bronze under the roof.
  const net = new Skin();
  net.hole(a, b, [0.2, 30.1], NET, 0, [31, 73], 0.05).into(m, LATTICE);
  for (const i of count(0, 8)) blades(m, -0.2 + i * 3.56, 0, SILL - 0.6, RIB);
}

/** Column of windows of all storeys on a wall that faces north. */
function column(
  m: Street,
  x: number,
  from: number,
  wide: number,
  dark = false,
) {
  const s = new Skin();
  const [a, b]: Point[] = [
    [x, from],
    [x, from + wide],
  ];
  for (const k of count(0, 15)) {
    const y = SILL + k * STOREY;
    s.hole(a, b, [0, wide], [y, y + 2.8], k + from * 9, [1.75, STOREY], 0.03);
  }
  s.into(m, dark ? SHADED : WINDOW);
  m.at(x, 0, from, -Math.PI / 2, () => frames(m, 0, 0, wide, dark));
  // Below the storeys the same strip goes on as dark glass down to the drive.
  for (const y of [0.35, 4.45, 8.55])
    m.sheet(1, 1, (u, v) => [x - 0.03, y + 3.9 * v, from + wide * u], BASE, [
      wide,
      3.9,
    ]);
}

/**
 * The northern end, narrower than the rest: two columns of windows, each beside a
 * pair of blades, a hollow with darker windows between them, a lattice above.
 */
function nose(m: Street) {
  const s = new Skin();
  s.wall([NOSE, FAR], [NOSE, LEFT], 0, LOWER, []);
  s.wall([NOSE, LEFT], [HOLLOW, LEFT], 0, FIN, []);
  s.wall([HOLLOW, LEFT], [HOLLOW, RIGHT], 0, CORE, []);
  s.wall([HOLLOW, RIGHT], [NOSE, RIGHT], 0, FIN, []);
  s.wall([NOSE, RIGHT], [NOSE, NEAR], 0, LOWER, []);
  s.into(m, STONE);
  column(m, NOSE, -18.35, 1.55);
  column(m, NOSE, -8.35, 1.7);
  column(m, HOLLOW, -15.6, 1.5, true);
  const net = new Skin();
  for (const [x, z, wide, low, high] of [
    [NOSE, -18.35, 1.55, 65, LOWER - 0.3],
    [NOSE, -8.35, 1.7, 65, LOWER - 0.3],
    [HOLLOW, -15.6, 6, 66.2, CORE - 0.2],
  ])
    net.hole([x, z], [x, z + wide], [0, wide], [low, high], 0, [4, 6], 0.05);
  net.into(m, LATTICE);
  for (const z of [-16.2, -8.98])
    m.at(NOSE, 0, z, -Math.PI / 2, () => blades(m, -0.795, DEEP, 0.1, 73.2));
  // The two walls beside the hollow, and what stands between them on the roof.
  for (const [z, side] of [
    [LEFT, -1],
    [RIGHT, 1],
  ]) {
    m.box(
      [(NOSE - DEEP - 0.3) / 2, LOWER - 3, z + side * 0.24],
      [-NOSE + DEEP - 0.3, FIN - LOWER + 3, 0.46],
      BLADE,
    );
    m.box(
      [NOSE - DEEP - 0.02, 0.1, z + side * 0.24],
      [0.06, FIN - 0.7, 0.14],
      BRONZE,
    );
  }
  m.box(
    [HOLLOW / 2 + 0.05, LOWER - 1, (LEFT + RIGHT) / 2],
    [-HOLLOW, CORE - LOWER + 1, RIGHT - LEFT],
    paint("#b3ab9f", 0.05),
  );
  // Piers with a groove at both corners, clean on top.
  for (const z of [NEAR - 0.3, FAR + 0.3]) {
    m.box([NOSE - 0.06, 0, z], [0.3, LOWER + 1, 0.62], BLADE);
    m.box([NOSE - 0.22, 0, z], [0.04, LOWER + 0.4, 0.16], BRONZE);
  }
}

/** Plain walls beside the rows of windows, and the roofs. */
function ends(m: Street) {
  const back = FAR;
  const s = new Skin();
  s.wall([NOSE, NEAR], [0, NEAR], 0, LOWER, []).wall(
    [0, NEAR],
    [0, 0],
    0,
    TOP,
    [],
  );
  s.wall([30.3, 0], [30.3, NEAR], 0, TOP, []);
  s.wall([30.3, NEAR], [37, NEAR], 0, 69, []);
  s.wall([37, NEAR], [37, back], 0, 69, []);
  s.wall([37, back], [30.3, back], 0, 69, []);
  s.wall([0, back], [NOSE, back], 0, LOWER, []);
  s.wall([0, EAST], [0, back], 0, TOP, []);
  s.wall([30.3, back], [30.3, EAST], 0, TOP, []);
  s.into(m, STONE);
  nose(m);
  const roof = new Faces();
  const lid = (x0: number, x1: number, z0: number, z1: number, y: number) =>
    roof.slab(
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      y - 0.02,
      y - 0.01,
      true,
      y,
    );
  lid(0, 30.3, 0, EAST, TOP);
  lid(HOLLOW, 0, NEAR, back, LOWER);
  lid(NOSE, HOLLOW, NEAR, RIGHT, LOWER);
  lid(NOSE, HOLLOW, LEFT, back, LOWER);
  lid(30.3, 37, NEAR, back, 69);
  roof.into(m, paint("#8f8b86", 0.02));
}

/** The name in thick strokes of bronze before the lattice, a metre from the blades. */
function name(m: Street) {
  const look = paint("#66564b", 0.12);
  const line = (list: Point[]) =>
    rod(
      m,
      list.map(([x, y]): Vec => [x, y, 1]),
      0.26,
      look,
      6,
    );
  const ring = ([x, y]: Point, r: number) =>
    line(
      count(0, 14).map((k): Point => {
        const a = (k / 14) * Math.PI * 2;
        return [x + Math.cos(a) * r, y + Math.sin(a) * r];
      }),
    );
  line([
    [4.59, 68.86],
    [4.48, 69.46],
    [3.92, 69.7],
    [3.16, 69.41],
    [2.66, 68.56],
    [2.75, 67.65],
    [3.36, 67.05],
    [4.36, 66.95],
    [12.83, 67.03],
    [15.4, 67.3],
  ]);
  ring([14.16, 68.6], 1.25);
  for (const [x, y] of [
    [14.22, 71.68],
    [13.8, 70.95],
    [14.68, 70.95],
  ])
    m.box([x, y - 0.27, 1], [0.54, 0.54, 0.5], look);
  ring([19.58, 68.8], 1.3);
  line([
    [20.88, 68.9],
    [20.85, 67.5],
    [20.56, 66.4],
    [19.92, 65.86],
  ]);
  line([
    [26.03, 70.13],
    [25.5, 69.9],
    [25.5, 68.56],
    [25.44, 67.26],
    [25.15, 66.36],
    [24.73, 65.82],
  ]);
  m.fine = true;
  for (const x of [3.6, 8.8, 13.9, 19.5, 25.5])
    m.box([x, 67.4, 0.5], [0.08, 0.08, 1], DARK);
  m.fine = false;
  // Towards the street the four letters stand on every other pair of blades.
  m.at(30.3, 0, EAST, Math.PI, () => {
    for (const [i, c] of [..."ROVE"].entries())
      letters(m, c, [0.6 + (1 + i * 2) * 3.56, 69.8, 0.35], 0, {
        high: 4.6,
        font: "slab",
        weight: 400,
        color: "#5b5655",
        side: "#47433f",
        deep: 0.35,
      });
  });
}

/** Signs on the plain wall towards the street. */
function signs(m: Street) {
  // Seen from the street the wall runs from the blades to the narrow end.
  m.at(0, 0, FAR, Math.PI, () => {
    const z = 0.03;
    shape(m, "disc", [4.3, 11.5, z], 0, { size: 2.5, color: "#f2f1ec" });
    const black = { color: "#1b1c1d", layer: 1 };
    letters(m, "The", [4.4, 11.95, z], 0, {
      ...black,
      high: 0.28,
      font: "script",
    });
    letters(m, "Daily", [4.3, 11.35, z], 0, {
      ...black,
      high: 0.62,
      wide: 1.95,
      font: "script",
    });
    const white = { color: "#eceae4", light: "front" as const };
    letters(m, "Choithrams", [4.6, 7.35, z], 0, {
      ...white,
      high: 0.36,
      wide: 2.7,
      deep: 0.05,
    });
    m.box([4.6, 7.02, z], [2.7, 0.04, 0.04], paint("#eceae4", 0.3));
    letters(m, "شويترامس", [5.3, 6.8, z], 0, { ...white, high: 0.17 });
  });
}

/** Way in at the narrow north end: dark mirrors under a folded roof of steel. */
function entrance(m: Street) {
  m.at(NOSE, 0, -15.2, -Math.PI / 2, () => {
    // Local x runs along the wall, z out to the street.
    m.sheet(
      1,
      1,
      (u, v) => [-3.8 + 9.4 * u, 0.15 + 6.05 * v, 0.06],
      facade("#1d1f20", "#5d6a66", {
        pane: 1.88,
        storey: 3.02,
        band: 0.02,
        pier: 0.03,
        depth: 0.05,
      }),
      [9.4, 6.05],
    );
    for (const x of count(0, 5))
      m.box([-3.8 + x * 1.88, 0, 0.1], [0.09, 6.3, 0.12], DARK);
    for (const y of [2.9, 6.2]) m.box([0.9, y, 0.1], [9.4, 0.1, 0.12], DARK);
    // The roof is thick at the wall and thin at its tip, twelve metres out; a fold
    // runs across it. Plan, underside and top of its corners from the wall outwards.
    const steel = paint("#5a5c60", 0.08);
    const under = paint("#4a4c4f", 0.14);
    const row = (
      out: number,
      left: number,
      right: number,
      low: number,
      high: number,
    ): Vec[] => [
      [left, low, out],
      [right, low, out],
      [right, high, out],
      [left, high, out],
    ];
    const rows = [
      row(0.1, -4.4, 5.3, 6.5, 7.8),
      row(6.4, -3.4, 4.2, 6.5, 7.75),
      row(12.4, -2.2, 3.1, 6.85, 7.3),
    ];
    const skin: Vec[] = [];
    const below: Vec[] = [];
    for (let i = 1; i < rows.length; i++) {
      const [[a, b, c, d], [e, f, g, h]] = [rows[i - 1], rows[i]];
      below.push(a, b, f, e);
      skin.push(h, g, c, d, f, b, c, g, a, e, h, d);
    }
    skin.push(...rows[2]);
    faces(m, skin, steel);
    faces(m, below, under);
    for (const x of [-1.7, 2.6])
      rod(m, [x, 0, 11.6, x, 6.9, 11.6], 0.07, metal("#77797b", 0.05), 8);
    for (const [x, z] of [
      [-2, 3],
      [2.6, 3],
      [-1.2, 8],
      [1.8, 8],
    ])
      m.box([x, 6.47, z], [0.3, 0.04, 0.3], lamp("#ffe3b4", 1.1));
    pool(m, [0, 0, 5], 16, "#ffdca6", 1);
    // Forecourt of grey blocks with pale stripes, falling to the pavement of the
    // street; poles, posts and trees on it.
    const fall = (z: number) => 0.14 - (z / 11.9) * 0.28;
    const court = (
      from: Point,
      to: Point,
      wide: number,
      up: number,
      hex: string,
    ) =>
      m.sheet(
        1,
        4,
        (u, v) => {
          const z = from[1] + (to[1] - from[1]) * (1 - v);
          return [
            from[0] + (to[0] - from[0]) * (1 - v) + wide * u,
            fall(z) + up,
            z,
          ];
        },
        paved(hex, 0.2, 0.1),
        [wide, Math.abs(to[1] - from[1])],
      );
    court([-20, 0.2], [-20, 11.9], 38, 0, "#56555a");
    for (const k of count(0, 6))
      court([-9 + k * 2.6, 1.5], [-7.4 + k * 2.6, 10.8], 0.8, 0.013, "#7d7a76");
    for (const k of count(0, 7))
      bollard(m, [-7 + k * 2, fall(11.2), 11.2], { kind: "steel" });
    for (const [x, z] of [
      [-15, 4],
      [-17.5, 8.6],
      [11.5, 4],
      [14.5, 8.4],
    ])
      tree(m, [x, fall(z), z], "olive", { high: 3.8, wide: 3 });
    for (const x of [-8.4, 8.4])
      potted(m, [x, 0.14, 1.2], {
        wide: 0.8,
        high: 0.8,
        color: "#2e2f31",
        plant: "ball",
      });
    // Olives in dark tubs on a low wall at the street, the letters of the house.
    m.box([-8.6, fall(9.6) - 0.3, 9.9], [7.6, 1, 0.7], paint("#8d8b87", 0.05));
    for (const k of count(0, 3)) {
      const x = -11.3 + k * 1.75;
      const y = fall(9.6) + 0.7;
      turned(
        m,
        [x, y, 9.9],
        [
          [0.46, 0],
          [0.56, 0.95],
          [0.5, 0.95],
          [0, 0.86],
        ],
        paint("#4b413a", 0.04),
        12,
      );
      tree(m, [x, y + 0.8, 9.9], "olive", {
        high: 2.7,
        wide: 2.5,
        seed: k + 5,
      });
    }
  });
}

/** Garden towards the drive: white sails, a stone figure, trees and a mural. */
function garden(m: Street) {
  const white = fabric("#f0efe9", 0.12);
  const steel = metal("#4a4c4e", 0.05);
  // Two rows of umbrellas like low pyramids, their posts in the middle.
  const [sx, sz] = [-7, 1.2];
  for (const side of [-1, 1])
    for (const k of count(0, 3)) {
      const [x, z] = [sx + side * 1.42, sz - 6.4 + k * 2.95];
      m.at(x, 2.45 + (k % 2) * 0.1, z, Math.PI / 4, () => {
        turned(
          m,
          [0, 0, 0],
          [
            [1.98, 0],
            [1, 0.42],
            [0.05, 0.95],
            [0, 0.95],
          ],
          white,
          4,
        );
        turned(
          m,
          [0, 0, 0],
          [
            [0.05, 0.9],
            [1.96, -0.02],
          ],
          white,
          4,
        );
      });
      rod(m, [x, 0, z, x, 3.3, z], 0.035, steel, 6);
    }
  // The figure: a tall stone with a window in its head.
  const pale = paint("#cbbfa8", 0.1);
  m.at(-9.8, 0, -2.9, 0.5, () => {
    m.box([0, 0, 0], [1.25, 0.35, 1.25], paint("#94765c"));
    m.tower(
      [
        { y: 0.35, p: rect(1, 0.7) },
        { y: 2.05, p: rect(0.86, 0.6) },
      ],
      pale,
      pale,
    );
    m.box([-0.3, 2.05, 0], [0.24, 0.75, 0.56], pale, 0, 0);
    m.box([0.34, 2.05, 0], [0.2, 0.75, 0.56], pale);
    m.box([0.06, 2.8, 0], [0.84, 0.42, 0.6], pale, 0, 0.1);
  });
  // White clouds painted on the plain wall, some red and yellow among them.
  for (const [x, y, w, h, hex] of [
    [-7.2, 4.9, 1.8, 0.8, "#d4d6d3"],
    [-6, 5.2, 1.7, 0.7, "#d4d6d3"],
    [-4.6, 4.6, 1.9, 0.7, "#d4d6d3"],
    [-6.7, 4.2, 1.6, 0.8, "#c3aca2"],
    [-5.4, 3.9, 1.1, 1, "#cdc6ae"],
    [-3.9, 3.9, 1.4, 0.8, "#d4d6d3"],
  ] as [number, number, number, number, string][])
    shape(m, "disc", [x - 0.6, y, 0.02 - STEP], 0, {
      size: w,
      tall: h,
      color: hex,
    });
  for (const [x, z, high] of [
    [-11.4, 1.2, 4.2],
    [-9.2, 3.9, 3.8],
    [-13.2, 6.6, 3.4],
    [-13.6, -5.2, 4.6],
    [-11.8, -2.4, 4],
    [-14.6, 3.4, 3.9],
    [-12.6, -8.2, 4.4],
    [-9.6, 6.4, 3.6],
    [-6.2, 5.6, 3.8],
    [-2.4, 5.2, 3.7],
    [2.2, 5.9, 3.5],
  ])
    tree(m, [x, 0.1, z], "olive", { high, wide: high * 0.95, seed: x * 3 + z });
}

/** Low pale wall between the hotel and the car park, small lamps on it. */
function border(m: Street) {
  // From the drive's mouth at the street to the ramp of the house next door.
  const line: Point[] = [
    [-15.7, 8.4],
    [-9, 8.3],
    [0, 8.2],
    [12, 8.1],
    [23, 8],
    [33.6, 8],
  ];
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const turn = Math.atan2(p[1] - q[1], q[0] - p[0]);
    const mid: Point = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    m.box(
      [mid[0], -0.5, mid[1]],
      [l + 0.05, 1.02, 0.62],
      paint("#c9c5bd", 0.06),
      turn,
    );
    m.fine = true;
    m.box([mid[0], 0.52, mid[1]], [0.3, 0.1, 0.16], DARK, turn);
    m.fine = false;
    pool(m, [mid[0], 0.5, mid[1]], 3, "#ffe2b8", 0.4);
  }
  hedge(
    m,
    line.map(([x, z]): Point => [x + 0.2, z - 0.95]),
    0,
    { wide: 1.3, high: 2.05, green: "olive" },
  );
  // Taller shrubs among them, a young palm near the corner.
  for (const [x, high] of [
    [-13.2, 2.9],
    [-10.9, 2.6],
    [-7.8, 3.1],
    [-5.6, 2.5],
    [1.4, 2.7],
    [5.2, 2.4],
    [9.6, 2.9],
    [15.3, 2.5],
    [20.1, 2.8],
    [26.4, 2.5],
    [31.2, 2.9],
  ])
    plant(m, [x, 0.1, 7.15], "bush", { wide: 1.5, high, seed: x * 7 });
  palm(m, [-2.1, 0.1, 7.2], "washingtonia", { high: 2.6 });
  palm(m, [13.4, 0.1, 6.9], "washingtonia", { high: 2.2 });
}

export function kgRove() {
  const m = new Street(120, 260);
  field(m, 0);
  m.at(30.3, 0, EAST, Math.PI, () => field(m, 200));
  ends(m);
  m.at(0, 1.5, 0, 0, () => name(m));
  signs(m);
  roveBase(m);
  entrance(m);
  garden(m);
  border(m);
  return m.build();
}
