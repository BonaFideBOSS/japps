// The ground floor of Marina Diamond 2 towards the junction: a shop for garments
// that is becoming a supermarket, the entrance of the house under a canopy like
// the hull of a boat, a restaurant at the far end. Words and places after
// photographs from the street, December 2026.
import {
  fabric,
  grow,
  lamp,
  louvres,
  metal,
  paint,
  paved,
  turned,
} from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { FASCIA, RING, wave } from "./marsa-diamond";
import { before, hung } from "./marsa-kit";
import { shopFront } from "./shop-front";
import { near as close, pool, type Street } from "./street-kit";
import { letters, notice, roundSign, shape } from "./street-signs";

/** The shops stand so far behind the white wall above them. */
const Z = -1.75;
const GRANITE = paved("#a09e9a", 1.1, 3.2);
const BLACK = "#1a191a";
const FROST = metal("#a9cbbd", 0.16);
const STONE = hung("#c8bfad", 1.1, 2.6, 0.5);

const field = (
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  look: ReturnType<typeof paint>,
  deep = 0.1,
) => m.box([(x0 + x1) / 2, y0, z + deep / 2], [x1 - x0, y1 - y0, deep], look);

/** Round badge with an R between rings of yellow, red and black. */
function badge(m: Street, x: number, y: number, z: number, r: number) {
  roundSign(m, [x, y, z], 0, { r, color: "#f3f1ea", deep: 0.1 });
  const at = z + 0.102;
  for (const [k, c] of [
    [0.97, "#1a191a"],
    [0.945, "#b0263a"],
    [0.915, "#e6b32e"],
    [0.885, "#f3f1ea"],
  ] as const)
    shape(m, "disc", [x, y, at], 0, {
      size: r * 2 * k,
      color: c,
      layer: Math.round((1 - k) * 100),
    });
  letters(m, "R", [x + r * 0.05, y - r * 0.02, at + 0.012], 0, {
    high: r * 0.95,
    font: "serif",
    weight: 700,
    color: "#a92a40",
    layer: 14,
  });
  letters(m, "S", [x - r * 0.3, y - r * 0.02, at + 0.014], 0, {
    high: r * 0.8,
    font: "script",
    weight: 700,
    color: "#7fae3c",
    layer: 15,
  });
  // The name runs round the lower edge.
  const words = "PARADISE REGGAE GARMENTS TRADING L.L.C";
  close(m, () => {
    [...words].forEach((c, i) => {
      if (c === " ") return;
      const a = Math.PI * (1.12 + (0.76 * i) / (words.length - 1));
      m.at(
        x + Math.cos(a) * r * 0.76,
        y + Math.sin(a) * r * 0.76,
        at + 0.01,
        0,
        () =>
          letters(m, c, [0, 0, 0], 0, {
            high: r * 0.09,
            font: "sans",
            color: "#4a4648",
            layer: 13,
          }),
      );
    });
  });
}

/** PARADISE REGGAE GARMENTS in its colours, with the Arabic name above. */
function name(m: Street, x: number, y: number, z: number, k = 1) {
  const solid = {
    deep: 0.09,
    font: "sans",
    weight: 600,
    side: "#6f6c68",
  } as const;
  for (const [words, a, b, color] of [
    ["PARADISE", 0, 2.7, "#a82f45"],
    ["REGGAE", 2.85, 4.3, "#56b440"],
    ["GARMENTS", 4.42, 6.98, "#e2ab30"],
  ] as const)
    letters(m, words, [x + ((a + b) / 2) * k, y, z], 0, {
      ...solid,
      high: 0.4 * k,
      wide: (b - a) * k,
      color,
    });
  for (const [words, a, b, color, high] of [
    ["ذ.م.م", 0, 0.35, "#efeeea", 0.16],
    ["الملابس", 0.75, 3.1, "#e2ab30", 0.36],
    ["لتجارة", 3.25, 4.7, "#efeeea", 0.34],
    ["ريجي", 4.85, 5.75, "#56b440", 0.32],
    ["باراديس", 5.85, 6.98, "#a82f45", 0.3],
  ] as const)
    letters(m, words, [x + ((a + b) / 2) * k, y + 0.52 * k, z], 0, {
      ...solid,
      high: high * k,
      wide: (b - a) * k,
      color,
    });
  letters(m, "TRADING L.L.C", [x + 6.45 * k, y - 0.36 * k, z + 0.01], 0, {
    high: 0.13 * k,
    wide: 1.05 * k,
    color: "#efeeea",
  });
}

