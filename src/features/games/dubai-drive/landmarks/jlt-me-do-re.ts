// Me Do Re 1 in Cluster M of Jumeirah Lakes Towers: a slab of 37 by 22 metres
// between two white portals, dark glass with balconies on its ends and strips
// of blue mirror glass on the cut corners. Every balcony stands on the storey
// where the photographs of 24 December 2026 show it. The side away from the
// street is the same turned round, which nobody has photographed.
import {
  chrome,
  grow,
  lamp,
  leaf,
  Model,
  metal,
  paint,
  type Storey,
  type Vec,
} from "./coat";
import {
  balconies,
  chance,
  clad,
  front,
  Glazing,
  GUARD,
  JOINT,
  joints,
  rooms,
  SLAB,
  SOFFIT,
  steps,
} from "./jlt-corner-kit";
import { boxy, DEEP, Faces, finish } from "./jlt-kit";
import { pane, ROOF, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

const STOREY = 3.35;
const BASE = 7.1;
/** The storey over the 18th slab is taller. */
const JUMP = 1.6;
const level = (k: number) => BASE + STOREY * k + (k > 18 ? JUMP : 0);
const TOP = 140.3;

const white = clad("#c3c6ca");
const blind = paint("#a7adb2");

/** Vivid blue mirror glass in three shades. */
const BLUE = [chrome("#8fb8ee"), chrome("#82ade6"), chrome("#9bc1f2")];
/** Dark green glass that shows the sky, and rooms with drawn curtains. */
const DARK = [chrome("#50636b"), chrome("#475a62"), chrome("#5a6d74")];
const CURTAINS = rooms("#151c1f", "#3a6663", 1.53);
const SPANDREL = chrome("#2c363b");
const DOORS = rooms("#1f262b", "#2c4353", 1.6);

/** Slabs whose balconies stand on the west and on the east half of the end. */
const WEST = [
  8, 9, 11, 14, 15, 16, 18, 20, 21, 22, 23, 26, 27, 30, 32, 34, 36, 38,
];
const EAST = [7, 8, 10, 12, 14, 17, 25, 26, 28, 35, 37];
/** Shorter ones in the west, longer and shorter ones in the east. */
const SHORT = new Set([26, 36]);
const LONG = new Set([12, 25, 28, 37]);
const NARROW = new Set([26, 35]);

/** Storeys from slab `a` to slab `b`, each a window over a spandrel. */
function rowsOf(a: number, b: number) {
  const ys: number[] = [];
  for (let k = a; k <= b; k++) ys.push(level(k), level(k) + 0.62);
  return ys;
}

/** The dark end wall, 18.3 m wide, seen from outside. */
function end(m: Model, wide: number, cols: number) {
  const g = new Glazing();
  const xs = steps(0, wide, cols);
  const ys = [...rowsOf(0, 38), TOP - 1.1, TOP];
  g.field(xs, ys, 0.1, (i, j) => {
    if (j % 2 === 0 && j < 78) return SPANDREL;
    const k = j >> 1;
    // Curtains are drawn in the same rooms on many storeys.
    const room = chance(i >> 1, 0, 3) * 0.5 + chance(i >> 1, k) * 0.5;
    if (k < 38 && room > (k < 20 ? 0.52 : 0.66)) return CURTAINS;
    return DARK[Math.floor(chance(i, k, 7) * 3)];
  });
  g.into(m);
  // White lines take the place of the balconies on the lowest storeys.
  const lines = new Faces();
  for (const [k, a, b] of [
    [6, 0, 10.1],
    [4, 0, 10.1],
    [5, 8.5, wide],
    [3, 12.9, wide],
    [2, 8.5, wide],
  ])
    lines.slab(boxy(a, b, 0.28), level(k) - 0.17, level(k) + 0.17, true);
  lines.into(m, SLAB, SOFFIT);
  for (const k of WEST)
    balconies(m, [level(k)], front(-0.3, SHORT.has(k) ? 5 : 10.1, 1.65));
  // The eastern ones turn with the cut corner and end in front of it.
  for (const k of EAST) {
    const a = LONG.has(k) ? 8.7 : NARROW.has(k) ? 14.5 : 12.9;
    balconies(
      m,
      [level(k)],
      [
        [a, 0],
        [a, 1.65],
        [wide + 0.4, 1.65],
        [wide + 1.9, 0.1],
        [wide + 0.9, -1],
      ],
    );
  }
  // Glass screens divide the terraces between two homes.
  m.fine = true;
  const screens = new Faces();
  for (const k of WEST)
    if (!SHORT.has(k))
      screens
        .quad(
          [3.4, level(k) + 0.16, 0.1],
          [3.4, level(k) + 0.16, 1.5],
          [3.4, level(k) + 2.1, 1.5],
          [3.4, level(k) + 2.1, 0.1],
        )
        .quad(
          [3.4, level(k) + 0.16, 1.45],
          [4.6, level(k) + 0.16, 1.45],
          [4.6, level(k) + 2.1, 1.45],
          [3.4, level(k) + 2.1, 1.45],
        );
  screens.into(m, GUARD);
  m.fine = false;
}

/** Blue mirror glass from x0 to x1 with one small opening light a storey. */
function mirrorStrip(
  m: Model,
  [x0, x1]: Point,
  cols: number,
  z: number,
  light: number,
  every = 1,
) {
  const g = new Glazing();
  const ys: number[] = [];
  for (let k = 0; k <= 39; k++) ys.push(level(k), level(k) + STOREY * 0.42);
  ys.push(TOP);
  const xs = steps(x0, x1, cols);
  g.field(
    xs,
    ys.filter((y, i) => !i || y > ys[i - 1] + 0.3),
    z,
    (i, j) => BLUE[Math.floor(chance(i, j, x0) * 3)],
    { lean: 0.016 },
  );
  g.into(m);
  const frames = new Faces();
  const w = (x1 - x0) / cols;
  for (let k = 0; k < 39; k += every) {
    const [a, y] = [x0 + w * light + 0.06, level(k) + STOREY * 0.42 + 0.35];
    const [b, t] = [a + w - 0.12, y + 1.15];
    for (const [p, q, r, s] of [
      [a, b, y, y + 0.08],
      [a, b, t - 0.08, t],
      [a, a + 0.08, y, t],
      [b - 0.08, b, y, t],
    ])
      frames.quad(
        [p, r, z + 0.03],
        [q, r, z + 0.03],
        [q, s, z + 0.03],
        [p, s, z + 0.03],
      );
  }
  frames.into(m, JOINT);
}

/** Uprights and top of a white portal standing `out` from the wall. */
function portal(
  m: Model,
  [a0, a1, back]: number[],
  [b0, b1]: Point,
  out: number,
  top: number,
) {
  const f = new Faces();
  slat(f, [a0, a1], [DEEP, top - 1], [back, out]);
  slat(f, [b0, b1], [DEEP, top - 1], [0, out]);
  f.into(m, white);
  m.box([(a0 + b1) / 2, top - 1, out / 2], [b1 - a0, 1, out], white, 0);
}

/** The letters of the name in strokes, on a field 10 wide and 14 high. */
const LETTERS: Record<string, Point[][]> = {
  M: [
    [
      [0, 0],
      [0, 14],
      [5, 6],
      [10, 14],
      [10, 0],
    ],
  ],
  E: [
    [
      [10, 0],
      [0, 0],
      [0, 14],
      [10, 14],
    ],
    [
      [0, 7],
      [8, 7],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 14],
      [6, 14],
      [10, 10],
      [10, 4],
      [6, 0],
      [0, 0],
    ],
  ],
  O: [
    [
      [3, 0],
      [0, 3],
      [0, 11],
      [3, 14],
      [7, 14],
      [10, 11],
      [10, 3],
      [7, 0],
      [3, 0],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 14],
      [8, 14],
      [10, 12],
      [10, 9],
      [8, 7],
      [0, 7],
    ],
    [
      [5, 7],
      [10, 0],
    ],
  ],
};

