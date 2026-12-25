// The houses at the feet of Dubai Marina Towers and the arcade of shops along
// the quay. The six towers are in marina-west-six.ts.
import { fabric, grow, metal, paint, weave } from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { type Row, rows } from "./marina-north-homes";
import {
  arch,
  balconies,
  block,
  from,
  hoop,
  ledge,
  looks,
  on,
  pergola,
  shop,
  sides,
  type Tower,
} from "./marina-north-kit";

const F = 3.5;
const pale = paint("#d2c5aa", 0.2);
const { glass } = looks(F);

/** Compass side of the houses that look over the basin. */
const SEA = 247;

function house(
  m: Parameters<Tower>[0],
  ring: Point[],
  y0: number,
  n: number,
  slats: Faces,
) {
  const stone = n % 2 ? paint("#dccba8", 0.2) : paint("#d6c39d", 0.2);
  const top = y0 + 9.6 + (n % 3) * 0.7;
  m.solid(ring, y0, top, stone, paint("#bfb294"));
  ledge(m, ring, top, 0.7, 0.35, pale);
  const all = sides(ring);
  const big = ring.length > 5;
  for (const s of all) {
    if (s.w < 5) continue;
    on(m, s, () => {
      const h = s.w / 2;
      const k = big ? Math.max(1, Math.round(s.w / 9)) : 1;
      for (let i = 0; i < k; i++) {
        const x = -h + ((i + 0.5) * s.w) / k;
        const w = Math.min(s.w / k, 9) / 2;
        panel(
          m,
          x - w * 0.78,
          x - w * 0.08,
          y0 + 0.9,
          y0 + 2.8,
          0.05,
          glass("#33595c", "#e4d9bf", 1.1, 0.06),
        );
        panel(
          m,
          x - w * 0.78,
          x - w * 0.08,
          y0 + 4,
          y0 + 6.4,
          0.05,
          glass("#33595c", "#e4d9bf", 1.1, 0.06),
        );
        m.fine = true;
        for (const u of [0.25, 0.6])
          panel(
            m,
            x + w * u,
            x + w * (u + 0.2),
            y0 + 4.3,
            y0 + 6,
            0.05,
            paint("#36575c"),
          );
        for (const u of [-0.7, -0.42, -0.14, 0.4])
          panel(
            m,
            x + w * u,
            x + w * (u + 0.18),
            y0 + 7.2,
            y0 + 8.7,
            0.05,
            paint("#36575c"),
          );
        const f = new Faces();
        balconies(
          f,
          null,
          [
            [x - w * 0.86, 0],
            [x - w * 0.86, 1.2],
            [x, 1.2],
            [x, 0],
          ],
          [y0 + 3.8],
          { high: 0.8 },
        );
        hoop(f, [x - w * 0.86, x], [y0 + 0.7, y0 + 3.4], [0, 0.25], 0.22);
        f.into(m, pale);
        m.fine = false;
      }
    });
  }
  // Brown timber slats shade the roof terraces of every other house.
  if (n % 2) return;
  const [s] = from(ring, SEA);
  on(m, s, () => {
    m.fine = true;
    const w = Math.min(s.w, 9) * 0.4;
    for (const x of [-w, w])
      block(slats, [x - 0.12, x + 0.12], [top, top + 2.7], [-3.4, -0.6]);
    for (let i = 0; i <= 8; i++)
      block(
        slats,
        [
          -w - 0.5 + (i * (2 * w + 1)) / 8 - 0.1,
          -w - 0.5 + (i * (2 * w + 1)) / 8 + 0.1,
        ],
        [top + 2.7, top + 2.95],
        [-4, 0],
      );
    slats.into(m, paint("#5b3a45"));
    m.fine = false;
  });
}

/**
 * Kinds of bays of the arcade, one letter each: A arched window with lattice,
 * C the same with doors under a flat canopy, 3 three slim windows, 2 two square
 * ones, D wide doors with a small striped awning, N a blind pointed niche, S
 * arch and green awning of the supermarket.
 */
const FRONTS: string[][] = [
  ["AA3", "A", "A2", "2323232323", "323", "2323", "A3CAAA", "D3DA", "SSSS"],
  ["AA", "AADDAA", "AC", "A", "A", "AA", "A3A", "23", "2", "232323", "2"],
  ["3AAA2AAC", "A3A", "23", "2323232", "23", "23"],
  ["RN2A3", "A3AAC", "AA", "A2", "2", "232323", "23"],
];

const frame = paint("#8fa3a4", 0.2);
const lattice = weave("#dfe0cf", "#22463f", 0.62, 0.5);
const doors = shop("#2c4a45", "#3f6a63");

