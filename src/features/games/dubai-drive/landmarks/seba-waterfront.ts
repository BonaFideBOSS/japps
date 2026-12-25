// Two towers across the southern lane of Al Seba Street, floor by floor after photographs
// from the street, December 2026: Trident Waterfront, a white slab between dark green
// glass and a stack of big round balconies, and The Zen, blue glass and wavy white slabs
// with piers above its roof. The sides away from the street follow the seen ones.
import { facade, metal, paint, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import { arc, cells, type DeckLook, deck } from "./seba-balcony";
import { paving } from "./seba-plan";
import { bays, type TowerLook } from "./seba-tower";
import { type Front, hung, onWall, type Rect } from "./seba-walls";
import type { Street } from "./street-kit";
import { block, faces, near, rod } from "./street-shapes";
import { letters } from "./street-signs";

type To = (p: Point) => Point;

const PALE = "#d3d1c9";
const TILES = hung(PALE, 1.5, 0.93, 0.04);
const WHITE = paint(PALE, 0.05);
const TAN = "#c5b89f";
const UNDER = paint("#9b968c", 0.03);
const GREEN = "#17342f";
const F = 3.72;
const [FOOT, N] = [8.6, 24];
const TOP = FOOT + N * F;

const ROUND: DeckLook = {
  front: WHITE,
  under: UNDER,
  floor: paint("#a9a59b"),
  high: 0.85,
  glass: 0.55,
  hex: "#7d97a8",
  body: 0.5,
};

const greenGlass = (pane: number) =>
  facade("#22403a", GREEN, {
    pane,
    storey: F / 2,
    band: 0.04,
    pier: 0.04,
    depth: 0.05,
  });

/** Front with the slab and the stack; x from its left end, `words` at the street. */
function slabFront(f: Front, words: boolean) {
  const { m } = f;
  const w = f.wide;
  const high = TOP - 9;
  // Strip of green glass, the slab with one column of balconies in it.
  f.wall([1.9, 0, 2.5, high], greenGlass(0.6), [], -0.25);
  const holes = Array.from(
    { length: N - 3 },
    (_, k): Rect => [5, FOOT + F * k + 0.2, 8.1, FOOT + F * k + 2.95],
  );
  f.wall([2.5, FOOT, 9.9, high + 3], TILES, holes);
  for (const [k, r] of holes.entries()) {
    f.reveal(r, 1.6, WHITE, UNDER);
    f.wall([r[0], r[1], r[2], r[3]], paint("#4a4640", 0.02), [], -1.6);
    f.glass([r[0] + 0.3, r[1], r[0] + 1.9, r[3] - 0.4], -1.55, "#33444c");
    if (k < 8)
      f.rail([r[0], r[2]], r[1], {
        high: 1,
        z: -0.05,
        hex: "#7d97a8",
        body: 0.5,
      });
    else
      f.wall([r[0], r[1], r[2], r[1] + 1], paint("#7f97a6", 0.04), [], -0.05);
  }
  // Dark recess with panes, then the big round balconies over a drum of glass.
  f.wall([9.9, 0, 12.9, TOP], greenGlass(1.5), [], -1);
  f.box([12.9, FOOT + 5, 13.3, TOP], [-1, 0.1], WHITE);
  const edge = arc([13.2, 0.1], [17.4, 5.2], [20.6, -1.6], 12).map(
    ([x, z]): Point => [x, z],
  );
  const wall = edge.map((_, i): Point => [13.2 + (7.2 * i) / 12, -2.2]);
  cells(f, [13.3, 20.4], FOOT + 2 * F + 0.3, N - 2, {
    storey: F,
    open: [6, 2.9],
    wall: "#8f8a80",
    glass: "#2f3b42",
    deep: 0.3,
    z: -2.2,
  });
  for (let k = 2; k < N; k++) deck(m, edge, wall, FOOT + F * k - 0.5, ROUND);
  const drum = (y0: number, y1: number, k: number) => {
    const line = arc([13.2, 0.1], [17.4, 5.2 * k], [20.6, -1.6], 10);
    for (let i = 1; i < line.length; i++)
      onWall(m, line[i - 1], line[i], (g) =>
        g.wall(
          [0, y0, g.wide, y1],
          facade("#5a8d8a", "#3f8f96", {
            pane: g.wide,
            storey: 3.1,
            band: 0.03,
            pier: 0.05,
            depth: 0.04,
          }),
        ),
      );
  };
  drum(8.6, 14.9, 1);
  deck(m, edge, wall, 14.9, { ...ROUND, high: 0.7, glass: 0 });
  drum(0, 8, 0.8);
  deck(m, edge, wall, 8, { ...ROUND, high: 0.6, glass: 0 });
  // Open frame of beams between the slab and the stack near the top.
  for (const y of [high + 3.2, high + 6.6, high + 9.8])
    f.box([2.5, y, 13.4, y + 0.55], [-1.4, 0.3], WHITE);
  near(m, () => {
    for (const y of [high - 0.5, high + 3.6])
      rod(m, [5, y + 3.4, 0, 9.6, y, 0], 0.16, WHITE, 6);
  });
  f.box([2.5, high + 3, 4.2, TOP + 3.4], [-1.2, 0], TILES);
  // Dark wooden foot with the golden script.
  f.wall([2.5, 0, 9.9, FOOT], tile("#2e221b", 0.02), [], -0.4);
  f.box([2.5, FOOT - 0.4, 9.9, FOOT], [-0.4, 0.1], WHITE);
  if (words)
    letters(m, "Waterfront", [5.9, 7, -0.38], 0, {
      high: 0.95,
      font: "script",
      color: "#d9b56a",
      metal: true,
      light: "back",
      glow: "#ffdf9e",
      wide: 5,
    });
  f.wall([0, 0, 1.9, high], hung(TAN, 1.5, 0.93, 0.03), [], -0.2);
  f.wall([w - 1.2, 0, w, 14], WHITE, [], -1.8);
}

/** Long tan side: slanting boxes of blue glass, a column of small windows. */
function longSide(f: Front, first: boolean) {
  const { m } = f;
  const w = f.wide;
  const tan = hung(TAN, 1.5, 0.93, 0.03);
  const x = (v: number) => (first ? v : w - v);
  const rect = (a: number, y0: number, b: number, y1: number): Rect => [
    Math.min(x(a), x(b)),
    y0,
    Math.max(x(a), x(b)),
    y1,
  ];
  f.wall([0, 0, w, FOOT], tile("#8b867b", 0.02));
  const near5 = rect(w - 3.6, FOOT, w - 1.9, TOP - 9);
  cells(f, [near5[0], near5[2]], FOOT + 1.2, N - 3, {
    storey: F,
    open: [0.8, 1],
    wall: TAN,
    glass: "#33424a",
    deep: 0.2,
  });
  f.wall(rect(w - 1.9, FOOT, w, TOP - 9), tan);
  f.wall(rect(w - 11, FOOT, w - 3.6, TOP - 6), tan);
  f.wall(
    rect(3, FOOT, w - 11, TOP - 4),
    facade(PALE, "#5e88a6", {
      pane: 2.6,
      storey: F,
      band: 0.3,
      pier: 0.24,
      depth: 0.3,
    }),
  );
  f.wall(rect(0, FOOT, 3, TOP - 4), tan);
  // Boxes that stand out askew on every floor.
  const [glass, sides]: Vec[][] = [[], []];
  for (const v of [6.5, 12.5, 18.5]) {
    if (v > w - 12) continue;
    for (let k = 0; k < N - 2; k++) {
      const [a, b] = [x(v) - 1.3, x(v) + 1.3];
      const [y0, y1] = [FOOT + F * k + 0.5, FOOT + F * k + 3];
      const [p, q] = first ? [1.1, 0.15] : [0.15, 1.1];
      glass.push([a, y0, p], [b, y0, q], [b, y1, q], [a, y1, p]);
      sides.push([a, y1, p], [b, y1, q], [b, y1, 0], [a, y1, 0]);
      sides.push([a, y0, 0], [b, y0, 0], [b, y0, q], [a, y0, p]);
      sides.push([a, y0, 0], [a, y0, p], [a, y1, p], [a, y1, 0]);
      sides.push([b, y0, q], [b, y0, 0], [b, y1, 0], [b, y1, q]);
    }
  }
  faces(m, glass, metal("#7fa3bb", 0.05));
  faces(m, sides, WHITE);
}

export function trident(m: Street, to: To) {
  const base = paving(-815, 1116);
  const [a, b, c, d]: Point[] = [
    [-805.2, 1116.4],
    [-827.2, 1116.5],
    [-827, 1160.6],
    [-805, 1160.5],
  ];
  onWall(m, to(a), to(b), (f) => slabFront(f, true), base);
  onWall(m, to(c), to(d), (f) => slabFront(f, false), base);
  onWall(m, to(b), to(c), (f) => longSide(f, true), base);
  onWall(m, to(d), to(a), (f) => longSide(f, false), base);
  // Small round balconies at the corners beside the green strip.
  for (const [p, s] of [
    [a, 1],
    [c, -1],
  ] as [Point, number][]) {
    const line = arc(
      [p[0] - 1.8 * s, p[1] - 0.05 * s],
      [p[0] - 0.2 * s, p[1] - 1.1 * s],
      [p[0] + 0.3 * s, p[1] + 1.4 * s],
      6,
    );
    const back = line.map((): Point => [p[0] - 0.6 * s, p[1] + 0.9 * s]);
    for (let k = 0; k < N - 3; k++)
      deck(m, line.map(to), back.map(to), base + FOOT + F * k - 0.4, {
        ...ROUND,
        high: 0.7,
        glass: 0.6,
      });
  }
  const ring = [a, b, c, d].map(to);
  m.plate({ y: base + TOP - 5, p: ring }, paint("#a5a196"));
  const [x, z] = to([-816, 1138]);
  m.at(x, base + TOP - 5, z, 0, () => {
    m.box([0, 0, 0], [11, 6.5, 22], TILES);
    m.box([0, 6.5, 0], [12.4, 0.6, 24], WHITE);
  });
}

const CLOUD = "#d8d5cb";
const ZF = 3.45;
const [ZFOOT, ZN] = [7, 13];
const ZTOP = ZFOOT + ZN * ZF;
const ZEN: TowerLook = {
  skin: paint(CLOUD, 0.05),
  hex: CLOUD,
  glass: "#2f5d9b",
  storey: ZF,
  edge: paint("#dedbd1", 0.05),
  under: paint("#9a958a", 0.03),
  out: 1.5,
  high: 0.75,
  rail: 0.6,
  railHex: "#a4bcc6",
  panes: 3,
  band: 0.1,
};
const WAVE: DeckLook = {
  front: paint("#dedbd1", 0.05),
  under: paint("#9a958a", 0.03),
  high: 0.8,
  glass: 0.6,
  hex: "#a4bcc6",
  body: 0.4,
};

/** Long side of The Zen: glass with short pale bands, three stacks between piers. */
function zenSide(f: Front, crown: boolean) {
  const w = f.wide;
  bays(
    f,
    [
      ["glass", 8.4],
      ["tray", 4.6],
      ["pier", 1],
      ["tray", 3.7],
      ["pier", 1.2],
      ["tray", 5],
      ["glass", 9.9],
    ],
    ZFOOT,
    ZN,
    ZEN,
  );
  const k = w / 33.8;
  const band = paint("#dedbd1", 0.05);
  for (let i = 0; i < ZN; i++) {
    const y = ZFOOT + ZF * i;
    f.box([1 * k, y - 0.1, 6 * k, y + 0.72], [0, 0.5], band);
    f.box([26 * k, y - 0.1, 33 * k, y + 0.72], [0, 0.5], band);
  }
  if (!crown) return;
  // Higher part in the middle: blue glass, piers and a lattice between them.
  const [y0, y1] = [ZTOP, ZTOP + 9];
  const blue = facade("#cfd6da", "#2f5d9b", {
    pane: 1.4,
    storey: 1.7,
    band: 0.05,
    pier: 0.02,
    depth: 0.04,
  });
  f.wall([0.6 * k, y0, 12.8 * k, y1], blue);
  f.wall([18.6 * k, y0, 24.4 * k, y0 + 7.4], blue);
  for (const x of [13.4, 15.7, 18])
    f.box([(x - 0.5) * k, y0, (x + 0.5) * k, y1 + 1], [-0.8, 1.2], band);
  for (let y = y0 + 1; y < y1; y += 1.15)
    f.box([13.9 * k, y, 17.5 * k, y + 0.35], [0, 0.7], band);
  f.box([-0.6, y1, 12.8 * k, y1 + 0.7], [-7, 1.1], band);
  f.box([18.4 * k, y0 + 7.4, 25 * k, y0 + 8], [-7, 1.1], band);
}

/** Narrow front: pier, windows, a hollow of wavy slabs, a round bay of glass. */
function zenEnd(f: Front) {
  const { m } = f;
  const w = f.wide;
  const band = paint("#dedbd1", 0.05);
  f.box([0.2, 0, 1.1, ZTOP + 6.4], [-0.6, 0.6], band);
  f.wall(
    [1.1, ZFOOT, 3.4, ZTOP],
    facade(CLOUD, "#2f5d9b", {
      pane: 1.1,
      storey: ZF,
      band: 0.24,
      pier: 0.05,
      depth: 0.1,
    }),
  );
  f.box([3.6, ZFOOT, 4.2, ZTOP], [-0.4, 0.5], band);
  // One slab line for the whole hollow and the bay beside it.
  const line: Point[] = [
    [3.4, 0.9],
    [6, 0.6],
    [8, 0],
    [9.6, 0.4],
    [11, 1.7],
    [13, 2.6],
    [15.4, 2.7],
    [17.6, 1.9],
    [19.2, 0.4],
    [w, -1.6],
  ];
  const back = line.map(
    ([x], i): Point => [x, i > 3 && i < 8 ? line[i][1] - 1 : -2.6],
  );
  for (let k = 0; k <= ZN; k++) deck(m, line, back, ZFOOT + ZF * k - 0.4, WAVE);
  f.wall([4.2, ZFOOT, 9.8, ZTOP], paint("#5d5850", 0.02), [], -2.6);
  for (let i = 4; i < 9; i++)
    onWall(m, [back[i - 1][0], back[i - 1][1]], [back[i][0], back[i][1]], (g) =>
      g.wall(
        [0, ZFOOT, g.wide, ZTOP],
        facade(CLOUD, "#46649a", {
          pane: g.wide / 2,
          storey: ZF,
          band: 0.1,
          pier: 0.05,
          depth: 0.08,
        }),
      ),
    );
  f.box([13, ZTOP, 15.6, ZTOP + 7], [-1, 0.6], band);
  f.box([1.1, ZTOP, 12, ZTOP + 3.2], [-6, -1.4], paint(CLOUD, 0.05));
  near(m, () => {
    for (let i = 0; i < 9; i++)
      f.box(
        [3.4 + i, ZTOP + 5.6, 3.6 + i, ZTOP + 5.8],
        [-6, 0.4],
        paint("#7a5748", 0.03),
      );
  });
}

export function zen(m: Street, to: To) {
  const base = paving(-863, 1120);
  const [a, b, c, d]: Point[] = [
    [-852, 1120.1],
    [-876.2, 1120.3],
    [-875.9, 1161.6],
    [-851.7, 1161.4],
  ];
  onWall(m, to(a), to(b), zenEnd, base);
  onWall(m, to(c), to(d), zenEnd, base);
  onWall(m, to(b), to(c), (f) => zenSide(f, false), base);
  onWall(m, to(d), to(a), (f) => zenSide(f, true), base);
  // Balconies round the corners between the fronts.
  for (const [p, s] of [
    [a, 1],
    [c, -1],
  ] as [Point, number][]) {
    const line = arc(
      [p[0] + 0.2 * s, p[1] - 0.6 * s],
      [p[0] + 2.4 * s, p[1] + 1.6 * s],
      [p[0] + 1.6 * s, p[1] + 7 * s],
      8,
    );
    const back = line.map(
      (_, i): Point => [p[0] - 0.4 * s, p[1] + ((1 + 6 * i) / 8) * s],
    );
    for (let k = 0; k <= ZN; k++)
      deck(m, line.map(to), back.map(to), base + ZFOOT + ZF * k - 0.4, WAVE);
  }
  const ring = [a, b, c, d].map(to);
  const foot = paint("#bdb9ae", 0.04);
  const [x, z] = to([-863.9, 1140.8]);
  m.at(x, base, z, 0, () => {
    m.box([0, -0.4, 0], [19, ZFOOT, 36], tile("#8f8b83", 0.02));
    m.box([0, ZFOOT - 0.9, 0], [24.4, 0.7, 41.4], foot);
    for (const s of [-1, 1])
      for (let v = -18; v <= 18; v += 6)
        block(m, [s * 11, -0.4, v], [0.8, ZFOOT, 0.8], foot);
  });
  m.plate({ y: base + ZTOP + 0.2, p: ring }, paint("#aaa69b"));
  // Name of the lounge over the foot at the street.
  onWall(
    m,
    to([-866, 1121.4]),
    to([-873, 1121.4]),
    () =>
      letters(m, "HEAVEN LOUNGE", [3.4, 5, 0.1], 0, {
        high: 0.42,
        font: "deco",
        color: "#e8e4d8",
        light: "back",
        glow: "#ffe9c0",
        deep: 0.06,
      }),
    base,
  );
}
