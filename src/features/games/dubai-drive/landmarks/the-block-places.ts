// Buildings and play areas of The Block: the open steel hall with its container
// kiosks, the nets over the playground, the ravine's stairs and platforms, the
// outdoor gym and the beach.
import {
  finned,
  lamp,
  leaf,
  louvres,
  type Model,
  metal,
  paint,
  stone,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { STEEL, TIMBER, YELLOW } from "./the-block-court";
import { type Nets, NIGHT, PLUM, TEAL } from "./the-block-nets";
import { stone as block, CONCRETE, dice } from "./the-block-stones";

const ROOF = metal("#8f9491", 0.05);
const RUST = louvres("#7c4128", 0.32, 6);
const NAVY = louvres("#26304f", 0.3, 6);
const SKY = paint("#6db8d2", 0.3);
const WINDOW = paint("#1f2a30", 0.05);
/** Glass that shows a lit room at night. */
const LIT = finned("#4a5256", "#22323a", 1.3, 2.4);
const MESH = weave("#e8a51f", "#4b3714", 0.13, 0.2);
const TEAL_MESH = weave("#2d8f86", "#123e3b", 0.13, 0.2);
const PLUM_MESH = weave("#8a4a86", "#3a1d3a", 0.13, 0.2);
const FLOOR = paint("#8f6a45", 0.15);
const RUBBER = paint("#4c7b67", 0.12);
const SIGN = lamp("#ff6a3c", 1);
const TYRE = paint("#26272a");
const LOG = paint("#8d6e52", 0.1);
const FERN = leaf("#4f7a33");
const POT = paint("#b9b5ab", 0.15);
const PEBBLES = stone("#8f9192", 0.1);

/** Strokes of the plain letters used here, on a grid of 4 by 6. */
const LETTERS: Record<string, number[][]> = {
  P: [
    [0, 0, 0, 6],
    [0, 6, 4, 6],
    [4, 6, 4, 3],
    [4, 3, 0, 3],
  ],
  A: [
    [0, 0, 0, 6],
    [0, 6, 4, 6],
    [4, 6, 4, 0],
    [0, 3, 4, 3],
  ],
  R: [
    [0, 0, 0, 6],
    [0, 6, 4, 6],
    [4, 6, 4, 3],
    [4, 3, 0, 3],
    [1.5, 3, 4, 0],
  ],
  K: [
    [0, 0, 0, 6],
    [0, 3, 4, 6],
    [0, 3, 4, 0],
  ],
  T: [
    [2, 0, 2, 6],
    [0, 6, 4, 6],
  ],
  H: [
    [0, 0, 0, 6],
    [4, 0, 4, 6],
    [0, 3, 4, 3],
  ],
  E: [
    [0, 0, 0, 6],
    [0, 6, 4, 6],
    [0, 3, 3.4, 3],
    [0, 0, 4, 0],
  ],
  B: [
    [0, 0, 0, 6],
    [0, 6, 3.6, 6],
    [3.6, 6, 3.6, 3],
    [0, 3, 4, 3],
    [4, 3, 4, 0],
    [4, 0, 0, 0],
  ],
  L: [
    [0, 0, 0, 6],
    [0, 0, 4, 0],
  ],
  O: [
    [0, 0, 0, 6],
    [0, 6, 4, 6],
    [4, 6, 4, 0],
    [4, 0, 0, 0],
  ],
  C: [
    [4, 6, 0, 6],
    [0, 6, 0, 0],
    [0, 0, 4, 0],
  ],
};
/** Letters in the plane z, `high` tall, from (x, y) to the right along +x. */
export function letters(
  m: Model,
  text: string,
  put: (u: number, v: number) => Vec,
  high: number,
  thick: number,
  finish = SIGN,
  turn = 0,
) {
  const s = high / 6;
  [...text].forEach((c, i) => {
    for (const [a, b, u, v] of LETTERS[c] ?? []) {
      const l = Math.hypot(u - a, v - b) * s + thick;
      const [cx, cy] = [((a + u) / 2 + i * 5.6) * s, ((b + v) / 2) * s];
      const lean = Math.atan2(v - b, u - a);
      m.at(...put(cx, cy), turn, () => {
        const [c0, s0] = [Math.cos(lean) / 2, Math.sin(lean) / 2];
        m.bar(
          [
            [-c0 * l, -s0 * l, 0],
            [c0 * l, s0 * l, 0],
          ],
          thick * 0.6,
          finish,
          4,
        );
      });
    }
  });
}

/** Yellow mesh panels in dark frames between two points. */
export function screen(m: Model, a: Vec, b: Vec, high = 1.15, mesh = MESH) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const turn = Math.atan2(a[2] - b[2], b[0] - a[0]);
  const at = (t: number, y: number): Vec => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t + y,
    a[2] + (b[2] - a[2]) * t,
  ];
  m.sheet(1, 1, (u, v) => at(u, 0.12 + v * (high - 0.2)), mesh, [l, high]);
  for (const y of [0.08, high]) m.bar([at(0, y), at(1, y)], 0.035, STEEL, 4);
  const n = Math.max(Math.round(l / 2), 1);
  for (let k = 0; k <= n; k++)
    m.box(at(k / n, 0), [0.07, high + 0.03, 0.07], STEEL, turn);
}

