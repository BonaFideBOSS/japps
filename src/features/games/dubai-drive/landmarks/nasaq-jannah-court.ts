// The court of Jannah Place and what stands along Nasaq Street before the house:
// the entrance under its steel lattice, the minimart, two restaurants in white and
// dark pavilions, hedges in granite beds, flag poles and iron lamps. Read off
// photographs from the street, December 2026. Frame as in nasaq-jannah.ts: x along
// the street to the north-west, z out to it, y from the pavement.
import {
  goods,
  lamp,
  louvres,
  metal,
  paint,
  panels,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  glazed,
  hedgeBlock,
  near,
  on,
  rod,
  type Street,
} from "./nasaq-kit";
import { flagPole } from "./nasaq-things";
import { net } from "./street-core";
import { clipped, plant } from "./street-green";
import { shade } from "./street-kit";
import { board, letters, roundSign } from "./street-signs";

const FILM = paint("#a9aaa8", 0.24);
const FRAME = paint("#ece9e2", 0.16);
const CREAM = paint("#e4dccb", 0.16);
const GRANITE = panels("#6d574c", 1.6, 1.2, 0, 0.08);
const BLACK = paint("#1b1c1e", 0.05);
const STEEL = metal("#8d9497", 0.06);
const IRON = paint("#202123", 0.04);
const INK = "#33363a";
const GOLD = "#b8923f";
const CLARET = "#6e1420";

/** Iron post, 2.3 m high, with scrolls and one or two square lanterns. */
function ironLamp(m: Street, [x, y, z]: Vec, arms: 1 | 2, turn = 0) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.3, 0.1, 0.3], IRON);
    m.bar(
      [
        [0, 0.08, 0],
        [0, 0.56, 0],
      ],
      0.085,
      IRON,
      8,
      0.05,
    );
    m.bar(
      [
        [0, 0.56, 0],
        [0, 2.2, 0],
      ],
      0.034,
      IRON,
      8,
      0.026,
    );
    near(m, () => {
      for (const h of [0.5, 0.6, 1.2, 1.31])
        m.box([0, h, 0], [0.12, 0.035, 0.12], IRON);
    });
    for (const s of arms > 1 ? [-1, 1] : [1]) {
      const [u, v] = [s * 0.27, s > 0 ? 1.82 : 1.68];
      rod(
        m,
        [
          ...[0, v + 0.36, 0],
          ...[s * 0.1, v + 0.5, 0],
          ...[s * 0.22, v + 0.5, 0],
          ...[u, v + 0.42, 0],
        ],
        0.014,
        IRON,
        5,
      );
      m.box([u, v + 0.31, 0], [0.27, 0.045, 0.27], IRON);
      m.box([u, v + 0.355, 0], [0.14, 0.05, 0.14], IRON);
      m.box([u, v, 0], [0.12, 0.04, 0.12], IRON);
      m.box([u, v + 0.04, 0], [0.18, 0.27, 0.18], lamp("#f3e6c4", 0.85));
      near(m, () => {
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            m.box(
              [u + a * 0.095, v + 0.03, b * 0.095],
              [0.018, 0.29, 0.018],
              IRON,
            );
      });
    }
    shade(m, [0, 0, 0], 0.36, 0.36, 0, { round: true });
  });
}

