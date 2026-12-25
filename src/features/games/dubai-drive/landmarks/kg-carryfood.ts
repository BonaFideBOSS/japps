// Ground floor of Panoramic at the street: the small supermarket under its wine
// red board, louvred doors beside it, the canopy with the name of the house and
// the entrance of polished steel with the flags of the Emirates. Same frame as
// kg-panoramic.ts; words as on photographs of December 2026, without numbers.
import {
  facade,
  lamp,
  louvres,
  metal,
  paint,
  paved,
  turned,
  type Vec,
} from "./coat";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { ROOMS, roomPane } from "./shop-front";
import { near, pane, rod, type Street } from "./street-kit";
import { blade, board, letters, picture, shape } from "./street-signs";

const LOW = 0.14;
const WINE = "#6b2833";
const STEEL = metal("#bdbbb4", 0.1);
const GREY = paint("#a9aba7", 0.08);
const DARK = paint("#1b1d1e", 0.03);
const PALE = paint("#d8d4c8", 0.12);
const GREEN = "#7ccb2e";
const FLAG = { red: "#b3242a", green: "#1d7a45", white: "#efefe9" };

const room = (
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  look: (typeof ROOMS)[keyof typeof ROOMS],
) => {
  const w = x1 - x0;
  m.at((x0 + x1) / 2, y0, z, 0, () =>
    roomPane(
      m,
      [
        [-w / 2, 0],
        [w / 2, 0],
        [w / 2, y1 - y0],
        [-w / 2, y1 - y0],
      ],
      { room: look, wide: w, high: y1 - y0 },
    ),
  );
};

/** Halls with dark stone and wood, as one sees them from the bright street. */
export const HALL = {
  ...ROOMS.lobby,
  wall: "#4f4940",
  floor: "#837f77",
  ceiling: "#8f8a80",
  bright: 0.34,
};
/** Shelves full of colours in a room without daylight. */
const SHELVES = { ...ROOMS.supermarket, wall: "#6b645a", bright: 0.45 };

/** Doors of white slats for the electricity, a bin before them. */
function louvred(m: Street) {
  const slats = louvres("#e0e2e0", 1.4, 0.065);
  m.box([1.75, -0.4, -0.35], [3.1, 0.95, 0.75], PALE);
  m.box([1.75, 0.55, -0.4], [3.1, 4.5, 0.7], paint("#b7bab8", 0.08));
  const field = ([x0, x1]: Point, [y0, y1]: Point, out = 0.02) =>
    m.sheet(
      1,
      1,
      (u, v) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, out],
      slats,
      [x1 - x0, y1 - y0],
    );
  field([0.24, 3.28], [3.58, 4.98]);
  for (const [a, b] of [
    [0.26, 0.84],
    [0.92, 1.5],
    [1.56, 2.12],
    [2.18, 2.74],
    [2.8, 3.28],
  ] as Point[]) {
    m.box([(a + b) / 2, 0.58, -0.02], [b - a + 0.05, 2.92, 0.05], GREY);
    field([a + 0.05, b - 0.05], [0.66, 1.85], 0.012);
    field([a + 0.05, b - 0.05], [1.95, 3.42], 0.012);
  }
  near(m, () => {
    m.box([1.53, 1.72, 0.05], [0.09, 0.26, 0.07], GREY);
    m.box([1.86, 1.84, 0.03], [0.3, 0.05, 0.05], GREY);
    m.box([1.3, 1.78, 0.02], [0.12, 0.14, 0.015], paint("#c9b46a", 0.1));
    m.box([1.02, 2.2, 0.02], [0.09, 0.36, 0.015], paint("#eceee9", 0.1));
    for (const x of [0.9, 1.53, 2.15, 2.77])
      for (const y of [0.85, 1.6, 2.4, 3.2])
        m.box([x, y, 0.03], [0.07, 0.12, 0.05], GREY);
  });
  turned(
    m,
    [2.45, LOW, 0.62],
    [
      [0.21, 0],
      [0.22, 0.9],
      [0.23, 0.92],
      [0.17, 0.94],
      [0, 0.8],
    ],
    DARK,
    14,
  );
  // The black bag hangs over its rim.
  turned(
    m,
    [2.45, LOW, 0.62],
    [
      [0.26, 0.58],
      [0.29, 0.66],
      [0.235, 0.8],
      [0.25, 0.93],
      [0.18, 0.95],
    ],
    paint("#0f1011", 0.35),
    9,
  );
}

