// Shops, garden wall and terraces below Marina Pearl. Boards and words as they
// were in December 2026; x, y and z as in nasaq-pearl.ts, y 0 is the pavement.
import { lamp, louvres, metal, paint, stone, type Vec, weave } from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  globe,
  near,
  rod,
  type Street,
} from "./nasaq-kit";
import { shopFront } from "./shop-front";
import { plant, potted } from "./street-green";
import { bulbs, chair, lantern, parasol, shade, table } from "./street-kit";
import { block, dice, faces } from "./street-shapes";
import {
  blade,
  board,
  letters,
  picture,
  roundSign,
  shape,
} from "./street-signs";

/** Floor of the terrace before the shops, and the head of their glass. */
const DECK = 0.86;
const HEAD = 3.35;
const CREAM = paint("#ddd2b0", 0.14);
const CAP = paint("#d3c7a4", 0.12);
const GRANITE = stone("#2f2a28", 0.05);
const RED = "#c0202a";
const WHITE = "#f4f2ec";
const TILE = stone("#a49684", 0.06);

/** Places of the piers of the garden wall. */
const PIERS = [
  -17.3, -14.2, -11.1, -7.9, -4.7, -1.6, 3.2, 6.3, 9.35, 12.4, 15.45, 18.5,
  21.5, 24.5, 27.5,
];
const YARD = 4.5;

/** Garden wall: a low course, panels on it that leave a notch, piers with balls. */
function wall(m: Street) {
  const body = new Faces();
  const top = new Faces();
  const slab = ([x0, x1]: Point, y0: number, y1: number) => {
    const p: Point[] = [
      [x0, YARD - 0.2],
      [x0, YARD],
      [x1, YARD],
      [x1, YARD - 0.2],
    ];
    body.band([p[1], p[2]], y0, y1).band([p[3], p[0]], y0, y1);
    body.band([p[0], p[1]], y0, y1).band([p[2], p[3]], y0, y1);
    top.quad(
      [x0, y1, YARD],
      [x1, y1, YARD],
      [x1, y1, YARD - 0.2],
      [x0, y1, YARD - 0.2],
    );
  };
  for (let i = 1; i < PIERS.length; i++) {
    const [a, b] = [PIERS[i - 1] + 0.48, PIERS[i] - 0.48];
    if (b - a > 3) continue;
    slab([a, b], -0.3, 0.72);
    slab([a + 0.42, b - 0.08], 0.72, 1.6);
  }
  body.into(m, CREAM);
  top.into(m, CAP);
  for (const x of PIERS) {
    // Corners of the piers are cut off at the top.
    const p: Point[] = [
      [x - 0.48, 0],
      [x + 0.48, 0],
      [x + 0.48, 2.02],
      [x + 0.27, 2.23],
      [x - 0.27, 2.23],
      [x - 0.48, 2.02],
    ];
    const f = new Faces();
    for (const [z, way] of [
      [YARD + 0.06, 1],
      [YARD - 0.3, -1],
    ] as Point[]) {
      const q = (k: number): Vec => [
        way > 0 ? p[k][0] : 2 * x - p[k][0],
        p[k][1],
        z,
      ];
      f.quad(q(0), q(1), q(2), q(5)).quad(q(5), q(2), q(3), q(4));
    }
    for (const [i, j] of [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
    ])
      f.quad(
        [p[i][0], p[i][1], YARD + 0.06],
        [p[i][0], p[i][1], YARD - 0.3],
        [p[j][0], p[j][1], YARD - 0.3],
        [p[j][0], p[j][1], YARD + 0.06],
      );
    f.into(m, CREAM);
    globe(
      m,
      [x, 2.23, YARD - 0.12],
      0.13,
      lamp("#fff4dc", 0.8),
      paint("#e8e4d8", 0.1),
    );
    shade(m, [x, 0, YARD - 0.1], 0.96, 0.4, 0, { dark: 0.4 });
  }
}