/** Wall of film with the name of the hotel, glass doors, steps and the lattice. */
function entrance(m: Street) {
  const z = -14.2;
  chest(m, [-2.3, 8.6], [0.28, 4.72], [z - 0.3, z], FRAME);
  chest(m, [-2.2, 8.5], [3.42, 4.66], [z, z + 0.05], paint("#b9bab7", 0.3));
  for (const [a, b] of [
    [-2.2, 1.12],
    [4.28, 7.3],
  ] as Point[])
    chest(m, [a, b], [0.34, 3.34], [z, z + 0.03], FILM);
  letters(m, "JANNAH", [0.35, 4.2, z + 0.05], 0, {
    high: 0.52,
    wide: 3.2,
    font: "light",
    color: INK,
    deep: 0.04,
    light: "back",
    glow: "#f5f0e4",
  });
  letters(m, "HOTELS & RESORTS", [0.35, 3.72, z + 0.051], 0, {
    high: 0.2,
    wide: 3.2,
    color: INK,
  });
  letters(m, "جنـــة", [5.35, 4.22, z + 0.05], 0, {
    high: 0.5,
    wide: 2.3,
    color: INK,
    deep: 0.04,
    light: "back",
    glow: "#f5f0e4",
  });
  letters(m, "للفنادق و المنتجعات", [5.35, 3.72, z + 0.051], 0, {
    high: 0.2,
    wide: 2.3,
    color: INK,
  });
  // A golden tree between both names: trunk, boughs, a round of leaves.
  near(m, () => {
    const gold = paint(GOLD, 0.2);
    m.box([3.1, 3.5, z + 0.06], [0.07, 0.4, 0.02], gold);
    m.box([3.1, 3.5, z + 0.062], [0.62, 0.03, 0.02], gold);
    for (const i of count(0, 22)) {
      const a = (i * 2.4) % 6.283;
      const r = 0.12 + ((i * 37) % 23) / 60;
      const leaf: Vec = [
        3.1 + Math.cos(a) * r * 1.05,
        4.12 + Math.sin(a) * r * 0.72,
        z + 0.066,
      ];
      m.box(leaf, [0.09, 0.055, 0.02], gold, 0, 0);
    }
  });
  // Pattern of small stars along the foot of the film, and the glass doors.
  for (const [a, b] of [
    [-2.2, 1.12],
    [4.28, 7.3],
  ] as Point[])
    chest(
      m,
      [a, b],
      [0.34, 0.95],
      [z + 0.03, z + 0.034],
      weave("#b7b8b5", "#8b8c8a", 0.22, 0.2),
    );
  glazed(m, [1.2, 4.2, 0.32, 3.36], z + 0.01, [4, 1], {
    frame: "#6d7173",
    glass: "#1b2023",
    bar: 0.05,
    depth: 0.04,
  });
  near(m, () => {
    for (const c of [1.95, 3.45])
      for (const i of count(0, 5)) {
        const a = (i * Math.PI) / 6;
        const [u, v] = [Math.cos(a) * 0.68, Math.sin(a) * 1.15];
        rod(
          m,
          [c - u, 1.85 - v, z + 0.03, c + u, 1.85 + v, z + 0.03],
          0.009,
          STEEL,
          4,
        );
      }
  });
  // Lattice of steel over it: three girders and the bars between them.
  const lines: Point[] = [
    [4.78, -13.7],
    [6.35, -13.5],
    [5.3, -11],
  ];
  for (const [y, w] of lines) rod(m, [-3.2, y, w, 8, y, w], 0.075, STEEL, 6);
  for (const i of count(0, 9)) {
    const x = -3.2 + i * 1.12;
    for (const [p, q] of [
      [0, 1],
      [1, 2],
      [2, 0],
    ]) {
      const [a, b] = [lines[p], lines[q]];
      rod(m, [x, a[0], a[1], x + 1.12, b[0], b[1]], 0.042, STEEL, 4);
      rod(m, [x, b[0], b[1], x + 1.12, a[0], a[1]], 0.042, STEEL, 4);
    }
  }
  // Floor of the porch with black steps before it and a ramp at its end.
  chest(
    m,
    [-2.4, 8.7],
    [-0.4, 0.3],
    [z, -11.5],
    panels("#75635a", 1.2, 0.6, 0, 0.1),
  );
  for (const k of [1, 2])
    chest(
      m,
      [-2.4, 4.6],
      [-0.4, 0.3 - k * 0.1],
      [-11.5, -11.5 + k * 0.36],
      BLACK,
    );
  const ramp = new Faces();
  ramp.quad(
    [4.6, 0.02, -10.2],
    [7.2, 0.02, -10.2],
    [7.2, 0.31, -11.5],
    [4.6, 0.31, -11.5],
  );
  ramp.into(m, panels("#8b7a6e", 1.2, 0.6, 0, 0.1));
}

