// Shops and restaurants on the northern bank by name: the arcade houses of Dubai
// Marina Towers, District 8, Marina Gate and the bay before Cayan Tower.
import { metal, paint } from "./coat";
import type { Point } from "./kit";
import type { Side } from "./marina-north-kit";
import { sides } from "./marina-north-kit";
import { LEVEL } from "./marina-walk-kit";
import type { Bay } from "./marina-walk-places";
import { recycling } from "./marina-walk-shops";
import { clipped } from "./marina-walk-skin";
import { potted, tree } from "./street-green";
import { bin, cabinet, fence, near, parasol } from "./street-kit";
import {
  aBoard,
  blade,
  board,
  directionBoard,
  letters,
  namedParasol,
  notice,
  shape,
  signpost,
} from "./street-signs";

const up = ([x, z]: Point, y = LEVEL): [number, number, number] => [x, y, z];
/** A wall between two points of the site, seen with a on the left. */
const span = (a: Point, b: Point): Side => sides([a, b])[0];

/** Low wall with a hedge and a rail of steel tubes before a terrace. */
function railed(b: Bay, from: number, to: number, d: number) {
  const { m } = b;
  b.hedge(from, to, d, 0.7);
  fence(m, b.line(from, to, d + 0.95), LEVEL, {
    kind: "rail",
    high: 1.05,
    color: "#b9bfc0",
  });
}

/** Corner at Al Yass Tower: cafe with trampolines, palms, the first arches. */
function jump(b: Bay) {
  const { m } = b;
  railed(b, 1064, 1036, 10.6);
  b.seats([1062, 1037], [12, 15.4], {
    seed: 3,
    sets: [
      {
        seats: 4,
        chair: { kind: "cane", color: "#8a6a4a" },
        table: { color: "#5a4232", size: 0.8 },
      },
    ],
    shaded: 0,
  });
  for (const s of [1058, 1048])
    b.stand(s, 13.4, () =>
      namedParasol(
        m,
        [0, 0, 0],
        0,
        { wide: 3.6, color: "#f0e8d2" },
        "JUMP & FUN",
      ),
    );
  for (const s of [1042.4, 1038.4])
    b.stand(s, 13.4, () =>
      parasol(m, [0, 0, 0], 0, { wide: 3.2, color: "#26272a" }),
    );
  for (const s of [1066.4, 1034])
    potted(m, up(b.at(s, 11)), {
      plant: "bougainvillea",
      wide: 0.8,
      high: 0.7,
    });
  cabinet(m, up(b.at(1046.6, 0.9)), b.turn(1046.6), {
    size: [0.8, 1.9, 0.8],
    color: "#e4e6e2",
  });
  signpost(m, up(b.at(1052, 5.7)), [
    {
      words: "Marina Diamond 1, 3-6",
      arabic: "مارينا دايموند 1، 3-6",
      way: 1.7,
    },
    { words: "Dubai Marina Mall", arabic: "دبي مارينا مول", way: 1.7 },
    { words: "Dubai Marina Towers", arabic: "دبي مارينا تاورز", way: -1.4 },
  ]);
  recycling(b, 1031, 6);
}

