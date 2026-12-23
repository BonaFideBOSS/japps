// Entrance of BITS Pilani in Dubai: a round porch of two storeys between the
// wings, its drive of red blocks and the island with date palms.
// After a picture supplied by a player (ACADEMIC-046), one from the sports
// ground (X026), the mapped outline and an aerial picture.
import * as THREE from "three";
import { area, circle, HEDGE, KERB, LAWN, signs } from "./academic-core-kit";
import { ground as district } from "./academic-kit";
import {
  type Finish,
  facade,
  leaf,
  Model,
  metal,
  paint,
  paved,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

/** Middle of the porch, in metres of the whole map. */
export const BITS_PORCH: Point = [14695, 7268];
/** Height of the ground above that of the middle. */
const FOOT = district(-305, 8);
const ground = (x: number, z: number) => district(x - 305, z + 8) - FOOT;

const PINK = paint("#e2bfa0", 0.18);
const OCHRE = paint("#d3b086", 0.18);
const RED = paint("#9c5340", 0.12);
const TILES = paint("#8f5846", 0.1);
const FRAME = paint("#e8e6e0", 0.25);
const DARK = facade("#dfe2e2", "#1d292f", {
  pane: 2.3,
  storey: 1.9,
  band: 0.05,
  pier: 0.05,
  depth: 0.05,
});
const PANES = facade("#e8e6e0", "#3a5a68", {
  pane: 0.7,
  storey: 4.5,
  band: 0,
  pier: 0.12,
  depth: 0.05,
});
const STEP = stone("#a79c8d");
const BLOCKS = paved("#96645c", 0.4, 0.2);
const SILVER = metal("#c9cccd", 0.1);
const STOREY = 4.25;
const HIGH = 17;

/** Corners of the mapped house round the porch, from the west to the north. */
const WALLS: Point[] = [
  [-31.9, 4.6],
  [-13.6, 5.7],
  [-13.3, 0.1],
  [-7, 0.5],
  [4.4, -8.7],
  [5.8, -26.1],
];
/** Front edge of the porch, a flat curve before the cut corner. */
const FRONT: Point[] = [
  [-13.4, 2.4],
  [-11, 3.4],
  [-8.2, 3.7],
  [-5.2, 3],
  [-2, 1],
  [1.2, -1.5],
  [4.2, -4.1],
  [6.4, -6.7],
  [7.2, -9.4],
  [7.2, -12.2],
];
const LONG = FRONT.slice(1).map(([x, z], i) =>
  Math.hypot(x - FRONT[i][0], z - FRONT[i][1]),
);

/** Point `s` metres along the front and `out` before it, with its direction. */
function along(s: number, out = 0): [number, number, number] {
  let k = 0;
  let rest = s;
  while (k < LONG.length - 1 && rest > LONG[k]) rest -= LONG[k++];
  const [a, b] = [FRONT[k], FRONT[k + 1]];
  const [dx, dz] = [(b[0] - a[0]) / LONG[k], (b[1] - a[1]) / LONG[k]];
  return [
    a[0] + dx * rest - dz * out,
    a[1] + dz * rest + dx * out,
    Math.atan2(-dz, dx),
  ];
}
const wide = LONG.reduce((a, b) => a + b, 0);

/** Curved sheet that follows the front. */
const curved = (
  m: Model,
  [s0, s1]: Point,
  [y0, y1]: Point,
  out: number,
  finish: Finish,
) =>
  m.sheet(
    Math.max(Math.ceil((s1 - s0) / 1.6), 1),
    1,
    (u, v) => {
      const [x, z] = along(s0 + (s1 - s0) * u, out);
      return [x, y0 + (y1 - y0) * v, z];
    },
    finish,
  );

const offset = (out: number): Point[] =>
  Array.from({ length: 19 }, (_, i): Point => {
    const [x, z] = along((i / 18) * wide, out);
    return [x, z];
  });
/** The porch as an area: its front and, behind it, the walls of the house. */
const plan = (out: number): Point[] => [
  ...offset(out),
  [5.1, -12.2],
  [4.6, -8.7],
  [-7, 0.65],
  [-13.2, 0.3],
];

function porch(m: Model) {
  for (const [y, out] of [
    [0.15, 1.5],
    [0.3, 1.1],
    [0.45, 0.7],
  ])
    m.solid(plan(out), -0.5, y, STEP, STEP);
  // Third storey on the columns, with its eaves.
  m.tower(
    [
      { y: 7.9, p: plan(0) },
      { y: 13, p: plan(0) },
    ],
    PINK,
    TILES,
  );
  m.plate({ y: 7.9, p: plan(0) }, FRAME);
  m.tower(
    [
      { y: 12.7, p: plan(0) },
      { y: 12.9, p: plan(0.55) },
      { y: 13.25, p: plan(0.6) },
      { y: 13.7, p: plan(0) },
    ],
    TILES,
    TILES,
  );
  for (const [a, b] of [
    [0.9, 4.6],
    [7, 12],
    [12.8, 17],
    [19.4, 21.8],
  ]) {
    curved(m, [a - 0.12, b + 0.12], [9.95, 12.05], 0.05, FRAME);
    curved(m, [a, b], [10.05, 11.95], 0.09, PANES);
  }
  // Red half rounds over the narrow ends.
  for (const [mid, r] of [
    [3.5, 2.4],
    [20.6, 1.6],
  ])
    m.sheet(
      12,
      1,
      (u, v) => {
        const a = Math.PI * u;
        const [x, z] = along(mid - Math.cos(a) * r, 0.07);
        return [x, 7.9 + Math.sin(a) * 1.75 * v, z];
      },
      RED,
    );
  for (const s of [0.55, 6.1, 17.9])
    curved(m, [s, s + 0.5], [9.1, 9.6], 0.06, RED);
  // Glass wall of the hall behind, between red jambs.
  const hall: Point[] = [
    [-13, 0.4],
    [-7, 0.85],
    [4.7, -8.5],
    [5.3, -12],
  ];
  hall.slice(1).forEach((b, i) => {
    const a = hall[i];
    m.sheet(
      1,
      1,
      (u, v) => [
        a[0] + (b[0] - a[0]) * u,
        0.45 + 7.45 * v,
        a[1] + (b[1] - a[1]) * u,
      ],
      DARK,
    );
  });
  m.box([-12.75, 0.45, 1.5], [0.7, 7.45, 1.7], RED);
  m.box([6.1, 0.45, -11.7], [1.7, 7.45, 0.7], RED);
  // Columns in pairs, with capitals and plinths.
  for (const s of [6.4, 7.4, 16.6, 17.6]) {
    const [x, z, turn] = along(s, -0.55);
    m.bar(
      [
        [x, 0.9, z],
        [x, 7.3, z],
      ],
      0.33,
      PINK,
      12,
    );
    m.box([x, 0.45, z], [0.85, 0.5, 0.85], STEP, turn);
    m.box([x, 7.25, z], [0.85, 0.25, 0.85], FRAME, turn);
    m.box([x, 7.5, z], [1, 0.4, 1], PINK, turn);
  }
  m.fine = true;
  // Doors in white frames in the middle of the glass.
  const [dx, dz] = [11.7, -9.35];
  const l = Math.hypot(dx, dz);
  for (let i = 0; i < 5; i++) {
    const t = 0.36 + i * 0.075;
    const at: Vec = [-7 + dx * t + 0.12, 0.45, 0.85 + dz * t + 0.15];
    m.box(at, [0.12, 2.6, 0.12], FRAME, Math.atan2(-dz, dx));
  }
  m.box(
    [-7 + dx * 0.51 + 0.12, 3.05, 0.85 + dz * 0.51 + 0.15],
    [l * 0.31, 0.14, 0.14],
    FRAME,
    Math.atan2(-dz, dx),
  );
  m.fine = false;
}

/** Render, windows with red frames and a cornice before one wall of the house. */
function dress(
  m: Model,
  a: Point,
  b: Point,
  {
    windows,
    ochre,
    eaves,
    from = 0,
  }: { windows: number[]; ochre: Point[]; eaves: boolean; from?: number },
) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  m.at(a[0], 0, a[1], turn, () => {
    const face = (
      [x0, x1]: Point,
      [y0, y1]: Point,
      z: number,
      finish: Finish,
    ) =>
      m.sheet(
        1,
        1,
        (u, v) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z],
        finish,
      );
    face([0, long], [from - 0.6, HIGH + 0.4], 0.16, PINK);
    for (const part of ochre) face(part, [from - 0.6, HIGH + 0.4], 0.2, OCHRE);
    m.box([long / 2, HIGH + 0.4, 0], [long, 0.12, 0.36], RED);
    for (let k = 0; k < 4; k++)
      for (const x of windows) {
        const y = k * STOREY + 1.35;
        if (y < from) continue;
        face([x - 0.85, x + 0.85], [y - 0.15, y + 1.95], 0.23, RED);
        face([x - 0.7, x + 0.7], [y, y + 1.8], 0.26, PANES);
      }
    if (eaves) {
      // A roof edge of tiles on wooden teeth.
      m.box([long / 2, HIGH - 0.15, 0.55], [long, 0.3, 0.9], TILES);
      m.fine = true;
      for (let x = 0.4; x < long; x += 0.75)
        m.box([x, HIGH - 0.55, 0.45], [0.26, 0.4, 0.55], TILES);
      m.fine = false;
    } else {
      face([0.6, long - 0.6], [HIGH - 0.95, HIGH - 0.05], 0.22, RED);
      m.fine = true;
      for (let x = 0.9; x < long - 0.9; x += 0.62)
        face([x, x + 0.26], [HIGH - 0.95, HIGH - 0.4], 0.25, PINK);
      m.fine = false;
    }
  });
}

