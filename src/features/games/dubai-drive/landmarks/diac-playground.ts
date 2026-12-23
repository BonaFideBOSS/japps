// Playgrounds of the park in Dubai International Academic City: the large one
// with its rubber circles, sails and exercise bars, the shaded table tennis
// beside it, and the smaller one with swings, sand court and picnic tables.
import * as THREE from "three";
import {
  every,
  type Finish,
  fabric,
  grow,
  leaf,
  Model,
  metal,
  paint,
  turned,
  type Vec,
} from "./coat";
import { CONCRETE, DARK, Netting, pipe, ring, WHITE } from "./diac-kit";
import {
  arc,
  area,
  block,
  type Ctx,
  disc,
  LAY,
  line,
  Painted,
  ribbon,
  words,
} from "./diac-paint";
import type { Point } from "./kit";

const RUBBER = {
  blue: "#4694c0",
  deep: "#2c78b4",
  red: "#d85a40",
  orange: "#de6a34",
  brown: "#c4663c",
  rose: "#d1564e",
  yellow: "#d3a92c",
  lime: "#b7bf55",
  slate: "#454f5a",
  white: "#efeee8",
  sand: "#b79c78",
};
const POST = metal("#3c4247");
const CREAM = fabric("#ddd2be", 0.3);
const TAN = fabric("#c39a78", 0.3);
const HEDGE = leaf("#5b7534");
const GRASS = leaf("#7b8a45");
const SOIL = leaf("#9a8058");
const STEEL_RED = metal("#cf4a2c", 0.1);
const STEEL = metal("#6d757b");
const TIMBER = paint("#6e4528", 0.1);
const CUBE = paint("#2478b8", 0.15);
const PALE = paint("#c2beb4", 0.15);

const round = (x: number, z: number, r: number, a0 = 0, a1 = 360, n = 28) =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });
/** The outline of a band `wide` metres across along a line. */
const band = (path: Point[], wide: number): Point[] => {
  const side = (s: number) =>
    path.map(([x, z], i): Point => {
      const [a, b] = [
        path[Math.max(i - 1, 0)],
        path[Math.min(i + 1, path.length - 1)],
      ];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = (s * wide) / 2 / l;
      return [x - (b[1] - a[1]) * k, z + (b[0] - a[0]) * k];
    });
  return [...side(1), ...side(-1).reverse()];
};

/** The half court: a ring of 13.6 m with its hoop to the north. */
const SHOOT = { x: -36.6, z: 65.6, r: 6.8 };
const TRACK: Point[] = [
  [-45.2, 68],
  [-48.6, 69.9],
  [-52, 73],
  [-54.8, 77],
  [-56.8, 81],
  [-58.2, 86],
  [-58.6, 92],
  [-58.4, 98.4],
];
const CORNER: Point[] = [
  [-60, 98.4],
  [-56, 98.4],
  [-56, 109.5],
  [-60, 109.5],
];
const ORANGE: Point[] = [
  ...round(SHOOT.x, SHOOT.z, SHOOT.r, 158, 398, 34),
  [-30.4, 77],
  [-30.3, 85],
  [-32.5, 87.3],
  [-34.8, 85.4],
  [-36.8, 82],
  [-39.8, 80.3],
  [-41.3, 78.4],
  [-43.3, 79.1],
  [-48.2, 79.1],
  [-49.4, 76.4],
  [-51.6, 74.4],
  [-48.6, 71.2],
  [-45, 69.4],
];
const BLUE: Point[] = [
  [-55.2, 81.2],
  [-49.6, 82.4],
  [-48.4, 81.6],
  [-48.2, 79.3],
  [-43.3, 79.3],
  [-41.4, 81.4],
  [-38.4, 82.6],
  [-36, 85.4],
  [-35, 88.5],
  [-35, 93],
  [-34.4, 97],
  [-34.8, 101.5],
  [-36.3, 105],
  [-39.5, 108],
  [-43, 109.6],
  [-56, 109.6],
  [-56, 98.4],
  [-57.1, 98.3],
  [-57.2, 92],
  [-56.8, 86],
];
const TABLES: Point[] = [
  [-23.2, 100.4],
  [-20.4, 99.2],
  [-17.6, 101],
  [-17.4, 108],
  [-18.8, 110.6],
  [-23, 110.6],
];
const PLANTERS: Point[] = [
  [-51.4, 87.6],
  [-45.3, 85.6],
  [-38.4, 98.4],
];

function star(ctx: Ctx, x: number, z: number, r: number) {
  area(
    ctx,
    RUBBER.white,
    Array.from({ length: 10 }, (_, i): Point => {
      const a = (i * Math.PI) / 5;
      const q = i % 2 ? r * 0.42 : r;
      return [x + Math.sin(a) * q, z - Math.cos(a) * q];
    }),
  );
}

