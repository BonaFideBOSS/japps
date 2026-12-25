// The Walk before the southern houses of Rimal: paving from the walls to the kerb,
// posts with flat heads and bulbs between them, the row of kiosks at the kerb, the
// terraces of the grill, the coffee house, Old Tbilisi and Salva. What stands here, and
// in which order, comes from a walk along the street.
import { planks } from "./blue-skin";
import { fabric, paint, stone, type Vec, weave } from "./coat";
import { LOOP, PAVED } from "./jbr-paving";
import { BRIDGE_END, ROWS } from "./jbr-rimal";
import { field, PAVE, Stage, spread } from "./jbr-stage";
import type { Point } from "./kit";
import { hedge, planter, pot, potted, tree } from "./street-green";
import {
  bench,
  bin,
  bulbs,
  edgeOf,
  type KioskLook,
  kiosk,
  lampPost,
  parasol,
  terrace,
} from "./street-kit";
import {
  aBoard,
  featherFlag,
  type LetterLook,
  letters,
  notice,
  roundSign,
  trafficSign,
} from "./street-signs";

/** Slabs in dark grey, sand and rose, their long side along the houses. */
export const slabs = planks("#a4907c", "#5f6067", 0.62, 0.31, {
  turn: 0.73,
  glow: 0.6,
});
export const terracotta = "#a86046";

const MIDDLE: Point = [-690, 140];
/** Kerb of the road, from The Bridge to the hotel, seen from the road. */
const KERB: [Point, Point] = (() => {
  const [a, b] = ROWS[2];
  const [x, z] = [(b[0] - a[0]) / 100, (b[1] - a[1]) / 100];
  const foot = (t: number): Point => [
    BRIDGE_END[0] + x * t - z * 36.6,
    BRIDGE_END[1] + z * t + x * 36.6,
  ];
  return [foot(0), foot(100)];
})();

/** A kiosk with its name on the front and on both ends. */
export function named(
  s: Stage,
  at: Vec,
  look: KioskLook,
  names: [words: string, x: number, LetterLook][],
  ends = true,
) {
  const { m } = s;
  kiosk(m, at, 0, look);
  m.at(...at, 0, () => {
    const front = edgeOf(look, 0);
    for (const [words, x, style] of names)
      letters(m, words, [x, front.at[1], front.at[2]], 0, style);
    if (!ends) return;
    for (const side of [1, 3] as const) {
      const e = edgeOf(look, side);
      const [words, , style] = names[0];
      letters(m, words, e.at, e.turn, {
        ...style,
        wide: style.wide && Math.min(style.wide, e.wide * 0.88),
      });
    }
  });
}

/** Post of The Walk; every third one forbids scooters. */
export function post(s: Stage, x: number, z: number, turn: number, i = 0) {
  lampPost(s.m, [x, 0, z], turn, "walk", { high: 7 });
  if (i % 3 === 1)
    notice(s.m, "scooters", [x, 2, z + 0.13 * Math.cos(turn)], turn, {
      scale: 1.3,
    });
}

/** Flag of the country, hanging down from a dark post. */
export function flag(s: Stage, x: number, z: number) {
  const { m } = s;
  m.at(x, 0, z, 0, () => {
    m.box([0, 0, 0], [0.16, 4.3, 0.16], paint("#1b1c1e", 0.1));
    const strip = (x0: number, x1: number, y0: number, y1: number, c: string) =>
      m.box([(x0 + x1) / 2, y0, 0], [x1 - x0, y1 - y0, 0.03], fabric(c, 0.3));
    strip(0.1, 0.72, 3.4, 4.2, "#c1272d");
    strip(0.1, 0.31, 1.3, 3.4, "#17181a");
    strip(0.31, 0.51, 1.3, 3.4, "#f2f1ed");
    strip(0.51, 0.72, 1.3, 3.4, "#1d7a43");
  });
}

/** Clay pots and boxes with shrubs along the edge of a terrace. */
export function clayRow(s: Stage, x0: number, x1: number, z: number, seed = 1) {
  const { m } = s;
  let x = x0 + 0.4;
  for (let i = seed; x < x1 - 0.3; i++) {
    if (i % 4 === 2) {
      planter(m, [x + 0.5, 0, z], 0, {
        long: 1.5,
        deep: 0.5,
        high: 0.5,
        color: terracotta,
        made: "clay",
        plants: ["bush"],
        tall: 0.6,
        seed: i,
      });
      x += 1.75;
    } else {
      potted(m, [x, 0, z + (i % 2) * 0.12], {
        shape: i % 3 ? "drum" : "egg",
        wide: 0.55 + (i % 3) * 0.08,
        high: 0.5 + (i % 2) * 0.16,
        color: i % 5 ? terracotta : "#8f4f3a",
        made: "clay",
        plant: i % 5 === 3 ? "flowers" : "bush",
        grows: {
          high: 0.65 + (i % 3) * 0.12,
          petals: ["red", "magenta"],
          seed: i,
        },
      });
      x += 0.86;
    }
  }
}

