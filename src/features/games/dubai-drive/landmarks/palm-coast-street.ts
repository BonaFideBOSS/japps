// Shoreline Street on the trunk of Palm Jumeirah as a driver sees it: petunias and
// green fences on the middle strip, jars of sand-coloured stone on their plinths, the
// brown boards with the names of the houses and the red board of the radar. Measured
// on street pictures of 26 February 2023 (KartaView 1699298025, 1699297945,
// 1699298409, 1699223465, 1699223625, 1699222665). Boards that still named The
// Pointe are left out: it was torn down.
import { leaf, type Model, metal, paint, stone, turned } from "./coat";
import type { Point } from "./kit";
import { moved, type Site } from "./palm-coast-kit";
import { Street } from "./street-kit";
import { type Row, rows, shape } from "./street-signs";

/** Metres along the trunk from the bridge and to its right, as a world place. */
const AT: Point = [-12300, 10480];
const [UX, UZ] = [-0.7569, -0.6536];
const world = (s: number, t: number): Point => [
  AT[0] + s * UX - t * UZ,
  AT[1] + s * UZ + t * UX,
];
/** Turn with which +x runs along the trunk towards its tip. */
const ALONG = -Math.atan2(UZ, UX);

/** Middle of the strip between the two carriageways, mapped. */
const MIDDLE: Point[] = [
  [600, 214.7],
  [680, 212.8],
  [760, 211],
  [840, 209.7],
  [920, 207.5],
  [1320, 200.5],
  [1400, 199],
  [1480, 196.8],
  [1530, 195.6],
];
const middle = (s: number) => {
  const i = Math.max(
    MIDDLE.findIndex(([u]) => u > s),
    1,
  );
  const [[a, b], [c, d]] = [MIDDLE[i - 1], MIDDLE[i]];
  return b + ((d - b) * (s - a)) / (c - a);
};

const GREEN = metal("#1f5a4b", 0.05);
const SAND = stone("#bfa67c", 0.12);
const PLINTH = stone("#c3a76c", 0.14);

/** Pickets under two rails, with a post every 2.4 m. */
function fence(m: Model, x0: number, x1: number, z: number) {
  const l = x1 - x0;
  for (const y of [0.32, 1.12])
    m.box([(x0 + x1) / 2, y, z], [l, 0.05, 0.05], GREEN);
  const posts = Math.max(Math.round(l / 2.4), 1);
  for (let i = 0; i <= posts; i++)
    m.box([x0 + (l * i) / posts, 0, z], [0.07, 1.38, 0.07], GREEN);
  m.fine = true;
  const n = Math.round(l / 0.17);
  for (let i = 1; i < n; i++)
    m.blade([x0 + (l * i) / n, 0.14, z], 0.028, 1.12, 0, GREEN);
  m.fine = false;
}

const GREENS = leaf("#4e6b3a");
const PETALS = [leaf("#8f2c63"), leaf("#8f2c63"), leaf("#b3aaa6")];
/** Bed a metre wide: a low green hump with cushions of magenta and white on it. */
function petunias(m: Model, x0: number, x1: number, z: number) {
  const l = x1 - x0;
  m.box([(x0 + x1) / 2, 0, z], [l, 0.16, 0.82], GREENS);
  const n = Math.round(l / 1.3);
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * l) / n;
    const off = 0.1 * Math.sin(i * 2.4);
    m.box(
      [x, 0.14, z + off],
      [1.05 + 0.2 * Math.sin(i * 1.7), 0.16 + 0.05 * Math.sin(i * 3.1), 0.5],
      PETALS[i % 3],
      0.25 * Math.sin(i * 5.3),
    );
  }
  m.fine = true;
  // Single blossoms that stand out of them.
  for (let i = 0; i < n * 7; i++) {
    const x = x0 + ((i + 0.5) * l) / (n * 7);
    const at = z + 0.33 * Math.sin(i * 12.9);
    m.box(
      [x, 0.2 + 0.05 * Math.sin(i * 7.7), at],
      [0.1, 0.1, 0.1],
      PETALS[i % 5 ? 0 : 2],
      i,
    );
  }
  m.fine = false;
}

/** Jar as tall as a man on two flat steps of yellow stone. */
function jar(m: Model, x: number, z: number) {
  m.box([x, 0, z], [3.5, 0.42, 2.7], PLINTH);
  m.box([x, 0.42, z], [2, 0.36, 1.7], PLINTH);
  turned(
    m,
    [x, 0.78, z],
    [
      [0.36, 0],
      [0.4, 0.12],
      [0.56, 0.7],
      [0.66, 1.25],
      [0.62, 1.65],
      [0.4, 1.95],
      [0.32, 2.05],
      [0.46, 2.18],
      [0.44, 2.24],
      [0.26, 2.2],
    ],
    SAND,
    14,
  );
}

/** One piece of the strip from s0 to s1, flat ground without a crossing. */
function strip(s0: number, s1: number) {
  const m = new Street(130, 90);
  const c = (s0 + s1) / 2;
  const t0 = middle(c);
  const jars: number[] = [];
  for (let s = 753 - 31 * 6; s < s1; s += 31) if (s > s0 + 3) jars.push(s - c);
  for (const side of [-1, 1]) {
    // The strip bends a little; half of it on either side of the jar follows.
    const edges = [s0 - c, ...jars.flatMap((x) => [x - 2.1, x + 2.1]), s1 - c];
    for (let i = 0; i + 1 < edges.length; i += 2) {
      const [a, b] = [edges[i], edges[i + 1]];
      if (b - a < 2) continue;
      const z = side * 1.4 + middle((a + b) / 2 + c) - t0;
      fence(m, a, b, z);
      petunias(m, a, b, z + side * 0.62);
    }
  }
  for (const x of jars) jar(m, x, middle(x + c) - t0);
  return m;
}