function south(ctx: Ctx) {
  const c = RUBBER;
  block(ctx, c.sand, -62, 56, 46, 60);
  // Half court for shooting.
  area(ctx, c.red, ORANGE);
  const { x, z, r } = SHOOT;
  disc(ctx, c.blue, x, z, r);
  disc(ctx, c.orange, x, z, r - 1.1);
  arc(ctx, c.white, 0.12, x, z, r - 1.1);
  for (const deg of [-32, 0, 32, 64, 96, 128, 180, 212]) {
    const a = (deg * Math.PI) / 180;
    const at = (d: number): Point => [x + Math.cos(a) * d, z + Math.sin(a) * d];
    line(ctx, c.white, 0.12, [at(1.9), at(r)], [0.55, 0.22]);
  }
  disc(ctx, c.blue, x, z, 1.75);
  arc(ctx, c.white, 0.1, x, z, 1.75);
  words(ctx, c.white, "GOAL", x, z - 2.7, 0, 2.2, 0.5);
  words(ctx, c.white, "SHOOT", x + 2.75, z + 2.75, Math.PI * 1.25, 3.2, 0.85);

  // Yellow balls and a dashed line on the red ground.
  for (const [u, v] of [
    [-44.6, 73.6],
    [-39.4, 75.4],
    [-33.4, 76.4],
  ]) {
    disc(ctx, c.yellow, u, v, 1.25);
    for (const s of [-1, 1])
      arc(
        ctx,
        c.white,
        0.07,
        u + s * 1.5,
        v,
        0.95,
        s > 0 ? 2.3 : -0.85,
        s > 0 ? 3.98 : 0.85,
      );
  }
  line(
    ctx,
    c.white,
    0.12,
    [
      [-48.6, 74.4],
      [-46.6, 71.4],
      [-42.4, 72.6],
      [-36.6, 73.8],
      [-31.4, 74],
      [-31.2, 78.6],
      [-34.4, 79],
      [-40.4, 77.6],
      [-46.6, 76.8],
    ],
    [0.9, 0.5],
  );

  // The large blue ground with its red bands.
  area(ctx, c.blue, BLUE);
  ctx.save();
  ctx.beginPath();
  for (const [u, v] of BLUE) ctx.lineTo(u, v);
  ctx.clip();
  ribbon(
    ctx,
    c.red,
    1.5,
    [
      [-55, 79],
      [-55.8, 86.5],
      [-54, 92.6],
      [-49.4, 97.2],
      [-43.4, 98],
      [-38, 95.8],
      [-35.4, 91.4],
      [-35.6, 86.6],
      [-38.6, 83.6],
      [-41.8, 83.2],
    ],
    c.white,
  );
  ribbon(
    ctx,
    c.red,
    1.3,
    [
      [-46.4, 89.5],
      [-47.6, 85.2],
      [-45.6, 82],
      [-42.2, 81.3],
      [-39, 82.4],
    ],
    c.white,
  );
  ribbon(
    ctx,
    c.red,
    1,
    [
      [-40.4, 84.6],
      [-38.4, 87.2],
      [-38.8, 91.4],
    ],
    c.white,
  );
  // Triangles under the bars and cubes.
  area(ctx, "#a93a33", [
    [-56, 98.4],
    [-50, 98.4],
    [-50.4, 104.2],
    [-56, 104.2],
  ]);
  area(ctx, "#d4573f", [
    [-54.4, 98.4],
    [-50, 98.4],
    [-47.4, 103.4],
    [-50.4, 104.2],
  ]);
  area(ctx, "#dc7a30", [
    [-51, 98.4],
    [-47, 98.6],
    [-47, 104.2],
  ]);
  area(ctx, c.yellow, [
    [-56, 104.2],
    [-50.4, 104.2],
    [-48.6, 109.6],
    [-56, 109.6],
  ]);
  area(ctx, c.slate, [
    [-50.4, 104.2],
    [-47, 104.2],
    [-48.6, 109.6],
  ]);
  area(ctx, "#a9b3b8", [
    [-47, 104.2],
    [-45.8, 109.6],
    [-48.6, 109.6],
  ]);
  area(ctx, c.rose, [
    [-47, 104.2],
    [-41.6, 104.2],
    [-41, 109.6],
    [-45.8, 109.6],
  ]);
  area(ctx, c.yellow, [
    [-40.8, 104.4],
    [-35.8, 103],
    [-36.2, 106],
    [-41, 109.6],
  ]);
  line(ctx, c.slate, 0.16, [
    [-56, 98.4],
    [-47, 98.6],
    [-47, 104.2],
    [-41, 104.2],
  ]);
  ctx.restore();
  for (const [u, v] of PLANTERS) {
    disc(ctx, "#8d7f70", u, v, 2.05);
    arc(ctx, c.white, 0.16, u, v, 2.15);
  }

  // Dark running lane with stars and spots, and the corner it ends in.
  area(ctx, c.slate, band(TRACK, 2.9));
  area(ctx, c.slate, CORNER);
  for (const off of [-1.35, 1.35])
    line(ctx, c.white, 0.1, band(TRACK, off * 2).slice(0, TRACK.length), []);
  line(ctx, c.white, 0.09, TRACK, [1.6, 0.9]);
  line(ctx, c.white, 0.12, [
    [-59.6, 100],
    [-57, 101.6],
    [-59.4, 104],
    [-56.6, 106],
    [-59, 108.6],
  ]);
  for (const [u, v] of [
    [-59.4, 100],
    [-56.9, 101.7],
    [-59.3, 104],
    [-56.7, 106],
    [-57.9, 90],
  ])
    star(ctx, u, v, 0.42);
  for (const [u, v] of [
    [-58.4, 102.4],
    [-57.6, 103.2],
    [-58.2, 106.6],
    [-57.4, 107.6],
    [-59.2, 95],
    [-58, 96.2],
    [-59, 84.6],
  ])
    disc(ctx, c.white, u, v, 0.24);

  // Table tennis.
  area(ctx, c.deep, TABLES);
  for (const [u, v] of [
    [-19, 105.4],
    [-21.8, 101.4],
  ]) {
    disc(ctx, "#c96f45", u, v, 1.1);
    arc(ctx, c.white, 0.1, u, v, 0.8);
  }
}

