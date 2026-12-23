// The street side of The Myriad Dubai: the red forecourt with its planted
// terrace, stairs and ramp, and the one-way lane round the plot.
import { type Model, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { A, along, B, C, D, E, F, G, sheet } from "./myriad-blocks";
import {
  ASPHALT,
  bed,
  beside,
  center,
  checked,
  flat,
  front,
  GLOW,
  HERBS,
  high,
  LANE_SLABS,
  LINE,
  lift,
  RED,
  RENDER,
  railing,
  SLABS,
  SOIL,
  STONE,
  second,
  steps,
  turnOf,
  wall,
} from "./myriad-ground";
import { DECK } from "./myriad-walls";

/** Middle of the lane, from the street round the plot and back to it. */
const LANE: Point[] = [
  [91.6, -4],
  [92.6, 1.2],
  [93.1, 3.8],
  [92.9, 6.5],
  [92.2, 9],
  [90.9, 11.4],
  [89, 13.4],
  [-40.9, 139.6],
  [-44.9, 142.8],
  [-49.9, 144],
  [-54.9, 143.1],
  [-59.1, 140],
  [-90.4, 115.1],
  [-100.1, 108.4],
  [-136.9, 86.3],
  [-140.5, 83.8],
  [-142.9, 80.2],
  [-143.5, 75.9],
  [-142.4, 71.6],
  [-139.6, 68.3],
  [-40.5, -27.3],
  [-38.1, -29.5],
  [-35.5, -32.6],
  [-33.2, -36],
  [-32.2, -38.4],
];

const HALF = 3.2;

/** Kerb of the street once it is 11.4 m wide. */
const KERB = 17;

/** Edge between the red paving and the terraces. */
export const EDGE: Point[] = [
  front(-7.4, 8.3),
  front(78, 8.3),
  second(4, 6.2),
  second(38.5, 6),
];

export function lane(m: Model) {
  m.run(high(LANE, 0.05), flat(HALF * 2), ASPHALT);
  const [inner, outer] = [beside(LANE, HALF), beside(LANE, -HALF)];
  // Mouths over the kerb of the street.
  const mouth = (path: Vec[], w: number) => m.run(path, flat(w), ASPHALT);
  mouth(
    [
      [91.9, 0.06, -2],
      [91.3, 0.17, -4],
      [90.4, 0.17, -6.7],
      [89.8, 0.03, -8.6],
    ],
    8.4,
  );
  mouth(
    [
      [-33, 0.06, -36.2],
      [-32.4, 0.17, -37.4],
      [-31.7, 0.17, -38.9],
      [-31, 0.03, -41],
    ],
    8,
  );
  // Paving between the lane and the blocks, and the strip with the lamps.
  sheet(m, [...EDGE, ...inner.slice(2, -3).reverse()], 0.13, LANE_SLABS);
  m.run(
    high(beside(LANE.slice(6, -3), -HALF - 1.1), 0.14),
    flat(1.9),
    LANE_SLABS,
  );
  m.fine = true;
  checked(m, inner.slice(1));
  checked(m, [...outer].reverse().slice(1));
  m.fine = false;
  // White arrows and drain covers on the asphalt.
  const marks = new Faces();
  const put = (ring: Point[], c: Point, u: Point) => {
    const p = ring.map(
      ([a, b]): Vec => [
        c[0] + u[0] * b - u[1] * a,
        0.075,
        c[1] + u[1] * b + u[0] * a,
      ],
    );
    marks.quad(p[0], p[1], p[2], p[3]);
  };
  const line = steps(LANE.slice(6, 20), 14);
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const u: Point = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    put(
      [
        [-0.09, -1.8],
        [0.09, -1.8],
        [0.09, 0.4],
        [-0.09, 0.4],
      ],
      p,
      u,
    );
    put(
      [
        [-0.42, 0.4],
        [0.42, 0.4],
        [0.02, 1.7],
        [-0.02, 1.7],
      ],
      p,
      u,
    );
  }
  marks.into(m, LINE);
  // Bin store with its pale lids in the gap between A and C.
  const at = along(C, 2, 27.5, 3.2);
  const turn = Math.atan2(77.1 - 54.6, 30.6 - 4.7);
  m.box([at[0], 0.13, at[1]], [9, 1.1, 2.6], paint("#3c3f44"), turn);
  m.box([at[0], 1.2, at[1]], [8.4, 0.12, 1.5], paint("#d7d8d4"), turn);
}

