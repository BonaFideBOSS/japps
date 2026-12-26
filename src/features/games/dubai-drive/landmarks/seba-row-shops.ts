// The five shops in the glass row beside Studio One, words and colours after
// photographs from the street, December 2026. x counts from the left post of a shop
// to its right one, y from the pavement.

import { lamp, paint } from "./coat";
import { EGGS, FRUIT, pile } from "./seba-food";
import { foil, lightBox, lines, room, screens } from "./seba-prints";
import { type Front, glazing, type Rect } from "./seba-walls";
import { block, near, rod } from "./street-shapes";
import { letters, shape } from "./street-signs";

/** Height of the openings below the canopy, and of the boards. */
export const TALL = 3.85;
const BAR = paint("#26282a", 0.03);
const DARK = glazing("#26343a", 1.2, 2.2, "#26282a");

/** Dark posts that part a shop window into `n` fields. */
function posts(f: Front, [x0, y0, x1, y1]: Rect, n: number, z = -0.02) {
  for (let i = 0; i <= n; i++)
    f.m.box([x0 + ((x1 - x0) * i) / n, y0, z], [0.06, y1 - y0, 0.07], BAR);
}
const white = (
  f: Front,
  x: number,
  y: number,
  w: number,
  h: number,
  inner: string,
) => {
  shape(f.m, "disc", [x, y, 0.005], 0, { size: w, tall: h, color: "#eceae2" });
  shape(f.m, "disc", [x, y + 0.01, 0.007], 0, {
    size: w * 0.72,
    tall: h * 0.66,
    color: inner,
    layer: 1,
  });
};

/** Pak Darbar: screens above a white board, plates on green foil below. */
export function pakDarbar(f: Front, w: number) {
  const q = w / 4;
  const board: [number, number] = [2.72, 3.3];
  room(f, [0, 0, w, board[0]], "restaurant", { seed: 3 });
  f.wall([0, board[1], w, TALL], DARK, [], -0.05);
  screens(f, [q, board[1] + 0.05, q * 3, TALL - 0.05], ["#0e5c46", "#bff0d8"]);
  lightBox(f, [0.02, board[0], w - 0.02, board[1]], "#e9e7df", 0.16, 0.3);
  posts(f, [0, 0, w, board[0]], 4);
  posts(f, [0, board[1], w, TALL], 4);
  const y = (board[0] + board[1]) / 2;
  letters(f.m, "PAK DARBAR", [w * 0.33, y + 0.07, 0.17], 0, {
    high: 0.24,
    font: "bold",
    color: "#1f5a35",
    deep: 0.03,
  });
  letters(f.m, "باك دربار", [w * 0.68, y - 0.02, 0.17], 0, {
    high: 0.3,
    color: "#1f5a35",
    deep: 0.03,
  });
  near(f.m, () => {
    letters(f.m, "RESTAURANT", [w * 0.33, y - 0.18, 0.17], 0, {
      high: 0.1,
      font: "bold",
      color: "#6b1f22",
    });
    letters(f.m, "مطعم", [w * 0.68, y + 0.21, 0.17], 0, {
      high: 0.09,
      color: "#6b1f22",
    });
    for (const x of [0.1, 0.9])
      letters(f.m, "ما شاء الله", [w * x, y, 0.17], 0, {
        high: 0.15,
        color: "#7d6a4a",
      });
    shape(f.m, "disc", [q * 1.62, 1.75, 0.03], 0, {
      size: 0.5,
      color: "#d98a2c",
    });
  });
  const green = paint("#4b9a35", 0.12);
  for (const [i, top] of [
    [0, 1.02],
    [2, 0.98],
    [3, 1.12],
  ] as const) {
    f.wall([q * i + 0.03, 0.12, q * (i + 1) - 0.03, top], green, [], 0.0);
    near(f.m, () => {
      white(f, q * (i + 0.27), top * 0.72, 0.46, 0.28, "#8d4a22");
      white(f, q * (i + 0.74), top * 0.72, 0.42, 0.26, "#a3371f");
      white(f, q * (i + 0.32), top * 0.3, 0.46, 0.28, "#6b3a1c");
      white(f, q * (i + 0.78), top * 0.32, 0.4, 0.24, "#b06a2a");
    });
  }
  // Handles of the door in the second field.
  near(f.m, () =>
    rod(
      f.m,
      [q * 1.86, 0.8, 0.06, q * 1.86, 1.5, 0.06],
      0.02,
      paint("#b9bcbc"),
    ),
  );
}

