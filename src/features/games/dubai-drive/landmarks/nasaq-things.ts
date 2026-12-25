// What stands on the pavements of Nasaq Street and Al Seba Street: lamps, plates,
// boxes for things to recycle, light boxes, bins, straw parasols. Shapes and
// words after photographs from the street, December 2026.
import {
  type Finish,
  lamp,
  louvres,
  metal,
  paint,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { count } from "./nasaq-kit";
import { block, near, pool, post, rod, type Street, shade } from "./street-kit";
import { dice, faces, frontOf, lathe } from "./street-shapes";
import { board, letters, picture, type Row, rows, shape } from "./street-signs";

const GREY = metal("#a3a7a8", 0.05);
const DARK = paint("#2c2e30", 0.02);
const WHITE = "#f3f2ed";
const INK = "#1b1c1e";

/** Slim post with a glass cone that opens upwards under a flat metal lid. */
export function coneLamp(m: Street, at: Vec, high = 5.9) {
  const [x, y, z] = at;
  lathe(
    m,
    [x, y, z],
    [0.17, 0, 0.17, 0.03, 0.095, 0.05, 0.075, high - 0.42, 0.05, high - 0.36],
    GREY,
    10,
  );
  lathe(
    m,
    [x, y, z],
    [0.05, high - 0.36, 0.31, high - 0.04],
    lamp("#fff0d4", 0.9),
    14,
  );
  lathe(
    m,
    [x, y, z],
    [0.31, high - 0.04, 0.35, high - 0.03, 0.34, high, 0, high + 0.05],
    metal("#d3d5d3", 0.1),
    14,
  );
  shade(m, at, 0.3, 0.3, 0, { round: true });
  pool(m, at, 14, "#ffe7c0", 0.75);
}

/** Eight-sided grey post, black at its foot, with one angular flat head to +z. */
export function armLamp(m: Street, at: Vec, turn: number, high = 7.2) {
  m.at(...at, turn, () => {
    lathe(
      m,
      [0, 0, 0],
      [0.33, 0, 0.33, 0.05, 0.24, 0.07],
      paint("#6b6d6c"),
      12,
    );
    near(m, () => {
      for (const k of count(0, 3)) {
        const a = Math.PI / 4 + (k * Math.PI) / 2;
        block(
          m,
          [Math.cos(a) * 0.23, 0.05, Math.sin(a) * 0.23],
          [0.06, 0.09, 0.06],
          DARK,
        );
      }
    });
    lathe(m, [0, 0, 0], [0.125, 0.05, 0.12, 0.85], DARK, 8);
    lathe(
      m,
      [0, 0, 0],
      [0.12, 0.85, 0.075, high, 0, high],
      paint("#8b8d8b", 0.02),
      8,
    );
    // The head: a wedge that is flat below.
    const [a, b] = [0.13, 0.19];
    faces(
      m,
      [
        [-a, high - 0.02, 0.05],
        [a, high - 0.02, 0.05],
        [b, high + 0.1, 0.95],
        [-b, high + 0.1, 0.95],
      ].reverse() as Vec[],
      lamp("#ffe9c2", 0.8),
    );
    faces(
      m,
      [
        [-a, high + 0.12, 0],
        [a, high + 0.12, 0],
        [b, high + 0.22, 0.95],
        [-b, high + 0.22, 0.95],
      ].flatMap((_, i, all) =>
        i ? [] : [all[3], all[2], all[1], all[0]],
      ) as Vec[],
      GREY,
    );
    for (const s of [-1, 1])
      faces(
        m,
        (s < 0
          ? [
              [-a, high - 0.02, 0],
              [-b, high + 0.1, 0.95],
              [-b, high + 0.22, 0.95],
              [-a, high + 0.12, 0],
            ]
          : [
              [b, high + 0.1, 0.95],
              [a, high - 0.02, 0],
              [a, high + 0.12, 0],
              [b, high + 0.22, 0.95],
            ]) as Vec[],
        GREY,
      );
    faces(m, frontOf(b * 2, high + 0.1, 0.12, 0.95), GREY);
    shade(m, [0, 0, 0], 0.6, 0.6, 0, { round: true });
    pool(m, [0, 0, 1.4], 22, "#ffdcae", 0.7);
  });
}

/** Box for bottles and cans, 2.4 m high: an opening in front, a lit map beside. */
export function bringBox(
  m: Street,
  at: Vec,
  turn: number,
  hex = "#b9ad8d",
  side: 1 | -1 = 1,
) {
  const [w, h, d] = [1.45, 2.4, 1.15];
  const skin = paint(hex, 0.06);
  m.at(...at, turn, () => {
    block(
      m,
      [0, 0, 0],
      [w + 0.08, 0.62, d + 0.08],
      louvres("#5b5850", 2.4, 0.12),
    );
    block(m, [0, 0.62, 0], [w, h - 0.62, d], skin, { r: 0.16 });
    // The opening and the instructions below it.
    faces(m, frontOf(0.86, 1.42, 0.62, d / 2 + 0.013), paint("#2a2b2a"));
    faces(m, frontOf(0.62, 1.47, 0.34, d / 2 + 0.027), paint("#15161a"));
    faces(m, frontOf(0.8, 0.86, 0.44, d / 2 + 0.013), paint("#a3a55f", 0.1));
    near(m, () => {
      rows(
        m,
        [0, 1.08, d / 2 + 0.014],
        0,
        [0.76, 0.42],
        [
          { words: "يرجى إعادة التدوير", high: 0.05, color: INK },
          {
            shapes: ["bottle", "cup", "recycle"],
            high: 0.14,
            color: "#3c5a2c",
          },
          { words: "Please recycle", high: 0.045, color: INK },
        ],
      );
    });
    m.at((side * w) / 2, 0, 0, (side * Math.PI) / 2, () => {
      block(m, [0, 0.78, 0.02], [0.86, 1.42, 0.05], metal("#8f9290", 0.05));
      picture(m, [0, 1.49, 0.047], 0, {
        w: 0.78,
        h: 1.3,
        seed: 12.4,
        colors: ["#d7e3dc", "#5a9a83"],
        glow: 0.35,
      });
    });
    shade(m, [0, 0, 0], w, d, 0, { dark: 0.55 });
  });
}

/** Light box on a concrete foot; reads from both sides. */
export function lightBox(
  m: Street,
  at: Vec,
  turn: number,
  {
    w = 1.28,
    h = 1.85,
    seed = 3,
    colors = ["#7a3f98", "#f0a7c4"] as [string, string],
    words = [] as Row[],
  } = {},
) {
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [0.62, 0.68, 0.42], stone("#b9b3a6", 0.05), {
      r: 0.02,
    });
    block(m, [0, 0.68, 0], [w + 0.12, h + 0.12, 0.2], metal("#c4c7c8", 0.12), {
      r: 0.02,
    });
    for (const [z, a] of [
      [0.1, 0],
      [-0.1, Math.PI],
    ] as Point[]) {
      picture(m, [0, 0.74 + h / 2, z * 1.02], a, {
        w,
        h,
        seed,
        colors,
        glow: 0.55,
      });
      if (words.length)
        rows(
          m,
          [0, 0.74 + h * 0.3, z * 1.05],
          a,
          [w * 0.9, h * 0.5],
          words.map((r) => ({ light: "front", ...r })),
        );
    }
    shade(m, [0, 0, 0], 0.62, 0.42);
    pool(m, [0, 0, 1.2], 5, "#e8d6ff", 0.25);
  });
}