/** Uneven sheet piles in rust brown. */
function piles(m: Model, a: Point, b: Point, highs: number[]) {
  const n = highs.length;
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]) / n;
  highs.forEach((h, k) => {
    const t = (k + 0.5) / n;
    m.box(
      [a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t],
      [w, h, 0.12 + (k % 2) * 0.1],
      RUST,
      turn,
    );
  });
}

/** Shipping container: walls of ribbed steel with corner posts. */
function container(
  m: Model,
  [x, y, z]: Vec,
  l: number,
  coat: typeof RUST,
  along = true,
) {
  const [w, d] = along ? [l, 2.44] : [2.44, l];
  m.box([x, y, z], [w, 2.6, d], coat);
}

export function hall(m: Model) {
  m.at(-253.5, 0.09, -441, -0.681, () => {
    const [long, wide, eave, ridge] = [38, 12.8, 7, 9.2];
    const bay = long / 6;
    for (let k = 0; k <= 6; k++) {
      const x = -long / 2 + 0.15 + k * ((long - 0.3) / 6);
      for (const s of [-1, 1]) {
        m.box([x, 0, (s * wide) / 2], [0.26, eave, 0.2], STEEL);
        m.bar(
          [
            [x, eave - 0.1, (s * wide) / 2],
            [x, ridge - 0.12, 0],
          ],
          0.12,
          STEEL,
          4,
        );
      }
      m.fine = true;
      m.bar(
        [
          [x, eave - 0.2, -wide / 2],
          [x, eave - 0.2, wide / 2],
        ],
        0.05,
        STEEL,
        4,
      );
      for (const s of [-1, 1])
        for (const t of [0.35, 0.7])
          m.bar(
            [
              [x, eave - 0.2, (s * wide * t) / 2],
              [x, eave + (ridge - eave) * (1 - t) - 0.1, (s * wide * t) / 2],
            ],
            0.04,
            STEEL,
            4,
          );
      if (k < 6)
        for (const s of [-1, 1]) {
          // A lattice of steel mesh below the eaves, open to the water.
          m.box(
            [x + bay / 2, eave - 0.9, (s * wide) / 2],
            [bay, 0.07, 0.07],
            STEEL,
          );
          m.box(
            [x + bay / 2, eave - 1.6, (s * wide) / 2],
            [bay, 0.05, 0.05],
            STEEL,
          );
        }
      m.fine = false;
    }
    for (const s of [-1, 1]) {
      const z = s * (wide / 2 + 0.35);
      const roof =
        (y: number) =>
        (u: number, v: number): Vec => [
          -long / 2 - 0.3 + u * (long + 0.6),
          ridge + 0.1 + (eave + 0.02 - ridge - 0.1) * v + y,
          z * v,
        ];
      m.sheet(1, 1, roof(0), louvres("#a3a8a5", 0.4, 40), [wide / 2, long]);
      m.box([0, eave - 0.16, s * (wide / 2 + 0.1)], [long, 0.24, 0.1], STEEL);
      for (const t of [0.25, 0.5, 0.75])
        m.box(
          [0, ridge - 0.02 + (eave - ridge) * t, (s * wide * t) / 2],
          [long, 0.12, 0.08],
          STEEL,
        );
    }
    m.box([0, ridge + 0.02, 0], [long + 0.6, 0.14, 0.5], ROOF);
    letters(
      m,
      "PARK",
      (u, v) => [2.5 + u, eave - 1.1 + v, wide / 2 + 0.45],
      1.9,
      0.3,
    );
    // North-west: stairs behind sheet piles, a kiosk and a room above it.
    piles(
      m,
      [-18.4, -5.6],
      [-18.4, 1.2],
      [4.6, 5, 4.7, 5.1, 4.8, 4.4, 4, 3.6, 3.1, 2.6, 2.1, 1.7, 1.3],
    );
    piles(
      m,
      [-18.4, -5.6],
      [-13.6, -5.8],
      [4.9, 4.4, 4.8, 4.1, 4.5, 3.9, 4.2, 3.6, 4],
    );
    container(m, [-10.6, 0, -3.8], 12.2, NAVY);
    container(m, [-10.6, 0, -1.3], 12.2, NAVY);
    container(m, [-9.4, 2.6, 0.7], 12.2, RUST);
    m.box([-13.4, 0.9, -0.05], [2, 1.2, 0.05], LIT);
    m.box([-12.4, 3.05, 1.94], [3.6, 2, 0.06], WINDOW);
    m.box([-7.2, 3.05, 1.94], [3.6, 2, 0.06], WINDOW);
    container(m, [-3.2, 0, 4.4], 6, SKY);
    for (const u of [-1.6, 1.4])
      m.box([-3.2 + u, 1.05, 5.65], [2, 1.05, 0.06], LIT);
    m.box([-6.22, 1.05, 4.4], [0.06, 1.05, 1.6], LIT);
    m.box([-3.2, 0.95, 5.85], [5.4, 0.06, 0.45], TIMBER);
    const rail = (x0: number, z0: number, x1: number, z1: number, y: number) =>
      screen(m, [x0, y, z0], [x1, y, z1]);
    rail(-16.6, -0.1, -16.6, -4.9, 2.6);
    rail(-15.4, 1.9, -3.4, 1.9, 5.2);
    rail(-15.4, -0.5, -15.4, 1.9, 5.2);
    rail(-6.2, 5.6, -0.2, 5.6, 2.6);
    rail(-0.2, 5.6, -0.2, 3.2, 2.6);
    m.fine = true;
    for (let k = 0; k < 13; k++)
      m.box([-17.4, 0.2 * k, 1 - k * 0.32], [1.5, 0.05, 0.3], STEEL);
    m.fine = false;
    // South-east: glazed rooms below, rust brown ones across them.
    container(m, [11.6, 0, -2.6], 12.2, NAVY);
    container(m, [14.6, 0, 1.6], 6, NAVY);
    m.box([11, 0.2, -1.34], [6, 2.1, 0.06], LIT);
    m.box([14.6, 0.2, 2.86], [5.2, 2.1, 0.06], LIT);
    container(m, [14.8, 2.6, -0.4], 9, RUST, false);
    m.box([14.8, 3.05, 4.13], [1.9, 2, 0.06], WINDOW);
    rail(5.6, -1.4, 13.5, -1.4, 2.6);
    rail(5.6, -3.8, 5.6, -1.4, 2.6);
    rail(13.6, 4.1, 16, 4.1, 5.2);
    rail(13.6, 4.1, 13.6, -4.9, 5.2);
    piles(
      m,
      [18.4, -4.6],
      [18.4, 4.4],
      [2.4, 2.9, 3.5, 3.1, 4, 3.7, 4.4, 4, 3.4, 3.8, 3, 2.6],
    );
    // Seats in the middle.
    for (const [x, z] of [
      [1.6, -1.2],
      [4, 2.6],
      [1.8, 1.8],
      [-0.4, -3.4],
    ]) {
      m.box([x, 0, z], [1.7, 0.74, 0.8], TIMBER);
      m.fine = true;
      for (const s of [-1, 1])
        m.box([x, 0, z + s * 0.75], [1.7, 0.44, 0.3], TIMBER);
      m.fine = false;
    }
  });
  // Round planters with fan palms and squares of timber round some posts.
  for (const [x, z, r] of PLANTERS) {
    m.tower(
      [
        { y: 0.09, p: circle(x, z, r) },
        { y: 0.95, p: circle(x, z, r * 1.06) },
      ],
      POT,
      POT,
    );
    m.tower(
      [
        { y: 0.9, p: circle(x, z, r * 0.92) },
        { y: 1.25, p: circle(x, z, r * 1.02) },
        { y: 1.5, p: circle(x, z, r * 0.7) },
      ],
      FERN,
      FERN,
    );
  }
}

