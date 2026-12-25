// King Salman Street where it climbs past KG Tower: a wall of precast panels with
// a wave on its parapet, stairs beside it, and the bridge with its footway on a
// round white edge. The road leans in its curve. Places are in the plan of the
// marina, heights above the street of the corner; measured on photographs of 25
// December 2026.
import * as THREE from "three";
import { metal, paint, paved, turned, type Vec } from "./coat";
import { plan } from "./kg-ground";
import { count, Skin, WHITE } from "./kg-kit";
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
const place = (s: number, right: number, y: number) => at(s + START, right, y);

const [FROM, STAIRS, DECK, TO] = [-46, 56, 66, 160];
/** Edge of the asphalt towards the plaza. */
const EDGE: Point[] = [
  [-46, 6.7],
  [15, 6.6],
  [23, 6.5],
  [31, 6.9],
  [39, 7.6],
  [47, 8.6],
  [54, 9.6],
  [62, 10.5],
  [80, 10],
  [95, 9.5],
  [125, 9.6],
  [145, 9],
  [160, 8.6],
];
/** The other edge of the road, to the left. */
const FAR: Point[] = [
  [-46, 12],
  [0, 14],
  [45, 13.4],
  [62, 12.4],
  [80, 13],
  [100, 14.6],
  [125, 14.6],
  [145, 11],
  [160, 8],
];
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
  [62, 5.18],
  [80, 5.42],
  [130, 5.45],
  [160, 5.46],
];
/** How much it leans up to the other side, metres for each metre. */
const LEAN: Point[] = [
  [-46, 0],
  [0, 0.045],
  [20, 0.065],
  [125, 0.065],
  [160, 0],
];
const edge = (s: number) => level(EDGE, s);
const road = (s: number, right: number) =>
  level(RISE, s) + level(LEAN, s) * (edge(s) - right);
const on = (s: number, right: number, up = 0) =>
  place(s, right, road(s, right) + up);
/** Outer edge of the footway on the bridge, and its height. */
const OUT: Point[] = [
  [66, 15.2],
  [128, 15.2],
  [160, 11.7],
];
const walk = (s: number) =>
  level(
    [
      [66, 5.15],
      [130, 5.15],
      [160, 5.45],
    ],
    s,
  );

const CONCRETE = paint("#b9b5ac", 0.1);
const DARK = metal("#55575a", 0.05);
/** Panels of 2 by 1.6 m, every other column half a panel higher. */
const PANELS = paved("#aeaaa1", 1.62, 2.03, 0.08);

/** A wall of precast panels between two heights along a line of places. */
function panels(m: Street, foot: Vec[], top: Vec[]) {
  const s = new Skin();
  let far = 0;
  for (let i = 1; i < foot.length; i++) {
    const [a, b, c, d] = [foot[i - 1], foot[i], top[i], top[i - 1]];
    const next = far + Math.hypot(b[0] - a[0], b[2] - a[2]);
    s.quad([a, b, c, d], [a[1], far, b[1], next, c[1], next, d[1], far]);
    far = next;
  }
  s.into(m, PANELS);
}