/** Plate of the paid parking zones: blue P, the words, the number of the zone. */
export function parkPlate(
  m: Street,
  at: Vec,
  turn: number,
  code: string,
  high = 3,
) {
  m.at(...at, turn, () => {
    rod(m, [0, 0, 0, 0, high, 0], 0.032, GREY, 8);
    m.box([0, high - 0.98, 0.045], [0.58, 0.95, 0.012], paint(WHITE, 0.22));
    m.box([0, high - 1.2, 0.045], [0.56, 0.19, 0.012], paint(WHITE, 0.22));
    near(m, () => {
      for (const [y, h] of [
        [high - 0.98, 0.95],
        [high - 1.2, 0.19],
      ])
        for (const e of [0, 1])
          m.box(
            [0, y + e * (h - 0.012), 0.047],
            [0.56, 0.012, 0.012],
            paint("#4b4d50"),
          );
      m.box(
        [0, high - 0.42, 0.052],
        [0.34, 0.34, 0.006],
        paint("#1a4f9e", 0.25),
      );
      letters(m, "P", [0, high - 0.25, 0.056], 0, {
        high: 0.24,
        font: "bold",
        color: WHITE,
      });
      rows(
        m,
        [0, high - 0.71, 0.052],
        0,
        [0.54, 0.48],
        [
          { words: "مواقف", high: 0.075, color: INK, font: "bold" },
          { words: "خاضعة للرسوم", high: 0.06, color: INK, font: "bold" },
          { words: "Paid Parking", high: 0.05, color: INK },
          { words: "Zone", high: 0.05, color: INK },
        ],
      );
      letters(m, code, [0, high - 1.105, 0.052], 0, {
        high: 0.09,
        font: "bold",
        color: INK,
      });
    });
    shade(m, [0, 0, 0], 0.1, 0.1, 0, { round: true });
  });
}

