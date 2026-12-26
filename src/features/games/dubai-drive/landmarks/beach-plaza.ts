// The Beach south of its plaza and the plaza itself: The Cheesecake Factory with
// Starbucks, Eataly in black slabs, the shops of the street row, a round floor below a
// tent of bulbs. Outlines are mapped; the rest follows walks past them.

import { glass, lit, roof, shell, stoneWall } from "./beach-fronts";
import { tallScreen } from "./beach-ground";
import {
  bank,
  graphite,
  ink,
  kerbStone,
  pergola,
  rust,
  slats,
  steel,
  stepsOf,
  strip,
  terraceOf,
  WALK,
} from "./beach-kit";
import { piers, plazaFront, shelf } from "./beach-shelves";
import { washed } from "./blue-skin";
import { lamp, louvres, metal, paint, type Vec } from "./coat";
import { field, type Stage, spread } from "./jbr-stage";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { planter, potted, tree } from "./street-green";
import {
  bench,
  bulbs,
  heater,
  litEdge,
  parasol,
  rod,
  terrace,
} from "./street-kit";
import { letters, menuStand, namedParasol, shape } from "./street-signs";

/** Middle of the round plaza. */
const HEART: Point = [-842, 223];

/** Limestone with green top lights, a pergola in rust, Starbucks at the corner. */
export function cheesecake(s: Stage) {
  const { m } = s;
  const R: Point[] = [
    [-881.3, 225],
    [-897.5, 220.3],
    [-904.5, 227.7],
    [-907.7, 225],
    [-914.1, 232.2],
    [-907.5, 237.6],
    [-924.2, 257.5],
    [-910.3, 269],
    [-898.9, 255.9],
    [-886, 266.8],
    [-875, 254.2],
    [-877.9, 251.3],
    [-880.5, 247],
    [-881.9, 242.7],
    [-882.6, 233.4],
  ];
  const lime = stoneWall("#cfc5b3", 1.4, 0.7);
  shell(s, R, 6, lime, { rim: 0 });
  const T = 1.2;
  terraceOf(
    s,
    [436, 453],
    7.8,
    [
      [-908, 238.4],
      [-913.6, 231.8],
      [-907, 224.6],
      [-904, 227],
      [-897, 219.6],
    ],
    T,
  );
  stepsOf(s, [438, 451.6], 7.8, T, 8, 0.4, [438.3, 444.8, 451.3]);
  strip(s, [428.6, 437.4], [5, 11], {
    green: "straw",
    high: 0.7,
    petals: ["yellow"],
    bloom: 0.25,
    seed: 41,
  });
  strip(s, [452.6, 461], [4.9, 8.2], {
    green: "lime",
    high: 0.7,
    petals: ["yellow"],
    bloom: 0.4,
    seed: 42,
  });
  tree(m, up(s.p(bank(458, 7)), 0.7), "olive", { high: 5, wide: 4.8 });
  const front = (l: number, seed: number) => {
    const n = Math.max(Math.round(l / 4.4), 1);
    for (let i = 0; i < n; i++) {
      const [a, b] = [(l * i) / n + 0.5, (l * (i + 1)) / n - 0.5];
      glass(m, [a, b], 2.7, {
        doors: [1],
        seed: seed + i,
        frame: "#4a4a48",
        room: { tone: 0 },
      });
      panel(m, a, b, 2.75, 3.6, 0.1, paint("#4f7a68", 0.7));
      m.box([(a + b) / 2, 3.65, 0.2], [b - a, 0.3, 0.4], paint("#8d8f90", 0.1));
    }
  };
  s.on(
    R[1],
    R[2],
    (l) => {
      front(l, 151);
      shelf(m, [-0.4, l + 0.4], { y: 3.9 });
    },
    T,
  );
  s.on(
    R[3],
    R[4],
    (l) => {
      front(l, 153);
      shelf(m, [-0.6, l + 0.8], { y: 3.9 });
      for (const x of [1.6, 5, 8.4])
        namedParasol(
          m,
          [x, 0, 2.4],
          0,
          {
            wide: 3,
            shape: "round",
            color: "#1c1c1d",
            closed: x === 5,
            foot: "plate",
          },
          "The Cheesecake Factory",
        );
      terrace(m, field(-0.6, l + 0.6, 0.7, 3.4), {
        seed: 155,
        sets: [
          {
            seats: 4,
            chair: { kind: "tub", color: "#2b2a29", pad: "#3a3836" },
            table: { shape: "square", size: 0.8, color: "#4a3a2e", laid: 4 },
          },
        ],
        margin: 0.1,
      });
      for (const x of [-0.2, l]) heater(m, [x, 0, 3]);
      m.box([-1.4, 0, 3.2], [1.3, 1.15, 0.7], paint("#5a3a28", 0.3));
      letters(m, "The Cheesecake Factory", [-1.4, 0.62, 3.56], 0, {
        high: 0.12,
        color: "#f1e6d0",
        font: "script",
      });
    },
    T,
  );
  // Wide window under a slanting lintel to the way north, red neon beside it.
  s.on(R[0], R[1], (l) => {
    m.box([l / 2, 0, 0.1], [l, 5.9, 0.2], lime);
    glass(m, [5.4, 13.4], 3.2, {
      doors: [],
      seed: 157,
      room: { tone: 0, wall: "#b8743a" },
    });
    m.box([9.4, 3.4, 0.5], [9, 0.5, 1.2], lime, 0, 0.06);
    m.box([2.4, 0.2, 0.26], [4.4, 5.4, 0.2], paint("#3a2a22", 0.3));
    for (const [q, y] of [
      ["The Cheesecake", 4.3],
      ["Factory", 3.7],
    ] as const)
      letters(m, q, [2.4, y, 0.4], 0, {
        high: 0.42,
        color: "#ff3a30",
        font: "script",
        light: "neon",
        deep: 0.04,
      });
    shelf(m, [4.8, l + 0.6], { y: 4.7 });
    m.box([1.6, 5.9, -2], [5, 3, 5], louvres("#a5805a", 5, 0.13));
    roof(m, [-1, 6], [-7, 2], 8.7, { thick: 0.3 });
  });
  // Roofs: timber soffit at the north, a pergola of rusty steel, a red-brown band.
  s.on([-900, 224], [-922, 250], (l) => {
    roof(m, [-1.4, 9], [-9, 3.4], 8.8, {
      thick: 0.34,
      under: paint("#8a5f3e", 0.6),
    });
    for (const x of [0, 8]) m.box([x, 6, 2.4], [0.18, 2.8, 0.18], ink);
    pergola(m, [10, 22], [-7, 1.6], [6, 8.5], {
      look: rust,
      bays: 4,
      slat: 0.36,
    });
    m.box([l - 6, 8.2, -3.4], [15, 1, 8], paint("#7d2f2a", 0.4));
    m.box([l - 6, 6, -5], [13, 2.2, 5], paint("#5a4632", 0.6));
    for (const x of [6, 14, 22, 30])
      bulbs(
        m,
        [
          [x, 8.4, 1.8],
          [x - 1, 6.2, 9],
        ],
        { gap: 0.6 },
      );
    for (const x of [5, 21])
      m.box([x, 0, 9], [0.1, 6.3, 0.1], paint("#efece6", 0.2));
  });
  // Starbucks: stone band with the name, square grey parasols, red metal.
  const U = 0.55;
  terraceOf(
    s,
    [461, 476],
    7,
    [
      [-924.6, 258.2],
      [-907, 237],
    ],
    U,
  );
  stepsOf(s, [461.4, 475.6], 7, U, 3, 0.4);
  s.on(
    R[5],
    R[6],
    (l) => {
      front(l, 160);
      shelf(m, [-0.4, l + 0.4], { y: 4 });
      lit(m, "STARBUCKS", [l - 8, 4.5, 0.93], 0.6, { bold: 0.05 });
      terrace(m, field(8, l, 1, 6.4), {
        seed: 163,
        sets: [
          {
            seats: 4,
            chair: { kind: "metal", color: "#26272a" },
            table: { shape: "square", size: 0.75, color: "#4a3a2e", laid: 3 },
          },
        ],
        parasol: { wide: 3.6, color: "#77736b", foot: "plate" },
        shaded: 0.8,
      });
      for (const x of spread(9, l - 1, 4))
        planter(m, [x, 0, 6.8], 0, {
          long: 2,
          deep: 0.55,
          high: 0.6,
          color: "#8f2f24",
          made: "metal",
          hedge: 0.5,
        });
      m.box([l - 0.4, 0, 7.4], [1.1, 3, 0.55], paint("#8f2f24", 0.3));
      m.at(l - 0.4, 0, 7.69, 0, () => {
        shape(m, "star", [0, 2.3, 0], 0, { size: 0.6, color: "#ffffff" });
        m.box([0, 1.4, 0], [0.6, 0.04, 0.02], lamp("#ffffff", 0.9));
        letters(m, "R", [0, 0.9, 0], 0, {
          high: 0.42,
          color: "#ffffff",
          font: "roman",
        });
      });
    },
    U,
  );
  s.on(R[6], R[7], (l) => {
    m.box([l / 2, 0, 0.1], [l, 5.9, 0.2], lime);
    // Curved wall of pale level slats at the corner.
    m.sheet(
      8,
      1,
      (u, v): Vec => [
        Math.sin(u * 1.5) * 5,
        0.2 + 5.6 * v,
        1.8 - Math.cos(u * 1.5) * 1.5,
      ],
      louvres("#d8ccb4", 3, 0.2),
    );
    glass(m, [7, l - 1], 3, { trade: "cafe", doors: [2], seed: 165 });
    m.box([l / 2, 4.2, 0.4], [l, 0.5, 0.5], paint("#c99a45", 0.6));
    shape(m, "star", [1.2, 5.2, 0.5], 0, { size: 0.8, color: "#7fc0ff" });
  });
  plazaFront(s, R[10], R[12], { seed: 167 });
  plazaFront(s, R[12], R[14], {
    seed: 170,
    names: [{ x: 4, words: "STARBUCKS" }],
  });
  plazaFront(s, R[14], R[0], {
    seed: 173,
    awnings: [{ x: 4, rows: ["The Cheesecake", "Factory"] }],
  });
  // Wind sculpture: a ball of curved arms on a thin mast.
  const [x, z] = s.p([-900.6, 212.6]);
  m.at(x, 0.3, z, 0, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 4.4, 0],
      ],
      0.06,
      steel,
      6,
    );
    for (let i = 0; i < 28; i++) {
      const [a, b] = [i * 2.4, Math.asin(1 - (2 * (i + 0.5)) / 28)];
      const d: Vec = [
        Math.cos(a) * Math.cos(b),
        Math.sin(b),
        Math.sin(a) * Math.cos(b),
      ];
      const e: Vec = [-Math.sin(a), 0, Math.cos(a)];
      rod(
        m,
        [0, 0.5, 1, 1.5].map(
          (r): Vec => [
            d[0] * r + e[0] * r * r * 0.18,
            4.5 + d[1] * r,
            d[2] * r + e[2] * r * r * 0.18,
          ],
        ),
        0.018,
        metal("#b9b4ae", 0.3),
        3,
      );
      m.box(
        [d[0] * 1.5 + e[0] * 0.4, 4.44 + d[1] * 1.5, d[2] * 1.5 + e[2] * 0.4],
        [0.16, 0.12, 0.16],
        metal("#b9b4ae", 0.4),
        a,
      );
    }
  });
}

