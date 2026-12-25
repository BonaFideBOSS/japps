// Marina Park on Al Seba Street: seven storeys in white and charcoal, balconies
// with green panes, folded ends, the clinic VLCC behind a garden wall. Measured on
// its front laid flat from photographs from the street, December 2026: s and h are
// places on that flat picture, X and Y turn them into metres of the house.
import { lamp, louvres, metal, paint, stone, type Vec, weave } from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  GREEN,
  glassRail,
  glazed,
  globe,
  type Hole,
  lining,
  near,
  pierced,
  rod,
  type Street,
} from "./nasaq-kit";
import { shopFront } from "./shop-front";
import { plant, potted } from "./street-green";
import { shade } from "./street-kit";
import { faces } from "./street-shapes";
import { board, letters, picture } from "./street-signs";

/** Metres to a unit of the flat picture, and the pavement on it. */
const K = 1.23;
const LOW = 1.2;
/** Where the middle of the house lies on the flat picture. */
const MID = 9.98;
const X = (s: number) => (s - MID) * K;
const Y = (h: number) => h * K + LOW;
const F = 3.19 * K;
const FLOORS = 5;
/** Foot of the lowest opening, its height, and the solid front below the next. */
const SILL = Y(3.6);
const OPEN = 1.88 * K;
const FOOT = Y(2.15);
const TOP = Y(20.5);
const HIGH = Y(21.95);
export const PARK_LONG = 74.4;
const DEEP = 21.3;
/** Half of the straight part of the house. */
const HALF = 26.02 * K;