/** Floor of the terrace with steps of dark granite at its two ways in. */
function deck(m: Street) {
  chest(m, [-32.6, 34.5], [-0.6, DECK], [0, YARD - 0.2], TILE);
  chest(
    m,
    [-33.2, -20.2],
    [-0.6, DECK - 0.02],
    [YARD - 0.25, YARD + 0.4],
    GRANITE,
  );
  for (const [x0, x1, z] of [
    [-1.1, 2.7, YARD - 0.2],
    [-30.5, -20.2, YARD + 0.4],
  ])
    for (const k of count(0, 3))
      chest(
        m,
        [x0, x1],
        [-0.3, DECK - 0.172 * (k + 1)],
        [z, z + 0.32 * (k + 1)],
        GRANITE,
      );
  // The southern end lies open, a planted edge round it.
  chest(m, [28, 34.6], [-0.4, 1.35], [YARD - 0.5, YARD - 0.1], CREAM);
}

function boards(m: Street) {
  const Z = 0.06;
  // Calcutta Imperial Dragon, a red board and paper lanterns.
  shopFront(m, [-28.35, DECK, Z], 0, 7.4, {
    trade: "restaurant",
    high: HEAD - DECK,
    doors: [2],
    frame: "#3c2a22",
    seed: 3,
    room: { tone: 0.25 },
  });
  m.at(-28.35, 3.92, Z, 0, () => {
    m.box([0, -0.58, 0.2], [7.5, 1.16, 0.4], paint("#a51f2c", 0.25));
    letters(m, "مطعم كالكوتا امبيريال دراجون ش.ذ.م.م", [0.75, 0.3, 0.4], 0, {
      high: 0.24,
      color: WHITE,
      font: "bold",
      light: "front",
      strong: 0.5,
    });
    letters(m, "CALCUTTA", [-1.15, -0.08, 0.4], 0, {
      high: 0.2,
      color: WHITE,
      light: "front",
      strong: 0.5,
    });
    letters(m, "IMPERIAL DRAGON", [1.5, -0.08, 0.4], 0, {
      high: 0.33,
      wide: 3.7,
      color: WHITE,
      font: "bold",
      light: "front",
      strong: 0.5,
    });
    shape(m, "flame", [-2.95, 0, 0.402], 0, { size: 0.86, color: WHITE });
  });
  for (const x of [-31.6, -29.9, -28.3, -26.7, -25.2])
    lantern(m, [x, 3.02, 0.75], { r: 0.2, high: 0.34, hang: 0.3 });
  // White letters on a rail before the green slats.
  letters(m, "ARABIC INDIAN CHINESE CONTINENTAL", [-23.1, 3.82, 1.05], 0, {
    high: 0.24,
    wide: 6.6,
    font: "bold",
    color: WHITE,
    deep: 0.06,
    free: true,
    light: "front",
    strong: 0.35,
  });
  rod(m, [-26.4, 3.68, 1.03, -19.8, 3.68, 1.03], 0.018, metal("#c9ccce"), 4);

  // Hot & Chill: green slats, one end of them higher.
  shopFront(m, [-20.35, DECK, Z], 0, 5.9, {
    trade: "restaurant",
    high: HEAD - DECK + 0.1,
    doors: [1],
    frame: "#2f5a2c",
    seed: 5,
  });
  const slat = louvres("#3f9a35", 3, 0.1);
  chest(m, [-24.35, -16.85], [3.66, 4.78], [0.02, 0.42], slat);
  chest(m, [-24.35, -22.8], [4.78, 5.36], [0.02, 0.42], slat);
  chest(
    m,
    [-17.75, -16.85],
    [DECK, 3.66],
    [0.02, 0.36],
    paint("#3b8f33", 0.15),
  );
  m.at(-20.4, 4.3, 0.42, 0, () => {
    letters(m, "Hot & Chill", [0.05, 0.02, 0], 0, {
      high: 0.4,
      wide: 2.3,
      font: "slab",
      color: "#e7e8e4",
      side: "#8f9290",
      deep: 0.12,
      light: "back",
      glow: "#fff2cf",
    });
    letters(m, "RESTAURANT", [1.45, -0.42, 0], 0, {
      high: 0.2,
      font: "bold",
      color: WHITE,
      deep: 0.05,
    });
    letters(m, "مطعم", [2.95, 0.05, 0], 0, { high: 0.13, color: WHITE });
    letters(m, "هوت و تشيل", [2.85, -0.3, 0], 0, {
      high: 0.24,
      font: "bold",
      color: WHITE,
      deep: 0.05,
    });
  });
  blade(m, [-23.65, 4.55, 0.42], 0, {
    w: 0.34,
    h: 1.6,
    gap: 0.05,
    color: "#1c1d1e",
    rows: [],
  });
  for (const s of [-1, 1])
    letters(
      m,
      "RESTAURANT",
      [-23.65 + s * 0.045, 4.55, 0.64],
      (s * Math.PI) / 2,
      {
        high: 0.2,
        up: 1,
        wide: 1.45,
        font: "bold",
        color: WHITE,
        light: "front",
        strong: 0.6,
      },
    );
  bulbs(
    m,
    count(0, 12).map(
      (i): Vec => [-23.4 + i * 0.55, 3.55 - (i % 2) * 0.12, 1.1],
    ),
    { gap: 0.28 },
  );

  // Gents salon below a long screen.
  shopFront(m, [-14.35, DECK, Z], 0, 4.6, {
    trade: "salon",
    high: HEAD - DECK,
    doors: [1],
    frame: "#1d1d1f",
    seed: 8,
  });
  m.box([-14.35, 3.42, 0.2], [4.7, 1.02, 0.36], paint("#141416"));
  picture(m, [-15.9, 3.93, 0.386], 0, {
    w: 1.5,
    h: 0.92,
    seed: 7.3,
    colors: ["#5b7fd6", "#d9b0c8"],
    glow: 1,
  });
  picture(m, [-12.75, 3.93, 0.386], 0, {
    w: 1.35,
    h: 0.92,
    seed: 13.6,
    colors: ["#5b7fd6", "#d9b0c8"],
    glow: 1,
  });
  letters(m, "hairstyle, gents", [-14.3, 4.1, 0.388], 0, {
    high: 0.17,
    color: "#ff4a3c",
    light: "front",
    strong: 1,
  });
  letters(m, "Salon", [-14.3, 3.8, 0.388], 0, {
    high: 0.17,
    color: "#ff4a3c",
    light: "front",
    strong: 1,
  });
  roundSign(m, [-10.75, 4.05, 0.1], 0, {
    r: 0.44,
    color: WHITE,
    lit: true,
    rim: "#1c1d1f",
    rows: [{ shapes: ["heart"], high: 0.44, color: "#1c1d1f" }],
  });

  // The shawarma cafeteria: red cloth full of hanging lights under a white frame.
  shopFront(m, [-7.6, DECK, Z], 0, 5.2, {
    trade: "cafe",
    high: HEAD - DECK,
    doors: [1],
    open: [1],
    frame: "#2a1b18",
    seed: 11,
    room: { wall: "#7d2620" },
  });
  shopFront(m, [-3.45, DECK, Z], 0, 3, {
    trade: "food",
    high: HEAD - DECK,
    doors: [0],
    frame: "#161617",
    seed: 12,
    film: [],
  });
  chest(m, [-10.2, -2.35], [3.32, 4.45], [0.03, 0.3], paint("#b51f26", 0.22));
  const frame = paint("#e9e6dc", 0.12);
  for (const x of [-9.7, -5.4, -2.4])
    rod(m, [x, DECK, 3.5, x, 3.72, 3.5], 0.045, frame, 6);
  rod(m, [-9.9, 3.72, 3.5, -2.2, 3.72, 3.5], 0.05, frame, 6);
  for (const x of [-9.7, -5.4, -2.4])
    rod(m, [x, 3.72, 3.5, x, 4.05, 0.3], 0.035, frame, 5);
  faces(
    m,
    [
      [-10, 4.1, 0.3],
      [-10, 3.76, 3.5],
      [-2.2, 3.76, 3.5],
      [-2.2, 4.1, 0.3],
    ],
    paint("#a81d25", 0.12),
  );
  near(m, () => {
    const list: Vec[] = [];
    for (const k of count(0, 150)) {
      const x = -9.8 + (k / 150) * 7.5;
      const [z, d] = [3.44 - 0.5 * dice(3, k), 0.28 + 0.42 * dice(9, k)];
      list.push(
        [x, 3.74 - d, z],
        [x + 0.035, 3.74 - d, z],
        [x + 0.035, 3.74, z],
        [x, 3.74, z],
      );
    }
    faces(m, list, lamp("#f3e3c4", 0.5));
  });
  board(m, [-6.1, 3.35, 3.46], 0, {
    w: 1,
    h: 0.9,
    color: "#b51d22",
    rim: "#e8b43a",
    lit: true,
    rows: [
      { words: "FOOD", high: 0.24, font: "bold", color: WHITE },
      { words: "طعام", high: 0.2, color: "#f3c33a" },
    ],
  });
  board(m, [-3.45, 3.85, 0.3], 0, {
    w: 1.9,
    h: 0.9,
    color: "#171718",
    lit: true,
    rows: [
      { words: "SHAWARMA", high: 0.17, font: "bold", color: WHITE },
      { words: "WRAP", high: 0.17, font: "bold", color: WHITE },
    ],
  });
  board(m, [-2.05, 2.75, 0.12], 0, {
    w: 0.92,
    h: 1.5,
    color: "#18191a",
    lit: true,
    rows: [
      { words: "FREE HOME", high: 0.1, font: "bold", color: "#f2d33a" },
      { words: "DELIVERY", high: 0.1, font: "bold", color: "#f2d33a" },
      { shapes: ["pizza", "cup"], high: 0.3, color: "#e07a2e" },
    ],
  });

  // Door of the house: its name in metal on a cream wall.
  shopFront(m, [0.12, DECK, Z], 0, 3.1, {
    trade: "lobby",
    high: 2.3,
    bay: 1.55,
    doors: [0],
    frame: "#2b2d2f",
    seed: 14,
  });
  letters(m, "مارينا بيرل", [0.35, 4.02, 0.05], 0, {
    high: 0.34,
    metal: true,
    color: "#c9b98e",
    deep: 0.05,
    light: "back",
    glow: "#ffe7bd",
  });
  letters(m, "Marina Pearl", [0.35, 3.48, 0.05], 0, {
    high: 0.34,
    metal: true,
    color: "#c9b98e",
    deep: 0.05,
    light: "back",
    glow: "#ffe7bd",
  });
  board(m, [2.75, 3.72, 0.05], 0, {
    w: 2.0,
    h: 1.1,
    deep: 0.16,
    color: "#7fae2f",
    lit: true,
    rows: [
      { words: "SBS", high: 0.3, font: "bold", color: WHITE },
      { shapes: ["leaf", "fork"], high: 0.3, color: "#e9f2c8" },
    ],
  });

  // Saarangaa Bhojan Shala, red letters round the bend of the middle.
  shopFront(m, [8.55, DECK, Z], 0, 9.8, {
    trade: "restaurant",
    high: HEAD - DECK,
    doors: [2],
    frame: "#5a4a33",
    seed: 17,
    room: { wall: "#7d8f4a" },
  });
  shopFront(m, [18, DECK, Z], 0, 8.2, {
    trade: "restaurant",
    high: HEAD - DECK,
    doors: [4],
    frame: "#5a4a33",
    seed: 18,
    room: { wall: "#7d8f4a" },
  });
  chest(m, [3.8, 22.2], [3.52, 4.54], [0.03, 0.34], paint("#e9e7e0", 0.3));
  letters(m, "SAARANGAA BHOJAN SHALA", [9.05, 4.22, 0.34], 0, {
    high: 0.42,
    wide: 9.2,
    font: "serif",
    weight: 700,
    color: RED,
    deep: 0.07,
    light: "front",
    strong: 0.4,
  });
  letters(m, "INDIAN VEGETARIAN RESTAURANT", [7.45, 3.76, 0.34], 0, {
    high: 0.2,
    wide: 4.7,
    font: "serif",
    weight: 700,
    color: "#3a2f8f",
  });
  letters(m, "(Branch)", [12.7, 3.74, 0.34], 0, { high: 0.13, color: RED });
  roundSign(m, [14.55, 4.03, 0.34], 0, {
    r: 0.42,
    deep: 0.05,
    color: "#1f7a42",
    lit: true,
    rows: [{ words: "SBS", high: 0.24, font: "bold", color: WHITE }],
  });
  letters(m, "مطعم سارنقا بهوجن شالا النباتي", [18.3, 4.12, 0.34], 0, {
    high: 0.36,
    wide: 6.1,
    font: "bold",
    color: RED,
    deep: 0.05,
    light: "front",
    strong: 0.4,
  });
  letters(m, "(فرع)", [18.3, 3.72, 0.34], 0, { high: 0.14, color: RED });
  for (const [x, hex] of [
    [7.7, "#e9e4d6"],
    [12.6, "#e8c69a"],
    [20.6, "#efe9dc"],
  ] as [number, string][])
    m.at(x, 3.05, 0.55, 0, () => {
      shape(m, "star", [0, 0, 0], 0, {
        size: 0.62,
        color: hex,
        free: true,
        light: "front",
        strong: 0.5,
      });
      rod(m, [0, 0.3, 0, 0, 0.62, 0], 0.006, paint("#555"), 3);
    });

  // Saravanaa Bhavan, then the pharmacy and the clinic on the corner.
  shopFront(m, [25.75, DECK, Z], 0, 6.3, {
    trade: "restaurant",
    high: HEAD - DECK,
    doors: [1],
    frame: "#6b5a3f",
    seed: 21,
  });
  chest(m, [22.55, 28.95], [3.52, 4.54], [0.03, 0.36], paint("#eeece6", 0.32));
  for (const [x, w] of [
    [23.3, 0.44],
    [24.75, 0.56],
  ])
    shape(m, "heart", [x, 4.18, 0.362], 0, {
      size: w,
      color: "#22a045",
      roll: Math.PI,
    });
  letters(m, "SARAVANAA", [23.3, 3.82, 0.362], 0, {
    high: 0.13,
    color: RED,
    font: "bold",
  });
  letters(m, "BHAVAN", [23.3, 3.64, 0.362], 0, {
    high: 0.13,
    color: RED,
    font: "bold",
  });
  letters(m, "SARAVANAA BHAVAN", [26.85, 4.12, 0.36], 0, {
    high: 0.3,
    wide: 3.5,
    font: "serif",
    weight: 700,
    color: "#c71f3a",
    deep: 0.05,
    light: "front",
    strong: 0.4,
  });
  chest(m, [25.1, 28.6], [3.8, 3.86], [0.36, 0.372], paint("#2a3f9a", 0.3));
  shopFront(m, [31.55, DECK, Z], 0, 5.1, {
    trade: "pharmacy",
    high: 2.2,
    doors: [0],
    frame: "#e2e0da",
    seed: 22,
  });
  chest(m, [29, 31.15], [3.35, 4.3], [0.03, 0.24], paint("#1d1b66", 0.35));
  chest(m, [29, 31.15], [3.1, 3.35], [0.03, 0.24], paint("#b51e5b", 0.35));
  letters(m, "لايف", [30.1, 3.84, 0.24], 0, {
    high: 0.46,
    font: "bold",
    color: WHITE,
    light: "front",
    strong: 0.6,
  });
  letters(m, "صيدلية لايف بيرل", [30.1, 3.22, 0.242], 0, {
    high: 0.1,
    color: WHITE,
  });
  chest(m, [31.2, 34.58], [3.1, 4.5], [0.03, 0.2], paint("#c49bb0", 0.35));
  chest(m, [31.2, 32.2], [3.1, 4.5], [0.2, 0.21], paint("#d17a96", 0.35));
  letters(m, "CLINIC", [33.35, 3.62, 0.2], 0, {
    high: 0.44,
    font: "light",
    weight: 500,
    color: WHITE,
    light: "front",
    strong: 0.6,
  });
  letters(m, "عيادة", [33.6, 4.22, 0.2], 0, { high: 0.17, color: WHITE });
  chest(m, [33.2, 34.45], [DECK, 2.95], [0.03, 0.16], paint("#4c1f63", 0.3));
  openSign(m, [31.35, 5.0, 0.05]);
}