/** Gold Loloat: red foil under beige panels, pictures on both sides of the door. */
export function goldLoloat(f: Front, w: number) {
  const red = paint("#a01f2c", 0.08);
  f.wall([0, 3.0, w, TALL], paint("#b1a99c", 0.05), [], -0.05);
  f.wall([0, 0, w, 3.0], red, [], -0.05);
  for (const s of [0.25, 0.5, 0.75])
    f.line(w * s - 0.01, w * s + 0.01, 3, paint("#8d867b"), TALL - 3, 0.005);
  lightBox(f, [w * 0.24, 2.72, w * 0.84, 3.3], "#dedad0", 0.14, 0.3);
  letters(f.m, "GOLD LOLOAT", [w * 0.47, 3.01, 0.15], 0, {
    high: 0.22,
    font: "roman",
    color: "#7a1424",
    deep: 0.02,
  });
  shape(f.m, "ring", [w * 0.75, 3.01, 0.15], 0, {
    size: 0.36,
    color: "#8d1a2a",
  });
  shape(f.m, "disc", [w * 0.75, 2.95, 0.152], 0, {
    size: 0.12,
    color: "#8d1a2a",
    layer: 1,
  });
  const gold = paint("#a48d4e", 0.12);
  for (const x of [0.25, 0.36, 0.38, 0.49, 0.51, 0.75])
    f.m.box([w * x, 0, 0], [0.05, 2.7, 0.06], gold);
  near(f.m, () => {
    letters(f.m, "SPA", [w * 0.69, 1.45, 0.02], 0, {
      high: 0.32,
      font: "bold",
      color: "#e3c33b",
      stack: true,
    });
    const picture = (x: number, y: number, dark: string, spot: string) => {
      const [a, b] = [w * 0.105, 0.36];
      f.wall(
        [x - a - 0.03, y - b - 0.03, x + a + 0.03, y + b + 0.03],
        paint("#e4d6d2", 0.1),
        [],
        -0.03,
      );
      foil(f, [x - a, y - b, x + a, y + b], dark, {
        patches: [
          [spot, 5, 0.24, 0.18],
          ["#e9dfd8", 3, 0.14, 0.12],
        ],
        seed: Math.round(x * 10 + y),
        z: -0.02,
      });
    };
    picture(w * 0.12, 1.72, "#3b2126", "#c77fa8");
    picture(w * 0.12, 0.82, "#3a3d3c", "#8f9a90");
    picture(w * 0.88, 1.72, "#23282a", "#e4dfe2");
    picture(w * 0.88, 0.82, "#2c332f", "#7fa07a");
    rod(f.m, [w * 0.66, 1, 0.05, w * 0.66, 1.4, 0.05], 0.02, paint("#d8d4c4"));
  });
}