const BROWN = paint("#5d2a1f", 0.2);
const WHITE = "#f1ece2";
const word = (words: string, align: "left" | "right"): Row => ({
  words,
  align,
  high: 0.15,
  color: WHITE,
  weight: 600,
});

/** Brown board on two green posts under three bent rails; it faces the driver. */
function board(
  m: Street,
  fields: { list: Row[]; high: number; arrow?: number }[],
) {
  const wide = 3;
  const total = fields.reduce((sum, f) => sum + f.high, 0);
  const foot = 1.05;
  for (const x of [-wide / 2 - 0.09, wide / 2 + 0.09]) {
    m.box([x, 0, 0], [0.18, foot + total + 0.35, 0.18], GREEN);
    m.box([x, foot + total + 0.35, 0], [0.24, 0.06, 0.24], GREEN);
  }
  for (const k of [0, 0.13, 0.26])
    m.bar(
      Array.from({ length: 9 }, (_, i) => {
        const u = i / 8;
        return [
          (u - 0.5) * wide,
          foot + total + 0.08 + k + 0.22 * Math.sin(u * Math.PI),
          0,
        ] as [number, number, number];
      }),
      0.02,
      GREEN,
      4,
    );
  let y = foot + total;
  for (const { list, high, arrow } of fields) {
    y -= high;
    m.box([0, y + 0.015, 0], [wide, high - 0.03, 0.06], BROWN);
    const room = arrow === undefined ? wide : wide - 0.7;
    rows(
      m,
      [arrow === undefined ? 0 : 0.32, y + high / 2, 0.034],
      0,
      [room, high - 0.1],
      list,
    );
    if (arrow !== undefined)
      shape(m, "arrow", [-wide / 2 + 0.42, y + high / 2, 0.034], 0, {
        size: 0.5,
        color: WHITE,
        roll: arrow,
      });
  }
}

/** Shoreline Apartments and what lies behind them, before the last crossing. */
function housesBoard() {
  const m = new Street(160, 140);
  board(m, [
    {
      high: 2.35,
      list: [
        word("شقق الشورلاين 1-10", "right"),
        word("كلوب فيستا ماري", "right"),
        word("أوشيانا و تيارا ريزيدنسز", "right"),
        word("بالم فيوز (شرق & غرب)", "right"),
        word("مارينا ريزيدنسز", "right"),
        word("Shoreline Apartments 1-10", "left"),
        word("Club Vista Mare", "left"),
        word("Oceana & Tiara Residences", "left"),
        word("Palm Views (East & West)", "left"),
        word("Marina Residences", "left"),
      ],
    },
  ]);
  return m;
}
/** Three fields with arrows at the crossing before the mall. */
function mallBoard() {
  const m = new Street(160, 140);
  board(m, [
    {
      high: 1.05,
      arrow: Math.PI / 4,
      list: [
        word("أوشيانا و تيارا ريزيدنسز", "right"),
        word("مارينا ريزيدنسز شرق", "right"),
        word("Oceana & Tiara Residences", "left"),
        word("Marina Residences East", "left"),
      ],
    },
    {
      high: 0.6,
      arrow: 0,
      list: [word("بالم فيوز شرق", "right"), word("Palm Views East", "left")],
    },
    {
      high: 1.05,
      arrow: Math.PI,
      list: [
        word("ريزيدنسز شمال و جنوب", "right"),
        word("فندق فيرمونت النخلة", "right"),
        word("Residences (North and South)", "left"),
        word("Fairmont The Palm", "left"),
      ],
    },
  ]);
  return m;
}
/** The red board before every radar. */
function radar() {
  const m = new Street(160, 140);
  const red = paint("#b3202a", 0.25);
  for (const x of [-0.6, 0.6])
    m.box([x, 0, -0.05], [0.09, 4.1, 0.07], metal("#9aa0a2", 0.05));
  m.box([0, 1.9, 0], [2.1, 2.2, 0.05], red);
  const line = (words: string, high: number): Row => ({
    words,
    high,
    color: "#ffffff",
    weight: 700,
  });
  rows(
    m,
    [0, 3, 0.03],
    0,
    [2, 2.1],
    [
      line("انتبه", 0.2),
      line("الطريق مراقب", 0.22),
      line("بالرادار", 0.22),
      line("Road Controlled", 0.2),
      line("by Radar", 0.2),
    ],
  );
  return m;
}

const piece = (
  name: string,
  s: number,
  t: number,
  turn: number,
  build: () => Model,
): Site => ({
  name,
  at: world(s, t),
  build: () => {
    const g = moved(build(), [0, 0]);
    g.rotation.y = turn;
    return g;
  },
});
/** Boards look back at the driver, who goes towards the tip or away from it. */
const [OUT, IN] = [ALONG - Math.PI / 2, ALONG + Math.PI / 2];
export const shorelineStreet: Site[] = [
  ...(
    [
      [606, 636],
      [650, 712],
      [714, 776],
      [778, 842],
      [844, 908],
      [1348, 1382],
      [1396, 1458],
      [1460, 1522],
    ] as Point[]
  ).map(([a, b]) =>
    piece(
      "Middle of Shoreline Street",
      (a + b) / 2,
      middle((a + b) / 2),
      ALONG,
      () => strip(a, b),
    ),
  ),
  piece("Board on Shoreline Street", 1558, 212.4, OUT, housesBoard),
  piece("Board before Palm Jumeirah Mall", 1704, 224, OUT, mallBoard),
  piece("Radar board on Shoreline Street", 676, 232.5, OUT, radar),
  piece("Radar board on Palm Jumeirah Road", 1418, -58.5, IN, radar),
];