/** The minimart: black boards, its open door and shelves, posters. */
function minimart(m: Street) {
  const z = -15.6;
  chest(
    m,
    [8.6, 13.4],
    [3.36, 4.7],
    [z - 0.2, z + 0.1],
    paint("#16181a", 0.05),
  );
  letters(m, "Fresh", [9.75, 4.3, z + 0.1], 0, {
    high: 0.46,
    font: "bold",
    color: "#7fb53c",
    light: "front",
    strong: 0.6,
  });
  letters(m, "& Care", [11.5, 4.3, z + 0.1], 0, {
    high: 0.42,
    font: "bold",
    color: "#f1f1ec",
    light: "front",
    strong: 0.6,
  });
  letters(m, "minimart", [10.7, 3.9, z + 0.1], 0, {
    high: 0.26,
    font: "bold",
    color: "#7fb53c",
  });
  letters(m, "FREE HOME DELIVERY", [10.8, 3.55, z + 0.1], 0, {
    high: 0.19,
    font: "bold",
    color: "#ecd23c",
  });
  chest(m, [8.6, 9.7], [0.3, 3.36], [z - 0.1, z + 0.04], paint("#e9e7e1", 0.2));
  chest(m, [12, 13.4], [0.3, 3.36], [z - 0.1, z + 0.04], paint("#3a5f3a", 0.2));
  m.box(
    [10.85, 0.3, z - 1.4],
    [2.3, 3, 0.06],
    goods("#23272a", "#d9693c", 0.28, 0.34, 1, 1),
  );
  for (const x of [9.72, 11.98])
    m.box(
      [x, 0.3, z - 0.7],
      [0.05, 3.06, 1.4],
      goods("#23272a", "#58a15a", 0.28, 0.34, 1, 0.9),
    );
  m.box([10.85, 3.3, z - 0.7], [2.3, 0.05, 1.4], lamp("#f4f3ea", 0.9));
  for (const [y, words, tone] of [
    [2.9, "FRESH", "#c8322c"],
    [2.7, "VEGETABLES", "#c8322c"],
  ] as [number, string, string][])
    board(m, [12.7, y, z + 0.05], 0, {
      w: 1.2,
      h: 0.18,
      deep: 0.01,
      color: tone,
      rows: [{ words, high: 0.11, font: "bold", color: "#f4f1ea" }],
    });
  // Poster of the deliveries at the end of the wall of film.
  chest(m, [7.36, 8.55], [0.36, 3.34], [-14.2, -14.16], paint("#eeeae2", 0.26));
  const row = (y: number, high: number, words: string, color: string) =>
    letters(m, words, [7.95, y, -14.155], 0, {
      high,
      wide: Math.min(1.05, words.length * high * 0.7),
      font: "bold",
      color,
    });
  row(2.35, 0.17, "DELIVERY", "#c8322c");
  row(1.95, 0.09, "ONLINE SHOPPING", "#2d6b38");
  row(1.8, 0.09, "AVAILABLE", "#2d6b38");
  for (const [x, y, tone] of [
    [7.68, 1.45, "#1c1d1f"],
    [8.22, 1.45, "#1c1d1f"],
    [7.68, 1.25, "#d53f6f"],
    [8.22, 1.25, "#2f9c4a"],
    [7.68, 1.05, "#e07a2e"],
    [8.22, 1.05, "#2db5b0"],
  ] as [number, number, string][])
    chest(
      m,
      [x - 0.24, x + 0.24],
      [y - 0.07, y + 0.07],
      [-14.158, -14.15],
      paint(tone, 0.2),
    );
  // Slatted brown board on the white slab of the house.
  chest(
    m,
    [9.75, 13.75],
    [4.74, 6.28],
    [-10.3, -10.22],
    louvres("#4b4038", 4, 0.12),
  );
  const deep = {
    deep: 0.07,
    light: "front",
    strong: 0.55,
    font: "bold",
  } as const;
  letters(m, "Fresh", [10.75, 5.78, -10.2], 0, {
    ...deep,
    high: 0.62,
    wide: 1.6,
    color: "#7fb53c",
  });
  letters(m, "& Care", [12.6, 5.78, -10.2], 0, {
    ...deep,
    high: 0.56,
    wide: 1.9,
    color: "#efefea",
  });
  letters(m, "mini", [11.2, 5.13, -10.2], 0, {
    ...deep,
    high: 0.44,
    wide: 0.95,
    color: "#7fb53c",
  });
  letters(m, "mart", [12.3, 5.13, -10.2], 0, {
    ...deep,
    high: 0.44,
    wide: 1.05,
    color: "#efefea",
  });
}

