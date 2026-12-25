// Rove Dubai Marina: grey stone with pairs of tall blades between the windows, a
// lattice under the roof with the name in Arabic, and a dark base behind lattice
// screens under a wide flat brim. x runs along its long side to the south, z out
// of it to the west; after photographs of 25 December 2026 and the plan.
import {
  fabric,
  lamp,
  metal,
  paint,
  paved,
  rect,
  type Vec,
  weave,
} from "./coat";
import { Faces } from "./jlt-kit";
import { count, opening, Skin, slabs } from "./kg-kit";
import type { Point } from "./kit";
import { hedge, potted, tree } from "./street-green";
import { bollard, pane, pool, rod, Street } from "./street-kit";
import { letters, shape } from "./street-signs";

/** Left end of the long west side as one stands before it, and its turn. */
export const ROVE: Point = [-14780.6, 14135.1];
export const ROVE_TURN = -1.8396;

const STOREY = 3.23;
const SILL = 13.5;
const TOP = 72.8;
const BACK = -28;
/** The rows of windows stand five metres before the walls beside them. */
const EAST = BACK - 5;
const STONE = slabs("#aeaaa5", 0, 0.05, STOREY);
const BLADE = paint("#9d9893", 0.06);
const EDGE = paint("#b9b5af", 0.06);
const DARK = paint("#2c2e31", 0.02);
const LATTICE = weave("#a9a59f", "#44464a", 0.4, 0.3);
const SCREEN = weave("#c4c1ba", "#2f3236", 0.2, 0.2);
/** Thin lines of light on blades and pilasters. */
const LINE = lamp("#f3efe6", 0.9);
const WINDOW = opening(1.75, STOREY, "#4d5f6e", 0.12);

/** Two blades with a dark groove between them, `x` their left edge. */
function blades(m: Street, x: number, z: number, y0: number, y1: number) {
  for (const [u, w] of [
    [0, 0.62],
    [0.97, 0.62],
  ])
    m.box([x + u + w / 2, y0, z - 0.45], [w, y1 - y0, 0.9], BLADE);
  m.box([x + 0.795, y0, z - 0.62], [0.35, y1 - y0 - 0.4, 0.5], DARK);
  m.fine = true;
  for (const u of [0.08, 0.54, 1.05, 1.51])
    m.box([x + u, y0, z - 0.01], [0.05, y1 - y0, 0.05], EDGE);
  m.fine = false;
  // After dark a line of light runs up the groove before the lattice.
  if (y1 > 70) m.box([x + 0.795, 65, z - 0.33], [0.07, 8.3, 0.05], LINE);
}

/** The long side: eight rows of windows between nine pairs of blades. */
function field(m: Street, seed: number) {
  const glass = new Skin();
  const [a, b]: Point[] = [
    [0, -0.9],
    [30.3, -0.9],
  ];
  const wall = new Skin().wall(a, b, SILL - 0.6, TOP, []);
  wall.into(m, STONE);
  for (const i of count(0, 7)) {
    const x = 1.5 + i * 3.56;
    for (const k of count(0, 15)) {
      const y = SILL + k * STOREY;
      glass.hole(
        a,
        b,
        [x, x + 1.75],
        [y, y + 2.8],
        seed + i * 16 + k,
        [1.75, STOREY],
        0.03,
      );
    }
  }
  glass.into(m, WINDOW);
  m.fine = true;
  for (const i of count(0, 7)) {
    const x = 1.5 + i * 3.56 + 0.875;
    m.box([x, SILL, -0.85], [0.06, 16 * STOREY - 0.43, 0.06], DARK);
    for (const k of count(0, 15))
      m.box([x, SILL + k * STOREY + 1.9, -0.85], [1.75, 0.05, 0.05], DARK);
  }
  m.fine = false;
  // The lattice under the roof, darker below.
  const net = new Skin();
  net.hole(a, b, [0.2, 30.1], [65.3, 72.5], 0, [31, 73], 0.05).into(m, LATTICE);
  for (const i of count(0, 8)) blades(m, -0.2 + i * 3.56, 0, SILL - 0.6, 73.5);
}

