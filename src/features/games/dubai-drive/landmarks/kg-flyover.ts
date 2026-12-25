// The high flyover behind KG Tower: a box girder with a fascia of pale plates, a
// steel rail, barriers between its carriageways and columns that open upwards
// with ribs, one of them doubled to a portal over the lane. Places are in the
// plan of the marina, heights above the street of the corner; measured on
// photographs of 25 December 2026.
import { lamp, metal, paint, paved, turned, type Vec } from "./coat";
import { plan } from "./kg-ground";
import { count } from "./kg-kit";
import { barrier, CAST, skin, steps, surface, type Way, way } from "./kg-way";
import type { Point } from "./kit";
import { near, rod, type Street } from "./street-kit";
import { board } from "./street-signs";

/** Its edge towards the plaza, from the south-east to the north-west. */
const EDGE = plan([
  [-1161, 1037],
  [-1205, 997],
  [-1249.5, 956.5],
  [-1260, 947.1],
  [-1272.5, 936.2],
  [-1288.3, 923.3],
  [-1304, 909.8],
  [-1317, 898.2],
  [-1328, 888.6],
  [-1339, 878.5],
  [-1348.5, 867.5],
  [-1357.5, 856.5],
  [-1366, 847.5],
  [-1375, 838],
]);
const line = way(EDGE);
/** Metres along the edge, metres behind it, height. */
const place: Way = (s, back, y) => line(s, -back, y);
const [FROM, TO] = [59.5, 291];
const TOP = 16.5;
/** Barriers: the first between the carriageways, the last at the far edge. */
const BACK = [8.9, 18.3, 26.6];
const WIDE = 27.4;

const CONCRETE = paint("#cdc0a6", 0.12);
const SHADE = paint("#b9ac93", 0.14);
const PLATES = paved("#d6cbb4", 1.22, 2.4, 0.1);
const DARK = metal("#6f7274", 0.05);

function girder(m: Street) {
  const at = steps(FROM, TO, 6);
  const edge = (back: number, out: 1 | -1) => {
    // The near side is seen from the plaza, the far one from behind.
    const run = out > 0 ? at : [...at].reverse();
    const p = (b: number, y: number) => (s: number) =>
      place(s, back + out * b, y);
    skin(m, run, (s) => [p(0, 15.6)(s), p(0, 16.65)(s)], PLATES);
    skin(
      m,
      run,
      (s) => [p(0, 16.65)(s), p(0.38, 16.65)(s), p(0.4, TOP)(s)],
      CAST,
    );
    skin(
      m,
      run,
      (s) => [
        p(2.4, 13.45)(s),
        p(1.35, 13.6)(s),
        p(1.25, 15.5)(s),
        p(0, 15.6)(s),
      ],
      SHADE,
    );
  };
  edge(0, 1);
  edge(WIDE, -1);
  skin(
    m,
    at,
    (s) => [place(s, WIDE - 2.4, 13.45), place(s, 2.4, 13.45)],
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
          ? place(s, back(u), 15.6)
          : place(s, 2.2 + back(u) * (1 - 4.4 / WIDE), 13.45),
      SHADE,
    );
    m.sheet(1, 1, (u, v) => place(s, back(u), v ? TOP - 0.02 : 15.6), CONCRETE);
  }
  // Thin rail on both edges, and the barriers.
  for (const back of [0.2, WIDE - 0.2]) {
    const line = steps(FROM, TO, 2.05).map((s) => place(s, back, 16.65));
    for (const y of [0.16, 0.52, 0.9])
      rod(
        m,
        line.map(([x, h, z]): Vec => [x, h + y, z]),
        0.026,
        DARK,
        4,
      );
    for (const p of line) m.blade(p, 0.06, 0.92, 0.8, DARK);
  }
  for (const back of BACK)
    barrier(
      m,
      (s, r, y) => place(s, -r, y),
      steps(FROM, TO, 6),
      () => -back,
      () => [TOP, TOP],
      () => TOP + 0.9,
      0.32,
    );
  for (const s of [163.1, 169.8]) {
    const [x, y, z] = place(s, 0.45, TOP);
    m.box([x, y, z], [0.5, 1.15, 0.34], paint("#a9adae", 0.05), 0.75);
  }
  // Paint on the asphalt.
  const mark = (from: number, to: number, back: number, hex: string) =>
    skin(
      m,
      steps(from, to, 6),
      (s) => [
        place(s, back - 0.07, TOP + 0.014),
        place(s, back + 0.07, TOP + 0.014),
      ],
      paint(hex, 0.02),
    );
  for (const back of [0.95, 8.2, 9.8, 17.5, 19.2, 25.8])
    mark(FROM, TO, back, "#b8933f");
  for (let s = FROM + 2; s < TO - 3; s += 9)
    for (const back of [4.5, 13.6, 22.5]) mark(s, s + 3, back, "#cfd0cc");
}

/**
 * A column that opens towards the deck, ribbed on its broad sides. `turn` lays
 * its width; `wide` and `deep` are its measures at the foot and on top.
 */
