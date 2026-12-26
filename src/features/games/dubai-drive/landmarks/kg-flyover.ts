// The high flyover behind KG Tower: a deep box girder with a fascia of pale plates,
// a steel rail, barriers between its carriageways, hammerheads every 32 m and a
// portal across the lane. Places are in the plan of the marina, heights above the
// street of the corner; measured on photographs of December 2026, from above and
// from the street together.
import { lamp, metal, paint, paved, turned, type Vec } from "./coat";
import { plan } from "./kg-ground";
import { count } from "./kg-kit";
import { CONCRETE, type Pier, pier, SHADE } from "./kg-pier";
import {
  barrier,
  CAST,
  level,
  skin,
  steps,
  surface,
  type Way,
  way,
} from "./kg-way";
import type { Point } from "./kit";
import { rod, type Street } from "./street-kit";
import { board } from "./street-signs";

/** Its edge towards the plaza, from the south-east to the north-west. */
const line = way(
  plan([
    [-1099.9, 1084.7],
    [-1171.5, 1019.6],
    [-1210.9, 983.8],
    [-1250.8, 947.5],
    [-1260.2, 939.1],
    [-1271.3, 929.4],
    [-1285.4, 917.7],
    [-1299.5, 905.7],
    [-1312.8, 896.2],
    [-1324.2, 887.6],
    [-1335.1, 878.1],
    [-1344.7, 867.6],
    [-1353.8, 857.1],
    [-1362.4, 848.3],
    [-1371.4, 839],
  ]),
);
/** Metres along the edge, metres behind it, height. */
const place: Way = (s, back, y) => line(s, -back, y);
const [FROM, TO] = [4, 366];
/** Height of the asphalt; past the bend it falls a little. */
const TOP: Point[] = [
  [250, 17.29],
  [284, 17.05],
  [299, 16.92],
  [327, 16.82],
  [366, 16.73],
];
const top = (s: number) => level(TOP, s);
/** Barriers: the first between the carriageways, the last at the far edge. */
const BACK = [8.9, 18.3, 26.6];
const WIDE = 27.4;
/** Middle of the columns, and the underside of the girder below the asphalt. */
const [AXIS, DEEP] = [13.7, 3.55];

const PLATES = paved("#d8cdb6", 0.97, 3.2, 0.1);
const DARK = metal("#6f7274", 0.05);

function girder(m: Street) {
  const at = steps(FROM, TO, 6);
  const edge = (back: number, out: 1 | -1) => {
    // The near side is seen from the plaza, the far one from behind.
    const run = out > 0 ? at : [...at].reverse();
    const p = (b: number, y: number) => (s: number) =>
      place(s, back + out * b, top(s) + y);
    skin(m, run, (s) => [p(0, -0.79)(s), p(0, 0.15)(s)], PLATES);
    skin(m, run, (s) => [p(0.9, -1)(s), p(0, -0.79)(s)], PLATES);
    skin(m, run, (s) => [p(0, 0.15)(s), p(0.38, 0.15)(s), p(0.4, 0)(s)], CAST);
    skin(m, run, (s) => [p(3.1, -1.4)(s), p(0.9, -1)(s)], SHADE);
    skin(m, run, (s) => [p(3.2, -DEEP)(s), p(3.1, -1.4)(s)], CONCRETE);
  };
  edge(0, 1);
  edge(WIDE, -1);
  skin(
    m,
    at,
    (s) => [place(s, WIDE - 3.2, top(s) - DEEP), place(s, 3.2, top(s) - DEEP)],
    SHADE,
  );
  // Both ends are closed where the bridge of the map goes on.
  for (const s of [FROM, TO]) {
    const back = (u: number) => (s === TO ? u : 1 - u) * WIDE;
    m.sheet(
      1,
      1,
      (u, v) =>
        v
          ? place(s, back(u), top(s) - 0.9)
          : place(s, 3.2 + back(u) * (1 - 6.4 / WIDE), top(s) - DEEP),
      SHADE,
    );
    m.sheet(
      1,
      1,
      (u, v) => place(s, back(u), top(s) - (v ? 0.02 : 0.9)),
      CONCRETE,
    );
  }
  // Thin rail on both edges, and the barriers.
  for (const back of [0.2, WIDE - 0.2]) {
    const line = steps(FROM, TO, 2.05).map((s) =>
      place(s, back, top(s) + 0.15),
    );
    for (const y of [0.16, 0.52, 0.9])
      rod(
        m,
        line.map(([x, h, z]): Vec => [x, h + y, z]),
        0.026,
        DARK,
        4,
      );
    m.fine = true;
    for (const p of line) m.blade(p, 0.06, 0.92, 0.8, DARK);
    m.fine = false;
  }
  for (const back of BACK)
    barrier(
      m,
      (s, r, y) => place(s, -r, y),
      steps(FROM, TO, 6),
      () => -back,
      (s) => [top(s), top(s)],
      (s) => top(s) + 0.9,
      0.32,
    );
  // Paint on the asphalt.
  const mark = (from: number, to: number, back: number, hex: string) =>
    skin(
      m,
      steps(from, to, 6),
      (s) => [
        place(s, back - 0.07, top(s) + 0.014),
        place(s, back + 0.07, top(s) + 0.014),
      ],
      paint(hex, 0.02),
    );
  for (const back of [0.95, 8.2, 9.8, 17.5, 19.2, 25.8])
    mark(FROM, TO, back, "#b8933f");
  for (let s = FROM + 2; s < TO - 3; s += 9)
    for (const back of [4.5, 13.6, 22.5]) mark(s, s + 3, back, "#cfd0cc");
}