const circle = (x: number, z: number, r: number, n = 14): Point[] =>
  Array.from({ length: n }, (_, k) => {
    const t = (k / n) * Math.PI * 2;
    return [x + Math.cos(t) * r, z + Math.sin(t) * r];
  });

export const PLANTERS: number[][] = [
  [-263, -428, 1.6],
  [-259.6, -424.4, 1.6],
  [-266, -432.6, 1.2],
  [-248.4, -418.8, 1.5],
  [-244.6, -416.4, 1.5],
  [-236.8, -441.4, 1.4],
  [-233.4, -438.8, 1.4],
  [-241, -449.6, 1.5],
  [-244.6, -452.4, 1.5],
  [-232.4, -424.6, 1.3],
  [-230.2, -411.4, 1.3],
];

function post(m: Model, x: number, z: number, lean: Point, high = 5) {
  m.bar(
    [
      [x, 0.05, z],
      [x + lean[0], high, z + lean[1]],
    ],
    0.14,
    STEEL,
    4,
  );
  m.fine = true;
  for (let k = 0; k < 4; k++)
    m.tower(
      [
        { y: 0.08 + k * 0.24, p: circle(x, z, 0.36, 8) },
        { y: 0.18 + k * 0.24, p: circle(x, z, 0.42, 8) },
        { y: 0.3 + k * 0.24, p: circle(x, z, 0.36, 8) },
      ],
      TYRE,
      TYRE,
    );
  m.fine = false;
}

