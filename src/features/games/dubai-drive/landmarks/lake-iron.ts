// Black iron on the quays of Souk Al Bahar: a railing whose bars join in pointed
// arches between posts shaped like fins, and lamps on pierced pedestals with one
// large lantern towards the house and a loudspeaker towards the water.

import { mesh } from "./blue-skin";
import {
  lamp,
  type Model,
  metal,
  paint,
  turned,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { flat, type Plane, plane, quads, shine, slab } from "./lake-kit";

/** Quays: from, to, and the way inland. */
export const QUAYS: [Point, Point, Point][] = [
  [
    [151.4, 243.4],
    [229.4, 198.7],
    [0.5, 0.866],
  ],
  [
    [143.6, 249.4],
    [173.4, 316],
    [0.913, -0.408],
  ],
  [
    [231.4, 199.6],
    [264.8, 218.4],
    [-0.491, 0.871],
  ],
];
/** Height of the quay, see lake-souk.ts. */
const QUAY = 2.2;

const IRON = metal("#1b2023", 0.1);
const BARS = mesh("#1b2023", "#1b2023", 0.085, 0);
/** Gold-brown stars cut into the sides of the pedestals, lit from inside. */
const STARS = weave("#6d5433", "#15110c", 0.12, 0.7);
const GLASS = lamp("#efe6cf", 0.9);
const CLOTH = paint("#1d1f22", 0.12);

/** Railing along a quay, 1.15 m high, 30 cm from its edge. */
function fence(m: Model, f: Plane) {
  const d = 0.3;
  const count = Math.round(f.l / 2.5);
  const long = f.l / count;
  m.bar([f.at(0, QUAY + 1.12, d), f.at(f.l, QUAY + 1.12, d)], 0.04, IRON, 5);
  m.bar([f.at(0, QUAY + 0.14, d), f.at(f.l, QUAY + 0.14, d)], 0.025, IRON, 4);
  const face = (y0: number, y1: number, look: typeof BARS, at: Point[]) =>
    quads(
      m,
      [
        f.at(0, QUAY + y0, d),
        f.at(f.l, QUAY + y0, d),
        f.at(f.l, QUAY + y1, d),
        f.at(0, QUAY + y1, d),
      ],
      at,
      look,
    );
  // Bars every 14 cm that lean together in pairs under the top rail.
  const n = Math.round(f.l / 0.14);
  face(0.14, 0.87, BARS, [
    [0, 0],
    [n, 0],
    [n, 0],
    [0, 0],
  ]);
  face(0.87, 1.11, BARS, [
    [0, 0],
    [n, 0],
    [n, 0.5],
    [0, 0.5],
  ]);
  for (let i = 0; i <= count; i++) {
    const u = i * long;
    // Two plates with a slanting, rounded head.
    for (const e of [-0.05, 0.05]) {
      const side: Vec[] = [
        [0, -0.09],
        [0, 0.13],
        [1.18, 0.13],
        [1.33, 0.05],
        [1.36, -0.03],
        [1.3, -0.09],
      ].map(([y, z]) => f.at(u + e, QUAY + y, d + z));
      flat(m, side, IRON);
    }
    m.fine = true;
    slab(
      m,
      f,
      [u - 0.12, u + 0.12, QUAY, QUAY + 0.03, d - 0.14, d + 0.18],
      IRON,
    );
    m.fine = false;
  }
}

/** Lantern of eight panes under a pointed cap, 95 cm high. */
function lantern(m: Model, [x, y, z]: Vec) {
  turned(
    m,
    [x, y, z],
    [
      [0.03, 0],
      [0.1, 0.1],
      [0.17, 0.14],
    ],
    IRON,
    8,
  );
  turned(
    m,
    [x, y + 0.14, z],
    [
      [0.16, 0],
      [0.225, 0.44],
    ],
    GLASS,
    8,
  );
  turned(
    m,
    [x, y + 0.58, z],
    [
      [0.25, 0],
      [0.25, 0.05],
      [0.13, 0.22],
      [0.05, 0.3],
      [0.02, 0.4],
    ],
    IRON,
    8,
  );
  m.fine = true;
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const p = (r: number, h: number): Vec => [
      x + Math.cos(a) * r,
      y + h,
      z + Math.sin(a) * r,
    ];
    m.bar([p(0.165, 0.14), p(0.23, 0.58)], 0.012, IRON, 3);
  }
  m.fine = false;
}