function bateel(b: Bay) {
  const { m } = b;
  b.hedge(966, 956, 11);
  b.hedge(953, 943, 11);
  const wall = span([850.2, -703.4], [843.6, -692.8]);
  b.wall(wall, () => {
    letters(m, "Cafe Bateel", [-2, 3.8, 0.2], 0, {
      high: 0.34,
      font: "serif",
      color: "#2c2320",
      deep: 0.05,
      light: "back",
      glow: "#ffe2b0",
    });
    letters(m, "Angelina", [3.4, 2.6, 0.16], 0, {
      high: 0.4,
      font: "script",
      light: "neon",
      color: "#ff4030",
    });
  });
  b.seats([965, 944], [12.4, 16.4], {
    seed: 19,
    sets: [
      {
        seats: 4,
        share: 2,
        chair: { kind: "cane", color: "#c2a878" },
        table: { shape: "round", size: 0.8 },
      },
      {
        seats: 2,
        chair: { kind: "cane", color: "#c2a878" },
        table: { shape: "round" },
      },
    ],
    shaded: 0,
  });
  for (const s of [962, 957.6, 950, 945.6])
    b.stand(s, 14, () =>
      namedParasol(
        m,
        [0, 0, 0],
        0,
        { wide: 3, color: "#efe7d3" },
        "Cafe Bateel",
      ),
    );
  for (const [i, s] of [968.6, 970.4].entries())
    b.stand(s, 3, () => {
      m.box([0, 0, 0], [0.5, 0.06, 0.4], paint("#33363a"));
      board(m, [0, 1.35, 0], 0, {
        w: 1,
        h: 2.3,
        color: "#1d4fb0",
        rows: [
          { words: i ? "YACHT TOURS" : "BOAT TOURS", high: 0.13, font: "bold" },
          { shapes: ["wave"], high: 0.4 },
          { words: "DUBAI MARINA", high: 0.09 },
        ],
      });
    });
  recycling(b, 939, 13.6);
  for (const s of [935, 926])
    notice(
      m,
      {
        w: 0.4,
        h: 0.55,
        color: "#4b4e50",
        rows: [
          { shapes: ["dog"], high: 0.18 },
          { words: "PET FREE ZONE", high: 0.05 },
        ],
      },
      up(b.at(s, 13.9)),
      b.turn(s),
      { post: 1.15 },
    );
}

/** The lane between the arcade and the garden, up to the gate of District 8. */
function lane(b: Bay) {
  const { m } = b;
  // White column under a tilted disc: here one drinks chilled water.
  const [x, z] = b.near([846.4, -804.4]);
  m.at(x, LEVEL, z, 0.7, () => {
    const white = paint("#f0f2f0", 0.3);
    m.bar(
      [
        [0, 0, 0],
        [0, 2.5, 0],
      ],
      0.28,
      white,
      16,
      0.2,
    );
    m.bar(
      [
        [-0.08, 2.5, 0],
        [0.08, 2.68, 0.02],
      ],
      1.2,
      white,
      24,
      1.2,
    );
    letters(m, "PURIFIED CHILLED", [0, 1.75, 0.24], 0, {
      high: 0.07,
      color: "#1d1f22",
      bend: 0.24,
    });
    letters(m, "DRINKING WATER", [0, 1.6, 0.24], 0, {
      high: 0.07,
      color: "#1d1f22",
      bend: 0.24,
    });
    shape(m, "drop", [0, 1.98, 0.23], 0, { size: 0.2, color: "#2b8fd0" });
  });
  for (const [u, v, w] of [
    [832, -812, 0.9],
    [835.6, -806.6, 0.8],
    [838.6, -802.2, 1],
    [841.4, -798.6, 0.8],
    [830, -815.4, 0.7],
  ])
    tree(m, up(b.near([u, v])), "frangipani", {
      high: 3.4 * (0.8 + w * 0.2),
      wide: 2.8,
    });
  notice(
    m,
    {
      w: 1.2,
      h: 0.8,
      color: "#f3f2ee",
      rows: [
        { words: "NO", high: 0.18, font: "heavy", color: "#c4221c" },
        { shapes: ["scooter", "bicycle"], high: 0.28, color: "#c4221c" },
      ],
    },
    up(b.near([844.6, -815.2])),
    2.6,
    { post: 1.9 },
  );
  // Desk with cloth and boxes of green before the gate.
  for (const [u, v] of [
    [827.6, -834.4],
    [829.6, -831.4],
    [817.2, -823.6],
    [813.6, -823.2],
  ])
    potted(m, up(b.near([u, v])), {
      shape: "cube",
      plant: "ball",
      wide: 0.6,
      high: 0.6,
      color: "#2b2d30",
    });
  const [u, v] = b.near([829.4, -826.6]);
  m.at(u, LEVEL, v, 2.4, () =>
    parasol(m, [0, 0, 0], 0, { wide: 2.8, color: "#f3efe4" }),
  );
}