/** Red forecourt between the terraces and the parked cars. */
export function forecourt(m: Model) {
  const corner: Point[] = [
    [89.5, 1.4],
    [88.7, -2],
    [87.3, -4.4],
    [84.9, -6],
  ];
  const end: Point[] = [
    [-24.5, -35.1],
    [-27.6, -35.3],
    [-30, -33.9],
    [-32.6, -31],
  ];
  sheet(m, [EDGE[0], ...corner, ...end, ...EDGE.slice(1).reverse()], 0.17, RED);
  // The outer side of both mouths is paved in red as well.
  sheet(
    m,
    [
      [96.2, 1],
      [96.4, 4.4],
      [96, 8],
      [99.5, 9.5],
      [101.4, -1.8],
      [96.6, -3.2],
    ],
    0.17,
    RED,
  );
  sheet(
    m,
    [
      [-36, -39.6],
      [-37.4, -35.6],
      [-41, -31.4],
      [-46, -34.6],
      [-43, -42.4],
    ],
    0.17,
    RED,
  );
  m.fine = true;
  checked(m, [EDGE[0], ...corner]);
  checked(m, [...end]);
  m.fine = false;
  // Grey asphalt under the near bays, then the bays on both sides.
  sheet(
    m,
    [
      front(0, KERB - 0.1),
      front(106, KERB - 0.1),
      front(106, KERB + 2.5),
      front(0, KERB + 2.5),
    ],
    0.03,
    ASPHALT,
  );
  m.fine = true;
  const f = new Faces();
  const mark = (s: number, t: number, w: number, d: number) => {
    const p = [
      front(s, t),
      front(s + w, t),
      front(s + w, t + d),
      front(s, t + d),
    ].map(([x, z]): Vec => [x, 0.055, z]);
    f.quad(p[0], p[1], p[2], p[3]);
  };
  for (let s = 8; s < 90; s += 6) {
    mark(s, KERB + 0.1, 0.12, 2.2);
    for (let k = 0; k < 4; k++) mark(s + k * 1.5, KERB + 2.3, 0.9, 0.12);
  }
  for (let s = 14; s < 104; s += 6) {
    mark(s, KERB + 9.1, 0.12, 2.2);
    for (let k = 0; k < 4; k++) mark(s + k * 1.5, KERB + 9, 0.9, 0.12);
  }
  f.into(m, LINE);
  m.fine = false;
}

/** One bed of a stepped planter between two lines out from the front. */
function tier(
  m: Model,
  at: (s: number, t: number) => Point,
  [a, b]: Point,
  [c, d]: Point,
  top: number,
  inside = HERBS,
) {
  const ring = [at(a, c), at(b, c), at(b, d), at(a, d)];
  wall(m, [...ring, ring[0]], 0.13, 0.26, top - 0.13, STONE);
  sheet(m, ring, top - 0.1, inside);
}

/** Raised walk before the lobbies with stepped planters, stairs and ramps. */
export function terrace(m: Model) {
  // The walk itself, along A and then along B.
  const deck = [
    front(9, 0),
    front(9, 3.2),
    front(76.5, 3.2),
    second(3, 2.6),
    second(40.6, 2.6),
    second(40.6, -0.5),
    second(-0.5, -4),
    front(70, -4),
  ];
  sheet(m, deck, DECK, SLABS);
  m.tower(
    [
      { y: 0.1, p: deck },
      { y: DECK, p: deck },
    ],
    STONE,
    null,
  );
  // Forecourt of the plant room and the low wall beside it.
  m.box([...center(front(7.6, 4.4), 0.13)], [1.1, 0.5, 7], RENDER, turnOf(A));
  bed(
    m,
    [
      front(-1.2, 0.8),
      front(-6.4, 3.4),
      front(-6.2, 6.6),
      front(-3, 7.6),
      front(-1.2, 6),
    ],
    0.13,
    0.45,
    SOIL,
  );

  // Before A: three beds step down to the street and towards the corner.
  const slant = (t: number) => 26 - (t - 3.2) * 1.14;
  tier(m, front, [12.4, slant(3.9)], [3.3, 4.6], 1.45);
  tier(m, front, [10.8, slant(5.2)], [4.6, 5.9], 1.02);
  tier(m, front, [9.2, slant(6.5)], [5.9, 7.2], 0.58);
  stairs(m, front, [26, 31.3], 5.5, [3.2, 8], 9);
  tier(m, front, [32, 55], [3.3, 4.4], 1.45);
  tier(m, front, [31, 46], [4.4, 5.5], 1.02);
  tier(m, front, [29.6, 38.5], [5.5, 6.8], 0.58);
  // The long ramp climbs between those beds and its own outer wall.
  const ramp = new Faces();
  const [p, q, r, s] = [
    front(39.6, 7.9),
    front(38.6, 5.7),
    front(64, 3.2),
    front(64, 5.2),
  ];
  ramp.quad(
    [p[0], 0.18, p[1]],
    [s[0], DECK, s[1]],
    [r[0], DECK, r[1]],
    [q[0], 0.18, q[1]],
  );
  ramp.into(m, SLABS);
  const side = new Faces();
  side.quad(
    [p[0], 0.1, p[1]],
    [s[0], 0.1, s[1]],
    [s[0], DECK, s[1]],
    [p[0], 0.2, p[1]],
  );
  side.into(m, RENDER);
  railing(m, [[p[0], 0.18, p[1]], [s[0], DECK, s[1]], lift(front(64.2, 3.2))]);
  tier(m, front, [50, 64], [6.7, 7.7], 0.5);
  tier(m, front, [64.6, 76], [3.3, 4.6], 1.45);
  tier(m, front, [64.6, 77.4], [4.6, 5.9], 1.02);
  tier(m, front, [64.6, 78.4], [5.9, 7.2], 0.58);
  railing(m, [front(9.1, 0.3), front(9.1, 3.1), front(26, 3.1)].map(lift));
  railing(m, [front(31.4, 3.1), front(59.5, 3.1)].map(lift));
  railing(m, [front(64.6, 3.1), front(76.4, 3.1)].map(lift));

  // Before B: two stairs and three groups of beds.
  stairs(m, second, [3.4, 7], 1.2, [2.6, 6], 9);
  const groups: Point[] = [
    [8, 17.4],
    [22, 30],
    [34, 40.4],
  ];
  for (const [a, b] of groups) {
    tier(m, second, [a, b], [2.7, 3.6], 1.45);
    tier(m, second, [a, b + 0.6], [3.6, 4.5], 1.02);
    tier(m, second, [a, b + 1.2], [4.5, 5.4], 0.58);
  }
  stairs(m, second, [18.6, 21.6], 0, [2.6, 6], 9);
  railing(m, [second(7.4, 2.5), second(18.4, 2.5)].map(lift));
  railing(
    m,
    [second(21.8, 2.5), second(40.5, 2.5), second(40.5, 0.3)].map(lift),
  );
  // Palms stand in square pots that reach over the beds.
  for (const at of [
    front(15.4, 4),
    front(23, 4),
    front(35, 4),
    front(65.8, 4),
    second(13.6, 3.4),
    second(37, 3.4),
  ]) {
    m.box([...center(at, 0.13)], [1.9, 1.6, 1.9], STONE, turnOf(A));
    m.box([...center(at, 1.72)], [1.5, 0.03, 1.5], SOIL, turnOf(A));
  }
  // White stone seats at the edge of the red paving.
  for (const at of [
    front(13.4, 7.8),
    front(30.4, 7.8),
    front(56, 8.1),
    front(69, 7.8),
    second(12, 5.9),
    second(26, 5.9),
  ])
    m.box([...center(at, 0.15)], [2, 0.45, 0.6], RENDER, turnOf(A));
}

