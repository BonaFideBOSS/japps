// King Salman Street where it climbs past KG Tower, up to the bridge with its
// footway on a round white edge; its wall and stairs are in kg-wall.ts. The road
// leans in its curve. Places are in the plan of the marina, heights above the
// street of the corner; measured on photographs of December 2026.
import { metal, paint, paved, rect } from "./coat";
import { plan } from "./kg-ground";
import { count } from "./kg-kit";
import { pier } from "./kg-pier";
import {
  barrier,
  CAST,
  level,
  rail,
  skin,
  steps,
  surface,
  way,
} from "./kg-way";
import type { Point } from "./kit";
import { coneLamp } from "./marina-street-kit";
import { near, rod, type Street } from "./street-kit";

/** Middle of the road from the south-east to the north-west, as in marina-street-data.ts. */
const at = way(
  plan([
    [-1201.2, 1003.8],
    [-1220, 987.4],
    [-1238.7, 971.2],
    [-1247, 964],
    [-1255.1, 956.5],
    [-1262.9, 948.8],
    [-1270.5, 940.8],
    [-1277.5, 932.4],
    [-1283.8, 923.3],
    [-1289.1, 913.7],
    [-1293.4, 903.6],
    [-1296.8, 893.1],
    [-1299.4, 882.4],
    [-1301.1, 871.6],
    [-1302, 860.6],
    [-1302.2, 849.6],
    [-1301.5, 838.6],
    [-1300.2, 827.7],
    [-1298.2, 816.9],
  ]),
);
/** The line begins so many metres before the one that all numbers count from. */
const START = 49.6;
/** How far its real middle runs to the right of the mapped one. */
const MIDDLE: Point[] = [
  [58, 0],
  [62, 0.2],
  [77, 1.3],
  [84, 1.9],
  [91, 2.8],
  [98, 3.4],
  [105, 4],
  [118, 5.1],
  [133, 6.2],
  [147, 6.9],
  [160, 7.3],
];
export const place = (s: number, right: number, y: number) =>
  at(s + START, right + level(MIDDLE, s), y);

export const [FROM, STAIRS] = [-46, 56];
const [DECK, TO] = [66, 160];
/** Edge of the asphalt towards the plaza. */
const EDGE: Point[] = [
  [-46, 6.7],
  [15, 6.6],
  [23, 6.5],
  [31, 6.9],
  [39, 7.6],
  [47, 8.6],
  [54, 9.6],
  [62, 10.4],
  [77, 9.8],
  [84, 9.4],
  [91, 8.9],
  [105, 8.5],
  [124, 8.1],
  [160, 8.1],
];
/** The other edge of the road, to the left. */
const FAR: Point[] = [
  [-46, 13.2],
  [0, 14],
  [45, 13.4],
  [62, 12.4],
  [98, 12.8],
  [124, 12.1],
  [160, 12.1],
];
/**
 * Middle of a second barrier, metres to the left: down the hill the carriageways
 * part, and the columns of the flyover stand between them.
 */
const SPLIT: Point[] = [
  [-46, 8],
  [-20, 7.8],
  [0, 7.2],
  [16, 5.7],
  [33, 3.5],
  [45, 1.6],
  [57, 0],
];
const split = (s: number) => -level(SPLIT, s);
/** Yellow line along it, and along the first barrier where there is no other. */
const inner = (s: number) => Math.min(split(s) - 0.9, -1.1);
/** Height of the asphalt at its edge towards the plaza. */
const RISE: Point[] = [
  [-46, 0],
  [-40, 0.24],
  [-36, 0.48],
  [-16, 1.42],
  [4, 2.42],
  [24, 3.45],
  [40, 4.28],
  [52, 4.85],
  [62, 5.25],
  [77, 5.95],
  [91, 6.7],
  [105, 7.3],
  [118, 7.75],
  [133, 8.25],
  [147, 8.7],
  [160, 9.05],
];
/** How much it leans up to the other side, metres for each metre. */
const LEAN: Point[] = [
  [-46, 0],
  [0, 0.045],
  [20, 0.065],
  [125, 0.065],
  [160, 0],
];
export const edge = (s: number) => level(EDGE, s);
/** Height of the asphalt along that edge. */
export const height = (s: number) => level(RISE, s);
const road = (s: number, right: number) =>
  level(RISE, s) + level(LEAN, s) * (edge(s) - right);
