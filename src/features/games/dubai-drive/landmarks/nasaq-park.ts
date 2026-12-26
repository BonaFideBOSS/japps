// Marina Park on Al Seba Street: seven storeys in white and charcoal, balconies
// with green panes, folded ends, the clinic VLCC behind a garden wall. Measured on
// its front laid flat from photographs from the street, December 2026: s and h are
// places on that flat picture, X and Y turn them into metres of the house.
import { lamp, metal, paint, type Vec, weave } from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  GREEN,
  glassRail,
  glazed,
  type Hole,
  lining,
  near,
  pierced,
  type Street,
  spot,
} from "./nasaq-kit";
import { ground, yard } from "./nasaq-park-low";
import { faces } from "./street-shapes";
import { letters } from "./street-signs";

/** Metres to a unit of the flat picture, and the pavement on it. */
export const K = 1.23;
const LOW = 1.2;
/** Where the middle of the house lies on the flat picture. */
const MID = 9.98;
export const X = (s: number) => (s - MID) * K;
export const Y = (h: number) => h * K + LOW;
const F = 3.19 * K;
const FLOORS = 5;
/** Foot of the lowest opening, its height, and the solid front below the next. */
export const SILL = Y(3.6);
const OPEN = 1.88 * K;
export const FOOT = Y(2.15);
const TOP = Y(20.5);
const HIGH = Y(21.95);
export const PARK_LONG = 74.4;
export const DEEP = 21.3;
/** Half of the straight part of the house. */
export const HALF = 26.02 * K;

export const WHITE = paint("#e4e4e1", 0.14);
const SOFFIT = paint("#cfcdc6", 0.08);
export const COAL = paint("#7a7d82", 0.1);
const CAP = paint("#9a9c9f", 0.08);
const LID = paint("#b0aea8");
const FRAME = { frame: "#e9eae7", glass: "#3f5a5c", bar: 0.07, depth: 0.08 };
export const RAIL = metal("#cfd6d6", 0.08);
export const LACE = weave("#8b8d92", "#4b4d53", 0.13);

/** Two panes over two, the lower ones split elsewhere, as all windows here. */
function casement(m: Street, [a, b, y0, y1]: Hole, z: number) {
  const cut = y0 + (y1 - y0) * 0.36;
  glazed(m, [a, b, cut, y1], z, [3, 1], FRAME);
  glazed(m, [a, b, y0, cut], z, [2, 1], FRAME);
}

/** Dark cornice on a charcoal bay, a row of small pyramids below it. */
function crown(
  m: Street,
  [a, b]: Point,
  z: number,
  deep: number,
  stones: number,
) {
  const mid = (a + b) / 2;
  m.box([mid, HIGH - 0.02, z - deep / 2], [b - a + 0.5, 0.2, deep + 0.5], COAL);
  m.box(
    [mid, HIGH + 0.18, z - deep / 2],
    [b - a + 1.05, 0.26, deep + 1.05],
    COAL,
  );
  m.box(
    [mid, HIGH + 0.44, z - deep / 2],
    [b - a + 1.15, 0.05, deep + 1.15],
    CAP,
  );
  const step = 0.9 * K;
  for (const i of count(0, stones - 1)) {
    const x = mid + (i - (stones - 1) / 2) * step;
    pyramid(m, [x, HIGH - 0.85, z + 0.01], 0.5 * K, CAP);
  }
}

/** Flat four-sided pyramid on a wall. */
export function pyramid(m: Street, [x, y, z]: Vec, w: number, look = CAP) {
  const r = w / 2;
  const tip: Vec = [x, y, z + r * 0.62];
  const p: Vec[] = [
    [x - r, y - r, z],
    [x + r, y - r, z],
    [x + r, y + r, z],
    [x - r, y + r, z],
  ];
  near(m, () =>
    faces(
      m,
      count(0, 3).flatMap((i) => [p[i], p[(i + 1) % 4], tip, tip]),
      look,
    ),
  );
}