/** The ground: slabs, and the green island in the turning loop. */
function ground(s: Stage) {
  for (const ring of PAVED.rimal) s.pave(ring, slabs);
  const { m } = s;
  const ring = LOOP.map((q) => s.p(q));
  const [cx, cz] = [0, 1].map(
    (k) => ring.reduce((n, q) => n + q[k], 0) / ring.length,
  );
  const inner = (f: number) =>
    ring.map(([x, z]): Point => [cx + (x - cx) * f, cz + (z - cz) * f]);
  m.solid(ring, 0, 0.3, stone("#8b8a86", 0.1), stone("#8b8a86", 0.1));
  hedge(m, [...inner(0.82), inner(0.82)[0]], 0.3, { wide: 1, high: 0.8 });
  // Name plates of the quarter keep cars out of the walk below The Bridge.
  for (const [spot, to] of [
    [[-635.4, 92.2], 222],
    [[-637.8, 89.4], 222],
  ] as [Point, number][])
    s.at(spot, to, () => {
      m.box([0, 0, 0], [2.3, 0.8, 0.42], paint("#4a3a46", 0.2));
      letters(m, "JBR", [0.45, 0.42, 0.21], 0, {
        high: 0.34,
        color: "#eceae6",
      });
    });
  trafficSign(m, "yield", [...withY(s.p([-642.9, 90.6]))], 0.7, { high: 2.2 });
}
const withY = ([x, z]: Point): Vec => [x, PAVE, z];

/** Posts, bulbs, flags and seats along the road. */
function kerb(s: Stage) {
  const { m } = s;
  s.on(...KERB, () => {
    const posts = [44, 58, 72, 86, 100, 114, 127];
    // Heads look to the houses on this side, and across the road on the other.
    posts.forEach((x, i) => {
      post(s, x, -1.3, Math.PI, i);
      post(s, x + 4, 8.4, 0, i + 1);
    });
    const high = 6.5;
    posts.slice(1).forEach((x, i) => {
      const from = posts[i];
      bulbs(
        m,
        [
          [from, high, -1.3],
          [x, high, -1.3],
        ],
        { gap: 1.1 },
      );
      if (i % 2) return;
      bulbs(
        m,
        [
          [from, high, -1.3],
          [from + 4, high, 8.4],
          [x, high, -1.3],
        ],
        { gap: 1.1 },
      );
    });
    for (const x of [51, 65, 79, 93, 107, 121]) flag(s, x, -1.6);
    for (const [x, turn] of [
      [47.5, 0],
      [68.6, 0],
      [89.5, 0],
      [104, 0],
    ])
      bench(m, [x, 0, -2.2], turn + Math.PI, {
        kind: "slats",
        long: 2,
        back: true,
        color: "#3a3632",
      });
    for (const x of [55, 76, 97, 111])
      bin(m, [x, 0, -1.9], 0, { kind: "slats", color: "#5f4030" });
    // Stone seats and blocks on the side of the sea.
    for (const x of [22, 34, 46, 58, 118, 130]) {
      bench(m, [x, 0, 9.6], 0, {
        kind: "ledge",
        long: 2.2,
        deep: 0.5,
        color: "#8f9092",
        foot: "#77787a",
      });
      m.box([x + 2, 0, 9.6], [0.5, 0.95, 0.5], stone("#85868a", 0.1));
    }
    for (const x of [30, 61])
      m.at(x, 0, 10.4, 0, () => {
        m.box([0, 0, 0], [0.9, 0.6, 0.9], paint("#232527", 0.1));
        featherFlag(m, [0, 0.6, 0], 0, {
          high: 5.4,
          color: "#3b3f8f",
          words: "THE BEACH JBR",
          ink: "#e9e6f2",
        });
      });
  });
}

