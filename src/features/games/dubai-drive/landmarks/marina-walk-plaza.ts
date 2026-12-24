// Places along the promenade: the square with the round fountain, the seating
// steps with the mural, playgrounds below the bridges, the outdoor gym and the
// walk round Pier 7.
import { planks } from "./blue-skin";
import {
  type Finish,
  lamp,
  type Model,
  metal,
  oval,
  paint,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  type Frame,
  LEVEL,
  loft,
  post,
  type Quay,
  quads,
  round,
} from "./marina-walk-kit";
import {
  clipped,
  flags,
  led,
  mosaic,
  mural,
  pool,
  ribs,
  steel,
} from "./marina-walk-skin";

const RED = flags("#73453b", "#2d1f1c", 0.9, 0.45, 0.4);
const SPLIT = flags("#c2ad8a", "#7d6b50", 0.34, 0.09, 0.45);
export const SLABS = flags("#978a7b", "#5b5148", 0.6, 0.6, 0.4);
const DARK_SETTS = planks("#55575b", "#44464a", 0.1, 0.1, { glow: 0.3 });
/** Pink and red setts of the ground before the houses. */
export const SETTS = planks("#a98479", "#8b6a62", 0.21, 0.105, { glow: 0.4 });
const TAN = flags("#a98f74", "#5f4d40", 0.9, 0.6, 0.45);
const CREAM = paint("#c9b997", 0.3);
const HEDGE = clipped("#5a7a2e");
const STEEL = steel("#b9bdc0", 0.05);

const ring = (r: number, n = 64): Point[] => oval(r, r, n);

/** Curb of a round thing: outer and inner radius, foot and top. */
function rimOf(
  m: Model,
  r0: number,
  r1: number,
  y0: number,
  y1: number,
  finish: Finish,
  sides = 64,
) {
  round(
    m,
    [0, 0, 0],
    [
      [r1, y0],
      [r1, y1],
      [r0, y1],
      [r0, y0],
    ],
    finish,
    sides,
  );
}

/** Middle of the fountain on the square of Marina Walk. */
export const FOUNTAIN: Point = [864.5, -767.5];