/** Blade of the pharmacy: open round the clock. */
function openSign(m: Street, at: Vec, turn = 0) {
  blade(m, at, turn, {
    w: 1.05,
    h: 1.42,
    deep: 0.16,
    gap: 0.12,
    color: "#221f6b",
    lit: true,
    rows: [
      { words: "OPEN", high: 0.21, font: "bold", color: WHITE, light: "front" },
      { words: "24", high: 0.42, font: "bold", color: WHITE, light: "front" },
      {
        words: "HOURS",
        high: 0.17,
        font: "bold",
        color: WHITE,
        light: "front",
      },
      {
        words: "Pharmacy صيدلية",
        high: 0.12,
        color: WHITE,
        ground: "#c0246a",
        light: "front",
      },
    ],
  });
}

/** The southern end: the pharmacy's long boards over a plain wall with posters. */
function pharmacy(m: Street) {
  m.at(34.6, 0, 0, Math.PI / 2, () => {
    const field = (x0: number, x1: number, k: number) => {
      const w = x1 - x0;
      chest(m, [x0, x1], [3.42, 4.5], [0.03, 0.26], paint("#231f70", 0.4));
      chest(m, [x0, x1], [2.98, 3.42], [0.03, 0.26], paint("#b51e5b", 0.4));
      const mid = (x0 + x1) / 2;
      letters(m, "LIFE", [mid - w * 0.21, 3.95, 0.26], 0, {
        high: 0.66 * k,
        font: "serif",
        weight: 700,
        color: WHITE,
        light: "front",
        strong: 0.7,
      });
      shape(m, "drop", [mid + w * 0.02, 3.96, 0.262], 0, {
        size: 0.5 * k,
        tall: 0.72 * k,
        color: WHITE,
        light: "front",
        strong: 0.7,
      });
      shape(m, "person", [mid + w * 0.02, 3.88, 0.264], 0, {
        size: 0.44 * k,
        color: "#231f70",
        layer: 1,
      });
      letters(m, "لايف", [mid + w * 0.22, 3.92, 0.26], 0, {
        high: 0.6 * k,
        font: "bold",
        color: WHITE,
        light: "front",
        strong: 0.7,
      });
      letters(m, "Life Pearl Pharmacy L.L.C", [mid - w * 0.2, 3.2, 0.262], 0, {
        high: 0.17,
        font: "slab",
        color: "#f3d7e2",
      });
      letters(m, "صيدلية لايف بيرل ذ.م.م", [mid + w * 0.22, 3.2, 0.262], 0, {
        high: 0.18,
        color: "#f3d7e2",
      });
    };
    field(0.1, 9.4, 1);
    field(9.5, 17.3, 0.86);
    // Posters behind a garden wall with tall arched notches.
    for (const [x, seed, w] of [
      [2.4, 4.2, 1.7],
      [4.9, 9.3, 1.9],
      [10.6, 15.1, 2],
      [14.4, 3.2, 1.9],
    ])
      m.at(x, 0, 0.03, 0, () => {
        m.box([0, 0.75, 0.03], [w + 0.08, 2.1, 0.05], paint("#e9e7e1", 0.1));
        picture(m, [0, 1.8, 0.062], 0, {
          w,
          h: 2,
          seed,
          colors: ["#cfe0ee", "#c8506a"],
          glow: 0.3,
        });
      });
    board(m, [12.4, 2.72, 0.16], 0, {
      w: 2.6,
      h: 0.36,
      color: "#0e2a16",
      lit: true,
      rows: [
        {
          words: "AVAILABLE",
          high: 0.22,
          font: "bold",
          color: "#54f08a",
          light: "front",
        },
      ],
    });
    chest(m, [-0.3, 17.6], [-0.3, 1.12], [1.7, 1.95], CREAM);
    for (const x of [2.2, 6.4, 13.8]) {
      chest(m, [x - 0.62, x + 0.62], [1.12, 2.35], [1.68, 1.97], CREAM);
      m.box([x, 1.12, 1.975], [0.5, 0.85, 0.012], paint("#6d654f"));
      globe(
        m,
        [x, 2.35, 1.83],
        0.12,
        lamp("#fff4dc", 0.8),
        paint("#e8e4d8", 0.1),
      );
    }
    for (const x of [0.9, 4.6])
      board(m, [x, 0.92, 1.95], 0, {
        w: 0.62,
        h: 1.05,
        deep: 0.02,
        color: "#241f6e",
        rim: "#c0246a",
        rows: [
          { words: "LIFE", high: 0.13, font: "bold", color: WHITE },
          { words: "PARKING", high: 0.07, color: WHITE },
          { words: "ONLY", high: 0.07, color: WHITE },
        ],
      });
    blade(m, [17.7, 4.45, 0.05], 0, {
      w: 0.86,
      h: 1.2,
      deep: 0.16,
      color: "#1b1c22",
      lit: true,
      rows: [
        { shapes: ["drop"], high: 0.42, color: WHITE },
        {
          words: "LIFE",
          high: 0.17,
          font: "bold",
          color: WHITE,
          light: "front",
        },
        { words: "Pharmacy", high: 0.1, color: WHITE, ground: "#c0246a" },
      ],
    });
    for (const k of count(0, 2))
      m.box(
        [18.7, 1.2 + k * 0.95, 0.03],
        [1.5, 0.8, 0.05],
        louvres("#cfc8b4", 2, 0.08),
      );
  });
}

