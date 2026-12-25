// Westside Marina, the house that Nasaq Street runs round: cream wings on a base of
// yellow stone, blue glass with balconies between them, a broad roof with a
// pergola. Its front was laid flat from a photograph of December 2026 and read off
// in metres: x from the middle of a front, y from the pavement, z out from its wings.
import { lamp, louvres, metal, paint, paved } from "./coat";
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
/** The middle lies this far behind the wings. */
const BACK = 1.8;

const CREAM = paint("#dacbad", 0.13);
const SOFFIT = paint("#b9a88a", 0.08);
const STONE = paved("#cdae7a", 7, 0.65, 0.12);
const WHITE = metal("#e3ded2", 0.08);
const PORTAL = paint("#e2ddd2", 0.2);
const GLASS = { frame: "#c9d6d8", glass: "#2f6076", bar: 0.05, depth: 0.05 };
const ROOM = { frame: "#e4dfd2", glass: "#4a5254", bar: 0.07, depth: 0.06 };

/** Openings of one column of a wing, floor by floor from storey `from`. */
const column = ([a, b]: Point, from = 0): Hole[] =>
  count(from, 6).map((k): Hole => [a, b, 4.33 + F * k, 7.03 + F * k]);
const mirror = (list: Hole[]) =>
  list.map(([a, b, p, q]): Hole => [-b, -a, p, q]);

/**
 * Open balconies behind the wall of a wing: lined, with a room at the back, a
 * lamp in the ceiling and white bars in front.
 */
function loggias(m: Street, holes: Hole[]) {
  const inside = new Faces();
  for (const [i, h] of holes.entries()) {
    const [a, b, p, q] = h;
    lining(inside, h, 0, -BACK);
    glazed(
      m,
      [a + 0.1, b - 0.1, p + 0.05, q - 0.35],
      -BACK - 0.04,
      [3, 1],
      ROOM,
    );
    m.box([(a + b) / 2, q - 0.4, -BACK - 0.1], [b - a, 0.42, 0.12], CREAM);
    barRail(
      m,
      [
        [a, -0.08],
        [b, -0.08],
      ],
      p,
      WHITE,
      { high: 0.9, step: 0.11 },
    );
    near(m, () => {
      spot(m, [(a + b) / 2, q - 0.02, -0.9], 0.09, lamp("#ffe9c4", 0.7));
      if (i % 3 === 1)
        m.box([b - 0.6, p, -1.2], [0.45, 0.75, 0.45], paint("#cfc6b4"));
    });
  }
  inside.into(m, SOFFIT);
}

/**
 * One wing of a front, `s` says on which side of the middle. Its corner is cut off
 * aslant at the foot, or it begins a storey higher.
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
  const open = put(columns.flatMap((c) => column(c, raised ? 1 : 0)));
  // Square holes at the corner, through which one sees the sky.
  const square = put(
    count(1, 6).map(
      (k): Hole => [corner - 2.5, corner - 0.8, 5.31 + F * k, 7.1 + F * k],
    ),
  );
  const f = new Faces();
  const [cut, x] = [corner - 4.3, s * edge];
  const span = (a: number, b: number): Point => (s > 0 ? [a, b] : [-b, -a]);
  pierced(f, [...span(edge, corner), high, TOP], [...open, ...square]);
  if (!raised) {
    pierced(f, [...span(edge, cut), UNDER, high], open);
    const [a, b] = [s * cut, s * corner];
    const half = (a + b) / 2;
    if (s > 0)
      f.quad([a, UNDER, 0], [b, high, 0], [half, high, 0], [a, high, 0]);
    else f.quad([a, UNDER, 0], [a, high, 0], [half, high, 0], [b, high, 0]);
    f.quad([a, UNDER, 0], [a, UNDER, -BACK], [b, high, -BACK], [b, high, 0]);
  }
  // Flank towards the middle.
  const low = raised ? high : UNDER;
  f.band(
    s > 0
      ? [
          [x, -BACK],
          [x, 0],
        ]
      : [
          [x, 0],
          [x, -BACK],
        ],
    low,
    TOP,
  );
  for (const h of square) lining(f, h, 0, -0.35);
  f.into(m, CREAM);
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
    SOFFIT,
  );
  loggias(m, open);
  near(m, () => {
    for (const k of count(raised ? 1 : 0, 6))
      m.box(
        [s * (edge - 0.02), 4.33 + F * k, -0.95],
        [0.04, 2.7, 1],
        paint("#8d7c62"),
      );
  });
}

/** Balconies before the glass: solid front, clear panes, dark boards below. */
function balcony(m: Street, [a, b]: Point, y: number) {
  const path: Point[] = [
    [a, -BACK],
    [a, 0.1],
    [b, 0.1],
    [b, -BACK],
  ];
  const f = new Faces();
  f.slab(path, y, y + 0.88, true, y + 0.2);
  f.into(m, CREAM, SOFFIT);
  const line = path.map(
    ([x, z], i): Point => [x + (i < 2 ? 0.1 : -0.1), Math.min(z, 0)],
  );
  glassRail(m, line, y + 0.86, {
    high: 0.86,
    tone: { hex: "#a9c9cf", body: 0.26 },
    rail: metal("#cfd6d6", 0.1),
    posts: 1.7,
  });
}

