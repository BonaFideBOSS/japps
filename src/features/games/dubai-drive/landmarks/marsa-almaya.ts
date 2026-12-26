// The south-western front of the block below Dream Tower: the red board of the
// supermarket with its two names and round marks, the strip of small marks and the
// band of fruit in its window, a printed poster beside it, and further on the white
// grooved wall with a pergola on its roof. Measured on photographs from the street,
// December 2026.
import { lamp, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { hung } from "./marsa-kit";
import { ornament } from "./marsa-ornament";
import { piece } from "./marsa-relief";
import { shopFront } from "./shop-front";
import { tree } from "./street-green";
import { near as close, type Street } from "./street-kit";
import { letters, shape } from "./street-signs";

const RED = "#c8202f";
const YELLOW = "#f2b518";
const WINE = "#5a1526";
const PALE = "#f5f3ee";
const GREEN = "#63b53a";

const field = (
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  look: ReturnType<typeof paint>,
  deep = 0.08,
) => m.box([(x0 + x1) / 2, y0, z + deep / 2], [x1 - x0, y1 - y0, deep], look);

type Mark = "open" | "always" | "home" | "house";

/** Round mark in the colour of wine: open day and night, or brought home. */
export function mark(m: Street, [x, y, z]: Vec, r: number, kind: Mark) {
  shape(m, "disc", [x, y, z], 0, { size: r * 2, color: WINE });
  const say = (
    words: string,
    up: number,
    high: number,
    wide?: number,
    font: "round" | "heavy" = "round",
  ) =>
    letters(m, words, [x, y + up * r, z + 0.012], 0, {
      high: high * r,
      wide: wide && wide * r,
      font,
      weight: 700,
      color: PALE,
      layer: 1,
    });
  if (kind === "open" || kind === "always") {
    const [top, low] = kind === "open" ? ["open", "hours"] : ["مفتوح", "ساعة"];
    say(top, 0.56, 0.24, 0.95);
    say("24", 0, 0.62, 1.05, "heavy");
    say(low, -0.6, 0.2, 0.72);
    return;
  }
  // Shopping basket: handle, rim and ribs.
  const f = new Faces();
  const bar = ([ax, ay]: Point, [bx, by]: Point, w: number) => {
    const l = Math.hypot(bx - ax, by - ay);
    const [nx, ny] = [(-(by - ay) / l) * w, ((bx - ax) / l) * w];
    piece(
      f,
      [
        [ax + nx, ay + ny],
        [bx + nx, by + ny],
        [bx - nx, by - ny],
        [ax - nx, ay - ny],
      ],
      [x, y + r * 0.16, z + 0.012],
      r,
    );
  };
  bar([-0.3, 0.02], [-0.12, 0.42], 0.035);
  bar([0.3, 0.02], [0.12, 0.42], 0.035);
  bar([-0.12, 0.42], [0.12, 0.42], 0.035);
  bar([-0.42, 0], [0.42, 0], 0.06);
  bar([-0.24, -0.42], [0.24, -0.42], 0.045);
  for (const k of [-0.3, -0.1, 0.1, 0.3])
    bar([k * 1.12, 0], [k * 0.78, -0.42], 0.04);
  f.into(m, paint(PALE, 0.3));
  if (kind === "home") say("home delivery", -0.6, 0.2, 1.05);
  else say("توصيل منزلي", -0.6, 0.24, 1.1);
}

/** The name in two scripts: white letters whose last one is green, with leaves. */
function names(m: Street, latin: number, arabic: number, y: number) {
  const look = {
    light: "front",
    deep: 0.09,
    font: "round",
    weight: 700,
  } as const;
  letters(m, "almay", [latin - 0.27, y, 0.25], 0, {
    ...look,
    color: PALE,
    high: 0.72,
    wide: 2.36,
  });
  letters(m, "a", [latin + 1.18, y, 0.25], 0, {
    ...look,
    color: GREEN,
    high: 0.72,
    wide: 0.5,
  });
  letters(m, "المايـ", [arabic + 0.18, y, 0.25], 0, {
    ...look,
    color: PALE,
    high: 0.8,
    wide: 2.3,
  });
  // The last letter stands apart in green.
  m.box([arabic - 1.13, y - 0.42, 0.29], [0.17, 0.98, 0.09], lamp(GREEN, 0.5));
  m.box([arabic - 1.02, y - 0.42, 0.29], [0.24, 0.16, 0.09], lamp(GREEN, 0.5));
  for (const [x, up] of [
    [latin + 1.42, y + 0.44],
    [arabic - 1.24, y + 0.66],
  ])
    for (const s of [-1, 1])
      shape(m, "leaf", [x + s * 0.09, up, 0.3], s * 0.8, {
        size: 0.26,
        color: GREEN,
      });
  const small = { ...look, deep: 0.04, color: PALE };
  letters(m, "supermarket", [latin - 0.1, y - 0.72, 0.25], 0, {
    ...small,
    high: 0.25,
    wide: 1.75,
  });
  letters(m, "سوبرماركت", [arabic + 0.45, y - 0.74, 0.25], 0, {
    ...small,
    high: 0.27,
    wide: 1.7,
  });
}

/** Apples, melons and greens printed on the glass, from x0 to x1. */
function fruit(m: Street, [x0, x1]: Point, [y0, y1]: Point, z: number) {
  field(m, [x0, x1], [y0, y1], z - 0.02, paint("#2c4a33", 0.2), 0.02);
  const hues = [
    "#b5262a",
    "#d9a332",
    "#6c9a3a",
    "#8c2f3a",
    "#d8cfae",
    "#4d7a2f",
  ];
  const n = Math.round((x1 - x0) / 0.13);
  hues.forEach((hex, h) => {
    const f = new Faces();
    for (let i = h; i < n; i += hues.length)
      for (const row of [0, 1, 2]) {
        const k = (i * 7 + row * 5) % 11;
        const r = 0.09 + k * 0.009;
        piece(
          f,
          Array.from({ length: 8 }, (_, j): Point => {
            const a = (j / 8) * Math.PI * 2;
            return [Math.cos(a), Math.sin(a) * 0.88];
          }),
          [
            x0 + 0.12 + ((i + 0.37 * row) / n) * (x1 - x0 - 0.24),
            y0 + 0.1 + row * 0.2 + k * 0.012,
            z + 0.004 + (2 - row) * 0.004 + (k % 3) * 0.001,
          ],
          r,
        );
      }
    f.into(m, paint(hex, 0.3));
  });
}

/** Print of the wine shop: a red field, a telephone, a cork and a square code. */
function print(m: Street, [x0, x1]: Point, [y0, y1]: Point) {
  const z = 0.05;
  field(m, [x0, x1], [y0, y1], 0, paint("#dfe9ee", 0.2), z);
  field(m, [x0, x0 + 0.95], [y0, y1], z - 0.02, paint("#cf2a35", 0.25), 0.03);
  const name = {
    font: "round",
    weight: 700,
    italic: true,
    color: PALE,
  } as const;
  letters(m, "mmi", [x0 + 0.48, y1 - 1.05, z + 0.015], 0, {
    ...name,
    high: 0.3,
    wide: 0.66,
  });
  letters(m, "Bringing more to life", [x0 + 0.48, y1 - 1.38, z + 0.015], 0, {
    high: 0.075,
    wide: 0.8,
    color: PALE,
  });
  const [px, py] = [x0 + 1.92, y0 + 0.2];
  field(m, [px - 0.44, px + 0.44], [py, py + 1.95], z, paint("#1e2024"), 0.012);
  field(
    m,
    [px - 0.4, px + 0.4],
    [py + 0.95, py + 1.9],
    z + 0.01,
    paint("#cf2a35", 0.3),
    0.006,
  );
  field(
    m,
    [px - 0.4, px + 0.4],
    [py + 0.06, py + 0.93],
    z + 0.01,
    paint("#f1efe9", 0.3),
    0.006,
  );
  letters(m, "mmi", [px, py + 1.66, z + 0.022], 0, { ...name, high: 0.13 });
  letters(m, "HEY!", [px, py + 1.24, z + 0.022], 0, {
    high: 0.15,
    font: "heavy",
    color: PALE,
  });
  for (const [words, up] of [
    ["25 CORKS", 0.68],
    ["WOO-HOO!", 0.46],
  ] as const)
    letters(m, words, [px, py + up, z + 0.022], 0, {
      high: 0.1,
      wide: 0.62,
      font: "heavy",
      color: "#26272a",
    });
  const f = new Faces();
  const [cx, cy] = [x1 - 0.6, y1 - 0.75];
  piece(
    f,
    Array.from({ length: 16 }, (_, i): Point => {
      const a = (i / 16) * Math.PI * 2;
      const long = Math.sin(a) > 0 ? 0.24 : -0.24;
      return [Math.cos(a) * 0.2 + long * 0.35, Math.sin(a) * 0.2 + long];
    }),
    [cx, cy, z + 0.006],
    1,
  );
  f.into(m, paint("#cf2a35", 0.3));
  close(m, () => {
    // The square code, in cells.
    const dots = new Faces();
    const [qx, qy, cell] = [x1 - 0.95, y0 + 0.25, 0.036];
    for (let i = 0; i < 17; i++)
      for (let j = 0; j < 17; j++) {
        const corner = (i < 6 || i > 10) && (j < 6 || (j > 10 && i < 6));
        const a = i > 10 ? i - 11 : i;
        const b = j > 10 ? j - 11 : j;
        const on = corner
          ? a === 0 ||
            a === 5 ||
            b === 0 ||
            b === 5 ||
            (a > 1 && a < 4 && b > 1 && b < 4)
          : (i * 7 + j * 13 + ((i * j) % 5)) % 3 === 0;
        if (!on) continue;
        const [u, v] = [qx + i * cell, qy + j * cell];
        dots.quad(
          [u, v, z + 0.008],
          [u + cell, v, z + 0.008],
          [u + cell, v + cell, z + 0.008],
          [u, v + cell, z + 0.008],
        );
      }
    dots.into(m, paint("#15161a", 0.1));
  });
}

/** The whole side; x runs to the southern corner at l. */
export function almayaSide(m: Street, l: number) {
  const at = (far: number) => l - far;
  const span = (a: number, b: number): Point => [at(b), at(a)];
  const [y0, y1] = [4.2, 6.2];
  const stone = hung("#cfc6b4", 1.3, 1.2, 0.5);
  field(m, span(0, 14.9), [y0, y1], 0, lamp(RED, 0.45), 0.22);
  for (const [a, b, kind] of [
    [0.8, 3.05, "always"],
    [12.5, 14.4, "open"],
  ] as const) {
    field(m, span(a, b), [y0, y1], 0.22, lamp(YELLOW, 0.45), 0.02);
    mark(m, [at((a + b) / 2), (y0 + y1) / 2, 0.245], 0.84, kind);
  }
  names(m, at(9.35), at(4.7), 5.35);
  // Piers of stone, the print between them.
  field(m, span(0, 1.25), [0, y0], 0, stone, 0.12);
  field(m, span(4.3, 5.05), [0, y0], 0, stone, 0.12);
  field(m, span(1.25, 4.3), [0, 0.95], 0, stone, 0.1);
  print(m, span(1.25, 4.3), [0.95, 4.1]);
  // Window of the supermarket: small marks on yellow, fruit below them.
  shopFront(m, [at(10), 0, 0], 0, 9.9, {
    trade: "supermarket",
    high: 4.1,
    bay: 1.65,
    doors: [5],
    open: [5],
    frame: "#8f9294",
    room: { bright: 1.3 },
  });
  field(m, span(5.1, 9.55), [2.75, 4], 0.1, lamp(YELLOW, 0.4), 0.05);
  (["house", "always", "home", "open"] as const).forEach((kind, i) => {
    mark(m, [at(5.66 + i * 1.11), 3.38, 0.156], 0.5, kind);
  });
  fruit(m, span(5.1, 9.55), [1.85, 2.72], 0.12);
  // Beyond the shop a white wall with fine grooves, a band of ornament near its top.
  const white = paint("#d9d6cd", 0.1);
  field(m, span(14.95, 27.4), [0, 5.45], 0, white, 0.14);
  const lines = new Faces();
  for (let y = 0.6; y < 5.3; y += 0.46) {
    if (y > 4 && y < 4.8) continue;
    lines.band(
      [
        [at(27.4), 0.143],
        [at(14.95), 0.143],
      ],
      y,
      y + 0.03,
    );
  }
  for (const far of [18.1, 21.2, 24.3])
    lines.band(
      [
        [at(far) - 0.015, 0.144],
        [at(far) + 0.015, 0.144],
      ],
      0,
      5.45,
    );
  lines.into(m, paint("#a6a299"));
  for (const far of [16.5, 19.6, 22.7, 25.8])
    ornament(m, [at(far), 4.42, 0.15], [2.6, 0.62], paint("#bcb8ad", 0.08));
  // Pergola of dark wood on the roof, a tree beside it.
  const wood = paint("#4a3a32", 0.04);
  for (let far = 17.4; far <= 27; far += 1.6)
    for (const z of [-0.5, -3])
      m.box([at(far), 5.4, z], [0.14, 1.35, 0.14], wood);
  for (const z of [-0.5, -3])
    m.box([at(22.2), 6.7, z], [10.6, 0.2, 0.12], wood);
  for (let far = 17; far <= 27.4; far += 0.55)
    m.box([at(far), 6.88, -1.75], [0.1, 0.16, 3.6], wood);
  tree(m, [at(16.2), 5.4, -2.2], "round", { high: 3.6, wide: 3.4 });
}
