// The Belvedere behind the garden wall of Al Seba Street: sand-coloured, its eastern end
// round with a balcony on every floor, dark blue rails, a pink foot and portal and the
// long white name board on the roof. After photographs from the street, December 2026;
// the back repeats the front.
import { facade, metal, paint, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import { cells } from "./seba-balcony";
import { paving } from "./seba-plan";
import { type Front, onWall, type Rect } from "./seba-walls";
import { pane, type Street } from "./street-kit";
import { faces, near, rod } from "./street-shapes";
import { letters } from "./street-signs";

type To = (p: Point) => Point;

const SAND = paint("#cfb07e", 0.04);
const TRIM = paint("#d6ba8c", 0.04);
const PINK = paint("#bd8a7e", 0.04);
const UNDER = paint("#a88f68", 0.03);
const F = 3.38;
const [LONG, DEEP, TOP] = [53, 22, 24.2];
const GLASS = "#35608f";

/** Window with a white frame in a slightly raised border. */
function sash(f: Front, [x0, y0, x1, y1]: Rect) {
  f.window([x0, y0, x1, y1], SAND, {
    deep: 0.22,
    glass: "#3a6a92",
    frame: "#dfe0dc",
    bars: [0.5],
    rows: [0.42],
  });
  near(f.m, () => {
    f.box([x0 - 0.22, y1 + 0.1, x1 + 0.22, y1 + 0.2], [0, 0.05], TRIM);
    f.box([x0 - 0.22, y0 - 0.2, x1 + 0.22, y0 - 0.1], [0, 0.05], TRIM);
  });
}
/** Open balcony in the wall, dark blue glass across its foot. */
function open(f: Front, r: Rect, rail = 0.95) {
  f.loggia(r, SAND, {
    deep: 1.7,
    glass: "#3b4a50",
    side: "#b89a6c",
    door: [0.1, 0.5],
    bars: [0.5],
    rows: [],
  });
  f.rail([r[0], r[2]], r[1], { high: rail, z: -0.05, hex: GLASS, body: 0.62 });
}

/** The street front from the round end (x 8.3) westwards. */
function front(f: Front) {
  const { m } = f;
  const row = (
    x0: number,
    x1: number,
    y: number,
    high: number,
    list: number[],
  ) => list.map((k): Rect => [x0, y + F * k, x1, y + high + F * k]);
  const windows: Rect[] = [
    ...row(10, 11.6, 8, 1.9, [0, 1, 2, 3]),
    [10, 5.5, 11.6, 6.5],
    [12.7, 5.5, 14.4, 6.5],
    [13.1, 21.9, 14.7, 22.5],
    [22.5, 20.9, 24, 22.7],
    [25.8, 20.9, 27.3, 22.7],
    ...row(37.8, 39.5, 8.1, 1.9, [0, 1, 2, 3]),
    ...row(40.9, 42.5, 8.1, 1.9, [0, 1, 2, 3]),
    [35.9, 22.2, 37.6, 23],
    [37.8, 5.5, 39.5, 6.5],
  ];
  const loggias: Rect[] = [
    ...row(12.7, 14.4, 8, 1.9, [0, 1, 2, 3]),
    ...row(15.8, 21.4, 7.9, 2.1, [0, 1, 2, 3]),
    [16, 20.9, 20.9, 22.7],
    ...row(29.9, 35.6, 7.9, 2.1, [0, 1, 2, 3]),
    [29.1, 21, 34, 22.9],
    ...row(44.7, 51.8, 8, 2.1, [0, 1, 2, 3]),
  ];
  f.wall([8.3, 5.4, LONG, TOP], SAND, [...windows, ...loggias]);
  f.wall([8.3, -0.5, LONG, 5.4], PINK);
  f.box([8.3, 5.3, LONG, 5.45], [0, 0.1], TRIM);
  for (const r of windows) sash(f, r);
  for (const r of loggias) open(f, r);
  // Box that stands out between the second and the third stack, a terrace on it.
  const box: Rect = [21.9, 7.7, 29.9, 18.5];
  const holes = [
    ...row(23.3, 24.9, 7.9, 1.9, [0, 1, 2]),
    ...row(26.2, 27.9, 7.9, 1.9, [0, 1, 2]),
  ];
  const quad = (a: Point, b: Point, y0: number, y1: number): Vec[] => [
    [a[0], y0, a[1]],
    [b[0], y0, b[1]],
    [b[0], y1, b[1]],
    [a[0], y1, a[1]],
  ];
  m.at(0, 0, 0.9, 0, () => {
    f.wall(box, SAND, holes);
    for (const [i, r] of holes.entries()) (i < 3 ? sash : open)(f, r);
    f.rail([box[0], box[2]], box[3], {
      high: 0.95,
      z: -0.08,
      hex: GLASS,
      body: 0.62,
    });
  });
  faces(
    m,
    [
      ...quad([box[0], 0], [box[0], 0.9], box[1], box[3]),
      ...quad([box[2], 0.9], [box[2], 0], box[1], box[3]),
    ],
    SAND,
  );
  faces(
    m,
    [
      [box[0], box[3], 0.9],
      [box[2], box[3], 0.9],
      [box[2], box[3], 0],
      [box[0], box[3], 0],
    ],
    UNDER,
  );
  // Pink portal with two tall openings.
  const portal: Rect[] = [
    [16.6, 4.6, 18.2, 6.6],
    [19.5, 4.4, 21, 6.5],
  ];
  m.at(0, 0, 0.75, 0, () => {
    f.wall([15.3, -0.5, 22.6, 7.75], PINK, portal);
    for (const r of portal)
      f.loggia(r, PINK, { deep: 0.7, glass: "#2d3c46", bars: [0.5], rows: [] });
  });
  faces(
    m,
    [
      ...quad([15.3, 0], [15.3, 0.75], -0.5, 7.75),
      ...quad([22.6, 0.75], [22.6, 0], -0.5, 7.75),
      [15.3, 7.75, 0.75],
      [22.6, 7.75, 0.75],
      [22.6, 7.75, 0],
      [15.3, 7.75, 0],
    ],
    PINK,
  );
  // Eaves, parapet and the name on its white board.
  f.box([8, TOP - 0.2, LONG, TOP + 0.05], [-0.6, 1.3], UNDER);
  f.box([8, TOP, LONG, TOP + 1.2], [-0.5, 1.35], SAND);
  f.box([18.3, TOP + 0.05, 45.2, TOP + 2], [1.35, 1.5], paint("#dcdad3", 0.1));
  const ink = { color: "#4c4a48", side: "#6a6764", deep: 0.12 } as const;
  letters(m, "The Belvedere", [24, TOP + 1, 1.5], 0, {
    ...ink,
    high: 0.95,
    font: "script",
    wide: 10,
  });
  letters(m, "البيلفيدير", [39.2, TOP + 1.05, 1.5], 0, {
    ...ink,
    high: 0.9,
    wide: 10.4,
  });
}

/** Half round end: a solid parapet and blue glass on every floor. */
function round(m: Street) {
  const edge: Point[] = [
    [8.35, 0.75],
    [6.2, 0.6],
    [4.2, 0.05],
    [2.5, -0.95],
    [1.2, -2.5],
    [0.35, -4.6],
    [0.05, -7.2],
    [0.05, -14.8],
    [0.35, -17.4],
    [1.2, -19.5],
    [2.5, -21.05],
    [4.2, -22.05],
    [6.2, -22.6],
    [8.35, -22.75],
  ];
  const middle: Point = [8.35, -11];
  const inner = edge.map(([x, z]): Point => {
    const [u, v] = [x - middle[0], z - middle[1]];
    return [middle[0] + u * 0.78, middle[1] + v * 0.84];
  });
  m.solid(
    inner,
    5.4,
    TOP,
    facade("#b89a6c", "#34434a", {
      pane: 3.4,
      storey: F,
      band: 0.28,
      pier: 0.42,
      depth: 0.15,
    }),
    UNDER,
  );
  m.solid(edge, -0.5, 5.4, PINK, TRIM);
  const steel = metal("#c4c6c4", 0.06);
  for (let k = 0; k < 6; k++) {
    const y = 6.95 + F * k;
    const last = k === 5;
    m.solid(edge, y, y + (last ? 1.45 : 1.02), SAND, last ? UNDER : TRIM);
    if (k > 3) continue;
    for (let i = 1; i < edge.length; i++) {
      const [[a, p], [b, q]] = [edge[i - 1], edge[i]];
      const high = y + 1.02;
      pane(
        m,
        [
          [b, high, q],
          [a, high, p],
          [a, high + 0.72, p],
          [b, high + 0.72, q],
        ],
        { hex: GLASS, body: 0.55 },
      );
    }
    near(m, () =>
      rod(
        m,
        edge.map(([x, z]): Vec => [x, y + 1.76, z]),
        0.03,
        steel,
        4,
      ),
    );
  }
  // Aerials over the edge of the roof.
  near(m, () => {
    for (const [x, z] of [
      [2.6, -3],
      [3.9, -2],
      [7.4, -1],
      [10.6, -1.4],
      [12, -1.4],
    ]) {
      rod(m, [x, TOP, z, x, TOP + 3, z], 0.05, steel, 5);
      m.box(
        [x + 0.16, TOP + 1.5, z + 0.1],
        [0.24, 1.3, 0.14],
        paint("#c9cbca"),
      );
    }
  });
}

export function belvedere(m: Street, to: To) {
  // From the eastern end to the west along the street, and the depth behind.
  const a: Point = [-871.4, 1077.7];
  const b: Point = [a[0] - 0.971 * LONG, a[1] - 0.2391 * LONG];
  const base = paving(-890, 1070);
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      front(f);
      round(m);
      // The other sides with the same grid of openings.
      const grid = {
        storey: F,
        open: [1.7, 1.9] as Point,
        wall: "#cfb07e",
        glass: "#34566f",
        deep: 0.22,
      };
      onWall(m, [LONG, 0], [LONG, -DEEP], (g) => {
        cells(g, [0, DEEP], 8, 5, { ...grid, across: 5 });
        g.wall([0, -0.5, DEEP, 6.6], PINK).wall([0, 23.4, DEEP, TOP], SAND);
      });
      onWall(m, [LONG, -DEEP], [8.3, -DEEP], (g) => {
        cells(g, [0, g.wide], 8, 5, { ...grid, across: 12 });
        g.wall([0, -0.5, g.wide, 6.6], PINK).wall([0, 23.4, g.wide, TOP], SAND);
      });
      m.plate(
        {
          y: TOP + 0.3,
          p: [
            [8, 0.5],
            [LONG, 0.5],
            [LONG, -DEEP],
            [8, -DEEP],
          ],
        },
        paint("#a89d8a"),
      );
      m.box([30, TOP + 0.3, -12], [16, 2.6, 7], tile("#c5b392", 0.03));
    },
    base,
  );
}