/** A charcoal bay that stands out, with one window to a storey for each stretch. */
export function bay(
  m: Street,
  [a, b]: Point,
  windows: Point[],
  out: number,
  stones: number,
) {
  const holes = count(0, FLOORS - 1).flatMap((k) =>
    windows.map(
      ([p, q]): Hole => [X(p), X(q), SILL + F * k, SILL + F * k + 1.92 * K],
    ),
  );
  const f = new Faces();
  const [x0, x1] = [X(a), X(b)];
  pierced(f, [x0, x1, FOOT, HIGH], holes, out);
  f.band(
    [
      [x0, -0.4],
      [x0, out],
    ],
    FOOT,
    HIGH,
  ).band(
    [
      [x1, out],
      [x1, -0.4],
    ],
    FOOT,
    HIGH,
  );
  for (const h of holes) lining(f, h, out, out - 0.16);
  f.into(m, COAL);
  for (const h of holes) {
    casement(m, h, out - 0.15);
    // Dark lintel that throws a shade.
    m.box(
      [(h[0] + h[1]) / 2, h[3], out + 0.03],
      [h[1] - h[0] + 0.12, 0.09, 0.1],
      COAL,
    );
  }
  m.plate(
    {
      y: FOOT,
      p: [
        [x0, out],
        [x0, -0.4],
        [x1, -0.4],
        [x1, out],
      ],
    },
    SOFFIT,
  );
  crown(m, [x0, x1], out, 2.2, stones);
  chest(m, [x0, x1], [TOP - 0.4, HIGH], [out - 2.2, out - 0.02], COAL);
}

/** Recess between two bays: narrow balconies with a dark front. */
function notch(m: Street, [a, b]: Point) {
  const [x0, x1] = [X(a), X(b)];
  const holes = count(0, FLOORS - 1).map(
    (k): Hole => [x0, x1, SILL + F * k, SILL + F * k + OPEN],
  );
  pierced(new Faces(), [x0, x1, FOOT, TOP + 0.3], holes, 0.06).into(m, COAL);
  const inside = new Faces();
  for (const h of holes)
    lining(inside, [h[0], h[1], h[2] - 0.75, h[3]], 0.05, -1.5);
  inside.into(m, WHITE);
  for (const [p, q, y] of holes) {
    const w = q - p;
    m.box([(p + q) / 2, y - 0.8, -1.56], [w, OPEN + 0.9, 0.06], SOFFIT);
    glazed(
      m,
      [p + w * 0.22, q - 0.06, y - 0.72, y + 1.28],
      -1.51,
      [3, 1],
      FRAME,
    );
    glassRail(
      m,
      [
        [p, 0],
        [q, 0],
      ],
      y - 0.02,
      { high: 0.78 * K, gap: 0.03, tone: GREEN, rail: RAIL },
    );
  }
  m.box([(x0 + x1) / 2, TOP + 0.3, -0.9], [x1 - x0, 0.1, 2.1], CAP);
}