function spinneys(b: Bay) {
  const { m } = b;
  const wall = span([863.6, -871.5], [850.1, -858.2]);
  b.wall(wall, () => {
    const w = wall.w / 4;
    for (let i = 0; i < 4; i++) {
      const x = -wall.w / 2 + (i + 0.5) * w;
      // The words lie on the slanting cloth of the arcade's green awnings.
      const [words, high] = [
        ["Spinneys", 0.5],
        ["", 0],
        ["سبينس", 0.55],
        ["Spinneys", 0.5],
      ][i] as [string, number];
      if (words)
        letters(m, words, [x, 4.15, 1.06], 0, {
          high,
          font: "serif",
          light: "front",
          strong: 0.4,
        });
      else
        shape(m, "leaf", [x, 4.15, 1.06], 0, { size: 0.9, color: "#ffffff" });
      letters(m, "Spinneys", [x, 3.15, 1.72], 0, { high: 0.15, font: "serif" });
    }
  });
  for (let i = 0; i < 5; i++) {
    const p = b.near([860.4 - i * 3.1, -872.6 + i * 3.05]);
    parasol(m, up(p), 0.8, {
      wide: 2.7,
      shape: "round",
      color: i % 2 ? "#f1f1ea" : "#0f6b4a",
      rim: "#0f6b4a",
    });
  }
  const f = b.quay.at(720);
  const l = Math.hypot(...f.left);
  b.seats([735, 716], [13.6, 17.2], {
    seed: 27,
    sets: [
      {
        seats: 2,
        chair: { kind: "metal", color: "#dfe3dd" },
        table: { shape: "round", size: 0.65 },
      },
    ],
    shaded: 0,
  });
  railed(b, 737, 714, 12.4);
  aBoard(m, up([f.left[0] / l, f.left[1] / l]), 0, {
    rows: [{ words: "FRESH", high: 0.12 }],
  });
}

/** Names on the sand-coloured frame of Marina Gate and on its two terraces. */
function gateEast(b: Bay) {
  const { m } = b;
  const dark = { color: "#2b2724", deep: 0.05 } as const;
  const bow: [string, Point, number, number][] = [
    ["THE COFFEE CLUB", [815.2, -928.6], 32, 0.36],
    ["SKIN LAUNDRY", [829.4, -932.9], 0, 0.42],
    ["GALLERY 27", [847.6, -936.6], -52, 0.4],
    ["MARQUISE", [856.4, -947], -52, 0.34],
  ];
  for (const [words, at, , high] of bow) {
    const wall =
      at[0] > 842
        ? span([842.6, -931], [867.8, -960.6])
        : at[0] > 822
          ? span([823, -932.7], [836.6, -932.2])
          : span([809, -925.5], [822, -932.4]);
    b.wall({ ...wall, x: at[0], z: at[1] }, () =>
      letters(m, words, [0, 8.7, 0.5], 0, {
        high,
        ...dark,
        light: "back",
        glow: "#ffe6bd",
      }),
    );
  }
  const wall = span([823, -932.7], [836.6, -932.2]);
  b.wall({ ...wall, x: 822.6, z: -931.6 }, () => {
    m.box([-1.9, 8.35, 0.42], [0.62, 0.72, 0.08], paint("#2468b0", 0.5));
    letters(m, "CLINIC", [0, 8.7, 0.5], 0, { high: 0.3, ...dark });
  });
  // Cafe under closed parasols behind white boxes with green.
  b.hedge(690, 676, 9.4);
  b.seats([692, 672], [10.8, 15], {
    seed: 31,
    sets: [
      {
        seats: 4,
        chair: { kind: "shell", color: "#efece4" },
        table: { color: "#6a4a34", size: 0.8 },
      },
    ],
    parasol: { wide: 3, color: "#ddd0b4", closed: true },
    shaded: 0.8,
  });
  for (let s = 691; s > 672; s -= 3.2)
    b.stand(s, 10.3, () => {
      m.box([0, 0, 0], [1.6, 0.7, 0.7], paint("#efeee9", 0.15));
      m.box([0, 0.66, 0], [1.46, 0.5, 0.56], clipped("#7f9a3a"));
    });
  for (const s of [699, 703.6, 708])
    cabinet(m, up(b.at(s, 0.95)), b.turn(s), {
      size: [1.4, 2.1, 0.7],
      color: "#dfe2de",
    });
}

