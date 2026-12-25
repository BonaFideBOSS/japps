// Global Lake View at the entrance of Cluster E in Jumeirah Lakes Towers: two
// white shields with horns, one deep column of balconies in each. Measures:
// the shield towards the station seen straight on in photographs of December
// 2026; height: OpenStreetMap. The long sides are partly a guess.
import { every, facade, Model, metal, paint, tile, type Vec } from "./coat";
import {
  boxy,
  DEEP,
  entrance,
  Faces,
  facing,
  finish,
  knots,
  name,
  side,
} from "./jlt-kit";
import { pane, RAIL, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

const STOREY = 3.5;
/** Half the width of a shield, by height above the deck. */
const SHIELD: Point[] = [
  [DEEP, 13.5],
  [9.5, 14.2],
  [25, 14.8],
  [45, 15.1],
  [65, 15],
  [85, 14.5],
  [105, 13.9],
  [120, 13],
  [135, 11.6],
];
/** Half the width of the opening with the balconies, and of its middle pier. */
const SLOT: Point[] = [
  [DEEP, 4.1],
  [55, 4.1],
  [90, 3.4],
  [124.6, 2.3],
];
const PIER = 0.45;
/** Lowest balcony, bottom of the notch, tips of the horns. */
const [FIRST, NOTCH, TIP] = [18.5, 124.6, 135];
const DEPTH = 2.4;
const ROOFING = paint("#a5a49e");

/** Global Lake View, 136 m: white horned shields, balconies along the sides. */
export function globalLakeView(ring: Point[]) {
  const { turn, w, d } = facing(ring, 218);
  const m = new Model(600);
  const white = tile("#e3e2de", 0.16);
  const pale = paint("#d8dbdc", 0.14);
  const slate = paint("#55585b");
  const line = paint("#6e6f70");
  const steel = metal("#cdd2d3", 0.12);
  const [a, b] = [w / 2 - 0.6, d / 2];
  const dark = facade("#565a5d", "#1c262c", {
    pane: 2.6,
    storey: STOREY,
    band: 0.1,
    pier: 0.12,
    depth: 0.4,
  });
  const mirror = facade("#7f9bb0", "#3f7197", {
    pane: 1.5,
    storey: STOREY,
    band: 0.03,
    pier: 0.03,
    depth: 0.02,
  });
  const floors = every(FIRST, NOTCH - 3, STOREY);
  const wide = (y: number) => knots(SHIELD, y);
  const slot = (y: number) => knots(SLOT, y);
  const f = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  const box = (x: number, z: number): Point[] => [
    [-x, -z],
    [x, -z],
    [x, z],
    [-x, z],
  ];
  m.solid(box(a, b - 1), DEEP, NOTCH - 2, dark, ROOFING);
  m.solid(box(a - 2.4, b - 4), NOTCH - 2, NOTCH + 3.4, pale, ROOFING);

  for (const t of [0, Math.PI])
    side(m, t, b, () => {
      // The shield: two halves with a thickness, cut to horns at the top.
      const ys = [DEEP, 9.5, 25, 45, 65, 85, 105, 120, NOTCH];
      const quad = (e: number, c: Vec[]) =>
        e > 0 ? f.quad(c[0], c[1], c[2], c[3]) : f.quad(c[1], c[0], c[3], c[2]);
      for (const e of [1, -1]) {
        for (let i = 0; i + 1 < ys.length; i++) {
          const [p, q] = [ys[i], ys[i + 1]];
          const [s0, s1, w0, w1] = [slot(p), slot(q), wide(p), wide(q)].map(
            (x) => x * e,
          );
          quad(e, [
            [s0, p, 0],
            [w0, p, 0],
            [w1, q, 0],
            [s1, q, 0],
          ]);
          quad(e, [
            [w0, p, 0],
            [w0, p, -1.1],
            [w1, q, -1.1],
            [w1, q, 0],
          ]);
          quad(e, [
            [s0, p, -DEPTH],
            [s0, p, 0],
            [s1, q, 0],
            [s1, q, -DEPTH],
          ]);
          quad(e, [
            [w0, p, -1.1],
            [e * (a - 0.5), p, -1.1],
            [e * (a - 0.5), q, -1.1],
            [w1, q, -1.1],
          ]);
        }
        const [s, v, u] = [slot(NOTCH) * e, wide(NOTCH) * e, wide(TIP) * e];
        for (const z of [0, -1.1]) {
          const c: Vec[] = [
            [s, NOTCH, z],
            [v, NOTCH, z],
            [u, TIP, z],
            [u, TIP, z],
          ];
          quad(z ? -e : e, c);
        }
        quad(e, [
          [v, NOTCH, 0],
          [v, NOTCH, -1.1],
          [u, TIP, -1.1],
          [u, TIP, 0],
        ]);
        quad(e, [
          [u, TIP, 0],
          [u, TIP, -1.1],
          [s, NOTCH, -1.1],
          [s, NOTCH, 0],
        ]);
      }
      f.into(m, white);
      // Balconies in the opening, a pier with a steel pipe up its middle.
      pane(m, -4.2, 4.2, DEEP, NOTCH - 2, -DEPTH + 0.03, dark);
      slat(f, [-PIER, PIER], [DEEP, NOTCH - 1], [-DEPTH, 0.05]);
      // An open frame closes the notch.
      for (const y of [NOTCH - 4.4, NOTCH - 0.5])
        slat(f, [-2.3, 2.3], [y, y + 0.5], [-1.2, -0.1]);
      for (const x of [-1.3, 1.3])
        slat(f, [x - 0.12, x + 0.12], [NOTCH - 4, NOTCH], [-1.1, -0.3]);
      f.into(m, white);
      m.bar(
        [
          [0, 7, 0.42],
          [0, NOTCH + 0.8, 0.42],
        ],
        0.26,
        steel,
        8,
      );
      for (const y of floors)
        for (const e of [1, -1]) {
          const x = slot(y) - 0.02;
          const [p, q] = e > 0 ? [PIER, x] : [-x, -PIER];
          slabs.slab(
            [
              [p, -DEPTH],
              [p, -0.12],
              [q, -0.12],
              [q, -DEPTH],
            ],
            y - 0.3,
            y + 0.2,
            true,
            y,
          );
          rails.band(
            [
              [p, -0.18],
              [q, -0.18],
            ],
            y + 0.2,
            y + 1.05,
          );
        }
      slabs.into(m, pale, slate);
      // Fine grooves: one on every storey, a long pair on every third.
      m.fine = true;
      every(FIRST - 1.2, NOTCH - 1, STOREY).forEach((y, i) => {
        const long = i % 3 === 0;
        const v = wide(y);
        for (const e of [1, -1]) {
          const [p, q] = long ? [slot(y), v - 2.6] : [slot(y) + 2.6, v - 0.7];
          for (const k of long ? [0, 0.42] : [0]) {
            const [x0, x1] = e > 0 ? [p, q] : [-q, -p];
            f.band(
              [
                [x0, 0.025],
                [x1, 0.025],
              ],
              y + k,
              y + k + 0.1,
            );
          }
        }
      });
      f.into(m, line);
      rails.into(m, RAIL);
      m.fine = false;
      // Small windows: slits at the top that widen downwards.
      for (const y of every(FIRST + 1, 98, STOREY))
        for (const e of [1, -1]) {
          const half = Math.min(0.16 + (98 - y) * 0.022, 0.48);
          const x = e * (9 - 1.6 * ((y - 60) / 40) ** 2);
          f.quad(
            [x - half, y, 0.03],
            [x + half, y, 0.03],
            [x + half, y + 1.25, 0.03],
            [x - half, y + 1.25, 0.03],
          );
        }
      f.into(m, paint("#262c31"));
      // Dark gable over the way in, two slits above it.
      const gable: Point[] = [
        [-8.6, DEEP],
        [8.6, DEEP],
        [8.6, 9.6],
        [1.9, 13.4],
        [-1.9, 13.4],
        [-8.6, 9.6],
      ];
      for (let i = 1; i + 1 < gable.length; i++) {
        const [p, q, r] = [gable[0], gable[i], gable[i + 1]];
        f.quad(
          [p[0], p[1], 0.04],
          [q[0], q[1], 0.04],
          [r[0], r[1], 0.04],
          [r[0], r[1], 0.04],
        );
      }
      for (const e of [1, -1])
        pane(
          m,
          ...((e > 0 ? [0.9, 2.9] : [-2.9, -0.9]) as Point),
          13,
          15.8,
          0.05,
          dark,
        );
      f.into(m, dark);
      for (const x of [-8.6, -4.3, 4.3, 8.6])
        slat(
          f,
          [x - 0.16, x + 0.16],
          [DEEP, x > 5 || x < -5 ? 9.6 : 11.9],
          [0, 0.16],
        );
      slat(f, [-8.6, 8.6], [4.4, 4.75], [0, 0.14]);
      f.into(m, slate);
    });

  // Long sides: balconies at both corners, mirror glass, more balconies.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      const top = NOTCH - 2;
      const stack = (x0: number, x1: number, out: number) => {
        for (const y of floors) {
          slabs.slab(boxy(x0, x1, out), y - 0.3, y + 0.75, true, y);
          rails.band(boxy(x0 + 0.05, x1 - 0.05, out - 0.05), y + 0.75, y + 1.1);
        }
      };
      for (const e of [1, -1]) {
        const at = (p: number, q: number): Point => (e > 0 ? [p, q] : [-q, -p]);
        const [c0, c1] = at(b - 5, b - 1.2);
        stack(c0, c1, 1.5);
        // A blade of mirror glass that ends in a point above the ground.
        const [g0, g1] = at(b - 10.6, b - 5.4);
        pane(m, g0, g1, 16, top + 4, 0.9, mirror);
        f.quad(
          [g0, 16, 0.9],
          [g0, 16, 0.9],
          [g1, 16, 0.9],
          [e > 0 ? g1 : g0, 6, 0.9],
        );
        for (const x of [g0, g1])
          f.quad([x, 16, 0], [x, 16, 0.9], [x, top + 4, 0.9], [x, top + 4, 0]);
        f.into(m, mirror);
        const [k0, k1] = at(b - 16.4, b - 11.2);
        stack(k0, k1, 1.2);
      }
      const mid = b - 17;
      pane(m, -mid, mid, 6, top + 4, 0.7, mirror);
      for (const x of [-mid, mid])
        slat(f, [x - 0.3, x + 0.3], [DEEP, top + 6], [0, 1.1]);
      f.into(m, white);
      slabs.into(m, pale, slate);
      m.fine = true;
      rails.into(m, RAIL);
      m.fine = false;
    });
  // A bent canopy of white slats before the corner by the station.
  m.at(-a - 1, 0, b - 3, 0, () => {
    for (let i = 0; i < 9; i++) {
      const y = 7.6 - Math.abs(i - 3.4) * 0.34;
      m.box([-1.1 * i, y, 1.2], [0.3, 0.3, 5.4 - i * 0.2], pale, 0.1);
    }
    for (const z of [-1.2, 3.4])
      m.bar(
        [
          [0.4, 6.7, z],
          [-3.7, 7.75, z],
          [-9.2, 5.9, z],
        ],
        0.16,
        steel,
        6,
      );
    m.bar(
      [
        [-3.7, -0.1, 1.1],
        [-3.7, 7.7, 1.1],
      ],
      0.18,
      steel,
      8,
    );
  });
  side(m, 0, b + 0.05, () => entrance(m, 7.4, 4.2, pale, 2.4));
  return finish(
    m,
    turn,
    name("GLOBAL LAKE VIEW", 8.4, "#454b4f", [[[0, 5, b + 0.75], 0]], {
      reach: 400,
    }),
  );
}