const ISLAND: Point = [15, 8];
const BED: Point[] = [
  [-31, 7.2],
  [-14.6, 7.6],
  [-10.6, 9],
  [-8.2, 12.5],
  [-9, 18],
  [-13, 21],
  [-24, 21],
  [-31, 17],
];
const DRIVE: Point[] = [
  [-8.5, 27.5],
  [2, 26.5],
  [25, 22],
  [28, 14],
  [26, 3],
  [20, -6],
  [13, -13.5],
  [8, -13.5],
  [8, -8],
  [4, -3],
  [-4, 3],
  [-13, 4.4],
  [-14.4, 7],
  [-10.6, 9],
  [-8.2, 12.5],
  [-9, 18],
];

/** Kerb stones one metre long, black and white in turn. */
function kerb(m: Model, path: Point[]) {
  path.slice(1).forEach((b, i) => {
    const a = path[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l), 1);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      m.box(
        [x, ground(x, z) - 0.1, z],
        [l / n, 0.34, 0.22],
        (i * 3 + k) % 2 ? KERB : paint("#2b2c2e"),
        Math.atan2(a[1] - b[1], b[0] - a[0]),
      );
    }
  });
}

function hedge(m: Model, path: Point[], broad: number, high: number) {
  m.run(
    path.map(([x, z]): Vec => [x, ground(x, z), z]),
    [
      [broad / 2, 0],
      [broad / 2 - 0.15, high],
      [-broad / 2 + 0.15, high],
      [-broad / 2, 0],
    ],
    HEDGE,
  );
}