/** Basin of red granite with a star of mosaic; y counts from the walk. */
export function fountainSquare(m: Model) {
  const G = 0.035;
  // Floor in rings: slabs of brown granite, then tan ones with nozzles.
  const disc = (r0: number, r1: number, y: number, f: Finish) =>
    m.sheet(
      64,
      1,
      (u, v) => {
        const a = -u * Math.PI * 2;
        const r = v ? r1 : r0;
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      },
      f,
      [r1 * 6.283, r1 - r0],
    );
  disc(6.5, 9.2, G, RED);
  disc(9.2, 10.6, G + 0.002, TAN);
  disc(10.6, 14.2, G, RED);
  disc(14.2, 15, G + 0.002, flags("#8b8a86", "#4f4e4b", 0.3, 0.2, 0.35));
  disc(
    15,
    21,
    G - 0.004,
    planks("#93979a", "#7c8184", 0.2, 0.2, { glow: 0.35 }),
  );
  // Pink bands between dark lines run outwards and cross each other.
  for (let i = 0; i < 16; i++) {
    const a = ((i >> 1) / 8) * Math.PI * 2 + 0.2;
    const lean = i % 2 ? 0.62 : -0.62;
    m.at(
      Math.cos(a) * 18,
      G + 0.014 + (i % 2) * 0.03,
      Math.sin(a) * 18,
      -a + lean,
      () => {
        const band = (w: number, y: number, look: Finish) =>
          m.plate(
            {
              y,
              p: [
                [-3.6, -w],
                [3.6, -w],
                [3.6, w],
                [-3.6, w],
              ],
            },
            look,
          );
        band(0.42, 0, DARK_SETTS);
        band(0.3, 0.015, RED);
      },
    );
  }
  rimOf(m, 5.55, 6.5, 0, 0.62, RED);
  rimOf(m, 5.35, 6.62, 0.62, 0.7, flags("#6a3f37", "#33211d", 1.2, 0.6, 0.35));
  m.plate({ y: 0.5, p: ring(5.55) }, pool("#1c8a72"));
  // Star with eight points: two squares, one turned.
  const star: Point[] = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r = i % 2 ? 1.72 : 2.28;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  m.solid(star, 0.3, 0.66, RED, mosaic("#1f7d55", "#dfe6d8", 0.09, 0.5));
  m.plate(
    { y: 0.672, p: ring(0.85, 24) },
    mosaic("#c7a23c", "#1f6d5a", 0.07, 0.6),
  );
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    m.at(Math.cos(a) * 3.9, 0.52, Math.sin(a) * 3.9, -a, () =>
      m.plate(
        {
          y: 0,
          p: [
            [-1.6, -0.1],
            [1.6, -0.22],
            [1.6, 0.22],
            [-1.6, 0.1],
          ],
        },
        mosaic("#e3e8dd", "#58a383", 0.08, 0.4),
      ),
    );
  }
  m.fine = true;
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    m.box(
      [Math.cos(a) * 5.38, 0.44, Math.sin(a) * 5.38],
      [0.12, 0.2, 0.2],
      lamp("#cfe08a", 0.9),
      -a,
    );
  }
  for (let i = 0; i < 36; i++) {
    const a = ((i + 0.5) / 36) * Math.PI * 2;
    const [x, z] = [Math.cos(a) * 9.9, Math.sin(a) * 9.9];
    round(
      m,
      [x, G, z],
      [
        [0.17, 0.004],
        [0.13, 0.012],
        [0.05, 0.012],
        [0.001, 0.004],
      ],
      metal("#5a5a5c"),
      10,
    );
  }
  m.fine = false;
  // Three long steps on the side of the houses, stopping for the flower beds.
  for (let k = 0; k < 3; k++) {
    const [r0, y] = [15.6 + k * 0.42, (k + 1) * 0.14];
    const arc = (a0: number, a1: number) => {
      const n = 18;
      const at = (u: number, r: number, h: number): Vec => {
        const a = a0 + (a1 - a0) * u;
        return [Math.cos(a) * r, h, Math.sin(a) * r];
      };
      m.sheet(n, 1, (u, v) => at(u, r0, v ? y : y - 0.14), SPLIT, [8, 0.14]);
      m.sheet(n, 1, (u, v) => at(1 - u, v ? r0 + 0.5 : r0, y), RED, [8, 0.5]);
    };
    arc(-1.15, 1.15);
  }
  m.sheet(
    18,
    1,
    (u, v) => {
      const a = 1.15 - u * 2.3;
      const r = v ? 21.5 : 16.95;
      return [Math.cos(a) * r, 0.42, Math.sin(a) * r];
    },
    SLABS,
    [40, 4.6],
  );
  // Beds with clipped hedges in walls of split stone; spheres between them.
  for (const [a, w] of [
    [-1.34, 5.2],
    [1.34, 5.2],
    [2.2, 4.4],
    [-2.2, 4.4],
  ]) {
    m.at(Math.cos(a) * 17.6, 0, Math.sin(a) * 17.6, -a, () => {
      m.solid(oval(1.5, w / 2, 20, 0, 4), 0, 0.55, SPLIT, RED);
      m.solid(
        oval(1.15, w / 2 - 0.35, 20, 0, 4),
        0.5,
        1.15,
        HEDGE,
        clipped("#6b8a35", "#c9412f"),
      );
    });
  }
  for (const a of [2.75, 3.05, -3.05, -2.75]) {
    const [x, z] = [Math.cos(a) * 16.8, Math.sin(a) * 16.8];
    round(
      m,
      [x, 0, z],
      [
        [0.12, 0],
        [0.32, 0.1],
        [0.42, 0.42],
        [0.3, 0.72],
        [0.001, 0.84],
      ],
      paint("#cbb58f", 0.35),
      14,
    );
  }
}