/** Karkafi Hair: waves of brown hair over a metal board, dark pictures below. */
export function karkafi(f: Front, w: number) {
  const sand = paint("#c79a5c", 0.1);
  f.wall([0, 2.55, w, TALL], sand, [], -0.05);
  // Strands across the whole width, lighter and darker.
  const hair = [
    "#2a1610",
    "#4a2a1a",
    "#6d4326",
    "#3a2014",
    "#8a5a34",
    "#4f2d1b",
  ];
  hair.forEach((hex, i) => {
    const y = 4.02 - i * 0.16;
    f.m.sheet(
      18,
      1,
      (u, v) => [
        0.15 + u * (w - 0.3),
        y + Math.sin(u * 17 + i * 1.3) * 0.045 + (v - 0.5) * 0.2,
        -0.03 + i * 0.003,
      ],
      paint(hex, 0.08),
    );
  });
  f.box([w * 0.2, 2.6, w * 0.82, 3.12], [-0.02, 0.1], paint("#a69e8c", 0.12));
  letters(f.m, "KARKAFI", [w * 0.36, 2.96, 0.11], 0, {
    high: 0.2,
    font: "roman",
    color: "#efe9da",
    deep: 0.03,
    side: "#4a463c",
  });
  letters(f.m, "HAIR", [w * 0.36, 2.72, 0.11], 0, {
    high: 0.15,
    font: "roman",
    color: "#efe9da",
    deep: 0.03,
    side: "#4a463c",
  });
  letters(f.m, "قرقفي", [w * 0.66, 2.96, 0.11], 0, {
    high: 0.17,
    color: "#efe9da",
    deep: 0.03,
    side: "#4a463c",
  });
  letters(f.m, "للشعر", [w * 0.66, 2.72, 0.11], 0, {
    high: 0.15,
    color: "#efe9da",
    deep: 0.03,
    side: "#4a463c",
  });
  const q = w / 4;
  f.wall(
    [0, 0, w, 2.55],
    paint("#131314", 0.03),
    [[q * 2, 0, q * 2.86, 2.5]],
    -0.06,
  );
  room(f, [q * 2, 0, q * 2.86, 2.5], "salon", { seed: 6 });
  // Long hair seen from behind, before a pale and before a green ground.
  const locks = (
    x: number,
    y0: number,
    wide: number,
    high: number,
    back: string,
    hex: string,
    glint: string,
  ) => {
    f.wall([x - wide, y0, x + wide, y0 + high], paint(back, 0.12), [], -0.045);
    f.m.sheet(
      6,
      10,
      (u, v) => {
        const half =
          wide *
          (v > 0.82
            ? Math.sqrt(Math.max(1 - ((v - 0.82) / 0.18) ** 2, 0)) * 0.52
            : 0.52 + 0.24 * (1 - v / 0.82));
        return [
          x + (u - 0.5) * 2 * half + Math.sin(v * 22 + u * 2) * 0.02,
          y0 + 0.03 + v * (high - 0.18),
          -0.035,
        ];
      },
      paint(hex, 0.05),
    );
    // Lighter strands run down in soft waves.
    near(f.m, () => {
      for (let i = 0; i < 9; i++) {
        const u = (i + 0.5) / 9 - 0.5;
        const pale = i % 3 === 1;
        f.m.sheet(
          1,
          9,
          (k, v) => [
            x +
              u * wide * (1.05 + 0.4 * (1 - v)) +
              Math.sin(v * 13 + i * 1.7) * wide * 0.05 +
              (k - 0.5) * (pale ? 0.035 : 0.02),
            y0 + 0.08 + v * (high - 0.34) * (1 - Math.abs(u) * 0.24),
            -0.03 + i * 0.0004,
          ],
          paint(pale ? glint : hex, pale ? 0.16 : 0.1),
        );
      }
    });
  };
  locks(q * 1.5, 0.05, q * 0.46, 2.42, "#b9c6d6", "#34344a", "#7d86a8");
  locks(q * 0.45, 0.5, q * 0.4, 1.85, "#5f7f78", "#17141a", "#4c5560");
  locks(q * 3.42, 0.4, q * 0.38, 1.95, "#8fb0ae", "#2b1424", "#7a3656");
  near(f.m, () => {
    lines(
      f,
      q * 0.45,
      0.46,
      -0.02,
      [
        ["BLOW DRY", 0.11, { font: "bold" }],
        ["SERVICES", 0.11, { font: "bold" }],
        ["AVAILABLE", 0.11, { font: "bold" }],
      ],
      1.25,
    );
    rod(
      f.m,
      [q * 2.84, 0.9, -0.02, q * 2.84, 1.5, -0.02],
      0.02,
      paint("#c8cbca"),
    );
  });
  posts(f, [0, 0, w, 2.55], 4, -0.03);
}