/** Garments shop with taped doors; a banner says what comes next. */
function garments(m: Street) {
  field(m, [1.2, 13], [2.5, FASCIA], Z, paint(BLACK, 0.05), 0.35);
  badge(m, 4.25, 3.32, Z + 0.35, 0.92);
  name(m, 5.3, 3.12, Z + 0.35);
  // Frosted panes on a plinth of granite, a double door between them.
  field(m, [1.2, 8.9], [0, 0.45], Z, GRANITE, 0.24);
  const panes = [1.25, 2.9, 4.5, 5.75, 7, 7.95, 8.9];
  panes.slice(1).forEach((x, i) => {
    const door = i === 2 || i === 3;
    field(
      m,
      [panes[i] + 0.015, x - 0.015],
      [door ? 0.06 : 0.45, 2.5],
      Z,
      FROST,
      0.1,
    );
  });
  close(m, () => {
    const tape = paint("#e6e4c9", 0.2);
    for (const [x, y] of [
      [5.75, 1.7],
      [5.75, 0.75],
    ])
      for (const e of [-1, 1])
        m.sheet(
          1,
          1,
          (u, v) => [
            x + (u - 0.5) * 1.05,
            y + e * (u - 0.5) * 0.75 + (v - 0.5) * 0.07,
            Z + 0.115,
          ],
          tape,
        );
    for (const e of [-1, 1])
      m.bar(
        [
          [5.75 + e * 0.1, 0.85, Z + 0.17],
          [5.75 + e * 0.1, 1.55, Z + 0.17],
        ],
        0.018,
        metal("#d5d7d6", 0.1),
        8,
      );
    for (const x of [2.9, 4.5, 7, 7.95])
      m.box([x, 2.42, Z + 0.12], [0.22, 0.09, 0.05], paint("#2a2b2c"));
  });
  // Banner: violet, orange and black.
  m.at(3.35, 1.62, Z + 0.13, 0, () => {
    m.box([0, -0.87, 0], [2.5, 1.74, 0.012], paint(BLACK, 0.15));
    field(m, [-1.25, 1.25], [0.33, 0.87], 0.007, paint("#4a1f3a", 0.2), 0.008);
    field(
      m,
      [-1.25, 1.25],
      [-0.17, 0.33],
      0.007,
      paint("#f07c1f", 0.25),
      0.008,
    );
    const w = "#f6f4ee";
    letters(m, "freshmart", [0.03, 0.68, 0.017], 0, {
      high: 0.25,
      wide: 1.85,
      font: "round",
      weight: 700,
      color: w,
    });
    letters(m, "Supermarket", [-0.32, 0.43, 0.017], 0, {
      high: 0.12,
      wide: 1.1,
      font: "round",
      weight: 700,
      color: w,
    });
    letters(m, "by Macro", [0.72, 0.44, 0.017], 0, {
      high: 0.06,
      color: w,
      ground: "#f07c1f",
      field: 0.03,
    });
    letters(m, "OPENING SOON", [0, 0.08, 0.017], 0, {
      high: 0.3,
      wide: 2.2,
      font: "heavy",
      color: w,
    });
    letters(m, "ab", [-0.72, -0.46, 0.017], 0, {
      high: 0.34,
      wide: 0.52,
      font: "sans",
      weight: 600,
      color: w,
    });
    letters(m, "oo", [-0.13, -0.49, 0.017], 0, {
      high: 0.34,
      wide: 0.56,
      font: "sans",
      weight: 600,
      color: "#f07c1f",
    });
    letters(m, "z", [0.35, -0.49, 0.017], 0, {
      high: 0.34,
      wide: 0.26,
      font: "sans",
      weight: 600,
      color: w,
    });
    letters(m, "cafe", [0.68, -0.45, 0.017], 0, {
      high: 0.12,
      font: "sans",
      color: "#f07c1f",
      up: 1,
    });
  });
  // Granite wall with the hose box, a dark band over it.
  field(m, [8.9, 13], [1.45, 2.5], Z, paint("#2b2627", 0.04), 0.12);
  field(m, [8.9, 13], [0, 1.45], Z, GRANITE, 0.24);
  close(m, () => {
    field(m, [11.45, 11.62], [0.72, 1.5], Z + 0.24, paint("#b3282c", 0.1), 0.2);
    field(
      m,
      [11.62, 12.12],
      [0.72, 1.5],
      Z + 0.24,
      metal("#b9b5ae", 0.05),
      0.2,
    );
    field(
      m,
      [11.72, 12.02],
      [0.86, 1.36],
      Z + 0.44,
      paint("#4c4a4a", 0.04),
      0.012,
    );
    notice(
      m,
      {
        w: 0.3,
        h: 0.2,
        color: "#7fb58c",
        rows: [
          { words: "Assembly", high: 0.03, color: "#f2f4ef" },
          { words: "point", high: 0.03, color: "#f2f4ef" },
        ],
      },
      [10.1, 1.32, Z + 0.25],
      0,
    );
  });
}

