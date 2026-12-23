// What lies and grows around the University of Birmingham Dubai: forecourt,
// planted bank with the broad stairs, the palm walk through the car park, signs
// and fences. Shown like the building with z towards the park from its doors.
import * as THREE from "three";
import type { Sign } from "./birmingham-fronts";
import {
  type Finish,
  grow,
  lamp,
  leaf,
  louvres,
  type Model,
  metal,
  paint,
  paved,
  turned,
  type Vec,
} from "./coat";
import { CAMPUS_LANE } from "./diac-park-data";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";

/** Timber bench with a back. */
export function bench(
  m: Model,
  x: number,
  z: number,
  turn: number,
  wood: Finish,
) {
  m.at(x, 0.1, z, turn, () => {
    m.box([0, 0.36, 0], [1.8, 0.07, 0.5], wood);
    m.box([0, 0.5, -0.24], [1.8, 0.45, 0.05], wood);
    for (const s of [-0.85, 0.85]) m.box([s, 0, 0], [0.07, 0.62, 0.5], wood);
  });
}

/** Clump of tall grass: narrow leaves leaning outwards. */
export function tuft(
  m: Model,
  [x, y, z]: Vec,
  high: number,
  look: Finish,
  seed: number,
) {
  const f = new Faces();
  for (let k = 0; k < 9; k++) {
    const t = seed * 1.7 + k * 0.9;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const h = high * (0.75 + ((seed * 7 + k * 3) % 5) * 0.1);
    const r = k ? 0.42 + (k % 3) * 0.08 : 0.08;
    f.quad(
      [x + c * 0.08 - s * 0.08, y, z + s * 0.08 + c * 0.08],
      [x + c * 0.08 + s * 0.08, y, z + s * 0.08 - c * 0.08],
      [x + c * r + s * 0.05, y + h, z + s * r - c * 0.05],
      [x + c * r - s * 0.05, y + h, z + s * r + c * 0.05],
    );
  }
  f.into(m, look);
}

/** Sago palm: a short trunk under a rosette of arching fronds. */
function cycad(m: Model, [x, z]: Point, size: number, seed: number) {
  m.bar(
    [
      [x, 0, z],
      [x, 0.55 * size, z],
    ],
    0.2 * size,
    paint("#54402c"),
    6,
  );
  const f = new Faces();
  const n = 30;
  for (let k = 0; k < n; k++) {
    const t = k * 2.4 + seed;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const rise = (k / n) * 0.75;
    let last: Vec[] = [];
    for (const [r, h, w] of [
      [0.06, 0.5, 0.03],
      [0.5, 0.8 + rise * 0.8, 0.075],
      [1 - rise * 0.25, 0.8 + rise * 1.1, 0.065],
      [1.4 - rise * 0.5, 0.45 + rise * 1.2, 0.015],
    ]) {
      const pair: Vec[] = [-1, 1].map((q) => [
        x + (c * r - s * w * q) * size,
        h * size,
        z + (s * r + c * w * q) * size,
      ]);
      if (last.length) f.quad(last[0], last[1], pair[1], pair[0]);
      last = pair;
    }
  }
  f.into(m, leaf("#587a38"));
}

export const GRASS = leaf("#6f8a3c");
const HEDGE = leaf("#48642f");
export const REED = leaf("#a5975c");
export const SOIL = paint("#b0946e");
const BLOCKS = paved("#b9b1a6", 0.6, 0.3);
const EDGE = paint("#a7a8a6");
const POST = metal("#34393c");
const RAILING = metal("#7d7468");
const LIGHT = lamp("#ffe2b0", 1);

