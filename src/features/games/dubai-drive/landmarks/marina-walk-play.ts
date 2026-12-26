// Places along the promenade: playgrounds below the bridges, the outdoor gym and
// the walk round Pier 7.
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
import { LEVEL, post, round } from "./marina-walk-kit";
import { HEDGE, STEEL } from "./marina-walk-plaza";
import { flags, led, ribs, steel } from "./marina-walk-skin";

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