/** Fabric between four corners; twice the same corner makes a triangle. */
function sail(m: Model, [a, b, c, d]: Vec[], finish: Finish) {
  const mid = [0, 1, 2].map((k) => (a[k] + b[k] + c[k] + d[k]) / 4);
  m.sheet(
    8,
    8,
    (u, v) => {
      const p = [0, 1, 2].map(
        (k) =>
          (a[k] * (1 - u) + b[k] * u) * (1 - v) +
          (d[k] * (1 - u) + c[k] * u) * v,
      );
      // Edges curve inwards, the middle hangs a little.
      const edge =
        4 * u * (1 - u) * (2 * v - 1) ** 2 + 4 * v * (1 - v) * (2 * u - 1) ** 2;
      const pull = 0.17 * edge;
      return [
        p[0] + (mid[0] - p[0]) * pull,
        p[1] - 0.35 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI),
        p[2] + (mid[2] - p[2]) * pull,
      ];
    },
    finish,
  );
}

const mast = (m: Model, x: number, z: number, high: number, wide = 0.3) =>
  m.box([x, 0, z], [wide, high, wide], POST);

/** Clipped hedge or loose grasses that fill a ring. */
function planting(m: Model, p: Point[], high: number, finish: Finish) {
  m.tower(
    [
      { y: 0, p },
      { y: high * 0.8, p: grow(p, -0.06) },
      { y: high, p: grow(p, -0.28) },
    ],
    finish,
    finish,
  );
}

const kerb = (m: Model, path: Point[], w: number, h: number, finish: Finish) =>
  m.run(
    path.map(([x, z]): Vec => [x, 0, z]),
    [
      [w / 2, 0],
      [w / 2, h],
      [-w / 2, h],
      [-w / 2, 0],
    ],
    finish,
  );

function planter(m: Model, x: number, z: number) {
  turned(
    m,
    [x, 0, z],
    [
      [1.5, 0.05],
      [1.78, 0.44],
      [1.78, 0.52],
      [1.22, 0.52],
      [1.2, 0.4],
    ],
    WHITE,
    28,
  );
  planting(m, round(x, z, 1.18, 0, 340, 17), 0.95, HEDGE);
}