/** Retaining wall, parapet with its waves, and the rail on it. */
function wall(m: Street) {
  // Up from the south-east, left to right as seen from the plaza.
  const line = steps(FROM, STAIRS + 8, 3.1);
  const face = (s: number) => edge(s) + 0.42;
  const top = (s: number) => level(RISE, s) + 0.12;
  const low = (s: number) => Math.max(top(s) - 1.05, 0.1);
  panels(
    m,
    line.map((s) => place(s, face(s), -0.5)),
    line.map((s) => place(s, face(s), low(s))),
  );
  skin(
    m,
    line,
    (s) => [
      place(s, face(s) + 0.03, low(s)),
      place(s, face(s) + 0.03, top(s)),
      place(s, face(s) - 0.42, top(s)),
      place(s, face(s) - 0.42, top(s) - 0.4),
    ],
    CONCRETE,
  );
  // Waves: each rises softly, holds a disc in its crest and breaks off.
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    if (low((a + b) / 2) < 0.12) continue;
    const wave = (t: number) =>
      t < 0.72
        ? 0.16 + 0.5 * (t / 0.72) ** 2.2
        : t < 0.95
          ? 0.66 + 0.12 * Math.sin(((t - 0.72) / 0.23) * Math.PI)
          : 0.16;
    m.sheet(
      14,
      1,
      (u, v) => {
        const s = a + (b - a) * u;
        return place(s, face(s) + 0.09, low(s) + 0.02 + v * wave(u));
      },
      CAST,
    );
    m.sheet(
      14,
      1,
      (u, v) => {
        const s = a + (b - a) * u;
        return place(s, face(s) + 0.09 - 0.06 * v, low(s) + 0.02 + wave(u));
      },
      CAST,
    );
    near(m, () => {
      const s = a + (b - a) * 0.83;
      const [x, y, z] = place(s, face(s) + 0.1, low(s) + 0.44);
      const [p, , q] = place(s + 0.5, face(s), 0);
      const [e, , f] = place(s - 0.5, face(s), 0);
      m.at(x, y, z, Math.atan2(p - e, q - f) + Math.PI / 2, () =>
        m.add(
          new THREE.TorusGeometry(0.2, 0.035, 4, 14),
          paint("#a9a69e", 0.05),
        ),
      );
    });
  }
  rail(
    m,
    line.map((s) => place(s, face(s) - 0.2, top(s))),
    WHITE,
    1.1,
  );
}

/** Foot of the stairs' outer wall, from the bridge towards the plaza's lane. */
const [ORIGIN] = plan([[-1272.9, 912]]);
const ALONG: Point = [0.4339, 0.901];
const beside = (s: number, inwards: number, y: number): Vec => [
  ORIGIN[0] + ALONG[0] * s - ALONG[1] * inwards,
  y,
  ORIGIN[1] + ALONG[1] * s + ALONG[0] * inwards,
];
/** Upper edge of the white string of the stairs, seen from the lane. */
const STRING: Point[] = [
  [3.85, 5.22],
  [4.88, 5.26],
  [7.61, 3.74],
  [9.49, 3.73],
  [12.26, 1.8],
  [14.18, 1.82],
  [17.1, 0.3],
  [19.3, 0.3],
];

function stairs(m: Street) {
  const wide = 2.2;
  const turn = Math.atan2(-ALONG[1], ALONG[0]);
  // Walls below both strings, and steps between them.
  for (const [d, out] of [
    [0, 1],
    [wide, -1],
  ]) {
    const foot = STRING.slice(0, 7).map(([s]) => beside(s, d, -0.4));
    const top = STRING.slice(0, 7).map(([s, y]) =>
      beside(s, d, Math.max(y - 0.4, 0)),
    );
    if (out > 0) panels(m, foot.reverse(), top.reverse());
    else panels(m, foot, top);
    const line = STRING.map(([s, y]) => beside(s, d, y));
    m.run(
      line,
      [
        [-0.13, -0.47],
        [0.13, -0.47],
        [0.13, 0],
        [-0.13, 0],
        [-0.13, -0.47],
      ].map(([x, y]): Point => [x, y]),
      paint("#e3e1da", 0.1),
    );
    const steel = DARK;
    for (const up of [0.95, 0.52])
      rod(
        m,
        STRING.map(([s, y]) => beside(s, d, y + up)),
        0.024,
        steel,
        5,
      );
    near(m, () => {
      for (let i = 1; i < STRING.length; i++) {
        const [[s0, y0], [s1, y1]] = [STRING[i - 1], STRING[i]];
        for (const t of [0.05, 0.5, 0.95])
          m.blade(
            beside(s0 + (s1 - s0) * t, d, y0 + (y1 - y0) * t),
            0.045,
            0.95,
            0,
            steel,
          );
      }
    });
  }
  const step = (s0: number, s1: number, y: number) =>
    m.box(
      beside((s0 + s1) / 2, wide / 2, -0.4),
      [Math.abs(s1 - s0) + 0.01, y + 0.4, wide - 0.08],
      paint("#a39e96", 0.05),
      turn,
    );
  step(3.85, 4.88, 5.14);
  step(7.61, 9.49, 3.62);
  step(12.26, 14.18, 1.72);
  for (const [s0, y0, s1, y1] of [
    [4.88, 5.14, 7.61, 3.62],
    [9.49, 3.62, 12.26, 1.72],
    [14.18, 1.72, 17, 0.14],
  ]) {
    const n = 10;
    for (const k of count(0, n - 1))
      step(
        s0 + ((s1 - s0) * k) / n,
        s0 + ((s1 - s0) * (k + 1)) / n,
        y0 + ((y1 - y0) * (k + 1)) / (n + 1),
      );
  }
}