/** Steps to sit on, five high, with palms in boxes; follows the bay. */
export function seating(m: Model, quay: Quay, o: Point) {
  const frames = quay.span(1307, 1352);
  const flat = (f: Frame) => f.rise[1] - f.rise[0];
  const section = (list: Point[]) => (f: Frame) =>
    list.map(([d, y]): Point => [d, y + flat(f)]);
  // Three long steps of dark red stone, warm light below their edges.
  for (let k = 0; k < 3; k++) {
    const [d, y] = [10.55 + k * 0.42, k * 0.15];
    loft(
      m,
      frames,
      o,
      section([
        [d, y],
        [d, y + 0.09],
      ]),
      SPLIT,
    );
    loft(
      m,
      frames,
      o,
      section([
        [d - 0.03, y + 0.09],
        [d - 0.03, y + 0.15],
        [d + 0.45, y + 0.15],
      ]),
      RED,
    );
  }
  loft(
    m,
    frames,
    o,
    section([
      [11.84, 0.45],
      [14.6, 0.46],
    ]),
    SLABS,
  );
  // Tiers of concrete; the paint runs over the middle ones.
  const tier = (from: number, to: number, painted: boolean) => {
    const part = quay.span(from, to);
    for (let k = 0; k < 5; k++) {
      const [d, y] = [14.6 + k * 0.92, 0.46 + k * 0.42];
      loft(
        m,
        part,
        o,
        section([
          [d, y],
          [d, y + 0.42],
        ]),
        painted ? mural : CREAM,
      );
      loft(
        m,
        part,
        o,
        section([
          [d, y + 0.42],
          [d + 0.94, y + 0.42],
        ]),
        painted && k < 4 ? mural : CREAM,
      );
    }
  };
  tier(1307, 1315, false);
  tier(1315, 1329, true);
  tier(1333, 1346, true);
  tier(1346, 1352, false);
  const stairs = quay.span(1329, 1333);
  for (let k = 0; k < 14; k++) {
    const [d, y] = [14.6 + k * 0.33, 0.46 + k * 0.15];
    loft(
      m,
      stairs,
      o,
      section([
        [d, y],
        [d, y + 0.15],
        [d + 0.34, y + 0.15],
      ]),
      CREAM,
    );
  }
  // Behind the top step a hedge, then a wall with blind arches.
  loft(
    m,
    frames,
    o,
    section([
      [19.2, 2.5],
      [19.6, 2.5],
      [19.6, 3.15],
      [20.9, 3.2],
      [20.9, 0],
    ]),
    HEDGE,
  );
  loft(
    m,
    frames,
    o,
    section([
      [21, 0],
      [21, 3.9],
      [21.25, 3.9],
      [21.25, -0.8],
    ]),
    CREAM,
  );
  for (const f of [frames[0], frames[frames.length - 1]]) {
    const l = Math.hypot(...f.left);
    const [nx, nz] = [f.left[0] / l, f.left[1] / l];
    const at = (d: number, y: number): Vec => [
      f.x + nx * d - o[0],
      LEVEL + f.rise[1] + y,
      f.z + nz * d - o[1],
    ];
    quads(m, [at(10.5, 0), at(21.2, 0), at(21.2, 2.5), at(10.5, 0.4)], CREAM);
  }
  // Boxes for the palms, set into the steps.
  for (const s of [1311, 1319.5, 1326, 1337, 1344]) {
    const f = quay.at(s);
    const l = Math.hypot(...f.left);
    const turn = Math.atan2(-f.left[1], f.left[0]);
    const d = 15.9;
    const p: Vec = [
      f.x + (f.left[0] / l) * d - o[0],
      LEVEL + f.rise[1],
      f.z + (f.left[1] / l) * d - o[1],
    ];
    m.box(p, [2.5, 1.35, 2.3], CREAM, turn);
    m.box([p[0], p[1] + 1.3, p[2]], [2.2, 0.32, 2], clipped("#7d8a45"), turn);
  }
  // Small plates with waves, screwed to the risers.
  m.fine = true;
  const plate = paint("#4b6a86", 0.2);
  [1312, 1317, 1321, 1323.5, 1327, 1335, 1338, 1341, 1347].forEach((s, i) => {
    const f = quay.at(s);
    const l = Math.hypot(...f.left);
    const k = i % 4;
    const d = 14.56 + k * 0.92;
    m.box(
      [
        f.x + (f.left[0] / l) * d - o[0],
        LEVEL + f.rise[1] + 0.5 + k * 0.42,
        f.z + (f.left[1] / l) * d - o[1],
      ],
      [0.08, 0.34, 0.7],
      plate,
      Math.atan2(-f.left[1], f.left[0]),
    );
  });
  m.fine = false;
}