function gateWest(b: Bay) {
  const { m } = b;
  const low = span([743, -938.1], [779.8, -920.3]);
  const name = (
    words: string,
    x: number,
    high: number,
    color: string,
    more = {},
  ) =>
    letters(m, words, [x, 4.92, 0.16], 0, {
      high,
      color,
      deep: 0.06,
      light: "back",
      glow: "#ffe2b4",
      ...more,
    });
  b.wall(low, () => {
    name("BinSina", 1.6, 0.42, "#d42a55", { font: "bold" });
    shape(m, "ring", [4.1, 4.92, 0.17], 0, { size: 0.62, color: "#d42a55" });
    name("ابن سينا", 6.4, 0.45, "#d42a55");
    name("Dodo Pizza", 14.6, 0.42, "#ff6900", { font: "bold" });
  });
  const long = span([698.1, -941.1], [724.9, -942.1]);
  b.wall(long, () => {
    name("RITZ", -9.6, 0.4, "#6b4a2c", { font: "serif" });
    name("STRETCH.COM", 0.6, 0.42, "#6a3fa0", { font: "bold" });
  });
  b.wall(span([724.9, -942.1], [743, -938.1]), () => {
    name("PEPPER & SALT", -4.4, 0.42, "#6b4426", { metal: true });
    name("restaurant", -4.4 + 3.9, 0.2, "#6b4426");
    name("BLADE CRAFT", 5, 0.42, "#2b2724", { font: "bold" });
  });
  // Boards that stand out over the lane, and names on the upper terrace.
  for (const [at, words, color, y] of [
    [[778.6, -920.6], "ZERO FAT", "#141416", 7.4],
    [[752.4, -932.4], "GIFTO'S", "#5a2a20", 7.4],
    [[765.6, -926.4], "PERSONA", "#1c2c5c", 7.4],
    [[709, -941], "SHALCO'S CANTINA", "#141416", 11.6],
  ] as [Point, string, string, number][]) {
    const [x, z] = b.near(at);
    m.at(x, LEVEL, z, 0.45, () =>
      blade(m, [0, y, 0.5], 0, {
        w: 1.5,
        h: 1.1,
        color,
        lit: true,
        rows: [
          { words, high: 0.2, color: words[0] === "S" ? "#f2c230" : "#ffffff" },
        ],
      }),
    );
  }
  const [x, z] = b.near([781.4, -919.8]);
  m.at(x, LEVEL, z, 0.45, () =>
    blade(m, [0, 3.7, 0.2], 0, {
      w: 0.8,
      h: 0.8,
      color: "#f1ecf4",
      lit: true,
      rows: [
        { words: "The Acai", high: 0.13, color: "#5a2a86" },
        { words: "Spot", high: 0.13, color: "#5a2a86" },
      ],
    }),
  );
  transformer(b);
  // Terraces between boxes of ledge stone, parasols closed and open.
  for (const s of [640, 619, 598]) {
    b.hedge(s, s - 16, 9.6);
    b.box(s - 18.4, 10.1);
  }
  b.seats([638, 584], [10.9, 14.6], {
    seed: 37,
    sets: [
      {
        seats: 4,
        chair: { kind: "tub", color: "#efeeea" },
        table: { shape: "round", size: 0.8 },
      },
      {
        seats: 2,
        chair: { kind: "cane", color: "#6d5642" },
        table: { size: 0.7 },
      },
    ],
    parasol: { wide: 3, color: "#e9e0cc", closed: true, pole: "#2a2b2d" },
    shaded: 0.45,
  });
  for (const s of [632, 606])
    aBoard(m, up(b.at(s, 8.9)), b.turn(s), {
      rows: [{ words: "MENU", high: 0.1 }],
      art: 2,
    });
}