/** Black slabs with a roof edge that climbs to the lane, white fins in the wall. */
export function eataly(s: Stage) {
  const { m } = s;
  const R: Point[] = [
    [-948, 289.6],
    [-933.8, 302.2],
    [-919.3, 286],
    [-933.5, 273.5],
  ];
  const slab = washed("#46464a", "#e8e0d0", 0.25, {
    at: 0,
    foot: true,
    fall: 5,
    w: 1.4,
    h: 0.7,
  });
  shell(s, R, 5, slab, { rim: 0 });
  const [a, b, c, d] = [R[3], R[0], R[1], R[2]].map((q) => s.p(q));
  // Sloping top: five metres at the south, ten at the corner to the lane.
  m.tower(
    [
      { y: 5, p: [a, b, c, d] },
      { y: 5.02, p: [a, b, c, d] },
    ],
    ink,
    ink,
  );
  s.on(R[2], R[3], (l) => {
    m.box([l / 2, 4.9, -0.6], [l, 4.7, 1.2], slab);
    m.box([l / 2, 9.4, -4], [l + 0.8, 0.3, 9], ink, 0, -0.16);
    for (let i = 0; i < 5; i++) {
      const x = 5.6 + i * 2.1;
      m.box([x, 0.5, 0.06], [0.75, 7.4, 0.12], ink);
      for (const e of [-0.24, 0, 0.24])
        m.box([x + e, 0.5, 0.22], [0.07, 7.4, 0.24], paint("#efece6", 0.5));
    }
  });
  s.on(
    R[3],
    R[0],
    (l) => {
      glass(m, [6, l - 0.6], 2.9, {
        doors: [2, 6],
        open: [2],
        seed: 181,
        room: { tone: 0.3 },
      });
      m.box(
        [l / 2 + 2.8, 2.95, 0.3],
        [l - 5.4, 0.9, 0.6],
        paint("#6a625a", 0.3),
      );
      lit(m, "EATALY", [10.6, 3.4, 0.62], 0.56, {
        color: "#f6efdc",
        font: "roman",
      });
      lit(m, "إيتالي", [17.4, 3.4, 0.62], 0.6, { color: "#f6efdc" });
      m.box([2.8, 0, 0.12], [5.4, 4.8, 0.24], paint("#4a3b33", 0.3));
      for (const [q, y] of [
        ["EAT BETTER", 3.7],
        ["LIVE BETTER", 3.1],
        ["EATALY", 2.5],
      ] as const)
        letters(m, q, [2.8, y, 0.25], 0, {
          high: 0.34,
          color: "#6b574b",
          deep: 0.05,
        });
      // Upper terrace behind a white wall with a slanted top.
      m.box([l - 5, 4.9, -0.2], [10, 1.4, 0.3], paint("#efece6", 0.4), 0, 0);
      m.box([5.4, 4.9, -4], [10.8, 3.4, 7], slab);
      m.box([5.4, 8.2, -4], [11.8, 0.3, 8.6], ink, 0, 0.05);
      panel(m, 0.8, 10, 5.3, 7.8, -0.45, paint("#b9a27a", 0.7));
      for (const x of [8, 9.2, 14, 15.2])
        parasol(m, [x, 0, 3.4], 0, {
          wide: 3,
          color: "#efece5",
          closed: true,
          foot: "plate",
        });
      terrace(m, field(5.4, l, 1, 4.6), {
        seed: 183,
        sets: [
          {
            seats: 4,
            chair: { kind: "wood", color: "#8d6a4a", pad: "#cfc7b8" },
            table: { shape: "square", size: 0.8, color: "#9a7650", laid: 4 },
          },
        ],
      });
    },
    1.5,
  );
  // Stair tower of red-lit steel and glass behind it.
  s.at([-944, 300], 315, () => {
    m.box([0, 0, 0], [4.4, 9, 4.4], paint("#7a1f1c", 0.8));
    for (const y of [1.5, 3.4, 5.3, 7.2])
      m.box([0, y, 2.3], [4.2, 0.12, 0.6], ink, 0, 0.1);
    for (const x of [-2.2, 2.2]) m.box([x, 0, 2.3], [0.16, 9, 0.16], ink);
  });
}