const TEAL = paint("#1a8f96", 0.35);
const AQUA = paint("#5fc3bf", 0.35);
const SAND = paint("#c9ab72", 0.35);
const TIMBER = ribs("#8a4f2c", 0.12, "#4a2a18");
const LOG = paint("#7a4022", 0.2);
const ROPE = metal("#c43b30");

/** Rubber floor, palisade, climbing tower with a slide, swinging arcs. */
export function playground(m: Model, corners: Point[], o: Point) {
  const p = corners.map(([x, z]): Point => [x - o[0], z - o[1]]);
  const c: Point = [
    p.reduce((s, q) => s + q[0], 0) / 4,
    p.reduce((s, q) => s + q[1], 0) / 4,
  ];
  const y = LEVEL + 0.05;
  m.plate({ y, p }, TEAL);
  const e = [p[1][0] - p[0][0], p[1][1] - p[0][1]];
  const turn = Math.atan2(-e[1], e[0]);
  const wide = Math.hypot(e[0], e[1]);
  const long = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
  m.at(c[0], y, c[1], turn, () => {
    const at = (
      r: number,
      q: number,
      x: number,
      z: number,
      f: Finish,
      h: number,
    ) =>
      m.plate(
        { y: h, p: oval(r, q, 24).map(([u, v]): Point => [u + x, v + z]) },
        f,
      );
    at(wide * 0.3, long * 0.24, -wide * 0.12, 0, AQUA, 0.012);
    at(wide * 0.18, long * 0.12, wide * 0.24, long * 0.3, SAND, 0.014);
    at(wide * 0.12, long * 0.1, -wide * 0.3, -long * 0.32, SAND, 0.014);
    m.fine = true;
    // Palisade of uneven stakes on three sides.
    const stake = (x: number, z: number, i: number) =>
      m.box(
        [x, 0, z],
        [0.13, 0.75 + 0.28 * Math.abs(Math.sin(i * 0.9)), 0.05],
        LOG,
        z > long / 2 - 0.2 ? 0 : Math.PI / 2,
      );
    for (let i = 0; i < wide / 0.2; i++)
      stake(-wide / 2 + 0.1 + i * 0.2, long / 2 - 0.05, i);
    for (let i = 0; i < long / 0.2; i++)
      if (i % 34 > 6) {
        stake(-wide / 2 + 0.05, -long / 2 + i * 0.2, i);
        stake(wide / 2 - 0.05, -long / 2 + i * 0.2, i);
      }
    // Climbing tower.
    for (const [x, z] of [
      [-1, -0.9],
      [1, -0.9],
      [1, 0.9],
      [-1, 0.9],
    ]) {
      m.bar(
        [
          [x, 0, z],
          [x, 2.9, z],
        ],
        0.075,
        LOG,
        7,
      );
      m.box([x, 2.9, z], [0.18, 0.1, 0.18], ROPE);
    }
    m.box([0, 1.25, 0], [2, 0.08, 1.8], TIMBER);
    m.box([0, 1.35, -0.9], [1.9, 0.85, 0.05], paint("#3f8f3f"));
    m.box([1, 0, 0], [0.06, 2.4, 1.7], paint("#33475f"));
    for (let i = 0; i < 9; i++)
      m.box(
        [1.06, 0.3 + (i % 5) * 0.42, -0.6 + ((i * 0.37) % 1) * 1.2],
        [0.08, 0.12, 0.14],
        paint(["#d9b32c", "#c43b30", "#4f8fc9"][i % 3]),
      );
    m.sheet(
      1,
      6,
      (u, v) => [-1 - v * 2.5, 1.32 * (1 - v) ** 1.25 + 0.12, (u - 0.5) * 0.52],
      paint("#c96f2a", 0.2),
    );
    for (const s of [-0.27, 0.27])
      m.bar(
        [
          [-1, 1.5, s],
          [-2.2, 0.75, s],
          [-3.5, 0.22, s],
        ],
        0.035,
        LOG,
        5,
      );
    // Steel arcs with ropes to climb, two spring animals, a roundabout.
    for (const x of [2.4, 3.2])
      m.bar(
        Array.from({ length: 9 }, (_, i): Vec => {
          const a = (i / 8) * Math.PI;
          return [x, Math.sin(a) * 1.9, Math.cos(a) * 1.7];
        }),
        0.035,
        STEEL,
        6,
      );
    for (let i = 1; i < 8; i++) {
      const a = (i / 8) * Math.PI;
      m.bar(
        [
          [2.4, Math.sin(a) * 1.9, Math.cos(a) * 1.7],
          [3.2, Math.sin(a) * 1.9, Math.cos(a) * 1.7],
        ],
        0.02,
        ROPE,
        4,
      );
    }
    round(
      m,
      [-wide * 0.3, 0, -long * 0.32],
      [
        [0.1, 0],
        [0.75, 0.12],
        [0.75, 0.2],
        [0.08, 0.22],
        [0.05, 0.75],
      ],
      paint("#d9b32c", 0.2),
      14,
    );
    for (const [x, z, h] of [
      [wide * 0.27, long * 0.27, "#c43b30"],
      [wide * 0.18, long * 0.36, "#3f7fc4"],
    ] as const) {
      m.bar(
        [
          [x, 0, z],
          [x, 0.42, z],
        ],
        0.07,
        STEEL,
        6,
      );
      m.box([x, 0.42, z], [0.75, 0.32, 0.2], paint(h, 0.2));
    }
    m.fine = false;
    // Wall at the back with painted fish and weed.
    m.box([0, 0, -long / 2 - 0.1], [wide, 1.5, 0.12], paint("#2f7fb8", 0.45));
    for (let i = 0; i < 16; i++) {
      const x = -wide / 2 + ((i + 0.5) * wide) / 16;
      m.box(
        [x, 0.15 + ((i * 0.37) % 1) * 0.8, -long / 2 - 0.03],
        [0.5, 0.22 + 0.2 * (i % 2), 0.03],
        paint(["#e0a02f", "#58a83f", "#d9552f", "#e8d76a"][i % 4], 0.45),
      );
    }
    for (const x of [-wide * 0.3, 0, wide * 0.3])
      m.box([x, 2.3, -long / 2 + 0.02], [0.3, 0.2, 0.08], lamp("#ffffff", 0.9));
  });
}

