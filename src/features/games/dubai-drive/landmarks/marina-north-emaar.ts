// Dubai Marina Towers: six stepped towers of sandstone and teal glass, the
// houses at their feet and the arcade of shops along the quay.
import {
  facade,
  grow,
  lamp,
  louvres,
  metal,
  oval,
  paint,
  type Vec,
  weave,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { type Row, rows } from "./marina-north-homes";
import {
  arch,
  balconies,
  block,
  body,
  decked,
  floors,
  from,
  hoop,
  ledge,
  looks,
  mast,
  on,
  place,
  plot,
  type Side,
  type Strip,
  shop,
  sides,
  swell,
  type Tower,
} from "./marina-north-kit";

const F = 3.5;
const sand = paint("#c4b395", 0.18);
const pale = paint("#d2c5aa", 0.2);
const { glass, deep, punch } = looks(F);
const window = punch("#c4b395", "#3f7d86", 3, 0.5, 0.48);
const teal = facade("#c9d3c6", "#2f8f8c", {
  pane: 2.4,
  storey: F,
  band: 0.34,
  pier: 0.05,
  depth: 0.08,
});
const open = deep("#c2ae8d", "#2f2c27", 0.36, 4, 0.06);

type Crown = "dome" | "screen" | "arch";

/** One tower: its plan, the heading of its show side, its height and its top. */
const stepped =
  (ring: Point[], heading: number, high: number, crown: Crown): Tower =>
  (m) => {
    const s = from(ring, heading)[0];
    const d = from(ring, heading + 90)[0].w;
    const w = s.w;
    const front: Strip[] = [
      { w: 0.13, f: open, z: -0.4 },
      { w: 0.11, f: window },
      { w: 0.13, f: teal, z: 0.3 },
      { w: 0.07, f: window, z: 0.1 },
      { w: 0.12, f: open, z: -0.3 },
      { w: 0.07, f: window, z: 0.1 },
      { w: 0.13, f: teal, z: 0.3 },
      { w: 0.11, f: window },
      { w: 0.13, f: open, z: -0.4 },
    ];
    const flank: Strip[] = [
      { w: 0.1, f: window },
      { w: 0.14, f: open, z: -0.3 },
      { w: 0.16, f: window, z: 0.2 },
      { w: 0.1, f: teal, z: 0.1 },
      { w: 0.16, f: window, z: 0.2 },
      { w: 0.14, f: open, z: -0.3 },
      { w: 0.1, f: window },
    ];
    const pairs = [front, flank];
    const roof =
      crown === "dome" ? high - 31 : high - (crown === "arch" ? 12 : 9);
    // Wings end in three steps; the middle goes on to the roof.
    const low = Math.round((roof * (crown === "dome" ? 0.8 : 0.68)) / F) * F;
    const mid = Math.round((roof * (crown === "dome" ? 0.93 : 0.86)) / F) * F;
    const steps: [Point[], number, number][] = [
      [plot(s, [-w / 2, w / 2], [-d, 0]), 0, low],
      [plot(s, [-w * 0.4, w * 0.5], [-d * 0.94, -0.6]), low, mid],
      [
        plot(
          s,
          [-w * (crown === "dome" ? 0.42 : 0.34), w * 0.42],
          [-d * 0.9, -1.2],
        ),
        mid,
        roof,
      ],
    ];
    for (const [plan, y0, y1] of steps) {
      body(m, plan, y0, y1, pairs, sand, paint("#b7a98c"), heading);
      ledge(m, plan, y1 - 0.4, 1.3, 0.5, pale);
      for (const [k, q] of from(plan, heading).entries())
        decked(
          m,
          q,
          pairs[k % 2],
          k % 2 ? [1, 5] : [0, 4, 8],
          floors(y0, F, Math.round((y1 - y0) / F), 1),
          1.2,
          sand,
          null,
        );
    }
    ledge(m, steps[0][0], 14, 0.8, 0.5, pale);
    on(m, s, () => {
      const f = new Faces();
      // Open corners with pergolas on the steps.
      for (const [y, x0, x1, z] of [
        [low, -w * 0.5, -w * 0.4, 0],
        [mid, w * 0.34, w * 0.5, -0.6],
      ]) {
        for (const x of [x0 + 0.5, x1 - 0.5])
          block(f, [x - 0.4, x + 0.4], [y, y + 4.6], [z - 1, z]);
        block(f, [x0, x1], [y + 4.6, y + 5.4], [z - 9, z + 0.5]);
      }
      f.into(m, pale);
    });
    const c = place(s, [0, -d * 0.44]);
    if (crown === "dome") {
      // A tall lantern, then twelve white ribs that meet under a mast.
      const r = Math.min(w, d) * 0.4;
      m.at(c[0], 0, c[1], s.turn, () => {
        const eight = oval(r, r, 8, 0.3927);
        m.solid(eight, roof, roof + 9, teal, pale);
        for (const [x, z] of eight) m.box([x, roof, z], [1, 10, 1], pale, 0.4);
        m.solid(
          oval(r + 0.7, r + 0.7, 8, 0.3927),
          roof + 9,
          roof + 10,
          pale,
          pale,
        );
        m.solid(
          oval(r * 0.62, r * 0.62, 8, 0.3927),
          roof + 10,
          roof + 16,
          glass("#3f8a92", "#dfe2dd", 2, 0.1),
          pale,
        );
        const white = paint("#e8eae4", 0.8);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          m.bar(
            Array.from({ length: 7 }, (_, k): Vec => {
              const t = k / 6;
              const q = (r + 0.4) * Math.cos((t * Math.PI) / 2) ** 0.72;
              return [
                Math.cos(a) * q,
                roof + 8 + 15.5 * Math.sin((t * Math.PI) / 2) ** 1.15,
                Math.sin(a) * q,
              ];
            }),
            0.42,
            white,
            4,
          );
        }
        m.solid(oval(1.6, 1.6, 10), roof + 22.6, roof + 24.4, white, white);
        mast(m, [0, 0], roof + 24, high, 0.4);
      });
      return;
    }
    const lace = weave("#dfe4e4", "#5f7f8d", 1.7, 0.55);
    if (crown === "screen") {
      // A pierced blue-white screen stands across the roof.
      on(m, s, () => {
        const f = new Faces();
        block(f, [-w * 0.3, w * 0.3], [roof, roof + 4.4], [-d * 0.7, -3]);
        f.into(m, window);
        for (const z of [-d * 0.34, -d * 0.34 - 4]) {
          panel(m, -w * 0.06, w * 0.2, roof, high + 4, z, lace);
          hoop(
            f,
            [-w * 0.06, w * 0.2],
            [roof, high + 4],
            [z - 0.3, z + 0.35],
            0.5,
          );
        }
        block(
          f,
          [-w * 0.06, w * 0.2],
          [high + 3.6, high + 4.2],
          [-d * 0.34 - 4, -d * 0.34],
        );
        f.into(m, paint("#cfd6d6", 0.5));
      });
      return;
    }
    // A screen of glass round the roof with a tall pointed niche in front.
    on(m, s, () => {
      const [f, dark] = [new Faces(), new Faces()];
      const half = w * 0.32;
      const back = -d * 0.8;
      panel(m, -half, half, roof, high, -1.6, lace);
      for (const x of [-half, half]) {
        block(f, [x - 0.5, x + 0.5], [roof, high + 0.4], [back, -1.3]);
      }
      block(f, [-half, half], [high - 0.2, high + 0.6], [back, -1.2]);
      block(f, [-4.6, 4.6], [roof - 3, roof + 9.4], [-1.6, 0.2]);
      f.into(m, sand);
      arch(f, dark, 0, roof - 2, 5.6, 9.8, 0.25, 0.6, 8);
      f.into(m, pale);
      dark.into(m, paint("#6b5c45", 0.7));
      f.slab(swell(-3.4, 3.4, 0.2, 2, 6), roof - 3, roof - 1.6, true);
      f.into(m, pale);
    });
  };