/** Row at the street: Sephora in grey stone, dark houses with shops. */
export function street(s: Stage) {
  const { m } = s;
  const R: Point[] = [
    [-796.9, 218.3],
    [-758.7, 180.9],
    [-772.1, 169],
    [-784, 183.1],
    [-793.1, 176],
    [-809.7, 194.9],
    [-805.4, 199.9],
    [-802.7, 205.8],
    [-802.1, 210.9],
    [-802.7, 213.4],
  ];
  const grey = stoneWall("#5d5a5c", 1.2, 0.8);
  shell(s, R, 9, grey, { rim: 0.4 });
  s.on(R[5], R[9], (l) => {
    for (let i = 0; i < 4; i++)
      glass(m, [(l * i) / 4 + 0.5, (l * (i + 1)) / 4 - 0.5], 6, {
        trade: "perfumery",
        doors: i === 1 ? [1] : [],
        seed: 191 + i,
        bay: 1.9,
        room: { tone: 0.9, bright: 1, wall: "#e6ecf2" },
      });
    piers(m, spread(0, l, 5), 8.6, grey, 0.8);
    lit(m, "SEPHORA", [l * 0.38, 6.9, 0.7], 0.6, { color: "#dfe9ff" });
  });
  s.on(R[0], R[1], (l) => {
    for (let x = 1, k = 0; x < l - 7; x += 8.8, k++)
      glass(m, [x, x + 7.6], 4.2, {
        trade: "clothes",
        doors: [2],
        seed: 201 + k,
      });
    slats(m, [0.6, l - 0.6], [5, 8.8], {
      look: rust,
      step: 0.34,
      high: 0.2,
      z: 0.4,
    });
    m.box([l / 2, 4.3, 0.3], [l - 1, 0.6, 0.5], ink);
    lit(m, "VICTORIA'S SECRET", [l * 0.3, 4.6, 0.57], 0.42, {
      color: "#ffd6e6",
    });
    lit(m, "SEPHORA", [l * 0.72, 4.6, 0.57], 0.46);
  });
  for (const [a, b, q] of [
    [R[1], R[2], 211],
    [R[2], R[3], 213],
    [R[4], R[5], 216],
  ] as [Point, Point, number][])
    s.on(a, b, (l) => {
      glass(m, [1, l - 1], 4, { trade: "clothes", doors: [2], seed: q });
      slats(m, [0.6, l - 0.6], [5, 8.8], {
        look: rust,
        step: 0.34,
        high: 0.2,
        z: 0.4,
      });
    });
  const C: Point[] = [
    [-829.2, 276],
    [-839.5, 265.5],
    [-844.2, 267.3],
    [-849.7, 268],
    [-857.4, 267.9],
    [-880.9, 294.1],
    [-855.4, 314.6],
    [-823.9, 278.2],
    [-827.8, 274.7],
  ];
  shell(s, C, 9, stoneWall("#6b6865", 1.2, 0.6), { rim: 0.4 });
  plazaFront(s, C[0], C[1], {
    seed: 221,
    names: [{ x: 7, words: "ROBERTO CAVALLI", high: 0.4 }],
  });
  plazaFront(s, C[1], C[4], { seed: 224 });
  for (const [a, b, words, q] of [
    [C[4], C[5], "ADIDAS", 231],
    [C[6], C[7], "ESSENTIAL", 235],
  ] as [Point, Point, string, number][])
    s.on(a, b, (l) => {
      for (let x = 1, k = 0; x < l - 7; x += 8.8, k++)
        glass(m, [x, x + 7.6], 4.2, {
          trade: "clothes",
          doors: [2],
          seed: q + k,
        });
      slats(m, [0.6, l - 0.6], [5, 8.8], {
        look: graphite,
        step: 0.3,
        high: 0.2,
        z: 0.4,
      });
      m.box([l / 2, 4.3, 0.3], [l - 1, 0.6, 0.5], ink);
      lit(m, words, [l / 2, 4.6, 0.57], 0.44);
    });
  // Curved pavilion of brown-violet panes for coffee at the end of the row.
  const [x, z] = s.p([-817.6, 245]);
  m.at(x, 0, z, 0, () => {
    const at =
      (r: number, y: number) =>
      (u: number, v: number): Vec => {
        const a = Math.PI * (0.62 + u * 1.05);
        return [Math.sin(a) * r, y + v * 3.2, Math.cos(a) * r];
      };
    m.sheet(14, 1, at(6, 0.1), paint("#5b4350", 0.7));
    m.sheet(14, 1, at(6, 3.5), paint("#6b5060", 0.6));
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * (0.62 + (i / 14) * 1.05);
      m.box(
        [Math.sin(a) * 6.05, 0.1, Math.cos(a) * 6.05],
        [0.07, 6.7, 0.07],
        ink,
      );
    }
    m.solid(
      Array.from({ length: 24 }, (_, i): Point => {
        const a = (i / 24) * Math.PI * 2;
        return [Math.sin(a) * 6.4, Math.cos(a) * 6.4];
      }),
      6.8,
      7.2,
      ink,
      paint("#8a857c", 0.05),
    );
    for (const t of [Math.PI * 1.02, Math.PI * 1.32])
      m.at(Math.sin(t) * 6.15, 0, Math.cos(t) * 6.15, t, () => {
        letters(m, "ROGUE", [0, 4.6, 0], 0, {
          high: 0.8,
          color: "#ffffff",
          light: "front",
          deep: 0.06,
          bend: 6.1,
        });
        letters(m, "COFFEE", [0, 3.8, 0], 0, {
          high: 0.42,
          color: "#ffffff",
          light: "front",
          deep: 0.05,
          bend: 6.1,
        });
      });
  });
  const H: Point[] = [
    [-905, 292.3],
    [-914.3, 284.4],
    [-926.7, 299],
    [-917.4, 306.8],
  ];
  shell(s, H, 6.2, stoneWall("#dad7cf"), { rim: 0.3 });
  s.on(H[0], H[1], (l) => {
    glass(m, [0.6, l - 0.6], 3.6, { trade: "pharmacy", doors: [2], seed: 241 });
    lit(m, "HOLLAND & BARRETT", [l / 2, 4.6, 0.1], 0.42, { color: "#1f6b43" });
  });
  s.on(H[3], H[0], (l) =>
    glass(m, [1, l - 1], 3.6, { trade: "clothes", doors: [2, 6], seed: 243 }),
  );
}