/** Short sides: strips of windows and blades on a plain wall. */
function ends(m: Street) {
  const north: Point[] = [
    [-8.1, BACK],
    [-8.1, -5],
  ];
  const s = new Skin();
  s.wall(north[0], north[1], 0, TOP, []);
  s.wall([-8.1, -5], [0, -5], 0, TOP, []).wall([0, -5], [0, 0], SILL, TOP, []);
  s.wall([30.3, 0], [30.3, -5], SILL, TOP, []);
  s.wall([30.3, -5], [37, -5], 0, 69, []).wall([37, -5], [37, BACK], 0, 69, []);
  s.wall([37, BACK], [30.3, BACK], 0, 69, []);
  s.wall([0, BACK], [-8.1, BACK], 0, TOP, []);
  s.wall([0, EAST], [0, BACK], SILL, TOP, []);
  s.wall([30.3, BACK], [30.3, EAST], SILL, TOP, []);
  s.into(m, STONE);
  const glass = new Skin();
  const [a, b] = north;
  for (const d of [0.5, 10.1, 19.4])
    for (const k of count(0, 15)) {
      const y = SILL + k * STOREY;
      glass.hole(
        a,
        b,
        [23 - d - 1.5, 23 - d],
        [y, y + 2.8],
        k + d * 30,
        [1.75, STOREY],
        0.03,
      );
    }
  glass.into(m, WINDOW);
  for (const d of [2.2, 11.8])
    m.at(-8.1, 0, -5 - d, -Math.PI / 2, () =>
      blades(m, -1.6, 0.9, SILL - 0.6, 73.5),
    );
  const roof = new Faces();
  roof.slab(
    [
      [-8.1, -5],
      [0, -5],
      [30.3, -5],
      [30.3, BACK],
      [-8.1, BACK],
    ],
    TOP - 0.02,
    TOP - 0.01,
    true,
    TOP,
  );
  for (const z of [0, BACK + 0.02])
    roof.slab(
      [
        [0, z],
        [30.3, z],
        [30.3, z - 5.02],
        [0, z - 5.02],
      ],
      TOP - 0.02,
      TOP - 0.01,
      true,
      TOP + 0.02,
    );
  roof.slab(
    [
      [30.3, -5],
      [37, -5],
      [37, BACK],
      [30.3, BACK],
    ],
    68.98,
    68.99,
    true,
    69,
  );
  roof.into(m, paint("#8f8b86", 0.02));
}