/** Shops along the quay: every bay between the piers is a little different. */
function arcade(
  m: Parameters<Tower>[0],
  ring: Point[],
  high: number,
  fronts: string[] = [],
) {
  const stone = paint("#ddcfb6", 0.24);
  m.solid(ring, 0, high, stone, paint("#c1b699"));
  ledge(m, ring, high - 1, 0.45, 0.4, stone);
  ledge(m, ring, high, 0.9, 0.12, stone);
  const pane = glass("#2b5a52", "#dfe0cf", 1, 0.07);
  const walls = sides(ring).filter((s) => s.w >= 6);
  for (const [k, s] of walls.entries())
    on(m, s, () => {
      const kinds = fronts[k] ?? "23".repeat(Math.round(s.w / 12) || 1);
      const w = s.w / kinds.length;
      const [f, dark, metals] = [new Faces(), new Faces(), new Faces()];
      const awnings = new Faces();
      const windows = (xs: number[], wide: number, y0: number, y1: number) => {
        for (const x of xs) {
          panel(m, x - wide / 2, x + wide / 2, y0, y1, 0.03, pane);
          block(
            f,
            [x - wide / 2 - 0.12, x + wide / 2 + 0.12],
            [y0 - 0.2, y0],
            [0, 0.16],
          );
        }
      };
      [...kinds].forEach((kind, i) => {
        const x = -s.w / 2 + (i + 0.5) * w;
        const half = Math.min(w * 0.38, 2.15);
        if (kind === "N") {
          for (const e of [-1, 1])
            f.quad(
              [x - 1.1 * e, 5.6, 0.12],
              [x - 0.8 * e, 5.6, 0.12],
              [x, 6.9, 0.12],
              [x, 7.4, 0.12],
            );
          return;
        }
        panel(m, x - half, x + half, 0.06, 3.5, 0.04, doors);
        block(metals, [x - half, x + half], [3.5, 4.1], [0, 0.14]);
        if ("ARCS".includes(kind))
          arch(f, dark, x, 4.1, half * 2, high - 5.3, 0.04, 0.24, 8);
        else if (kind === "3") windows([x - 1.45, x, x + 1.45], 0.95, 4.7, 6.9);
        else if (kind === "2") windows([x - 1.1, x + 1.1], 1.25, 5, 6.5);
        else windows([x - 1.3, x + 1.3], 1.9, 4.8, 6.6);
        if (kind === "C")
          block(
            metals,
            [x - half - 0.5, x + half + 0.5],
            [3.62, 3.76],
            [0.1, 2.2],
          );
        if (kind === "D" || kind === "S") {
          const [y0, y1, z] = kind === "D" ? [2.9, 3.6, 0.8] : [3.3, 5.1, 1.7];
          awnings.quad(
            [x - half - 0.1, y0, z],
            [x + half + 0.1, y0, z],
            [x + half + 0.1, y1, 0.16],
            [x - half - 0.1, y1, 0.16],
          );
          awnings.band(
            [
              [x - half - 0.1, z],
              [x + half + 0.1, z],
            ],
            y0 - 0.32,
            y0,
          );
        }
        // Slim pilasters part the bays below the cornice.
        block(f, [x - w / 2 - 0.3, x - w / 2 + 0.3], [0, high - 1], [0, 0.22]);
      });
      f.into(m, stone);
      dark.into(m, lattice);
      metals.into(m, frame);
      awnings.into(
        m,
        kinds.includes("S") ? fabric("#0f6b4a", 0.3) : fabric("#8fb3c4", 0.2),
      );
      m.fine = true;
      f.band(
        [
          [-s.w / 2 + 0.2, 0.05],
          [s.w / 2 - 0.2, 0.05],
        ],
        high + 0.9,
        high + 1.7,
      );
      f.into(m, metal("#86ada0", 0.05));
      m.fine = false;
    });
}

/** Posts of stone and dark violet slats over a corner of the roof terrace. */
function shelter(
  m: Parameters<Tower>[0],
  [x, z]: Point,
  turn: number,
  y: number,
) {
  m.at(x, y, z, turn, () => {
    for (const [u, v] of [
      [-3.4, -2.4],
      [3.4, -2.4],
      [3.4, 2.4],
      [-3.4, 2.4],
    ])
      m.box([u, 0, v], [0.6, 2.6, 0.6], pale);
    pergola(m, [-4, 4], [-3, 3], [2.5, 2.6], paint("#5b3a45", 0.08));
  });
}

/** All the low houses, those along the quay standing on their shops. */
export const homes: Tower = (m) => {
  const slats = new Faces();
  let n = 0;
  rows.forEach((row: Row, i) => {
    const y = row.base ? 8.6 : 0;
    if (row.base) arcade(m, row.base, y, FRONTS[i]);
    for (const ring of row.homes) house(m, ring, y, n++, slats);
  });
  // The corners at the round square and at Al Yass Tower.
  shelter(m, [863.6, -795.6], 0.6, 8.6);
  shelter(m, [842.4, -629.6], 0.1, 8.6);
};

const HALL: Point[] = [
  [930, -786.7],
  [953.1, -788.3],
  [943.1, -812.9],
  [930.8, -807.9],
  [904.4, -803.6],
  [900.9, -794.4],
  [892.7, -793],
  [892.7, -780.8],
  [903.5, -781.2],
  [903.5, -786.4],
];
/** The hall by the drive. */
export const hall: Tower = (m) => {
  arcade(m, HALL, 9.4);
  const upper = grow(HALL, -3.2);
  m.solid(
    upper,
    9.4,
    13.6,
    glass("#3a6a6a", "#d9ccb0", 1.8, 0.1),
    paint("#c1b699"),
  );
  ledge(m, upper, 13.4, 0.7, 1.2, pale);
};