/** Strokes `wide` metres wide along the lines of a letter. */
function strokes(
  f: Faces,
  lines: Point[][],
  [x, y]: Point,
  scale: number,
  wide: number,
  z: number,
) {
  for (const line of lines)
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = [((b[0] - a[0]) / l) * wide, ((b[1] - a[1]) / l) * wide];
      const at = (p: Point, along: number, side: number): Vec => [
        x + p[0] * scale + (u[0] * along - u[1] * side) / 2,
        y + p[1] * scale + (u[1] * along + u[0] * side) / 2,
        z,
      ];
      f.quad(at(a, -1, -1), at(b, 1, -1), at(b, 1, 1), at(a, -1, 1));
    }
}

/** ME DO RE from top to bottom under the golden sign of the house. */
function lettering(m: Model, x: number, z: number) {
  const [rim, face] = [new Faces(), new Faces()];
  let y = 127;
  for (const word of ["ME", "DO", "RE"]) {
    for (const letter of word) {
      strokes(rim, LETTERS[letter], [x, y], 0.165, 0.56, z);
      strokes(face, LETTERS[letter], [x, y], 0.165, 0.32, z + 0.05);
      y -= 3.1;
    }
    y -= 3.3;
  }
  rim.into(m, paint("#565c62"));
  face.into(m, paint("#f2f3f3", 0.7));
  const sign: Point[][] = [
    [
      [0, 0],
      [5, 12],
      [10, 0],
    ],
  ];
  strokes(rim, sign, [x, 132.4], 0.2, 0.5, z + 0.05);
  rim.into(m, metal("#d98f4e", 0.6));
}

