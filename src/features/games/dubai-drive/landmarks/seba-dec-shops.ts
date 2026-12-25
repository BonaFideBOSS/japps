// Shops in the foot of the DEC Towers on Al Seba Street: the pharmacy at the corner,
// the supermarket behind its foils, bank and cafes. Words, colours and pictures after
// photographs from the street, December 2026; y counts from the shop floor.
import { lamp, paint } from "./coat";
import type { Point } from "./kit";
import { blade, foil, lightBox, lines, type Patch, room } from "./seba-prints";
import type { Front, Rect } from "./seba-walls";
import type { Trade } from "./shop-front";
import { block, near } from "./street-shapes";
import { letters, rows, shape } from "./street-signs";

/** Top of the foils and of the openings above the shop floor. */
export const FOIL = 1.62;
export const HEAD = 3.05;
const BLACK = paint("#1c1a19", 0.03);
const STEEL = paint("#a9acac", 0.05);
const MINT = "#a9d6cd";
const GREEN = "#1f5a3a";

/** Black glass over the foil of a shop window, clips along the edge between. */
export function window(f: Front, x0: number, x1: number) {
  f.wall([x0, FOIL - 0.05, x1, HEAD], BLACK, [], -0.06);
  near(f.m, () => {
    const n = Math.max(Math.round((x1 - x0) / 0.75), 2);
    for (let i = 0; i < n; i++)
      f.m.box(
        [x0 + ((i + 0.5) / n) * (x1 - x0), FOIL - 0.03, 0],
        [0.09, 0.08, 0.08],
        STEEL,
      );
  });
  return [x0, 0, x1, FOIL] as Rect;
}

const VEGETABLES: Patch[] = [
  ["#3f7a24", 9, 0.42, 0.36],
  ["#9cc23a", 7, 0.3, 0.26],
  ["#b7201d", 7, 0.42, 0.4],
  ["#e2a90f", 4, 0.52, 0.5],
  ["#d8d3a4", 4, 0.3, 0.26],
];
const ROOTS: Patch[] = [
  ["#7a3246", 6, 0.36, 0.34],
  ["#b98553", 7, 0.36, 0.3],
];

/** Way into the supermarket: sliding doors between two foils, board above. */
export function choithrams(f: Front, x0: number, x1: number) {
  const { m } = f;
  const [a, b] = [x0 + (x1 - x0) * 0.24, x0 + (x1 - x0) * 0.62];
  f.wall([x0, FOIL - 0.02, a, HEAD - 0.5], BLACK, [], -0.06);
  f.wall([b, FOIL - 0.02, x1, HEAD - 0.5], BLACK, [], -0.06);
  foil(f, [x0, 0, a, FOIL], MINT, {
    patches: VEGETABLES,
    over: [0.35, 1],
    seed: 3,
    z: -0.05,
  });
  foil(f, [b, 0, x1, FOIL], "#22170f", {
    patches: ROOTS,
    seed: 5,
    z: -0.05,
  });
  // Doors with the same picture on them, the lit shop behind.
  room(f, [a, 0.02, b, HEAD - 0.5], "supermarket", { seed: 2, z: -0.12 });
  const step = (b - a) / 4;
  for (const i of [0, 3])
    foil(
      f,
      [a + i * step + 0.05, 0.1, a + (i + 1) * step - 0.05, FOIL],
      "#2b2412",
      {
        patches: VEGETABLES,
        seed: 9 + i,
        z: -0.09,
      },
    );
  for (let i = 0; i <= 4; i++)
    m.box([a + i * step, 0, -0.06], [0.07, HEAD - 0.5, 0.08], STEEL);
  m.box([(a + b) / 2, FOIL + 0.32, -0.05], [b - a, 0.16, 0.12], STEEL);
  near(m, () =>
    lines(
      f,
      (b + x1) / 2 + 0.1,
      1.2,
      -0.03,
      [
        ["Quality Fruits &", 0.13],
        ["Vegetables at", 0.13],
        ["SuperValue Prices", 0.13],
      ],
      1.35,
    ),
  );
  // The white board reaches a little beyond the opening on both sides.
  const [l, r] = [x0 - 0.12, x1 + 0.12];
  lightBox(f, [l, HEAD - 0.42, r, HEAD + 0.66], "#e9eae6", 0.3);
  letters(m, "Choithrams", [(l + r) / 2 - 0.25, HEAD + 0.26, 0.3], 0, {
    high: 0.52,
    font: "round",
    color: GREEN,
    deep: 0.06,
    light: "front",
    strong: 0.35,
    wide: (r - l) * 0.76,
  });
  // Orange stroke under the name, thinner to its right end.
  m.sheet(
    8,
    1,
    (u, v) => [
      l + (r - l) * (0.1 + 0.78 * u),
      HEAD - 0.2 + v * 0.07 * (1 - u * 0.75) + Math.sin(u * Math.PI) * 0.02,
      0.315,
    ],
    lamp("#d8451c", 0.5),
  );
}

