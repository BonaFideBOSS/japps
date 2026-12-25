// The foot of Dream Tower at Al Marsa Street: a supermarket, a pharmacy and a
// wine shop on three sides of the block, garden walls of pale concrete with
// scrolls cast into them, date palms behind. Words, colours and sizes after
// photographs from the street, December 2026.
import { lamp, metal, paint, turned, type Vec } from "./coat";
import type { Point } from "./kit";
import { before, hung } from "./marsa-kit";
import { shopFront } from "./shop-front";
import { climber, palm } from "./street-green";
import { near as close, curve, pool, rod, type Street } from "./street-kit";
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

/** Side towards Al Raiha Street: the long board over the terrace. */
function southWest(m: Street, l: number) {
  almaya(m, [l - 19, l - 0.35], 0, ["left", "right"]);
  shopFront(m, [l - 12.2, 0, 0], 0, 11.2, {
    trade: "supermarket",
    high: 3.3,
    bay: 1.6,
    doors: [3],
    open: [3],
    frame: "#8f9294",
    room: { bright: 1.3 },
  });
  // Small round marks in a row on yellow below the board.
  field(m, [l - 17.6, l - 6.8], [3.4, 4.2], 0.13, lamp(YELLOW, 0.4), 0.06);
  for (let i = 0; i < 6; i++) {
    const x = l - 16.7 + i * 1.8;
    if (i % 2) {
      roundSign(m, [x, 3.8, 0.19], 0, {
        r: 0.35,
        deep: 0.03,
        color: WINE,
        lit: true,
      });
      shape(m, "bag", [x, 3.86, 0.224], 0, {
        size: 0.32,
        color: PALE,
        layer: 2,
      });
      letters(
        m,
        i % 4 === 1 ? "delivery" : "توصيل مجاني",
        [x, 3.62, 0.224],
        0,
        { high: 0.07, color: PALE, layer: 2 },
      );
    } else always(m, x, 3.8, 0.19, 0.35, i === 2);
  }
  wine(m, l, "west");
}