const on = (s: number, right: number, up = 0) =>
  place(s, right, road(s, right) + up);
/** Outer edge of the footway on the bridge, and its height. */
const OUT: Point[] = [
  [66, 14.6],
  [77, 14.5],
  [91, 14],
  [105, 13.5],
  [124, 12.8],
  [147, 12.8],
  [160, 11.2],
];
const walk = (s: number) => height(s) - 0.3;
/** From the footway down to the underside. */
const DEEP: Point[] = [
  [66, 2.35],
  [75, 2.45],
  [84, 2.55],
  [97, 2.72],
  [112, 2.8],
  [133, 3.05],
  [160, 3.2],
];

const CONCRETE = paint("#cbbfa8", 0.1);
const DARK = metal("#55575a", 0.05);
/** The bridge: edge tube, footway, leaning railing, barriers and underside. */
function bridge(m: Street) {
  const line = steps(DECK, TO, 3);
  const out = (s: number) => level(OUT, s);
  // A round white tube is the edge.
  const ring = count(0, 9).map((k): Point => {
    const a = (k / 9) * Math.PI * 1.7 - 0.6 * Math.PI;
    return [Math.cos(a) * 0.27, Math.sin(a) * 0.27];
  });
  skin(
    m,
    line,
    (s) =>
      ring.map(([u, v]) => place(s, out(s) - 0.12 + u, walk(s) - 0.24 + v)),
    paint("#ececea", 0.15),
  );
  // The girder: its sides fall inwards in a hollow curve to a flat underside.
  const near_ = (s: number): Point[] => {
    const [r, y, d] = [out(s), walk(s), level(DEEP, s)];
    return [
      [r - 6.5, y - d],
      [r - 5.2, y - 0.3 - (d - 0.3) * 0.58],
      [r - 3.7, y - 0.3 - (d - 0.3) * 0.25],
      [r - 1.7, y - 0.42],
      [r - 0.45, y - 0.4],
    ];
  };
  const far_ = (s: number): Point[] => {
    const r = level(FAR, s) + 4;
    const y = road(s, -r) - 0.3;
    const d = level(DEEP, s) - 0.2;
    return [
      [-r, y + 0.32],
      [-r, y - 0.4],
      [3.7 - r, y - 0.3 - (d - 0.3) * 0.25],
      [5.2 - r, y - 0.3 - (d - 0.3) * 0.58],
      [6.5 - r, y - d],
    ];
  };
  skin(
    m,
    line,
    (s) => [...far_(s), ...near_(s)].map(([r, y]) => place(s, r, y)),
    paint("#b9ab90", 0.1),
  );
  // A dark joint between the tube and the girder.
  skin(
    m,
    line,
    (s) => [
      place(s, out(s) - 0.8, walk(s) - 0.44),
      place(s, out(s) - 0.33, walk(s) - 0.44),
    ],
    paint("#4c4439", 0.05),
  );
  // Where the arch over the canal begins, a wall below the deck closes it.
  const [l, r] = [-level(FAR, TO) - 3, out(TO)];
  m.sheet(
    1,
    1,
    (u, v) =>
      v
        ? place(TO - 0.05, l + (r - l) * u, height(TO) - 0.7)
        : place(TO - 0.05, -4.5 + 5 * u, -2.3),
    paint("#bdbbb0", 0.2),
  );
  // Leaning railing: panes of eight level bars between pairs of bent posts.
  near(m, () => {
    const joints = steps(DECK + 0.6, TO, 4.3);
    const steel = metal("#b4b6b6", 0.08);
    const lean = (y: number) => 0.42 - 0.3 * (y / 1.15) ** 1.6;
    for (const y of count(1, 8))
      rod(
        m,
        line.map((s) => place(s, out(s) - lean(y * 0.13), walk(s) + y * 0.13)),
        0.014,
        steel,
        3,
      );
    for (const s of joints)
      for (const e of [-0.16, 0.16])
        rod(
          m,
          [0, 0.4, 0.8, 1.15].map((y) =>
            place(s + e, out(s) - lean(y), walk(s) + y),
          ),
          0.045,
          steel,
          4,
        );
    for (const s of joints)
      for (const e of [1.45, 2.9])
        rod(
          m,
          [0, 0.6, 1.15].map((y) =>
            place(s + e, out(s) - lean(y), walk(s) + y),
          ),
          0.022,
          steel,
          4,
        );
  });
  rod(
    m,
    line.map((s) => place(s, out(s) - 0.12, walk(s) + 1.17)),
    0.045,
    metal("#b4b6b6", 0.08),
    5,
  );
  // Barrier between footway and road, lamps on it; short columns below.
  barrier(
    m,
    place,
    steps(DECK - 2, TO, 3),
    (s) => edge(s) + 0.35,
    (s) => [walk(Math.max(s, DECK)) - 0.02, road(s, edge(s))],
    (s) => road(s, edge(s)) + 0.88,
  );
  for (const s of [86.9, 115.4, 143])
    coneLamp(m, place(s, edge(s) + 0.35, road(s, edge(s)) + 0.86));
  // One pair of columns carries it over the street below.
  const s = 117;
  for (const right of [-5.1, 1.6]) {
    const [x, , z] = place(s, right, 0);
    const [p, , q] = place(s + 1, right, 0);
    const top = walk(s) - level(DEEP, s) + 0.065 * (out(s) - 6.5 - right);
    pier(m, [x, z], Math.atan2(p - x, q - z) + Math.PI, {
      shape: [
        [-0.8, -1.4, 1.4],
        [1.6, -1.42, 1.42],
        [2.7, -1.55, 1.55],
        [3.7, -1.78, 1.78],
        [top - 0.62, -2.1, 2.1],
      ],
      deep: 2.3,
      ribs: [0.12, 0.17],
      vee: 0.42,
      collar: 0.75,
    });
  }
}