/** Canopy over the entrance: sheets of metal bent like a hull, the name on its edge. */
function canopy(m: Street) {
  const [x0, x1] = [18.6, 29.6];
  const skin = hung("#7d8184", 1.1, 5, 0.95);
  const reach = (u: number) =>
    2.5 * (1 - 0.55 * Math.max(0, (u - 0.72) / 0.28) ** 2);
  const low = (u: number, v: number) => {
    const lift = 0.5 * Math.max(0, (u - 0.6) / 0.4) ** 2;
    return 3.55 + lift * (1 - v) + 1.25 * v ** 2.4;
  };
  const edge = (u: number, v: number): [number, number, number] => [
    x0 + (x1 - x0) * u,
    low(u, v),
    -0.6 + (reach(u) + 0.6) * v,
  ];
  // From the wall out below, and the lid that nobody sees from the pavement.
  m.sheet(18, 8, (u, v) => edge(u, 1 - v), skin, [11, 3.6]);
  m.sheet(
    18,
    1,
    (u, v) => [x0 + (x1 - x0) * u, 4.83, v ? -0.7 : -0.6 + (reach(u) + 0.6)],
    paint("#b5b3ad"),
  );
  m.sheet(
    1,
    6,
    (u, v) => {
      const [x, y, z] = edge(0, u ? v : v);
      return [x, u ? 4.83 : y, z];
    },
    hung("#8b8f91", 1.1, 5, 0.95),
  );
  const bold = {
    high: 0.36,
    font: "bold",
    deep: 0.09,
    color: "#dfe2e3",
    side: "#8f9496",
    metal: true,
    free: true,
  } as const;
  letters(m, "Marina Diamond 2", [22.8, 4.62, 2.53], 0, { ...bold, wide: 3.9 });
  letters(m, "مارينا دايموند 2", [26.9, 4.66, 2.5], 0, { ...bold, wide: 3.6 });
  for (const u of [0.12, 0.3, 0.48, 0.66])
    for (const v of [0.35, 0.72]) {
      const [x, y, z] = edge(u, v);
      m.bar(
        [
          [x, y - 0.03, z],
          [x, y - 0.015, z],
        ],
        0.11,
        lamp("#fff1d6", 1),
        12,
      );
    }
  pool(m, [23.5, 0.03, 1], 9, "#ffe7c4");
}

