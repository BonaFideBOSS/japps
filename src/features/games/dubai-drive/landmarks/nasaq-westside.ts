// Westside Marina, the house that Nasaq Street runs round: a grid of cream pillars and
// parapets on a base of yellow stone, mirror glass with box balconies between the
// wings, a broad flat roof that opens over both long sides. Read off four photographs
// of December 2026 in metres: x from the middle of a front, y from the pavement, z out
// from the grid.
import { lamp, louvres, metal, paint } from "./coat";
import type { Point } from "./kit";
import {
  barRail,
  chest,
  count,
  Faces,
  glassRail,
  glazed,
  type Hole,
  lining,
  near,
  pickets,
  pierced,
  type Street,
  spot,
} from "./nasaq-kit";
import { shade } from "./street-kit";
import { faces } from "./street-shapes";
import { letters } from "./street-signs";

/** Half of the long and of the short side, storeys, foot and head of the wings. */
const HALF = 28.6;
const SHORT = 11.8;
const F = 3.57;
const UNDER = 3.4;
const TOP = 30.8;
/** Glass and stone lie this far behind the grid. */
const BACK = 1.8;
/** Foot of the lowest opening, its height; what is left of a storey is parapet. */
const SILL = 4.33;
const OPEN = 2.7;
const FLOORS = 7;

const CREAM = paint("#dacbad", 0.13);
const CEILING = paint("#b8a88c", 0.08);
const LIGHT = paint("#cfc3aa", 0.1);
const STONE = paint("#c6ac84", 0.12);
const GROOVE = paint("#a88f68", 0.05);
const OCHRE = paint("#bba379", 0.1);
const WHITE = metal("#e3ded2", 0.08);
const PORTAL = paint("#cbc7c0", 0.16);
const DOOR = { frame: "#dcd7ca", glass: "#2b3233", bar: 0.08, depth: 0.05 };
const DEEP = { frame: "#8d8a80", glass: "#22292b", bar: 0.05, depth: 0.05 };
const CLEAR = { hex: "#a9c9cf", body: 0.24 };

const floor = (k: number) => SILL + F * k;
/** Openings of one column of a wing, floor by floor from storey `from`. */
const column = ([a, b]: Point, from = 0): Hole[] =>
  count(from, FLOORS - 1).map((k): Hole => [a, b, floor(k), floor(k) + OPEN]);
const mirror = (list: Hole[]) =>
  list.map(([a, b, p, q]): Hole => [-b, -a, p, q]);

/** Yellow stone at z with level grooves; those are seen from the street only. */
function stone(m: Street, [a, b]: Point, [y0, y1]: Point, z: number) {
  const f = new Faces();
  f.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]);
  f.into(m, STONE);
  near(m, () => {
    const g = new Faces();
    for (const k of count(1, Math.floor((y1 - y0) / 0.62))) {
      const y = y0 + k * 0.62;
      if (y > y1 - 0.1) continue;
      g.quad(
        [a, y, z + 0.006],
        [b, y, z + 0.006],
        [b, y + 0.04, z + 0.006],
        [a, y + 0.04, z + 0.006],
      );
    }
    g.into(m, GROOVE);
  });
}

/**
 * Loggias behind the grid: floor and ceiling, a wall of yellow stone with a door and
 * a window, bars in front.
 */
function loggias(m: Street, holes: Hole[]) {
  const [inside, wall] = [new Faces(), new Faces()];
  const back = -BACK - 0.04;
  for (const [i, h] of holes.entries()) {
    const [a, b, p, q] = h;
    lining(inside, h, 0, -BACK);
    wall.quad([a, p, back], [b, p, back], [b, q, back], [a, q, back]);
    glazed(m, [a + 0.25, a + 1.2, p, p + 2.2], back + 0.02, [1, 1], DOOR);
    glazed(m, [a + 1.75, b - 0.3, p + 0.8, p + 2.2], back + 0.02, [2, 1], DOOR);
    barRail(
      m,
      [
        [a, -0.08],
        [b, -0.08],
      ],
      p,
      WHITE,
      { high: 0.9 },
    );
    near(m, () => {
      spot(m, [(a + b) / 2, q - 0.02, -0.9], 0.09, lamp("#ffe9c4", 0.7));
      if (i % 3 === 1)
        m.box([b - 0.6, p, -1.2], [0.45, 0.75, 0.45], paint("#cfc6b4"));
    });
  }
  inside.into(m, CEILING);
  wall.into(m, OCHRE);
}