/** White pavilion of the Thai restaurant and the one that follows it. */
function siamSmile(m: Street) {
  const [x0, x1, z0, z1] = [16, 30, -11.4, -2.3];
  const H = 4.35;
  m.solid(
    [
      [x0 + 0.5, z1 - 0.5],
      [x1, z1 - 0.5],
      [x1, z0],
      [x0 + 0.5, z0],
    ],
    2.95,
    H - 0.06,
    FRAME,
    paint("#d5d2ca", 0.05),
  );
  const curtain = paint("#4c1218", 0.16);
  const side = (w: number, posts: number[], menu: boolean) => {
    chest(m, [-0.1, w + 0.1], [3.4, H], [-0.3, 0.12], FRAME);
    glazed(m, [0, w, 0.95, 2.85], -0.12, [Math.round(w / 1.3), 1], {
      frame: "#e9e6df",
      glass: "#2a1c1c",
      bar: 0.07,
      depth: 0.06,
    });
    chest(m, [0, w], [2.85, 3.4], [-0.25, -0.05], curtain);
    chest(m, [0, w], [2.82, 2.92], [-0.2, 0.02], FRAME);
    chest(m, [0, w], [-0.3, 0.95], [-0.25, 0], paint("#e6e3dc", 0.14));
    for (const x of posts)
      chest(m, [x - 0.09, x + 0.09], [0, 3.42], [-0.22, 0.05], FRAME);
    if (menu)
      for (const x of [1.2, 6.4])
        roundSign(m, [x, 1.45, -0.05], 0, {
          r: 0.24,
          deep: 0.02,
          color: "#d9a24a",
          rim: "#f0ece2",
          rows: [],
        });
    for (const x of posts)
      near(m, () => {
        m.box([x, 3.12, 0.12], [0.12, 0.2, 0.12], paint("#1d1e20"));
      });
  };
  on(m, [x0, z0], [x0, z1], 0, (w) => {
    side(w, [0.1, 2.9, 5.9, w - 0.1], true);
    const mid = w * 0.56;
    letters(m, "SIAM SMILE", [mid, 4.12, 0.12], 0, {
      high: 0.42,
      wide: 3.1,
      font: "bold",
      color: CLARET,
      deep: 0.05,
      light: "back",
      glow: "#ffd9b0",
    });
    board(m, [mid, 3.72, 0.12], 0, {
      w: 2.7,
      h: 0.42,
      deep: 0.02,
      color: "#efe9dc",
      rim: GOLD,
      rows: [
        {
          words: "Thai Restaurant",
          high: 0.26,
          font: "slab",
          color: "#27304a",
        },
      ],
    });
    // Golden birds as plain curved strokes, dark red scrolls in the corners.
    near(m, () => {
      const gold = paint(GOLD, 0.25);
      for (const s of [-1, 1]) {
        const x = mid + s * 2.15;
        rod(
          m,
          [
            x - 0.2,
            4.1,
            0.14,
            x - 0.24,
            3.8,
            0.14,
            x,
            3.58,
            0.14,
            x + 0.24,
            3.8,
            0.14,
            x + 0.2,
            4.12,
            0.14,
          ],
          0.035,
          gold,
          5,
        );
        rod(
          m,
          [x, 3.6, 0.14, x + s * 0.05, 3.95, 0.14, x - s * 0.08, 4.2, 0.14],
          0.03,
          gold,
          5,
        );
        const u = s < 0 ? 0.1 : w - 0.1;
        for (const k of count(0, 3))
          rod(
            m,
            [
              u - s * k * 0.2,
              3.48,
              0.135,
              u - s * (k * 0.2 + 0.12),
              3.66 - k * 0.03,
              0.135,
              u - s * (k * 0.2 + 0.02),
              3.8 - k * 0.07,
              0.135,
            ],
            0.028,
            paint(CLARET),
            4,
          );
      }
    });
  });
  on(m, [x0, z1], [x1, z1], 0, (w) => {
    side(w, [0.1, 2.6, 5.1, 7.5, 7.8, 10.8, w - 0.1], false);
    letters(m, "SIAM SMILE", [3.8, 3.9, 0.12], 0, {
      high: 0.5,
      wide: 4.6,
      font: "bold",
      color: "#b3202a",
      deep: 0.05,
      light: "front",
      strong: 0.5,
    });
    letters(m, "ALMATY", [10.9, 3.9, 0.12], 0, {
      high: 0.46,
      wide: 2.9,
      font: "bold",
      color: "#b3202a",
      deep: 0.05,
      light: "front",
      strong: 0.5,
    });
  });
  // Round signs that stand out over the pavement, the same on both sides.
  roundSign(m, [17.6, 2.8, z1 + 0.1], 0, {
    r: 0.45,
    deep: 0.06,
    color: "#f3f1ea",
    rim: "#8b8d8e",
    blade: true,
    lit: true,
    rows: [
      { words: "SIAM SMILE", high: 0.1, font: "bold", color: "#3a3b3d" },
      { words: " ", high: 0.42, color: "#f3f1ea" },
    ],
  });
  m.at(17.6, 2.8, z1 + 0.55, -Math.PI / 2, () => {
    near(m, () => {
      // Two curved strokes that mirror each other, a small point below them.
      const red = paint("#a3202c", 0.3);
      for (const z of [0.036, -0.036])
        for (const s of [-1, 1])
          rod(
            m,
            [
              ...[s * 0.05, 0.13, z],
              ...[s * 0.17, 0.12, z],
              ...[s * 0.19, 0, z],
              ...[s * 0.07, -0.08, z],
              ...[s * 0.09, -0.2, z],
              ...[s * 0.2, -0.24, z],
            ],
            0.022,
            red,
            4,
          );
    });
  });
  roundSign(m, [25, 2.8, z1 + 0.1], 0, {
    r: 0.42,
    deep: 0.06,
    color: "#f3f1ea",
    rim: "#8b8d8e",
    blade: true,
    lit: true,
    rows: [
      { words: " ", high: 0.26, color: "#f3f1ea" },
      { words: "ALMATY", high: 0.17, font: "bold", color: "#3a3b3d" },
      { words: "RESTAURANT", high: 0.06, color: "#3a3b3d" },
    ],
  });
  m.at(25, 2.8, z1 + 0.55, -Math.PI / 2, () => {
    // A red apple with a leaf.
    const red = paint("#c3262c", 0.3);
    for (const z of [0.034, -0.034]) {
      m.box([0, 0.04, z], [0.17, 0.15, 0.006], red);
      m.box([0, 0.02, z], [0.12, 0.19, 0.006], red);
      m.box([0.03, 0.2, z], [0.07, 0.03, 0.006], paint("#4c7d32", 0.2));
    }
  });
}

