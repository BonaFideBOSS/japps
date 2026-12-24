// The boardwalk over the sand from The Beach to the footbridge of Bluewaters:
// sails over the playground, a wall of round stones, restaurants behind hedges,
// loungers and the white beach house, after a walk at sunset and one by night.
// The way is mapped, spots beside it are read off the pictures.
import { black, line, Site, soot, timber } from "./blue-kit";
import { planks, washed } from "./blue-skin";
import {
  type Finish,
  fabric,
  lamp,
  louvres,
  paint,
  stone,
  type Vec,
} from "./coat";
import { PLAN } from "./jbr-kit";
import { fanPalm } from "./jbr-link";
import type { Point } from "./kit";
import { boards, clipped } from "./marina-walk-skin";

const MIDDLE: Point = [-1213, 422];
export const SHORE: Point = [MIDDLE[0] + PLAN[0], MIDDLE[1] + PLAN[1]];

const WAY: Point[] = [
  [-1033, 297.5],
  [-1041.7, 290.4],
  [-1052.8, 292.7],
  [-1064.9, 301.6],
  [-1085.2, 323.1],
  [-1097.9, 335.5],
  [-1110.8, 354.9],
  [-1119.6, 365.4],
  [-1128.1, 373.1],
  [-1144.5, 384.1],
  [-1169.8, 397.1],
  [-1191.3, 412.7],
  [-1213.5, 422.1],
  [-1246.4, 429.9],
  [-1270.9, 437.9],
  [-1301.3, 445.1],
  [-1314.6, 448.9],
  [-1339.4, 456.5],
  [-1355.5, 458.3],
  [-1371.8, 457.2],
  [-1413, 446.6],
];