/** The long side: white wall, two portals, blue glass, balconies. */
function long(m: Model, named: boolean) {
  const f = new Faces();
  slat(f, [0.6, 5.96], [2, TOP], [-0.4, 0.75]);
  f.into(m, white);
  joints(m, [0.6, 5.96], [BASE, TOP], 0.77);
  if (named) lettering(m, 2.34, 0.78);
  // Recess behind the first portal: glass doors on every storey.
  const g = new Glazing();
  const ys = rowsOf(0, 39);
  const field = (x0: number, x1: number, n: number, z: number) =>
    g.field(steps(x0, x1, n), ys, z, (i, j) =>
      j % 2 === 0
        ? SPANDREL
        : chance(i, j, x0) > 0.35
          ? DOORS
          : DARK[(i + j) % 3],
    );
  field(5.96, 13.53, 5, 0.08);
  field(14.16, 16.93, 2, 0.08);
  g.into(m);
  portal(m, [7.56, 8.04, 1.4], [13.53, 14.16], 3.2, 146.4);
  portal(m, [16.93, 17.63, 0], [25.88, 26.57], 4, 148.5);
  const all = Array.from({ length: 38 }, (_, i) => i + 1);
  // Every sixth storey has a deeper terrace.
  for (const deep of [false, true])
    balconies(
      m,
      all.filter((k) => (k % 6 === 0) === deep).map(level),
      front(6.82, 13.51, deep ? 2.45 : 1.45),
    );
  // White lines across the narrow windows between the portals.
  for (const k of all)
    pane(m, 14.16, 16.93, level(k) - 0.12, level(k) + 0.12, 0.12, SLAB);
  mirrorStrip(m, [17.63, 25.88], named ? 6 : 3, 0.12, 0, 3);
  // The glass turns along the inside of the second portal.
  m.box([25.82, BASE, 0.7], [0.1, TOP - BASE, 1.2], chrome("#33435a"));
  // Homes on the right: six storeys in a white frame, balconies above it.
  const edge = 37.91;
  g.field(steps(26.57, edge, named ? 7 : 4), rowsOf(6, 38), 0.08, (i, j) =>
    j % 2 === 0
      ? BLUE[1]
      : chance(i, j >> 1, 9) > 0.72
        ? DOORS
        : BLUE[(i + (j >> 1)) % 3],
  );
  g.field(steps(26.57, edge, 5), rowsOf(0, 6), 0.08, (_, j) =>
    j % 2 === 0 ? SPANDREL : DOORS,
  );
  g.into(m);
  balconies(
    m,
    all.filter((k) => k > 6 && k % 6 !== 4).map(level),
    front(31.95, edge + 0.3, 2.3),
  );
  balconies(
    m,
    [10, 16, 22, 28, 34, 38].map(level),
    front(26.58, edge + 0.3, 2.3),
  );
  slat(f, [edge - 0.95, edge + 0.15], [DEEP, level(6) + 0.55], [-0.5, 1.7]);
  for (let k = 0; k <= 6; k++)
    slat(
      f,
      [26.57, edge - 0.95],
      [level(k) - 0.55, level(k) + (k === 6 ? 0.55 : 0.42)],
      [0, 1.62],
    );
  f.into(m, white);
  for (let k = 0; k < 6; k++)
    f.band(
      [
        [26.57, 1.5],
        [edge - 0.95, 1.5],
      ],
      level(k) + 0.42,
      level(k) + 1.3,
    );
  f.into(m, GUARD);
  // Glass screen round the roof terrace.
  g.field(
    steps(26.57, edge - 1, 6),
    [level(38) + 0.16, TOP],
    0.1,
    (i) => BLUE[i % 3],
    { gap: 0.04 },
  );
  g.into(m);
}

