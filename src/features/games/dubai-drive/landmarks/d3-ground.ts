// Squares, lanes and car parks of Dubai Design District: striped paving, black
// stone beds and seats, a raised garden, parasols and shades over parked cars.
import {
  fabric,
  Model,
  metal,
  paint,
  paved,
  rect,
  stone,
  type Vec,
} from "./coat";
import { line, walk } from "./d3-blocks";
import {
  BASE,
  BEDS,
  DARK,
  GRAVEL,
  GRIT,
  LIGHT,
  POSTS,
  SHADES,
  SLATE,
} from "./d3-ground-data";
import { FIVE, SEVEN, SIX, TALL_STREET, TEN } from "./d3-offices";
import type { Point } from "./kit";

/** Paving lies a finger above the pavements of the map. */
export const FLOOR = 0.22;
/** The terrace in the west lies three steps higher. */
const RISE = 0.45;
const SLAB = paved("#5b5956", 1.2, 0.4, 0.3);
/** Dark slabs of the lanes between the blocks. */
const DIM = paved("#43464b", 1.2, 0.4, 0.26);
const PALE = paved("#8e8a81", 1.2, 0.4, 0.34);
const COAL = paved("#35363a", 0.3, 0.15, 0.3);
const BLACK = paved("#38393b", 0.6, 0.3, 0.16);
const BENCH = stone("#2f3032", 0.1);
const SOIL = stone("#5a4838");
const STEEL = metal("#a6abac");
const MAST = metal("#3f4346");
const CLOTH = fabric("#d9d3c5", 0.1);

const lay = (m: Model, rings: Point[][], y: number, look = SLAB) => {
  for (const p of rings) m.plate({ y, p }, look);
};

