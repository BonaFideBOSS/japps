// Address Downtown, 63 floors and 302 m to the tip of its mast: a long tower of
// silver panels and curved balconies, its shoulders stepping in twice, under an
// upright blade that falls away in one curve towards Old Town.
import type { Finish, Model } from "./coat";
import { facade, finned, lamp, metal, paint, panels, type Vec } from "./coat";
import type { Point } from "./kit";
import { flat, groundAt, placed } from "./lake-kit";

/** Outline of the tower as mapped, metres from the Burj Khalifa. */
const PLAN: Point[] = [
  [469.8, 307.5],
  [467.7, 306.3],
  [464.9, 306.7],
  [458.7, 310.9],
  [451.6, 318.2],
  [444.9, 325.5],
  [440.3, 331.5],
  [436.9, 340.1],
  [433.3, 357.1],
  [430.5, 366.1],
  [431.5, 373.2],
  [435.3, 379.4],
  [441.1, 383.8],
  [449.3, 386.6],
  [455.7, 386.3],
  [462.2, 381.8],
  [469.1, 371.2],
  [474.6, 359.5],
  [477.3, 348.9],
  [477.8, 339.4],
  [477, 332.3],
  [474.8, 322.6],
  [472.7, 314.2],
];
export const TOWER_AT: Point = [454, 347];
/** From the end at the mall to the end at Old Town, and out to the lake. */
const [START, END]: Point[] = [
  [468.5, 306],
  [444.5, 386],
];
const LONG = Math.hypot(END[0] - START[0], END[1] - START[1]);
const T: Point = [(END[0] - START[0]) / LONG, (END[1] - START[1]) / LONG];
const LAKE: Point = [-T[1], T[0]];
/** Point `u` metres along the tower and `v` towards the lake. */
export const along = (u: number, v: number): Point => [
  START[0] + T[0] * u + LAKE[0] * v,
  START[1] + T[1] * u + LAKE[1] * v,
];
const local = ([x, z]: Point): Point => [
  (x - START[0]) * T[0] + (z - START[1]) * T[1],
  (x - START[0]) * LAKE[0] + (z - START[1]) * LAKE[1],
];
const FLOOR = 3.5;
const SILVER: Finish = facade("#cfd6da", "#53748a", {
  pane: 2.05,
  storey: FLOOR,
  band: 0.36,
  pier: 0.42,
  depth: 0.18,
});
const DECKS = finned("#dfe5e8", "#3f5f70", 3.2, FLOOR);
const SHELL = metal("#d9dee1", 0.35);
const RIM = paint("#5d6468", 0.3);
const WHITE = lamp("#f3f4ff", 0.75);

/** The plan drawn in from both ends (u) and from both faces (v). */
const scaled = (u0: number, u1: number, v: number): Point[] =>
  PLAN.map((p) => {
    const [a, b] = local(p);
    return along(u0 + (a / LONG) * (u1 - u0), (b - 1) * v + 1);
  });
/** How far the face towards the lake (1) or the town (-1) lies out at `u`. */
function face(ring: Point[], u: number, side: 1 | -1) {
  let best = 0;
  ring.forEach((p, i) => {
    const [a, b] = [local(p), local(ring[(i + 1) % ring.length])];
    if ((a[0] - u) * (b[0] - u) > 0 || a[0] === b[0]) return;
    const v = a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]);
    if (v * side > best * side) best = v;
  });
  return best;
}

/** One column of balconies bowed out of a face, with its lines of light. */
function bow(
  m: Model,
  ring: Point[],
  [u0, u1, y0, y1]: number[],
  side: 1 | -1,
  out: number,
) {
  const n = 6;
  const at = (t: number, more = 0): Point => {
    const u = u0 + (u1 - u0) * t;
    const v = face(ring, Math.min(Math.max(u, 0.6), LONG - 0.6), side);
    return along(u, v + side * (out * Math.sin(Math.PI * t) ** 0.6 + more));
  };
  m.sheet(
    n,
    1,
    (s, v) => {
      const [x, z] = at(side > 0 ? 1 - s : s);
      return [x, y0 + (y1 - y0) * v, z];
    },
    DECKS,
  );
  m.plate(
    { y: y1, p: Array.from({ length: n + 1 }, (_, i) => at(i / n)) },
    SHELL,
  );
  // A thin white line on the edge of every slab.
  const order = side > 0 ? [1, 0.5, 0] : [0, 0.5, 1];
  for (let y = Math.ceil(y0 / FLOOR) * FLOOR; y < y1; y += FLOOR)
    for (let k = 0; k < 2; k++) {
      const [p, q] = [at(order[k], 0.08), at(order[k + 1], 0.08)];
      flat(
        m,
        [
          [p[0], y + 0.12, p[1]],
          [q[0], y + 0.12, q[1]],
          [q[0], y + 0.42, q[1]],
          [p[0], y + 0.42, p[1]],
        ],
        WHITE,
      );
    }
}

