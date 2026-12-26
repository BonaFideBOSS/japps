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
export const COAL = paint("#66686e", 0.1);
const CAP = paint("#6a6c71", 0.08);
const LID = paint("#b0aea8");
const FRAME = { frame: "#e9eae7", glass: "#3f5a5c", bar: 0.07, depth: 0.08 };
/** Doors of the loggias: dark rooms behind white frames. */
const DOORS = { frame: "#dfe0dc", glass: "#1b2426", bar: 0.06, depth: 0.05 };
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
    m.box([mid, y - 0.8, z - 1.81], [q - p, OPEN + 0.9, 0.06], SOFFIT);
    // Two rooms to a flat, a wall between them.
    glazed(m, [p + 0.3, mid - 0.3, y - 0.72, y + 1.8], z - 1.76, [4, 1], DOORS);
    glazed(m, [mid + 0.3, q - 0.3, y - 0.72, y + 1.8], z - 1.76, [4, 1], DOORS);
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

/** What one end of the house is made of, at the side of positive x, front first. */
interface End {
  /** White walls behind it all. */
  core: Point[];
  /** Balconies one over the other: the line of their rails. */
  stacks: Point[][];
  /** Tall fields of black glass in the end wall, from z to z. */
  strips: Point[];
  /** Windows behind the balconies: which wall of the core, from where to where. */
  rooms: [wall: number, from: number, to: number][];
}
const NORTH_END: End = {
  core: [
    [HALF - 0.4, -1.5],
    [HALF + 2, -2.3],
    [HALF + 3.9, -4.3],
    [HALF + 3.9, -DEEP + 0.2],
    [HALF - 0.4, -DEEP + 0.2],
  ],
  stacks: [
    [
      [HALF, 0],
      [HALF + 2.5, -0.9],
      [HALF + 5.1, -3.5],
      [HALF + 5.1, -5.7],
      [HALF + 3.9, -5.7],
    ],
    [
      [HALF + 3.9, -9.7],
      [HALF + 5.7, -9.8],
      [HALF + 6.2, -10.1],
      [HALF + 6.4, -10.7],
      [HALF + 6.4, -16.7],
      [HALF + 6.2, -17.3],
      [HALF + 5.7, -17.6],
      [HALF + 3.9, -17.7],
    ],
  ],
  strips: [
    [-9.5, -5.9],
    [-19.6, -17.9],
  ],
  rooms: [
    [0, 0.5, 2.4],
    [1, 0.3, 2.5],
    [2, 6.2, 12.6],
  ],
};
/** Seen from the south the balconies break in sharp kinks, nothing stands out far. */
const SOUTH_END: End = {
  core: [
    [HALF - 0.4, -1.5],
    [HALF + 1, -2.4],
    [HALF + 1.5, -4.4],
    [HALF + 1.5, -DEEP + 0.2],
    [HALF - 0.4, -DEEP + 0.2],
  ],
  stacks: [
    [
      [HALF, 0],
      [HALF + 1.6, -0.8],
      [HALF + 2.8, -3.3],
      [HALF + 2.8, -7.6],
      [HALF + 1.5, -9.2],
    ],
    [
      [HALF + 1.5, -12],
      [HALF + 2.8, -13.4],
      [HALF + 2.8, -18.4],
      [HALF + 1.5, -20],
    ],
  ],
  strips: [[-11.8, -9.4]],
  rooms: [
    [1, 0.2, 1.8],
    [2, 0.6, 4.4],
    [2, 9.4, 14.6],
  ],
};

/** End of the house: balconies with solid rails, black glass between them. */
function nose(m: Street, s: 1 | -1) {
  const { core, stacks, strips, rooms } = s > 0 ? SOUTH_END : NORTH_END;
  const turned = (path: Point[]): Point[] =>
    s > 0 ? path : path.map(([x, z]): Point => [-x, z]).reverse();
  const [bands, wall] = [new Faces(), new Faces()];
  wall.band(turned(core), FOOT, TOP);
  m.plate(
    { y: TOP - 0.05, p: [[s * (HALF - 1), -1.4], ...turned(core)] as Point[] },
    LID,
  );
  for (const stack of stacks) {
    const path = turned(stack);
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
  }
  bands.into(m, WHITE, SOFFIT);
  wall.into(m, WHITE);
  // Black glass over all storeys in a net of thin bars.
  const end = core[2][0] + 0.06;
  for (const [z0, z1] of strips) {
    const [a, b] = turned([
      [end, z1],
      [end, z0],
    ]);
    m.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      const w = z1 - z0;
      m.box(
        [w / 2, SILL - 0.7, 0],
        [w, TOP - SILL - 0.7, 0.1],
        paint("#26282b"),
      );
      glazed(
        m,
        [0.15, w - 0.15, SILL - 0.55, TOP - 1.55],
        0.06,
        [Math.max(Math.round(w / 1.1), 1), FLOORS * 3],
        { frame: "#8d9092", glass: "#121719", bar: 0.05, depth: 0.03 },
      );
    });
  }
  for (const [i, from, to] of rooms) {
    const l = Math.hypot(
      core[i + 1][0] - core[i][0],
      core[i + 1][1] - core[i][1],
    );
    const [a, b] = turned([core[i], core[i + 1]]);
    const [p, q] = s > 0 ? [from, to] : [l - to, l - from];
    m.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      for (const k of count(0, FLOORS - 1))
        glazed(
          m,
          [p, q, SILL + F * k - 0.75, SILL + F * k + 1.75],
          0.05,
          [Math.max(Math.round((q - p) / 0.85), 2), 1],
          DOORS,
        );
    });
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