/**
 * One wing of a front, `s` says on which side of the middle. The grid is a thin sheet:
 * its corner is cut off aslant at the foot, or it begins a storey higher.
 */
function wing(
  m: Street,
  s: 1 | -1,
  [edge, corner]: Point,
  columns: Point[],
  raised = false,
) {
  const put = (list: Hole[]) => (s > 0 ? list : mirror(list));
  const high = UNDER + 4.3;
  const from = raised ? 1 : 0;
  const open = put(columns.flatMap((c) => column(c, from)));
  const square = put(
    count(1, FLOORS - 1).map(
      (k): Hole => [corner - 2.5, corner - 0.8, 5.31 + F * k, 7.1 + F * k],
    ),
  );
  const f = new Faces();
  const [cut, x] = [corner - 4.3, s * edge];
  const span = (a: number, b: number): Point => (s > 0 ? [a, b] : [-b, -a]);
  pierced(f, [...span(edge, corner), high, TOP], [...open, ...square]);
  const lip = -0.35;
  if (!raised) {
    pierced(f, [...span(edge, cut), UNDER, high], open);
    const [a, b] = [s * cut, s * corner];
    const half = (a + b) / 2;
    if (s > 0)
      f.quad([a, UNDER, 0], [b, high, 0], [half, high, 0], [a, high, 0]);
    else f.quad([a, UNDER, 0], [a, high, 0], [half, high, 0], [b, high, 0]);
    f.quad([a, UNDER, 0], [a, UNDER, lip], [b, high, lip], [b, high, 0]);
  }
  // Towards the middle the loggias open round the corner of the grid: a pillar, and
  // a parapet with bars on every floor.
  const low = raised ? high : UNDER;
  const flank = (z0: number, z1: number, y0: number, y1: number) =>
    f.quad(
      ...((s > 0
        ? [
            [x, y0, z1],
            [x, y0, z0],
            [x, y1, z0],
            [x, y1, z1],
          ]
        : [
            [x, y0, z0],
            [x, y0, z1],
            [x, y1, z1],
            [x, y1, z0],
          ]) as [
        [number, number, number],
        [number, number, number],
        [number, number, number],
        [number, number, number],
      ]),
    );
  flank(0, lip, low, TOP);
  for (const k of count(from, FLOORS)) {
    const y1 = k === FLOORS ? TOP : floor(k);
    flank(lip, -BACK, k === from ? low : floor(k - 1) + OPEN, y1);
    if (k === FLOORS) continue;
    pickets(m, [
      [x, floor(k) + 0.08, lip],
      [x, floor(k) + 0.08, -BACK],
      [x, floor(k) + 0.9, -BACK],
      [x, floor(k) + 0.9, lip],
    ]);
  }
  f.into(m, CREAM);
  // Square holes at the corner: small loggias with the same wall inside.
  const [cheeks, wall] = [new Faces(), new Faces()];
  for (const h of square) {
    const [a, b, p, q] = h;
    lining(cheeks, h, 0, -1.3);
    wall.quad([a, p, -1.3], [b, p, -1.3], [b, q, -1.3], [a, q, -1.3]);
  }
  cheeks.into(m, CEILING);
  wall.into(m, OCHRE);
  const end = s * (raised ? corner : cut);
  m.plate(
    {
      y: low,
      p: [
        [x, 0],
        [x, -BACK],
        [end, -BACK],
        [end, 0],
      ],
    },
    LIGHT,
  );
  loggias(m, open);
}

/** Box balcony before the glass: solid front, clear panes, a light underside. */
function balcony(m: Street, [a, b]: Point, y: number) {
  const path: Point[] = [
    [a, -BACK],
    [a, 0.1],
    [b, 0.1],
    [b, -BACK],
  ];
  const f = new Faces();
  f.slab(path, y, y + 0.88, true, y + 0.2);
  f.into(m, CREAM, LIGHT);
  glassRail(
    m,
    path.map(([x, z], i): Point => [x + (i < 2 ? 0.1 : -0.1), Math.min(z, 0)]),
    y + 0.86,
    { high: 0.86, tone: CLEAR, rail: WHITE, posts: 0 },
  );
}