/** Edge of the forecourt along the lane before the doors, west to east. */
const KERB: Point[] = [
  [-113, 21.6],
  [-99, 14.3],
  [-84, 7.5],
  [-69.5, 1.4],
  [-59.5, -2.4],
  [-50, -5],
  [-36.5, -7.5],
  [-18, -9.7],
  [0, -10.7],
  [19, -10.4],
  [37.7, -8.9],
  [56, -6.3],
  [73, -1.9],
  [90, 3.4],
  [106, 9.8],
  [119, 16],
];
/** Middle of the bank between the car park and the outer bays. */
const BANK: Point[] = [
  [-67, -73.8],
  [-46.6, -78.6],
  [-23.4, -82],
  [-7.2, -83.4],
];
const BANK_EAST: Point[] = [
  [7.2, -83.4],
  [23.6, -83],
  [47, -80.7],
  [63, -77.6],
];
/** Paved parts of the walk between the lanes that cross it. */
const WALK: Point[] = [
  [-31.3, -17.4],
  [-50.3, -37.9],
  [-68.7, -56.9],
  [-82.2, -75.3],
];
const STEP = 0.16;
const STEPS = 6;
const HIGH = STEP * STEPS;

const flat = (m: Model, p: Point[], y: number, finish: Finish) =>
  m.plate({ y, p }, finish);
const block = ([u0, u1]: Point, [v0, v1]: Point): Point[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];

/** Railing of thin upright bars along a path. */
function fence(
  m: Model,
  path: Vec[],
  high: number,
  step: number,
  finish: Finish,
) {
  const f = new Faces();
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const n = Math.max(Math.round(l / step), 1);
    const [dx, dz] = [((b[0] - a[0]) / l) * 0.018, ((b[2] - a[2]) / l) * 0.018];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const [x, y, z] = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * t);
      const w = k % 16 ? 1 : 2.2;
      f.quad(
        [x - dx * w, y, z - dz * w],
        [x + dx * w, y, z + dz * w],
        [x + dx * w, y + high, z + dz * w],
        [x - dx * w, y + high, z - dz * w],
      );
    }
    for (const h of [high - 0.06, 0.12])
      f.quad(
        [a[0], a[1] + h, a[2]],
        [b[0], b[1] + h, b[2]],
        [b[0], b[1] + h + 0.05, b[2]],
        [a[0], a[1] + h + 0.05, a[2]],
      );
  }
  f.into(m, finish);
}

function bollard(m: Model, u: number, v: number, lit = false) {
  m.bar(
    [
      [u, 0.08, v],
      [u, 1.05, v],
    ],
    0.11,
    POST,
    7,
  );
  if (lit)
    m.bar(
      [
        [u, 0.9, v],
        [u, 0.98, v],
      ],
      0.12,
      LIGHT,
      7,
    );
}

/** White block with a grey seat. */
function seat(m: Model, u: number, v: number) {
  m.box([u, 0.1, v], [0.62, 0.42, 2.5], paint("#e9e6df"));
  m.box([u, 0.52, v], [0.7, 0.12, 2.6], paint("#8e9294"));
}

function pylon(
  m: Model,
  list: Sign[],
  u: number,
  y: number,
  v: number,
  turn: number,
  words: Sign["words"],
  high = 2,
) {
  m.at(u, y, v, turn, () => {
    m.box([0, 0, 0], [0.62, high, 0.16], paint("#e4e8ea", 0.6));
    panel(
      m,
      -0.24,
      -0.08,
      high - 0.34,
      high - 0.14,
      0.09,
      paint("#b5342a", 0.5),
    );
  });
  list.push({
    words,
    wide: 0.56,
    at: [u + Math.sin(turn) * 0.1, y + high * 0.56, v + Math.cos(turn) * 0.1],
    turn,
  });
}

/** Clipped hedge along a path, with a softly rounded top. */
const hedge = (
  m: Model,
  path: Vec[],
  wide: number,
  high: number,
  finish = HEDGE,
) =>
  m.run(
    path,
    [
      [wide / 2, 0],
      [wide / 2, high * 0.85],
      [wide * 0.36, high],
      [-wide * 0.36, high],
      [-wide / 2, high * 0.85],
      [-wide / 2, 0],
    ],
    finish,
  );

/** A block of clipped shrubs with an uneven skin. */
function clipped(m: Model, [x, y, z]: Vec, [w, h, d]: Vec) {
  const g = new THREE.BoxGeometry(w, h, d, 12, 5, 6);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)];
    const n = Math.sin(a * 7.3 + b * 4.1) * Math.sin(b * 6.7 - c * 5.9 + a * 2);
    const k = 1 + n * 0.035;
    p.setXYZ(i, a * k, b * k, c * k);
  }
  g.computeVertexNormals();
  m.add(g.translate(x, y + h / 2, z), HEDGE);
}