/** White stretch with two wide balconies to a storey. */
function loggias(m: Street, [a, b]: Point, openings: Point[], z = 0) {
  const [x0, x1] = [X(a), X(b)];
  const holes = count(0, FLOORS - 1).flatMap((k) =>
    openings.map(
      ([p, q]): Hole => [X(p), X(q), SILL + F * k, SILL + F * k + OPEN],
    ),
  );
  pierced(new Faces(), [x0, x1, Y(3.55) - 1.32 * K, TOP], holes, z).into(
    m,
    WHITE,
  );
  m.box([(x0 + x1) / 2, TOP, z - 0.18], [x1 - x0, 0.09, 0.5], CAP);
  const inside = new Faces();
  for (const h of holes)
    lining(inside, [h[0], h[1], h[2] - 0.75, h[3]], z - 0.01, z - 1.75);
  inside.into(m, SOFFIT);
  holes.forEach(([p, q, y], i) => {
    const mid = (p + q) / 2;
    m.box([mid, y - 0.8, z - 1.81], [q - p, OPEN + 0.9, 0.06], WHITE);
    // Two rooms to a flat, a wall between them.
    glazed(
      m,
      [p + 0.25, mid - 0.25, y - 0.72, y + 1.32],
      z - 1.76,
      [4, 1],
      FRAME,
    );
    glazed(
      m,
      [mid + 0.25, q - 0.25, y - 0.72, y + 1.32],
      z - 1.76,
      [4, 1],
      FRAME,
    );
    m.box([mid, y - 0.7, z - 1.2], [0.14, OPEN + 0.7, 1.1], WHITE);
    glassRail(
      m,
      [
        [p, z - 0.1],
        [q, z - 0.1],
      ],
      y - 0.02,
      { high: 0.74 * K, gap: 0.03, tone: GREEN, rail: RAIL },
    );
    near(m, () =>
      spot(m, [mid, y + OPEN - 0.02, z - 0.9], 0.12, lamp("#fff2d8", 0.6)),
    );
    if (i % 5 === 2)
      near(m, () =>
        m.box([q - 0.9, y - 0.72, z - 0.7], [0.5, 0.7, 0.5], paint("#8d7f6c")),
      );
  });
}

/** The folded end of the house: balconies that bend round it, walls behind. */
function nose(m: Street, s: 1 | -1) {
  const reach = PARK_LONG / 2 - HALF;
  const half: Point[] = [
    [HALF, 0],
    [HALF + reach * 0.42, -0.5],
    [HALF + reach * 0.62, -2.1],
    [HALF + reach * 0.86, -3.6],
    [HALF + reach, -6.4],
    [HALF + reach, -DEEP / 2],
  ];
  const ring = [
    ...half,
    ...half
      .slice(0, -1)
      .reverse()
      .map(([x, z]): Point => [x, -DEEP - z]),
  ];
  const path: Point[] =
    s > 0 ? ring : ring.map(([x, z]): Point => [-x, z]).reverse();
  const inner = path.map(([x, z]): Point => {
    const mid: Point = [s * HALF, -DEEP / 2];
    const l = Math.hypot(x - mid[0], z - mid[1]);
    const k =
      Math.abs(z) < 0.01 || Math.abs(z + DEEP) < 0.01
        ? 1
        : Math.max(l - 1.7, 0) / l;
    return [mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k];
  });
  const bands = new Faces();
  const wall = new Faces();
  wall.band(inner, FOOT, TOP);
  for (const k of count(0, FLOORS)) {
    const y0 = k ? SILL + F * (k - 1) + OPEN : FOOT;
    const y1 = k < FLOORS ? SILL + F * k : TOP;
    bands.slab(path, y0, y1, true, y0 + 0.18);
    if (k < FLOORS)
      glassRail(m, path, y1 - 0.02, {
        high: 0.74 * K,
        gap: 0.03,
        tone: GREEN,
        rail: RAIL,
      });
  }
  bands.into(m, WHITE, SOFFIT);
  wall.into(m, SOFFIT);
  m.plate({ y: TOP - 0.05, p: path }, LID);
  // Windows and thin columns behind the balconies.
  for (const k of count(0, FLOORS - 1))
    for (let i = 1; i < inner.length; i++) {
      const [a, b] = [inner[i - 1], inner[i]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1.6) continue;
      m.at(
        a[0],
        SILL + F * k - 0.75,
        a[1],
        Math.atan2(a[1] - b[1], b[0] - a[0]),
        () =>
          glazed(
            m,
            [0.3, l - 0.3, 0, 2.1],
            0.05,
            [Math.max(Math.round(l / 0.8), 2), 1],
            FRAME,
          ),
      );
    }
  for (const i of [2, 3, 7, 8]) {
    const [x, z] = path[i];
    m.box(
      [x - s * 0.35, FOOT, z + (z < -DEEP / 2 ? 0.35 : -0.35)],
      [0.42, TOP - FOOT - 1, 0.42],
      WHITE,
    );
  }
}