function mainPlayground(m: Model, net: Netting) {
  for (const at of PLANTERS) planter(m, ...at);
  // Hoop with its steel frame, north of the ring.
  m.at(SHOOT.x + 0.4, 0, SHOOT.z - 7.2, 0, () => {
    for (const x of [-1.6, 1.6]) m.box([x, 0, 0], [0.16, 3.2, 0.16], POST);
    m.box([0, 2.25, 0.03], [3.1, 0.22, 0.1], paint("#6fbf5a", 0.2));
    for (const y of [2.55, 3.1]) m.box([0, y, 0], [3.1, 0.08, 0.08], POST);
    m.fine = true;
    for (const x of every(-1.4, 1.45, 0.2))
      m.box([x, 0.1, 0], [0.03, 2.2, 0.03], POST);
    m.fine = false;
    m.box([0, 2.95, 0.25], [1.8, 1.1, 0.06], WHITE);
    m.box([0, 3.02, 0.29], [0.6, 0.45, 0.02], STEEL_RED);
    m.box([0, 3.06, 0.29], [0.48, 0.34, 0.03], WHITE);
    ring(m, [0, 3.05, 0.62], 0.23, 0.02, STEEL_RED);
    for (const x of [-0.17, 0.17]) net.sheet([x, 0.45], [x, 0.8], 2.6, 3.03, 1);
  });

  // White kerb seats and cubes between the red and the blue ground.
  kerb(
    m,
    [
      [-48.4, 79.2],
      [-43.2, 79.2],
    ],
    0.5,
    0.42,
    WHITE,
  );
  m.box([-36.2, 0, 80.6], [1.5, 0.5, 0.9], WHITE, 0.5);
  m.box([-33.6, 0, 86], [1.3, 0.5, 0.9], WHITE, -0.4);

  // Low bed with a tree between the two grounds.
  planting(
    m,
    [
      [-41, 78.9],
      [-39.6, 80.7],
      [-37.2, 82.2],
      [-35.4, 85.2],
      [-36, 84.9],
      [-38.4, 82.3],
      [-41.2, 81],
      [-43, 79.7],
    ],
    0.4,
    GRASS,
  );
  // Palms stand in sand west of the red ground.
  const palms: Point[] = [
    [-53, 75.6],
    [-51.6, 74.7],
    [-49.5, 76.6],
    [-48.6, 79.2],
    [-48.6, 81.4],
    [-49.8, 82.2],
    [-55, 81],
    [-55.2, 79],
  ];
  m.plate({ y: 0.1, p: palms }, SOIL);
  kerb(m, [...palms, palms[0]], 0.14, 0.16, CONCRETE);

  // Orange tube to climb along, in a loop over the red ground.
  pipe(
    m,
    [
      [-42.4, 0.1, 73.4],
      [-41.8, 1.5, 72.6],
      [-40.2, 2.2, 72.2],
      [-38, 2.3, 73],
      [-36, 2.2, 74.6],
      [-34.8, 2.1, 77],
      [-35, 1.9, 79.6],
      [-36.6, 1.4, 81.6],
      [-38.2, 0.1, 82.6],
    ],
    0.09,
    metal("#d9793a", 0.15),
  );

  // Exercise bars under the sails.
  m.fine = true;
  for (const [x, z, w, h, turn] of [
    [-54.4, 100.4, 1.2, 1.1, 0.3],
    [-52.4, 101.4, 1.2, 1.4, 0.3],
    [-53.6, 102.8, 1.2, 0.9, 0.3],
    [-50.6, 100.6, 1.4, 2.1, 0.3],
  ])
    m.at(x, 0.08, z, turn, () => {
      for (const u of [-w / 2, w / 2]) {
        m.bar(
          [
            [u, 0, 0],
            [u, h, 0],
          ],
          0.035,
          STEEL_RED,
          5,
        );
        m.box([u, 0, 0], [0.12, h * 0.6, 0.12], STEEL_RED);
      }
      m.bar(
        [
          [-w / 2, h, 0],
          [w / 2, h, 0],
        ],
        0.03,
        STEEL_RED,
        5,
      );
    });
  // Kettlebells on cables, with the board that explains them.
  m.at(-53.2, 0.08, 107, 0.2, () => {
    for (const u of [-1.7, 1.7])
      for (const v of [-0.5, 0.5])
        m.bar(
          [
            [u, 0, v],
            [u, 2.9, v],
          ],
          0.05,
          STEEL,
          6,
        );
    for (const u of [-1.7, 1.7])
      for (const y of [1, 1.9, 2.85]) m.box([u, y, 0], [0.05, 0.05, 1], STEEL);
    m.box([0, 2.85, 0], [3.4, 0.08, 0.08], STEEL);
    for (const u of [-0.9, 0, 0.9]) {
      m.box([u, 0.2, 0], [0.02, 2.65, 0.02], DARK);
      m.box([u, 0, 0], [0.28, 0.16, 0.22], DARK);
      m.box([u, 0.16, 0], [0.16, 0.2, 0.16], DARK);
    }
    m.box([-2.6, 0.9, 0], [1.2, 1.4, 0.05], paint("#e8e2d2", 0.2));
    m.box([-2.6, 0.9, 0.01], [1.2, 0.1, 0.06], paint("#df8a2c", 0.2));
    for (const u of [-3.2, -2]) m.box([u, 0, 0], [0.07, 2.4, 0.07], STEEL);
  });
  m.fine = false;
  // Arched ladder.
  m.at(-44.4, 0.08, 105.8, 0.25, () => {
    for (const v of [-0.55, 0.55])
      pipe(
        m,
        every(0, 10, 1).map((i): Vec => {
          const a = (i / 10) * Math.PI;
          return [-Math.cos(a) * 2.6, Math.sin(a) ** 0.6 * 2.5, v];
        }),
        0.05,
        STEEL,
      );
    for (let i = 2; i < 9; i++) {
      const a = (i / 10) * Math.PI;
      m.box(
        [-Math.cos(a) * 2.6, Math.sin(a) ** 0.6 * 2.5 - 0.02, 0],
        [0.05, 0.05, 1.1],
        STEEL_RED,
      );
    }
  });
  // Blue cubes to climb.
  for (const [x, z, s, h] of [
    [-40, 106.6, 0.9, 0.5],
    [-39.2, 105.6, 0.9, 0.9],
    [-38.4, 106.2, 0.8, 0.5],
    [-38, 105, 0.9, 1.2],
    [-37, 104.8, 0.9, 0.7],
    [-37.2, 103.6, 0.8, 0.45],
    [-40.6, 107.7, 0.8, 0.35],
    [-36.3, 103.7, 0.7, 0.3],
  ])
    m.box([x, 0.08, z], [s, h, s], CUBE, 0.35);
  m.box([-39.2, 0.98, 105.6], [0.92, 0.02, 0.92], STEEL_RED, 0.35);
  // Low wall and seats at the southern edge.
  kerb(
    m,
    [
      [-60.4, 109.9],
      [-50, 110],
      [-43, 110],
      [-39.4, 108.4],
    ],
    0.4,
    0.45,
    PALE,
  );

  // Three sails on six masts.
  const [A, B, C, D, E, F]: Vec[] = [
    [-56.6, 5.1, 102.2],
    [-52.5, 4.6, 107],
    [-46.8, 5.3, 107.3],
    [-42.2, 4.6, 103.5],
    [-50.3, 4.6, 97.7],
    [-47.4, 5.2, 98],
  ];
  const off = ([x, y, z]: Vec, u: number): Vec => [x + u, y, z];
  sail(m, [off(E, -0.4), off(B, -0.4), off(B, -0.4), A], CREAM);
  sail(m, [E, off(F, -0.3), off(C, -0.4), B], CREAM);
  sail(m, [off(F, 0.3), D, D, off(C, 0.4)], CREAM);
  for (const [x, z, h] of [
    [-57.2, 102.4, 5.9],
    [-52.6, 107.8, 5.7],
    [-46.8, 108.1, 5.9],
    [-41.4, 103.8, 5.4],
    [-50.5, 97, 5.3],
    [-47.2, 97.2, 5.6],
  ])
    mast(m, x, z, h);
}