/** Cream house for transformers, alone on the lane, with a flat pointed roof. */
function transformer(b: Bay) {
  const { m } = b;
  const cream = paint("#e2d3b2", 0.2);
  const [x, z] = b.near([754, -926.6]);
  m.at(x, LEVEL, z, 0.4, () => {
    m.box([0, 0, 0], [6, 2.9, 4], cream);
    m.box([0, 2.9, 0], [6.6, 0.34, 4.6], paint("#d5c39e", 0.2));
    m.sheet(
      4,
      1,
      (u, v) => {
        const k = [
          [-3.3, 2.3],
          [3.3, 2.3],
          [3.3, -2.3],
          [-3.3, -2.3],
          [-3.3, 2.3],
        ][Math.round(u * 4)];
        return v ? [0, 4.1, 0] : [k[0], 3.24, k[1]];
      },
      paint("#c9b48c", 0.15),
    );
    near(m, () => {
      for (const e of [-1, 1]) {
        m.box([e * 1.2, 0.05, 2.01], [2, 2.3, 0.04], paint("#7a4a34"));
        for (let i = 0; i < 9; i++)
          m.box(
            [e * 1.2, 0.3 + i * 0.22, 2.04],
            [1.7, 0.1, 0.03],
            paint("#94614a"),
          );
      }
    });
  });
}

/** The bend at the gate of the eastern pontoon: a garden restaurant. */
function garden(b: Bay) {
  const { m } = b;
  b.hedge(546, 526, 9.6);
  b.box(523.4, 10.1);
  b.seats([546, 526], [10.8, 16.4], {
    seed: 43,
    sets: [
      {
        seats: 4,
        chair: { kind: "tub", color: "#b9b4a6", pad: "#ece7da" },
        table: { size: 0.85 },
      },
    ],
    parasol: { wide: 3.2, color: "#e6e3da", shape: "pagoda" },
    shaded: 0.55,
  });
  for (const [s, plant] of [
    [545, "olive"],
    [539, "round"],
    [533, "olive"],
    [527, "round"],
  ] as const) {
    const p = up(b.at(s, 10.2));
    potted(m, p, {
      shape: "jar",
      wide: 0.9,
      high: 0.9,
      color: "#2f6a58",
      made: "clay",
      plant: "grass",
    });
    tree(m, [p[0], p[1] + 0.75, p[2]], plant, { high: 2.4, wide: 1.7 });
  }
  recycling(b, 552, 6);
  bin(m, up(b.at(549, 5.4)), b.turn(549), { kind: "round", color: "#23366e" });
  for (const s of [530, 531.8])
    cabinet(m, up(b.at(s, 0.9)), b.turn(s), {
      size: [1.4, 2.2, 0.7],
      color: "#dfe2de",
    });
  // Round mirror for whoever comes out of the bend.
  b.stand(517, 0.9, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 2.5, 0],
      ],
      0.03,
      metal("#9da2a4"),
      6,
    );
    m.bar(
      [
        [0, 2.7, 0],
        [0, 2.7, 0.06],
      ],
      0.38,
      paint("#d8541f", 0.2),
      18,
      0.38,
    );
    m.bar(
      [
        [0, 2.7, 0.06],
        [0, 2.7, 0.1],
      ],
      0.33,
      metal("#cfd8dc", 0.1),
      18,
      0.33,
    );
  });
}

function bay(b: Bay) {
  const { m } = b;
  const post = up(b.at(452, 6));
  signpost(m, post, [
    { words: "Cayan Tower", arabic: "برج كيان", way: -1.2 },
    { words: "Grosvenor House", arabic: "جروفنر هاوس", way: -1.2 },
    { words: "Skydive Dubai", arabic: "سكاي دايف دبي", way: -1.2 },
    { words: "The Torch", arabic: "ذا تورش", way: 1.5 },
    { words: "Princess Tower", arabic: "برنسس تاور", way: 1.5 },
    { words: "Marina Gate", arabic: "مارينا جيت", way: 0.4 },
  ]);
  directionBoard(m, up(b.at(470, 15)), b.turn(470), {
    lines: [{ english: "Al Shorta St", arabic: "شارع الشرطة", arrow: 0 }],
  });
}

export const northShops: [mid: number, build: (b: Bay) => void][] = [
  [1050, jump],
  [955, bateel],
  [842, lane],
  [726, spinneys],
  [686, gateEast],
  [612, gateWest],
  [536, garden],
  [460, bay],
];
