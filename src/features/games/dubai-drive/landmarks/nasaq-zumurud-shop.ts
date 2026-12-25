// Ground floor of Zumurud Tower at Al Seba Street: the supermarket with its long
// white sign round the corner, blue prints on the windows, steel doors and the
// housing of the cooling. Read off a front laid flat, photographs from the street,
// December 2026: x from the corner at Nasaq Street, y from the pavement.
import { goods, lamp, louvres, metal, paint } from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  type Hole,
  lining,
  near,
  pierced,
  type Street,
} from "./nasaq-kit";
import { WIDE } from "./nasaq-zumurud";
import { board, letters, roundSign } from "./street-signs";

const TOP = 4.72;
const STONE = paint("#bfab90", 0.13);
const GROOVE = paint("#85765f");
const PALE = paint("#e4dac6", 0.14);
const DOOR = metal("#a8a294", 0.06);
const FINS = louvres("#a39d90", 0.9, 0.1);
const NAVY = "#1f2560";
const ROYAL = "#2547a8";
const WHITE = "#f4f4f0";
const RED = "#c9252b";
const GREEN = "#1d6b38";

/** Two steel leaves with fine slats, hinges and a dark handle plate. */
function steelDoor(m: Street, [a, b]: Point, high: number) {
  chest(m, [a, b], [0.04, high], [-0.16, -0.08], DOOR);
  const mid = (a + b) / 2;
  const f = new Faces();
  for (const [p, q] of [
    [a + 0.14, mid - 0.1],
    [mid + 0.1, b - 0.14],
  ])
    for (const [u, v] of [
      [0.25, high / 2 - 0.08],
      [high / 2 + 0.08, high - 0.2],
    ])
      f.quad([p, u, -0.068], [q, u, -0.068], [q, v, -0.068], [p, v, -0.068]);
  f.into(m, FINS);
  near(m, () => {
    m.box([mid, 0.04, -0.075], [0.03, high - 0.04, 0.02], paint("#5d594f"));
    m.box([mid + 0.1, high * 0.44, -0.06], [0.14, 0.3, 0.05], paint("#2b2c2d"));
  });
}

/** A tall can as printed on a window: its body, lid, band and name. */
function can(
  m: Street,
  [x, y]: Point,
  high: number,
  tone: string,
  ink = WHITE,
) {
  const w = high * 0.36;
  board(m, [x, y, 0.035], 0, {
    w,
    h: high,
    deep: 0.008,
    color: tone,
    rows: [{ words: "GORILLA", high: high * 0.1, font: "bold", color: ink }],
  });
  near(m, () => {
    for (const s of [-1, 1])
      m.box(
        [x, y + (s * high) / 2 - (s > 0 ? 0 : 0.05), 0.04],
        [w * 0.84, 0.05, 0.012],
        paint("#c9cdd0"),
      );
    m.box(
      [x, y + high * 0.16, 0.045],
      [w * 0.5, high * 0.2, 0.008],
      paint(ink),
    );
  });
}