/** A soft hump on the ground. */
function hump(m: Model, x: number, z: number, a: number, b: number, h: number) {
  m.sheet(
    16,
    5,
    (u, v) => {
      const t = u * Math.PI * 2;
      const r = 1 - v;
      return [
        x + Math.cos(t) * a * r,
        0.08 + h * (0.5 + 0.5 * Math.cos(r * Math.PI)),
        z - Math.sin(t) * b * r,
      ];
    },
    RUBBER,
  );
}

const BRIGHT = [
  "#d8402f",
  "#f0b429",
  "#2f8fae",
  "#ffffff",
  "#7a3f86",
  "#3f9a5c",
].map((c) => paint(c, 0.2));
/** Fence of upright boards in six colours. */
export function boards(
  m: Model,
  path: Point[],
  high = 1,
  step = 0.32,
  plain = false,
) {
  let n = 0;
  path.slice(1).forEach(([u, v], i) => {
    const [x, z] = path[i];
    const l = Math.hypot(u - x, v - z);
    const turn = Math.atan2(z - v, u - x);
    for (let d = 0; d < l; d += step, n++)
      m.box(
        [x + ((u - x) * d) / l, 0.05, z + ((v - z) * d) / l],
        [plain ? 0.14 : 0.2, high * (0.8 + 0.4 * dice(n + x)), 0.07],
        BRIGHT[plain ? [1, 3, 5, 0][n % 4] : n % 6],
        turn,
      );
  });
}

