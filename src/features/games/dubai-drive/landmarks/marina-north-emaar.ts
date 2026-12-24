// The houses at the feet of Dubai Marina Towers and the arcade of shops along
// the quay. The six towers are in marina-west-six.ts.
import { grow, lamp, louvres, metal, paint, weave } from "./coat";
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
  type Side,
  shop,
  sides,
  swell,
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
  const stone = n % 2 ? paint("#d6c8a9", 0.2) : paint("#cfbf9d", 0.2);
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
    slats.into(m, paint("#7d5b41"));
    m.fine = false;
  });
}

/** Shops along the quay: tall bays between pillars, some with arched lattice. */
function arcade(m: Parameters<Tower>[0], ring: Point[], high: number) {
  const stone = paint("#d9ccb0", 0.24);
  m.solid(ring, 0, high, stone, paint("#c1b699"));
  ledge(m, ring, high - 0.9, 1, 0.45, pale);
  ledge(m, ring, high, 1, 0.2, stone);
  const lattice = weave("#e6dcc4", "#33484a", 0.75, 0.5);
  for (const s of sides(ring)) {
    if (s.w < 6) continue;
    on(m, s, () => {
      const n = Math.max(1, Math.round(s.w / 5.4));
      const [f, d, rim] = [new Faces(), new Faces(), new Faces()];
      for (let i = 0; i < n; i++) {
        const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
        const w = s.w / n;
        panel(
          m,
          x - w * 0.36,
          x + w * 0.36,
          0.1,
          3.6,
          0.05,
          shop("#3d3c35", "#4f6a68"),
        );
        if (i % 3 !== 1) {
          panel(m, x - w * 0.36, x + w * 0.36, 4.2, high - 2.9, 0.05, lattice);
          arch(rim, d, x, high - 3.2, w * 0.72, w * 0.36 + 0.3, 0.04, 0.22, 6);
        } else
          panel(
            m,
            x - w * 0.34,
            x + w * 0.34,
            4.3,
            high - 1.6,
            0.05,
            glass("#36686a", "#cdbd98", 1.5, 0.06),
          );
        block(
          f,
          [x - w / 2 - 0.42, x - w / 2 + 0.42],
          [0, high - 0.9],
          [0, 0.55],
        );
      }
      f.into(m, stone);
      m.fine = true;
      rim.into(m, stone);
      d.into(m, paint("#3a4d4d"));
      // Flat steel awnings and name boards over the doors.
      for (let i = 0; i < n; i++) {
        const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
        const w = (s.w / n) * 0.42;
        if (i % 3 === 0) {
          block(f, [x - w, x + w], [3.7, 3.85], [0, 1.7]);
          f.into(m, louvres("#c9cdcd", 2, 0.25));
        }
        panel(
          m,
          x - w * 0.8,
          x + w * 0.8,
          3.62,
          4.16,
          0.12,
          i % 3 === 1 ? lamp("#8d2f2a", 0.4) : paint("#2e2b28", 0.3),
        );
      }
      m.fine = false;
    });
  }
}

/** All the low houses, those along the quay standing on their shops. */
export const homes: Tower = (m) => {
  const slats = new Faces();
  let n = 0;
  rows.forEach((row: Row) => {
    const y = row.base ? 8.6 : 0;
    if (row.base) arcade(m, row.base, y);
    for (const ring of row.homes) house(m, ring, y, n++, slats);
  });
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
const PIER: Point[] = [
  [798.7, -850.8],
  [797.8, -839.9],
  [805.2, -831.9],
  [804.9, -827.7],
  [815.5, -826.8],
  [815.8, -830.9],
  [823.7, -837.8],
  [824.6, -848.7],
  [818, -856.5],
  [818.3, -860.6],
  [807.7, -861.5],
  [807.3, -857.3],
];

/** The hall by the drive and the restaurant house on the water. */
export const pavilions: Tower = (m, signs) => {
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
  // Since 2025 the house is clad in charcoal sheets with two tall panels of
  // flowers and a golden gate towards the promenade.
  const stone = paint("#34373c", 0.3);
  const dark = glass("#2c4a52", "#3f4146", 1.7, 0.1);
  m.solid(grow(PIER, -0.8), 0, 11.4, dark, stone);
  for (const y of [3.7, 7.4, 11])
    m.solid(grow(PIER, y > 10 ? 0.5 : 1.6), y, y + 0.55, stone, stone);
  for (const s of sides(PIER)) {
    if (s.w < 8) continue;
    const slab: Side = s;
    on(m, slab, () => {
      // Blank stone walls on the straight sides, terraces on the slanting ones.
      const straight = Math.round(s.heading / 45) % 2 === 0;
      const f = new Faces();
      if (straight) {
        block(f, [-s.w * 0.36, s.w * 0.36], [0, 12.4], [-0.8, 0.4]);
        f.into(m, stone);
        panel(m, -s.w * 0.2, s.w * 0.2, 0.2, 3.2, 0.45, shop());
        // Flowers in rows of strong colours, seen from across the basin.
        const hues = ["#c2265e", "#e0662a", "#d9a52c", "#2f7a5a", "#7a2a8a"];
        for (const e of [-1, 1])
          for (let i = 0; i < 9; i++)
            panel(
              m,
              e * s.w * 0.24 - s.w * 0.075,
              e * s.w * 0.24 + s.w * 0.075,
              1.2 + i * 1.16,
              2.36 + i * 1.16,
              0.47,
              lamp(hues[(i * 2 + (e > 0 ? 1 : 0)) % 5], 0.35),
            );
      }
      if (s.heading > 60 && s.heading < 120) {
        const gold = paint("#a9691f", 0.7);
        for (const e of [-1, 1])
          m.box([e * 3, 0, 1.2], [1.5, 7.6, 1.4], gold, e * 0.12);
        m.box([0, 6.6, 1.2], [6, 1.1, 1.3], gold);
        panel(m, -2.2, 2.2, 0.2, 6.5, 1.25, paint("#1c1e21", 0.2));
      }
      m.fine = true;
      for (const y of [4.25, 7.95])
        f.band(swell(-s.w / 2, s.w / 2, 1.5, 0), y, y + 1);
      f.into(m, metal("#9fb0ae", 0.05));
      m.fine = false;
    });
  }
  signs.push(["DISTRICT 8", 6.5, "#efece4", from(PIER, 185)[0], 0, 5.4, 0.6]);
};