/**
 * Glass from the base to the roof band: plain mirror panes beside and between the
 * balconies, turquoise above and nearly black below, windows behind the balconies.
 */
function middle(
  m: Street,
  half: number,
  fields: Point[],
  storeys: (k: number) => Point[],
) {
  const z = -BACK - 0.02;
  const [foot, head] = [5.1, 28];
  const mirrored = (span: Point) => {
    const cut = foot + F * 3;
    const n = Math.max(Math.round((span[1] - span[0]) / 1.05), 1);
    for (const [p, q, ny, frame, glass] of [
      [foot, cut, 1, "#4c5f60", "#20403d"],
      [cut, head, 2, "#7fa3ab", "#69b9c9"],
    ] as [number, number, number, string, string][])
      glazed(m, [...span, p, q], z, [n, ny], {
        frame,
        glass,
        bar: 0.035,
        depth: 0.02,
      });
  };
  let x = -half;
  for (const [a, b] of fields) {
    if (a > x + 0.05) mirrored([x, a]);
    for (const k of count(0, FLOORS - 1)) {
      const y = foot + F * k;
      if (y > head - 1) continue;
      glazed(
        m,
        [a, b, y, Math.min(y + F, head)],
        z,
        [Math.round((b - a) / 1.3), 1],
        {
          frame: "#c4c5bd",
          glass: k > 3 ? "#3a6b76" : "#1f3533",
          bar: 0.05,
          depth: 0.06,
        },
      );
    }
    x = b;
  }
  if (x < half - 0.05) mirrored([x, half]);
  for (const k of count(0, FLOORS - 1))
    for (const span of storeys(k)) balcony(m, span, 3.43 + F * k);
}

/** Dark recessed loggias beside the glass, a fin of yellow stone at their side. */
function strip(
  m: Street,
  s: 1 | -1,
  [glass, stoneAt, edge]: [number, number, number],
) {
  const [a, b] = s > 0 ? [glass, stoneAt] : [-stoneAt, -glass];
  const holes = count(0, 6).map((k): Hole => [a, b, 5.02 + F * k, 7.7 + F * k]);
  const f = new Faces();
  pierced(f, [a, b, 4.9, 28.6], holes, -BACK);
  f.into(m, CREAM);
  const inside = new Faces();
  for (const h of holes) {
    lining(inside, h, -BACK, -BACK - 1.5);
    glazed(m, [a, b, h[2], h[3] - 0.3], -BACK - 1.52, [6, 1], DEEP);
    if (h[2] > 5.1)
      barRail(
        m,
        [
          [a, -BACK + 0.04],
          [b, -BACK + 0.04],
        ],
        h[2],
        WHITE,
        { high: 0.88 },
      );
  }
  inside.into(m, CEILING);
  const [c, d]: Point = s > 0 ? [stoneAt, edge + 0.1] : [-edge - 0.1, -stoneAt];
  chest(m, [c, d], [4.9, TOP], [-BACK - 0.6, -BACK + 0.11], STONE);
  stone(m, [c, d], [4.9, 28], -BACK + 0.12);
}

/** Under the cut corner the yellow wall goes on to the end of the house. */
function underCorner(m: Street, s: 1 | -1) {
  const mid = s * HALF * 0.853;
  const span: Point = s > 0 ? [mid, mid + 4.1] : [mid - 4.1, mid];
  stone(m, span, [5.12, 7.7], -BACK - 0.05);
}