export function playground(m: Model, nets: Nets) {
  // The nets as mapped, over leaning posts.
  const top: Record<string, Vec> = {
    a: [-215.6, 4.6, -427.3],
    b: [-215.4, 4.2, -420.3],
    c: [-222, 4.8, -415],
    d: [-229, 4.2, -412.2],
    e: [-229.4, 4.8, -419.6],
    f: [-227.6, 5.2, -424.6],
    g: [-217, 4.6, -430.2],
    h: [-233.6, 4.6, -431.6],
    i: [-222.6, 4.8, -437],
  };
  for (const v of Object.values(top)) {
    const out: Point = [(v[0] + 223) * 0.05, (v[2] + 424) * 0.05];
    post(m, v[0] - out[0], v[2] - out[1], out, v[1] + 0.3);
  }
  const hang = (names: string, dye: number[], drop = 0) => {
    const p = [...names].map(
      (n): Vec => [top[n][0], top[n][1] - drop, top[n][2]],
    );
    nets.hang([p[0], p[1], p[2], p[3] ?? p[2]], 0.7, dye);
  };
  hang("fgab", TEAL);
  hang("febc", PLUM, 0.25);
  hang("ecd", TEAL, 0.1);
  hang("hfgi", PLUM, 0.3);
  hang("hefg", TEAL, 0.6);
  hump(m, -224.4, -419.6, 4.6, 3.4, 1.5);
  hump(m, -221.4, -428.6, 3.6, 4.4, 1.25);
  // Concrete pipe through the hump, yellow inside.
  m.sheet(
    12,
    1,
    (u, v) => {
      const t = u * Math.PI * 2;
      return [
        -227.8 + v * 6.6,
        0.75 + Math.sin(t) * 0.68,
        -419.6 + Math.cos(t) * 0.68,
      ];
    },
    YELLOW,
  );
  m.sheet(
    12,
    1,
    (u, v) => {
      const t = -u * Math.PI * 2;
      return [
        -227.9 + v * 6.8,
        0.75 + Math.sin(t) * 0.78,
        -419.6 + Math.cos(t) * 0.78,
      ];
    },
    CONCRETE,
  );
  m.fine = true;
  boards(
    m,
    [
      [-235, -429],
      [-234.4, -434],
      [-230.6, -438.4],
      [-225, -440.2],
    ],
    1,
  );
  boards(
    m,
    [
      [-234.6, -420],
      [-233.2, -413],
      [-229.6, -408.6],
    ],
    1,
  );
  // Stumps and a frame of logs to climb on.
  for (let k = 0; k < 9; k++)
    m.bar(
      [
        [-219.6 + (k % 3) * 0.8, 0.05, -432.6 + Math.floor(k / 3) * 0.9],
        [
          -219.6 + (k % 3) * 0.8,
          0.9 + 0.35 * dice(k),
          -432.6 + Math.floor(k / 3) * 0.9,
        ],
      ],
      0.16,
      LOG,
      6,
    );
  for (const s of [-1, 1]) {
    m.bar(
      [
        [-231.6, 0, -426 + s * 0.9],
        [-230.4, 2.1, -426 + s * 0.2],
      ],
      0.09,
      LOG,
      5,
    );
    m.bar(
      [
        [-226.2, 0, -426 + s * 0.9],
        [-227.4, 2.1, -426 + s * 0.2],
      ],
      0.09,
      LOG,
      5,
    );
    m.bar(
      [
        [-231, 1.1 + s * 0.4, -426 + s * 0.4],
        [-226.8, 1.3 - s * 0.3, -426 + s * 0.4],
      ],
      0.08,
      LOG,
      5,
    );
  }
  m.fine = false;
  // Pale green stones as seats between the sand and the lawn, then orange, blue.
  const seats: [number, number, number, string][] = [
    [-214.6, -402.4, 1.25, "mc"],
    [-212, -406.6, 1.05, "mc"],
    [-210.2, -411, 1.3, "mg"],
    [-209, -415.4, 0.95, "mc"],
    [-208.4, -419.8, 1.3, "cm"],
    [-208.3, -424.2, 0.95, "gm"],
    [-208.7, -428.6, 1.2, "oy"],
    [-209.7, -432.8, 1.05, "oc"],
    [-211.3, -436.8, 1.25, "bc"],
  ];
  for (const [x, z, h, [a, b]] of seats)
    block(m, {
      x: x - 1,
      z,
      turn: 1.5 + (z + 419) * 0.022,
      l: 4,
      d: 2.6,
      h,
      a,
      b,
      flip: h > 1.1,
      top: true,
    });
  for (const [x, z, turn] of [
    [-204.6, -402.8, 0.1],
    [-186.6, -404.6, 0.1],
    [-182, -414.6, -0.9],
  ])
    m.at(x, 0.08, z, turn, () => {
      m.box([0, 0, 0], [3.6, 0.55, 2], YELLOW);
      m.box([0.3, 0.5, -0.55], [2.9, 0.6, 1.1], YELLOW);
    });
}

function tyres(m: Model, x: number, z: number, n: number) {
  for (let k = 0; k < n; k++)
    m.tower(
      [
        {
          y: 0.08,
          p: circle(x + (k % 4) * 1, z + Math.floor(k / 4) * 1, 0.34, 8),
        },
        {
          y: 0.2,
          p: circle(x + (k % 4) * 1, z + Math.floor(k / 4) * 1, 0.46, 8),
        },
        {
          y: 0.32,
          p: circle(x + (k % 4) * 1, z + Math.floor(k / 4) * 1, 0.36, 8),
        },
      ],
      TYRE,
      TYRE,
    );
}