/** The northern end: lattices of a car park behind a white wall. */
function lattices(m: Street) {
  m.at(-34.6, 0, -19.6, -Math.PI / 2, () => {
    const lace = weave("#cfc3a2", "#3b382f", 0.17);
    for (const [x0, x1] of [
      [0.8, 5.2],
      [6.1, 11.4],
      [12.6, 16.4],
    ])
      chest(m, [x0, x1], [1.35, 4.1], [0.02, 0.07], lace);
    for (const x of [0.4, 5.65, 12, 16.9])
      chest(m, [x - 0.4, x + 0.4], [-0.4, FIRST_LOW], [0, 0.16], CREAM);
    chest(m, [-0.2, 17.6], [-0.4, 1.32], [0.9, 1.1], paint("#d8d5cc", 0.1));
  });
}
const FIRST_LOW = 4.5;

/** Pavilion with two roofs of grey sheet on dark posts, planters round it. */
function pavilion(m: Street) {
  const steel = paint("#4a4f52", 0.03);
  const sheet = louvres("#7d8385", 6, 0.24);
  m.at(-19.6, 0, 7.4, 0, () => {
    const roof = (a: number, y0: number, b: number, y1: number) => {
      const p = (r: number, k: number): Point =>
        [
          [-r, r],
          [r, r],
          [r, -r],
          [-r, -r],
        ][k % 4] as Point;
      for (const k of count(0, 3)) {
        const [[x0, z0], [x1, z1], [x2, z2], [x3, z3]] = [
          p(a, k),
          p(a, k + 1),
          p(b, k + 1),
          p(b, k),
        ];
        faces(
          m,
          [
            [x0, y0, z0],
            [x1, y0, z1],
            [x2, y1, z2],
            [x3, y1, z3],
          ],
          sheet,
        );
        faces(
          m,
          [
            [x1, y0 - 0.02, z1],
            [x0, y0 - 0.02, z0],
            [x3, y1 - 0.04, z3],
            [x2, y1 - 0.04, z2],
          ],
          steel,
        );
      }
      for (const k of count(0, 3)) {
        const [[x0, z0], [x1, z1]] = [p(a, k), p(a, k + 1)];
        rod(m, [x0, y0, z0, x1, y0, z1], 0.05, steel, 4);
      }
    };
    roof(2.15, 2.34, 1.05, 2.86);
    roof(1.2, 3.02, 0.02, 3.42);
    for (const x of [-1.75, 1.75])
      for (const z of [-1.75, 1.75]) {
        m.box([x, 0, z], [0.13, 2.36, 0.13], steel);
        shade(m, [x, 0, z], 0.2, 0.2);
        near(m, () => {
          rod(m, [x, 1.8, z, x - Math.sign(x) * 0.5, 2.3, z], 0.03, steel, 4);
          rod(m, [x, 1.8, z, x, 2.3, z - Math.sign(z) * 0.5], 0.03, steel, 4);
        });
      }
    for (const [x, z, turn] of [
      [-0.95, 1.95, 0],
      [0.95, 1.95, 0],
      [2, 0, Math.PI / 2],
      [-2, 0, Math.PI / 2],
    ]) {
      m.at(x, 0, z, turn, () => {
        block(m, [0, 0, 0], [1.5, 0.72, 0.42], paint("#3f4346", 0.04), {
          r: 0.02,
        });
        for (const i of count(0, 3))
          plant(m, [-0.54 + i * 0.36, 0.7, 0], "bush", {
            wide: 0.42,
            high: 0.42,
            green: "lime",
            seed: i + x * 3,
          });
      });
    }
    table(m, [0, 0, 0], 0, { shape: "square", size: 0.9 });
    for (const [x, z, t] of [
      [0, 0.85, Math.PI],
      [0, -0.85, 0],
      [0.85, 0, -Math.PI / 2],
      [-0.85, 0, Math.PI / 2],
    ])
      chair(m, [x, 0, z], t, { kind: "metal", color: "#3a3c3e" });
  });
}