/** A long side with its base; `entrance` marks the one to the south-west. */
function long(m: Street, entrance: boolean) {
  for (const s of [1, -1] as const) {
    wing(
      m,
      s,
      [13.2, HALF],
      [
        [14.4, 18],
        [20.1, 23.7],
      ],
    );
    strip(m, s, [8.25, 12.1, 13.2]);
    underCorner(m, s);
  }
  const pair: Point[] = [
    [-6.15, -0.95],
    [0.95, 6.15],
  ];
  // Towards the garden six pairs of boxes; over the entrance the upper two run through.
  middle(m, 8.25, pair, (k) =>
    !k ? [] : entrance && k > 4 ? [[-6.05, 6.05]] : pair,
  );
  stone(m, [-13.2, 13.2], [28, TOP], -BACK + 0.02);
  const doors: Hole[] = entrance
    ? [
        [-3.2, 3.2, 0, 3.4],
        [6.9, 12.8, 0, 2.6],
        [-22, -9.2, 0, 2.1],
      ]
    : [
        [-20, -18.4, 1, 2.6],
        [-12, -10.6, 1, 2.6],
        [-6, -4.6, 1, 2.6],
        [5, 6.4, 1, 2.6],
        [11, 12.4, 1, 2.6],
        [18, 19.6, 1, 2.6],
        [23.4, 25, 1, 2.6],
      ];
  const [z, end] = [-BACK - 0.05, HALF - 0.12];
  const base = new Faces();
  pierced(base, [-end, end, -1, 2.7], doors, z);
  base.into(m, STONE);
  stone(m, [-end, end], [2.7, 5.12], z);
  for (const [a, b, p, q] of doors)
    if (p) glazed(m, [a, b, p, q], z - 0.15, [2, 1], DOOR);
    else m.box([(a + b) / 2, p, z - 1.5], [b - a, q, 0.1], paint("#34312b"));
  if (!entrance) {
    // A thin white ledge over the cars.
    chest(m, [-13, 8.2], [3.05, 3.2], [z, z + 1.15], WHITE);
    return;
  }
  portal(m, z);
}

/** Portal of light grey stone, its name in low relief, a steel canopy on two rods. */
function portal(m: Street, z: number) {
  const front = z + 0.32;
  chest(m, [-5.2, 5.2], [3.4, 4.25], [z, front], PORTAL);
  for (const [a, b] of [
    [-5.2, -3.2],
    [3.2, 5.2],
  ] as Point[])
    chest(m, [a, b], [-0.5, 3.4], [z, front], PORTAL);
  glazed(m, [-3.2, 3.2, 0.05, 3.4], z - 0.3, [5, 2], {
    frame: "#8b9092",
    glass: "#27302f",
    bar: 0.06,
  });
  letters(m, "WESTSIDE MARINA", [0, 3.72, front], 0, {
    high: 0.44,
    wide: 7,
    font: "bold",
    color: "#bdb9b2",
    deep: 0.05,
    light: "back",
    glow: "#fff3da",
  });
  const steel = metal("#cfd3d4", 0.1);
  chest(m, [-3.05, 3.05], [2.24, 2.36], [front, front + 1.3], steel);
  near(m, () => {
    for (const x of [-1.9, 1.9])
      m.bar(
        [
          [x, 3.2, front],
          [x, 2.36, front + 1.15],
        ],
        0.03,
        steel,
        6,
      );
  });
}

/** A narrow end: balconies on both sides of the glass, holes at the corners. */
function end(m: Street) {
  for (const s of [1, -1] as const)
    wing(m, s, [5.2, SHORT], [[5.6, 8.6]], true);
  middle(m, 5.2, [[-3.6, 0.6]], (k) =>
    k === 2 || k === 3 ? [[-3.6, 3.6]] : k > 3 ? [[-3.6, 0.6]] : [],
  );
  stone(m, [-5.2, 5.2], [28, TOP], -BACK + 0.02);
  // Its base stands out to the wings, with a loggia full of pots at the corner.
  const w = SHORT - BACK;
  const slits: Hole[] = [
    [-7.6, -6.7, 0.9, 2.7],
    [-1.4, -0.3, 0.9, 2.7],
    [1.4, 2.3, 0.9, 2.7],
    [5.4, 6.4, 0.9, 2.7],
  ];
  const loggia: Hole = [-8.7, -5.3, 4.5, 7];
  const base = new Faces();
  pierced(base, [-w, w, -1, 2.8], slits, -0.12);
  pierced(base, [-w, -5.2, 2.8, 7.72], [loggia], -0.12);
  base.quad(
    [-5.2, 5.12, -0.12],
    [5.2, 5.12, -0.12],
    [5.2, 5.12, -BACK],
    [-5.2, 5.12, -BACK],
  );
  base.into(m, STONE);
  stone(m, [-5.2, 5.2], [2.8, 5.12], -0.12);
  stone(m, [5.2, w], [2.8, 7.72], -0.12);
  const inside = new Faces();
  lining(inside, loggia, -0.12, -1.7);
  inside.into(m, CEILING);
  glazed(m, loggia, -1.72, [3, 1], DOOR);
  near(m, () => {
    for (const i of count(0, 3))
      m.box(
        [-8.2 + i * 0.85, 4.5, -0.5],
        [0.42, 0.4, 0.42],
        paint(i % 2 ? "#a6623f" : "#3f5f93"),
      );
  });
  for (const [a, b, p, q] of slits)
    glazed(m, [a, b, p, q], -0.27, [2, 1], DOOR);
}