const SEA = 247;
export const alMass = stepped(
  [
    [919.9, -938.1],
    [932, -907.9],
    [971.8, -923.7],
    [959.8, -953.8],
  ],
  SEA,
  138,
  "screen",
);
export const fairooz = stepped(
  [
    [891.1, -854.4],
    [904.3, -824.8],
    [941.7, -841.2],
    [928.5, -870.9],
  ],
  SEA,
  98,
  "arch",
);
export const murjan = stepped(
  [
    [959.3, -821.7],
    [972.3, -793],
    [1008.3, -809.1],
    [995.4, -837.8],
  ],
  SEA,
  185,
  "dome",
);
export const mesk = stepped(
  [
    [965.3, -745.5],
    [944.4, -712.9],
    [975.9, -692.9],
    [996.8, -725.5],
  ],
  303,
  185,
  "dome",
);
export const anbar = stepped(
  [
    [894.3, -716.6],
    [876.5, -684.8],
    [911.7, -665.4],
    [929.5, -697.2],
  ],
  299,
  85,
  "arch",
);
export const alYass = stepped(
  [
    [903.9, -637.9],
    [887.2, -608.8],
    [920.3, -590.1],
    [937, -619.2],
  ],
  300,
  124,
  "screen",
);

/** Three storeys of a town house: bay, balcony, small windows, a pergola on top. */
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
  const stone = paint("#c9baa0", 0.18);
  const dark = glass("#2c4a52", "#8a8678", 1.7, 0.1);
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
      }
      m.fine = true;
      for (const y of [4.25, 7.95])
        f.band(swell(-s.w / 2, s.w / 2, 1.5, 0), y, y + 1);
      f.into(m, metal("#9fb0ae", 0.05));
      m.fine = false;
    });
  }
  signs.push([
    "REEM AL BAWADI",
    6.5,
    "#5a3f2c",
    from(PIER, 185)[0],
    0,
    9.6,
    0.6,
  ]);
};