/** The round plaza: narrow slabs, a tent of bulbs from a mast, sand-coloured cloths. */
export function plaza(s: Stage) {
  const { m } = s;
  const disc = Array.from({ length: 36 }, (_, i): Point => {
    const a = (i / 36) * Math.PI * 2;
    return [HEART[0] + Math.cos(a) * 21.5, HEART[1] + Math.sin(a) * 21.5];
  });
  s.pave(disc, louvres("#7d706a", 0.9, 0.15, 0.12), 0.246);
  const [x, z] = s.p(HEART);
  m.at(x, 0.246, z, 0, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 7, 0],
      ],
      0.11,
      ink,
      6,
    );
    m.box([0, 0, 0], [0.9, 0.4, 0.9], kerbStone);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.2;
      bulbs(
        m,
        [
          [0, 6.9, 0],
          [Math.sin(a) * 11, 6.1, Math.cos(a) * 11],
          [Math.sin(a) * 20, 7.4, Math.cos(a) * 20],
        ],
        { gap: 0.9 },
      );
    }
    // Eight large cloths on side arms in a green belt, on the northern arc.
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.78 + i * 0.115);
      const r = 15.4;
      m.at(Math.sin(a) * r, 0, Math.cos(a) * r, a, () => {
        parasol(m, [0, 0, 0], 0, {
          wide: 4,
          high: 2.5,
          color: "#dcc79c",
          stand: "arm",
          pole: "#6b4a35",
          foot: "cross",
        });
        terrace(m, field(-1.9, 1.9, -1.6, 1.6), {
          seed: 251 + i,
          sets: [
            {
              seats: 4,
              chair: { kind: "cane", color: "#c9a36a", pad: "#efe6d4" },
              table: { shape: "square", size: 0.85, color: "#d3b48a", laid: 5 },
            },
          ],
          margin: 0.05,
        });
      });
      const [bx, bz] = [Math.sin(a + 0.18) * 18.4, Math.cos(a + 0.18) * 18.4];
      potted(m, [bx, 0, bz], {
        shape: "cube",
        wide: 0.8,
        high: 0.7,
        color: "#2b2c2e",
        made: "metal",
        plant: i % 2 ? "bougainvillea" : "agave",
        grows: { high: 1.3, wide: 1.2, petals: ["red"] },
      });
      if (i % 3 === 0)
        tree(m, [Math.sin(a) * 19, 0, Math.cos(a) * 19], "olive", {
          high: 3.4,
          wide: 2.4,
        });
    }
    menuStand(m, [-9, 0, -12], 0.4, {});
  });
  // Two screens stand at the end of the way between Starbucks and Eataly.
  for (const [q, to, seed] of [
    [[-893, 277], 300, 7],
    [[-886, 284], 300, 8],
  ] as [Point, number, number][])
    s.at(q, to, () => tallScreen(s, [0, 0, 0], ["#1f9fa8", "#e7c98f"], seed));
  for (const [q, turn] of [[[-833.6, 140], 0.6]] as [Point, number][]) {
    // A white three-wheeler with a blue roof, there in every picture.
    const [u, v] = s.p(q);
    m.at(u, WALK, v, turn, () => {
      m.box([0, 0, 0], [3.2, 0.4, 1.6], kerbStone);
      m.box([-0.5, 0.75, 0], [1.9, 0.75, 1.3], paint("#efece6", 0.3));
      m.box([0.95, 0.75, 0], [0.9, 1.05, 1.15], paint("#efece6", 0.3));
      m.box([1.1, 1.3, 0], [0.7, 0.4, 1.17], paint("#2d3a42", 0.4));
      m.box([-0.5, 2.05, 0], [2.1, 0.09, 1.45], paint("#2f6fb0", 0.4));
      for (const [a, b] of [
        [-1.3, -0.6],
        [-1.3, 0.6],
        [0.3, -0.6],
        [0.3, 0.6],
      ])
        m.box([a, 1.5, b], [0.04, 0.55, 0.04], steel);
      for (const [a, b] of [
        [-0.9, -0.6],
        [-0.9, 0.6],
        [1.1, 0],
      ])
        m.box([a, 0.4, b], [0.5, 0.42, 0.14], ink);
    });
  }
  for (const a of [306, 330, 366, 426, 456])
    bench(m, up(s.p(bank(a, 5.2)), WALK), 0.8, {
      kind: "slats",
      long: 3,
      color: "#a5643a",
      foot: "#1c1c1d",
    });
  litEdge(
    m,
    [bank(398, 7.5), bank(410, 7.5)].map((q) => up(s.p(q), WALK + 0.1)),
    {},
  );
}

export const up = ([x, z]: Point, y: number): Vec => [x, y, z];