/** Everything before the doors, in the plan of the campus. */
export function forecourt(m: Model, list: Sign[]) {
  flat(m, [...KERB, [116, 33], [54, 6], [-54, 6], [-116, 33]], 0.12, BLOCKS);
  m.run(
    KERB.map(([u, v]): Vec => [u, 0, v]),
    [
      [0.2, 0.1],
      [0.2, 0.17],
      [-0.02, 0.17],
      [-0.02, 0],
    ],
    EDGE,
  );
  m.fine = true;
  for (let k = -12; k <= 12; k++)
    if (Math.abs(k) !== 0) bollard(m, k * 1.8, -6.4);
  for (const k of [-1, 1])
    for (const v of [-9.8, -8.2]) bollard(m, k * 1.7, v, true);
  m.fine = false;
  // Beds along the lane before the wings.
  for (const s of [-1, 1]) {
    const edge = KERB.filter(([u]) => u * s > 24 && u * s < 100).map(
      ([u, v]): Vec => [u, 0.1, v + 1.7],
    );
    m.run(
      edge,
      [
        [1.1, 0],
        [0.9, 0.3],
        [-0.9, 0.3],
        [-1.1, 0],
      ],
      GRASS,
    );
    m.fine = true;
    edge.forEach(([u, , v], i) => {
      if (!i) return;
      const [a, , b] = edge[i - 1];
      for (let k = 0; k < 5; k++)
        tuft(
          m,
          [a + (u - a) * (k / 5), 0.3, b + (v - b) * (k / 5)],
          0.8,
          k % 2 ? REED : HEDGE,
          i * 5 + k,
        );
    });
    m.fine = false;
  }
  walk(m, list);
  bank(m);
  pylon(m, list, -5.5, 0.05, -100.5, 1.75, "bus");
}

/** The straight way through the car park. */
function walk(m: Model, list: Sign[]) {
  WALK.forEach(([v0, v1], i) => {
    const last = i === WALK.length - 1;
    // The outer end rises to the top of the stairs.
    const y = (v: number) =>
      0.14 + (last ? (HIGH - 0.14) * Math.min((v1 - v) / (v1 - v0), 1) : 0);
    const lay = (u0: number, u1: number, up: number, finish: Finish) =>
      m.sheet(
        1,
        1,
        (a, b) => [
          u0 + (u1 - u0) * a,
          y(v1 + (v0 - v1) * b) + up,
          v1 + (v0 - v1) * b,
        ],
        finish,
        [u1 - u0, v1 - v0],
      );
    lay(-1.35, 1.35, 0, BLOCKS);
    for (const s of [-1, 1]) {
      lay(s * 1.35, s * 1.72, 0.02, EDGE);
      lay(s * 1.72, s * 5.4, 0.01, i % 2 ? GRASS : SOIL);
      lay(s * 5.4, s * 5.6, 0.05, EDGE);
      panel2(m, s * 5.6, [v0, v1], y);
      m.fine = true;
      for (const v of [v0 + 0.7, v1 - 0.7])
        if (!last || v === v1 - 0.7) bollard(m, s * 1.55, v, true);
      if (!last) {
        const v = (v0 + v1) / 2;
        flat(
          m,
          block([s > 0 ? 1.72 : -3.3, s > 0 ? 3.3 : -1.72], [v - 1.9, v + 1.9]),
          0.17,
          BLOCKS,
        );
        seat(m, s * 2.7, v);
      }
      // Sago palms, tall grass and low flowering plants between the palms.
      for (let k = 0; k < 6; k++) {
        const v = v0 + 1 + ((v1 - v0 - 2) * k) / 5;
        const g = y(v);
        if (k % 3 === 1)
          m.at(s * 4.3, g, v, 0, () => cycad(m, [0, 0], 1.05, k + i));
        else tuft(m, [s * 4.6, g, v], 1, k % 2 ? REED : HEDGE, k + i * 7);
      }
      m.fine = false;
    }
  });
  for (const v of [-34.6, -53.6, -72])
    flat(m, block([-1.7, 1.7], [v - 3.3, v + 3.3]), 0.1, paint("#cfcac0"));
  pylon(m, list, 2.3, 0.14, -18.6, Math.PI, "main");
  pylon(m, list, 2.4, HIGH, -81.7, Math.PI, "main");
}