/** Reach of a hammerhead to both sides, from the foot up to its cap. */
const STEM: Pier["shape"] = [
  [-0.8, -1.85, 1.85],
  [6.2, -1.85, 1.85],
  [7.6, -2.05, 2.05],
  [9, -2.5, 2.5],
  [10.2, -3.15, 3.15],
  [11.2, -4.1, 4.1],
  [11.9, -5.2, 5.2],
  [12.4, -6.5, 6.5],
];
/** The same for the outer columns of the portal, which open to one side only. */
const SIDE: Pier["shape"] = [
  [-0.8, -0.95, 0.95],
  [5.5, -0.95, 0.95],
  [7.5, -0.95, 1.2],
  [9.3, -0.95, 1.7],
  [10.7, -0.95, 2.35],
  [11.7, -0.95, 3],
];

function columns(m: Street) {
  const turn = (s: number) => {
    const [a, b] = [place(s, 0, 0), place(s + 1, 0, 0)];
    return Math.atan2(b[0] - a[0], b[2] - a[2]);
  };
  const put = (s: number, back: number, look: Pier) => {
    const [x, , z] = place(s, back, 0);
    pier(m, [x, z], turn(s), look);
  };
  // The last one stands between the two loops that pass below.
  for (const s of [15.8, 48.3, 75, 106, 137, 178.3, 274.4, 314.8, 339.4]) {
    // Where the road falls the columns are shorter, all with the same head.
    const fall = top(s) - 17.25;
    const shape = STEM.map(([y, l, r]): [number, number, number] => [
      y < 0 ? y : y + fall,
      l,
      r,
    ]);
    put(s, AXIS, { shape, deep: 2.6, ribs: [1.8, 0.6] });
    const [x, , z] = place(s, AXIS, 0);
    const y = 12.4 + fall;
    const ring = (w: number, d: number): Point[] => [
      [-w, d - 0.7],
      [-w + 0.8, d],
      [w - 0.8, d],
      [w, d - 0.7],
      [w, 0.7 - d],
      [w - 0.8, -d],
      [0.8 - w, -d],
      [-w, 0.7 - d],
    ];
    m.at(x, 0, z, turn(s), () => {
      m.tower(
        [
          { y, p: ring(7, 1.3) },
          { y: y + 1.15, p: ring(7.6, 1.45) },
        ],
        CONCRETE,
        CONCRETE,
      );
      m.plate({ y, p: ring(7, 1.3) }, SHADE);
      m.box([0, y + 1.15, 0], [14.2, 0.2, 2.2], paint("#6d6250", 0.04));
    });
  }
  // The portal: a beam across the lane and the raised road on three columns.
  const s = 213;
  put(s, -2.05, { shape: SIDE, deep: 1.9, ribs: [0.9, 0.35], aside: 0.35 });
  put(s, 10.6, {
    shape: SIDE.map(([y, , r]) => [y, -r, r]),
    deep: 1.9,
    ribs: [1.1, 0.4],
  });
  put(s, 24, {
    shape: SIDE.map(([y, l, r]) => [y, -r, -l]),
    deep: 1.9,
    ribs: [0.9, 0.35],
    aside: -0.35,
  });
  const [x, , z] = place(s, 0, 0);
  m.at(x, 0, z, turn(s), () => {
    const ring: Point[] = [
      [-4.1, -1.2],
      [-4.1, 1.2],
      [-3.7, 1.62],
      [25.1, 1.62],
      [25.5, 1.2],
      [25.5, -1.2],
      [25.1, -1.62],
      [-3.7, -1.62],
    ];
    m.solid(ring, 11.68, 13.6, CONCRETE, CONCRETE);
    m.plate({ y: 11.68, p: ring }, SHADE);
  });
  // Lights let into the underside, five beside every column.
  m.fine = true;
  for (const s of [21, 53, 86, 118, 151, 183, 217, 249, 281, 315, 347])
    for (const k of count(0, 4)) {
      const [x, y, z] = place(s, 5.6 + k * 4.1, top(s) - DEEP - 0.03);
      m.box([x, y, z], [0.95, 0.03, 0.5], paint("#8a7d66", 0.04), turn(s));
      m.box(
        [x, y - 0.012, z],
        [0.75, 0.02, 0.34],
        lamp("#f3e3bd", 0.8),
        turn(s),
      );
    }
  m.fine = false;
}