/** Median, the far side and paint on the asphalt. */
function lanes(m: Street) {
  const foot = FROM + 2;
  for (const [to, right] of [
    [TO, () => 0],
    [51, split],
  ] as [number, (s: number) => number][]) {
    barrier(
      m,
      place,
      steps(foot, to, 3),
      right,
      (s) => [road(s, right(s) + 0.4), road(s, right(s) - 0.4)],
      (s) => road(s, right(s)) + 0.92,
      0.42,
    );
    // Its lower end is closed.
    const [x, y, z] = on(foot, right(foot));
    const [p, , q] = place(foot + 1, right(foot), 0);
    m.at(x, y, z, Math.atan2(z - q, p - x), () =>
      m.tower(
        [
          { y: -0.05, p: rect(0.24, 0.86) },
          { y: 0.35, p: rect(0.22, 0.4) },
          { y: 0.925, p: rect(0.2, 0.34) },
        ],
        CAST,
        CAST,
      ),
    );
  }
  // A plinth between the two round the middle column of the portal.
  skin(
    m,
    steps(27.5, 40.5, 1),
    (s) => {
      const h = 0.02 + 0.68 * Math.min(1, (s - 27.5) / 2, (40.5 - s) / 2);
      const r = split(s) + 0.2;
      return [place(s, -0.2, road(s, -0.2) + h), place(s, r, road(s, r) + h)];
    },
    CAST,
  );
  const far = (s: number) => -level(FAR, s);
  // The far edge: a painted kerb with a dark rail, on the bridge a barrier.
  const kerb = steps(FROM, DECK, 1);
  for (let i = 1; i < kerb.length; i++) {
    const [a, b] = [kerb[i - 1], kerb[i]];
    if (road(a, far(a)) < 0.3) continue;
    m.sheet(
      1,
      2,
      (u, v) => {
        const s = a + (b - a) * u;
        return v === 0
          ? on(s, far(s), 0)
          : v < 1
            ? on(s, far(s), 0.2)
            : on(s, far(s) - 0.35, 0.2);
      },
      paint(i % 2 ? "#dcd9d1" : "#38393b", 0.06),
    );
  }
  skin(
    m,
    steps(FROM, DECK, 3),
    (s) => [
      on(s, far(s) - 0.35, 0.2),
      on(s, far(s) - 1.1, 0.2),
      place(s, far(s) - 1.1, -0.5),
    ],
    CONCRETE,
  );
  rail(
    m,
    steps(-20, DECK, 2.1).map((s) => on(s, far(s) - 0.75, 0.2)),
    DARK,
    0.95,
  );
  const bridgeLine = steps(DECK, TO, 3);
  barrier(
    m,
    place,
    bridgeLine,
    (s) => far(s) - 0.35,
    (s) => [road(s, far(s)), road(s, far(s))],
    (s) => road(s, far(s)) + 0.88,
  );
  skin(
    m,
    bridgeLine,
    (s) => [
      on(s, far(s) - 0.65, 0.02),
      on(s, far(s) - 4, 0.02),
      on(s, far(s) - 4, -0.7),
    ],
    paved("#8f7a75", 0.2, 0.1),
  );
  rail(
    m,
    steps(DECK, TO, 2.1).map((s) => on(s, far(s) - 3.8, 0.02)),
    DARK,
    1.1,
  );
  // Paint, a finger above the asphalt.
  const stroke = (
    from: number,
    to: number,
    right: (s: number) => number,
    hex: string,
    wide = 0.14,
  ) =>
    skin(
      m,
      steps(from, to, 3),
      (s) => [
        on(s, right(s) + wide / 2, 0.014),
        on(s, right(s) - wide / 2, 0.014),
      ],
      paint(hex, 0.02),
    );
  const [yellow, white] = ["#b8933f", "#cfd0cc"];
  stroke(FROM, TO, (s) => edge(s) - 0.7, yellow);
  stroke(FROM, TO, () => 1.15, yellow);
  stroke(FROM, TO, inner, yellow);
  stroke(FROM, TO, (s) => far(s) + 0.7, yellow);
  for (let s = FROM + 3; s < TO - 3; s += 8.2) {
    stroke(s, s + 2.4, (q) => (edge(q) + 0.4) * 0.45, white);
    // Further down the other carriageway has a single lane.
    if (s > 21)
      stroke(s + 3, s + 5.4, (q) => (far(q) + inner(q) + 1.1) * 0.5, white);
  }
  const bar = (s: number, r0: number, r1: number) =>
    m.sheet(
      4,
      1,
      (u, v) => on(s + 0.9 * u + (0.5 - v) * 0.16, r0 + (r1 - r0) * u, 0.018),
      paint(yellow, 0.02),
    );
  for (const s of [30, 33.6, 37.2, 40.8, 44.4]) bar(s, -5.7, -11.2);
  for (const s of count(0, 10)) bar(64 + s * 3.8, -2.6, -10.2);
  // Joints where the bridge begins.
  near(m, () => {
    for (const k of [0, 0.5, 1])
      m.sheet(
        8,
        1,
        (u, v) => {
          const r = edge(DECK) - (edge(DECK) - far(DECK)) * u;
          return on(DECK + 0.4 + k + (0.5 - v) * 0.2, r, 0.016);
        },
        paint("#1e1f20", 0),
      );
  });
  for (const [s, right, turn] of [
    [45.5, 0, 0.6],
    [111.3, 0, 2.4],
  ]) {
    const [x, y, z] = on(s, right, 0.9);
    m.at(x, y, z, turn, () => {
      m.box([0, 0, 0], [0.05, 0.35, 0.05], DARK);
      m.box([0, 0.3, 0], [0.6, 0.6, 0.04], paint("#dedbd3", 0.2));
      for (const e of [-1, 1])
        for (const k of count(0, 3))
          m.box(
            [-0.12 + k * 0.08, 0.6 + e * (0.02 + k * 0.07) - 0.05, 0.026],
            [0.1, 0.09, 0.012],
            paint("#1f2021"),
          );
    });
  }
}

/** The end of the earthworks: a plain wall below the bridge. */
function abutment(m: Street) {
  const ring = plan([
    [-1271.2, 915.5],
    [-1272.35, 913.1],
    [-1300, 929],
    [-1297, 934],
    [-1276, 924],
  ]);
  m.solid(ring, -1, 4.55, CONCRETE, CONCRETE);
}

/** Adds the road to a model and returns its surfaces. */
export function kgRoad(m: Street) {
  abutment(m);
  bridge(m);
  lanes(m);
  const line = steps(FROM, TO, 3);
  return [
    surface(line, (s) => [on(s, edge(s)), on(s, 0.2)], "asphalt"),
    surface(line, (s) => [on(s, -0.2), on(s, -level(FAR, s))], "asphalt"),
    surface(
      steps(STAIRS + 6, TO, 3),
      (s) => [
        place(s, s < DECK ? edge(s) + 3.4 : level(OUT, s) - 0.3, walk(s)),
        place(s, edge(s) + 0.6, walk(s)),
      ],
      "red",
    ),
  ];
}