/** Glass from the base to the roof band, and what stands before it. */
function middle(m: Street, half: number, storeys: (k: number) => Point[]) {
  const z = -BACK - 0.02;
  for (const k of count(0, 6)) {
    const y = 5.1 + F * k;
    glazed(
      m,
      [-half, half, y, Math.min(y + F, 28)],
      z,
      [Math.round((half * 2) / 1.1), 2],
      GLASS,
    );
    for (const span of storeys(k)) balcony(m, span, 3.43 + F * k);
  }
  m.box([0, 28, z - 0.2], [half * 2, TOP - 28, 0.4], CREAM);
}

/** Narrow recessed balconies beside the glass and the stone at their side. */
function strip(
  m: Street,
  s: 1 | -1,
  [glass, stone, edge]: [number, number, number],
) {
  const holes = count(0, 6).map((k): Hole => {
    const [a, b] = s > 0 ? [glass, stone] : [-stone, -glass];
    return [a, b, 4.9 + F * k, 7.4 + F * k];
  });
  const f = new Faces();
  const [a, b] = s > 0 ? [glass, stone] : [-stone, -glass];
  pierced(f, [a, b, 4.9, TOP], holes, -BACK);
  f.into(m, CREAM);
  const inside = new Faces();
  for (const h of holes) {
    lining(inside, h, -BACK, -BACK - 1.4);
    glazed(
      m,
      [h[0] + 0.1, h[1] - 0.1, h[2], h[3] - 0.25],
      -BACK - 1.44,
      [4, 1],
      ROOM,
    );
    if (h[2] > 5)
      barRail(
        m,
        [
          [h[0], -BACK + 0.04],
          [h[1], -BACK + 0.04],
        ],
        h[2],
        WHITE,
        { high: 0.88, step: 0.11 },
      );
  }
  inside.into(m, SOFFIT);
  const c: Point = s > 0 ? [stone, edge + 0.1] : [-edge - 0.1, -stone];
  chest(m, c, [4.9, TOP], [-BACK - 0.6, -BACK + 0.12], STONE);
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
  }
  middle(m, 8.25, (k) =>
    !k
      ? []
      : k < 5
        ? [
            [-6.15, -0.95],
            [0.95, 6.15],
          ]
        : [[-6.15, 6.15]],
  );
  // Base of yellow stone, open to the car park at both ends.
  const base = new Faces();
  const doors: Hole[] = entrance
    ? [
        [-4.6, 3.2, 0, 3.4],
        [6.2, 12.2, 0, 2.7],
        [-22, -14, 0, 2.7],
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
  pierced(base, [-HALF + 0.12, HALF - 0.12, -1, 5.12], doors, -BACK - 0.05);
  // Under the corners that are cut off aslant the stone goes on to the wings.
  for (const s of [-1, 1])
    base.quad(
      [s * HALF * 0.853 - (s > 0 ? 0 : 4.1), 5.12, -BACK - 0.05],
      [s * HALF * 0.853 + (s > 0 ? 4.1 : 0), 5.12, -BACK - 0.05],
      [s * HALF * 0.853 + (s > 0 ? 4.1 : 0), 7.7, -BACK - 0.05],
      [s * HALF * 0.853 - (s > 0 ? 0 : 4.1), 7.7, -BACK - 0.05],
    );
  base.into(m, STONE);
  for (const [a, b, p, q] of doors)
    if (q < 2.65) glazed(m, [a, b, p, q], -BACK - 0.2, [2, 1], ROOM);
    else
      m.box(
        [(a + b) / 2, p, -BACK - 1.6],
        [b - a, q - p, 0.1],
        paint("#3b372f"),
      );
  if (!entrance) return;
  // White portal with the name over glass doors.
  chest(m, [-4.8, 3.4], [2.35, 4.4], [-BACK - 0.6, -BACK + 0.25], PORTAL);
  for (const [a, b] of [
    [-4.8, -2.9],
    [1.5, 3.4],
  ] as Point[])
    chest(m, [a, b], [-0.5, 2.4], [-BACK - 0.6, -BACK + 0.25], PORTAL);
  glazed(m, [-2.9, 1.5, 0.05, 2.35], -BACK - 0.35, [4, 1], {
    frame: "#3a3d3f",
    glass: "#6f7c78",
    bar: 0.06,
  });
  letters(m, "WESTSIDE MARINA", [-0.7, 3.65, -BACK + 0.25], 0, {
    high: 0.42,
    wide: 6.6,
    font: "narrow",
    color: "#d3d6d6",
    metal: true,
    deep: 0.06,
    light: "back",
    glow: "#fff3da",
  });
  chest(m, [-3.2, 1.8], [2.42, 2.5], [-BACK + 0.2, -BACK + 1.7], WHITE);
}