/** Terrazzo table with a perforated red net. */
function tennisTable(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0.08, z, turn, () => {
    m.box([0, 0.66, 0], [2.74, 0.12, 1.5], PALE);
    for (const u of [-0.85, 0.85]) {
      m.box([u, 0, 0], [0.3, 0.1, 1.2], CONCRETE);
      for (const v of [-0.46, 0.46]) {
        m.box([u, 0.08, v], [0.3, 0.6, 0.28], CONCRETE);
        m.box(
          [u + Math.sign(u) * 0.155, 0.22, v],
          [0.02, 0.38, 0.24],
          paint("#e0b52a", 0.15),
        );
      }
    }
    m.box([0, 0.78, 0], [0.03, 0.16, 1.6], STEEL_RED);
  });
}

function tablesUnderSail(m: Model) {
  tennisTable(m, -20.4, 103.2, 0.5);
  tennisTable(m, -20.4, 107.6, 0.5);
  // Chess table with four stools.
  m.at(-22.1, 0.08, 109.6, 0.4, () => {
    m.box([0, 0, 0], [0.4, 0.68, 0.4], CONCRETE);
    m.box([0, 0.68, 0], [0.95, 0.1, 0.95], PALE);
    m.fine = true;
    for (let i = 0; i < 8; i++)
      for (let k = i % 2; k < 8; k += 2)
        m.plate(
          {
            y: 0.785,
            p: [
              [-0.32 + i * 0.08, -0.32 + k * 0.08],
              [-0.24 + i * 0.08, -0.32 + k * 0.08],
              [-0.24 + i * 0.08, -0.24 + k * 0.08],
              [-0.32 + i * 0.08, -0.24 + k * 0.08],
            ],
          },
          DARK,
        );
    m.fine = false;
    for (const [u, v] of [
      [0.95, 0],
      [-0.95, 0],
      [0, 0.95],
      [0, -0.95],
    ])
      m.box([u, 0, v], [0.42, 0.45, 0.42], CONCRETE);
  });
  const c: Vec[] = [
    [-23.4, 3.6, 100],
    [-18.4, 4.5, 100.6],
    [-18, 3.5, 110],
    [-23.4, 4.5, 110.2],
  ];
  sail(m, c, CREAM);
  for (const [x, y, z] of c)
    mast(
      m,
      x + Math.sign(x + 20.8) * 0.5,
      z + Math.sign(z - 105) * 0.4,
      y + 0.3,
      0.22,
    );
}