/** The Turkish restaurant: dark front to the street, cream frames, tall panes. */
function mercan(m: Street) {
  const [x0, x1, z0, z1] = [-12.3, -3.2, -9.4, -2.9];
  const [LOW, H] = [3.4, 4.48];
  const NIGHT = metal("#3a4150", 0.1);
  chest(m, [x0, x1], [LOW + 0.1, H - 0.05], [z0, z1 - 0.3], CREAM);
  chest(m, [x0, x1], [-0.3, 0.33], [z0, z1], paint("#5c5752"));
  m.box(
    [(x0 + x1) / 2, 0.33, -8.9],
    [x1 - x0 - 0.3, 3, 0.05],
    goods("#2c2622", "#a86a3c", 0.9, 0.7, 0.3, 0.5),
  );
  on(m, [x0, z1], [x1, z1], 0, (w) => {
    chest(m, [-0.1, w + 0.37], [LOW, H], [-0.4, 0.05], NIGHT);
    glazed(m, [0.05, w - 1, 0.45, LOW - 0.26], -0.05, [7, 1], {
      frame: "#ded5c2",
      glass: "#39444a",
      bar: 0.1,
      depth: 0.06,
    });
    chest(m, [0, w], [LOW - 0.26, LOW], [-0.12, 0.02], CREAM);
    chest(m, [w - 0.42, w], [0.33, LOW], [-0.12, 0.02], CREAM);
    glazed(m, [w - 1, w - 0.42, 0.45, LOW - 0.26], -0.05, [1, 1], {
      frame: "#ded5c2",
      glass: "#5d7780",
      bar: 0.08,
      depth: 0.05,
    });
    board(m, [0.98, 4.2, 0.05], 0, {
      w: 1.15,
      h: 0.84,
      deep: 0.06,
      color: "#2b313d",
      rim: "#f0efe9",
      rows: [
        { words: "MER", high: 0.29, font: "bold", color: "#f4f3ee" },
        { words: "CAN", high: 0.29, font: "bold", color: "#f4f3ee" },
      ],
    });
    letters(m, "TURKISH RESTAURANT", [3.9, 4.02, 0.06], 0, {
      high: 0.52,
      wide: 3.95,
      font: "narrow",
      color: "#f4f3ee",
      deep: 0.08,
      light: "front",
      strong: 0.7,
    });
    letters(m, "مطعم ميركان", [8.55, 3.68, 0.052], 0, {
      high: 0.17,
      wide: 0.8,
      color: "#e9e8e2",
    });
  });
  // Round sign at its far end, over the pavement.
  roundSign(m, [-12.2, 3.13, -2.86], 0, {
    r: 0.5,
    deep: 0.08,
    color: "#f3f4f1",
    rim: "#2b5fa3",
    blade: true,
    lit: true,
    rows: [
      { words: "MERCAN", high: 0.17, font: "bold", color: "#2b5fa3" },
      { words: "TURKISH", high: 0.18, font: "bold", color: "#33363a" },
      { words: "CUISINE", high: 0.12, font: "bold", color: "#2b5fa3" },
    ],
  });
  // Side to the court: cream fascia, four tall panes, black spots under it.
  on(m, [x1, z1], [x1, z0], 0, (w) => {
    chest(m, [0.02, w + 0.05], [LOW - 0.01, H + 0.01], [-0.35, 0.36], CREAM);
    chest(m, [0, w], [LOW - 0.24, LOW], [-0.12, 0.03], CREAM);
    for (const [a, b] of [
      [0.36, 1.84],
      [1.98, 3.55],
      [3.65, 5.2],
      [5.42, 6.42],
    ])
      glazed(m, [a, b, 0.36, LOW - 0.24], -0.05, [1, 1], {
        frame: "#e2d9c7",
        glass: "#3a454b",
        bar: 0.07,
        depth: 0.06,
      });
    for (const [a, b] of [
      [0, 0.36],
      [1.84, 1.98],
      [3.55, 3.65],
      [5.2, 5.42],
      [6.42, w],
    ])
      chest(m, [a, b], [-0.3, LOW - 0.24], [-0.2, 0.03], CREAM);
    // A bench in green-blue behind the glass.
    chest(m, [0.4, 6.4], [0.36, 1.15], [-0.6, -0.3], paint("#5f8f98", 0.05));
    near(m, () => {
      for (const x of [0.12, 0.3, 2, 3.68, 4.7, 5.22]) {
        m.box([x, LOW - 0.34, 0.1], [0.13, 0.26, 0.13], paint("#1c1d1f"));
        m.box([x, LOW - 0.35, 0.1], [0.09, 0.012, 0.09], lamp("#ffcf87", 0.8));
      }
    });
    // Two cooling boxes in a cage of white wire, on the grass before the glass.
    for (const x of [1.05, 2.6]) {
      chest(
        m,
        [x - 0.62, x + 0.62],
        [0.08, 1.1],
        [0.14, 0.62],
        paint("#c9c6bd"),
      );
      const fan = new Faces();
      for (const i of count(0, 7)) {
        const [a, b] = [(i * Math.PI) / 4, ((i + 1) * Math.PI) / 4];
        const at = (t: number): Vec => [
          x - 0.14 + Math.cos(t) * 0.38,
          0.6 + Math.sin(t) * 0.38,
          0.63,
        ];
        fan.quad([x - 0.14, 0.6, 0.63], at(a), at((a + b) / 2), at(b));
      }
      fan.into(m, paint("#8f8d86"));
    }
    const [a, b, top, out] = [0.28, 3.45, 1.2, 0.78];
    // Threads that cross on the slant, a fine veil of them from further away.
    const wire = { hex: "#f1eee6", size: 0.09, body: 0.75 };
    for (const [p, q] of [
      [
        [a, out],
        [b, out],
      ],
      [
        [a, 0.05],
        [a, out],
      ],
      [
        [b, out],
        [b, 0.05],
      ],
    ] as Point[][]) {
      net(
        m,
        [
          [p[0], 0.06, p[1]],
          [q[0], 0.06, q[1]],
          [q[0], top, q[1]],
          [p[0], top, p[1]],
        ],
        { ...wire, body: 0.4 },
      );
      near(m, () => {
        const f = new Faces();
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const high = top - 0.06;
        const at = (s: number, y: number): Vec => [
          p[0] + ((q[0] - p[0]) * s) / l,
          0.06 + y,
          p[1] + ((q[1] - p[1]) * s) / l,
        ];
        for (let s = -high; s < l; s += 0.1) {
          const [s0, s1] = [Math.max(s, 0), Math.min(s + high, l)];
          if (s1 - s0 < 0.05) continue;
          const w = 0.012;
          f.quad(
            at(s0, s0 - s),
            at(s0, s0 - s + w),
            at(s1, s1 - s + w),
            at(s1, s1 - s),
          );
          f.quad(
            at(s1, s1 - s),
            at(s1, s1 - s + w),
            at(s0, s0 - s + w),
            at(s0, s0 - s),
          );
          f.quad(
            at(s0, high - (s0 - s)),
            at(s0, high - (s0 - s) + w),
            at(s1, high - (s1 - s) + w),
            at(s1, high - (s1 - s)),
          );
        }
        f.into(m, FRAME);
      });
    }
    chest(
      m,
      [a - 0.03, b + 0.03],
      [top, top + 0.05],
      [0.05, out + 0.03],
      FRAME,
    );
    for (const x of [a, (a + b) / 2, b])
      chest(
        m,
        [x - 0.025, x + 0.025],
        [0, top],
        [out - 0.02, out + 0.03],
        FRAME,
      );
    chest(m, [a, b], [0.3, 0.34], [out, out + 0.02], FRAME);
    chest(
      m,
      [a - 0.1, b + 0.1],
      [-0.3, 0.06],
      [0, out + 0.1],
      paint("#a39d92"),
    );
  });
  // Print on the wall of the hotel behind it: sky, an orange sun, a white city.
  const wall = -14.2;
  const flat = (
    [a, b]: Point,
    [p, q]: Point,
    look: ReturnType<typeof paint>,
    z = 0,
  ) => chest(m, [a, b], [p, q], [wall - 0.1, wall + z], look);
  flat([-6.4, -2.36], [3.28, 4.72], paint("#4a78bd", 0.24));
  flat([-6.4, -2.36], [1.9, 3.28], paint("#2f6db4", 0.24));
  flat([-6.4, -2.36], [0.36, 1.9], paint("#e6e5e0", 0.2));
  const pale = "#dfe9f2";
  letters(m, "مطعم", [-2.93, 4.25, wall + 0.01], 0, {
    high: 0.27,
    color: pale,
  });
  letters(m, "ميركان", [-2.94, 3.93, wall + 0.01], 0, {
    high: 0.28,
    color: pale,
  });
  letters(m, "MERCAN", [-4.37, 3.66, wall + 0.01], 0, {
    high: 0.19,
    wide: 0.95,
    font: "bold",
    color: "#f0f2f2",
  });
  letters(m, "TURKISH STREET FOOD", [-4.37, 3.5, wall + 0.01], 0, {
    high: 0.07,
    wide: 0.95,
    color: "#f0f2f2",
  });
  near(m, () => {
    const curl = paint("#c9502f", 0.24);
    for (const s of [-1, 1])
      rod(
        m,
        [
          ...[-4.2, 3.84, wall + 0.02],
          ...[-4.2 + s * 0.2, 3.95, wall + 0.02],
          ...[-4.2 + s * 0.12, 4.2, wall + 0.02],
          ...[-4.2 + s * 0.16, 4.44, wall + 0.02],
          ...[-4.2 + s * 0.04, 4.52, wall + 0.02],
        ],
        0.016,
        curl,
        4,
      );
    const sun = new Faces();
    for (const i of count(0, 9)) {
      const [a, b] = [(i * Math.PI) / 5, ((i + 1) * Math.PI) / 5];
      const at = (t: number): Vec => [
        -3.8 + Math.cos(t) * 0.5,
        2.24 + Math.sin(t) * 0.5,
        wall + 0.008,
      ];
      sun.quad([-3.8, 2.24, wall + 0.008], at(a), at((a + b) / 2), at(b));
    }
    sun.into(m, paint("#e0722c", 0.24));
    // The tower, and roofs in front of the sky.
    const ink = paint("#3d5672", 0.1);
    m.box(
      [-4.34, 1.4, wall + 0.012],
      [0.32, 0.95, 0.012],
      paint("#c9ced3", 0.2),
    );
    m.box([-4.34, 2.35, wall + 0.012], [0.4, 0.1, 0.012], ink);
    m.box([-4.34, 2.45, wall + 0.012], [0.24, 0.24, 0.012], ink);
    m.box([-4.34, 2.69, wall + 0.012], [0.1, 0.3, 0.012], ink);
    for (const i of count(0, 14))
      m.box(
        [-6.2 + i * 0.27, 1.86, wall + 0.01],
        [0.21, 0.1 + ((i * 7) % 4) * 0.05, 0.012],
        paint(i % 2 ? "#dfe2e2" : "#b9c3cc", 0.2),
      );
  });
  // Before the doors: two steps of green carpet, one of polished stone.
  chest(m, [-7.3, -5.7], [-0.3, 0.17], [-2.5, -1.6], paint("#2f6b45", 0.04));
  chest(m, [-8.6, -6.2], [-0.3, 0.05], [-1.6, -1.25], paint("#2f6b45", 0.04));
  chest(m, [-7.4, -5.8], [-0.3, 0.33], [-2.9, -2.02], GRANITE);
  chest(m, [-9.2, -7.4], [-0.3, 0.17], [-2.9, -2], paint("#3d3f41", 0.05));
  chest(m, [-5.7, -3.3], [-0.3, 0.12], [-2.9, -1.6], paint("#5c5f60", 0.03));
  // The black slab with its round vents, across the way.
  chest(m, [-3.9, -3.65], [0, 2.53], [-2.88, -2.02], BLACK);
  near(m, () => {
    for (const z of [-2.68, -2.2])
      m.at(-3.65, 2.02, z, Math.PI / 2, () =>
        roundSign(m, [0, 0, 0], 0, {
          r: 0.14,
          deep: 0.015,
          color: "#3a3b3d",
          rim: "#565759",
          rows: [],
        }),
      );
  });
  chest(m, [-2.85, -2.12], [-0.3, 0.3], [-2.45, -1.68], paint("#4f5254", 0.06));
  ironLamp(m, [-2.45, 0.3, -2.02], 2);
  // Long grass that nobody cuts.
  for (const [x, z, w] of [
    [-1.9, -2.6, 1],
    [-1.1, -3.4, 1.1],
    [-1.7, -6.6, 0.9],
    [-1.4, -10.6, 1.1],
  ])
    plant(m, [x, 0.02, z], "grass", {
      wide: w,
      high: 0.26,
      green: "olive",
      seed: x * 9 + z,
    });
  // Pots, a shrub that climbs at the corner, an easel with the card.
  plant(m, [-2.75, 0.05, -2.95], "bush", {
    wide: 0.85,
    high: 1.75,
    green: "lime",
    seed: 4,
  });
  for (const [x, z, kind, hex, high] of [
    [-3, -7.3, "areca", "#d9d3c6", 1.5],
    [-2.5, -7.9, "grass", "#3f8296", 0.9],
    [-2.2, -8.7, "paradise", "#8a4a35", 0.9],
  ] as [number, number, "areca" | "grass" | "paradise", string, number][]) {
    m.bar(
      [
        [x, 0.04, z],
        [x, 0.5, z],
      ],
      0.17,
      paint(hex, 0.12),
      9,
      0.23,
    );
    plant(m, [x, 0.46, z], kind, { wide: high, high, seed: x * 7 });
  }
  near(m, () => {
    m.at(-2.5, 0, -7.3, 0.6, () => {
      for (const s of [-0.26, 0.26])
        rod(m, [s, 0, 0.1, s * 0.8, 1.35, -0.12], 0.018, paint("#a67c4e"), 4);
      board(m, [0, 0.82, 0.02], 0, {
        w: 0.52,
        h: 0.86,
        deep: 0.02,
        color: "#1f2022",
        rows: [],
      });
    });
  });
}