/** Entrance hall a metre above the pavement, slopes of black granite before it. */
function entrance(m: Street) {
  shopFront(m, [22.3, 0.95, Z - 0.3], 0, 7.4, {
    trade: "lobby",
    high: 2.9,
    bay: 1.48,
    doors: [2],
    frame: "#2a2724",
    transom: 0,
  });
  field(m, [18.4, 26.4], [0, 0.95], Z - 0.9, paved("#8d8b87", 0.9, 0.5), 2.2);
  const dark = paved("#26282c", 1.4, 1.2);
  const slope = (a: number, b: number, z: number, grass: boolean) => {
    const wide = 0.95;
    const y = (x: number) => 1.18 - (0.98 * (x - a)) / (b - a);
    for (const [q, flip] of [
      [z + wide, false],
      [z, true],
    ] as const) {
      const [p, r] = flip === a < b ? [b, a] : [a, b];
      new Faces()
        .quad([p, 0, q], [r, 0, q], [r, y(r), q], [p, y(p), q])
        .into(m, dark);
    }
    const [p, r] = a < b ? [a, b] : [b, a];
    new Faces()
      .quad(
        [p, y(p), z + wide],
        [r, y(r), z + wide],
        [r, y(r), z],
        [p, y(p), z],
      )
      .into(m, grass ? fabric("#3f6b35") : dark);
    m.box([a, 0, z + wide / 2], [0.12, 1.18, wide], dark);
  };
  slope(18, 21.6, -0.2, false);
  slope(28.8, 24.4, -0.2, true);
  for (let i = 0; i < 5; i++)
    field(
      m,
      [21.7, 24.3],
      [0, 0.95 - i * 0.19],
      -0.55 + i * 0.3,
      paved("#3a3c40", 1.3, 0.4),
      0.3,
    );
}

/** HELAL AL BARSHA, a restaurant with juices, at the far end of the row. */
function helal(m: Street) {
  field(m, [38, 46.85], [2.62, FASCIA], Z, paint("#191617", 0.05), 0.5);
  const z = Z + 0.5;
  roundSign(m, [39.75, 3.35, z], 0, {
    r: 0.55,
    color: "#7c1f1c",
    rim: "#e8b23a",
    lit: true,
    rows: [{ shapes: ["person"], high: 0.62, color: "#f0d9a4" }],
  });
  // A red ribbon with pointed ends and a yellow edge.
  const s = (
    a: number,
    b: number,
    y0: number,
    y1: number,
    d: number,
    hex: string,
  ) => {
    m.sheet(
      1,
      1,
      (u, v) => [a + (b - a) * u + (v - 0.5) * 0.3, y0 + (y1 - y0) * v, d],
      lamp(hex, 0.55),
    );
  };
  s(40.7, 46.2, 2.84, 3.88, z + 0.02, "#e3a92f");
  s(40.78, 46.12, 2.89, 3.83, z + 0.035, "#b3201f");
  const lit = { light: "front", strong: 0.8 } as const;
  letters(m, "مطعم وكافتيريا", [44.6, 3.72, z + 0.04], 0, {
    ...lit,
    high: 0.13,
    color: "#f3c33c",
  });
  letters(m, "هلال البرشاء", [43.6, 3.46, z + 0.04], 0, {
    ...lit,
    high: 0.34,
    wide: 3.6,
    color: "#fbf6e6",
  });
  letters(m, "HELAL AL BARSHA", [43.4, 3.12, z + 0.04], 0, {
    ...lit,
    high: 0.21,
    wide: 3.7,
    font: "slab",
    weight: 700,
    color: "#fbf6e6",
  });
  letters(m, "RESTAURANT & CAFETERIA", [43.6, 2.95, z + 0.04], 0, {
    ...lit,
    high: 0.08,
    color: "#f3c33c",
  });
  shopFront(m, [42.4, 0, Z], 0, 8.8, {
    trade: "cafe",
    high: 2.6,
    bay: 1.47,
    doors: [2, 3],
    open: [2, 3],
    frame: "#8f8d88",
    transom: 0,
  });
}