/** The foils of the supermarket west and east of its door, by name. */
export const FOILS: Record<string, (f: Front, r: Rect) => void> = {
  delectable(f, r) {
    const [x0, , x1] = r;
    const w = x1 - x0;
    foil(f, r, "#1b1713", {
      patches: [
        ["#e8e2d2", 8, 0.4, 0.38],
        ["#d9a441", 5, 0.38, 0.3],
        ["#c98a55", 4, 0.26, 0.3],
        ["#8ea06a", 4, 0.22, 0.18],
      ],
      over: [0, 0.68],
      seed: 21,
      z: -0.05,
    });
    shape(f.m, "ring", [x0 + w * 0.8, 1.05, -0.03], 0, {
      size: 1.35,
      color: "#3d8b3a",
    });
    near(f.m, () =>
      lines(
        f,
        x0 + w * 0.8,
        1.36,
        -0.02,
        [
          ["Delectable!", 0.13, { color: "#dfc43c" }],
          ["Tangy Surprises and", 0.075],
          ["Deli Delights for You", 0.075],
        ],
        1.45,
      ),
    );
  },
  world(f, r) {
    const [x0, , x1] = r;
    foil(f, r, "#14201c", {
      patches: [
        ["#c9b48a", 8, 0.12, 0.7],
        ["#a92a20", 5, 0.26, 0.2],
        ["#6f9a35", 6, 0.26, 0.2],
        ["#cf8f2e", 4, 0.26, 0.2],
        ["#e9e4d4", 5, 0.16, 0.16],
      ],
      over: [0.22, 1],
      seed: 33,
      z: -0.05,
    });
    foil(f, [x0, 0, x0 + (x1 - x0) * 0.17, FOIL], MINT, { z: -0.045 });
    lines(
      f,
      (x0 + x1) / 2,
      0.52,
      -0.02,
      [
        ["Discover Our Best", 0.17],
        ["World Inspired Range", 0.17],
      ],
      1.3,
    );
  },
  bounz(f, r) {
    const [x0, , x1] = r;
    const w = x1 - x0;
    foil(f, r, "#9fd3cf", { z: -0.05 });
    const card: Rect = [x0 + w * 0.4, 0.5, x1 - w * 0.03, FOIL - 0.14];
    f.wall(card, paint("#e9a41e", 0.08), [], -0.04);
    f.wall([card[0], 0.04, x1, 0.5], paint("#d2481f", 0.08), [], -0.042);
    shape(f.m, "ring", [x1 - w * 0.1, 1.02, -0.03], 0, {
      size: 0.95,
      color: "#e07a1b",
    });
    near(f.m, () => {
      shape(f.m, "drop", [x0 + w * 0.1, 1.0, -0.03], 0, {
        size: 0.3,
        color: "#e39a24",
        roll: Math.PI,
      });
      letters(f.m, "BOUNZ", [x0 + w * 0.24, 1.0, -0.03], 0, {
        high: 0.19,
        color: "#26343c",
      });
      letters(f.m, "www.bounzrewards.com", [x0 + w * 0.17, 0.28, -0.03], 0, {
        high: 0.065,
        color: "#26343c",
      });
      lines(
        f,
        x0 + w * 0.62,
        1.42,
        -0.025,
        [
          ["Save money on everyday shopping at", 0.05, { color: "#2a2016" }],
          ["Choithrams", 0.1, { color: "#23402c" }],
          ["Connect | Collect | Cherish", 0.075, { color: "#2a2016" }],
          ["Earn 1 BOUNZ on spending AED 1", 0.055, { color: "#2a2016" }],
        ],
        1.5,
      );
    });
  },
  bread(f, r) {
    const [x0, , x1] = r;
    const w = x1 - x0;
    foil(f, r, "#211a10", {
      patches: [["#a59a58", 9, 0.62, 0.3]],
      over: [0.6, 1],
      seed: 41,
      z: -0.05,
    });
    near(f.m, () =>
      lines(
        f,
        x0 + w * 0.42,
        1.36,
        -0.02,
        [
          ["“Well Bread”", 0.22, { color: "#c9a02c" }],
          ["Live, Love, Bake", 0.15],
          ["CAFÉ", 0.05],
          ["Vienna", 0.17, { font: "script" }],
        ],
        1.42,
      ),
    );
  },
  meat(f, r) {
    const [x0, , x1] = r;
    const w = x1 - x0;
    foil(f, r, "#235c6b", {
      patches: [["#d9762a", 3, 0.12, 0.6]],
      over: [0.36, 0.5],
      seed: 51,
      z: -0.05,
    });
    foil(f, [x0, 0, x0 + w * 0.3, FOIL], "#2a2219", {
      patches: [
        ["#6b5a3a", 5, 0.4, 0.4],
        ["#4c6a34", 5, 0.2, 0.2],
        ["#d8d0be", 3, 0.24, 0.2],
      ],
      seed: 52,
      z: -0.045,
    });
    shape(f.m, "disc", [x0 + w * 0.66, 0.32, -0.035], 0, {
      size: 1.2,
      tall: 0.6,
      color: "#d9d6cc",
    });
    shape(f.m, "disc", [x0 + w * 0.66, 0.34, -0.033], 0, {
      size: 1,
      tall: 0.46,
      color: "#7a4a2a",
      layer: 1,
    });
    near(f.m, () =>
      lines(f, x0 + w * 0.7, 1.32, -0.02, [
        ["Fresh Meat", 0.2],
        ["and Poultry", 0.2],
      ]),
    );
  },
  green(f, r) {
    const [x0, , x1] = r;
    const w = x1 - x0;
    foil(f, r, MINT, { z: -0.05 });
    f.m.box(
      [x0 + w * 0.13, 0.2, -0.04],
      [0.32, 1.0, 0.01],
      paint("#1f8a4c", 0.1),
    );
    near(f.m, () => {
      lines(
        f,
        x0 + w * 0.38,
        1.3,
        -0.03,
        [
          ["Rebuild a", 0.17, { color: "#1c6a45" }],
          ["Green", 0.17, { color: "#1c6a45" }],
          ["Tomorrow!", 0.17, { color: "#1c6a45" }],
        ],
        1.4,
      );
      (["Reduce", "Reuse", "Refund"] as const).forEach((word, i) => {
        shape(f.m, "ring", [x0 + w * 0.7, 1.32 - i * 0.4, -0.03], 0, {
          size: 0.24,
          color: "#3c8a63",
        });
        letters(f.m, word, [x0 + w * 0.82, 1.32 - i * 0.4, -0.03], 0, {
          high: 0.1,
          color: "#1c6a45",
        });
      });
    });
  },
  olives(f, r) {
    foil(f, r, "#1d1a14", {
      patches: [
        ["#6b7a2c", 10, 0.3, 0.26],
        ["#b99a5a", 6, 0.3, 0.26],
        ["#3a3026", 6, 0.4, 0.36],
      ],
      over: [0.12, 1],
      seed: 61,
      z: -0.05,
    });
    foil(f, [r[0], 0, r[0] + (r[2] - r[0]) * 0.2, FOIL], MINT, {
      patches: [["#6f9a35", 3, 0.4, 0.4]],
      seed: 62,
      z: -0.045,
    });
  },
  shop(f, r) {
    const [x0, , x1] = r;
    foil(f, r, MINT, { z: -0.05 });
    f.m.box(
      [x0 + 0.55, 0.15, -0.03],
      [0.5, 1.25, 0.02],
      paint("#2c6b45", 0.1),
      0,
      0,
    );
    near(f.m, () => {
      letters(
        f.m,
        "Click, Shop, We Deliver",
        [(x0 + x1) / 2 + 0.4, 1.28, -0.03],
        0,
        {
          high: 0.14,
          color: "#a98a2c",
        },
      );
      shape(f.m, "disc", [(x0 + x1) / 2 + 0.4, 0.62, -0.03], 0, {
        size: 0.5,
        color: "#2f8a55",
      });
      shape(f.m, "moon", [(x0 + x1) / 2 + 0.42, 0.62, -0.028], 0, {
        size: 0.32,
        color: "#eaf3ee",
        layer: 1,
      });
    });
  },
  always(f, r) {
    const [x0, , x1] = r;
    foil(f, r, MINT, { z: -0.05 });
    const c = (x0 + x1) / 2;
    shape(f.m, "disc", [c, 0.78, -0.035], 0, { size: 1.05, color: "#c9a227" });
    letters(f.m, "24", [c, 0.8, -0.03], 0, {
      high: 0.34,
      color: "#f4efdc",
      layer: 2,
    });
  },
};