/**
 * Broad flat roof. Over the glass of both long sides it is open: nine beams stand
 * between its outer rim and the house, with the sky between them.
 */
function roof(m: Street) {
  const [L, S] = [HALF + 1.4, SHORT + 0.95];
  const [rim, wall] = [SHORT + 0.2, SHORT - 2.9];
  const f = new Faces();
  const slab = ([x0, x1]: Point, [z0, z1]: Point) =>
    f.slab(
      [
        [x0, z0],
        [x0, z1],
        [x1, z1],
        [x1, z0],
        [x0, z0],
      ],
      TOP + 0.02,
      TOP + 0.52,
      true,
    );
  slab([-L, -8.4], [-S, S]);
  slab([8.4, L], [-S, S]);
  slab([-8.4, 8.4], [-wall, wall]);
  for (const s of [1, -1]) {
    const across = (a: number, b: number): Point => (s > 0 ? [a, b] : [-b, -a]);
    slab([-8.4, 8.4], across(rim, S));
    for (const i of count(1, 9))
      slab([-8.4 + i * 1.68 - 0.17, -8.4 + i * 1.68 + 0.17], across(wall, rim));
  }
  f.into(m, CREAM, LIGHT);
  for (const [x, z, w, h, d] of [
    [-14, 0, 9, 3, 7],
    [13, 1, 8, 3.2, 6],
  ])
    m.box([x, TOP + 0.52, z], [w, h, d], CREAM);
}

/** The house in its own frame: x along it to the south-east, z to the street side. */
export function westside(m: Street) {
  m.at(0, 0, SHORT, 0, () => long(m, true));
  m.at(0, 0, -SHORT, Math.PI, () => long(m, false));
  m.at(HALF, 0, 0, Math.PI / 2, () => end(m));
  m.at(-HALF, 0, 0, -Math.PI / 2, () => end(m));
  roof(m);
  // Floors and walls behind all fronts.
  const [a, b] = [HALF - BACK - 0.1, SHORT - BACK - 1.6];
  m.solid(
    [
      [-a, b],
      [a, b],
      [a, -b],
      [-a, -b],
    ],
    5,
    TOP,
    CEILING,
    CEILING,
  );
  for (const k of count(1, 7))
    m.plate(
      {
        y: 4.3 + F * k - 0.2,
        p: [
          [-a, SHORT - 0.4],
          [a, SHORT - 0.4],
          [a, -SHORT + 0.4],
          [-a, -SHORT + 0.4],
        ],
      },
      CEILING,
    );
  shade(m, [0, 0, 0], HALF * 1.9, SHORT * 1.8, 0, { dark: 0.5, rim: 1.2 });
  // Flat cream sun roof over the drive on the entrance side.
  const sheet = louvres("#cbc4b4", 4, 0.3);
  for (const up of [0, -0.06]) {
    const list: [number, number, number][] = [
      [-24, 2.9 + up, SHORT + 0.2],
      [-24, 3.4 + up, SHORT + 6.4],
      [-11, 2.5 + up, SHORT + 6.4],
      [-11, 2.2 + up, SHORT + 0.2],
    ];
    faces(m, up ? list.reverse() : list, sheet);
  }
  for (const [x, z, y] of [
    [-23.8, SHORT + 6.2, 3.35],
    [-17.5, SHORT + 6.2, 2.9],
    [-11.2, SHORT + 6.2, 2.45],
  ])
    m.box([x, 0, z], [0.1, y, 0.1], WHITE);
}
