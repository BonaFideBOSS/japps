// The shaded outdoor gym in the park of Jumeirah Lakes Towers. The outline is
// mapped; roof, masts and floor follow what walkers' videos show.
import * as THREE from "three";
import { fabric, Model, metal, oval, paint } from "./coat";
import type { Point } from "./kit";

const FLOOR: Point[] = [
  [-17.6, 15.1],
  [-4.3, 17.0],
  [8.7, 5.8],
  [12.0, -8.3],
  [6.4, -19.8],
  [0.7, -21.3],
  [-1.2, -12.7],
  [-5.1, -2.9],
  [-9.9, 4.9],
];
const LOBES = [
  [-4.5, 6, 0.6],
  [4.2, -8.5, 0.6],
] as const;

const RED = paint("#96332d");
const GREEN = paint("#1f7f63");
const LINE = paint("#e9e7e1");
const ORANGE = metal("#cf4a24");
const MAST = metal("#8d949e");
const DARK = metal("#3a3d42");
/** Pale cloth that looks warm brown from below at dusk. */
const ROOF = fabric("#ddcfbb");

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
    s * (1.75 - 1.25 * k),
    tall * k,
    -lean * k,
  ];
  for (const s of [-1, 1]) m.bar([top(s, 0), top(s, 1)], 0.36, MAST, 12, 0.24);
  for (let i = 0; i < 5; i++) {
    const [k, q] = [0.05 + i * 0.18, 0.05 + (i + 1) * 0.18];
    m.bar([top(-1, k), top(1, k)], 0.16, MAST, 8);
    m.bar([top(i % 2 ? 1 : -1, k), top(i % 2 ? -1 : 1, q)], 0.16, MAST, 8);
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
      tent(m, 10.6, 4.1, 9.2);
      for (const s of [-1, 1])
        m.at(0, 0, s * 9.9, s > 0 ? 0 : Math.PI, () => {
          mast(m, 10.4, 5.8);
          m.bar(
            [
              [0, 10.4, -5.8],
              [0, 9.1, -9.7],
            ],
            0.04,
            DARK,
            4,
          );
        });
      m.fine = true;
      m.plate({ y: 0.09, p: oval(4.6, 3.2, 24, 0.5) }, GREEN);
      m.plate(
        { y: 0.09, p: oval(3.4, 2.6, 20).map(([a, b]) => [a - 3.5, b - 5]) },
        GREEN,
      );
      // Ladder and arrow marks for sprints.
      for (let i = 0; i < 9; i++)
        m.box([-2 + i * 0.6, 0.05, 5.6], [0.15, 0.05, 1.5], LINE);
      for (let i = 0; i < 5; i++)
        for (const s of [-1, 1])
          m.box(
            [-1 + i * 0.7, 0.05, 3.9 + s * 0.32],
            [0.14, 0.05, 0.75],
            LINE,
            s * 0.7,
          );
      for (const [px, pz, a] of [
        [-3.5, 3, 0.3],
        [2.6, 1.2, -0.2],
        [-2, -3.2, 1.2],
      ])
        m.at(px, 0.07, pz, a, () => frame(m));
      for (const [px, h] of [
        [1.2, 0.5],
        [2.15, 0.75],
        [3.1, 1],
      ])
        m.box([px, 0.07, -4.4], [0.85, h, 0.85], paint("#b8262a"));
      m.fine = false;
    });
  // Grey bar fence with two gates.
  m.fine = true;
  for (let i = 0; i < FLOOR.length; i++) {
    const [a, b] = [FLOOR[i], FLOOR[(i + 1) % FLOOR.length]];
    if (i === 1 || i === 6) continue;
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