/** One lamp: pedestal, shaft with rings, scroll arm, lantern and black box. */
function post(m: Model, x: number, z: number, inland: Point, banner: boolean) {
  const y = QUAY;
  const turn = Math.atan2(inland[0], inland[1]);
  m.at(x, y, z, turn, () => {
    // Here z runs inland and x along the quay.
    m.box([0, 0, 0], [0.78, 0.12, 0.78], IRON);
    m.box([0, 0.12, 0], [0.62, 0.92, 0.62], IRON);
    m.box([0, 1.04, 0], [0.76, 0.09, 0.76], IRON);
    m.box([0, 1.13, 0], [0.56, 0.08, 0.56], IRON);
    for (const s of [0, 1, 2, 3]) {
      const a = (s * Math.PI) / 2;
      const [c, e] = [Math.cos(a), Math.sin(a)];
      const p = (u: number, h: number): Vec => [
        u * c + 0.316 * e,
        h,
        0.316 * c - u * e,
      ];
      flat(
        m,
        [p(-0.25, 0.2), p(0.25, 0.2), p(0.25, 0.97), p(-0.25, 0.97)],
        STARS,
      );
    }
    turned(
      m,
      [0, 1.2, 0],
      [
        [0.2, 0],
        [0.2, 0.12],
        [0.12, 0.2],
        [0.17, 0.45],
        [0.15, 0.8],
        [0.085, 1.15],
        [0.12, 1.2],
        [0.12, 1.26],
        [0.07, 1.32],
        [0.055, 3.6],
        [0.1, 3.68],
        [0.045, 3.8],
        [0.03, 4.3],
        [0.01, 4.55],
      ],
      IRON,
      8,
    );
    // The arm rises from the shaft, curls over and carries the lantern.
    m.bar(
      [
        [0, 4.3, 0.04],
        [0, 4.62, 0.22],
        [0, 5.02, 0.42],
        [0, 5.24, 0.66],
        [0, 5.18, 0.88],
        [0, 4.98, 0.94],
      ],
      0.028,
      IRON,
      4,
    );
    m.fine = true;
    m.bar(
      [
        [0, 4.36, 0.06],
        [0, 4.42, 0.4],
        [0, 4.66, 0.56],
        [0, 4.8, 0.44],
        [0, 4.7, 0.34],
      ],
      0.018,
      IRON,
      3,
    );
    m.fine = false;
    lantern(m, [0, 4.02, 0.94]);
    m.bar(
      [
        [0, 4.75, 0],
        [0, 4.95, -0.35],
        [0, 4.95, -0.6],
      ],
      0.022,
      IRON,
      4,
    );
    m.box([0, 4.72, -0.72], [0.3, 0.46, 0.3], IRON, 0, -0.5);
    if (banner) {
      m.box([0.52, 3.05, 0], [0.7, 1.95, 0.035], CLOTH);
      for (const h of [3, 5]) m.box([0.45, h, 0], [0.9, 0.035, 0.05], IRON);
    }
    // Light of the lantern on its own cap, and of the pedestal on the ground.
    shine(
      m,
      [
        [-0.9, 0.02, 1.5],
        [0.9, 0.02, 1.5],
        [0.9, 0.02, 0.45],
        [-0.9, 0.02, 0.45],
      ],
      "#ffcf8a",
      0.1,
      [0, 1, 0],
    );
  });
}

/** Lamps and railing of one quay, and the bulbs strung from lamp to lamp. */
export function ironQuay(m: Model, [a, b, inland]: (typeof QUAYS)[0]) {
  // The water lies on the right of the way from `a` to `b` or on its left.
  const f = plane(a, b);
  const g = f.out[0] * inland[0] + f.out[1] * inland[1] > 0 ? f : plane(b, a);
  fence(m, g);
  const n = Math.round(f.l / 9);
  // One post serves both quays where they meet.
  const first = inland[0] < 0 ? 1 : 0;
  const tops: Vec[] = [];
  for (let i = first; i <= n; i++) {
    const [x, , z] = f.at((f.l * i) / n, 0);
    const p: Point = [x + inland[0] * 1.25, z + inland[1] * 1.25];
    post(m, ...p, inland, i % 2 === 1);
    tops.push([p[0], QUAY + 5.6, p[1]]);
  }
  garland(m, tops, 1);
}

const WIRE = paint("#1c1d1f");
const GLOBE = paint("#dfe2dc", 0.3);

/** Bulbs on a slack wire from point to point: globes by day, points at night. */
export function garland(m: Model, tops: Vec[], gap: number, sag = 0.055) {
  const lights: Vec[] = [];
  for (let i = 1; i < tops.length; i++) {
    const [a, b] = [tops[i - 1], tops[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const at = (t: number, drop = 0): Vec => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - 4 * t * (1 - t) * l * sag - drop,
      a[2] + (b[2] - a[2]) * t,
    ];
    m.bar(
      Array.from({ length: 6 }, (_, k) => at(k / 5)),
      0.012,
      WIRE,
      3,
    );
    const n = Math.max(Math.round(l / gap), 2);
    for (let k = 1; k < n; k++) {
      const [x, y, z] = at(k / n, 0.17);
      m.fine = true;
      m.bar(
        [
          [x, y - 0.055, z],
          [x, y, z],
          [x, y + 0.055, z],
        ],
        0.03,
        GLOBE,
        5,
        0.055,
      );
      m.fine = false;
      const e = 0.075;
      lights.push(
        [x - e, y - e, z],
        [x + e, y - e, z],
        [x + e, y + e, z],
        [x - e, y + e, z],
        [x, y - e, z - e],
        [x, y - e, z + e],
        [x, y + e, z + e],
        [x, y + e, z - e],
      );
    }
  }
  shine(m, lights, "#ffd9a0", 1);
}