/** Yellow bars, low platforms and a net in front of the painted stones. */
export function gym(m: Model, nets: Nets) {
  const z = -396.4;
  const frame = (x: number, l: number, h: number, zz = z) => {
    for (const s of [-1, 1])
      m.box([x + (s * l) / 2, 0.05, zz], [0.12, h, 0.12], YELLOW);
    m.box([x, h, zz], [l + 0.12, 0.12, 0.12], YELLOW);
  };
  frame(-220.4, 5, 3.7, -395.6);
  for (const u of [-221.6, -219.4]) {
    m.bar(
      [
        [u, 3.7, -395.6],
        [u, 2.6, -395.6],
      ],
      0.02,
      STEEL,
      4,
    );
    m.bar(
      [
        [u, 2.6, -395.6],
        [u, 1.3, -395.6],
      ],
      0.2,
      TYRE,
      8,
    );
  }
  frame(-211.4, 5.4, 3.2);
  frame(-203.6, 5.4, 3.2);
  frame(-195.4, 5.6, 3.2);
  frame(-187.4, 4.6, 2.6);
  m.fine = true;
  for (let k = 0; k < 9; k++)
    m.box([-198.2, 0.4 + k * 0.33, z], [0.6, 0.05, 0.05], YELLOW);
  tyres(m, -196.4, -397.6, 7);
  tyres(m, -186.4, -397.4, 5);
  m.fine = false;
  for (const x of [-214.6, -207.4, -202.2]) {
    m.box([x, 0.05, -397.2], [2.4, 0.42, 1.5], CONCRETE);
    m.box([x, 0.47, -397.2], [2.5, 0.12, 1.6], TYRE);
  }
  nets.hang(
    [
      [-214, 3.4, z],
      [-206, 3.3, z],
      [-204, 4.3, -393.4],
      [-213, 4.2, -393.8],
    ],
    0.4,
    TEAL,
  );
  nets.hang(
    [
      [-206.2, 3.3, z],
      [-192.8, 3.3, z],
      [-193, 4, -393.6],
      [-204, 4.3, -393.4],
    ],
    0.6,
    TEAL,
    8,
  );
}

/** Stone table for table tennis. */
export function table(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0.09, z, turn, () => {
    m.box([0, 0, 0], [1, 0.68, 0.7], CONCRETE);
    m.box([0, 0.68, 0], [2.74, 0.1, 1.52], paint("#77797a", 0.15));
    m.box([0, 0.78, 0], [0.03, 0.16, 1.6], STEEL);
  });
}

export const COCONUTS: Point[] = [
  [-163.6, -407.4],
  [-160.4, -402.6],
  [-162.8, -396.8],
  [-156.8, -409.8],
  [-154.6, -404.2],
  [-156.2, -397.4],
  [-153.8, -391.6],
  [-149, -408],
  [-147.8, -401],
  [-149.4, -394.4],
  [-146.8, -386.8],
  [-142, -404.6],
  [-141, -397.4],
  [-142.4, -390.4],
  [-139.6, -383.6],
  [-135.4, -401.8],
  [-134.6, -394],
  [-129.8, -399],
  [-130.4, -404.6],
];
export function beach(m: Model, nets: Nets) {
  m.box([-146, 0.02, -411.2], [24, 0.14, 3.2], TIMBER, -0.22);
  const c = (k: number, y: number): Vec => [COCONUTS[k][0], y, COCONUTS[k][1]];
  nets.hang([c(3, 4.4), c(4, 4.6), c(8, 3.4), c(8, 3.4)], 0.9, TEAL);
  nets.hang([c(11, 4.2), c(12, 4.6), c(15, 3.6), c(15, 3.6)], 0.9, TEAL);
  nets.hang([c(9, 4.2), c(13, 4.4), c(10, 3.4), c(10, 3.4)], 0.8, TEAL);
  nets.hang([c(1, 4.2), c(2, 4.4), c(5, 3.4), c(5, 3.4)], 0.9, PLUM);
  for (const [a, b] of [
    [0, 1],
    [4, 5],
    [7, 8],
    [12, 13],
    [15, 16],
  ]) {
    const [p, q] = [COCONUTS[a], COCONUTS[b]];
    const [dx, dz] = [q[0] - p[0], q[1] - p[1]];
    const l = Math.hypot(dx, dz);
    const [nx, nz] = [(-dz / l) * 0.55, (dx / l) * 0.55];
    const at = (t: number, s: number, y: number): Vec => [
      p[0] + dx * t + nx * s,
      y,
      p[1] + dz * t + nz * s,
    ];
    nets.hang(
      [
        at(0.18, -1, 1.35),
        at(0.82, -1, 1.35),
        at(0.82, 1, 1.35),
        at(0.18, 1, 1.35),
      ],
      0.65,
      NIGHT,
      5,
    );
    m.fine = true;
    m.bar([at(0, 0, 1.7), at(0.18, 0, 1.35)], 0.02, STEEL, 3);
    m.bar([at(1, 0, 1.7), at(0.82, 0, 1.35)], 0.02, STEEL, 3);
    m.fine = false;
  }
  for (const [x, z, t] of [
    [-151.8, -399.6, 0.5],
    [-144.4, -393.8, -0.4],
    [-137.8, -388.4, 0.9],
    [-158.6, -399.8, 1.4],
    [-138, -400.6, -0.9],
  ])
    m.bar(
      [
        [x - Math.cos(t) * 1.7, 0.32, z - Math.sin(t) * 1.7],
        [x + Math.cos(t) * 1.7, 0.32, z + Math.sin(t) * 1.7],
      ],
      0.24,
      LOG,
      8,
    );
  table(m, -150.6, -387, 0.6);
  table(m, -137, -391.6, -0.4);
}