/** Warm lobby under the homes and the white base with its hedge. */
function foot(m: Model) {
  const f = new Faces();
  // The base stands out as far as the portals and runs on past the corner.
  m.box([6.2, DEEP, 1.8], [21.6, BASE - DEEP - 0.1, 4.8], white);
  m.box([21.7, DEEP, 1.7], [9.6, BASE - DEEP - 0.4, 4.2], white);
  m.box([-1.2, DEEP, -9], [6.6, BASE - DEEP - 0.1, 17.5], white);
  joints(m, [-4.5, 16.9], [0, BASE], 4.225, { wide: 2.6, high: 1.5 });
  joints(m, [17, 26.4], [0, BASE - 0.4], 3.825, { wide: 2.6, high: 1.5 });
  // Louvred doors and two openings of the plant rooms.
  for (const [x0, x1] of [
    [-2.6, 0.2],
    [1.6, 5.4],
  ]) {
    m.box([(x0 + x1) / 2, 0.6, 4.23], [x1 - x0, 4.6, 0.08], blind);
    m.fine = true;
    for (let x = x0 + 0.12; x < x1; x += 0.24)
      f.posts([x], 0.6, 5.2, 4.3, 0.12);
    f.into(m, SLAB);
    m.fine = false;
  }
  m.box([14.6, 3, 4.22], [1.9, 2.1, 0.1], paint("#3b3a38"));
  m.box([23.8, 4.1, 3.82], [1.2, 1.6, 0.1], paint("#3b3a38"));
  // Hedge and glass rail along the edge of the terrace.
  m.box([4.6, BASE - 0.1, 3.2], [17.6, 1.05, 1], leaf("#4c6a2f"));
  m.box([-3.7, BASE - 0.1, -6], [0.9, 1, 14], leaf("#4c6a2f"));
  const edge: Point[] = [
    [-4.4, -17.6],
    [-4.4, 4.1],
    [16.8, 4.1],
  ];
  f.band(
    edge.slice(1).map(([x, z]): Point => [Math.max(x, 13.8), z]),
    BASE - 0.05,
    BASE + 1.15,
  );
  f.into(m, GUARD);
  m.fine = true;
  f.band(edge, BASE + 1.15, BASE + 1.21).into(m, metal("#c8d2d2"));
  m.fine = false;
  // The lobby burns all day behind mullions.
  m.box([31.8, DEEP, 0.3], [10.4, BASE - DEEP - 0.6, 0.3], JOINT);
  pane(m, 26.65, 36.8, -0.2, BASE - 0.7, 0.5, lamp("#c79b52", 0.8));
  f.posts(steps(27.2, 36.4, 9), -0.2, BASE - 0.7, 0.62, 0.1);
  f.into(m, metal("#6b5330"));
  slat(f, [26.57, 38.06], [BASE - 0.72, BASE], [0.2, 1.7]);
  f.into(m, white, SOFFIT);
}

/** Me Do Re 1, 148.5 m. The outline on the map covers the whole plot. */
export function meDoRe() {
  const m = new Model(420);
  // Corners from the photographs, in metres round the middle of the plot.
  const [west, fold, south]: Point[] = [
    [-25.95, 14.2],
    [-11.95, 25.5],
    [-8.55, 25],
  ];
  const east: Point = [south[0] + 37.9 * 0.719, south[1] - 37.9 * 0.695];
  const mid: Point = [(west[0] + east[0]) / 2, (west[1] + east[1]) / 2];
  const back = ([x, z]: Point): Point => [mid[0] * 2 - x, mid[1] * 2 - z];
  const ring = [west, fold, south, east, back(fold), back(south)];
  const wall: Storey[] = [
    { y: DEEP, p: ring },
    { y: TOP, p: ring },
  ];
  m.tower(wall, JOINT, null);
  m.plate({ y: TOP - 3, p: grow(ring, -0.05) }, ROOF);
  const half = (named: boolean) => {
    const turn = (a: Point, b: Point) =>
      Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    const wide = Math.hypot(fold[0] - west[0], fold[1] - west[1]);
    m.at(west[0], 0, west[1], turn(west, fold), () =>
      end(m, wide, named ? 12 : 6),
    );
    const cut = Math.hypot(south[0] - fold[0], south[1] - fold[1]);
    m.at(fold[0], 0, fold[1], turn(fold, south), () =>
      mirrorStrip(m, [0, cut], named ? 3 : 2, 0.1, 1),
    );
    m.at(south[0], 0, south[1], turn(south, east), () => {
      pane(m, 0, 0.6, BASE, TOP, 0.1, chrome("#3f5f96"));
      long(m, named);
    });
  };
  half(true);
  m.at(mid[0], 0, mid[1], Math.PI, () =>
    m.at(-mid[0], 0, -mid[1], 0, () => half(false)),
  );
  m.at(south[0], 0, south[1], 0.7679, () => foot(m));
  m.box([mid[0], TOP - 3, mid[1]], [9, 5.5, 9], white, 0.7679);
  return finish(m, 0);
}
