// The foot of Dream Tower at Al Marsa Street: a supermarket, a pharmacy and a
// wine shop on three sides of the block, garden walls of pale concrete with
// scrolls cast into them, date palms behind. Words, colours and sizes after
// photographs from the street, December 2026.
import { lamp, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { almayaSide, mark } from "./marsa-almaya";
import { before, hung } from "./marsa-kit";
import { shopFront } from "./shop-front";
import { climber } from "./street-green";
import type { Street } from "./street-kit";
import { letters, picture, roundSign, rows, shape } from "./street-signs";

/** West, south, east and north corner of the block with the shops. */
export const BLOCK: Point[] = [
  [-418.1, 830.9],
  [-371.6, 871],
  [-336.2, 830.3],
  [-382.8, 790.3],
];
const RED = "#c8202f";
const YELLOW = "#f2b518";
const WINE = "#5a1526";
const NAVY = "#1d2a63";
const PALE = "#f5f3ee";

const field = (
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  look: ReturnType<typeof paint>,
  deep = 0.08,
) => m.box([(x0 + x1) / 2, y0, z + deep / 2], [x1 - x0, y1 - y0, deep], look);

/** Round mark: open day and night, in English or Arabic. */
function always(
  m: Street,
  x: number,
  y: number,
  z: number,
  r: number,
  arabic: boolean,
) {
  roundSign(m, [x, y, z], 0, {
    r,
    deep: 0.03,
    color: WINE,
    rim: YELLOW,
    lit: true,
  });
  const lines = arabic ? ["مفتوح", "24", "ساعة"] : ["open", "24", "hours"];
  lines.forEach((words, i) => {
    letters(m, words, [x, y + [0.52, 0, -0.56][i] * r, z + 0.035], 0, {
      high: r * [0.26, 0.62, 0.22][i],
      font: i === 1 ? "heavy" : "round",
      weight: 700,
      color: PALE,
      layer: 2,
    });
  });
}

/** Board of the supermarket along x0 to x1, a yellow field at one end or both. */
function almaya(
  m: Street,
  [x0, x1]: Point,
  z: number,
  ends: ("left" | "right")[],
) {
  const [y0, y1] = [4.35, 5.75];
  field(m, [x0, x1], [y0, y1], z, lamp(RED, 0.45), 0.22);
  const w = 1.75;
  for (const e of ends) {
    const a = e === "left" ? x0 + 0.75 : x1 - 0.75 - w;
    field(m, [a, a + w], [y0, y1], z + 0.22, lamp(YELLOW, 0.45), 0.02);
    always(m, a + w / 2, (y0 + y1) / 2, z + 0.24, 0.62, e === "right");
  }
  const from = ends.includes("left") ? x0 + 3 : x0 + 0.8;
  const to = ends.includes("right") ? x1 - 3 : x1 - 0.8;
  const look = {
    color: PALE,
    light: "front",
    deep: 0.05,
    font: "round",
    weight: 700,
  } as const;
  const mid = (from + to) / 2;
  const wide = Math.min(3.7, (to - from) * 0.44);
  letters(m, "almaya", [mid - (to - from) * 0.24, 5.16, z + 0.22], 0, {
    ...look,
    high: 0.62,
    wide,
  });
  letters(m, "supermarket", [mid - (to - from) * 0.24, 4.64, z + 0.22], 0, {
    ...look,
    deep: 0.03,
    high: 0.2,
    wide: wide * 0.75,
  });
  letters(m, "المايا", [mid + (to - from) * 0.26, 5.16, z + 0.22], 0, {
    ...look,
    high: 0.58,
    wide: wide * 0.72,
  });
  letters(m, "سوبرماركت", [mid + (to - from) * 0.26, 4.64, z + 0.22], 0, {
    ...look,
    deep: 0.03,
    high: 0.2,
    wide: wide * 0.6,
  });
  for (const s of [-1, 1])
    shape(
      m,
      "leaf",
      [mid - (to - from) * 0.24 + wide * 0.5 + s * 0.02, 5.6, z + 0.25],
      s * 0.7,
      { size: 0.2, color: "#6fbe44" },
    );
}

/** Round sign of the wine shop on an arm, and its posters below the board. */
function wine(m: Street, l: number, side: "south" | "west") {
  const z = 0.02;
  const print = ([a, b]: Point, seed: number) => {
    field(m, [a, b], [0.75, 4.05], z, paint("#e9eef0", 0.2), 0.03);
    m.at(0, 0, z + 0.032, 0, () => {
      picture(m, [(a + b) / 2, 1.5, 0], 0, {
        w: b - a,
        h: 1.5,
        seed,
        colors: ["#d8383d", "#eef1f1"],
      });
      letters(m, "mmi", [a + (b - a) * 0.2, 3.4, 0.004], 0, {
        high: 0.42,
        font: "round",
        weight: 700,
        italic: true,
        color: "#d02a33",
        layer: 2,
      });
      letters(
        m,
        "Bringing more to life",
        [a + (b - a) * 0.22, 3.05, 0.004],
        0,
        { high: 0.09, wide: (b - a) * 0.34, color: "#d02a33", layer: 2 },
      );
      rows(
        m,
        [a + (b - a) * 0.68, 2.2, 0.004],
        0,
        [(b - a) * 0.3, 0.9],
        [
          {
            words: "HEY!",
            high: 0.16,
            font: "heavy",
            color: "#f5f3ee",
            ground: "#d02a33",
            field: 0.1,
          },
          { words: "25 CORKS", high: 0.1, font: "bold", color: "#26272a" },
          { words: "WOO-HOO!", high: 0.1, font: "bold", color: "#26272a" },
        ],
      );
    });
  };
  if (side === "west") print([l - 5.6, l - 0.9], 7);
  else {
    print([0.6, 4.6], 13);
    print([5.2, 9.2], 1);
    shopFront(m, [12, 0, 0], 0, 4.4, {
      trade: "supermarket",
      high: 3.3,
      bay: 1.46,
      doors: [1],
      frame: "#c0262f",
      room: { tone: 0.3 },
      board: {
        high: 0.75,
        color: "#cf2a33",
        lit: true,
        rows: [
          {
            words: "mmi",
            high: 0.4,
            font: "round",
            weight: 700,
            italic: true,
            color: PALE,
          },
        ],
      },
    });
    // Disc with the name that stands out from the corner.
    m.at(0.1, 3.85, 0, 0, () => {
      m.box([0, 0, 0.3], [0.05, 0.05, 0.6], metal("#8f9294"));
      for (const e of [-1, 1])
        m.at(e * 0.05, 0, 0.78, (e * Math.PI) / 2, () => {
          roundSign(m, [0, 0, 0], 0, {
            r: 0.48,
            deep: 0.05,
            color: "#cf2a33",
            rim: PALE,
            lit: true,
          });
          letters(m, "mmi", [0, 0, 0.055], 0, {
            high: 0.26,
            font: "round",
            weight: 700,
            italic: true,
            color: PALE,
            layer: 2,
          });
        });
    });
  }
}

/** Side towards the side road: supermarket above, pharmacy with a print below. */
function northEast(m: Street) {
  almaya(m, [0.35, 13.6], 0, ["left"]);
  // LIFE: letters with a house in the F, a violet strip below.
  const [a, b] = [0.55, 9.9];
  field(m, [a, b], [3.05, 4.3], 0, lamp(NAVY, 0.4), 0.2);
  field(m, [a, b], [2.95, 3.25], 0.2, lamp("#8d1f62", 0.4), 0.02);
  const white = { color: PALE, light: "front" } as const;
  letters(m, "LIFE", [a + 1.72, 3.78, 0.21], 0, {
    ...white,
    high: 0.62,
    wide: 2.5,
    font: "serif",
    weight: 700,
    deep: 0.04,
  });
  // A little house with a pointed roof and somebody with raised arms in it.
  m.at(a + 3.6, 3.44, 0.21, 0, () => {
    m.sheet(
      4,
      1,
      (u, v): Vec => {
        const x = (u - 0.5) * 0.72;
        return [x, v * (0.42 + (0.36 - Math.abs(x)) * 0.8), 0.004];
      },
      lamp(PALE, 0.6),
    );
    shape(m, "person", [0, 0.28, 0.01], 0, {
      size: 0.42,
      color: NAVY,
      layer: 2,
    });
  });
  letters(m, "صيدلية لايف", [a + 6.6, 3.78, 0.21], 0, {
    ...white,
    high: 0.46,
    wide: 3.7,
    deep: 0.04,
  });
  letters(m, "Dream Pharmacy L.L.C", [a + 1.75, 3.1, 0.225], 0, {
    ...white,
    high: 0.13,
    wide: 2.3,
  });
  letters(m, "صيدلية دريم (ذ.م.م)", [b - 1.5, 3.1, 0.225], 0, {
    ...white,
    high: 0.13,
    wide: 2,
  });
  // Window with a print of leaves and fruit, bougainvillea before it.
  field(m, [a + 1.8, b], [0.9, 2.9], 0, paint("#55631f", 0.15), 0.06);
  picture(m, [(a + 1.8 + b) / 2, 1.9, 0.065], 0, {
    w: b - a - 1.8,
    h: 2,
    seed: 7,
    colors: ["#55631f", "#9c6a2a"],
  });
  for (const x of [2.6, 6.2, 9])
    climber(m, [x, 0, 0.3], 0, {
      wide: 2.4,
      high: 4.1,
      full: 0.35,
      petals: ["magenta"],
    });
  shopFront(m, [18, 0, 0], 0, 8, {
    trade: "supermarket",
    high: 3.3,
    bay: 1.6,
    doors: [2],
    frame: "#8f9294",
    room: { bright: 1.2 },
  });
  shopFront(m, [28, 0, 0], 0, 8, {
    trade: "pharmacy",
    high: 3.3,
    bay: 1.6,
    doors: [2],
    frame: "#8f9294",
  });
}

function southEast(m: Street, l: number) {
  field(m, [0, 6.4], [4.35, 5.75], 0, lamp(RED, 0.45), 0.22);
  field(m, [3.4, 5.3], [4.35, 5.75], 0.22, lamp(YELLOW, 0.45), 0.02);
  mark(m, [4.35, 5.05, 0.245], 0.62, "home");
  almaya(m, [6.4, 22], 0, ["left"]);
  wine(m, l, "south");
  field(m, [14.4, l], [4.35, 5.4], 0, hung("#b9ae9b", 1.3, 9, 0.9), 0.1);
  for (const [x, w, trade, name] of [
    [18.6, 7.2, "lobby", ""],
    [27.5, 8.4, "cafe", ""],
    [37.5, 9.6, "salon", ""],
    [48, 8.8, "clothes", ""],
  ] as const)
    shopFront(m, [x, 0, 0], 0, w, {
      trade,
      high: 3.4,
      bay: 1.5,
      frame: "#6f7274",
      name: name ? { words: name } : undefined,
    });
}

/** The shops on three sides. */
export function dreamShops(m: Street, near: (p: Point) => Point) {
  const [w, s, e, n] = BLOCK.map(near);
  before(m, w, s, (l) => almayaSide(m, l));
  before(m, s, e, (l) => southEast(m, l));
  before(m, e, n, () => northEast(m));
}