/** The shop: board, prints, open door and glass. */
function shop(m: Street) {
  const deep = 0.45;
  m.box([6.35, LOW, -2.2], [7.75, 4.7, 4.1], PALE);
  m.box([6.33, 2.96, deep / 2], [7.7, 1.86, deep], paint(WINE, 0.35));
  m.box([6.33, 4.82, deep / 2 - 0.06], [7.76, 0.05, deep + 0.1], DARK);
  const face = deep + 0.004;
  const white = { color: "#f1eff4", side: "#b9b4c0", deep: 0.07 };
  const lit = { light: "front", strong: 0.5 } as const;
  const word = (
    words: string,
    x: number,
    y: number,
    high: number,
    wide: number,
    look: object = {},
  ) =>
    letters(m, words, [x, y, face], 0, {
      ...white,
      ...lit,
      high,
      wide,
      weight: 800,
      ...look,
    });
  word("carryfood", 4.25, 3.93, 0.42, 3.35, { italic: true, font: "round" });
  word("E", 4.4, 3.52, 0.2, 0.15);
  word("x", 4.58, 3.5, 0.17, 0.17, { color: "#f0a92c" });
  word("press", 5.17, 3.5, 0.17, 0.92);
  const mini = { color: GREEN, side: "#4c8a1c" };
  word("Minimart", 4.05, 3.18, 0.27, 1.75, mini);
  word("كاري فود", 8.15, 3.98, 0.44, 3.4);
  word("اكسبرس", 7.05, 3.56, 0.18, 1.05);
  word("ميني مارت", 8.2, 3.16, 0.26, 1.75, mini);
  for (const x of [5.3, 7.15]) {
    shape(m, "leaf", [x, 4.42, face], 0, {
      size: 0.27,
      color: "#2f9a57",
      roll: 0.5,
    });
    shape(m, "leaf", [x + 0.17, 4.4, face], 0, {
      size: 0.2,
      color: "#a9cf95",
      roll: -0.3,
    });
  }
  near(m, () => {
    for (const x of count(0, 4).map((k) => 3.5 + k * 1.6))
      turned(
        m,
        [x, 2.93, 0.22],
        [
          [0, 0],
          [0.12, 0],
          [0.12, 0.035],
        ],
        lamp("#fff2d8", 1.4),
        12,
      );
  });
  // Print beside the door: goods in a bag, below it a white field.
  m.box([4.22, LOW, 0.02], [1.6, 2.8, 0.08], paint(WINE, 0.2));
  for (const [words, y] of [
    ["Free Delivery to Your Door", 2.68],
    ["Shop Smart. Stay Comfortable", 2.55],
  ] as [string, number][])
    letters(m, words, [4.22, y, 0.064], 0, {
      high: 0.075,
      wide: 1.15,
      color: "#ece6e4",
      weight: 500,
    });
  goods(m, 4.22, 1.85, 0.064);
  m.box([4.2, 0.3, 0.063], [1.46, 0.98, 0.008], paint("#eef0ee", 0.2));
  m.box([4.62, 1.02, 0.07], [0.5, 0.11, 0.008], paint("#b3243f", 0.2));
  letters(m, "FREE HOME", [4.62, 1.19, 0.07], 0, {
    high: 0.06,
    wide: 0.46,
    color: "#23272b",
    weight: 800,
  });
  letters(m, "DELIVERY", [4.62, 1.075, 0.08], 0, {
    high: 0.065,
    wide: 0.42,
    color: "#ffffff",
    weight: 800,
  });
  m.box([4, 0.36, 0.068], [0.96, 0.17, 0.008], paint("#c22340", 0.2));
  letters(m, "InstaShop", [3.95, 0.445, 0.078], 0, {
    high: 0.065,
    wide: 0.42,
    color: "#ffffff",
    weight: 600,
  });
  letters(m, "talabat", [4.1, 0.64, 0.07], 0, {
    high: 0.075,
    wide: 0.32,
    color: "#f0592a",
    weight: 800,
  });
  m.box([4.78, 0.42, 0.069], [0.22, 0.5, 0.008], paint("#2f3238", 0.1));
  // The way in between two posts, shelves behind it.
  room(m, [5.12, 6.45], [LOW, 2.85], -0.16, SHELVES);
  m.box([5.08, LOW, 0], [0.16, 2.8, 0.3], GREY);
  room(m, [6.5, 7.8], [1.36, 2.92], 0.005, SHELVES);
  pane(
    m,
    [
      [6.47, LOW, 0.05],
      [7.8, LOW, 0.05],
      [7.8, 2.92, 0.05],
      [6.47, 2.92, 0.05],
    ],
    { hex: "#a8c9bd", body: 0.1 },
  );
  m.box([7.13, LOW, 0.03], [1.32, 1.22, 0.05], paint(WINE, 0.2));
  letters(m, "FILL YOUR", [7.35, 1, 0.06], 0, {
    high: 0.1,
    wide: 0.75,
    color: "#ffffff",
    weight: 800,
  });
  letters(m, "CART!", [7.45, 0.85, 0.06], 0, {
    high: 0.1,
    wide: 0.42,
    color: "#f2c230",
    weight: 800,
  });
  goods(m, 7.05, 0.52, 0.06, 0.6);
  m.box([7.13, 1.17, 0.062], [1.05, 0.15, 0.008], paint("#eef0ee", 0.2));
  // Green glass from floor to board.
  m.sheet(
    1,
    1,
    (u, v) => [7.84 + 2.38 * u, 0.1 + 2.86 * v, 0.02],
    facade("#1d2624", "#2c5d4d", {
      pane: 1.19,
      storey: 2.86,
      band: 0.01,
      pier: 0.04,
      depth: 0.08,
    }),
    [2.38, 2.86],
  );
  for (const x of [7.83, 9.03, 10.2])
    m.box([x, 0.1, 0.04], [0.05, 2.86, 0.07], paint("#30413c", 0.08));
  // Its sign at the corner, read by those who come along the pavement.
  blade(m, [2.36, 4.38, 0.02], 0, {
    w: 1.5,
    h: 1.2,
    deep: 0.24,
    gap: 0.04,
    color: "#4d2029",
    rim: "#8a8d8c",
    rows: [
      { words: "carryfood", high: 0.22, color: "#d9ccd1", italic: true },
      { words: "Minimart", high: 0.09, color: "#6f9a45", align: "right" },
      { words: "كاري فود", high: 0.24, color: "#d9ccd1" },
      { words: "ميني مارت", high: 0.09, color: "#8f7d45", align: "left" },
    ],
  });
}