/** Life Pharmacy at the western corner: glass, foils, board and three blades. */
export function pharmacy(f: Front, x0: number, x1: number) {
  const { m } = f;
  const split = x0 + (x1 - x0) * 0.63;
  const top = HEAD - 0.62;
  room(f, [x0, 0, split - 0.3, top], "pharmacy", { seed: 4, z: -0.1 });
  for (const s of [0, 0.34, 0.5, 0.66, 1])
    m.box([x0 + (split - 0.3 - x0) * s, 0, -0.05], [0.05, top, 0.06], STEEL);
  // Goods in bright boxes stand along the glass.
  near(m, () => {
    const colors = ["#c9356b", "#e3b32d", "#7a3b8f", "#d84a2f", "#ece7da"];
    const n = Math.round((split - 0.4 - x0) / 0.24);
    for (let i = 0; i < n; i++)
      block(
        m,
        [x0 + 0.12 + i * 0.24, 0.02, -0.09],
        [0.2, 0.18 + 0.06 * (i % 3), 0.02],
        paint(colors[i % 5], 0.12),
      );
    m.box(
      [x0 + (split - 0.3 - x0) * 0.47, top - 0.52, -0.02],
      [1.35, 0.5, 0.03],
      paint("#25347a", 0.12),
    );
    letters(m, "Entrance", [x0 + (split - 0.3 - x0) * 0.51, top - 0.26, 0], 0, {
      high: 0.13,
      font: "roman",
    });
  });
  // Foil with the bottle.
  const r: Rect = [split, 0, x1, top];
  foil(f, r, "#15201a", {
    patches: [["#2f6a2f", 14, 0.5, 0.4]],
    over: [0, 0.5],
    seed: 71,
    z: -0.05,
  });
  const c = split + (x1 - split) * 0.27;
  m.box([c, 0.5, -0.03], [0.24, 0.62, 0.02], paint("#c58a1e", 0.1));
  m.box([c, 1.12, -0.03], [0.14, 0.14, 0.02], paint("#e2b22c", 0.1));
  near(m, () =>
    lines(
      f,
      split + (x1 - split) * 0.76,
      1.95,
      -0.02,
      [
        ["25%", 0.36, { color: "#d99a3a", font: "deco" }],
        ["VALUE BACK", 0.075],
        ["FREE", 0.16, { color: "#d8542a" }],
        ["HOME DELIVERY", 0.075, { color: "#d8542a" }],
        ["Your Partner in Better Living", 0.055],
      ],
      1.6,
    ),
  );
  // The board: violet blue over magenta, white house between the two names.
  const [l, t, y0] = [x0 - 0.2, x1 + 0.35, top];
  lightBox(f, [l, y0, t, y0 + 0.36], "#b32a68", 0.32);
  lightBox(f, [l, y0 + 0.36, t, y0 + 1.22], "#2b2563", 0.32);
  const x = l + (t - l) * 0.62;
  letters(m, "LIFE", [x - 0.95, y0 + 0.8, 0.32], 0, {
    high: 0.52,
    font: "roman",
    light: "front",
    strong: 0.5,
    deep: 0.04,
  });
  house(f, [x + 0.12, y0 + 0.56, 0.335], 0.52);
  letters(m, "لايف", [x + 1.05, y0 + 0.8, 0.32], 0, {
    high: 0.4,
    light: "front",
    strong: 0.5,
    deep: 0.04,
  });
  near(m, () => {
    letters(m, "صيدلية", [x + 1.05, y0 + 0.18, 0.33], 0, { high: 0.13 });
    letters(m, "LIFE PHARMACY MARINA", [l + 0.9, y0 + 0.14, 0.33], 0, {
      high: 0.045,
    });
  });
  // Upright board at its left end, round sign, and the blade at the corner.
  m.box([l + 0.12, 0, 0.12], [0.24, y0, 0.24], lamp("#e4e2ea", 0.3));
  near(m, () =>
    letters(m, "PHARMACY", [l + 0.12, y0 / 2, 0.25], 0, {
      high: 0.13,
      color: "#3a2f7a",
      stack: true,
    }),
  );
  m.at(x0 + 0.75, 1.25, 0.42, 0, () => {
    m.at(0, 0, 0, Math.PI / 2, () => {
      for (const s of [1, -1])
        m.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
          shape(m, "disc", [0, 0, 0.05], 0, { size: 0.72, color: "#c1202c" });
          rows(
            m,
            [0, 0, 0.055],
            0,
            [0.6, 0.56],
            [
              { words: "OPEN", high: 0.12, font: "bold" },
              { words: "24", high: 0.17, font: "bold" },
              { words: "HOURS", high: 0.08, font: "bold" },
            ],
          );
        });
    });
  });
  blade(f, t + 0.1, [y0 + 0.02, y0 + 1.26], 1.15, "#2b2563", (at, turn) => {
    const put = (words: string, y: number, high: number, look = {}) =>
      letters(m, words, at(0.575, y), turn, { high, font: "bold", ...look });
    put("OPEN", 1.07, 0.15);
    put("24", 0.76, 0.34);
    put("HOURS", 0.46, 0.15);
    put("Pharmacy", 0.18, 0.13, { font: "roman", color: "#f1b8cf" });
  });
}