function southEast(m: Street, l: number) {
  field(m, [0, 6.4], [4.35, 5.75], 0, lamp("#e39ab8", 0.3), 0.22);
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

/** Strokes of one half of a scroll panel in metres from its middle. */
const SCROLL: Point[][] = [
  // The heart that both halves form, the leaf in it, the curls at its sides.
  [
    [0, -0.36],
    [0.3, -0.42],
    [0.56, -0.26],
    [0.62, 0],
    [0.54, 0.25],
    [0.3, 0.38],
    [0.08, 0.24],
    [0.05, 0],
  ],
  [
    [0.05, 0],
    [0.16, -0.16],
    [0.3, -0.12],
    [0.31, 0.03],
    [0.2, 0.08],
    [0.17, -0.01],
  ],
  [
    [0.52, 0.27],
    [0.72, 0.16],
    [0.88, 0.24],
    [0.94, 0.36],
    [0.85, 0.42],
    [0.79, 0.34],
  ],
  [
    [0.52, -0.29],
    [0.72, -0.18],
    [0.88, -0.26],
    [0.94, -0.38],
    [0.85, -0.44],
    [0.79, -0.36],
  ],
];

/** Flat raised bands along a line in the plane of a wall. */
function relief(
  m: Street,
  path: Point[],
  wide: number,
  z: number,
  look: ReturnType<typeof paint>,
) {
  const n = path.length - 1;
  const side = (i: number, s: number): Vec => {
    const [p, q] = [path[Math.max(i - 1, 0)], path[Math.min(i + 1, n)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [
      path[i][0] + ((q[1] - p[1]) / l) * s,
      path[i][1] - ((q[0] - p[0]) / l) * s,
      z,
    ];
  };
  m.sheet(
    n,
    1,
    (u, v) => side(Math.round(u * n), (v ? -0.5 : 0.5) * wide),
    look,
  );
}

/**
 * Garden wall of pale concrete, seen from its right side: panels with a frame and
 * two scrolls that look at each other, as they were cast.
 */
export function scrollWall(
  m: Street,
  a: Point,
  b: Point,
  high = 1.45,
  panel = 2.35,
) {
  before(m, a, b, (l) => {
    const stone = paint("#d9d2c4", 0.12);
    const shadow = paint("#a59d8e", 0.06);
    const edge = paint("#e4ded2", 0.14);
    // The ground beside the pavement lies lower.
    m.box([l / 2, -0.4, -0.11], [l, high + 0.4, 0.22], stone);
    m.box([l / 2, high, -0.11], [l + 0.06, 0.05, 0.28], edge);
    m.box([l / 2, -0.4, 0.02], [l, 0.56, 0.2], paint("#a7a69f", 0.05));
    close(m, () => {
      const n = Math.max(1, Math.round(l / panel));
      const w = l / n;
      for (let i = 0; i < n; i++) {
        const c = (i + 0.5) * w;
        const [h, y] = [w / 2 - 0.1, high * 0.54];
        m.box([c + w / 2, 0.16, 0.004], [0.012, high - 0.16, 0.01], shadow);
        for (const s of [-1, 1]) {
          m.box([c + s * h, 0.27, 0.006], [0.022, high - 0.38, 0.014], shadow);
          m.box(
            [c, s < 0 ? 0.27 : high - 0.12, 0.006],
            [h * 2, 0.022, 0.014],
            shadow,
          );
          const k = Math.min(w / 2.2, 1);
          for (const stroke of SCROLL) {
            const line = curve(
              stroke.map(([u, v]): Vec => [c + s * k * u, y + k * v, 0]),
              3,
            ).map(([u, v]): Point => [u, v]);
            relief(m, line, 0.06, 0.013, shadow);
            const lit = line.map(([u, v]): Point => [u - 0.012, v + 0.014]);
            relief(m, lit, 0.03, 0.026, edge);
          }
        }
      }
    });
  });
}

/** Garden lamp with a flat hat and a ring of glass, on a white post. */
export function hatLamp(m: Street, [x, y, z]: Vec, high = 3.4) {
  const white = paint("#e6e2d6", 0.1);
  rod(m, [x, y, z, x, y + high, z], 0.05, white, 8);
  turned(
    m,
    [x, y + high, z],
    [
      [0.05, -0.1],
      [0.13, 0],
      [0.13, 0.06],
    ],
    white,
    12,
  );
  turned(
    m,
    [x, y + high + 0.06, z],
    [
      [0.11, 0],
      [0.11, 0.2],
    ],
    lamp("#ffdfae", 1),
    12,
  );
  turned(
    m,
    [x, y + high + 0.24, z],
    [
      [0.36, 0],
      [0.38, 0.03],
      [0.12, 0.09],
      [0, 0.12],
    ],
    white,
    16,
  );
  pool(m, [x, y + 0.03, z], 7, "#ffdfae");
}

/** The shops on three sides. */
export function dreamShops(m: Street, near: (p: Point) => Point) {
  const [w, s, e, n] = BLOCK.map(near);
  before(m, w, s, (l) => southWest(m, l));
  before(m, s, e, (l) => southEast(m, l));
  before(m, e, n, () => northEast(m));
}

/** Walls with scrolls and the palms behind them, from the side road round the block. */
export function dreamGarden(m: Street, near: (p: Point) => Point) {
  const walls: Point[][] = [
    // Before the pharmacy and round the corner to the pavement.
    [
      [-334.6, 827.8],
      [-333.4, 826],
      [-364.2, 799.6],
    ],
    // From Al Raiha Street round the corner; two metres are left open.
    [
      [-388.4, 883.7],
      [-382.2, 884.7],
      [-379, 881.3],
    ],
    // On to the corner of the house.
    [
      [-379.5, 878.3],
      [-377.8, 879.9],
      [-371.1, 872.2],
    ],
  ];
  for (const wall of walls)
    for (let i = 1; i < wall.length; i++)
      scrollWall(m, near(wall[i - 1]), near(wall[i]));
  const at = ([x, z]: Point): Vec => {
    const [a, b] = near([x, z]);
    return [a, 0.15, b];
  };
  // Those before the pharmacy come with the map.
  for (const [x, z, high] of [
    [-387.2, 881.4, 6.6],
    [-383.9, 882.6, 8.8],
    [-382.4, 879.2, 9.2],
    [-377.8, 877.9, 8.2],
  ])
    palm(m, at([x, z]), "date", { high });
  hatLamp(m, at([-381.4, 882.1]), 4.6);
  hatLamp(m, at([-338.8, 821.2]), 4.6);
}