/** Fruit, bread and greens of a print, heaped as in a bag. */
function goods(m: Street, x: number, y: number, z: number, k = 1) {
  picture(m, [x, y, z], 0, {
    w: 1.16 * k,
    h: 0.92 * k,
    seed: 7,
    colors: [WINE, "#d99a45"],
    glow: 0.3,
  });
  for (const [u, v, size, color] of [
    [-0.42, 0.12, 0.3, "#d8a866"],
    [-0.24, 0.34, 0.24, "#e9e2c4"],
    [0.02, 0.42, 0.22, "#7f9a34"],
    [0.05, 0.12, 0.34, "#e08a3a"],
    [0.3, 0.3, 0.26, "#e8c08a"],
    [-0.12, -0.08, 0.26, "#c93a4a"],
    [0.44, -0.08, 0.28, "#d8344a"],
    [0.22, -0.06, 0.24, "#f0d048"],
    [-0.3, -0.18, 0.24, "#d9762f"],
    [0.1, -0.26, 0.26, "#eef0e6"],
  ] as [number, number, number, string][])
    shape(m, "disc", [x + u * k, y + v * k, z + 0.006], 0, {
      size: size * k,
      color,
      layer: 1,
    });
  m.box(
    [x, y - 0.5 * k, z + 0.004],
    [0.72 * k, 0.22 * k, 0.008],
    paint("#8a4a2c", 0.12),
  );
}

