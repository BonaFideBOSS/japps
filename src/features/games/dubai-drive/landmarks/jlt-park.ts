// The shaded gym and playground in the park of Jumeirah Lakes Towers. The
// outline is mapped; roof, masts and floor follow what walkers' videos show.
import * as THREE from "three";
import { fabric, Model, metal, oval, paint, tile } from "./coat";
import type { Point } from "./kit";

const FLOOR: Point[] = [
  [5, -32],
  [-8, -24],
  [-10, -11],
  [-6, -4],
  [-10, 4],
  [-15, 2],
  [-22, 9],
  [-26, 24],
  [-12, 32],
  [4, 26],
  [12, 13],
  [12, 0],
  [22, -11],
  [21, -26],
];
const LOBES = [
  [6.5, -18, 0.4],
  [-7, 17, 1.3],
] as const;

const RED = tile("#a8433f");
const GREEN = tile("#2b8f73");
const LINE = paint("#e9e7e1");
const ORANGE = metal("#cf4a24");
const MAST = metal("#8d949e");
const DARK = metal("#3a3d42");
const ROOF = fabric("#a88470");

/** Tent held up in the middle: scalloped rim, steep towards the top. */
function tent(m: Model, r: number, low: number, high: number) {
  const seams = 10;
  m.sheet(
    seams * 6,
    7,
    (u, v) => {
      const a = -u * Math.PI * 2;
      const hang = Math.abs(Math.cos((a * seams) / 2));
      const d = r * (0.86 + 0.14 * hang) * (1 - v) + 0.35;
      const y = low + 0.7 * hang * (1 - v) + (high - low) * v ** 1.7;
      return [Math.cos(a) * d, y, Math.sin(a) * d];
    },
    ROOF,
    [2 * Math.PI * r, r],
  );
}

/** Lattice mast of two leaning tubes with braces, foot at the origin. */
function mast(m: Model, tall: number, lean: number) {
  const top = (s: number, k: number): [number, number, number] => [
    s * (1.3 - 0.9 * k),
    tall * k,
    -lean * k,
  ];
  for (const s of [-1, 1]) m.bar([top(s, 0), top(s, 1)], 0.28, MAST, 10, 0.2);
  for (let i = 0; i < 5; i++) {
    const [k, q] = [0.05 + i * 0.18, 0.05 + (i + 1) * 0.18];
    m.bar([top(-1, k), top(1, k)], 0.13, MAST, 6);
    m.bar([top(i % 2 ? 1 : -1, k), top(i % 2 ? -1 : 1, q)], 0.13, MAST, 6);
  }
}

/** An outdoor training frame: two bent tubes, a dark bar and ropes. */
function frame(m: Model) {
  for (const x of [-1.6, 1.6])
    m.bar(
      [
        [x, 0, 0],
        [x, 2.5, 0.2],
        [x * 0.94, 2.95, 0.7],
        [x * 0.9, 3.05, 1.6],
        [x * 0.9, 2.95, 2.5],
      ],
      0.09,
      ORANGE,
      7,
    );
  m.bar(
    [
      [-1.45, 3, 1.6],
      [1.45, 3, 1.6],
    ],
    0.06,
    DARK,
  );
  for (const x of [-1.44, 1.44]) {
    m.bar(
      [
        [x, 0, 2.5],
        [x, 2.95, 2.5],
      ],
      0.06,
      DARK,
    );
  }
  m.box([1.6, 0.7, 0.06], [0.75, 1.7, 0.05], LINE);
  for (const x of [-0.8, 0, 0.8]) {
    m.bar(
      [
        [x, 3, 1.6],
        [x, 0.8, 1.6],
      ],
      0.02,
      DARK,
      4,
    );
    m.box([x, 0.55, 1.6], [0.2, 0.25, 0.2], DARK);
  }
}

export function jltPark() {
  const m = new Model(700);
  m.solid(FLOOR, -0.8, 0.07, paint("#b9b4aa"), RED);
  for (const [x, z, turn] of LOBES)
    m.at(x, 0, z, turn, () => {
      tent(m, 16.5, 4.3, 11.5);
      for (const s of [-1, 1])
        m.at(0, 0, s * 15.4, s > 0 ? 0 : Math.PI, () => {
          mast(m, 13, 9);
          m.bar(
            [
              [0, 13, -9],
              [0, 11.4, -15.2],
            ],
            0.04,
            DARK,
            4,
          );
        });
      m.fine = true;
      m.plate({ y: 0.09, p: oval(6.5, 4.2, 24, 0.5) }, GREEN);
      m.plate(
        { y: 0.09, p: oval(3.4, 2.6, 20).map(([a, b]) => [a - 8, b - 6]) },
        GREEN,
      );
      // Ladder and arrow marks for sprints.
      for (let i = 0; i < 9; i++)
        m.box([5 + i * 0.75, 0.05, 7.2], [0.15, 0.05, 1.5], LINE);
      for (let i = 0; i < 5; i++)
        for (const s of [-1, 1])
          m.box(
            [4 + i * 0.7, 0.05, 4.6 + s * 0.32],
            [0.14, 0.05, 0.75],
            LINE,
            s * 0.7,
          );
      for (const [px, pz, a] of [
        [-5, 5.5, 0.3],
        [0.5, 8, -0.2],
        [-8, -1, 1.2],
      ])
        m.at(px, 0.07, pz, a, () => frame(m));
      for (const [px, h] of [
        [3, 0.5],
        [3.95, 0.75],
        [4.9, 1],
      ])
        m.box([px, 0.07, -6.5], [0.85, h, 0.85], paint("#b8262a"));
      m.fine = false;
    });
  // Grey bar fence with two gates.
  m.fine = true;
  for (let i = 0; i < FLOOR.length; i++) {
    const [a, b] = [FLOOR[i], FLOOR[(i + 1) % FLOOR.length]];
    if (i === 3 || i === 11) continue;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const y of [0.16, 1.1])
      m.bar(
        [
          [a[0], y, a[1]],
          [b[0], y, b[1]],
        ],
        0.03,
        MAST,
        4,
      );
    const count = Math.round(l / 0.28);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count;
      m.box(
        [a[0] + (b[0] - a[0]) * t, 0.1, a[1] + (b[1] - a[1]) * t],
        [0.05, 1, 0.012],
        MAST,
        turn,
      );
    }
  }
  m.fine = false;
  const group = m.build();
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  return group;
}