export function addressDowntown() {
  return placed(TOWER_AT, 900, (m) => {
    const ground = groundAt(...TOWER_AT);
    const body = PLAN;
    const upper = scaled(4.5, 75, 0.92);
    const drum = scaled(13, 59, 0.8);
    m.tower(
      [
        { y: ground, p: body },
        { y: 166, p: body },
      ],
      SILVER,
      SHELL,
    );
    m.tower(
      [
        { y: 166, p: upper },
        { y: 207, p: upper },
      ],
      SILVER,
      SHELL,
    );
    m.tower(
      [
        { y: 207, p: drum },
        { y: 229, p: drum },
      ],
      finned("#cfd8dd", "#4f7890", 2.4, 4.4),
      SHELL,
    );
    // Dark visors close every step.
    const visor = (ring: Point[], y: number, out: number) => {
      const wide = ring.map((p): Point => {
        const [u, v] = local(p);
        const [c, w] = [LONG / 2, 1];
        return along(
          c + (u - c) * (1 + out / 40),
          w + (v - w) * (1 + out / 17),
        );
      });
      m.tower(
        [
          { y: y - 0.5, p: ring },
          { y, p: wide },
          { y: y + 0.6, p: wide },
        ],
        RIM,
        RIM,
      );
    };
    visor(body, 166, 1.8);
    visor(upper, 207, 1.6);
    visor(drum, 229, 2.2);
    for (const side of [1, -1] as const) {
      for (const [a, b] of [
        [1.2, 17],
        [34, 46],
        [68, LONG - 1.4],
      ])
        bow(m, body, [a, b, 44, 166], side, 2.2);
      for (const [a, b] of [
        [6, 20],
        [33, 45],
        [60, 74],
      ])
        bow(m, upper, [a, b, 167, 207], side, 1.6);
    }
    // One line of gold light climbs the middle of the long faces.
    for (const side of [1, -1] as const) {
      const at = (ring: Point[], y: number): Vec => {
        const [x, z] = along(40, face(ring, 40, side) + side * 2.4);
        return [x, y, z];
      };
      m.bar([at(body, 42), at(body, 168)], 0.22, lamp("#ffd98a", 0.7), 4);
      m.bar([at(upper, 168), at(upper, 209)], 0.22, lamp("#ffd98a", 0.7), 4);
    }
    // The blade: upright at the mast, then one long fall to the shoulder.
    const edge: Point[] = [
      [75, 168],
      [75, 190],
      [73.5, 205],
      [70, 219],
      [64, 232],
      [56, 243],
      [47, 250.5],
      [37, 255],
      [28, 256.6],
      [23, 256.6],
      [23, 168],
    ];
    for (const [side, v] of [
      [1, 1.3],
      [-1, -1.3],
    ])
      flat(
        m,
        (side > 0 ? edge : [...edge].reverse()).map(([u, y]): Vec => {
          const [x, z] = along(u, v);
          return [x, y, z];
        }),
        BLADE,
      );
    edge.slice(1).forEach(([u, y], i) => {
      const [a, b] = [edge[i], [u, y]].map(([s, h]) =>
        [1.3, -1.3].map((v): Vec => {
          const [x, z] = along(s, v);
          return [x, h, z];
        }),
      );
      flat(m, [a[0], b[0], b[1], a[1]], WHITE);
    });
    const mast = (y: number): Vec => {
      const [x, z] = along(24.5, 0);
      return [x, y, z];
    };
    m.bar([mast(229), mast(272)], 0.85, SHELL, 8, 0.55);
    m.bar([mast(272), mast(302)], 0.45, SHELL, 6, 0.12);
    m.box(mast(301.8), [0.5, 0.6, 0.5], lamp("#ff5038", 1));
  });
}
const BLADE = panels("#d3d9dc", 6, 3.5, 0, 0.55);