/** Two hands that make a house, the mark of that pharmacy, as a plain shape. */
export function house(
  f: Front,
  [x, y, z]: [number, number, number],
  high: number,
) {
  const { m } = f;
  const white = lamp("#f2f0ea", 0.5);
  for (const s of [-1, 1])
    m.sheet(
      1,
      1,
      (u, v) => [
        x + s * high * (s > 0 ? 0.04 + u * 0.16 : 0.2 - u * 0.16),
        y + v * high * (s > 0 ? 1 - u * 0.36 : 0.64 + u * 0.36),
        z,
      ],
      white,
    );
}

/** The old shops towards the eastern end, each with its board. */
export function smallShops(
  f: Front,
  places: Partial<Record<"cozzi" | "studio" | "arabic" | "bank", Point>>,
) {
  const { m } = f;
  const front = ([x0, x1]: Point, trade: Trade, seed: number) => {
    room(f, [x0, 0, x1, HEAD - 0.55], trade, { seed, z: -0.1 });
    const n = Math.max(Math.round((x1 - x0) / 1.3), 2);
    for (let i = 0; i <= n; i++)
      m.box(
        [x0 + ((x1 - x0) * i) / n, 0, -0.05],
        [0.06, HEAD - 0.55, 0.06],
        STEEL,
      );
  };
  const board = ([x0, x1]: Point, hex: string, high = 0.95) => {
    lightBox(
      f,
      [x0 - 0.05, HEAD - 0.55, x1 + 0.05, HEAD - 0.55 + high],
      hex,
      0.22,
      0.25,
    );
    return { x: (x0 + x1) / 2, y: HEAD - 0.55 + high / 2 };
  };
  const { cozzi, studio, arabic, bank } = places;
  if (cozzi) {
    front(cozzi, "cafe", 3);
    const a = board(cozzi, "#17161a");
    letters(m, "Cozzi Caffè", [a.x - 0.1, a.y, 0.23], 0, {
      high: 0.28,
      font: "roman",
      light: "front",
      color: "#f3ecff",
    });
    shape(m, "disc", [a.x + 1.35, a.y + 0.05, 0.23], 0, {
      size: 0.3,
      color: "#a874d8",
      light: "front",
    });
  }
  if (studio) {
    front(studio, "salon", 5);
    const b = board(studio, "#2a211b");
    letters(m, "Jung Mac", [b.x - 0.5, b.y + 0.2, 0.23], 0, {
      high: 0.24,
      font: "script",
    });
    letters(m, "STUDIO11", [b.x + 0.35, b.y - 0.18, 0.23], 0, {
      high: 0.26,
      font: "bold",
      color: "#e9e2d2",
    });
  }
  if (arabic) {
    front(arabic, "supermarket", 7);
    const c = board(arabic, "#d6d4cd");
    letters(m, "شويترامس", [c.x, c.y, 0.23], 0, {
      high: 0.38,
      color: "#5c5e5b",
      deep: 0.05,
    });
  }
  if (bank) {
    front(bank, "bank", 9);
    const d = board(bank, "#e6e4df", 0.85);
    letters(m, "Al Rostamani", [d.x - 0.3, d.y + 0.1, 0.23], 0, {
      high: 0.28,
      font: "bold",
      color: "#c2202c",
    });
    near(m, () =>
      letters(m, "International Exchange", [d.x - 0.3, d.y - 0.24, 0.23], 0, {
        high: 0.09,
        color: "#45403c",
      }),
    );
    for (let i = 0; i < 3; i++)
      m.box(
        [bank[1] - 0.55 + i * 0.16, d.y - 0.25, 0.225],
        [0.09, 0.5, 0.02],
        paint("#c2202c", 0.15),
      );
  }
}