/** What stands on the terrace: closed parasols, shrubs in troughs, seats. */
function terrace(m: Street) {
  for (const x of [-6.4, -5.7, 4.6, 11.6, 16.4, 20, 24.6])
    parasol(m, [x, DECK, 2.9], 0, {
      closed: true,
      color: "#9d8f79",
      foot: "none",
    });
  const red = paint("#b5502f", 0.08);
  for (const [x, w] of [
    [-29.4, 1.3],
    [-27.6, 0.9],
    [-25.8, 1.8],
    [-23.2, 1.6],
  ]) {
    block(m, [x, DECK, 3.9], [w, 0.34, 0.34], red, { r: 0.02 });
    near(m, () => {
      for (const i of count(0, Math.round(w / 0.3)))
        plant(m, [x - w / 2 + 0.15 + i * 0.3, DECK + 0.3, 3.9], "bush", {
          wide: 0.36,
          high: 0.46,
          green: "lime",
          petals: i % 3 ? [] : ["yellow"],
          seed: i,
        });
    });
  }
  for (const [x, w] of [
    [-16, 2],
    [17.1, 1.4],
    [20.4, 1.6],
    [23.2, 1.8],
    [26.2, 2.2],
  ])
    for (const i of count(0, Math.round(w / 0.55)))
      plant(m, [x - w / 2 + i * 0.55, DECK, 4], i % 3 ? "bush" : "cone", {
        wide: 0.7,
        high: 0.8 + 0.7 * dice(5, x + i),
        green: "olive",
        seed: i + x,
      });
  for (const [x, z, t] of [
    [5.3, 2.2, 0],
    [8.8, 2.4, 1],
    [11, 2.1, 2],
    [15.2, 2.3, 0.4],
    [19, 2.2, 1.3],
    [-13.8, 2.4, 0.3],
  ]) {
    table(m, [x, DECK, z], t, { shape: "square", size: 0.7 });
    for (const a of [0, Math.PI])
      m.at(x, DECK, z, t + a, () =>
        chair(m, [0, 0, 0.62], Math.PI, { kind: "wood", color: "#7a5636" }),
      );
  }
}