function column(
  m: Street,
  [x, z]: Point,
  turn: number,
  [y0, y1]: Point,
  wide: Point,
  deep: Point,
) {
  const open = ([a, b]: Point, t: number) =>
    a + (b - a) * Math.max((t - 0.42) / 0.58, 0) ** 2.3;
  const y = (t: number) => y0 + (y1 - y0) * t;
  const rows = 9;
  m.at(x, 0, z, turn, () => {
    for (const s of [1, -1]) {
      const side = (u: number, v: number, t: number, out = 0): Vec => [
        u * open(wide, t) * s,
        y(t),
        (v * open(deep, t) + out) * s,
      ];
      m.sheet(1, rows, (u, t) => side(u - 0.5, 0.5, t), CONCRETE);
      m.sheet(1, rows, (u, t) => side(0.5, 0.5 - u, t), CONCRETE);
      near(m, () => {
        for (const k of count(-4, 4))
          m.sheet(
            1,
            rows,
            (u, t) => {
              const h = 0.06 + t * 0.92;
              const [px, py, pz] = side(k / 10, 0.5, h, 0.02);
              return [px + (u - 0.5) * 0.08 * s, py, pz];
            },
            SHADE,
          );
      });
    }
  });
}

function columns(m: Street) {
  const along = (s: number) => {
    const [a, b] = [place(s, 0, 0), place(s + 1, 0, 0)];
    return Math.atan2(a[2] - b[2], b[0] - a[0]);
  };
  for (const s of [80, 194, 232.5, 256.5, 279]) {
    const [x, , z] = place(s, 6.6, 0);
    column(m, [x, z], along(s), [-0.8, 13.5], [3.2, 8], [2, 5.4]);
  }
  // The portal: a beam on three columns, the first beside the lane.
  const [a, b, c] = plan([
    [-1255.9, 939.3],
    [-1265.3, 947.6],
    [-1277, 958],
  ]);
  const turn = Math.atan2(a[1] - c[1], c[0] - a[0]);
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
  m.at(a[0], 0, a[1], turn, () => {
    m.solid(
      [
        [-1.05, -1.1],
        [l + 2, -1.1],
        [l + 2, 1.1],
        [-1.05, 1.1],
      ],
      11.3,
      13.2,
      CONCRETE,
      CONCRETE,
    );
    for (const u of [l * 0.36, l * 0.62, l])
      m.box([u, 13.2, 0], [1.6, 0.36, 1.6], SHADE);
  });
  column(m, a, turn, [-0.6, 11.35], [2, 2.5], [2, 2]);
  column(m, b, turn, [5.2, 11.35], [2, 4.4], [2, 2]);
  column(m, c, turn, [0, 11.35], [2, 4.4], [2, 2]);
}

/** Masts with two heads behind the first barrier. */
function masts(m: Street) {
  const steel = metal("#b7b6b0", 0.05);
  for (const s of [97, 138, 179.4, 217.9, 251.7, 284.6]) {
    const [x, y, z] = place(s, 9.5, TOP);
    m.box([x, y, z], [0.6, 0.35, 0.6], CAST);
    turned(
      m,
      [x, y, z],
      [
        [0.15, 0.3],
        [0.08, 13.1],
        [0, 13.15],
      ],
      steel,
      8,
    );
    const [p, q] = [place(s, 8.2, 0), place(s, 10.8, 0)];
    rod(
      m,
      [
        [p[0], y + 13, p[2]],
        [q[0], y + 13, q[2]],
      ],
      0.05,
      steel,
      5,
    );
    for (const e of [p, q]) {
      m.box(
        [e[0], y + 12.92, e[2]],
        [0.75, 0.16, 0.4],
        paint("#cfcfca", 0.1),
        0.8,
      );
      m.box([e[0], y + 12.9, e[2]], [0.6, 0.02, 0.32], lamp("#ffe6bf", 1), 0.8);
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
  const s = 241.8;
  const foot = place(s, 0.7, TOP);
  rod(
    m,
    [
      [0.7, 0],
      [0.75, 4.2],
      [1.1, 5.6],
      [2, 6.5],
      [3, 6.7],
      [5.4, 6.75],
    ].map(([back, y]) => place(s, back, foot[1] + y)),
    0.17,
    steel,
    8,
  );
  board(m, place(s, 4, foot[1] + 7.5), turn(s), {
    w: 3.3,
    h: 2.1,
    color: "#d9dad7",
    rows: [
      { words: "مبنى 42 | 52", high: 0.32, color: "#26282a" },
      { words: "Building 52 | 42", high: 0.3, color: "#26282a" },
      { words: "↗", high: 0.4, color: "#26282a", air: 0.1 } as never,
    ],
  });
  const g = 164.6;
  for (const back of [9.4, 12]) {
    const [x, y, z] = place(g, back, TOP);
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
  board(m, place(g, 10.8, TOP + 9.3), turn(g, true), {
    w: 4.6,
    h: 4.4,
    color: "#0d7a50",
    rim: "#f1f2ef",
    // No photograph shows its face, so it stays without words.
    rows: [],
  });
  const small = 257.8;
  board(m, place(small, 0.3, TOP + 1.7), turn(small), {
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
      (s): [Vec, Vec] => [place(s, a, TOP), place(s, b, TOP)],
      "asphalt",
    ),
  );
}