/** A narrow end: balconies on both sides of the glass, holes at the corners. */
function end(m: Street) {
  for (const s of [1, -1] as const)
    wing(m, s, [5.2, SHORT], [[5.6, 8.6]], true);
  middle(m, 5.2, (k) =>
    k === 2 || k === 3 ? [[-3.6, 3.6]] : k > 3 ? [[-3.6, 0.6]] : [],
  );
  // Its base stands out to the wings, with a loggia full of pots at the corner.
  const base = new Faces();
  const w = SHORT - BACK;
  const slits: Hole[] = [
    [-7.6, -6.7, 0.9, 2.7],
    [-1.4, -0.3, 0.9, 2.7],
    [1.4, 2.3, 0.9, 2.7],
    [5.4, 6.4, 0.9, 2.7],
  ];
  const loggia: Hole = [-8.7, -5.3, 4.5, 7];
  pierced(base, [-w, w, -1, 5.12], [...slits, loggia], -0.12);
  for (const s of [-1, 1])
    pierced(
      base,
      s < 0 ? [-w, -5.2, 5.12, 7.72] : [5.2, w, 5.12, 7.72],
      [loggia],
      -0.12,
    );
  base.quad(
    [-5.2, 5.12, -0.12],
    [5.2, 5.12, -0.12],
    [5.2, 5.12, -BACK],
    [-5.2, 5.12, -BACK],
  );
  base.into(m, STONE);
  const inside = new Faces();
  lining(inside, loggia, -0.12, -1.7);
  inside.into(m, SOFFIT);
  glazed(m, loggia, -1.72, [3, 1], ROOM);
  near(m, () => {
    for (const i of count(0, 3))
      m.box(
        [-8.2 + i * 0.85, 4.5, -0.5],
        [0.42, 0.4, 0.42],
        paint(i % 2 ? "#a6623f" : "#3f5f93"),
      );
  });
  for (const [a, b, p, q] of slits)
    glazed(m, [a, b, p, q], -0.27, [2, 1], ROOM);
}

/** Broad flat roof: a slab all round, beams over the middle of both long sides. */
function roof(m: Street) {
  const [L, S] = [HALF + 1.5, SHORT + 1.7];
  const slab = (x: Point, z: Point) => {
    chest(m, x, [TOP + 0.02, TOP + 0.5], z, CREAM);
  };
  slab([-L, -10], [-S, S]);
  slab([10, L], [-S, S]);
  slab([-10, 10], [-S + 3.6, S - 3.6]);
  for (const s of [1, -1]) {
    const [a, b] = [s * (S - 3.6), s * S];
    slab([-10, 10], [Math.min(b, b - s * 0.7), Math.max(b, b - s * 0.7)]);
    for (const i of count(0, 9))
      slab(
        [-8.9 + i * 1.98 - 0.13, -8.9 + i * 1.98 + 0.13],
        [Math.min(a, b), Math.max(a, b)],
      );
  }
  m.plate(
    {
      y: TOP + 0.01,
      p: [
        [-L, S],
        [L, S],
        [L, -S],
        [-L, -S],
      ],
    },
    SOFFIT,
  );
  for (const [x, z, w, h, d] of [
    [-14, 0, 9, 3, 7],
    [13, 1, 8, 3.2, 6],
  ])
    m.box([x, TOP + 0.5, z], [w, h, d], CREAM);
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
    SOFFIT,
    SOFFIT,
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
      SOFFIT,
    );
  shade(m, [0, 0, 0], HALF * 1.9, SHORT * 1.8, 0, { dark: 0.5, rim: 1.2 });
  // Grey sun roof over the drive on the entrance side.
  const sheet = louvres("#8d9294", 4, 0.3);
  faces(
    m,
    [
      [-24, 2.9, SHORT + 0.2],
      [-24, 3.4, SHORT + 6.4],
      [-11, 2.5, SHORT + 6.4],
      [-11, 2.2, SHORT + 0.2],
    ],
    sheet,
  );
  faces(
    m,
    [
      [-24, 2.85, SHORT + 0.2],
      [-11, 2.15, SHORT + 0.2],
      [-11, 2.45, SHORT + 6.4],
      [-24, 3.35, SHORT + 6.4],
    ],
    sheet,
  );
  for (const [x, z, y] of [
    [-23.8, SHORT + 6.2, 3.35],
    [-17.5, SHORT + 6.2, 2.9],
    [-11.2, SHORT + 6.2, 2.45],
  ])
    m.box([x, 0, z], [0.1, y, 0.1], WHITE);
}