/** Fabric roofs in shallow arches on white posts. */
function shades(m: Model) {
  for (const ring of SHADES) {
    const n = ring.length / 2;
    const [a, b] = [ring.slice(0, n), ring.slice(n)];
    m.sheet(
      n - 1,
      4,
      (u, v): Vec => {
        const i = Math.round(u * (n - 1));
        const [p, q] = [a[i], b[i]];
        return [
          p[0] + (q[0] - p[0]) * v,
          2.7 + 0.75 * Math.sin(v * Math.PI),
          p[1] + (q[1] - p[1]) * v,
        ];
      },
      CLOTH,
    );
  }
  m.fine = true;
  const white = paint("#dddad1");
  for (const ring of SHADES) {
    const n = ring.length / 2;
    const [p, q] = [ring[0], ring[n - 1]];
    const [r, s] = [ring[n], ring[2 * n - 1]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const k = Math.max(Math.round(l / 6), 1);
    const turn = Math.atan2(p[1] - q[1], q[0] - p[0]);
    for (let i = 0; i <= k; i++) {
      const t = i / k;
      // Bent posts on one long side, with an arm under the cloth.
      const [x, z] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const [u, w] = [r[0] + (s[0] - r[0]) * t, r[1] + (s[1] - r[1]) * t];
      m.blade([x, 0, z], 0.16, 2.72, turn, white);
      m.sheet(
        2,
        1,
        (c, v): Vec => [
          x + (u - x) * c,
          2.6 + 0.72 * Math.sin(c * Math.PI) + v * 0.1,
          z + (w - z) * c,
        ],
        white,
      );
    }
  }
  m.fine = false;
}

/** Long black beds with an edge to sit on. */
function beds(m: Model) {
  for (const [x, z, l, w, turn] of BEDS)
    m.at(x, FLOOR, z, turn, () => {
      m.solid(rect(l, w), 0, 0.62, BLACK, BENCH);
      m.plate({ y: 0.65, p: rect(l - 1.1, w - 1.3) }, SOIL);
    });
}

/**
 * The garden on a black plinth where the lanes meet: steps between beds with
 * tall trees, and a ramp beside them. +z faces the lane to the east.
 */
function garden(m: Model) {
  m.at(-455.5, FLOOR, -222, 1.05, () => {
    m.solid(rect(16, 9.5), 0, 2.7, BLACK, SLAB);
    const bed = (x: number, z: number, w: number, d: number, h: number) =>
      m.at(x, 0, z, 0, () => {
        m.solid(rect(w, d), 0, h, BLACK, BENCH);
        m.plate({ y: h + 0.03, p: rect(w - 0.8, d - 0.8) }, SOIL);
      });
    bed(-4.6, 1.2, 5.6, 8, 3.4);
    bed(6, 0.6, 5, 9, 3.3);
    bed(8.4, 6.4, 4, 4.4, 2);
    // Two flights: a narrow one between the beds, a broad one below.
    for (let i = 0; i < 8; i++)
      m.box([0.8, 1.5, 4.9 + i * 0.38], [6.6, 1.2 - i * 0.15, 0.38], BLACK);
    m.solid(
      rect(11.6, 3.4).map(([x, z]): Point => [x + 2.6, z + 6.4]),
      0,
      1.5,
      BLACK,
      BLACK,
    );
    for (let i = 0; i < 10; i++)
      m.box(
        [2.6, 0, 8.2 + i * 0.4],
        [11.6 + i * 0.35, 1.36 - i * 0.14, 0.4],
        BLACK,
      );
    // Ramp between two walls.
    m.sheet(
      1,
      1,
      (u, v): Vec => [-7 + u * 2.6, v < 0.5 ? 0.02 : 1.5, 12.4 - v * 7.6],
      SLAB,
    );
    for (const x of [-7.3, -4.1]) m.box([x, 0, 8.4], [0.5, 1.9, 8], BLACK);
  });
}

/** Square parasols over the tables of cafés. */
function parasols(m: Model) {
  const TABLE = paint("#a58a66");
  /** `n` parasols along a wall, `out` metres before it. */
  const row = (
    wall: Point[],
    [s0, s1]: Point,
    n: number,
    out: number,
    look = CLOTH,
    y = FLOOR,
  ) => {
    for (let i = 0; i < n; i++) {
      const [q, o] = walk(wall, s0 + ((s1 - s0) * i) / (n - 1));
      const turn = Math.atan2(o[0], o[1]);
      m.at(q[0] + o[0] * out, y, q[1] + o[1] * out, turn, () => {
        m.tower(
          [
            { y: 2.45, p: rect(3.3, 3.3) },
            { y: 3.1, p: rect(0.1, 0.1) },
          ],
          look,
          null,
        );
        m.box([0, 0, 0], [0.09, 2.6, 0.09], MAST);
        m.box([0, 0.68, 0], [0.9, 0.06, 0.9], TABLE);
        for (const s of [-1, 1])
          m.box([s * 0.85, 0.05, 0], [0.5, 0.42, 0.5], TABLE);
      });
    }
  };
  const dark = fabric("#3b3d40", 0.05);
  row(line(FIVE, 7, 8), [5, 40], 7, 3.6);
  row(line(SEVEN, 3, 4), [4, 30], 6, 3.6, dark);
  row(line(SEVEN, 4, 1), [26, 58], 7, 2.6);
  row(line(SEVEN, 4, 1), [66, 78], 3, 2.6, dark);
  row(line(SIX, 8, 9), [3, 24], 5, 2.6, CLOTH, FLOOR + RISE);
  row(line(SIX, 2, 7), [50, 64], 4, 2.4, CLOTH, FLOOR + RISE);
  row(line(TEN, 1, 9), [24, 44], 5, 4.2);
  row(line(TEN, 10, 11), [4, 18], 3, 3.4, dark);
  row(TALL_STREET, [4, 34], 6, 3.4);
}

function furniture(m: Model) {
  // Seats of black stone.
  const seat = (x: number, z: number, turn: number, l = 3) =>
    m.box([x, FLOOR, z], [l, 0.45, 0.9], BENCH, turn);
  for (let i = 0; i < 9; i++) seat(-417 + i * 8.4, -386 + i * 5.7, 0.45, 2.6);
  for (let i = 0; i < 6; i++) seat(-322 - i * 9, -322 - i * 9.2, 2.4, 2.4);
  for (let i = 0; i < 12; i++) seat(-434.5 + i * 7.8, -28 - i * 17.5, 1.13);
  for (let i = 0; i < 12; i++) seat(-534 + i * 1.6, -250 + i * 21, 1.55);
  for (const [x, z] of [
    [-497, 20],
    [-489, 23],
    [-505, 17],
  ])
    seat(x, z, -0.3);
  // Dark guide posts, taller than a man.
  for (const [x, z] of [
    [-425, -99],
    [-441, -62],
    [-399.5, -139],
    [-377.5, -186.5],
    [-352, -243],
    [-333.5, -279],
    [-425.5, -379],
    [-455, -322],
    [-445.6, -299],
    [-470.6, -141],
    [-480, -139],
    [-512, 22],
    [-463, 20],
    [-535, -170],
    [-538, -245],
    [-541, -322],
  ])
    m.box([x, FLOOR, z], [0.34, 3.1, 0.34], MAST, 0.4);
  for (const [x, z] of POSTS)
    m.bar(
      [
        [x, FLOOR, z],
        [x, 1.15, z],
      ],
      0.075,
      STEEL,
      5,
    );
}

/** Three steps up to the terrace along the western street. */
const TERRACE: Vec[] = [
  [-504.6, FLOOR, -315.4],
  [-524.6, FLOOR, -319],
  [-536.6, FLOOR, -307.4],
  [-534.2, FLOOR, -249.6],
  [-526.6, FLOOR, -247.2],
];
function terrace(m: Model) {
  const steps: Point[] = [
    [1.2, 0],
    [1.2, 0.15],
    [0.8, 0.15],
    [0.8, 0.3],
    [0.4, 0.3],
    [0.4, RISE],
    [0, RISE],
  ];
  m.run(TERRACE, steps, stone("#a5a29b", 0.15));
  m.plate(
    {
      y: FLOOR + RISE,
      p: [
        ...TERRACE.map(([x, , z]): Point => [x, z]),
        [-522, -270],
        [-505, -305],
      ],
    },
    SLAB,
  );
}

/** Fence of the restaurant on the corner: white base, grey boards, bamboo. */
function fence(m: Model) {
  const base = paint("#e9e7e2", 0.1);
  const boards = paint("#8d8780");
  const cane = paint("#7d6f36");
  const path: Point[] = [
    [-534.6, -270],
    [-535.8, -306.6],
    [-524.3, -317.9],
    [-506.4, -314.8],
  ];
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    m.at((a[0] + b[0]) / 2, FLOOR + RISE, (a[1] + b[1]) / 2, turn, () => {
      m.box([0, 0, 0], [l, 0.5, 0.3], base);
      const n = Math.floor(l / 1.5);
      for (let k = 0; k < n; k++)
        m.box(
          [(k + 0.5) * 1.5 - (n * 1.5) / 2, 0.5, 0],
          [1.42, 1.35, 0.1],
          k % 5 < 2 ? cane : boards,
        );
    });
  }
}