/** A place `t` metres along the way and `off` metres towards the land. */
function beside(t: number, off: number): { at: Point; turn: number } {
  let rest = t;
  for (let i = 1; i < WAY.length; i++) {
    const [a, b] = [WAY[i - 1], WAY[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (rest <= l || i === WAY.length - 1) {
      const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      return {
        at: [a[0] + dx * rest + dz * off, a[1] + dz * rest - dx * off],
        turn: Math.atan2(-dz, dx),
      };
    }
    rest -= l;
  }
  return { at: WAY[0], turn: 0 };
}
const LONG = WAY.slice(1).reduce(
  (n, b, i) => n + Math.hypot(b[0] - WAY[i][0], b[1] - WAY[i][1]),
  0,
);

/** Everything between two places along the way, `off` metres towards land. */
const run = (t0: number, t1: number, off: number, step = 5): Point[] => {
  const n = Math.max(Math.ceil((t1 - t0) / step), 1);
  return Array.from(
    { length: n + 1 },
    (_, i) => beside(t0 + ((t1 - t0) * i) / n, off).at,
  );
};

/**
 * The beach club behind the wall of round stones: a raised floor of boards with
 * the mapped pool, halls under steep timber roofs and a white house towards the
 * street. Only its side to the boardwalk was seen; the rest is a guess.
 */
function club(s: Site, rubble: Finish) {
  const { m } = s;
  const plan: Point[] = [
    [-1002.9, 353.2],
    [-1061.7, 304.1],
    [-1103.3, 350.6],
    [-1037.5, 409.4],
    [-1021.8, 392.1],
    [-1030.8, 384.1],
  ];
  const deck = boards("#8c7159", 0.16);
  m.solid(s.ring(plan), -0.3, 0.9, rubble, deck);
  const pool: Point[] = [
    [-1078, 331],
    [-1071, 322],
    [-1062, 324],
    [-1058, 332],
    [-1050, 326],
    [-1046, 334],
    [-1052, 342],
    [-1063, 343],
    [-1073, 340],
  ];
  m.solid(
    s.ring(pool),
    0.8,
    0.96,
    paint("#e8e2d4", 0.4),
    paint("#3fa9b8", 0.8),
  );
  const roof = boards("#74503a", 0.3, "#3a2418");
  const hall = ([x, z]: Point, long: number, deep: number, turn: number) => {
    const [u, v] = s.p([x, z]);
    const [a, b] = [long / 2, deep / 2];
    m.at(u, 0, v, turn, () => {
      m.box([0, 0.9, 0], [long, 3.1, deep], paint("#8b5a3c", 0.6));
      m.box([0, 1, 0], [long - 2, 2.7, deep + 0.1], lamp("#ffb870", 0.4));
      m.tower(
        [
          {
            y: 4,
            p: [
              [-a - 1.4, -b - 1.4],
              [a + 1.4, -b - 1.4],
              [a + 1.4, b + 1.4],
              [-a - 1.4, b + 1.4],
            ],
          },
          {
            y: 4 + deep * 0.32,
            p: [
              [-a + b, -0.3],
              [a - b, -0.3],
              [a - b, 0.3],
              [-a + b, 0.3],
            ],
          },
        ],
        roof,
        timber,
      );
    });
  };
  // Along the boardwalk, across the end and beside the pool.
  hall([-1086, 351], 13, 7.5, -0.84);
  hall([-1063.6, 318.6], 12, 6.4, -0.84);
  hall([-1041, 342], 19, 9, 0.7);
  hall([-1062, 372], 21, 10, 0.73);
  hall([-1037, 397], 12, 8, 0.73);
  const [hx, hz] = s.p([-1021, 361]);
  m.at(hx, 0, hz, -0.84, () => {
    const white = washed("#dcd5c7", "#ffd9a0", 0.8, {
      at: 0.9,
      foot: true,
      fall: 7,
      w: 2,
      h: 2,
    });
    m.box([0, 0, 0], [30, 7.4, 11], white);
    m.box([0, 7.4, 0], [30.6, 0.4, 11.6], soot);
  });
}

export function beachShore() {
  const s = new Site(MIDDLE, 380);
  const { m } = s;
  const path = (list: Point[], y: number) =>
    list.map((q): Vec => {
      const [x, z] = s.p(q);
      return [x, y, z];
    });
  const wood = planks("#84705f", "#6a5a50", 3.8, 0.15, { glow: 0.5 });
  m.run(
    path(run(0, LONG, 0, 4), 0.235),
    [
      [1.95, 0],
      [-1.95, 0],
    ],
    wood,
  );
  for (const e of [-1.95, 1.95])
    m.run(
      path(run(0, LONG, 0, 8), 0),
      [
        [e, 0],
        [e, 0.235],
      ],
      soot,
    );
  // Sails of sand-coloured cloth between dark leaning masts.
  const cloth = fabric("#cfc4ae", 0.6);
  const [ox, oz] = s.p([-1051, 304]);
  m.at(ox, 0, oz, -0.75, () => {
    const mast = paint("#3a3f42", 0.35);
    for (const [x, z, h] of [
      [-13, -6, 5.6],
      [-4, -6, 4.4],
      [5, -6, 5.6],
      [13, -6, 4.4],
      [-13, 5, 4.4],
      [-4, 5, 5.6],
      [5, 5, 4.4],
      [13, 5, 5.6],
    ])
      m.box([x, 0, z], [0.3, h + 0.3, 0.3], mast);
    for (const [x, a, b] of [
      [-8.5, 5.6, 4.4],
      [0.5, 4.4, 5.6],
      [9, 5.6, 4.4],
    ]) {
      const w = 4.2;
      m.sheet(
        6,
        6,
        (u, v): Vec => {
          // Two corners high, two low; the edges hang in.
          const [p, q] = [u * 2 - 1, v * 2 - 1];
          const y =
            a * (1 - u) * (1 - v) +
            b * u * (1 - v) +
            b * (1 - u) * v +
            a * u * v -
            0.5 * (1 - p * p) * (1 - q * q);
          return [
            x + p * w * (1 - 0.16 * (1 - q * q)),
            y,
            -0.5 + q * 5.3 * (1 - 0.14 * (1 - p * p)),
          ];
        },
        cloth,
      );
    }
    m.fine = true;
    // Swings of round timber, long benches of one beam.
    for (const x of [-9, 1, 10]) {
      for (const e of [-1.8, 1.8])
        for (const k of [-0.9, 0.9])
          m.bar(
            [
              [x + e, 0, k],
              [x + e * 0.92, 2.5, 0],
            ],
            0.07,
            timber,
            5,
          );
      m.bar(
        [
          [x - 1.7, 2.5, 0],
          [x + 1.7, 2.5, 0],
        ],
        0.07,
        timber,
        5,
      );
      for (const k of [-0.6, 0.6])
        m.bar(
          [
            [x + k, 2.5, 0],
            [x + k, 0.6, 0],
          ],
          0.015,
          black,
          3,
        );
      m.box([x, 0.5, 0], [1.3, 0.1, 0.5], paint("#33363a", 0.2));
    }
    for (const x of [-6, 7]) m.box([x, 0.1, -7.4], [4.2, 0.42, 0.6], timber);
    m.fine = false;
  });
  // The wall of round stones with shutters, and roofs of timber behind it.
  const rubble = washed("#a3947d", "#ffb870", 0.8, {
    at: 0.3,
    foot: true,
    fall: 4,
    w: 0.34,
    h: 0.26,
  });
  const top = stone("#97876f", 0.2);
  for (const [t0, t1, h] of [
    [31, 47, 3.1],
    [47, 66, 2.6],
    [70, 86, 2.9],
  ] as const) {
    const front = run(t0, t1, 4.6, 6);
    const back = run(t0, t1, 5.4, 6).reverse();
    m.solid(s.ring([...front, ...back]), -0.3, h, rubble, top);
    m.solid(
      s.ring([
        ...run(t0 + 1, t1 - 1, 5.6, 6),
        ...run(t0 + 1, t1 - 1, 8, 6).reverse(),
      ]),
      0,
      h + 0.7,
      clipped("#4a6a33", "#b0447a"),
      clipped("#4a6a33", "#b0447a"),
    );
  }
  club(s, rubble);
  // Restaurants behind clipped hedges, open to the sea below white awnings.
  const green = clipped("#3f5f2c");
  for (const [t0, t1] of [
    [92, 110],
    [114, 132],
    [140, 168],
  ]) {
    m.solid(
      s.ring([...run(t0, t1, 3.1, 5), ...run(t0, t1, 4.3, 5).reverse()]),
      0,
      1.75,
      green,
      green,
    );
  }
  for (const [t, long, name] of [
    [101, 14, "DIBBA BAY OYSTERS"],
    [123, 15, ""],
    [154, 22, ""],
  ] as const) {
    const { at, turn } = beside(t, 9.4);
    const [x, z] = s.p(at);
    m.at(x, 0, z, turn, () => {
      m.box(
        [0, 0, -3.2],
        [long, 3.3, 0.4],
        name ? rubble : louvres("#9a8a72", 2.4, 0.2),
      );
      m.box([0, 3.5, 0], [long + 1, 0.22, 9.4], fabric("#e6ddcb", 0.7));
      m.box([0, 3.72, 4.6], [long + 1, 0.5, 0.2], paint("#efeae0", 0.6));
      m.box([0, 3.42, 0], [long, 0.05, 8.4], lamp("#ffb45a", 0.55));
      for (let k = 0; k <= 4; k++)
        m.box(
          [(k / 4 - 0.5) * long, 0, 4.2],
          [0.26, 3.5, 0.26],
          name ? timber : paint("#f0eee8", 0.5),
        );
      m.fine = true;
      for (let k = 0; k < 5; k++) {
        const u = ((k + 0.5) / 5 - 0.5) * long;
        m.box([u, 0.72, 1], [1.4, 0.07, 1], timber);
        for (const e of [-1, 1])
          m.box([u + e, 0.4, 1], [0.5, 0.46, 0.6], paint("#c9b79a", 0.3));
        m.bar(
          [
            [u, 0, 5.4],
            [u, 2.7, 5.4],
          ],
          0.05,
          black,
          5,
        );
        for (const e of [-0.3, 0.3])
          m.box([u + e, 2.6, 5.4], [0.34, 0.36, 0.34], lamp("#ffb52e", 1));
      }
      m.fine = false;
    });
    if (!name) continue;
    const c = beside(t, 4.6).at;
    const [u, v] = s.p(c);
    s.names.push({ text: name, at: [u, 3.97, v, turn], high: 0.36 });
  }
  {
    const { at, turn } = beside(136, 3.4);
    const [x, z] = s.p(at);
    m.box([x, 0, z], [1.5, 2.5, 0.2], paint("#2e5a3a", 0.4), turn);
    m.box([x, 0.5, z], [1.3, 1.8, 0.26], lamp("#e8e830", 0.8), turn);
  }
  // Loungers in rows, their white parasols closed.
  m.fine = true;
  const bed = paint("#55585c", 0.2);
  for (const [t0, off, rows, n, look] of [
    [268, 9, 3, 26, bed],
    [262, -14, 2, 18, paint("#8d9296", 0.2)],
    [150, -26, 2, 16, paint("#8d9296", 0.2)],
  ] as const)
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < n; k++) {
        const { at, turn } = beside(
          t0 + k * 2.4,
          off + r * 3.4 * Math.sign(off),
        );
        const [x, z] = s.p(at);
        m.at(x, 0, z, turn, () => {
          m.box([0, 0.26, 0.2], [0.64, 0.1, 1.3], look);
          m.box([0, 0.3, -0.62], [0.64, 0.08, 0.75], look, 0, 0.6);
          if (k % 2) return;
          m.box([1.15, 0, -0.5], [0.05, 2.5, 0.05], paint("#e9e6de", 0.3));
          m.box([1.15, 1.2, -0.5], [0.2, 1.3, 0.2], fabric("#efece4", 0.4));
        });
      }
  // Lights along the last stretch: white posts with a rope between them.
  for (let t = 300; t < LONG - 6; t += 5.2) {
    const { at, turn } = beside(t, 2.9);
    const [x, z] = s.p(at);
    m.box([x, 0, z], [0.2, 0.85, 0.2], paint("#eceae4", 0.6), turn);
    m.box([x, 0.45, z], [0.22, 0.26, 0.22], line, turn);
  }
  for (let t = 32; t < 90; t += 9) {
    const [x, z] = s.p(beside(t, 2.7).at);
    m.box([x, 0, z], [0.18, 1.05, 0.18], timber);
    m.box([x, 0.85, z], [0.19, 0.16, 0.19], line);
  }
  for (const t of [28, 88, 112, 340]) {
    const { at, turn } = beside(t, t > 300 ? -3 : -2.8);
    const [x, z] = s.p(at);
    m.box([x, -0.8, z], [0.75, 3.3, 0.16], paint("#1c1d1f", 0.2), turn + 0.3);
  }
  m.fine = false;
  // White beach house: a flat frame on square columns, a hedge before it.
  const { at, turn } = beside(LONG - 34, 13);
  const [x, z] = s.p(at);
  const white = paint("#f0efea", 0.7);
  m.at(x, 0, z, turn, () => {
    m.box([0, 3.9, 0], [20, 0.7, 10], white);
    for (const u of [-9.4, -4.7, 0, 4.7, 9.4])
      for (const v of [-4.4, 4.4]) m.box([u, 0, v], [0.9, 3.9, 0.9], white);
    m.box(
      [1.5, 0, -1],
      [14, 3.7, 6],
      washed("#d8d2c4", "#ffd9a0", 1, {
        at: 0,
        foot: true,
        fall: 6,
        w: 2,
        h: 3.7,
      }),
    );
    m.box([1.5, 3.82, 0], [18, 0.06, 9], lamp("#ffe0b0", 0.6));
  });
  m.solid(
    s.ring([
      ...run(LONG - 48, LONG - 9, 5.2, 6),
      ...run(LONG - 48, LONG - 9, 6.4, 6).reverse(),
    ]),
    0,
    1.7,
    green,
    green,
  );
  for (let t = 4; t < 44; t += 5.6) {
    const [u, v] = s.p(beside(LONG - 44 + t, 4.2).at);
    fanPalm(m, [u, 0, v], 7.4 + 1.4 * Math.sin(t), t);
  }
  return s.build(240);
}