/** The row of kiosks between the terraces and the kerb. */
function stands(s: Stage) {
  const { m } = s;
  const white = "#f4f2ec";
  s.on(...KERB, () => {
    const z = -6.6;
    named(
      s,
      [47.4, 0, z],
      {
        size: [5.4, 3.1, 2.8],
        wall: "panels",
        color: "#53575a",
        edge: "#43474a",
        rim: 0.75,
        glow: "",
        cases: [
          { w: 2.4, h: 1.35, y: 0.95, x: 0.9 },
          { side: 2, w: 3.2, h: 1.5, y: 0.8 },
          { side: 1, w: 1.5, h: 1.35, y: 0.95 },
        ],
      },
      [
        [
          "BENO",
          -1.2,
          { high: 0.42, color: white, light: "front", deep: 0.04 },
        ],
      ],
    );
    const cups: KioskLook = {
      size: [4.6, 2.8, 2.6],
      wall: "panels",
      color: "#8b8781",
      edge: "#6b6762",
      glow: "",
      cases: [
        { w: 2.2, h: 1.25, y: 0.95, x: 0.4 },
        { side: 2, w: 2.6, h: 1.3, y: 0.95 },
        { side: 3, w: 0.95, h: 2.1, y: 0.1, fill: "door" },
      ],
    };
    kiosk(m, [55.6, 0, z], 0, cups);
    for (const e of [1, -1])
      roundSign(m, [55.6 + e * 1.7, 2.62, z + e * 1.36], e > 0 ? 0 : Math.PI, {
        r: 0.25,
        color: "#f2c21a",
        rim: "#2a2b2c",
      });
    kiosk(m, [62.6, 0, z], 0, {
      size: [3.8, 2.7, 2.5],
      color: "#7a5340",
      edge: "#8c877f",
      cases: [
        { w: 1.7, h: 1.15, y: 0.95, x: -0.5 },
        { side: 2, w: 2, h: 1.15, y: 0.95 },
      ],
    });
    named(
      s,
      [70, 0, z],
      {
        size: [4.2, 2.8, 2.6],
        color: "#a98c5c",
        edge: "#9b8258",
        cases: [
          {
            w: 1.5,
            h: 1.3,
            y: 0.85,
            x: -1.1,
            goods: ["#c08a4a", 0.14, 0.1, 0.9],
          },
          {
            w: 1.3,
            h: 1.1,
            y: 0.95,
            x: 1.1,
            goods: ["#7a4f9a", 0.12, 0.09, 1],
          },
          {
            side: 2,
            w: 2.8,
            h: 1.3,
            y: 0.85,
            goods: ["#c08a4a", 0.13, 0.09, 0.9],
          },
          { side: 1, w: 1.5, h: 1.2, y: 0.9, goods: ["#d0a34a", 0.13, 0.1, 1] },
        ],
      },
      [
        ["Silverbob", -1, { high: 0.17, color: white, deep: 0.02 }],
        ["سيلفر بوب", 1, { high: 0.17, color: white, deep: 0.02 }],
      ],
    );
    kiosk(m, [77.6, 0, z], 0, {
      size: [5, 2.9, 2.6],
      color: "#8f8a80",
      edge: "#8a857c",
      cases: [
        { side: 0, w: 4, h: 2, y: 0.5, goods: ["#c4452f", 0.62, 0.62, 1] },
        { side: 2, w: 2.6, h: 1.4, y: 0.9, goods: ["#2f6fb0", 0.5, 0.5, 1] },
      ],
    });
    named(
      s,
      [85.4, 0, z],
      {
        size: [4.4, 2.9, 2.6],
        color: "#8d7c68",
        edge: "#8a8176",
        cases: [
          { w: 1.8, h: 2.1, y: 0.1, x: -0.9, fill: "door" },
          { side: 2, w: 2.8, h: 1.4, y: 0.9, goods: ["#3f7f6a", 0.3, 0.6, 1] },
        ],
      },
      [["الأميرة الشرقية", 0, { high: 0.19, color: white, deep: 0.02 }]],
      false,
    );
    m.box([86.8, 0.75, z + 1.34], [1.1, 1.15, 0.06], paint("#79c9cf", 0.9));
    named(
      s,
      [93.4, 0, z],
      {
        size: [4, 2.8, 2.6],
        color: "#a5907a",
        edge: "#a08d7a",
        wall: "panels",
        cases: [
          {
            w: 2.6,
            h: 1.6,
            y: 0.6,
            x: -0.3,
            goods: ["#c98f4f", 0.12, 0.1, 0.7],
          },
          {
            side: 2,
            w: 2.8,
            h: 1.5,
            y: 0.7,
            goods: ["#c98f4f", 0.12, 0.1, 0.7],
          },
        ],
      },
      [["جراند بالاس", -0.2, { high: 0.2, color: white, deep: 0.02 }]],
      false,
    );
    named(
      s,
      [101.2, 0, z],
      {
        size: [6.4, 2.9, 2.7],
        wall: "panels",
        color: "#b39d86",
        edge: "#a58f7a",
        cases: [
          { w: 1.6, h: 1, y: 1.05, x: 0.4 },
          { w: 1.4, h: 1, y: 1.05, x: 2.2 },
          { side: 2, w: 3.4, h: 1.2, y: 0.95 },
        ],
      },
      [["CRAVIN'", 1.2, { high: 0.24, color: white, deep: 0.02 }]],
      false,
    );
    kiosk(m, [110, 0, z], 0, {
      size: [3.8, 2.8, 2.6],
      color: "#8a6549",
      edge: "#8f877c",
    });
    named(
      s,
      [117.4, 0, z],
      {
        size: [3.4, 2.8, 2.6],
        color: "#97826a",
        edge: "#e6c21f",
        cases: [
          { w: 1.8, h: 1.2, y: 0.95 },
          { side: 2, w: 1.8, h: 1.2, y: 0.95 },
        ],
      },
      [["حلويات", 0, { high: 0.2, color: "#2a2620" }]],
      false,
    );
  });
  // Perfumes beside the terrace, and tickets for boats before The Bridge.
  s.on(...ROWS[1], () => {
    named(
      s,
      [46.4, 0, 13.4],
      {
        size: [3.6, 2.9, 2.6],
        color: "#8d7455",
        edge: "#b3a184",
        cases: [
          { side: 2, w: 1.1, h: 2.2, y: 0.1, fill: "door" },
          {
            side: 1,
            w: 1.4,
            h: 1.4,
            y: 0.9,
            goods: ["#caa45c", 0.08, 0.16, 0.6],
          },
          { w: 2, h: 1.3, y: 0.9, goods: ["#caa45c", 0.08, 0.16, 0.6] },
        ],
      },
      [
        [
          "SEHR PARIS PERFUMES",
          0,
          { high: 0.17, color: "#d9b25f", metal: true, deep: 0.03, wide: 3 },
        ],
      ],
    );
    m.at(14.6, 0, 7.6, 0, () => {
      kiosk(m, [0, 0, 0], 0, {
        size: [2.6, 3, 2.4],
        wall: "panels",
        color: "#c9c6c0",
        edge: "#cfccc6",
        rim: 0.5,
        cases: [
          { side: 1, w: 1.3, h: 2.2, y: 0.1, fill: "door", x: -0.4 },
          {
            side: 3,
            w: 1.7,
            h: 1.5,
            y: 0.9,
            goods: ["#3f8fc0", 0.45, 0.4, 0.8],
          },
          { w: 1.2, h: 1.6, y: 0.8, x: 0.5 },
        ],
      });
      for (let i = 0; i < 9; i++)
        m.box(
          [-1.24 + i * 0.13, 0.1, 1.26],
          [0.07, 2.38, 0.07],
          paint("#a87f5f", 0.2),
        );
      letters(m, "REDSEA", [0.1, 2.68, 1.25], 0, {
        high: 0.24,
        color: "#8f8f90",
        metal: true,
        deep: 0.04,
      });
      letters(m, "REDSEA", [1.34, 2.68, 0], Math.PI / 2, {
        high: 0.24,
        color: "#8f8f90",
        metal: true,
        deep: 0.04,
      });
    });
  });
}