/** Post with the names of two streets on white plates at right angles. */
export function cornerPlates(
  m: Street,
  at: Vec,
  turn: number,
  list: [arabic: string, english: string][],
  high = 3.1,
) {
  m.at(...at, turn, () => {
    lathe(
      m,
      [0, 0, 0],
      [0.06, 0, 0.05, high, 0, high + 0.02],
      paint("#4b4f51"),
      9,
    );
    list.forEach(([arabic, english], i) => {
      const y = high - 0.2 - i * 0.36;
      m.at(0, 0, 0, i ? Math.PI / 2 : 0, () => {
        for (const a of [0, Math.PI])
          m.at(0, 0, 0, a, () => {
            const s = a ? -1 : 1;
            board(m, [s * 0.48, y, 0.004], 0, {
              w: 0.82,
              h: 0.3,
              deep: 0.012,
              color: "#eceae4",
              rim: "#3b3d40",
            });
            rows(
              m,
              [s * 0.48, y, 0.018],
              0,
              [0.78, 0.28],
              [
                { words: arabic, high: 0.085, color: INK, font: "bold" },
                { words: english, high: 0.075, color: INK },
              ],
            );
          });
      });
    });
    shade(m, [0, 0, 0], 0.12, 0.12, 0, { round: true });
  });
}

/** Green plate to the motorway: an arrow ahead and the blue shield E 11. */
export function wayToMotorway(m: Street, at: Vec, turn: number, high = 3.1) {
  m.at(...at, turn, () => {
    rod(m, [0, 0, 0, 0, high, 0], 0.035, GREY, 8);
    m.box([0, high - 0.68, 0.045], [1.26, 0.68, 0.016], paint(WHITE, 0.25));
    m.box([0, high - 0.65, 0.058], [1.2, 0.62, 0.008], paint("#0f6b45", 0.25));
    shape(m, "arrow", [-0.3, high - 0.34, 0.068], 0, {
      size: 0.42,
      color: WHITE,
    });
    shape(m, "tile", [0.29, high - 0.34, 0.068], 0, {
      size: 0.52,
      tall: 0.52,
      color: WHITE,
    });
    shape(m, "tile", [0.29, high - 0.35, 0.071], 0, {
      size: 0.42,
      tall: 0.44,
      color: "#1d4fa8",
      layer: 1,
    });
    letters(m, "E", [0.29, high - 0.24, 0.074], 0, {
      high: 0.12,
      color: "#f5c21d",
      font: "bold",
      layer: 2,
    });
    letters(m, "11", [0.29, high - 0.43, 0.074], 0, {
      high: 0.16,
      color: "#f5c21d",
      font: "bold",
      layer: 2,
    });
    shade(m, [0, 0, 0], 0.12, 0.12, 0, { round: true });
  });
}

/** Round bin of upright slats round a dark drum. */
export function slatBin(m: Street, at: Vec, hex = "#b9bcbb") {
  const f = metal(hex, 0.06);
  const [x, y, z] = at;
  lathe(m, at, [0.23, 0.05, 0.23, 0.9], paint("#3a3c3d"), 12);
  for (const h of [0.02, 0.92])
    lathe(m, at, [0.27, h, 0.32, h, 0.32, h + 0.06, 0.24, h + 0.07], f, 14);
  near(m, () => {
    for (const k of count(0, 19)) {
      const a = (k / 20) * Math.PI * 2;
      m.box(
        [x + Math.cos(a) * 0.3, y + 0.06, z + Math.sin(a) * 0.3],
        [0.055, 0.87, 0.012],
        f,
        Math.PI / 2 - a,
      );
    }
  });
  shade(m, at, 0.62, 0.62, 0, { round: true });
}

/** Yellow triangle of works, a black man with a shovel in it. */
export function worksSign(m: Street, at: Vec, turn: number, high: number) {
  m.at(...at, turn, () => {
    shape(m, "triangle", [0, high, 0.12], 0, { size: 0.95, color: "#c8301f" });
    shape(m, "triangle", [0, high - 0.04, 0.123], 0, {
      size: 0.7,
      color: "#f2b81c",
      layer: 1,
    });
    shape(m, "person", [0, high - 0.08, 0.126], 0, {
      size: 0.34,
      color: INK,
      layer: 2,
    });
  });
}

/** White and red plate that keeps people out of a site. */
export function noEntry(m: Street, at: Vec, turn: number) {
  m.at(...at, turn, () => {
    rod(m, [0, 0, 0, 0, 1.95, 0], 0.028, GREY, 6);
    m.box([0, 1.5, 0.04], [0.62, 0.5, 0.01], paint(WHITE, 0.15));
    m.box([0, 1.5, 0.047], [0.6, 0.26, 0.008], paint("#c4221c", 0.15));
    shape(m, "walker", [0, 1.88, 0.05], 0, { size: 0.17, color: INK });
    shape(m, "ban", [0, 1.88, 0.052], 0, {
      size: 0.22,
      color: "#c4221c",
      layer: 1,
    });
    rows(
      m,
      [0, 1.63, 0.053],
      0,
      [0.58, 0.24],
      [
        { words: "NO", high: 0.045, color: WHITE, font: "bold" },
        { words: "UNAUTHORISED", high: 0.045, color: WHITE, font: "bold" },
        { words: "ENTRY", high: 0.045, color: WHITE, font: "bold" },
      ],
    );
    shade(m, [0, 0, 0], 0.1, 0.1, 0, { round: true });
  });
}