const WHITE = paint("#e4e4e1", 0.14);
const SOFFIT = paint("#cfcdc6", 0.08);
const COAL = paint("#7a7d82", 0.1);
const CAP = paint("#9a9c9f", 0.08);
const LID = paint("#b0aea8");
const FRAME = { frame: "#e9eae7", glass: "#3f5a5c", bar: 0.07, depth: 0.08 };
const RAIL = metal("#cfd6d6", 0.08);
const LACE = weave("#8b8d92", "#4b4d53", 0.13);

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
function pyramid(m: Street, [x, y, z]: Vec, w: number, look = CAP) {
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
function bay(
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
      m.box(
        [mid, y + OPEN - 0.04, z - 0.9],
        [0.24, 0.04, 0.24],
        lamp("#fff2d8", 0.6),
      ),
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

/** Ground floor: the clinic behind printed panes, open car park, way to it. */
function ground(m: Street) {
  const dark = paint("#34332f");
  const [L, R] = [-HALF, HALF];
  // Under the left bays the cars stand between columns.
  chest(m, [L, X(-9.9)], [-0.4, FOOT], [-DEEP + 1, -6], dark);
  for (const s of [-15.7, -12.7, -9.9])
    chest(m, [X(s) - 0.35, X(s) + 0.35], [-0.4, FOOT], [-1, -0.3], WHITE);
  chest(m, [X(-9.9), X(-3.4)], [-0.4, FOOT], [-DEEP, -0.9], WHITE);
  glazed(m, [X(-9.4), X(-3.7), FOOT - 0.62, FOOT - 0.12], -0.88, [5, 1], {
    frame: "#d8d9d6",
    glass: "#2c3a3a",
    bar: 0.09,
  });
  // The clinic: white film with faces and words, an orange strip above.
  const deck = 0.7;
  chest(m, [X(-3.4), X(16.5)], [-0.4, deck], [-1.6, 3.5], paint("#a9a59c"));
  chest(m, [X(-3.4), X(16.5)], [deck, FOOT], [-DEEP, -1.6], WHITE);
  const film = paint("#eceae5", 0.4);
  const orange = paint("#c9502d", 0.35);
  const words = [
    "Slimming",
    "Dermatology",
    "Laser",
    "Beauty",
    "Dermatology",
    "Slimming",
    "Beauty",
    "Laser",
    "Loss",
    "Anti-Ageing",
    "Sculpting",
    "Skincare",
  ];
  const [f0, f1] = [X(-3.3), X(15.8)];
  const n = 12;
  const w = (f1 - f0) / n;
  for (const i of count(0, n - 1)) {
    const x = f0 + (i + 0.5) * w;
    if (i === 6 || i === 10) {
      shopFront(m, [x, deck, -1.58], 0, w - 0.1, {
        trade: "lobby",
        high: FOOT - deck - 0.4,
        bay: 2,
        doors: [0],
        frame: "#c9ccca",
        seed: i,
      });
    } else {
      m.box([x, deck, -1.55], [w - 0.05, FOOT - deck - 0.42, 0.05], film);
      near(m, () => {
        if (i % 3 === 1)
          picture(m, [x, deck + 1.05, -1.52], 0, {
            w: w * 0.9,
            h: 1.5,
            seed: 3.1 + i * 2,
            colors: ["#efe6df", "#7a4a3c"],
            glow: 0.3,
          });
        else m.box([x, deck + 1.3, -1.52], [w * 0.86, 0.26, 0.01], orange);
      });
    }
    m.box([x, FOOT - 0.42, -1.52], [w - 0.03, 0.34, 0.08], orange);
    near(m, () =>
      letters(
        m,
        i === 0 || i === 6 || i === 10 ? "VLCC" : words[i],
        [x, FOOT - 0.25, -1.47],
        0,
        {
          high: 0.17,
          font: "serif",
          color: i === 0 || i === 6 || i === 10 ? "#3b3533" : "#f6ece6",
        },
      ),
    );
  }
  letters(m, "Beautiful You.", [X(-1.7), deck + 1.62, -1.515], 0, {
    high: 0.2,
    font: "serif",
    color: "#8d8580",
  });
  letters(m, "Delivered By Science.", [X(0.4), deck + 1.1, -1.515], 0, {
    high: 0.18,
    font: "serif",
    color: "#8d8580",
  });
  chest(m, [X(9.1), X(10.1)], [-0.4, FOOT], [-1.4, 0.1], WHITE);
  // Board of the clinic over it.
  board(m, [(X(-3.5) + X(5.85)) / 2, Y(2.9), 0.02], 0, {
    w: X(5.85) - X(-3.5),
    h: 1.5 * K,
    deep: 0.28,
    color: "#d2532c",
    rim: "#eceae6",
    lit: true,
  });
  m.at((X(-3.5) + X(5.85)) / 2, Y(2.9), 0.3, 0, () => {
    m.box([0, -0.79, 0.004], [9.7, 0.24, 0.008], paint("#e6e4df", 0.4));
    letters(m, "VLCC", [-2.35, 0.22, 0], 0, {
      high: 0.56,
      wide: 3.7,
      font: "serif",
      weight: 600,
      color: "#f6f1ec",
      light: "front",
      strong: 0.6,
    });
    letters(m, "في إل سي سي", [2.35, 0.2, 0], 0, {
      high: 0.56,
      wide: 3.4,
      font: "bold",
      color: "#f6f1ec",
      light: "front",
      strong: 0.6,
    });
    letters(m, "SLIMMING | BEAUTY | DERMAT | LASER", [-2.35, -0.36, 0], 0, {
      high: 0.14,
      wide: 3.7,
      font: "serif",
      color: "#f6f1ec",
    });
    letters(m, "التنحيف | الجمال | الجلدية | الليزر", [2.35, -0.36, 0], 0, {
      high: 0.14,
      wide: 3.4,
      color: "#f6f1ec",
    });
  });
  // White canopy with seven pyramids over the way in.
  chest(m, [X(13.45), X(25.7)], [Y(2.3), SILL], [-1, 0.5], WHITE);
  for (const i of count(0, 6))
    pyramid(m, [X(16.45 + i * 1.02), Y(3), 0.51], 0.54);
  chest(m, [X(16.5), X(22.6)], [-0.4, FOOT], [-DEEP, -4], paint("#4b3c30"));
  chest(m, [X(16.4), X(16.6)], [-0.4, FOOT], [-4, 0], WHITE);
  chest(m, [X(22.6), R], [-0.4, FOOT], [-DEEP, 0], WHITE);
  near(m, () => {
    for (const y of [0.5, 1])
      rod(
        m,
        [X(18.4), y + 0.8, -0.2, X(22), y, 1.4],
        0.025,
        metal("#c9b06a"),
        5,
      );
    for (const i of count(0, 4))
      rod(
        m,
        [
          X(18.4 + i * 0.9),
          0,
          -0.2 + i * 0.4,
          X(18.4 + i * 0.9),
          1.8 - i * 0.2,
          -0.2 + i * 0.4,
        ],
        0.02,
        metal("#c9b06a"),
        4,
      );
  });
}

/** Garden wall towards the street: white, lattice or glass above, dark piers. */
function yard(m: Street) {
  const z = 4.2;
  const at = (s: number) => X(s);
  const pier = (x: number, high: number, ball: boolean) => {
    m.box([x, -0.3, z], [0.62, high + 0.3, 0.5], COAL);
    m.box([x, high, z], [0.86, 0.14, 0.72], COAL);
    m.box([x, high + 0.14, z], [0.72, 0.1, 0.6], COAL);
    if (ball)
      globe(
        m,
        [x, high + 0.24, z],
        0.12,
        lamp("#fff4dc", 0.8),
        paint("#e8e6df", 0.1),
      );
    else
      near(m, () =>
        plant(m, [x, high + 0.2, z], "grass", {
          wide: 0.5,
          high: 0.35,
          seed: x,
        }),
      );
    shade(m, [x, 0, z], 0.62, 0.5, 0, { dark: 0.4 });
  };
  const run = (a: number, b: number, kind: "lace" | "glass") => {
    const [x0, x1] = [at(a), at(b)];
    chest(
      m,
      [x0, x1],
      [-0.3, kind === "lace" ? 1.98 : 1.55],
      [z - 0.12, z + 0.1],
      WHITE,
    );
    if (kind === "lace") {
      chest(m, [x0, x1], [1.98, 2.5], [z - 0.07, z + 0.05], LACE);
      chest(m, [x0, x1], [2.5, 2.57], [z - 0.1, z + 0.08], COAL);
    } else
      glassRail(
        m,
        [
          [x0, z],
          [x1, z],
        ],
        1.55,
        {
          high: 0.66,
          gap: 0.02,
          tone: GREEN,
          rail: metal("#c9cccd", 0.1),
          posts: 2,
        },
      );
  };
  const left = [-14.9, -11.1, -7.35, -3.85];
  for (let i = 1; i < left.length; i++) run(left[i - 1], left[i], "lace");
  const clinic = [-2.35, -0.15, 3.3, 6.75, 10.2, 13.5, 16.9];
  for (let i = 1; i < clinic.length; i++)
    run(clinic[i - 1], clinic[i], "glass");
  for (const s of left) pier(at(s), 2.72, true);
  for (const [i, s] of clinic.entries()) pier(at(s), 2.3, i % 3 !== 1);
  run(23.7, 28.1, "lace");
  run(29.5, 33.2, "lace");
  for (const s of [23.7, 28.1, 29.5, 33.2]) pier(at(s), 2.5, false);
  // Dark steps to the clinic between the two kinds of wall.
  for (const k of count(0, 3))
    chest(
      m,
      [at(-3.55), at(-2.65)],
      [-0.2, 0.7 - 0.17 * k],
      [z - 0.5 + 0.3 * k, z - 0.2 + 0.3 * k],
      stone("#2d2a29"),
    );
  // Round the northern end the wall runs on in shorter pieces.
  const bend: Point[] = [
    [at(-14.9), z],
    [at(-18.5), z - 1.2],
    [at(-22), z - 4.4],
    [at(-24.4), z - 9],
    [at(-25.2), z - 14],
  ];
  for (let i = 1; i < bend.length; i++) {
    const [a, b] = [bend[i], bend[i - 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    m.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      chest(m, [0, l], [-0.3, 1.98], [-0.1, 0.1], WHITE);
      chest(m, [0, l], [1.98, 2.5], [-0.06, 0.06], LACE);
      m.box([0, -0.3, 0], [0.55, 3, 0.45], COAL);
      m.box([0, 2.7, 0], [0.78, 0.2, 0.66], COAL);
      globe(m, [0, 2.9, 0], 0.12, lamp("#fff4dc", 0.8), paint("#e8e6df", 0.1));
    });
  }
  // Louvred doors of the plant rooms at the other end.
  chest(m, [at(33.2), at(42.3)], [-0.4, SILL], [-DEEP * 0.6, 1.2], WHITE);
  for (const [a, b] of [
    [33.7, 35.2],
    [36, 37.4],
    [39.2, 41.3],
  ])
    for (const e of [0, 1]) {
      const w = (at(b) - at(a)) / 2;
      m.box(
        [at(a) + w * (e + 0.5), 0.1, 1.23],
        [w - 0.05, 2.1, 0.05],
        louvres("#dddcd6", 2, 0.09),
      );
    }
  glassRail(
    m,
    [
      [at(33.2), 1.1],
      [at(42.3), 1.1],
      [at(42.3), -9],
    ],
    SILL,
    { high: 0.8, tone: GREEN, rail: RAIL },
  );
  // Bank machine box and pots at the clinic.
  for (const [s, k] of [
    [1.2, 1],
    [4.8, 2],
    [8.4, 3],
    [11.8, 4],
  ] as Point[])
    potted(m, [at(s), 0.7, 2.9], {
      shape: "tall",
      wide: 0.45,
      high: 0.8,
      color: "#d9d7d1",
      plant: k % 2 ? "areca" : "snake",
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