/** Upright outer side of a raised bed. */
function panel2(
  m: Model,
  u: number,
  [v0, v1]: Point,
  y: (v: number) => number,
) {
  const f = new Faces();
  f.quad([u, 0, v0], [u, 0, v1], [u, y(v1) + 0.05, v1], [u, y(v0) + 0.05, v0]);
  f.into(m, EDGE);
}

/** Planted bank towards the outer bays, cut by the broad stairs. */
function bank(m: Model) {
  for (const path of [BANK, BANK_EAST]) {
    const line = path.map(([u, v]): Vec => [u, 0, v]);
    const shift = (off: number, y: number) =>
      path.map(([u, v], i): Vec => {
        const [a, b] = [
          path[Math.max(i - 1, 0)],
          path[Math.min(i + 1, path.length - 1)],
        ];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [
          u - ((b[1] - a[1]) / l) * off,
          y,
          v + ((b[0] - a[0]) / l) * off,
        ];
      });
    m.run(
      line,
      [
        [2.8, 0.1],
        [1.2, HIGH - 0.02],
        [-0.9, HIGH - 0.02],
        [-2.5, 0.1],
      ],
      GRASS,
    );
    hedge(m, shift(-2.2, 0.1), 0.7, 0.5);
    hedge(m, shift(1.3, HIGH - 0.4), 0.9, 1);
    m.fine = true;
    fence(m, shift(-0.6, HIGH - 0.05), 1.05, 0.15, RAILING);
    const row = shift(-1.5, 0.55);
    for (let i = 1; i < row.length; i++)
      for (let k = 0; k < 7; k++) {
        const [a, b] = [row[i - 1], row[i]];
        tuft(
          m,
          [
            a[0] + (b[0] - a[0]) * (k / 7),
            a[1],
            a[2] + (b[2] - a[2]) * (k / 7),
          ],
          0.95,
          REED,
          k + i * 3,
        );
      }
    m.fine = false;
  }
  // Stairs up from the outer bays and the landing before the walk.
  const [top, half] = [-83.4, 7];
  for (let k = 0; k < STEPS; k++) {
    const y = HIGH - k * STEP;
    m.box(
      [0, 0, top - (k * 0.42) / 2],
      [half * 2, y, 2.4 + k * 0.42],
      paint(k % 2 ? "#a39b90" : "#aca499"),
    );
  }
  m.box([0, 0, -82.1], [half * 2, HIGH + 0.005, 0.6], paint("#aca499"));
  for (const s of [-1, 1]) {
    m.box([s * (half + 0.2), 0, -84.2], [0.4, 0.5, 4], paint("#b7afa3"));
    m.fine = true;
    clipped(m, [s * 5.1, HIGH - 0.4, -80.6], [3.8, 1.6, 1.8]);
    m.fine = false;
    m.box([s * 5, 0.1, -80.6], [4.6, HIGH - 0.4, 2.2], GRASS);
    m.fine = true;
    for (const u of [2.7, half - 0.1]) {
      const at = (v: number, y: number): Vec => [s * u, y, v];
      m.bar(
        [
          at(-86.1, 1.05),
          at(-85.7, 1.1),
          at(-83.4, HIGH + 1.05),
          at(-82.6, HIGH + 1.05),
        ],
        0.035,
        RAILING,
        6,
      );
      m.bar(
        [at(-85.7, 0.75), at(-83.4, HIGH + 0.7), at(-82.6, HIGH + 0.7)],
        0.025,
        RAILING,
        6,
      );
      for (const [v, y] of [
        [-85.7, 0],
        [-84.5, 0.45],
        [-83.3, HIGH],
        [-82.6, HIGH],
      ] as const)
        m.bar([at(v, y), at(v, y + 1.05)], 0.03, RAILING, 6);
    }
    m.fine = false;
  }
}