/** Broad steps of old concrete between two points on the ground. */
function flight(
  m: Model,
  a: Point,
  b: Point,
  wide: number,
  high: number,
  n: number,
) {
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) / n;
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    m.box(
      [a[0] + (b[0] - a[0]) * t, 0.05, a[1] + (b[1] - a[1]) * t],
      [l, (high * (k + 1)) / n, wide],
      CONCRETE,
      turn,
    );
  }
}

/** Platforms, stairs, screens and nets of the ravine between the stones. */
export function ravine(m: Model, nets: Nets) {
  // Soft floor of the passage.
  m.plate(
    {
      y: 0.1,
      p: [
        [-394, -493],
        [-366, -488.6],
        [-362, -481.6],
        [-359.6, -483.4],
        [-364.6, -493],
        [-374, -497.6],
        [-392, -499.6],
      ],
    },
    FLOOR,
  );
  // Lookout over the skate bowl.
  for (const [x, z, l, d, h, a, b] of [
    [-402.4, -505.6, 3.9, 6.4, 1.5, "m", "c"],
    [-398.6, -506.4, 3.9, 6, 1.25, "c", "m"],
    [-405.4, -502.4, 3, 4.2, 1.75, "c", "g"],
  ] as [number, number, number, number, number, string, string][])
    block(m, { x, z, turn: 0.62, l, d, h, a, b });
  screen(m, [-405.4, 1.55, -507.6], [-401, 1.55, -510.2]);
  screen(m, [-405.4, 1.55, -507.6], [-407, 1.8, -503.4]);
  flight(m, [-394.6, -512], [-391, -505.6], 3, 2.5, 8);
  m.box([-389.6, 0.05, -500], [4.6, 2.5, 4], CONCRETE, 0.5);
  m.box([-389.6, 2.5, -500], [4.8, 0.16, 4.2], TIMBER, 0.5);
  screen(m, [-392.4, 2.6, -500.6], [-389.6, 2.6, -502.6]);
  screen(m, [-392.4, 2.6, -500.6], [-390.6, 2.6, -497]);
  // Boulders and slabs up the grass at the lawn's end.
  flight(m, [-352.6, -486.4], [-360, -487.4], 2.6, 2.1, 6);
  block(m, {
    x: -357.2,
    z: -492,
    turn: 0.9,
    l: 5.6,
    d: 3.4,
    h: 1.5,
    a: "m",
    b: "c",
  });
  screen(m, [-354.4, 1.55, -491], [-356.6, 1.55, -494.6]);
  screen(m, [-354.4, 1.55, -491], [-357.6, 1.55, -488.8]);
  // Washrooms behind coloured mesh, their plant on the roof.
  m.at(-380.6, 0.05, -480, 0.35, () => {
    m.box([0, 0, 0], [11.6, 2.9, 6.6], CONCRETE);
    for (const [x, z, w, turn, mesh] of [
      [-3, -3.4, 5.6, 0, TEAL_MESH],
      [2.8, -3.4, 5.6, 0, PLUM_MESH],
      [-3, 3.4, 5.6, 0, TEAL_MESH],
      [2.8, 3.4, 5.6, 0, PLUM_MESH],
      [-5.86, 0, 6.6, Math.PI / 2, TEAL_MESH],
      [5.86, 0, 6.6, Math.PI / 2, PLUM_MESH],
    ] as [number, number, number, number, typeof MESH][])
      m.box([x, 0.4, z], [w, 3.7, 0.05], mesh, turn);
    for (const x of [-3.6, -0.6, 2.6])
      m.box([x, 2.9, 0.4], [1.8, 1, 1.6], metal("#a9acab", 0.05));
  });
  // Nets over the passage and rubber on its floor.
  nets.hang(
    [
      [-392, 5.4, -496],
      [-384, 6.6, -494.6],
      [-383, 6.4, -487.6],
      [-391, 4.6, -488],
    ],
    0.9,
    TEAL,
  );
  nets.hang(
    [
      [-384, 6.6, -494],
      [-374, 6.8, -491.6],
      [-374, 6.6, -486],
      [-383, 6.4, -487.6],
    ],
    0.9,
    PLUM,
  );
  nets.hang(
    [
      [-374, 6.6, -491.4],
      [-366, 6.6, -488.4],
      [-363.6, 4.6, -483.4],
      [-372, 6.6, -486.4],
    ],
    0.8,
    NIGHT,
  );
}

