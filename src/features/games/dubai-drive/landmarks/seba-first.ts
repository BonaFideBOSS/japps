// Front of The First Collection Marina towards Al Seba Street: stone piers beside a tall
// column of blue balconies, the canopy with its board, the glass link and the house of
// The Blacksmith with its terrace. Floors counted on photographs from the street,
// December 2026. x runs along one line from the eastern end of that house, y up.
import { facade, lamp, metal, paint, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import { cells } from "./seba-balcony";
import { paving } from "./seba-plan";
import { room } from "./seba-prints";
import { trays } from "./seba-tower";
import { type Front, hung, onWall } from "./seba-walls";
import { plant } from "./street-green";
import type { Street } from "./street-kit";
import { faces, lathe, near, rod } from "./street-shapes";
import { letters, shape } from "./street-signs";

type To = (p: Point) => Point;

const STONE = hung("#a39f98", 1.05, 1.8, 0.03);
const PLAIN = paint("#a39f98", 0.04);
const GREY = paint("#8d8b87", 0.04);
const DARK = paint("#1f2124", 0.02);
const COPPER = "#b9764a";
const F = 3.61;
/** Where the tower stands on the line, and its balconies between the piers. */
const [T0, T1, B0, B1] = [18.2, 40.3, 24.2, 35.2];
const TOP = 136;

function tower(f: Front) {
  const { m } = f;
  const Z = 0.55;
  // Piers from the ground to blocks above the roof.
  for (const [a, b] of [
    [T0, B0],
    [B1, T1],
  ]) {
    f.wall([a, -0.4, b, TOP], STONE, [], Z);
    const [p, q] = [a === T0 ? b : a, a === T0 ? a : b];
    for (const x of [p, q]) {
      const quad: Vec[] = [
        [x, -0.4, -1.5],
        [x, -0.4, Z],
        [x, TOP, Z],
        [x, TOP, -1.5],
      ];
      faces(m, x === a ? quad : quad.reverse(), STONE);
    }
    m.box([(a + b) / 2, 124, -3], [b - a, TOP - 124, 7], PLAIN);
  }
  // Blue glass behind the balconies, a pipe up the middle.
  cells(f, [B0, B1], 15.6, 25, {
    storey: F,
    open: [10.4, 2.9],
    wall: "#5d6670",
    glass: "#2456a8",
    deep: 0.3,
    z: 0.02,
  });
  trays(
    f,
    [B0 + 0.9, B1 - 1.1],
    Array.from({ length: 25 }, (_, k) => 15 + F * k),
    {
      skin: PLAIN,
      hex: "#a39f98",
      glass: "#2456a8",
      storey: F,
      out: 2,
      high: 0.55,
      rail: 0.85,
      railHex: "#3f74bd",
      under: paint("#6d6a66", 0.03),
    },
    0,
  );
  m.box([28.9, 9.5, 1.7], [0.3, 97, 0.3], PLAIN);
  // Three belts with a prow in the middle close the column at the top.
  for (const y of [107, 110.6, 114.2]) {
    const edge: Point[] = [
      [B0, 0.3],
      [28.9, 2.6],
      [B1, 0.3],
    ];
    for (let i = 1; i < 3; i++) {
      const [[a, p], [b, q]] = [edge[i - 1], edge[i]];
      faces(
        m,
        [
          [a, y, p],
          [b, y, q],
          [b, y + 2, q],
          [a, y + 2, p],
        ],
        PLAIN,
      );
      faces(
        m,
        [
          [a, y, 0],
          [b, y, 0],
          [b, y, q],
          [a, y, p],
        ],
        GREY,
      );
    }
  }
  f.wall([B0, 106, B1, 117], DARK, [], 0.03);
  f.wall(
    [B0, 117, B1, 124.5],
    facade("#4a68a8", "#2c56a6", {
      pane: 1.5,
      storey: 1.9,
      band: 0.04,
      pier: 0.04,
      depth: 0.04,
    }),
    [],
    0.1,
  );
  // Dark bars in steps on the left pier, the sign and the name on the right one.
  for (const [w, y] of [
    [6, 117.6],
    [3.9, 115.7],
    [2, 113.8],
  ])
    f.box([T0, y, T0 + w, y + 1.4], [Z, Z + 0.15], DARK);
  f.box([B1 + 0.2, 117.4, T1, 122.8], [Z, Z + 0.4], DARK);
  sign(m, [37.8, 120.1, Z + 0.42], 4.2, "#a39f98");
  letters(m, "THE FIRST", [37.8, 116, Z + 0.02], 0, {
    high: 1.05,
    font: "deco",
    color: "#3d3b39",
    deep: 0.1,
    wide: 4.6,
  });
  letters(m, "COLLECTION", [37.8, 114.3, Z + 0.02], 0, {
    high: 0.85,
    font: "deco",
    color: "#3d3b39",
    deep: 0.1,
    wide: 4.6,
  });
}

/** The sign of the house: a square with a T and an F in it. */
function sign(m: Street, [x, y, z]: Vec, size: number, hex: string) {
  const f = lamp(hex, 0.3);
  m.box([x, y - size / 2, z], [size, size, 0.05], f);
  near(m, () => {
    const ink = paint("#1c1a1a", 0.03);
    const s = size;
    m.box(
      [x - s * 0.18, y - s * 0.38, z + 0.03],
      [s * 0.1, s * 0.7, 0.02],
      ink,
    );
    m.box(
      [x - s * 0.2, y + s * 0.26, z + 0.03],
      [s * 0.5, s * 0.09, 0.02],
      ink,
    );
    m.box(
      [x + s * 0.12, y - s * 0.38, z + 0.03],
      [s * 0.1, s * 0.52, 0.02],
      ink,
    );
    m.box(
      [x + s * 0.24, y + s * 0.05, z + 0.03],
      [s * 0.3, s * 0.09, 0.02],
      ink,
    );
    m.box(
      [x + s * 0.22, y - s * 0.14, z + 0.03],
      [s * 0.22, s * 0.08, 0.02],
      ink,
    );
  });
}

/** Canopy over the drive on round columns, the lobby behind it, the lit board. */
function entrance(f: Front) {
  const { m } = f;
  const [x0, x1, y0, y1, out] = [22.9, 35.4, 8.65, 9.4, 12.9];
  const skin = metal("#8f8e8a", 0.04);
  f.box([x0, y0, x1, y1], [0.5, out - 0.8], skin);
  faces(
    m,
    [
      [x0, y0 + 0.25, out],
      [x1, y0 + 0.25, out],
      [x1, y1, out - 0.8],
      [x0, y1, out - 0.8],
      [x0, y0, out - 0.8],
      [x1, y0, out - 0.8],
      [x1, y0 + 0.25, out],
      [x0, y0 + 0.25, out],
    ],
    skin,
  );
  near(m, () => {
    for (let x = x0 + 1; x < x1; x += 1.6)
      m.box([x, y0 - 0.03, 6.4], [0.08, 0.03, 11.6], DARK);
    for (const x of [24.6, 27.6, 30.6, 33.6])
      for (const z of [3, 7, 11])
        m.box([x + 0.4, y0 - 0.05, z], [0.24, 0.05, 0.24], lamp("#fff0d2", 1));
  });
  for (const x of [24.7, 33.6])
    for (const z of [3.4, 11.1]) {
      lathe(m, [x, -0.2, z], [0.42, 0, 0.42, 9], PLAIN, 14);
    }
  f.wall(
    [24.4, 0, 35.8, y0],
    facade("#6d7274", "#3a4a4e", {
      pane: 1.9,
      storey: 2.9,
      band: 0.03,
      pier: 0.05,
      depth: 0.05,
    }),
    [],
    0.6,
  );
  room(f, [27.6, 0, 32.4, 2.9], "lobby", { seed: 51, z: 0.62 });
  near(m, () => {
    for (let x = 24.4; x <= 35.9; x += 1.9)
      rod(m, [x, 0, 0.85, x, y0, 0.85], 0.05, metal("#c3c5c4", 0.07), 6);
  });
  // Board in black with letters of copper.
  const Z = 11.4;
  f.box([24.9, 10.2, 33.4, 12.7], [Z - 0.3, Z], DARK);
  for (const x of [25.8, 32.5])
    m.box([x, 9.5, Z - 0.15], [0.16, 0.8, 0.16], GREY);
  const ink = {
    color: COPPER,
    light: "front",
    strong: 0.35,
    deep: 0.04,
  } as const;
  for (const [words, y, high] of [
    ["THE FIRST", 12.05, 0.62],
    ["COLLECTION", 11.3, 0.52],
    ["MARINA", 10.68, 0.26],
  ] as const)
    letters(m, words, [27, y, Z], 0, {
      ...ink,
      high,
      font: "serif",
      wide: y > 11 ? 3.5 : 1.6,
    });
  sign(m, [29.7, 11.45, Z + 0.02], 1.7, COPPER);
  for (const [words, y] of [
    ["ذا فيرست", 12.05],
    ["كوليكشن", 11.3],
    ["مارينا", 10.7],
  ] as const)
    letters(m, words, [32, y, Z], 0, {
      ...ink,
      high: y > 11 ? 0.42 : 0.2,
      wide: y > 11 ? 2.5 : 1.1,
    });
  rod(m, [36.6, 0, 9.4, 36.6, 15.5, 9.4], 0.06, paint("#dcdcd8", 0.08), 7);
}

/** Glass floors between the tower and the Blacksmith. */
function link(f: Front) {
  const glass = (y0: number, y1: number) =>
    f.wall(
      [12.9, y0, T0, y1],
      facade("#33383c", "#46789c", {
        pane: 1.32,
        storey: 1.35,
        band: 0.03,
        pier: 0.03,
        depth: 0.04,
      }),
      [],
      -1,
    );
  glass(0, 6.7);
  glass(7, 9);
  for (const [a, b] of [
    [6.7, 7],
    [9, 10.1],
  ])
    f.box([12.9, a, T0, b], [-5, -0.8], DARK);
  f.box([14.5, 0, 16.8, 5.6], [-1.2, -0.4], GREY);
  f.box([14.9, 0, 16.4, 4.7], [-0.5, -0.38], DARK);
}

const HAND = { font: "hand", color: "#efece4" } as const;

/** The house of The Blacksmith: a tall frame, the terrace with its long banner. */
function blacksmith(f: Front) {
  const { m } = f;
  const [a, b] = [-0.9, 12.9];
  f.box([a, -0.4, 0.2, 15.6], [-6, 0], STONE);
  f.box([11.4, -0.4, b, 15.6], [-6, 0], STONE);
  f.box([a, 14.4, b, 15.6], [-1.3, 0.02], STONE);
  // Flat roof behind the frame with square holes in a row.
  f.box([0.2, 14.3, 11.4, 14.7], [-6, -3.4], DARK);
  f.box([0.2, 14.3, 11.4, 14.7], [-1.9, -1.3], DARK);
  for (let i = 0; i < 7; i++)
    f.box([0.2 + i * 1.75, 14.3, 0.9 + i * 1.75, 14.7], [-3.4, -1.9], DARK);
  const mirror = facade("#3c4245", "#7793a6", {
    pane: 1.5,
    storey: 1.8,
    band: 0.03,
    pier: 0.03,
    depth: 0.04,
  });
  f.wall([0.2, 6.6, 11.4, 14.3], mirror, [], -5.5);
  // Gallery of tubes round the upper floor.
  near(m, () => {
    const t = metal("#4a4d50", 0.05);
    for (const y of [11.8, 12.1, 12.4])
      rod(
        m,
        [-1.3, y, -2, -1.3, y, 0.5, 13.3, y, 0.5, 13.3, y, -2],
        0.04,
        t,
        5,
      );
  });
  f.box([1, 12, 10.9, 12.15], [-2.2, 0.4], GREY);
  // Board of the bar in its pale frame.
  f.box([2.1, 9.1, 11, 12], [-2.3, -1.9], paint("#b5b2ab", 0.05));
  f.box([2.7, 9.3, 10, 11.6], [-1.9, -1.82], paint("#1b1c1e", 0.05));
  letters(m, "THE", [6.35, 11.36, -1.81], 0, {
    ...HAND,
    high: 0.12,
    font: "roman",
  });
  letters(m, "BLACKSMITH", [6.35, 11.05, -1.81], 0, {
    ...HAND,
    high: 0.32,
    font: "roman",
    wide: 3,
  });
  letters(m, "BAR & EATERY", [6.35, 10.72, -1.81], 0, {
    ...HAND,
    high: 0.14,
    font: "roman",
  });
  letters(m, "LIVE SPORTS, LIVE ENTERTAINMENT", [6.35, 10.22, -1.81], 0, {
    ...HAND,
    high: 0.36,
    italic: true,
    wide: 6,
  });
  letters(m, "AND COLD ONES", [6.35, 9.65, -1.81], 0, {
    ...HAND,
    high: 0.36,
    italic: true,
    wide: 3,
  });
  terrace(f);
  // Ground floor below the terrace: dark glass, lamps, a door.
  f.wall(
    [0.2, 0, 11.4, 5.2],
    facade("#55585a", "#2f3436", {
      pane: 1.86,
      storey: 2.6,
      band: 0.05,
      pier: 0.06,
      depth: 0.06,
    }),
    [],
    -0.6,
  );
  room(f, [5.4, 0, 9.4, 2.7], "restaurant", { seed: 57, z: -0.56 });
}

function terrace(f: Front) {
  const { m } = f;
  const Z = 2.6;
  f.box([-1.1, 5.05, 11.6, 6.1], [-0.6, Z], PLAIN);
  f.box([-0.8, 6.1, 11.5, 7.45], [Z - 0.12, Z], paint("#26201f", 0.05));
  for (const x of [-0.2, 10.9])
    lathe(m, [x, -0.2, Z - 0.7], [0.36, 0, 0.36, 5.3], PLAIN, 12);
  // Words of the week on the banner, the round red sign in the middle.
  const red = "#c8342c";
  for (const [x, top, low] of [
    [1.5, "FRIDAY", "EVENING BRUNCH"],
    [3.05, "SATURDAY", "MEAT ME AT BRUNCH"],
    [4.45, "SUNDAY", "ROAST & FUN"],
    [7.35, "SIP & SMILE", "HAPPY HOUR"],
    [8.8, "DRINKS & ACTS", "ENTERTAINMENT"],
    [10.2, "GAME ON!", "LIVE SPORTS"],
  ] as const) {
    letters(m, top, [x, 6.98, Z + 0.005], 0, {
      high: 0.17,
      font: "bold",
      color: red,
      wide: 0.95,
    });
    letters(m, low, [x, 6.62, Z + 0.005], 0, {
      high: 0.17,
      font: "bold",
      color: "#e9e2d8",
      wide: 1.2,
    });
  }
  shape(m, "disc", [5.95, 6.78, Z + 0.01], 0, { size: 0.82, color: red });
  letters(m, "B", [5.95, 6.78, Z + 0.015], 0, {
    high: 0.42,
    font: "roman",
    layer: 1,
  });
  shape(m, "scissors", [0.05, 6.75, Z + 0.01], 0, {
    size: 0.7,
    color: "#e9e2d8",
  });
  // White notice, dark red pergolas, plants at the corner.
  f.box([3.95, 7.05, 6.75, 7.95], [Z + 0.02, Z + 0.06], paint("#e6e8ea", 0.14));
  for (const [words, y] of [
    ["WATCH ALL LIVE GAMES", 7.68],
    ["HERE OPEN", 7.32],
  ] as const)
    letters(m, words, [5.35, y, Z + 0.062], 0, {
      high: 0.17,
      font: "bold",
      color: "#3c5f8f",
    });
  const wood = paint("#5a1d22", 0.04);
  for (const [a, b] of [
    [-0.2, 4.6],
    [6.4, 11.2],
  ]) {
    for (const z of [0.4, 2.2])
      m.box([(a + b) / 2, 8.3, z], [b - a, 0.16, 0.1], wood);
    for (let x = a + 0.3; x < b; x += 0.62)
      m.box([x, 8.46, 1.3], [0.09, 0.15, 2.8], wood);
    for (const x of [a + 0.2, b - 0.2])
      for (const z of [0.4, 2.2]) m.box([x, 6.1, z], [0.12, 2.3, 0.12], wood);
  }
  near(m, () => {
    for (const x of [-0.6, 0.2, 7.2, 9.4])
      plant(m, [x, 7.1, 1.9], "bush", { wide: 1, high: 0.9 });
  });
}

/** Line of the front: eastern end of the Blacksmith and corner of the tower. */
export const LINE: [Point, Point] = [
  [-1096, 980.3],
  [-1135.7, 971.4],
];

export function firstFront(m: Street, to: To) {
  const y = paving(-1110, 972) - 0.1;
  onWall(
    m,
    to(LINE[0]),
    to(LINE[1]),
    (f) => {
      tower(f);
      entrance(f);
      link(f);
      blacksmith(f);
      // Bodies behind the link and the Blacksmith.
      m.box([6, -0.4, -13], [13.8, 15, 14], PLAIN);
      m.box([6, 14.4, -13], [14.2, 0.5, 14.4], tile("#77746f", 0.02));
      m.box([15.5, -0.4, -7], [5.4, 10.4, 8], DARK);
    },
    y,
  );
}