/** Steel round the entrance, glass doors and a lit hall behind, flags. */
function entrance(m: Street) {
  const z = 1;
  for (const [x0, x1] of [
    [9.25, 9.6],
    [14, 14.4],
  ])
    m.box([(x0 + x1) / 2, LOW, z - 0.65], [x1 - x0, 2.74, 1.3], STEEL);
  m.box([11.83, 2.88, z - 0.62], [5.17, 0.35, 1.36], STEEL);
  // Dark green glass of the hall, left, right and above.
  const glass = facade("#1e2a27", "#1f4a3d", {
    pane: 1.3,
    storey: 2.35,
    band: 0.02,
    pier: 0.05,
    depth: 0.06,
  });
  for (const [x0, x1, y0] of [
    [8, 9.3, LOW],
    [9.3, 14.4, 3],
    [14.4, 20, LOW],
  ])
    m.sheet(
      1,
      1,
      (u, v) => [x0 + (x1 - x0) * u, y0 + (5.2 - y0) * v, 0.3],
      glass,
      [x1 - x0, 5.2 - y0],
    );
  room(m, [9.6, 14], [LOW, 2.88], -0.28, HALL);
  const clear = (x0: number, x1: number, at: number, body: number) =>
    pane(
      m,
      [
        [x0, LOW, at],
        [x1, LOW, at],
        [x1, 2.86, at],
        [x0, 2.86, at],
      ],
      { hex: "#7fb59c", body },
    );
  clear(9.6, 10.62, -0.2, 0.3);
  clear(13.05, 14, -0.2, 0.3);
  clear(10.62, 13.05, -0.14, 0.07);
  for (const x of [10.6, 13.07])
    m.box([x, LOW, -0.16], [0.05, 2.74, 0.09], STEEL);
  m.box([11.8, LOW, -0.16], [4.4, 0.11, 0.09], STEEL);
  m.box([11.83, 0.27, -0.12], [0.012, 2.6, 0.02], DARK);
  near(m, () => {
    for (const x of [11.75, 11.93])
      rod(
        m,
        [
          [x, 0.84, -0.04],
          [x, 2.2, -0.04],
        ],
        0.022,
        STEEL,
        6,
      );
    shape(m, "disc", [11.2, 1.92, -0.12], 0, { size: 0.36, color: "#7cc3e0" });
    m.box([12.42, 1.32, -0.11], [0.29, 0.4, 0.008], paint("#e9ecf2", 0.2));
    shape(m, "arrow", [12.45, 1.44, -0.1], 0, { size: 0.12, color: "#2a3b7c" });
    m.box([12.12, 1.52, -0.11], [0.09, 0.22, 0.008], paint("#e9ecf2", 0.2));
    // Plates on the steel: no smoking, a yellow one, the bell.
    board(m, [9.42, 2.2, z + 0.008], 0, {
      w: 0.2,
      h: 0.26,
      deep: 0.01,
      color: "#eceeec",
      rows: [
        { shapes: ["disc"], ban: "#c4221c", high: 0.08, color: "#8b8f90" },
        { words: "NO SMOKING", high: 0.025, color: "#2a2c2e" },
      ],
    });
    m.box([9.44, 1.86, z + 0.008], [0.18, 0.13, 0.01], paint("#e6b32c", 0.2));
    m.box([13.99, 1.35, 0.55], [0.03, 0.4, 0.2], paint("#b9bcbc", 0.1));
    m.box([13.97, 1.4, 0.55], [0.02, 0.28, 0.12], DARK);
  });
  // Flags: a long one over the lintel, two that hang behind the glass.
  const cloth = (x0: number, x1: number, y0: number, y1: number, hex: string) =>
    m.sheet(
      8,
      1,
      (u, v): Vec => {
        const x = x0 + (x1 - x0) * u;
        return [
          x,
          y0 + (y1 - y0) * v + 0.02 * Math.sin(x * 2.3),
          0.62 + 0.03 * Math.sin(x * 5.1) * (1.2 - v),
        ];
      },
      paint(hex, 0.12),
    );
  cloth(9.38, 10.85, 3.33, 4.43, FLAG.red);
  cloth(10.85, 14.3, 4.09, 4.43, FLAG.green);
  cloth(10.85, 14.3, 3.58, 4.09, FLAG.white);
  cloth(10.85, 14.3, 3.33, 3.58, "#1c1c1e");
  for (const x of [9.86, 13.26]) {
    m.box([x + 0.21, 2.24, -0.17], [0.42, 0.56, 0.01], paint(FLAG.red, 0.12));
    for (const [k, hex] of ["#1c1c1e", FLAG.white, FLAG.green].entries())
      m.box(
        [x + 0.07 + k * 0.14, 0.92, -0.17],
        [0.14, 1.32, 0.01],
        paint(hex, 0.12),
      );
  }
  // White floor with a black edge.
  m.box([11.75, LOW - 0.1, 1.05], [6.5, 0.118, 2.86], paint("#dfe3e1", 0.4));
  m.box([11.55, LOW - 0.1, 2.68], [6.9, 0.121, 0.4], paint("#17181a", 0.45));
  m.box([8.3, LOW - 0.1, 1.7], [0.4, 0.121, 1.56], paint("#17181a", 0.45));
  // A stack of black baskets beside the glass.
  for (const k of count(0, 3))
    m.box(
      [8.85, LOW + 0.05 + k * 0.07, 1.35 - k * 0.03],
      [0.42 - k * 0.02, 0.62, 0.36],
      DARK,
      0.2,
    );
}

