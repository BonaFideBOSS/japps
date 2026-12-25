// Manchester Tower at the island of Al Seba Street: tan stone in columns of loggias,
// windows and round balconies that change every few floors, three belts and slanted
// piers over the shops. Read floor by floor on photographs from the street, December
// 2026; the two sides away from the street repeat the two seen ones.
import { facade, lamp, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { bow, cells, skirt, tube } from "./seba-balcony";
import { manchesterShops, manchesterSideShops } from "./seba-manchester-shops";
import { paving } from "./seba-plan";
import { type Front, hung, onWall } from "./seba-walls";
import type { Street } from "./street-kit";
import { faces, near } from "./street-shapes";
import { letters } from "./street-signs";

type To = (p: Point) => Point;
type Range = [first: number, last: number];

const TAN = "#a08d78";
const STONE = hung("#a08d78", 2.4, 1.86, 0.03);
const TRIM = paint("#a9967f", 0.04);
const DARK = "#2b1d12";
const BLUE = "#39708a";
/** Floor k of the flats, from the first above the slanted piers to the 29th. */
const K = 3.72;
const y = (k: number) => 9.5 + K * k;
const TOP = y(29);

const strip = (
  f: Front,
  x: Point,
  [a, b]: Range,
  open: Point,
  glass = DARK,
  deep = 1.4,
) => cells(f, x, y(a), b - a + 1, { storey: K, open, wall: TAN, glass, deep });

/** Round balconies on floors a to b; steel bars above their solid front. */
function rounds(
  f: Front,
  [x0, x1]: Point,
  [a, b]: Range,
  out: number,
  back = 0,
  n = 6,
) {
  const skin = { front: TRIM, under: paint("#7f6f5e", 0.03) };
  for (let k = a; k <= b; k++) {
    const line = bow(x0, x1, out + back, n).map(
      ([x, z]): Point => [x, z - back],
    );
    skirt(f, line, y(k) - 0.5, y(k) + 0.62, skin);
    // Bars of steel: tubes where one can look at them, flat bands further up.
    near(f.m, () => {
      for (const v of [0.82, 1.04])
        if (k < 5) tube(f, line, y(k) + v, 0.04, TRIM);
        else
          f.m.sheet(
            line.length - 1,
            1,
            (u, t) => {
              const [x, z] = line[Math.round(u * (line.length - 1))];
              return [x, y(k) + v - 0.03 + 0.06 * t, z - 0.02];
            },
            TRIM,
          );
    });
  }
}

/** A deep niche over two columns with round balconies in it. */
function niche(f: Front, [x0, x1]: Point, [a, b]: Range, balcony: Point) {
  const [y0, y1] = [y(a) - 0.5, y(b) + 3.1];
  f.reveal([x0, y0, x1, y1], 1.8, STONE);
  cells(f, [x0, x1], y(a), b - a + 1, {
    storey: K,
    open: [1.5, 2.6],
    wall: TAN,
    glass: DARK,
    deep: 0.2,
    across: 2,
    z: -1.8,
  });
  rounds(f, balcony, [a, b], 0.75, 1.8);
}

/** Three stone belts that stand out like shelves on short brackets. */
function belts(f: Front, x0: number, x1: number, step: number) {
  for (const v of [17.1, 20.95, 24.8]) {
    f.box([x0, v, x1, v + 0.42], [0, 0.7], TRIM);
    near(f.m, () => {
      for (let x = x0 + step / 2; x < x1; x += step)
        f.box([x - 0.22, v - 0.7, x + 0.22, v], [0, 0.45], TRIM);
    });
  }
}

/** The narrow front, x from its left corner; `shops` only towards the island. */
function narrow(f: Front, shops: boolean) {
  const { m } = f;
  const plain = (a: number, b: number, y0 = 6.5, y1 = TOP + 1.6) =>
    f.wall([a, y0, b, y1], STONE);
  // Column A at the left corner.
  strip(f, [0, 2.9], [0, 7], [2.3, 2.7]);
  strip(f, [0, 2.9], [8, 13], [2.5, 2.5]);
  strip(f, [0, 2.9], [14, 28], [2.3, 2.7]);
  rounds(f, [0.3, 3], [0, 7], 1, 0, 5);
  rounds(f, [0.3, 3], [14, 25], 1.1, 0, 5);
  // B and E: loggias, blue windows from the ninth floor, loggias again.
  for (const [x, w] of [
    [[3.6, 8] as Point, 2.35],
    [[14.8, 19.6] as Point, 2.2],
  ] as [Point, number][]) {
    strip(f, x, [0, 7], [w, 2.45]);
    strip(f, x, [8, 17], [w, 2.55], BLUE, 0.22);
    strip(f, x, [18, 28], [w, 2.35]);
  }
  // C and D: loggias, and the deep niches with round balconies.
  for (const x of [
    [8, 11.1],
    [12.3, 14.8],
  ] as Point[])
    for (const r of [
      [0, 3],
      [7, 8],
      [22, 25],
    ] as Range[])
      strip(f, x, r, [2.3, 2.45]);
  for (const r of [
    [4, 6],
    [9, 21],
    [26, 28],
  ] as Range[])
    niche(f, [8, 14.9], r, [9, 14.6]);
  for (const [a, b] of [
    [0, 3],
    [7, 8],
    [22, 25],
  ] as Range[])
    plain(11.1, 12.3, y(a) - 1.27, y(b) + 2.5);
  // F at the right corner.
  strip(f, [19.6, 22.6], [0, 28], [2.4, 2.5]);
  rounds(f, [19.2, 22.9], [0, 9], 1.25, 0, 6);
  rounds(f, [19.2, 22.9], [20, 25], 1.25, 0, 6);
  plain(2.9, 3.6);
  // Slanted piers between the shops and the first floor of loggias.
  f.wall([0, 6.4, 22.6, 8.3], STONE, [
    [4.7, 6.4, 7.1, 8.2],
    [8.3, 6.4, 10.6, 8.2],
    [12.3, 6.4, 14.5, 8.2],
    [15.8, 6.4, 18, 8.2],
  ]);
  f.wall([4.6, 6.4, 18.1, 8.3], paint("#2b2824"), [], -1.2);
  const fins: Vec[] = [];
  for (const [a, b] of [
    [3.2, 4.7],
    [7.1, 8.3],
    [10.6, 12.3],
    [14.5, 15.8],
    [18, 19.3],
  ])
    fins.push(
      [a + 0.35, 6.4, 0.75],
      [b + 0.35, 6.4, 0.75],
      [b, 9.1, 0.12],
      [a, 9.1, 0.12],
    );
  faces(m, fins, TRIM);
  f.box([3.1, 8.3, 19.4, 9.2], [0, 0.14], TRIM);
  belts(f, 2.4, 19.6, 3.6);
  if (!shops) return f.wall([0, -0.5, 22.6, 6.5], STONE);
  f.box([8.5, 8.2, 14.1, 9.5], [0, 0.32], paint("#17140f", 0.05));
  letters(m, "MANCHESTER TOWER", [11.3, 8.56, 0.32], 0, {
    high: 0.4,
    font: "deco",
    color: "#c9a94f",
    light: "front",
    strong: 0.4,
    wide: 4.6,
  });
  letters(m, "برج مانشستر", [11.3, 9.12, 0.32], 0, {
    high: 0.3,
    color: "#c9a94f",
    wide: 4.4,
  });
  return manchesterShops(f);
}

/** The long side: glass corner, a bank of wide round balconies, more niches. */
function broad(f: Front, shops: boolean) {
  const w = f.wide;
  const foot = 6.5;
  f.wall([0, foot, 5, TOP + 1.6], STONE);
  // A bay of blue panes low and between floors six and fifteen.
  const bay = (a: number, b: number) =>
    cells(f, [5, 10.2], y(a), b - a + 1, {
      storey: K,
      open: [4.7, 2.9],
      wall: TAN,
      glass: "#6da3bd",
      deep: 0.08,
    });
  bay(0, 0);
  strip(f, [5, 10.2], [1, 4], [1.35, 1.5], DARK, 0.35);
  bay(5, 14);
  strip(f, [5, 10.2], [15, 28], [1.35, 1.5], DARK, 0.35);
  strip(f, [10.2, 12.6], [0, 28], [0.75, 0.85], DARK, 0.3);
  // The bank of balconies over all floors.
  cells(f, [12.6, 25.2], y(0), 29, {
    storey: K,
    open: [3.7, 2.7],
    wall: TAN,
    glass: DARK,
    deep: 0.35,
    across: 3,
  });
  rounds(f, [12.8, 25], [0, 28], 1.9, 0, 9);
  // Base with narrow openings, and the columns above it.
  cells(f, [25.2, w], y(0), 5, {
    storey: K,
    open: [1.15, 2.6],
    wall: TAN,
    glass: DARK,
    deep: 1.2,
    across: 6,
  });
  belts(f, 25.6, w - 0.8, 2.8);
  strip(f, [25.2, 30], [5, 28], [1.45, 1.7], DARK, 0.4);
  for (const [r, deep] of [
    [[5, 8], true],
    [[9, 12], false],
    [[13, 17], true],
    [[18, 21], false],
    [[22, 25], true],
    [[26, 28], false],
  ] as [Range, boolean][])
    if (deep) {
      f.reveal([30, y(r[0]) - 0.5, 35, y(r[1]) + 3.1], 1.8, STONE);
      cells(f, [30, 35], y(r[0]), r[1] - r[0] + 1, {
        storey: K,
        open: [1.5, 2.6],
        wall: TAN,
        glass: DARK,
        deep: 0.2,
        z: -1.8,
      });
      rounds(f, [30.8, 34.4], r, 0.7, 1.8, 5);
    } else
      cells(f, [30, 35], y(r[0]), r[1] - r[0] + 1, {
        storey: K,
        open: [1.45, 1.7],
        wall: TAN,
        glass: DARK,
        deep: 0.4,
        across: 2,
      });
  strip(f, [35, w], [5, 28], [1.45, 1.7], DARK, 0.4);
  if (shops) manchesterSideShops(f);
  else f.wall([0, -0.5, w, foot + 1.8], STONE);
}

export function manchester(m: Street, to: To) {
  // Corners north-east, north-west, south-west, south-east.
  const [a, b, c, d]: Point[] = [
    [-752.9, 1080.2],
    [-775, 1085.1],
    [-765.7, 1126.3],
    [-743.6, 1121.4],
  ];
  const base = paving(-764, 1082);
  onWall(m, to(a), to(b), (f) => narrow(f, true), base);
  onWall(m, to(b), to(c), (f) => broad(f, true), base);
  onWall(m, to(c), to(d), (f) => narrow(f, false), base);
  onWall(m, to(d), to(a), (f) => broad(f, false), base);
  const inner = [a, b, c, d].map(([x, z]): Point => {
    const [u, v] = [x + 759.3, z - 1103.3];
    return to([-759.3 + u * 0.985, 1103.3 + v * 0.985]);
  });
  m.plate({ y: base + TOP + 0.4, p: inner }, paint("#8d8274"));
  const [cx, cz] = to([-759.3, 1103.3]);
  m.at(cx, base + TOP, cz, 0.218, () => {
    m.box(
      [0, 0, 0],
      [13, 5.2, 26],
      facade(TAN, DARK, { pane: 3.2, storey: 5.2, band: 0.4, pier: 0.5 }),
    );
    m.box([0, 5.2, 0], [14.4, 0.5, 27.6], TRIM);
    m.box([0, 0.2, 17.4], [0.3, 0.2, 0.3], lamp("#c43020", 0.8));
  });
}