/** The back in the same rhythm, plainer. */
function rear(m: Street) {
  m.at(0, 0, -DEEP, Math.PI, () => {
    const flipped = (a: number, b: number): Point => [2 * MID - b, 2 * MID - a];
    for (const [a, b, p] of [
      [
        -6.35,
        5.9,
        [
          [-6.2, -0.5],
          [0.2, 5.8],
        ],
      ],
      [
        13.45,
        25.7,
        [
          [13.5, 19.15],
          [19.9, 25.5],
        ],
      ],
    ] as [number, number, Point[]][])
      loggias(m, flipped(a, b), p.map(([u, v]) => flipped(u, v)).reverse());
    for (const [a, b, w] of [
      [-16.05, -12.2, [[-15.35, -13.1]]],
      [-10.1, -6.35, [[-9.3, -7]]],
      [
        5.9,
        13.45,
        [
          [6.45, 8.95],
          [10.25, 12.75],
        ],
      ],
      [25.7, 29.6, [[26.45, 28.65]]],
      [32.1, 36, [[33, 35.15]]],
    ] as [number, number, Point[]][])
      bay(
        m,
        flipped(a, b),
        w.map(([u, v]) => flipped(u, v)),
        0.5,
        w.length > 1 ? 8 : 4,
      );
    for (const [a, b] of [
      [-12.2, -10.1],
      [29.6, 32.1],
    ])
      notch(m, flipped(a, b));
  });
}

export function park(m: Street) {
  // The body behind all fronts.
  chest(m, [-HALF, HALF], [FOOT, TOP - 0.3], [-DEEP + 1.9, -1.9], SOFFIT);
  chest(m, [-HALF - 2, HALF + 2], [FOOT, TOP - 0.4], [-DEEP + 5, -5], SOFFIT);
  m.plate(
    {
      y: TOP - 0.28,
      p: [
        [-HALF, 0],
        [HALF, 0],
        [HALF, -DEEP],
        [-HALF, -DEEP],
      ],
    },
    LID,
  );
  for (const [a, b, w] of [
    [-16.05, -12.2, [[-15.35, -13.1]]],
    [-10.1, -6.35, [[-9.3, -7]]],
    [
      5.9,
      13.45,
      [
        [6.45, 8.95],
        [10.25, 12.75],
      ],
    ],
    [25.7, 29.6, [[26.45, 28.65]]],
    [32.1, 36, [[33, 35.15]]],
  ] as [number, number, Point[]][])
    bay(m, [a, b], w, 0.5, w.length > 1 ? 8 : 4);
  for (const [a, b] of [
    [-12.2, -10.1],
    [29.6, 32.1],
  ] as Point[])
    notch(m, [a, b]);
  loggias(
    m,
    [-6.35, 5.9],
    [
      [-6.2, -0.5],
      [0.2, 5.8],
    ],
  );
  loggias(
    m,
    [13.45, 25.7],
    [
      [13.5, 19.15],
      [19.9, 25.5],
    ],
  );
  rear(m);
  nose(m, 1);
  nose(m, -1);
  ground(m);
  yard(m);
  letters(m, "Marina Park", [X(9.75), Y(2.82), 0.5], 0, {
    high: 0.52,
    wide: 4.9 * K,
    font: "hand",
    color: "#f3f3ef",
    side: "#b9bbbb",
    deep: 0.07,
    light: "back",
    glow: "#ffffff",
  });
  letters(m, "مارينا بارك", [X(9.75), Y(6.15), 0.5], 0, {
    high: 0.5,
    wide: 4.3 * K,
    font: "bold",
    color: "#f3f3ef",
    side: "#b9bbbb",
    deep: 0.07,
    light: "back",
    glow: "#ffffff",
  });
  for (const [x, z, w, h, d] of [
    [-14, -11, 7, 2.6, 6],
    [12, -10, 8, 2.8, 6],
  ])
    m.box([x, TOP - 0.3, z], [w, h, d], WHITE);
}
