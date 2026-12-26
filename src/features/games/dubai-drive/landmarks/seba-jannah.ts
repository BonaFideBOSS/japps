// Jannah Marina Hotel Apartments beside Al Seba Street: a white tiled slab, towards the
// lane a wall of blue glass between loggias, towards the lounge rows of wide windows
// under a roof terrace, the golden tree and the upright name at its southern end. After
// photographs from the street, December 2026; the narrow northern side is a guess.
import { facade, louvres, metal, paint, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { type Front, hung, onWall, type Rect } from "./seba-walls";
import type { Street } from "./street-kit";
import { dice, faces, lathe, near, rod } from "./street-shapes";
import { letters, shape } from "./street-signs";

type To = (p: Point) => Point;

const TILE = hung("#d3d3cf", 1.05, 0.84, 0.04);
const WHITE = paint("#d3d3cf", 0.05);
const FRAME = paint("#d8cfba", 0.05);
const STEEL = metal("#c3c6c6", 0.07);
const BLUE = "#1d5fae";
const TOP = 28.3;

/** Towards the lane, x from the northern corner. */
function lane(f: Front) {
  const { m } = f;
  const F = 3.38;
  const tall = Array.from(
    { length: 7 },
    (_, k): Rect => [6.1, 4.5 + F * k, 9.3, 7.15 + F * k],
  );
  const slim = [23.9, 26.4].flatMap((x) =>
    Array.from(
      { length: 6 },
      (_, k): Rect => [x, 7.95 + F * k, x + 1.5, 10.15 + F * k],
    ),
  );
  const glass: Rect = [10.6, 4.6, 23.4, 27.6];
  const under: Rect = [2.2, -0.5, 10.2, 4];
  f.wall([1.5, -0.5, 32.7, TOP], TILE, [...tall, ...slim, glass, under]);
  f.box([1.5, TOP, 3.5, 30.3], [-2, 0], TILE);
  f.box([28.6, TOP, 32.7, 29.4], [-2, 0], TILE);
  for (const r of tall) {
    f.loggia(r, WHITE, {
      deep: 1.4,
      glass: "#2f6aa8",
      frame: "#e6e8e8",
      bars: [0.33, 0.66],
      rows: [0.8],
      side: "#c9cac8",
    });
    near(m, () => {
      for (const v of [0.3, 0.55, 0.8])
        m.box([7.7, r[1] + v, -0.05], [3.2, 0.03, 0.03], STEEL);
    });
  }
  for (const r of slim) {
    f.loggia(r, WHITE, {
      deep: 1.2,
      glass: "#3c4b52",
      bars: [],
      side: "#c9cac8",
    });
    f.rail([r[0], r[2]], r[1], { high: 0.95 });
  }
  f.wall(under, paint("#2f3032"), [], -4);
  f.reveal(under, 4, WHITE, paint("#77756f"));
  // Blue glass with three pale lines to a floor and panes that stand open.
  f.wall(
    glass,
    facade("#1f4f8f", BLUE, {
      pane: 1.28,
      storey: F / 3,
      band: 0.015,
      pier: 0.012,
      depth: 0.04,
    }),
    [],
    -0.06,
  );
  const line = paint("#dfe5ea", 0.1);
  for (let k = 0; k < 7; k++)
    for (const d of [0, 0.55, 1.2]) {
      const y = 27.1 - F * k - (k ? d - 1.2 : d * 0);
      if (y > 27.2 || (!k && d)) continue;
      m.box([17, y, -0.03], [12.8, 0.07, 0.05], line);
    }
  for (const x of [12.3, 15.8, 21.7])
    for (let k = 0; k < 6; k++)
      m.at(x, 27 - F * k, 0, 0, () => {
        const open = k < 3 && x < 20 ? 0.34 : 0.06;
        faces(
          m,
          [
            [-0.62, -1.12, open],
            [0.62, -1.12, open],
            [0.62, 0, 0.01],
            [-0.62, 0, 0.01],
          ],
          metal("#6c727c", 0.04),
        );
      });
  // Tall cream frame round the corner, its roof over the terrace.
  f.box([24.9, 6.9, 26.4, 31.3], [-0.6, 0.5], FRAME);
  f.box([17.2, 30.6, 26.4, 31.4], [-7, 0.9], FRAME);
  for (const x of [19.2, 21, 23.4])
    f.box([x - 0.12, TOP, x + 0.12, 30.6], [-0.5, -0.3], FRAME);
  f.wall([19.2, TOP, 24.9, 30.1], louvres("#cfc6b1", 0.3, 0.45), [], -0.5);
  // Low white block with doors of louvres and a glass rail on its roof.
  m.at(0, 0, 3, 0, () => {
    const doors: Rect[] = [
      [13, 0.1, 19, 4.6],
      [21.3, 0.1, 23.9, 3.6],
    ];
    const gap: Rect = [19.1, 3, 21.2, 4.7];
    f.wall([11, -0.5, 28.6, 6.8], hung("#d0d0cb", 1.9, 1.7, 0.03), [
      ...doors,
      gap,
    ]);
    f.wall(gap, paint("#2f2a26"), [], -0.5);
    for (const [a, b, c, d] of doors)
      for (let i = 0; i < Math.round((c - a) / 1.5); i++) {
        const w = (c - a) / Math.round((c - a) / 1.5);
        f.wall(
          [a + w * i, b, a + w * (i + 1), d],
          louvres("#c9c9c4", 0.12, 0.35),
          [],
          -0.1,
        );
        f.box([a + w * i - 0.04, b, a + w * i + 0.04, d], [-0.1, -0.02], WHITE);
      }
    f.rail([12.2, 28.6], 6.8, { high: 1.35, hex: "#b9cdc8", body: 0.3 });
    f.box([24.8, 0, 26.2, 6], [0, 0.12], tile("#a19c92", 0.02));
  });
  faces(
    m,
    [
      [11, 6.8, 3],
      [28.6, 6.8, 3],
      [28.6, 6.8, -0.2],
      [11, 6.8, -0.2],
      [11, -0.5, 0],
      [11, -0.5, 3],
      [11, 6.8, 3],
      [11, 6.8, 0],
      [28.6, -0.5, 3],
      [28.6, -0.5, -2],
      [28.6, 6.8, -2],
      [28.6, 6.8, 3],
    ],
    WHITE,
  );
  // Cradle of the painters on its ropes before the loggias.
  near(m, () => {
    const alu = metal("#8d9092", 0.05);
    m.box([7.5, 21.25, 0.75], [4.9, 0.12, 0.7], alu);
    for (const z of [0.42, 1.08])
      for (const y of [21.75, 22.3, 22.75])
        rod(m, [5.05, y, z, 9.95, y, z], 0.025, alu, 4);
    for (const x of [5.05, 6.3, 7.5, 8.7, 9.95])
      for (const z of [0.42, 1.08])
        rod(m, [x, 21.3, z, x, 22.75, z], 0.025, alu, 4);
    for (const x of [5.2, 9.8]) {
      m.box([x, 22.75, 0.75], [0.3, 0.45, 0.3], alu);
      rod(m, [x, 23.2, 0.75, x, TOP + 1.4, 0.75], 0.012, alu, 3);
      rod(m, [x, TOP + 1.4, 1, x, TOP + 0.6, -2.4], 0.06, alu, 4);
    }
  });
  // House, fin and dishes on the roof.
  f.box([6, TOP, 14, 31.2], [-7, -1.6], TILE);
  f.box([13.3, TOP, 14.2, 33.6], [-7, -0.8], WHITE);
  f.box([14.2, TOP, 18, 30.6], [-6, -1], paint("#8fa4a4", 0.05));
  f.rail([3.5, 6], TOP, { high: 0.8, z: -0.2 });
  near(m, () => {
    for (const [x, turn] of [
      [7.2, 0.5],
      [8.5, 0.3],
    ])
      m.at(x, 32, -3, turn, () => {
        rod(m, [0, -0.9, 0, 0, 0, 0], 0.05, STEEL, 5);
        faces(
          m,
          Array.from({ length: 8 }, (_, i): Vec[] => {
            const p = (j: number): Vec => [
              Math.cos((j * Math.PI) / 4) * 0.4,
              Math.sin((j * Math.PI) / 4) * 0.62,
              0.12,
            ];
            return [[0, 0, 0], p(i), p(i + 1), p(i + 1)];
          }).flat(),
          paint("#c9cac7", 0.05),
        );
      });
  });
}

/** Kiosk of the tour office on the car park in front. */
function kiosk(m: Street) {
  const grey = paint("#8b8474", 0.04);
  m.box([4, 0, 0], [7.4, 3.7, 3], grey);
  m.box([4, 3.7, 0], [7.8, 0.2, 3.4], grey);
  m.box([2.1, 0.1, 1.52], [2, 2.6, 0.04], paint("#2458a6", 0.08));
  const wood = paint("#a87048", 0.04);
  for (let x = 3.3; x < 6.3; x += 0.24)
    m.box([x, 0.1, 1.55], [0.13, 3.5, 0.08], wood);
  m.box([5, 0.9, 1.62], [2, 1.7, 0.05], paint("#8fc0c9", 0.12));
  near(m, () => {
    m.box([5, 1, 1.65], [1.8, 0.7, 0.02], paint("#3f9a94", 0.08));
    m.box([5.1, 1.15, 1.67], [1.1, 0.2, 0.02], paint("#c0503c", 0.08));
  });
  letters(m, "بور شويس للسياحة", [2.2, 3.25, 1.52], 0, {
    high: 0.3,
    color: "#e9e6dc",
    wide: 2.6,
  });
}

/** Towards the lounge, x from the southern corner with the tree. */
function lounge(f: Front) {
  const { m } = f;
  const F = 3.35;
  const W = f.wide;
  const holes: Rect[] = [];
  for (const [x, half, n] of [
    [9.2, 0.48, 5],
    [12, 0.98, 5],
    [15.3, 1.03, 4],
    [19.2, 1.05, 4],
    [23.5, 1.05, 4],
    [27.4, 1.1, 4],
    [31.3, 1.1, 4],
  ])
    for (let k = -1; k < n; k++)
      holes.push([x - half, 8.95 + F * k, x + half, 11.2 + F * k]);
  f.wall([0, -0.5, 13.6, TOP], TILE, holes);
  f.wall([13.6, -0.5, W, 23.2], TILE, holes);
  for (const r of holes)
    f.window(r, TILE, {
      deep: 0.24,
      glass: "#4d7b95",
      frame: "#4a4f55",
      bars: r[2] - r[0] > 1.2 ? [0.5] : [],
      rows: [0.45],
    });
  // Roof terrace: rail, set-back rooms, flat roof on posts with square holes.
  f.rail([13.6, W], 23.2, { high: 1, z: -0.2 });
  f.box([13.6, 23.1, W, 23.3], [-7, -0.1], paint("#b7b4aa"));
  f.wall(
    [13.6, 23.3, W, 27.4],
    facade("#8d8a83", "#2b3336", {
      pane: 2.2,
      storey: 4.1,
      band: 0.2,
      pier: 0.12,
      depth: 0.3,
    }),
    [],
    -6,
  );
  f.box([13.4, 27.4, W - 0.6, 28.1], [-9, 0.7], paint("#b5aea0", 0.04));
  near(m, () => {
    for (const x of [16.6, 19.4, 28.2])
      m.box([x, 27.39, -1], [1, 0.02, 1.6], paint("#dfe8ee", 0.6));
  });
  for (const x of [15.2, 21, 28, 33])
    rod(m, [x, 23.2, -0.7, x, 27.5, -0.7], 0.14, STEEL, 8);
  lathe(
    m,
    [23.4, 23.2, -1.4],
    [1.7, 0, 1.7, 4.2],
    facade("#c8cccb", "#9db8b8", {
      pane: 0.9,
      storey: 1,
      band: 0.05,
      pier: 0.05,
      depth: 0.04,
    }),
    14,
  );
  // Golden tree, name and the words below it.
  const gold = paint("#b98f2e", 0.14);
  const out = 0.09;
  rod(
    m,
    [5.6, 21.9, out, 5.2, 23, out, 4.5, 23.9, out, 4, 24.7, out],
    0.24,
    gold,
    6,
    0.1,
  );
  // Its crown is cut from sheet metal: a flat cloud of small leaves.
  for (let k = 0; k < 120; k++) {
    const [a, r] = [dice(7, k) * Math.PI * 2, Math.sqrt(dice(11, k))];
    const size = 0.34 + dice(13, k) * 0.3;
    shape(
      m,
      "leaf",
      [
        4.4 + Math.cos(a) * r * 3.1,
        25.2 + Math.sin(a) * r * 1.35 - (Math.cos(a) * r) ** 2 * 0.5,
        0.04 + (k % 5) * 0.01,
      ],
      0,
      { size, color: "#b98f2e", layer: k % 5, roll: dice(17, k) * 6.2 },
    );
  }
  for (const [x, y] of [
    [1.9, 25.1],
    [3, 25.9],
    [5.4, 26],
    [6.6, 24.9],
  ])
    rod(
      m,
      [4.4, 24.2, 0.08, (4.2 + x) / 2, (24.4 + y) / 2, 0.08, x, y, 0.08],
      0.07,
      gold,
      4,
      0.03,
    );
  const ink = { color: "#3d3f42", side: "#55585b", deep: 0.1 } as const;
  letters(m, "JANNAH", [4.6, 15.6, 0], 0, {
    ...ink,
    high: 1.75,
    font: "deco",
    up: 1,
    wide: 10.4,
    bold: 0.02,
  });
  for (const [words, y, high, wide] of [
    ["MARINA", 9.2, 0.95, 5],
    ["HOTEL", 7.8, 0.95, 4.2],
    ["APARTMENTS", 6.7, 0.5, 4.4],
  ] as const)
    letters(m, words, [4.3, y, 0], 0, { ...ink, high, wide, font: "deco" });
}

export function jannah(m: Street, to: To) {
  // Corners north-west, south-west of the slab, south-east and north-east.
  const nw: Point = [-923.2, 980.4];
  const sw: Point = [-941.5, 1007.5];
  const se: Point = [-913.9, 1027.4];
  const ne: Point = [-894.4, 998.7];
  const base = paving(-925, 1000);
  onWall(m, to(nw), to(sw), lane, base);
  onWall(m, to(se), to(ne), lounge, base);
  onWall(
    m,
    to(ne),
    to(nw),
    (f) => {
      const holes = Array.from({ length: 12 }, (_, i): Rect => {
        const [x, y] = [5 + (i % 2) * 8, 5.6 + Math.floor(i / 2) * 3.38];
        return [x, y, x + 1.6, y + 1.5];
      });
      f.wall([0, -0.5, f.wide, TOP], TILE, holes);
      for (const r of holes)
        f.window(r, TILE, { glass: "#3d6f95", bars: [0.5] });
    },
    base,
  );
  // The southern end steps forward to the wall with the tree.
  const inner: Point = [-906.3, 1016.1];
  const back: Point = [-927.6, 1022.6];
  onWall(
    m,
    to(sw),
    to(back),
    (f) => f.wall([0, -0.5, f.wide, TOP], TILE),
    base,
  );
  onWall(
    m,
    to(back),
    to(se),
    (f) => f.wall([0, -0.5, f.wide, TOP], TILE),
    base,
  );
  m.plate(
    { y: base + 23.4, p: [nw, sw, back, se, ne].map(to) },
    paint("#b3b0a6"),
  );
  m.plate(
    {
      y: base + TOP - 0.6,
      p: [nw, sw, back, se, inner, [-909, 992]].map((p) => to(p as Point)),
    },
    paint("#b3b0a6"),
  );
  // Kiosk on the car park towards the lane.
  const [x, z] = to([-934.4, 981.8]);
  m.at(x, paving(-934, 982), z, Math.atan2(-21.1, -14.3), () => kiosk(m));
}