/** Parasol of cream cloth on a timber arm. */
const arm = {
  wide: 3.3,
  high: 2.45,
  color: "#ece6d9",
  stand: "arm",
  pole: "#7c4a2d",
  foot: "cross",
} as const;

/** Terraces from The Bridge to Salva. */
function terraces(s: Stage) {
  const { m } = s;
  s.on(...ROWS[0], () => {
    // The grill: black frames with wire and leaves over boxes in burnt orange.
    terrace(m, field(5.4, 13.9, 1, 5.7), {
      seed: 11,
      sets: [
        {
          seats: 4,
          chair: { kind: "wood", color: "#4a3527", pad: "#2c2a28" },
          table: { shape: "square", size: 0.8, color: "#5a3f2c", laid: 2 },
        },
      ],
      parasol: { ...arm, color: "#3b2f28", pole: "#2a2726" },
      shaded: 0.7,
    });
    for (const x of spread(6.4, 13, 4)) {
      planter(m, [x, 0, 6.2], 0, {
        long: 1.9,
        deep: 0.42,
        high: 0.5,
        color: "#a8562c",
        made: "metal",
        hedge: 0.75,
        green: "ficus",
      });
      m.box([x, 0, 6.42], [1.96, 1.3, 0.03], weave("#262726", "#5d7a3c", 0.12));
    }
    for (const x of [5.8, 9.6])
      parasol(m, [x, 0, 5], 0.3, {
        wide: 3,
        high: 2.6,
        color: "#1f6b43",
        closed: true,
        foot: "drum",
      });
    for (const x of [2.2, 4.2])
      planter(m, [x, 0, 4.6], 0, {
        long: 1.4,
        deep: 0.6,
        high: 0.6,
        color: "#d6cdbd",
        made: "stone",
        hedge: 0.4,
        green: "lime",
      });
  });
  s.on(...ROWS[1], () => {
    terrace(m, field(15.4, 26.4, 1.1, 6.2), {
      seed: 5,
      keep: [field(17.8, 20.4, 0.8, 3)],
      sets: [
        {
          seats: 2,
          share: 2,
          chair: { kind: "wood", color: "#3e2f25" },
          table: { shape: "round", size: 0.7, color: "#4a382b", laid: 3 },
        },
        { sofa: { long: 1.6, color: "#6d543f", pad: "#cfc7b8" } },
      ],
      parasol: arm,
      shaded: 0.75,
    });
    // Black folding screens before the door of the coffee house.
    for (const [x, t] of [
      [16.7, 0.35],
      [17.7, -0.35],
      [20.6, 0.35],
    ])
      m.box([x, 0, 3.4], [1.1, 1.7, 0.05], paint("#26282a", 0.1), t);
    clayRow(s, 15, 26.6, 6.8, 2);
    // Old Tbilisi: timber tables, a red carpet to the door between potted trees.
    terrace(m, field(28, 59.6, 1.1, 6.6), {
      seed: 8,
      keep: [field(51.2, 54.8, 0, 9)],
      sets: [
        {
          seats: 4,
          share: 3,
          chair: { kind: "wood", color: "#6b4c35", pad: "#b9ab97" },
          table: { shape: "square", size: 0.85, color: "#7d5a3d", laid: 5 },
        },
        { sofa: { long: 1.9, color: "#8a6a4c", pad: "#d8cfbe" }, share: 1 },
      ],
      parasol: arm,
      shaded: 0.8,
    });
    clayRow(s, 27.4, 50.8, 7.1, 4);
    clayRow(s, 55.2, 60, 7.1, 7);
    m.box([53, 0, 4.4], [2.4, 0.012, 4.6], weave("#8a2536", "#c9a06a", 0.3));
    for (const [x, z] of [
      [51, 5.4],
      [55, 5.4],
      [40.4, 7.3],
      [31, 7.2],
    ]) {
      pot(m, [x, 0, z], {
        shape: "egg",
        wide: 0.8,
        high: 0.75,
        color: "#efece4",
        made: "paint",
      });
      tree(m, [x, 0.7, z], "round", { high: 3.2, wide: 1.7 });
    }
    // Weathered doors with carving stand as screens at the end of the terrace.
    for (const x of [28.7, 30.8])
      m.at(x, 0, 7.5, 0.06, () => {
        m.box(
          [0, 0.12, 0],
          [1.9, 1.05, 0.06],
          weave("#cfcabd", "#7c776c", 0.16),
        );
        m.box([0, 1.17, 0], [2.06, 0.08, 0.14], paint("#bdb7a9", 0.1));
        for (const e of [-1, 1])
          m.box([e * 0.98, 0, 0], [0.1, 1.2, 0.16], paint("#bdb7a9", 0.1));
      });
  });
  s.on(...ROWS[2], () => {
    terrace(m, field(60.9, 67.4, 1.2, 6.4), {
      seed: 9,
      sets: [
        {
          seats: 4,
          chair: { kind: "wood", color: "#5a4030", pad: "#cbbda6" },
          table: { shape: "square", size: 0.85, color: "#6b4c35", laid: 3 },
        },
      ],
      parasol: arm,
      shaded: 0.8,
    });
    clayRow(s, 60.6, 67.6, 7, 3);
    m.box([67.8, 0, 2.6], [0.12, 0.9, 2.6], paint("#2f5a34", 0.2));
    for (const x of [96, 100.6, 106.2]) {
      parasol(m, [x, 0, 3], 0.4, {
        wide: 3,
        color: "#f0ede6",
        closed: true,
        foot: "cross",
      });
      potted(m, [x + 1.8, 0, 1], {
        shape: "cube",
        wide: 0.6,
        high: 0.6,
        color: "#2b2c2d",
        made: "metal",
        plant: "ball",
      });
    }
    aBoard(m, [112, 0, 3.4], 0.3, { art: 3 });
  });
}

/** Where the scene stands in the plan. */
export const street = new Stage(MIDDLE).place;
export function southernWalk() {
  const s = new Stage(MIDDLE);
  ground(s);
  kerb(s);
  stands(s);
  terraces(s);
  return s.build();
}