// ---------------------------------------------------------------- North-east

const ARC: Point[] = [
  [101.6, -5.6],
  [103.6, -11],
  [102.8, -17.2],
  [99.4, -22.6],
  [93.8, -26.4],
  [87, -28.4],
  [79.6, -27.4],
  [72.6, -23],
  [67.4, -16.8],
  [67.2, -10],
  [70.8, -6.6],
  [77.4, -7.2],
  [80.6, -10.4],
  [82.8, -15.8],
  [86.4, -19.6],
  [90.6, -21],
  [95, -19.4],
  [98.2, -15.2],
  [99.8, -9.6],
  [99.6, -5.6],
];
const SAND: Point[] = [
  [117.5, -18.3],
  [123.3, -22.5],
  [130, -23.6],
  [131.4, -27.6],
  [138, -25],
  [139.4, -13.3],
  [137.6, 1.7],
  [130.8, 7.3],
  [118.3, 4.2],
  [113.4, 0.8],
  [114.6, -11.7],
];
const PICNIC: Point[] = [
  [102.4, -18.4],
  [111.4, -18.4],
  [111.2, 0.4],
  [101.6, 0.4],
];
/** Middle of the sand court; its net runs from west to east. */
const VOLLEY: Point = [126.8, -8.6];

function north(ctx: Ctx) {
  const c = RUBBER;
  block(ctx, "#cfc8bb", 66, -30, 76, 40);
  area(ctx, "#d6c4a2", SAND);
  const [vx, vz] = VOLLEY;
  ctx.strokeStyle = "#5d6a80";
  ctx.lineWidth = 0.07;
  ctx.strokeRect(vx - 4, vz - 8, 8, 16);
  ctx.save();
  ctx.beginPath();
  for (const [x, z] of ARC) ctx.lineTo(x, z);
  ctx.clip();
  block(ctx, c.rose, 66, -30, 40, 40);
  // Brown circle with a lime one inside, blue towards the hedge.
  disc(ctx, c.brown, 86.4, -24, 8);
  disc(ctx, c.brown, 74, -14, 8.4);
  ribbon(ctx, c.deep, 2, [
    [97, -15],
    [92.4, -19.4],
    [87.4, -19],
    [83, -15],
  ]);
  arc(ctx, c.white, 0.14, 86.4, -24, 3.9);
  disc(ctx, c.lime, 86.8, -24.4, 2.6);
  arc(ctx, c.white, 0.12, 86.8, -24.4, 2.6);
  disc(ctx, c.rose, 78.4, -20.6, 3);
  arc(ctx, c.white, 0.14, 78.4, -20.6, 3);
  const target = (x: number, z: number, r: number, list: string[]) =>
    list.forEach((color, i) => {
      disc(ctx, color, x, z, r * (1 - i / list.length));
    });
  target(101.4, -12.2, 1.35, [c.deep, c.rose, c.white, c.lime]);
  target(86.8, -24.4, 0.9, [c.white, c.deep]);
  target(73, -11, 1.5, [c.lime, c.white, c.deep]);
  for (const [x, z, k] of [
    [100.4, -8.2, 0],
    [101, -14.4, 1],
    [98.6, -16.6, 0],
    [97.6, -19.2, 1],
    [95.6, -19.4, 2],
    [94.6, -22.2, 1],
    [93, -20.6, 0],
    [84.4, -25, 0],
    [83, -19.2, 2],
    [76.6, -18, 1],
    [71.4, -15.6, 0],
    [75.6, -9, 2],
    [100.9, -17.4, 2],
  ])
    target(
      x,
      z,
      0.42,
      k === 0
        ? [c.white, c.lime]
        : k === 1
          ? [c.deep, c.brown]
          : [c.white, c.brown],
    );
  ctx.restore();
}

