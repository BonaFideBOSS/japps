// Before Orra Marina at the bend of Nasaq Street: the balustrade of frosted glass,
// the stone wall with the filling point for gas, clipped trees, and the grey gate
// house with its oval portal. Read off photographs from the street, December 2026.
import { lamp, louvres, metal, paint, panels, type Vec } from "./coat";
import type { Point } from "./kit";
import { glassLine } from "./nasaq-ground";
import {
  along,
  chest,
  count,
  Faces,
  long,
  near,
  off,
  rod,
  type Street,
  walk,
} from "./nasaq-kit";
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
  for (const [a, b, high, wide] of [
    [[-648, 849.2], [-642.7, 843], 1.4, 1.1],
    [[-635.2, 834.4], [-631.2, 829.6], 2.5, 1],
  ] as [Point, Point, number, number][]) {
    const [p, q] = [to(a), to(b)];
    const c = off(a, b, long(a, b) / 2);
    clipped(m, at(c), along(p, q), {
      long: long(a, b),
      wide,
      high,
      green: high > 2 ? "lime" : "box",
      seed: high,
    });
  }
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

/** Grey house of metal panels; x runs from its corner along the portal. */
function gateHouse(m: Street, to: Place) {
  const [K, L, R]: Point[] = [
    [-647.8, 851.6],
    [-655.6, 863.9],
    [-664.4, 842.8],
  ];
  const back: Point = [L[0] + R[0] - K[0] + 1, L[1] + R[1] - K[1]];
  const base = walk(K);
  const ring = [K, L, back, R].map(to);
  m.at(0, 0, 0, 0, () => {
    const f = new Faces();
    f.band([ring[1], ring[0]], base - 0.4, base + 4.72);
    f.band([ring[0], ring[3]], base - 0.4, base + 4.62);
    f.band([ring[3], ring[2], ring[1]], base - 0.4, base + 4.62);
    f.into(m, GREY);
    m.plate({ y: base + 4.6, p: ring }, paint("#a7a49d", 0.04));
  });
  // The front to the street: seen from there it runs from its left end to the corner.
  stretch(m, to, L, K, (l) => {
    const at = (x: number) => l - x;
    const span = (p: number, q: number): Point => [at(q), at(p)];
    chest(m, span(0.4, 8.2), [0, 4.78], [0, 0.12], CREAM);
    near(m, () => {
      const f = new Faces();
      for (const y of [1.05, 2.1, 3.12, 3.95])
        f.band(
          [
            [at(8.2), 0.126],
            [at(0.4), 0.126],
          ],
          y,
          y + 0.02,
        );
      for (const x of [1.4, 4.85, 7.6])
        f.quad(
          [at(x) - 0.01, 0, 0.127],
          [at(x) + 0.01, 0, 0.127],
          [at(x) + 0.01, 4.78, 0.127],
          [at(x) - 0.01, 4.78, 0.127],
        );
      f.into(m, paint("#9c9484"));
    });
    for (const [p, q] of [
      [2.35, 4.35],
      [5.35, 7.2],
    ]) {
      chest(m, span(p, q), [0.02, 3.03], [0.12, 0.17], paint("#8e8778", 0.05));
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
          [b, 2.95, 0.182],
          [a, 2.95, 0.182],
        );
        f.into(m, louvres("#e4e1d8", 1, 0.15));
      }
    }
    // The oval: a broad flat band of cream metal round the whole front.
    const [outer, inner] = [
      arch(1.55, l - 0.1, 4.45, 2.2),
      arch(2, l - 0.6, 3.98, 1.85),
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
    roundSign(m, [at(1.78), 3.62, 0.97], 0, {
      r: 0.38,
      deep: 0.06,
      color: "#1c1f24",
      lit: true,
      rows: [{ words: "TAXI", high: 0.15, font: "bold", color: "#4fc3d6" }],
    });
    letters(m, "Orra", [at(13.2), 3.3, 0.05], 0, {
      high: 0.95,
      wide: 2.1,
      font: "script",
      color: "#8d9094",
      metal: true,
      deep: 0.06,
    });
    roundSign(m, [at(10.84), 2.4, 0.03], 0, {
      r: 0.4,
      deep: 0.06,
      color: "#b9bdbf",
      rim: "#a03038",
      rows: [{ words: "P", high: 0.4, font: "bold", color: "#a03038" }],
    });
    m.box([at(8.95), 2.36, 0.06], [0.42, 0.32, 0.05], paint("#d79a34", 0.12));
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