function grounds(m: Model) {
  area(m, DRIVE, 0.1, BLOCKS, 9, 0.5, ground);
  area(m, BED, 0.12, LAWN, 9, 0, ground);
  const rim = circle(ISLAND, 7.6, 24);
  area(m, rim, 0.16, LAWN, 9, 0, ground);
  const inner = circle(ISLAND, 6.6, 20);
  hedge(m, [...inner, inner[0]], 1.3, 0.95);
  hedge(
    m,
    [
      [-14.8, 8.8],
      [-11.4, 10],
      [-9.4, 13],
      [-10.1, 17.4],
      [-13.4, 19.8],
      [-24, 19.8],
    ],
    1.1,
    0.8,
  );
  m.fine = true;
  kerb(m, [...rim, rim[0]]);
  kerb(m, BED.slice(1, 7));
  // Bougainvillea on the hedge of the island.
  const PETALS = leaf("#a93f63");
  for (let i = 0; i < 26; i++) {
    const a = 2.2 + (i / 26) * 3.4;
    const [x, z] = [
      ISLAND[0] + Math.cos(a) * (6.3 + (i % 3) * 0.25),
      ISLAND[1] + Math.sin(a) * (6.3 + (i % 3) * 0.25),
    ];
    m.add(
      new THREE.IcosahedronGeometry(0.2 + (i % 4) * 0.07, 0)
        .scale(1.6, 0.6, 1.3)
        .translate(x, ground(x, z) + 0.98, z),
      PETALS,
    );
  }
  m.fine = false;
  // Three poles without flags at the edge of the island.
  for (const [x, z] of [
    [7.6, 8.6],
    [8.3, 11],
    [9.8, 13.2],
  ]) {
    const y = ground(x, z);
    m.bar(
      [
        [x, y, z],
        [x, y + 8.4, z],
      ],
      0.07,
      SILVER,
      6,
      0.045,
    );
  }
}

export function bitsEntrance() {
  const m = new Model(320);
  porch(m);
  const [w0, w1, w2, a, b, c] = WALLS;
  dress(m, w0, w1, {
    windows: [2, 5.2, 8.4, 11.6, 15.4],
    ochre: [[13.2, 18.3]],
    eaves: true,
  });
  dress(m, w1, w2, { windows: [2.6], ochre: [], eaves: false });
  dress(m, w2, a, { windows: [], ochre: [], eaves: false, from: 13.6 });
  dress(m, a, b, {
    windows: [2.6, 6, 9.4, 12.4],
    ochre: [],
    eaves: true,
    from: 13.6,
  });
  dress(m, b, c, {
    windows: [6.6, 10.4, 14.2],
    ochre: [[13, 17.4]],
    eaves: false,
  });
  grounds(m);
  const group = m.build();
  const [x, z, turn] = along(9.3, 0.12);
  const [hx, hz] = [-1.1, -3.6];
  group.add(
    signs([
      {
        text: "BITS Pilani",
        wide: 6.4,
        at: [x, 9, z],
        turn,
        color: "#262b52",
      },
      {
        text: "BITS Pilani, Dubai Campus",
        wide: 5.6,
        at: [hx + 0.15, 3.7, hz + 0.2],
        turn: Math.atan2(9.35, 11.7),
        color: "#f2f1ec",
      },
      // Letters on the roof, towards the sports ground.
      {
        text: "BITS",
        wide: 7.4,
        at: [-69, HIGH + 2.4, 5.5],
        turn: 0.05,
        color: "#27324f",
      },
    ]),
  );
  return group;
}