/** Timber swing with a lime beam and two seats. */
function swing(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0.08, z, turn, () => {
    for (const u of [-1.9, 1.9]) {
      for (const v of [-0.95, 0.95])
        m.bar(
          [
            [u + Math.sign(u) * 0.25, 0, v],
            [u, 2.45, v * 0.08],
          ],
          0.075,
          TIMBER,
          4,
        );
      m.box([u, 2.25, 0], [0.1, 0.4, 0.3], WHITE);
    }
    m.bar(
      [
        [-1.85, 2.38, 0],
        [1.85, 2.38, 0],
      ],
      0.06,
      paint("#a8bd3a", 0.2),
      6,
    );
    m.fine = true;
    for (const u of [-0.85, 0.85]) {
      for (const k of [-0.24, 0.24])
        m.box([u + k, 0.5, 0], [0.02, 1.85, 0.02], STEEL);
      m.box([u, 0.46, 0], [0.52, 0.05, 0.2], DARK);
    }
    m.fine = false;
  });
}

function picnic(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0.08, z, turn, () => {
    for (const [v, h, w, l] of [
      [0, 0.74, 0.8, 2.3],
      [-0.95, 0.45, 0.42, 2],
      [0.95, 0.45, 0.42, 2],
    ]) {
      m.box([0, h - 0.13, v], [l, 0.13, w], PALE);
      for (const k of [-1, 1])
        m.box([k * (l / 2 - 0.13), 0, v], [0.24, h - 0.13, w - 0.04], CONCRETE);
    }
  });
}

/** Half a ball that rises from a bed; colours by gores and seams. */
function ball(
  m: Model,
  [x, z]: Point,
  r: number,
  colour: (u: number, v: number) => Finish,
  gores: number,
  seam: Finish,
  seams: ((t: number) => Vec)[],
  sunk = 0.25,
) {
  const y = r * (1 - sunk);
  for (let i = 0; i < gores; i++)
    m.sheet(
      1,
      10,
      (u, v) => {
        const a = ((i + u) / gores) * Math.PI * 2;
        const b = -0.42 * Math.PI + v * 0.92 * Math.PI;
        return [
          x + Math.cos(a) * Math.cos(b) * r,
          y + Math.sin(b) * r,
          z + Math.sin(a) * Math.cos(b) * r,
        ];
      },
      colour(i, 0),
    );
  for (const at of seams)
    pipe(
      m,
      every(0, 27, 1).map((i): Vec => {
        const v = at(i / 28);
        return [x + v[0] * r, y + v[1] * r, z + v[2] * r];
      }),
      r * 0.035,
      seam,
      true,
      4,
    );
}
const wave = (t: number): Vec => {
  const a = t * Math.PI * 2;
  const v = [
    0.76 * Math.cos(a) + 0.24 * Math.cos(3 * a),
    0.76 * Math.sin(a) - 0.24 * Math.sin(3 * a),
    0.86 * Math.sin(2 * a),
  ];
  const l = Math.hypot(...v);
  return [v[0] / l, v[2] / l, v[1] / l];
};
const circle =
  (turn: number, flat = false) =>
  (t: number): Vec => {
    const a = t * Math.PI * 2;
    return flat
      ? [Math.cos(a), 0, Math.sin(a)]
      : [
          Math.cos(a) * Math.cos(turn),
          Math.sin(a),
          Math.cos(a) * Math.sin(turn),
        ];
  };

function balls(m: Model) {
  const green = paint("#6f9c84", 0.15);
  ball(m, [112.6, 13.4], 1.9, () => green, 16, WHITE, [wave], 0.3);
  const gores = ["#2f5f9e", "#e8e6df", "#e2bd3a"].map((c) => paint(c, 0.15));
  ball(
    m,
    [104.2, 7.4],
    1.25,
    (i) => gores[Math.floor(i / 2) % 3],
    18,
    DARK,
    [circle(0), circle(Math.PI / 2)],
    0.2,
  );
  ball(
    m,
    [-12.4, 121.4],
    1.35,
    () => paint("#c88f5e", 0.15),
    16,
    DARK,
    [wave, circle(0.4), circle(0, true)],
    0.3,
  );
}