/** White cane seats on the pavement before the southern end, pots on tall stands. */
function pavement(m: Street) {
  const steel = paint("#8a6a4a", 0.05);
  const pots: Point[] = [];
  for (const i of count(0, 7)) pots.push([21.6 + i * 1.9, 9.3]);
  for (const i of count(0, 1)) pots.push([36.4, 7.6 - i * 1.8]);
  for (const [x, z] of pots)
    for (const s of [-0.26, 0.26]) {
      near(m, () => {
        for (const [u, w] of [
          [-0.14, -0.14],
          [0.14, -0.14],
          [0.14, 0.14],
          [-0.14, 0.14],
        ])
          rod(
            m,
            [x + s + u, 0, z + w, x + s + u * 0.8, 0.72, z + w * 0.8],
            0.012,
            steel,
            3,
          );
      });
      potted(m, [x + s, 0.72, z], {
        shape: "round",
        wide: 0.36,
        high: 0.3,
        color: "#a8502f",
        made: "clay",
        plant: "areca",
      });
      shade(m, [x + s, 0, z], 0.36, 0.36, 0, { dark: 0.3 });
    }
  for (const i of count(0, 6))
    for (const j of count(0, 1)) {
      const [x, z] = [22.4 + i * 1.95 + j * 0.5, 6.1 + j * 1.75];
      table(m, [x, 0, z], 0.2 * i, {
        shape: "round",
        size: 0.7,
        color: "#e6e2d8",
      });
      for (const a of count(0, 3))
        m.at(x, 0, z, a * 1.571 + i, () =>
          chair(m, [0, 0, 0.66], Math.PI, { kind: "metal", color: "#e9e6de" }),
        );
    }
}

export function pearlShops(m: Street) {
  deck(m);
  wall(m);
  boards(m);
  pharmacy(m);
  lattices(m);
  pavilion(m);
  terrace(m);
  pavement(m);
}