/** Machines and bars on a rubber floor beside the promenade. */
export function gym(m: Model, area: Point[], o: Point) {
  const p = area.map(([x, z]): Point => [x - o[0], z - o[1]]);
  m.plate({ y: LEVEL + 0.035, p }, paint("#8d3f33", 0.25));
  const n = p.length;
  const c: Point = [
    p.reduce((s, q) => s + q[0], 0) / n,
    p.reduce((s, q) => s + q[1], 0) / n,
  ];
  m.fine = true;
  const frame = metal("#e0a62c", 0.1);
  const dark = metal("#2f3338");
  m.at(c[0], LEVEL + 0.04, c[1], 1.05, () => {
    // Bars at three heights for pull-ups.
    for (const [i, h] of [2.1, 2.35, 2.6].entries()) {
      const x = -5 + i * 1.6;
      m.bar(
        [
          [x, 0, 0],
          [x, h, 0],
          [x + 1.5, h, 0],
          [x + 1.5, 0, 0],
        ],
        0.045,
        frame,
        6,
      );
    }
    for (const z of [-0.3, 0.3])
      m.bar(
        [
          [1, 0, z],
          [1, 1.25, z],
          [3, 1.25, z],
          [3, 0, z],
        ],
        0.035,
        frame,
        6,
      );
    [
      [-4, 3],
      [-1, 3.4],
      [2, 3],
      [4.6, 2.6],
      [5, -1],
    ].forEach(([x, z], i) => {
      m.bar(
        [
          [x, 0, z],
          [x, 1.7, z],
        ],
        0.07,
        dark,
        7,
      );
      m.bar(
        [
          [x, 1.45, z],
          [x + 0.65, 1.2 - i * 0.05, z],
        ],
        0.035,
        frame,
        5,
      );
      m.bar(
        [
          [x, 0.35, z],
          [x + 0.7, 0.4, z],
          [x + 0.75, 0.55, z],
        ],
        0.035,
        frame,
        5,
      );
      m.box([x + 0.72, 0.5, z], [0.36, 0.05, 0.36], dark);
      m.box([x - 0.02, 1.35, z], [0.04, 0.5, 0.36], paint("#e8e6df", 0.1));
    });
  });
  m.fine = false;
}