/** Masts with two heads behind the first barrier. */
function masts(m: Street) {
  const steel = metal("#b7b6b0", 0.05);
  for (const s of [32, 69, 106, 143, 180, 217.4, 256, 292.1, 323.6]) {
    const [x, y, z] = place(s, 9.5, top(s));
    m.box([x, y, z], [0.6, 0.35, 0.6], CAST);
    turned(
      m,
      [x, y, z],
      [
        [0.15, 0.3],
        [0.08, 9.3],
        [0, 9.35],
      ],
      steel,
      8,
    );
    const [p, q] = [place(s, 8.2, 0), place(s, 10.8, 0)];
    rod(
      m,
      [
        [p[0], y + 9.2, p[2]],
        [q[0], y + 9.2, q[2]],
      ],
      0.05,
      steel,
      5,
    );
    for (const e of [p, q]) {
      m.box(
        [e[0], y + 9.12, e[2]],
        [0.75, 0.16, 0.4],
        paint("#cfcfca", 0.1),
        0.8,
      );
      m.box([e[0], y + 9.1, e[2]], [0.6, 0.02, 0.32], lamp("#ffe6bf", 1), 0.8);
    }
  }
}

/** Signs over the road: a grey board on a bent mast, a green one from behind. */
function boards(m: Street) {
  const turn = (s: number, back = false) => {
    const [a, b] = [place(s, 0, 0), place(s + 1, 0, 0)];
    return Math.atan2(a[0] - b[0], a[2] - b[2]) + (back ? Math.PI : 0);
  };
  const steel = metal("#8f9496", 0.05);
  const s = 318;
  const foot = place(s, 8.45, top(s));
  rod(
    m,
    [
      // Its foot stands beside the barrier, off the lane.
      [8.45, 0],
      [8.45, 5.4],
      [8.65, 6.4],
      [9.2, 7.1],
      [9.9, 7.35],
      [11.6, 7.4],
    ].map(([back, y]) => place(s, back, foot[1] + y)),
    0.17,
    steel,
    8,
  );
  board(m, place(s, 10, foot[1] + 7.6), turn(s), {
    w: 3.4,
    h: 2.4,
    color: "#d9dad7",
    rows: [
      { words: "مبنى 42 | 52", high: 0.32, color: "#26282a" },
      { words: "Building 52 | 42", high: 0.3, color: "#26282a" },
      { words: "↗", high: 0.4, color: "#26282a", air: 0.1 } as never,
    ],
  });
  const g = 241;
  // Both posts stand on the strip beside the barrier, arms carry the board.
  for (const y of [9.9, 12.9])
    rod(
      m,
      [9.4, 12.7].map((back) => place(g, back, top(g) + y)),
      0.09,
      steel,
      6,
    );
  for (const along of [0, 1.2]) {
    const [x, y, z] = place(g + along, 9.4, top(g));
    turned(
      m,
      [x, y, z],
      [
        [0.22, 0],
        [0.18, 11.2],
        [0, 11.25],
      ],
      steel,
      10,
    );
  }
  board(m, place(g, 10.8, top(g) + 9.3), turn(g, true), {
    w: 4.6,
    h: 4.4,
    color: "#0d7a50",
    rim: "#f1f2ef",
    // No photograph shows its face, so it stays without words.
    rows: [],
  });
  const small = 333;
  board(m, place(small, 0.3, top(small) + 1.7), turn(small), {
    w: 1.1,
    h: 0.75,
    color: "#0d7a50",
    rows: [{ words: "52 | 42", high: 0.26, color: "#ffffff" }],
  });
}

/** Adds the flyover to a model and returns its surfaces. */
export function kgFlyover(m: Street) {
  girder(m);
  columns(m);
  masts(m);
  boards(m);
  const at = steps(FROM, TO, 5);
  return [
    [0.4, BACK[0] - 0.25],
    [BACK[0] + 0.25, BACK[1] - 0.25],
    [BACK[1] + 0.25, BACK[2] - 0.25],
  ].map(([a, b]) =>
    surface(
      at,
      (s): [Vec, Vec] => [place(s, a, top(s)), place(s, b, top(s))],
      "asphalt",
    ),
  );
}