/** A shop that stands empty: dark glass and a white door. */
export function emptyShop(f: Front, w: number) {
  room(f, [0, 0, w, TALL], "empty", { seed: 8 });
  posts(f, [0, 0, w, TALL], 4);
  f.m.box([w / 2, 2.72, -0.02], [w, 0.06, 0.07], BAR);
  const q = w / 4;
  const frame = paint("#d8d6d0", 0.1);
  for (const x of [q + 0.04, q * 1.5, q * 2 - 0.04])
    f.m.box([x, 0, 0.03], [0.08, 2.68, 0.08], frame);
  f.m.box([q * 1.5, 2.6, 0.03], [q, 0.1, 0.08], frame);
  f.m.box([q * 1.5, 0, 0.03], [q, 0.12, 0.06], frame);
  near(f.m, () => {
    f.m.box([q * 1.27, 1.5, 0.02], [0.24, 0.34, 0.01], paint("#e9e6e0", 0.1));
    letters(f.m, "FOR RENT", [q * 1.27, 1.78, 0.03], 0, {
      high: 0.05,
      color: "#b3202a",
    });
  });
}

/** Buymore: fruit over a black board, the lit shop between two pictures. */
export function buymore(f: Front, w: number) {
  const q = w / 3;
  const fruit = (r: Rect, ground: string, seed: number) => {
    foil(f, r, ground, { z: -0.05 });
    pile(f, r, FRUIT, { seed, z: -0.046, close: 0.62 });
  };
  fruit([0, 3.05, w, TALL], "#1f3a1b", 81);
  fruit([0, 2.62, w, 3.05], "#24421f", 82);
  // Cartons and bottles in blue and white, eggs and corn below them.
  foil(f, [0, 0, q, 2.62], "#2f5fa8", { z: -0.05 });
  near(f.m, () => {
    for (let i = 0; i < 6; i++) {
      const x = q * (0.14 + (i % 3) * 0.33);
      const y = i < 3 ? 1.72 : 1.2;
      const tint = ["#e9eef4", "#c81f2a", "#dfe8f2"][i % 3];
      f.m.box([x, y, -0.045], [q * 0.22, 0.44, 0.012], paint(tint, 0.1));
      f.m.box([x, y + 0.44, -0.045], [q * 0.12, 0.12, 0.012], paint(tint, 0.1));
      f.m.box(
        [x, y + 0.14, -0.037],
        [q * 0.2, 0.15, 0.006],
        paint(i % 2 ? "#1f3a86" : "#3f79c4", 0.1),
      );
    }
  });
  pile(f, [0, 0, q, 0.82], EGGS, { seed: 83, z: -0.046, close: 0.6 });
  near(f.m, () =>
    letters(f.m, "Milk", [q * 0.5, 0.95, -0.02], 0, {
      high: 0.17,
      color: "#1f3a86",
    }),
  );
  fruit([q * 2.05, 0, w, 2.62], "#2a2a18", 84);
  room(f, [q, 0, q * 2.05, 2.62], "supermarket", { seed: 11 });
  posts(f, [0, 0, w, 2.62], 3, -0.03);
  lightBox(f, [q * 0.35, 2.66, w - 0.08, 3.12], "#15161a", 0.16, 0.2);
  letters(f.m, "BUYMORE", [q * 0.74, 2.79, 0.17], 0, {
    high: 0.14,
    font: "bold",
    color: "#f0c419",
    light: "front",
  });
  letters(f.m, "باي مور", [q * 0.74, 2.99, 0.17], 0, {
    high: 0.13,
    color: "#f0c419",
    light: "front",
  });
  shape(f.m, "bag", [q * 1.3, 2.89, 0.17], 0, {
    size: 0.3,
    color: "#c8202c",
    light: "front",
  });
  letters(f.m, "SUPERMARKET", [q * 2.15, 2.89, 0.17], 0, {
    high: 0.22,
    font: "bold",
    light: "front",
    wide: q * 1.35,
  });
  // Crates with goods beside the door.
  near(f.m, () => {
    for (const [x, hex] of [
      [q * 1.95, "#c8572a"],
      [q * 2.2, "#d9a92c"],
    ] as const)
      block(f.m, [x, 0, 0.3], [0.4, 0.5, 0.4], lamp(hex, 0.05), { r: 0.01 });
  });
}

export const ROW_SHOPS = [pakDarbar, goldLoloat, karkafi, emptyShop, buymore];
