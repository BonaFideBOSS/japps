// Before Orra Marina at the bend of Nasaq Street: the balustrade of frosted glass,
// the stone wall with the filling point for gas, clipped trees, and the grey gate
// house with its oval portal. Read off photographs from the street, December 2026.
import { lamp, louvres, metal, paint, panels, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  along,
  chest,
  count,
  Faces,
  hedgeBlock,
  long,
  near,
  off,
  rod,
  type Street,
  walk,
} from "./nasaq-kit";
import { glassLine } from "./nasaq-plan";
import { clipped, plant, tree } from "./street-green";
import { shade } from "./street-kit";
import { board, letters, roundSign } from "./street-signs";

type Place = (p: Point) => Point;

const STONE = paint("#c8b49b", 0.13);
const CAP = paint("#d8d2c6", 0.14);
const STEEL = metal("#c3c7c8", 0.08);
const FROST = metal("#a3b8b1", 0.03);
const CREAM = metal("#d8d0bd", 0.12);
const GREY = panels("#6c7076", 1.62, 0.92, 0, 0.1);
const DARK = paint("#4b4e53", 0.05);
const WHITE = "#f2f1ec";

/** Works along a line of the plan: x along it, z to its right. */
function stretch(
  m: Street,
  to: Place,
  a: Point,
  b: Point,
  build: (l: number) => void,
) {
  const [x, z] = to(a);
  m.at(x, walk([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), z, along(a, b), () =>
    build(long(a, b)),
  );
}

/** Frosted panes between round steel posts on a low kerb, one rail on top. */
function balustrade(m: Street, to: Place) {
  const path = [...glassLine].reverse();
  for (let i = 1; i < path.length; i++)
    stretch(m, to, path[i - 1], path[i], (l) => {
      chest(m, [-0.04, l + 0.04], [-0.3, 0.14], [-0.2, 0.12], CAP);
      const n = Math.max(Math.round(l / 1.18), 1);
      const frost = new Faces();
      for (const k of count(0, n - 1)) {
        const [a, b] = [(l * k) / n + 0.05, (l * (k + 1)) / n - 0.05];
        frost.band(
          [
            [a, -0.03],
            [b, -0.03],
          ],
          0.22,
          1.36,
        );
        frost.band(
          [
            [b, -0.05],
            [a, -0.05],
          ],
          0.22,
          1.36,
        );
        m.bar(
          [
            [a - 0.05, 0.14, -0.04],
            [a - 0.05, 1.42, -0.04],
          ],
          0.028,
          STEEL,
          6,
        );
      }
      frost.into(m, FROST);
      m.bar(
        [
          [0, 1.42, -0.04],
          [l, 1.42, -0.04],
        ],
        0.026,
        STEEL,
        6,
      );
      shade(m, [l / 2, 0, 0.1], l, 0.3, 0, { dark: 0.35, rim: 0.3 });
    });
}

/** Stone wall beside it with the box, the tap and the steel door for the gas. */
function gasWall(m: Street, to: Place) {
  stretch(m, to, glassLine[0], [-634.2, 834.7], (l) => {
    chest(m, [0, l], [-0.4, 1.62], [-0.3, 0], STONE);
    chest(m, [-0.04, l + 0.04], [1.62, 1.7], [-0.34, 0.04], CAP);
    rod(
      m,
      [0.1, 1.76, -0.12, l + 3, 1.76, -0.12],
      0.035,
      paint("#d3a11f", 0.12),
      6,
    );
    m.box([0.5, 1.02, 0.09], [0.52, 0.56, 0.18], paint(WHITE, 0.15));
    letters(m, "GULF GAS", [0.5, 1.3, 0.181], 0, {
      high: 0.07,
      font: "bold",
      color: "#22384f",
    });
    board(m, [0.5, 1.11, 0.181], 0, {
      w: 0.48,
      h: 0.09,
      deep: 0.004,
      color: "#1d2f7d",
      rows: [{ words: "LPG FILLING POINT", high: 0.045, color: WHITE }],
    });
    m.box([1.02, 0.94, 0.06], [0.16, 0.08, 0.1], metal("#b58a4a"));
    chest(m, [1.36, 2.02], [0.42, 1.28], [0, 0.05], paint("#bba88f", 0.1));
    chest(m, [1.5, 1.88], [0.56, 1.14], [0.05, 0.07], paint("#23262a"));
  });
  // The plain wall goes on at an angle behind the place for motorbikes.
  stretch(m, to, [-634.2, 834.7], [-630.8, 838.9], (l) => {
    chest(m, [0, l], [-0.4, 1.36], [-0.24, 0], paint("#ded5cb", 0.12));
    chest(m, [0, l], [1.36, 1.41], [-0.27, 0.03], paint("#ded5cb", 0.12));
  });
}

/** Trees clipped to balls and columns behind the glass, and the hedge. */
function greens(m: Street, to: Place) {
  const at = (p: Point, up = 0): [number, number, number] => {
    const [x, z] = to(p);
    return [x, walk(p) + up, z];
  };
  for (const [p, high, wide] of [
    [[-646.8, 847.9], 3.2, 2.1],
    [[-644.6, 845.1], 3.1, 2.2],
    [[-642.2, 841.8], 2.75, 2.1],
  ] as [Point, number, number][])
    tree(m, at(p), "round", { high, wide, green: "box" });
  for (const [p, high] of [
    [[-640.1, 838.4], 3.25],
    [[-637.2, 836.2], 3.1],
  ] as [Point, number][]) {
    const [x, y, z] = at(p);
    m.bar(
      [
        [x, y, z],
        [x, y + 1.5, z],
      ],
      0.05,
      paint("#6f5d47"),
      6,
    );
    for (const s of [0, 1])
      plant(m, [x, y + 1.05 + s * (high - 2.45), z], "ball", {
        wide: 1.5,
        high: 1.3,
        green: "lime",
        seed: p[0] * 7 + s,
      });
  }
  // Low hedge behind the glass, a tall light one before the foot of the tower.
  const low: [Point, Point] = [
    [-648, 849.2],
    [-642.7, 843],
  ];
  stretch(m, to, low[0], low[1], (l) =>
    hedgeBlock(m, [0, l], [0, 1.4], [-0.55, 0.55], "box"),
  );
  const [a, b]: Point[] = [
    [-635.2, 834.4],
    [-631.2, 829.6],
  ];
  clipped(m, at(off(a, b, long(a, b) / 2)), along(to(a), to(b)), {
    long: long(a, b),
    wide: 1,
    high: 2.5,
    green: "lime",
    seed: 2.5,
  });
}

/** Points of an arch with round corners from its right foot to the left one. */
function arch(x0: number, x1: number, high: number, r: number): Point[] {
  const list: Point[] = [[x0 + 0.75, 0]];
  for (const [x, y, from, end] of [
    [x0 + r, high - r, -0.42, 1.571],
    [x1 - r * 1.2, high - r, 1.571, 3.5],
  ])
    for (const i of count(0, 9)) {
      const t = from + ((end - from) * i) / 9;
      list.push([
        x - Math.cos(t) * r * (x > x0 + r + 0.1 ? 1.2 : 1),
        y + Math.sin(t) * r,
      ]);
    }
  list.push([x1 - 0.5, 0]);
  return list;
}

/** Corners of the gate house: along the street, then back to the harbour side. */
const [K, N, Q, R]: Point[] = [
  [-647.8, 851.6],
  [-663.4, 869.9],
  [-677.3, 854.5],
  [-664.4, 842.8],
];
/** Where its drive passes through, metres along the street from the first corner. */
const [WAY0, WAY1] = [10.6, 17.7];

/** Grey house of metal panels, a drive through it under a broad oval portal. */
function gateHouse(m: Street, to: Place) {
  const base = walk(K);
  const far = long(K, N);
  const deep = long(N, Q);
  /** A place `x` along the street and `d` back from it, along the drive. */
  const spot = (x: number, d: number): Point => {
    const p = off(K, N, x);
    return [
      p[0] + ((Q[0] - N[0]) * d) / deep,
      p[1] + ((Q[1] - N[1]) * d) / deep,
    ];
  };
  for (const ring of [
    [K, spot(WAY0, 0), spot(WAY0, deep - 1), R],
    [spot(WAY1, 0), N, Q, spot(WAY1, deep)],
  ]) {
    const [a, b, c, d] = ring.map(to);
    const f = new Faces();
    f.band([a, d, c, b, a].reverse(), base - 0.4, base + 4.66);
    f.into(m, GREY);
    m.plate({ y: base + 4.64, p: [a, b, c, d] }, paint("#a7a49d", 0.04));
  }
  // Ceiling over the first metres of the drive.
  const roof = [
    spot(WAY0 - 0.1, 0),
    spot(WAY1 + 0.1, 0),
    spot(WAY1 + 0.1, 5.2),
    spot(WAY0 - 0.1, 5.2),
  ].map(to);
  const lid = new Faces();
  lid.slab(roof, base + 3.98, base + 4.62, true);
  lid.into(m, CREAM);
  // The front to the street: seen from there it runs from its far end to the corner.
  stretch(m, to, N, K, (l) => {
    const at = (x: number) => l - x;
    const span = (p: number, q: number): Point => [at(q), at(p)];
    chest(m, span(0.4, WAY0), [0, 4.72], [0, 0.12], CREAM);
    chest(m, span(WAY0, WAY1), [3.96, 4.72], [-0.3, 0.12], CREAM);
    chest(m, span(WAY1, far - 0.02), [0, 4.72], [0, 0.1], CREAM);
    near(m, () => {
      const f = new Faces();
      for (const [p, q] of [
        [0.4, WAY0],
        [WAY1, far - 0.02],
      ])
        for (const y of [1.05, 2.1, 3.12, 3.95])
          f.band(
            [
              [at(q), 0.126],
              [at(p), 0.126],
            ],
            y,
            y + 0.02,
          );
      for (const x of [1.4, 5.3, 9.3, 19.8, 22])
        f.quad(
          [at(x) - 0.01, 0, 0.127],
          [at(x) + 0.01, 0, 0.127],
          [at(x) + 0.01, 4.72, 0.127],
          [at(x) - 0.01, 4.72, 0.127],
        );
      f.into(m, paint("#9c9484"));
    });
    for (const [p, q] of [
      [1.75, 4.45],
      [5.9, 8.45],
    ]) {
      chest(m, span(p, q), [0.02, 2.75], [0.12, 0.17], paint("#8e8778", 0.05));
      const mid = (p + q) / 2;
      for (const [u, v] of [
        [p + 0.08, mid - 0.03],
        [mid + 0.03, q - 0.08],
      ]) {
        const f = new Faces();
        const [a, b] = span(u, v);
        f.quad(
          [a, 0.1, 0.182],
          [b, 0.1, 0.182],
          [b, 2.67, 0.182],
          [a, 2.67, 0.182],
        );
        f.into(m, louvres("#e4e1d8", 1, 0.15));
      }
    }
    // The oval: a broad flat band of cream metal round the whole front.
    const [outer, inner] = [
      arch(0.35, l - 0.05, 4.62, 2.2),
      arch(0.8, l - 0.55, 4.12, 1.85),
    ];
    const f = new Faces();
    for (let i = 1; i < outer.length; i++) {
      const [a, b, c, d] = [outer[i - 1], outer[i], inner[i], inner[i - 1]];
      f.quad(
        [at(a[0]), a[1], 0.95],
        [at(d[0]), d[1], 0.95],
        [at(c[0]), c[1], 0.95],
        [at(b[0]), b[1], 0.95],
      );
      f.quad(
        [at(a[0]), a[1], 0.95],
        [at(b[0]), b[1], 0.95],
        [at(b[0]), b[1], 0.1],
        [at(a[0]), a[1], 0.1],
      );
      f.quad(
        [at(d[0]), d[1], 0.1],
        [at(c[0]), c[1], 0.1],
        [at(c[0]), c[1], 0.95],
        [at(d[0]), d[1], 0.95],
      );
    }
    f.into(m, CREAM);
    roundSign(m, [at(0.75), 3.3, 0.97], 0, {
      r: 0.38,
      deep: 0.06,
      color: "#1c1f24",
      lit: true,
      rows: [{ words: "TAXI", high: 0.15, font: "bold", color: "#4fc3d6" }],
    });
    // The name beyond the drive, thin letters that stand off the wall.
    letters(m, "Orra Marina", [at(20.75), 2.75, 0.13], 0, {
      high: 1.15,
      wide: 4.5,
      font: "script",
      color: "#8a7a5e",
      metal: true,
      deep: 0.06,
    });
  });
  // Far wall of the drive: a mirror for those who come out, a yellow plate.
  stretch(m, to, spot(WAY1, deep), spot(WAY1, 0), (l) => {
    roundSign(m, [l - 2.1, 2.05, 0.12], -0.5, {
      r: 0.42,
      deep: 0.06,
      color: "#c6ccce",
      rim: "#a8443c",
      rows: [],
    });
    m.box([l - 4.2, 2, 0.04], [0.42, 0.42, 0.05], paint("#d79a34", 0.12));
    near(m, () => {
      m.box([l - 3.4, 3.4, 0.12], [0.12, 0.12, 0.24], paint("#dcdcd8", 0.1));
    });
  });
  // Plaster before its southern end: a low wall with a golden board, a higher box.
  const plaster = paint("#d5cdbf", 0.13);
  stretch(m, to, [-668.5, 876.4], [-664.2, 870.6], (l) => {
    chest(m, [0, l], [-0.4, 1.42], [-0.3, 0], plaster);
    chest(m, [-0.02, l + 0.02], [1.42, 1.46], [-0.33, 0.03], plaster);
    chest(m, [1.95, l], [-0.4, 3.35], [-4.4, -0.62], plaster);
    chest(m, [0.12, 2.06], [0.2, 1.3], [0, 0.05], paint("#c39b45", 0.2));
    chest(m, [0, l], [-0.3, 0.05], [0, 0.22], paint("#3d3c3c", 0.03));
    // Two letters drawn as one line in relief; the small words cannot be read.
    near(m, () => {
      const gold = metal("#e3c274", 0.12);
      const x = 1.09;
      const oval = count(0, 12).flatMap((i) => {
        const a = 0.6 + (i / 12) * 5.2;
        return [x - 0.14 + Math.cos(a) * 0.16, 0.86 - Math.sin(a) * 0.18, 0.06];
      });
      rod(m, oval, 0.014, gold, 4);
      rod(
        m,
        [
          ...[x - 0.12, 0.66, 0.06],
          ...[x + 0.02, 1.02, 0.06],
          ...[x + 0.1, 0.72, 0.06],
          ...[x + 0.18, 1.04, 0.06],
          ...[x + 0.3, 0.68, 0.06],
        ],
        0.014,
        gold,
        4,
      );
    });
    shade(m, [l / 2, 0, 0.1], l, 0.3, 0, { dark: 0.4, rim: 0.3 });
  });
  // The side behind the clipped trees: the name in relief, the black kiosk.
  stretch(m, to, K, R, (l) => {
    letters(m, "Orra Marina", [4.15, 3.12, 0.05], 0, {
      high: 1.1,
      wide: 5.8,
      font: "script",
      color: "#666a70",
      deep: 0.07,
      side: "#4e5157",
    });
    chest(m, [0.55, 3.1], [-0.2, 2.45], [0, 1.1], paint("#17181a", 0.06));
    chest(m, [0.5, 3.15], [2.45, 2.52], [-0.02, 1.14], DARK);
    for (const [x, y, w, h, tone, words] of [
      [0.95, 2.02, 0.62, 0.5, "#7fc3d9", ""],
      [1.68, 2.02, 0.66, 0.5, "#e0673a", "Dryp"],
      [0.95, 1.5, 0.62, 0.42, "#e9e7e0", ""],
      [1.68, 1.5, 0.66, 0.42, "#e9e7e0", ""],
    ] as [number, number, number, number, string, string][])
      board(m, [x, y, 1.1], 0, {
        w,
        h,
        deep: 0.02,
        color: tone,
        rows: words ? [{ words, high: 0.2, font: "bold", color: WHITE }] : [],
      });
    chest(m, [2.12, 2.98], [0.95, 2.28], [1.1, 1.13], paint("#dcdcd8", 0.12));
    chest(m, [2.2, 2.9], [1.03, 2.2], [1.13, 1.14], lamp("#22282b", 0.12));
    chest(m, [0, l], [4.62, 4.72], [-0.3, 0.03], DARK);
  });
}

/** A chain of red and white links that hangs between two places. */
function chain(m: Street, a: Vec, b: Vec, sag: number) {
  const n = 16;
  const at = (k: number): Vec => {
    const t = k / n;
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t),
      a[2] + (b[2] - a[2]) * t,
    ];
  };
  for (const k of count(0, n - 1))
    rod(
      m,
      [...at(k), ...at(k + 1)],
      0.009,
      paint(k % 2 ? "#c03a35" : "#e6e3dc", 0.08),
      4,
    );
}

export function orraYard(m: Street, to: Place) {
  near(m, () => {
    const at = (p: Point, up: number): Vec => {
      const [x, z] = to(p);
      return [x, walk(p) + up, z];
    };
    const pole: Point = [-637.2, 842.6];
    chain(m, at(pole, 1.35), at([-635.9, 836.9], 1.38), 0.16);
    chain(m, at(pole, 0.62), at([-636.1, 837.2], 0.5), 0.46);
    chain(m, at(pole, 1.33), at([-643.4, 846], 1.36), 0.5);
  });
  balustrade(m, to);
  gasWall(m, to);
  greens(m, to);
  gateHouse(m, to);
}