export function supermarket(m: Street) {
  const f = new Faces();
  const doors: Hole[] = [
    [1, 2.7, 0, 2.76],
    [3.6, 6, 0, 2.8],
  ];
  const holes: Hole[] = [...doors, [3.4, 5.6, 3.24, 3.9], [10.6, 16, 0, 2.24]];
  pierced(f, [0, WIDE, -0.6, TOP], holes);
  for (const h of holes) lining(f, h, 0, h[1] > 10 ? -0.3 : -0.16);
  // Upper side of the wall, where the balconies over it lie further back.
  f.quad([0, TOP, 0], [WIDE, TOP, 0], [WIDE, TOP, -1.5], [0, TOP, -1.5]);
  f.into(m, STONE);
  for (const [a, b, , q] of doors) steelDoor(m, [a, b], q);
  const grille = new Faces();
  grille.quad(
    [3.4, 3.24, -0.1],
    [5.6, 3.24, -0.1],
    [5.6, 3.9, -0.1],
    [3.4, 3.9, -0.1],
  );
  grille.into(m, louvres("#8f897c", 2.4, 0.13, 0.3));
  near(m, () => {
    const g = new Faces();
    for (const [a, b, y] of [
      [0, 3.6, 3],
      [0, 5.6, 4.06],
      [8.7, 10.6, 2.9],
      [16, WIDE, 2.55],
      [16, WIDE, 1.7],
      [16, WIDE, 0.85],
    ])
      g.band(
        [
          [a, 0.007],
          [b, 0.007],
        ],
        y - 0.02,
        y + 0.02,
      );
    for (const x of [0.66, 17.1, 19.6])
      g.band(
        [
          [x - 0.013, 0.008],
          [x + 0.013, 0.008],
        ],
        0,
        4.1,
      );
    g.into(m, GROOVE);
    for (const x of [3.12, 9.58, 16.33])
      m.box([x, 2.7, 0.09], [0.16, 0.24, 0.17], paint("#d8d6cf", 0.7));
    m.box([1.65, 1.7, -0.07], [0.3, 0.42, 0.012], paint("#eceae4"));
    m.box([4.35, 2.15, -0.06], [0.42, 0.62, 0.012], paint("#f0eeea"));
    m.box([4.35, 2.4, -0.05], [0.42, 0.1, 0.012], paint(RED));
  });
  board(m, [2.5, 3.35, 0.02], 0, {
    w: 1.8,
    h: 0.96,
    deep: 0.05,
    color: "#efeeea",
    rows: [
      { words: "FOR RENT  للإيجار", high: 0.17, color: "#23262a" },
      { words: "FLATS", high: 0.22, font: "bold", color: RED },
    ],
  });

  // The sign: white, red along its upper edge, round the corner of the house.
  const face = lamp("#f3f2ec", 0.34);
  const rim = paint("#cf2f4c", 0.2);
  chest(m, [5.65, WIDE + 0.62], [3.3, 4.62], [0.02, 0.6], face);
  chest(m, [5.6, WIDE + 0.68], [4.62, 4.74], [0.02, 0.66], rim);
  chest(m, [WIDE + 0.02, WIDE + 0.62], [3.3, 4.62], [-3.4, 0.02], face);
  chest(m, [WIDE + 0.02, WIDE + 0.68], [4.62, 4.74], [-3.45, 0.02], rim);
  const sign = { deep: 0.07, light: "front", strong: 0.5 } as const;
  letters(m, "AL ZUMURUD", [10.15, 3.92, 0.6], 0, {
    ...sign,
    high: 0.8,
    wide: 6.9,
    font: "bold",
    color: RED,
  });
  letters(m, "supermarket", [16.6, 3.92, 0.6], 0, {
    ...sign,
    high: 0.62,
    wide: 5.4,
    font: "bold",
    color: GREEN,
  });
  letters(m, "LLC", [19.52, 3.68, 0.6], 0, { high: 0.1, color: "#4c4f50" });
  board(m, [20.2, 3.97, 0.6], 0, {
    w: 0.72,
    h: 1.02,
    deep: 0.04,
    color: "#1b1d1b",
    rows: [{ words: "Z", high: 0.62, font: "bold", color: "#5fbf3a" }],
  });
  m.at(WIDE + 0.62, 0, 0, Math.PI / 2, () => {
    letters(m, "AL ZUMURUD", [1.2, 4.1, 0], 0, {
      ...sign,
      high: 0.42,
      wide: 2.7,
      font: "bold",
      color: RED,
    });
    letters(m, "supermarket", [1.2, 3.62, 0], 0, {
      ...sign,
      high: 0.32,
      wide: 2.3,
      font: "bold",
      color: GREEN,
    });
  });

  // Blue prints: two boards left of the pier, one round it, bands over the windows.
  const sheet = (span: Point, y: Point, tone: string) =>
    chest(m, span, y, [0.004, 0.03], paint(tone, 0.16));
  sheet([6.02, 8.66], [2.26, 3.28], NAVY);
  sheet([6.02, 8.66], [0.04, 2.24], ROYAL);
  sheet([8.68, 10.55], [0.02, 2.2], NAVY);
  sheet([10.6, 16], [2.26, 3.29], NAVY);
  letters(m, "GORILLA", [7.35, 2.82, 0.031], 0, {
    high: 0.26,
    font: "bold",
    color: WHITE,
  });
  letters(m, "ULTIMATE", [7.35, 2.54, 0.031], 0, {
    high: 0.15,
    font: "bold",
    color: WHITE,
  });
  letters(m, "POWER YOUR INSTINCT", [13.3, 2.78, 0.031], 0, {
    high: 0.42,
    wide: 4.6,
    font: "bold",
    color: WHITE,
  });
  can(m, [6.95, 1.18], 1.75, "#3a3f49");
  can(m, [7.85, 1.02], 1.3, "#4a5568");
  board(m, [8.4, 2.02, 0.032], 0, {
    w: 0.32,
    h: 0.34,
    deep: 0.006,
    color: "#e9e6e2",
    rows: [{ rule: true, high: 0.1, color: RED }],
  });
  roundSign(m, [9.56, 1.7, 0.034], 0, {
    r: 0.5,
    deep: 0.03,
    color: WHITE,
    rim: RED,
    rows: [{ words: "24", high: 0.34, font: "bold", color: "#1d1f22" }],
  });
  // Windows with posters, the open door between them with its shelves.
  chest(m, [10.6, 13.5], [0.02, 2.24], [-0.12, -0.04], paint(ROYAL, 0.18));
  chest(m, [14.5, 16], [0.02, 2.24], [-0.12, -0.04], paint(ROYAL, 0.18));
  for (const [x, tone, body] of [
    [11.15, "#58b7c9", "#dfe9ea"],
    [12, "#9ccc35", "#23262a"],
    [14.9, "#2c7fc4", "#c7a63d"],
    [15.65, "#7d1f33", "#d9b13e"],
  ] as [number, string, string][]) {
    chest(
      m,
      [x - 0.36, x + 0.36],
      [0.3, 2.05],
      [-0.04, -0.02],
      paint(tone, 0.24),
    );
    m.at(0, 0, -0.056, 0, () => can(m, [x, 1.2], 1.2, body, "#f2f2ee"));
  }
  m.box(
    [14, 0, -1.3],
    [1.3, 2.3, 0.05],
    goods("#26292c", "#c9913f", 0.3, 0.32, 1, 0.9),
  );
  for (const x of [13.5, 14.5])
    m.box([x, 0, -0.7], [0.06, 2.24, 1.2], paint("#7f8488", 0.3));
  m.box([14, 0.01, -0.7], [1, 0.02, 1.2], paint("#8b8a86", 0.3));

  // Housing of the cooling: beige frame with louvres to two sides.
  chest(m, [16.1, 19], [-0.1, 1.86], [0.02, 1.35], PALE);
  const fins = new Faces();
  fins.quad(
    [16.35, 0.2, 1.362],
    [18.75, 0.2, 1.362],
    [18.75, 1.6, 1.362],
    [16.35, 1.6, 1.362],
  );
  fins.quad(
    [19.012, 0.2, 1.15],
    [19.012, 0.2, 0.25],
    [19.012, 1.6, 0.25],
    [19.012, 1.6, 1.15],
  );
  fins.into(m, louvres("#8e8d88", 1.2, 0.1));
  near(m, () => {
    m.box([17.55, 0.2, 1.36], [0.05, 1.4, 0.03], PALE);
    for (const k of count(0, 3))
      m.box([16.6 + k * 0.62, 1.86, 0.7], [0.03, 0.02, 1.1], paint("#cfc4ae"));
  });
}