/** Climbing cube with a slide by the promenade, and a wedge to run up. */
export function toys(m: Model) {
  block(m, { x: -389, z: -524.8, turn: -0.56, l: 3.9, d: 3.2, h: 2.6, a: "y" });
  m.at(-389, 0.05, -524.8, -0.56, () => {
    for (const s of [-1, 1]) m.box([s * 1, 2.6, 0.9], [0.9, 1.5, 0.08], MESH);
    for (const x of [-1.5, -0.55, 0.55, 1.5])
      m.box([x, 2.6, 0.9], [0.12, 1.6, 0.12], paint("#e9e6df", 0.2));
    m.box([0, 4, 0.9], [1.3, 0.3, 0.14], paint("#2a4a70", 0.2));
    m.sheet(
      3,
      8,
      (u, v) => [
        (u - 0.5) * 0.8,
        2.7 * (1 - v) ** 1.25 + 0.12 + 0.2 * (2 * u - 1) ** 2,
        1.6 + v * 4,
      ],
      YELLOW,
    );
    for (const x of [-3.4, -5.8])
      m.box([x, 0, -0.4], [0.12, 2.6, 0.12], TIMBER);
    m.box([-4.6, 2.5, -0.4], [2.6, 0.12, 0.12], TIMBER);
  });
  // The wedge.
  m.at(-326.6, 0.06, -487, -0.4, () => {
    m.tower(
      [
        {
          y: 0,
          p: [
            [-2, -1.2],
            [2.4, -1.2],
            [2.4, 1.2],
            [-2, 1.2],
          ],
        },
        {
          y: 1.7,
          p: [
            [-1.9, -1.1],
            [-1.2, -1.1],
            [-1.2, 1.1],
            [-1.9, 1.1],
          ],
        },
      ],
      YELLOW,
      YELLOW,
    );
  });
  for (const [x, z, r] of [
    [-331.4, -487.8, 0.9],
    [-321.4, -483.6, 0.8],
    [-317.6, -482, 0.9],
    [-396.2, -524, 0.7],
    [-382.4, -519.4, 0.8],
    [-413.4, -533.4, 0.8],
    [-423.4, -541.6, 0.9],
    [-442.6, -538.2, 0.8],
    [-440.6, -536, 0.9],
    [-442.4, -534.6, 0.7],
    [-466.8, -528.2, 0.8],
    [-465.4, -525.6, 0.7],
    [-465.4, -523.4, 0.7],
  ])
    m.tower(
      [
        { y: 0.1, p: circle(x, z, r * 0.9, 10) },
        { y: 0.5, p: circle(x, z, r, 10) },
      ],
      CONCRETE,
      CONCRETE,
    );
}

/** The upright green container with the park's name, on its hill of leaves. */
export function totem(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0.9, z, turn, () => {
    m.box([0, 0, 0], [2.6, 2.7, 2.5], CONCRETE);
    m.box([0, 2.7, 0], [2.44, 11, 2.4], louvres("#256b4d", 9, 0.32));
    const white = paint("#f2f1ec", 0.9);
    for (const s of [1, -1])
      m.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
        letters(
          m,
          "THE",
          (u, v) => [-0.88 + u, 12.6 + v, 1.26],
          0.68,
          0.17,
          white,
        );
        // BLOCK reads downwards.
        [..."BLOCK"].forEach((c, k) => {
          for (const [a, b, p, q] of LETTERS[c]) {
            const g = (i: number, j: number): Vec => [
              -0.86 + j * 0.29,
              12 - k * 1.78 - i * 0.36,
              1.27,
            ];
            m.bar([g(a, b), g(p, q)], 0.16, white, 4);
          }
        });
      });
  });
}
export { PEBBLES };
