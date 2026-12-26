// Along the lane below the flyover at KG Tower: the barrier of concrete before the
// pier, the street lamp with its short arm, round lamps further on and the low wall
// of black granite beside the hotel. After photographs from the street, December
// 2026; plan as in kg-ground.ts.
import { lamp, metal, paint, type Vec } from "./coat";
import { plan, rise } from "./kg-ground";
import { count } from "./kg-kit";
import { skin } from "./kg-way";
import type { Point } from "./kit";
import { near, pool, rod, type Street } from "./street-kit";

const CAST = paint("#b5a88f", 0.06);
const SEAM = paint("#6e6452", 0.02);
const POLE = metal("#cfc8b8", 0.08);
const GRANITE = paint("#1f1e1f", 0.05);

/** Across the lane, away from its near kerb, and along it to the south-east. */
const [ACROSS, ALONG]: [Point, Point] = [
  [-0.694, 0.72],
  [0.72, 0.694],
];
const ZERO = plan([[-1243, 939.6]])[0];
/** Metres along the lane and across it, from the corner of the house on. */
const on = (t: number, w: number): Point => [
  ZERO[0] + ALONG[0] * t + ACROSS[0] * w,
  ZERO[1] + ALONG[1] * t + ACROSS[1] * w,
];
/** Turn of a part whose x runs along the lane. */
const TURN = Math.atan2(-ALONG[1], ALONG[0]);

/** Cast barrier with a flared foot; it runs out into the pavement at its end. */
function barrier(m: Street) {
  const line = [
    [-7.1, 7.65, 0.98],
    [-9, 7.65, 0.98],
    [-11.2, 7.7, 0.98],
    [-13.2, 7.8, 0.96],
    [-15, 7.95, 0.88],
    [-16.7, 8.25, 0.5],
    [-18.2, 8.35, 0.08],
  ].map(([t, w, h]) => ({ p: on(t, w), h }));
  const shape: Point[] = [
    [-0.3, -0.1],
    [-0.3, 0.09],
    [-0.11, 0.5],
    [-0.08, 1],
    [0.08, 1],
    [0.11, 0.5],
    [0.3, 0.09],
    [0.3, -0.1],
  ];
  skin(
    m,
    count(0, line.length - 1),
    (i) => {
      const { p, h } = line[i];
      return shape.map(
        ([out, up]): Vec => [
          p[0] + ACROSS[0] * out,
          0.14 + (up < 0 ? up : up * h),
          p[1] + ACROSS[1] * out,
        ],
      );
    },
    CAST,
  );
  const [x, z] = line[0].p;
  m.at(x, 0.14, z, TURN, () => {
    m.box([0.02, 0, 0], [0.05, 0.92, 0.17], CAST);
    m.box([0.02, 0, 0], [0.05, 0.3, 0.5], CAST);
  });
  near(m, () => {
    const [u, w] = on(-9.9, 7.67);
    m.at(u, 0.14, w, TURN, () => {
      m.box([0, 0.5, -0.1], [0.018, 0.44, 0.02], SEAM);
    });
  });
}

/** Street lamp: a plain pole with a flat head on a short bracket. */
function streetLamp(m: Street, t: number, w: number) {
  const [x, z] = on(t, w);
  const y = rise(x, z) + 0.14;
  m.at(x, y, z, TURN, () => {
    rod(m, [0, 0, 0, 0, 6.2, 0], 0.075, POLE, 8);
    m.box([0, 0, 0], [0.36, 0.03, 0.36], metal("#6f6a62", 0.04));
    m.box([0, 6.1, 0.06], [0.11, 0.3, 0.16], metal("#4c4a47", 0.04));
    m.box([0, 6.27, 0.5], [0.26, 0.13, 0.78], POLE);
    m.box([0, 6.245, 0.55], [0.2, 0.03, 0.56], lamp("#ffe9c4", 1));
    m.fine = true;
    for (const [u, v] of [
      [0.14, 0.14],
      [-0.14, 0.14],
      [0.14, -0.14],
      [-0.14, -0.14],
    ])
      m.box([u, 0.03, v], [0.035, 0.07, 0.035], SEAM);
    m.fine = false;
    pool(m, [0, 0.02, 1.4], 8, "#ffe2b4", 1);
  });
}

/** Low wall of black slabs that turns in towards the hotel. */
function granite(m: Street) {
  const line: Vec[] = [
    [39.5, 0.55, -3.35],
    [31.3, 1.02, -3.35],
    [38.6, 1.2, -6.8],
  ];
  for (let i = 1; i < line.length; i++) {
    const [[t0, h0, w0], [t1, h1, w1]] = [line[i - 1], line[i]];
    const [a, b] = [on(t0, w0), on(t1, w1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    skin(
      m,
      [0, 1],
      (k) => {
        const [x, z, h] = k ? [...b, h1] : [...a, h0];
        const y = rise(x, z) + 0.14;
        return [
          [x + v * 0.15, y - 0.2, z - u * 0.15],
          [x + v * 0.15, y + h, z - u * 0.15],
          [x - v * 0.15, y + h, z + u * 0.15],
          [x - v * 0.15, y - 0.2, z + u * 0.15],
        ] as Vec[];
      },
      i === 1 ? CAST : GRANITE,
    );
  }
}

export function kgLane(m: Street) {
  barrier(m);
  streetLamp(m, 16.8, -0.95);
  granite(m);
}