/** Stairs whose foot lies `skew` metres to the left of their head. */
function stairs(
  m: Model,
  at: (s: number, t: number) => Point,
  [a, b]: Point,
  skew: number,
  [t0, t1]: Point,
  n: number,
) {
  const f = new Faces();
  const rise = (DECK - 0.15) / n;
  const v = (s: number, t: number, y: number): Vec => {
    const [x, z] = at(s, t);
    return [x, y, z];
  };
  for (let i = 0; i < n; i++) {
    const y = DECK - rise * (i + 1);
    const [p, q] = [t0 + ((t1 - t0) * i) / n, t0 + ((t1 - t0) * (i + 1)) / n];
    const [u, w] = [(skew * i) / n, (skew * (i + 1)) / n];
    f.quad(
      v(b - u, p, y),
      v(a - u, p, y),
      v(a - u, p, y + rise),
      v(b - u, p, y + rise),
    );
    f.quad(v(a - u, p, y), v(b - u, p, y), v(b - w, q, y), v(a - w, q, y));
  }
  f.into(m, SLABS);
  for (const s of [a, b])
    railing(m, [v(s, t0, DECK), v(s - skew, t1, 0.15)], 1);
  m.fine = true;
  for (let i = 1; i < n; i += 2)
    m.box(
      v(a + 0.25 - (skew * i) / n, t0 + ((t1 - t0) * i) / n, DECK - rise * i),
      [0.2, 0.08, 0.1],
      GLOW,
    );
  m.fine = false;
}

/** Ways up from the lane between the blocks, and the drive to the car wells. */
export function gaps(m: Model) {
  for (const [left, right, a, b] of [
    [E[5], C[2], 1.6, 4.2],
    [D[0], E[4], 1.4, 5],
    [F[1], G[4], 3, 6.4],
    [B[2], F[0], 2.4, 5.4],
    [G[6], D[4], 9.6, 12.8],
  ] as [Point, Point, number, number][])
    stairs(
      m,
      (s, t) => along([left, right], 0, s, t),
      [a, b],
      0,
      [-0.65, 2.6],
      9,
    );
  const line = [G[6], D[4]];
  const at = (s: number, t: number) => along(line, 0, s, t);
  const drive = [at(1.4, 0), at(8.2, 0), at(9.6, 9), at(1, 9)];
  sheet(m, drive, 0.16, ASPHALT);
  const [x, z] = at(4.8, -0.5);
  m.box([x, 0.1, z], [6, 1.3, 0.2], paint("#141517"), turnOf(line));
  for (const s of [1.2, 8.4]) {
    const [u, v] = at(s, 4.6);
    m.box([u, 0.13, v], [0.28, 1, 0.28], paint("#b3262a"), turnOf(line));
  }
}