/** The name in thick dark strokes before the lattice, a metre from the blades. */
function name(m: Street) {
  const look = paint("#46484b", 0.12);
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
  m.at(0, 0, BACK, Math.PI, () => {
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

/** Two dark floors behind lattice screens, under the brim. */
function base(m: Street, bays: number, e: number) {
  const [w, front] = [-3, 4.3];
  const wall: Point[] = [
    [w, -5],
    [w, front],
    [e, front],
    [e, -5],
  ];
  const f = new Faces();
  f.band(wall, 0, 12.3).into(m, DARK);
  const edge: Point[] = [
    [w - 0.9, -5],
    [w - 0.9, front + 0.9],
    [e + 0.9, front + 0.9],
    [e + 0.9, -5],
  ];
  m.solid(edge, 12.28, 12.9, paint("#bcb8b2", 0.08), paint("#a7a39d", 0.04));
  m.solid(
    [
      [w - 0.5, -5],
      [w - 0.5, front + 0.5],
      [e + 0.5, front + 0.5],
      [e + 0.5, -5],
    ],
    12.02,
    12.3,
    paint("#8a8782", 0.05),
    paint("#8a8782", 0.05),
  );
  const glass = (a: Vec, b: Vec, high: number) =>
    pane(m, [a, b, [b[0], high, b[2]], [a[0], high, a[2]]], {
      hex: "#2f3a40",
      body: 0.85,
    });
  // Screens with a white ledge below, glass and twin pilasters under them.
  const bay = (x: number, wide: number, z = front) => {
    m.sheet(
      1,
      1,
      (u, v) => [x - wide / 2 + wide * u, 6.5 + 5.5 * v, z + 0.55],
      SCREEN,
      [wide, 5.5],
    );
    for (const s of [-1, 1])
      m.box(
        [x + (s * (wide - 0.12)) / 2, 6.4, z + 0.5],
        [0.12, 5.7, 0.14],
        EDGE,
      );
    for (const y of [6.4, 9.2, 11.95])
      m.box([x, y, z + 0.5], [wide, 0.12, 0.14], EDGE);
    m.box([x, 6.2, z + 0.42], [wide + 0.3, 0.14, 0.84], paint("#d6d3cd", 0.15));
    glass([x - wide / 2, 0.3, z + 0.03], [x + wide / 2, 0.3, z + 0.03], 5.9);
    m.fine = true;
    for (const s of [-1, 0, 1])
      m.box([x + (s * wide) / 2.1, 0.2, z + 0.05], [0.07, 5.8, 0.08], EDGE);
    m.fine = false;
  };
  const pair = (x: number, z = front) => {
    for (const s of [-0.24, 0.24])
      m.box([x + s, 0, z + 0.14], [0.34, 12.05, 0.28], paint("#77736e", 0.06));
    m.box([x, 6.6, z + 0.1], [0.05, 5.3, 0.05], LINE);
  };
  for (const i of count(0, bays - 1)) {
    bay(3.15 + 3.62 * i, 2.5);
    pair(1.34 + 3.62 * i);
  }
  pair(1.34 + 3.62 * bays);
  bay(-1.1, 3.1);
  m.at(w, 0, 0, -Math.PI / 2, () => {
    for (const i of count(0, 2)) bay(-3.2 + i * 2.6, 1.9, 0);
    for (const i of count(0, 3)) pair(-4.5 + i * 2.6, 0);
  });
}

/** Way in at the narrow north end: tall glass under a wedge of grey metal. */
function entrance(m: Street) {
  m.at(-8.1, 0, -16.5, -Math.PI / 2, () => {
    // Local x runs along the wall, z out to the street.
    pane(
      m,
      [
        [-7, 0.15, 0.06],
        [7, 0.15, 0.06],
        [7, 6.2, 0.06],
        [-7, 6.2, 0.06],
      ],
      { hex: "#59625f", body: 0.8 },
    );
    for (const x of count(0, 8))
      m.box([-7 + x * 1.75, 0, 0.1], [0.09, 6.3, 0.12], DARK);
    for (const y of [2.9, 6.2]) m.box([0, y, 0.1], [14, 0.1, 0.12], DARK);
    m.at(0, 0, 0, 0, () => {
      const wedge = (
        y: (z: number) => number,
        look: ReturnType<typeof paint>,
        up: boolean,
      ) =>
        m.sheet(
          1,
          1,
          (u, v) => {
            const z = 11.5 * (up ? 1 - v : v);
            return [-6.5 + 13 * u, y(z), z];
          },
          look,
        );
      wedge(() => 7.6, paint("#b6b4b0", 0.06), true);
      wedge((z) => 6.35 + z * 0.09, paint("#cfccc6", 0.35), false);
      m.sheet(1, 1, (u, v) => [-6.5 + 13 * u, 7.38 + 0.22 * v, 11.5], EDGE);
      for (const s of [-1, 1])
        m.sheet(
          1,
          1,
          (u, v) => {
            const z = 11.5 * (s > 0 ? 1 - u : u);
            return [6.5 * s, v ? 7.6 : 6.35 + z * 0.09, z];
          },
          EDGE,
        );
    });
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
    court([-20, 0.2], [-20, 11.9], 38, 0, "#726f6d");
    for (const k of count(0, 6))
      court([-9 + k * 2.6, 1.5], [-7.4 + k * 2.6, 10.8], 0.8, 0.013, "#a8a39a");
    for (const k of [0, 1, 2])
      rod(
        m,
        [
          [-11.5 - k * 1.5, -0.2, 10.6],
          [-11.5 - k * 1.5, 9, 10.6],
        ],
        0.05,
        metal("#c8caca", 0.1),
        6,
      );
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
    m.box([-15.5, -0.3, 11.3], [4.2, 1.65, 0.35], paint("#cfc6b4", 0.15));
    letters(m, "ROVE HOTELS", [-15.5, 0.75, 11.49], 0, {
      high: 0.3,
      color: "#2e3032",
      weight: 600,
      light: "front",
    });
  });
}

/** Garden towards the drive: white sails, a stone figure, trees and a mural. */
function garden(m: Street) {
  const white = fabric("#f0efe9", 0.12);
  const steel = metal("#4a4c4e", 0.05);
  // Two rows of four sails on both sides of a long beam.
  m.box([-4.95, 2.85, -1.9], [0.34, 0.24, 11.6], steel);
  for (const side of [-1, 1])
    for (const k of count(0, 3)) {
      const z = -6.4 + k * 2.95;
      const put = (u: number, v: number, up: number): Vec => [
        -4.95 + side * (0.25 + 2.45 * u),
        3.1 +
          up +
          0.3 * u * (1 - v) +
          0.14 * (Math.abs(2 * u - 1) * Math.abs(2 * v - 1) - 1),
        z + (v - 0.5) * 2.7,
      ];
      for (const top of [true, false])
        m.sheet(
          2,
          2,
          (u, v) => put(top === side > 0 ? 1 - u : u, v, top ? 0 : -0.03),
          white,
        );
      m.box([-4.95 + side * 1.35, 2.93, z - 1.45], [2.6, 0.08, 0.08], steel);
    }
  for (const z of [-7.4, -4.4, -1.4, 1.6, 3.7])
    for (const x of [-7.6, -4.95, -2.3])
      m.box([x, 0, z], [0.09, 2.95, 0.09], steel);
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
    [-6.7, 4.2, 1.6, 0.8, "#b8705a"],
    [-5.4, 3.9, 1.1, 1, "#c9b56d"],
    [-3.9, 3.9, 1.4, 0.8, "#d4d6d3"],
  ] as [number, number, number, number, string][])
    shape(m, "disc", [x, y, -4.98], 0, { size: w, tall: h, color: hex });
  for (const [x, z, high] of [
    [-12.6, 1.4, 4.2],
    [-10.8, 5, 3.6],
    [-7.2, 6.8, 3.2],
    [-13.6, -5.2, 4.6],
    [-1.2, 7.2, 3],
  ])
    tree(m, [x, 0.1, z], "olive", { high, wide: high * 0.85 });
}

/** Low pale wall between the hotel and the car park, small lamps on it. */
function border(m: Street) {
  // From the drive's mouth at the street to the ramp of the house next door.
  const line: Point[] = [
    [-17.3, 6.1],
    [-12.8, 7.6],
    [-6.6, 9.1],
    [0.6, 9.8],
    [9, 10.1],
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
    { wide: 1, high: 1.15, green: "dark" },
  );
}

export function kgRove() {
  const m = new Street(120, 260);
  field(m, 0);
  m.at(30.3, 0, EAST, Math.PI, () => field(m, 200));
  ends(m);
  name(m);
  signs(m);
  base(m, 8, 34);
  m.at(30.3, 0, EAST, Math.PI, () => base(m, 8, 33.4));
  entrance(m);
  garden(m);
  border(m);
  return m.build();
}