/** Everything below the white wall towards the junction; x runs along it. */
function junction(m: Street, l: number) {
  garments(m);
  // Passage into the house, stone wall with a blue box for old clothes.
  field(m, [13, 14.5], [0, FASCIA], Z - 2.4, paint("#4a4744"), 0.1);
  field(m, [14.5, 18.4], [0, FASCIA], Z, STONE, 0.3);
  field(m, [14.5, 18.4], [0, 1.4], Z + 0.3, GRANITE, 0.05);
  // Light blue box with soft edges and a brown window, beside the slope.
  m.at(17.45, 0, -0.72, 0, () => {
    const blue = paint("#2f8fd6", 0.12);
    m.box([0, 0.08, 0], [0.82, 1.5, 0.86], blue);
    m.box([0, 1.58, 0], [0.74, 0.07, 0.78], blue);
    m.box([0, 1.65, 0], [0.6, 0.04, 0.64], blue);
    m.box([0, 0, 0], [0.7, 0.08, 0.74], paint("#1c4e78"));
    field(m, [-0.32, 0.32], [0.78, 1.4], 0.431, paint("#8a4f26", 0.25), 0.012);
    for (const e of [-1, 1])
      m.at(e * 0.411, 0, 0, (e * Math.PI) / 2, () =>
        field(m, [-0.32, 0.32], [0.78, 1.4], 0, paint("#8a4f26", 0.25), 0.012),
      );
    letters(m, "CLOTHES", [0, 0.6, 0.436], 0, {
      high: 0.09,
      font: "bold",
      color: "#f4f3ee",
    });
  });
  canopy(m);
  entrance(m);
  field(m, [26.4, 36.8], [0, FASCIA], Z, STONE, 0.3);
  const door = louvres("#d9d6cc", 1.2, 0.09);
  for (const [a, b] of [
    [28.65, 31.3],
    [32.3, 35.75],
  ]) {
    const n = b - a > 3 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const w = (b - a) / n;
      field(
        m,
        [a + i * w + 0.04, a + (i + 1) * w - 0.04],
        [0.12, 2.55],
        Z + 0.3,
        door,
        0.04,
      );
      close(m, () =>
        m.box(
          [a + (i + 0.88) * w, 1.2, Z + 0.36],
          [0.03, 0.16, 0.05],
          paint("#3b3b3b"),
        ),
      );
    }
  }
  close(m, () =>
    notice(
      m,
      {
        w: 0.42,
        h: 0.2,
        color: "#e8e6df",
        rows: [{ words: "NO PARKING", high: 0.05, color: "#26272a" }],
      },
      [31.8, 2.1, Z + 0.31],
      0,
    ),
  );
  field(m, [36.8, 38], [0, FASCIA], Z - 1.6, paint("#2c2a29"), 0.1);
  helal(m);
  // Piers at both corners: granite below, white panels above.
  for (const [a, b] of [
    [0, 0.95],
    [l - 2.1, l],
  ]) {
    field(m, [a, b], [0, 1.75], -0.95, GRANITE, 0.94);
    field(
      m,
      [a, b],
      [1.75, FASCIA],
      -0.95,
      hung("#cfd1d0", 1.1, 2.4, 0.5),
      0.94,
    );
  }
  // Round lamps in the ceiling along the shops.
  close(m, () => {
    for (let x = 2; x < l; x += 3.1)
      if (x < 18 || x > 30)
        turned(
          m,
          [x, FASCIA - 0.02, Math.min(wave(x), 0) / 2 - 0.75],
          [
            [0.09, 0],
            [0, 0.001],
          ],
          lamp("#fff1d6", 0.9),
          10,
        );
  });
}

/** The side towards the car park at Al Marsa Street: the garments shop again. */
function side(m: Street, l: number) {
  const [a, b] = [1.2, l - 1];
  field(m, [a, b], [2.5, FASCIA], -2.6, paint(BLACK, 0.05), 0.3);
  name(m, b - 8, 3.12, -2.3, 1);
  badge(m, b - 9.4, 3.32, -2.3, 0.8);
  field(m, [a, b], [0, 0.85], -2.6, GRANITE, 0.2);
  for (let x = a; x < b - 1; x += 2.1)
    field(m, [x + 0.03, x + 2.07], [0.85, 2.5], -2.6, FROST, 0.1);
}

export function diamondShops(m: Street, near: (p: Point) => Point) {
  const ring = RING.map(near);
  const [, b, c, d] = ring;
  // Walls behind everything, so that no gap opens between the shops.
  m.solid(grow(ring, -4.4), -0.5, FASCIA, paint("#a59e90"), paint("#8f8d88"));
  before(m, c, d, (l) => junction(m, l));
  before(m, b, c, (l) => side(m, l));
}