/** Where paths of the park meet the lane behind the campus. */
const GATES: Point[] = [
  [-35.2, -15.4],
  [-14.5, -31.4],
];

/** West and east of these the fence follows the lane closely. */
const WAYS: Point = [-35.2, -14.5];

/** Offsets a line in site metres to its left. */
const beside = (line: Point[], off: number): Vec[] =>
  line.map(([x, z], i) => {
    const [a, b] = [
      line[Math.max(i - 1, 0)],
      line[Math.min(i + 1, line.length - 1)],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x + ((b[1] - a[1]) / l) * off, 0.05, z - ((b[0] - a[0]) / l) * off];
  });

/** Paving within the plot, its fence to the park and the bus stop sign. */
export function grounds(m: Model, plot: Point[]) {
  flat(m, plot, 0.03, paved("#c2b19b", 0.9, 0.45));
  // The lane runs clockwise, so the park lies on its left.
  const lane: Point[] = [];
  for (let i = 0; i < CAMPUS_LANE.length; i += 2)
    lane.push([CAMPUS_LANE[i] / 10, CAMPUS_LANE[i + 1] / 10]);
  // Louvred technical buildings in the two corners of the car park.
  for (const ring of [
    [
      [-187.6, -60],
      [-180.9, -80.6],
      [-167.4, -73.5],
      [-172.2, -57.2],
    ],
    [
      [-43.4, -187.4],
      [-11, -189.6],
      [-9.6, -177],
      [-42.4, -173.8],
    ],
  ] as Point[][]) {
    m.solid(ring, 0, 4, louvres("#918d86", 4, 0.22), paint("#3d5149"));
    m.solid(grow(ring, 0.15), 4, 4.25, EDGE, paint("#3d5149"));
  }
  const inside = ([x, , z]: Vec) => x < 60 && x > -93 && z > -74 && z < 44;
  // Straight past the wings, further out around the letters before the hall.
  const middle = ([x]: Vec) => x > WAYS[0] && x < WAYS[1];
  m.fine = true;
  for (const [off, part] of [
    [-3, (q: Vec) => !middle(q)],
    [-5.6, middle],
  ] as const) {
    const line = beside(lane, off).filter(inside);
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2);
      const at = (t: number): Vec => [
        a[0] + (b[0] - a[0]) * t,
        a[1],
        a[2] + (b[2] - a[2]) * t,
      ];
      for (let k = 0; k < n; k++) {
        const mid = at((k + 0.5) / n);
        // Open at both ways into the park.
        if (!part(mid)) continue;
        if (GATES.every(([u, v]) => Math.hypot(mid[0] - u, mid[2] - v) > 3.4))
          fence(m, [at(k / n), at((k + 1) / n)], 1.9, 0.16, RAILING);
      }
    }
  }
  m.fine = false;
}

/** Round white pots before the hall and the letters across the lane. */
export function pots(m: Model, list: Sign[]) {
  for (const u of [-15.5, -11.5, 11.5, 15.5])
    turned(
      m,
      [u, 0.03, 57.6],
      [
        [0.45, 0],
        [0.8, 0.45],
        [0.85, 0.85],
        [0.72, 0.85],
        [0.7, 0.7],
        [0, 0.7],
      ],
      paint("#ece9e2", 0.3),
      14,
    );
  flat(
    m,
    [
      [-6.4, 65.7],
      [10.6, 65.7],
      [10.2, 67.7],
      [-6, 67.7],
    ],
    0.12,
    GRASS,
  );
  list.push({ words: "plaza", wide: 9.6, at: [2, 1.55, 66.5], turn: 0 });
  m.fine = true;
  for (let k = -9; k <= 9; k++) bollard(m, k * 1.8, 54.6);
  for (const u of [-4.6, 8.8])
    m.at(u, 0.1, 66.6, 0, () => cycad(m, [0, 0], 0.9, u));
  m.fine = false;
}