/** Blades along the front, where they hang. */
export function blades(
  f: Front,
  x: number,
  kind: "open" | "life" | "bank" | "plain",
) {
  const { m } = f;
  const y: Point = [HEAD - 0.35, HEAD + 0.75];
  const tint = {
    open: "#2f8a4a",
    life: "#2b2f86",
    bank: "#e6e2dd",
    plain: "#dfe5de",
  };
  blade(
    f,
    x,
    kind === "life" ? [HEAD - 0.5, HEAD + 0.8] : y,
    0.95,
    tint[kind],
    (at, turn) => {
      const put = (words: string, v: number, high: number, look = {}) =>
        letters(m, words, at(0.475, v), turn, { high, font: "bold", ...look });
      if (kind === "open") {
        put("OPEN", 0.72, 0.2);
        put("24/7", 0.38, 0.22);
      } else if (kind === "life") {
        put("LIFE", 0.5, 0.17, { font: "roman" });
        put("24 HOURS", 0.14, 0.1, { color: "#ff9fc4" });
        const [px, py, pz] = at(0.475, 0.95);
        shape(m, "square", [px, py, pz], turn, {
          size: 0.3,
          tall: 0.4,
          color: "#e9e7f4",
        });
      } else if (kind === "bank") {
        const [px, py, pz] = at(0.475, 0.78);
        shape(m, "square", [px, py, pz], turn, {
          size: 0.86,
          tall: 0.42,
          color: "#b01f33",
        });
        put("Al Rostamani", 0.78, 0.1, { layer: 1 });
        put("الرستماني للصرافة", 0.42, 0.1, { color: "#3a3734" });
        put("International Exchange", 0.2, 0.06, {
          color: "#3a3734",
          font: "sans",
        });
      }
    },
  );
}