/** Masts, flag and banners on the point of the island. */
function point(m: Model) {
  const pole = (x: number, z: number, h: number) =>
    m.bar(
      [
        [x, 0, z],
        [x, h, z],
      ],
      0.09,
      STEEL,
      6,
      0.05,
    );
  for (let i = 0; i < 3; i++)
    m.solid(
      rect(4.4 - i * 1.2, 4.4 - i * 1.2).map(
        ([x, z]): Point => [x - 482, z + 27],
      ),
      FLOOR + i * 0.2,
      FLOOR + (i + 1) * 0.2,
      paint("#e6e4de", 0.2),
      paint("#e6e4de", 0.2),
    );
  pole(-482, 27, 14);
  const cloth = (u: number, v: number): Vec => [
    -482 - u * 3.4,
    11.2 + v * 2.4 - u * 0.5,
    27 + Math.sin(u * 5) * 0.28 + u * 0.7,
  ];
  for (const [u0, u1, v0, v1, look] of [
    [0, 0.25, 0, 1, "#b3202a"],
    [0.25, 1, 0.667, 1, "#15713a"],
    [0.25, 1, 0.333, 0.667, "#eceae4"],
    [0.25, 1, 0, 0.333, "#1b1b1c"],
  ] as const)
    m.sheet(
      u0 ? 6 : 2,
      1,
      (u, v) => cloth(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v),
      fabric(look, 0.1),
    );
  for (const [x, z] of [
    [-494, 31.5],
    [-471, 27],
    [-468, 9],
  ]) {
    pole(x, z, 8.5);
    m.sheet(
      1,
      4,
      (u, v): Vec => [
        x + 0.12 + u * 1.5,
        4 + v * 4.3,
        z + Math.sin(v * 4 + u) * 0.1 * u,
      ],
      fabric("#4a3d3a", 0.1),
    );
  }
  // Square masts with clusters of floodlights.
  for (const [x, z] of [
    [-503, 29],
    [-463.5, 25.5],
    [-514, 12],
  ]) {
    m.box([x, 0, z], [0.42, 11, 0.42], paint("#a49c90"));
    for (const [y, s] of [
      [8.4, 1],
      [9.3, -1],
      [10.1, 1],
    ])
      m.box([x + s * 0.45, y, z], [0.7, 0.3, 0.4], MAST);
  }
}

export function groundOfDistrict() {
  const m = new Model(420);
  lay(m, BASE, FLOOR);
  lay(m, SLATE, FLOOR + 0.02, DIM);
  lay(m, LIGHT, FLOOR + 0.04, PALE);
  lay(m, DARK, FLOOR + 0.06, COAL);
  lay(m, GRAVEL, FLOOR, stone("#968d7e"));
  lay(m, GRIT, FLOOR, stone("#45443f"));
  beds(m);
  garden(m);
  terrace(m);
  shades(m);
  point(m);
  m.fine = true;
  parasols(m);
  furniture(m);
  fence(m);
  m.fine = false;
  return m.build();
}