/** Low concrete wall beside the pier, falling to the crossing. */
function kerbWall(m: Street) {
  const line = plan([
    [-1249.6, 941.6],
    [-1252.7, 939.5],
    [-1255.4, 937.8],
    [-1257.4, 936.4],
    [-1259.4, 935],
    [-1261.5, 933.6],
  ]);
  const high = [0.95, 1, 0.97, 0.88, 0.62, 0.2];
  skin(
    m,
    count(0, 5),
    (i) => {
      const [x, z] = line[i];
      const [u, w] = [0.07, 0.1];
      return [
        [x + u, -0.1, z - w],
        [x + u, high[i], z - w],
        [x - u, high[i], z + w],
        [x - u, -0.1, z + w],
      ] as Vec[];
    },
    CONCRETE,
  );
}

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
  // Underside: a shallow trough of concrete down to the girder.
  skin(
    m,
    line,
    (s) => [
      place(s, -edge(s) - 6, road(s, -8) - 0.6),
      place(s, -8, road(s, -8) - 1.75),
      place(s, 6.5, road(s, 6) - 1.75),
      place(s, out(s) - 2.4, walk(s) - 0.75),
      place(s, out(s) - 0.2, walk(s) - 0.45),
    ],
    paint("#a29e96", 0.08),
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
  for (const s of [92, 116, 141])
    for (const right of [9.6, -9]) {
      const [x, , z] = place(s, right, 0);
      turned(
        m,
        [x, -0.8, z],
        [
          [1.15, 0],
          [1.15, road(s, right) - 0.4],
        ],
        CONCRETE,
        18,
      );
    }
}

/** Median, the far side and paint on the asphalt. */
function lanes(m: Street) {
  const line = steps(FROM, TO, 3);
  barrier(
    m,
    place,
    line.filter((s) => s > -30),
    () => 0,
    (s) => [road(s, 0.4), road(s, -0.4)],
    (s) => road(s, 0) + 0.92,
    0.42,
  );
  // A wide plinth in the median round the pier of the flyover.
  skin(
    m,
    steps(18, 40, 2.2),
    (s) => {
      const w = 1.5 * Math.sin(((s - 18) / 22) * Math.PI) ** 0.5;
      return [
        place(s, w * 0.3, road(s, 0) + 0.7),
        place(s, -w - 0.05, road(s, 0) + 0.7),
        place(s, -w - 0.1, road(s, -w)),
      ];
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
  stroke(FROM, TO, () => -1.1, yellow);
  stroke(FROM, TO, (s) => far(s) + 0.7, yellow);
  for (let s = FROM + 3; s < TO - 3; s += 8.2) {
    stroke(s, s + 2.4, (q) => (edge(q) + 0.4) * 0.45, white);
    stroke(s + 3, s + 5.4, (q) => far(q) * 0.5, white);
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
  wall(m);
  stairs(m);
  kerbWall(m);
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