/** The round terrace below Pier 7 and the way that leads to it. */
export const PIER: Point = [-75.4, 188.6];
export function pierWalk(m: Model) {
  const R = 17.9;
  const n = 60;
  const y = LEVEL;
  const paving = flags("#8f8779", "#575046", 0.6, 0.4, 0.45);
  m.sheet(
    n,
    1,
    (u, v) => {
      const a = -u * Math.PI * 2;
      const r = v ? R : 10;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    },
    paving,
    [90, 8],
  );
  // Cope and wall as along the banks, without the wave.
  round(
    m,
    [0, 0, 0],
    [
      [R - 0.1, -1.8],
      [R - 0.1, y - 0.6],
      [R + 0.06, y - 0.6],
      [R + 0.06, y - 0.06],
      [R - 0.02, y],
    ],
    flags("#b3aa99", "#6b6357", 4, 1.2, 0.2),
    n,
  );
  const way: Point[] = [
    [31, 14.6],
    [17.5, 21.4],
    [2, 24],
    [-12, 21],
    [-13, 12.8],
    [0, 15],
    [14, 13.5],
    [28, 6],
  ];
  m.solid(
    way,
    -1.8,
    y - 0.005,
    flags("#b3aa99", "#6b6357", 4, 1.2, 0.2),
    paving,
  );
  // Railing on the water's side.
  const posts = (path: Vec[]) => {
    let left = 0.9;
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const turn = Math.atan2(-(a[0] - b[0]) / l, -(a[2] - b[2]) / l);
      m.fine = true;
      for (; left < l; left += 1.93) {
        const t = left / l;
        m.at(
          a[0] + (b[0] - a[0]) * t,
          y,
          a[2] + (b[2] - a[2]) * t,
          turn + Math.PI / 2,
          () => post(m, true),
        );
      }
      left -= l;
      m.fine = false;
    }
    m.bar(
      path.map(([x, , z]): Vec => [x, y + 1.14, z]),
      0.05,
      STEEL,
      6,
    );
    m.fine = true;
    for (const h of [0.14, 0.3, 0.46, 0.62, 0.78, 0.94])
      m.bar(
        path.map(([x, , z]): Vec => [x, y + h, z]),
        0.016,
        steel("#b3b7bb", 0.5),
        4,
      );
    m.bar(
      path.map(([x, , z]): Vec => [x, y + 1.06, z]),
      0.02,
      led(),
      4,
    );
    m.fine = false;
  };
  const arc = (a0: number, a1: number, k = 34) =>
    Array.from({ length: k + 1 }, (_, i): Vec => {
      const a = a0 + ((a1 - a0) * i) / k;
      return [Math.cos(a) * (R - 0.4), 0, Math.sin(a) * (R - 0.4)];
    });
  posts(arc(2.55, 2.55 + 4.05));
  posts(way.slice(0, 5).map(([x, z]): Vec => [x * 0.985, 0, z * 0.985]));
  for (let i = 0; i < 8; i++) {
    const a = 2.7 + (i / 7) * 3.7;
    m.box(
      [Math.cos(a) * 16.4, y, Math.sin(a) * 16.4],
      [1.7, 0.8, 0.7],
      paint("#6e675c"),
      -a + Math.PI / 2,
    );
    m.box(
      [Math.cos(a) * 16.4, y + 0.75, Math.sin(a) * 16.4],
      [1.55, 0.45, 0.55],
      HEDGE,
      -a + Math.PI / 2,
    );
  }
  m.fine = true;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    m.box(
      [Math.cos(a) * (R + 0.09), 1.35, Math.sin(a) * (R + 0.09)],
      [0.06, 0.12, 1.3],
      lamp("#3f5cff", 0.9),
      -a,
    );
  }
  m.fine = false;
}