/** Cone of green twigs with small coloured lights, a red ball here and there. */
function festiveTree(m: Street, [x, y, z]: Vec) {
  plant(m, [x, y + 0.2, z], "cone", {
    wide: 1.2,
    high: 2.35,
    green: "dark",
    seed: 12,
  });
  m.box([x, y, z], [0.36, 0.2, 0.36], BLACK);
  near(m, () => {
    const tones = ["#ff4b3a", "#4bb1ff", "#ffd24a", "#4bff8a", "#ff63d0"];
    for (const i of count(0, 60)) {
      const h = i / 60;
      const r = 0.6 * (1 - h) + 0.03;
      const a = i * 2.4;
      m.box(
        [x + Math.cos(a) * r, y + 0.36 + h * 2.05, z + Math.sin(a) * r],
        [0.035, 0.035, 0.035],
        lamp(tones[i % 5], 1),
      );
    }
    m.box([x, y + 2.52, z], [0.16, 0.16, 0.03], lamp("#ffd76a", 1), 0.3);
  });
}

/** Granite edges, hedges and poles between the pavement and the houses. */
function beds(m: Street) {
  for (const [a, b, z0, high] of [
    [-5.6, -1.1, -1.5, 0.52],
    [4.7, 13.6, -1.36, 0.5],
    [-21, -9, -1.6, 0.4],
    [13.6, 28.2, -1.36, 0.42],
  ])
    chest(m, [a, b], [-0.4, high], [z0, z0 + 0.26], GRANITE);
  chest(m, [4.6, 4.76], [-0.4, 0.3], [-2.8, -1.1], BLACK);
  const block = (
    a: number,
    b: number,
    z0: number,
    z1: number,
    high: number,
    green: "ficus" | "box" = "ficus",
  ) =>
    clipped(m, [(a + b) / 2, 0.02, (z0 + z1) / 2], 0, {
      long: b - a,
      wide: z1 - z0,
      high,
      green,
      seed: a * 3,
    });
  block(5.4, 8.9, -2.75, -1.42, 1.72);
  hedgeBlock(m, [10.4, 13.4], [0, 1.6], [-2.6, -1.42]);
  block(5.95, 9, -7.4, -5.7, 1.66);
  hedgeBlock(m, [-17.5, -10.6], [0, 1.45], [-2.7, -1.62]);
  hedgeBlock(m, [-21, -17.6], [0, 1.4], [-2.7, -1.62]);
  hedgeBlock(m, [19, 27], [0, 1.15], [-2.1, -1.42], "lime");
  // Box of the electricity, clad in stone, with two dark oval panes.
  chest(m, [9.1, 10.1], [0, 1.52], [-1.9, -1.34], GRANITE);
  for (const x of [9.38, 9.82])
    m.box([x, 0.85, -1.33], [0.26, 0.48, 0.02], paint("#24272a"));
  for (const [x, z, high] of [
    [-1.26, -2.74, 9.2],
    [-1.55, -10.28, 9.2],
    [6.8, -2.6, 9.2],
    [7.7, -11.6, 10.3],
  ])
    flagPole(m, [x, 0.02, z], high);
  m.flag([7.7, 8.7, -11.6], 2.1, 1.1, "emirates", 0.2);
  m.flag([6.8, 8.1, -2.6], 1.4, 0.65, "white", 0.2);
  // A white box with two switches on the first of them.
  near(m, () =>
    m.box([-1.18, 1.42, -2.66], [0.07, 0.24, 0.07], paint("#e9e8e3", 0.1), 0.6),
  );
  for (const [x, z] of [
    [-3.2, -12.4],
    [-1.3, -11.7],
    [-0.3, -12.5],
  ] as Point[])
    plant(m, [x, 0.02, z], x < -3 ? "areca" : x < -1 ? "agave" : "bush", {
      wide: 1.1,
      high: 1.2,
      seed: x * 5,
    });
  ironLamp(m, [14.6, 0.02, -3.4], 1, 0.6);
  festiveTree(m, [-9.55, 0.17, -2]);
}

export function jannahCourt(m: Street) {
  entrance(m);
  minimart(m);
  siamSmile(m);
  mercan(m);
  beds(m);
}