function northPlayground(m: Model, net: Netting) {
  // Hedge between the ground and its lawn, with the kerb in front.
  const inner = ARC.slice(12);
  planting(
    m,
    band(
      inner.slice(0, 7).map(([x, z]): Point => [x + 0.2, z + 1.1]),
      1.3,
    ),
    0.75,
    HEDGE,
  );
  kerb(m, inner, 0.18, 0.14, CONCRETE);
  kerb(m, ARC.slice(0, 13), 0.18, 0.14, CONCRETE);
  swing(m, 79.8, -21.4, 0.6);
  swing(m, 75.6, -18.2, 0.8);
  for (const [x, z] of [
    [85.2, -23.4],
    [86.9, -22.4],
    [88.5, -23.6],
    [87.9, -25.8],
    [85.6, -26],
  ])
    m.box([x, 0.08, z], [0.75, 0.62, 0.75], CUBE, x);
  m.box([94.6, 0.08, -18.7], [2.2, 0.48, 0.6], WHITE, -0.8);
  m.box([71.2, 0.08, -20.8], [2.2, 0.48, 0.6], WHITE, 0.8);
  sail(
    m,
    [
      [77.6, 4.8, -26],
      [88.8, 4, -27.4],
      [88, 5, -20.8],
      [79, 4, -18.6],
    ],
    TAN,
  );
  sail(
    m,
    [
      [68.8, 4.9, -17.4],
      [77, 4, -18.4],
      [78.6, 5, -9.6],
      [70, 4, -7.4],
    ],
    TAN,
  );
  for (const [x, z, h] of [
    [77.2, -26.7, 5.4],
    [89.4, -28, 5],
    [88.6, -20.2, 5.5],
    [78.6, -18, 5.2],
    [68.2, -17.9, 5.5],
    [79.2, -9.2, 5.5],
    [69.6, -6.9, 5],
  ])
    mast(m, x, z, h);
  // Something to climb and slide on below the larger sail.
  m.at(73.6, 0.08, -13, 0.5, () => {
    for (const u of [-1, 1])
      for (const v of [-1, 1]) m.box([u, 0, v], [0.12, 2.8, 0.12], TIMBER);
    m.box([0, 1.4, 0], [2.1, 0.1, 2.1], TIMBER);
    m.sheet(
      1,
      8,
      (u, v) => [
        -0.3 + u * 0.6,
        1.5 - 1.35 * Math.min(v * 1.12, 1) ** 1.1,
        1.05 + v * 2.8,
      ],
      STEEL,
    );
    net.sheet([-1, -1], [-1, 1], 0, 1.4, 1);
  });

  // Picnic tables below a pale roof on dark posts.
  for (const x of [102.8, 106.6, 110.4])
    for (const z of [-17.2, -11.5, -5.8, -0.6])
      m.box([x, 0, z], [0.18, 3.1, 0.18], POST);
  for (const x of [102.8, 106.6, 110.4])
    m.box([x, 3.1, -8.9], [0.16, 0.26, 17.2], POST);
  for (const z of every(-17.4, 0, 1.45))
    m.box([106.6, 3.36, z], [8.6, 0.06, 1.2], PALE);
  for (const x of [104.7, 108.5])
    for (const z of [-14.4, -8.7, -3.2]) picnic(m, x, z, Math.PI / 2);

  // Beach volleyball.
  const [vx, vz] = VOLLEY;
  for (const x of [vx - 4.7, vx + 4.7])
    m.bar(
      [
        [x, 0, vz],
        [x, 2.55, vz],
      ],
      0.07,
      metal("#b9c3c9"),
      8,
    );
  net.sheet([vx - 4.6, vz], [vx + 4.6, vz], 1.5, 2.45, 1);
  for (const y of [1.48, 2.43]) m.box([vx, y, vz], [9.3, 0.07, 0.02], WHITE);
  kerb(m, [...SAND, SAND[0]], 0.16, 0.12, CONCRETE);
  // Boulders and grasses at the foot of the brick wall.
  m.fine = true;
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const [x, z] = [141.2 + Math.sin(i * 7) * 0.4 - t, -18 + t * 17];
    m.add(
      new THREE.IcosahedronGeometry(0.32 + 0.14 * Math.sin(i * 3), 1)
        .scale(1.2, 0.7, 1)
        .translate(x, 0.15, z),
      i % 3 ? PALE : GRASS,
    );
  }
  m.fine = false;
}

export function diacPlaygrounds() {
  const group = new THREE.Group();
  const m = new Model(300);
  const net = new Netting();
  const main = new Painted({
    x: -62,
    z: 56,
    w: 46,
    d: 60,
    sharp: 34,
    draw: south,
  });
  main.flat(band(TRACK, 2.9), 0.08, LAY.rubber);
  main.flat(CORNER, 0.08, LAY.rubber);
  main.flat(ORANGE, 0.1, LAY.rubber);
  main.flat(BLUE, 0.1, LAY.rubber);
  main.flat(TABLES, 0.08, LAY.rubber);
  const other = new Painted({
    x: 66,
    z: -30,
    w: 76,
    d: 40,
    sharp: 30,
    draw: north,
  });
  other.flat(ARC, 0.08, LAY.rubber);
  other.flat(SAND, 0.08, LAY.sand);
  other.flat(PICNIC, 0.07, LAY.slabs);
  mainPlayground(m, net);
  tablesUnderSail(m);
  northPlayground(m, net);
  m.fine = true;
  balls(m);
  m.fine = false;
  group.add(main.build(), other.build(), m.build(), net.build());
  return group;
}