/** Slim mast with a black box and a tilted solar panel on top. */
export function sunMast(m: Street, at: Vec, turn: number, high = 4.9) {
  m.at(...at, turn, () => {
    rod(m, [0, 0, 0, 0, high, 0], 0.05, GREY, 8, 0.045);
    block(m, [0, high - 0.75, 0.1], [0.34, 0.5, 0.2], DARK, { r: 0.02 });
    faces(
      m,
      [
        [-0.4, high + 0.02, 0.25],
        [0.4, high + 0.02, 0.25],
        [0.4, high + 0.3, -0.3],
        [-0.4, high + 0.3, -0.3],
      ],
      metal("#1a2438"),
    );
    shade(m, [0, 0, 0], 0.16, 0.16, 0, { round: true });
  });
}

/** Post that bends when one drives over it, red with two white rings. */
export function flexPost(m: Street, [x, y, z]: Vec, hex = "#cf3a2a") {
  const f = paint(hex, 0.12);
  lathe(
    m,
    [x, y, z],
    [0.13, 0, 0.12, 0.05, 0.04, 0.06, 0.04, 0.78, 0, 0.8],
    f,
    8,
  );
  near(m, () => {
    for (const h of [0.42, 0.6])
      lathe(
        m,
        [x, y, z],
        [0.043, h, 0.043, h + 0.08],
        paint("#efece6", 0.2),
        8,
      );
  });
}

/** Parasol of dry palm leaves with a second little roof on top. */
export function strawParasol(
  m: Street,
  at: Vec,
  seed: number,
  r = 1.42,
  high = 2.62,
) {
  const straw = paint("#b08a55", 0.05);
  const deep = paint("#7f6038", 0.02);
  const [x, y, z] = at;
  rod(m, [x, y, z, x, y + high, z], 0.026, paint("#8a6a43"), 7);
  lathe(m, at, [0.24, 0, 0.24, 0.07, 0.05, 0.09], paint("#5d5750"), 10);
  const roof = (r1: number, y0: number, r0: number, y1: number, look: Finish) =>
    lathe(m, at, [r1, y0, r0, y1], look, 14);
  roof(r, high - 0.42, 0.34, high - 0.05, straw);
  roof(r - 0.05, high - 0.47, 0.1, high - 0.12, deep);
  roof(0.42, high - 0.08, 0.05, high + 0.12, straw);
  // A fringe of loose blades hangs from both edges.
  near(m, () => {
    const list: Vec[] = [];
    const n = 74;
    for (const k of count(0, n - 1)) {
      const a = (k / n) * Math.PI * 2;
      const b = ((k + 0.86) / n) * Math.PI * 2;
      const drop = 0.2 + 0.13 * dice(seed, k);
      const w = r + 0.03 * dice(seed, k + 90);
      const p = (t: number, q: number, h: number): Vec => [
        x + Math.cos(t) * q,
        y + h,
        z + Math.sin(t) * q,
      ];
      list.push(
        p(b, w + 0.02, high - 0.42 - drop),
        p(a, w + 0.02, high - 0.42 - drop * 0.8),
        p(a, w, high - 0.4),
        p(b, w, high - 0.4),
      );
      if (k % 3) continue;
      list.push(
        p(b, 0.46, high - 0.2),
        p(a, 0.46, high - 0.17),
        p(a, 0.41, high - 0.07),
        p(b, 0.41, high - 0.07),
      );
    }
    faces(m, list, straw);
  });
  shade(m, at, r * 1.7, r * 1.7, 0, { round: true, dark: 0.42, rim: 0.5 });
}

/** Pole of a flag, white, with a golden knob. */
export function flagPole(m: Street, [x, y, z]: Vec, high = 8.2) {
  lathe(
    m,
    [x, y, z],
    [0.1, 0, 0.09, 0.4, 0.045, high],
    paint("#e9e8e3", 0.08),
    9,
  );
  lathe(
    m,
    [x, y, z],
    [0, high - 0.02, 0.06, high + 0.05, 0, high + 0.12],
    metal("#c9a552", 0.1),
    8,
  );
  shade(m, [x, y, z], 0.24, 0.24, 0, { round: true });
}

export { post };