/** The canopy: grey plates below, a white edge, the name standing on it. */
function canopy(m: Street) {
  const ring: Point[] = [
    [7, 1.1],
    [5, 5.45],
    [18.8, 5.45],
    [20.4, 0.3],
  ];
  m.solid(ring, 5.2, 5.72, paint("#d9dddf", 0.15), paint("#9fa4a4", 0.05));
  m.plate({ y: 5.195, p: ring }, paved("#8e9194", 1.97, 1.6, 0.08));
  for (const x of count(0, 4).map((k) => 8.98 + k * 1.97))
    turned(
      m,
      [x, 5.165, 3.4],
      [
        [0, 0],
        [0.125, 0],
        [0.14, 0.028],
      ],
      lamp("#f4efe2", 0.9),
      14,
    );
  letters(m, "PANORAMIC", [8.56, 6.07, 5.28], 0, {
    high: 0.62,
    wide: 3.85,
    color: "#59636b",
    side: "#15171a",
    deep: 0.2,
    weight: 800,
    free: true,
  });
}

/** Rendered wall of the yard next door, on a plinth. */
function yard(m: Street) {
  const render = paint("#b9b3a2", 0.1);
  m.box([-3.05, LOW, 4.3], [0.24, 2.2, 3.5], render);
  m.box([-2.94, LOW - 0.1, 4.45], [0.46, 0.44, 3.5], paint("#a9a493", 0.08));
  near(m, () => {
    m.at(-2.925, 2.16, 4.1, Math.PI / 2, () =>
      shape(m, "disc", [0, 0, 0], 0, { size: 0.36, color: "#d8d8d0" }),
    );
    m.at(-2.925, 2.02, 5.3, Math.PI / 2, () =>
      board(m, [0, 0, 0], 0, {
        w: 0.32,
        h: 0.22,
        deep: 0.01,
        color: "#dcdcd4",
        rows: [{ words: "NO SMOKING", high: 0.03, color: "#5a5c5c" }],
      }),
    );
  });
}

export function carryfood(m: Street) {
  // The core of the ground floor, closed at the back.
  m.box([7.6, -0.4, -7.4], [18.6, 5.2, 10.4], paint("#8d948f", 0.08));
  m.at(-1.8, 0, 3.1, 0.2356, () => {
    louvred(m);
    shop(m);
  });
  entrance(m);
  canopy(m);
  yard(m);
}
