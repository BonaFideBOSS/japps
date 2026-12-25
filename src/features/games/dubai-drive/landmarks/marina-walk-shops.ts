// The restaurants of Marinascape and Al Habtoor Tower on Marina Walk by name, in
// the order in which one passes them from the bridge (films of 2025 and 2026).
import { lamp, metal, paint } from "./coat";
import type { Point } from "./kit";
import { pieces } from "./marina-north-kit";
import { WALK } from "./marina-north-scape";
import { trimmed } from "./marina-walk-garden";
import { LEVEL, type Quay } from "./marina-walk-kit";
import { Bay, panelOf } from "./marina-walk-places";
import { clipped, flags } from "./marina-walk-skin";
import { shopFront } from "./shop-front";
import { potted } from "./street-green";
import { bulbs, heater, parasol, sofa, table } from "./street-kit";
import {
  aBoard,
  binGroup,
  letters,
  menuStand,
  namedParasol,
  notice,
  shape,
  signpost,
} from "./street-signs";

const bays = pieces(WALK, 6);
/** Fronts with a room behind the glass, in the bays from one to another. */
function fronts(
  b: Bay,
  from: number,
  to: number,
  trade: "cafe" | "restaurant" | "food" | "clothes" | "salon",
  {
    wood,
    wall,
    seed = 1,
  }: { wood?: string; wall?: string; seed?: number } = {},
) {
  for (let i = from; i <= to; i++) {
    const s = bays[i];
    const wide = Math.floor((s.w - 1.4) * 10) / 10;
    const n = Math.max(2, Math.round(wide / 1.6));
    b.wall(s, () =>
      shopFront(b.m, [0, 0, -0.19], 0, wide, {
        trade,
        high: 3.9,
        bay: wide / n,
        frame: "#8d9897",
        doors: [i % n],
        seed: seed + i,
        room: { ...(wood && { wood }), ...(wall && { wall }) },
      }),
    );
  }
}
/** Bulbs on a wire from the eaves to posts behind the hedge. */
function strings(b: Bay, from: number, to: number, d = 9.6) {
  for (let s = from; s < to; s += 7) {
    const [a, c] = [b.at(s, d), b.at(s + 5, 13.4)];
    bulbs(
      b.m,
      [
        [a[0], LEVEL + 3.6, a[1]],
        [c[0], LEVEL + 7.6, c[1]],
      ],
      { gap: 0.7 },
    );
  }
}

function mandala(b: Bay) {
  const { m } = b;
  b.hedge(1298, 1286);
  b.box(1283.6);
  b.hedge(1281, 1269);
  fronts(b, 24, 25, "cafe", { seed: 4 });
  panelOf(
    b,
    bays[24],
    "#5a9a35",
    [{ words: "مازة", high: 0.9, color: "#ffffff" }],
    { high: 2.4 },
  );
  for (const [i, words, high] of [
    [27, "drypSkin", 0.55],
    [28, "مجمع دريب سكن الطبي", 0.4],
  ] as const)
    b.wall(bays[i], () => {
      letters(m, words, [0, 7.4, -0.12], 0, {
        high,
        color: "#f7f8f7",
        light: "front",
      });
      if (i === 27)
        letters(m, "POLY CLINIC", [0, 6.8, -0.12], 0, {
          high: 0.2,
          color: "#f7f8f7",
          light: "front",
        });
    });
  b.seats([1297, 1284], [10.2, 16], {
    seed: 11,
    sets: [
      {
        seats: 4,
        chair: { kind: "metal", color: "#2f8a5a" },
        table: { shape: "round", color: "#e8e6e1" },
      },
    ],
    parasol: { wide: 2.8, color: "#efeadd" },
    shaded: 0.5,
  });
  // Violet cube with an arrow, a picture of a flamingo beside it.
  b.stand(1274, 13, () => {
    m.box([0, 0, 0], [3, 2.6, 2.6], paint("#5b2d8f", 0.35));
    letters(m, "AWESOME", [0, 1.95, 1.31], 0, {
      high: 0.36,
      wide: 2.4,
      font: "heavy",
    });
    letters(m, "PERSON", [0, 1.45, 1.31], 0, {
      high: 0.36,
      wide: 2.4,
      font: "heavy",
    });
    shape(m, "arrow", [0, 0.75, 1.31], 0, { size: 0.7, color: "#ffffff" });
  });
  aBoard(m, [...withY(b.at(1290, 8.2))], b.turn(1290), {
    rows: [{ words: "MANDALA", high: 0.12 }],
    art: 2,
  });
}
const withY = ([x, z]: Point): [number, number, number] => [x, LEVEL, z];

function amoroso(b: Bay) {
  const { m } = b;
  b.hedge(1264, 1249);
  b.box(1246.6);
  fronts(b, 20, 23, "restaurant", { wood: "#7a4a2c", seed: 9 });
  panelOf(b, bays[22], "#16171a", [
    { words: "Amoroso", high: 0.62, font: "script", color: "#f4f3ee" },
    { words: "RESTAURANT & CAFE", high: 0.17, color: "#d5362c" },
  ]);
  panelOf(b, bays[21], "#16171a", [
    { words: "اموروسو", high: 0.6, color: "#f4f3ee" },
    { words: "مطعم ومقهى", high: 0.26, color: "#d5362c" },
  ]);
  b.seats([1263, 1247], [9.9, 14.6], {
    seed: 5,
    sets: [
      {
        seats: 4,
        chair: { kind: "wood", color: "#9a6a3e" },
        table: { color: "#a97a4a", size: 0.8 },
      },
    ],
    parasol: {
      wide: 4,
      color: "#7d7168",
      stand: "arm",
      twice: true,
      high: 2.6,
    },
    shaded: 0.8,
  });
  strings(b, 1248, 1262);
  menuStand(m, withY(b.at(1246, 10.4)), b.turn(1246), {
    rows: [{ words: "MENU", high: 0.06 }],
  });
}

function shisheo(b: Bay) {
  const { m } = b;
  const teal = "#2fb8bb";
  b.hedge(1243.4, 1228);
  b.box(1225.6);
  fronts(b, 17, 19, "restaurant", { wall: "#e7e2d6", seed: 21 });
  panelOf(b, bays[17], teal, [
    { words: "SHISHEO", high: 0.62, font: "round", color: "#ffffff" },
  ]);
  panelOf(b, bays[18], teal, [
    { words: "شيشيو", high: 0.75, color: "#ffffff" },
  ]);
  // Neon arches behind the glass of the doors.
  for (const i of [17, 18])
    b.wall(bays[i], () => {
      for (const x of [-1.15, 0, 1.15])
        m.bar(
          Array.from({ length: 9 }, (_, k): [number, number, number] => {
            const a = (k / 8) * Math.PI;
            return [x + Math.cos(a) * 0.42, 1.5 + Math.sin(a) * 0.75, -0.02];
          }),
          0.022,
          lamp("#ffd9a8", 1),
          5,
        );
    });
  b.seats([1242.6, 1228.6], [9.9, 13], {
    seed: 7,
    sets: [
      {
        seats: 4,
        chair: { kind: "tub", color: "#ecebe5", pad: "#d8d4c8" },
        table: { color: "#f0efeb", size: 0.75 },
      },
    ],
    shaded: 0,
  });
  for (const s of [1240.6, 1236.8, 1233, 1229.2])
    b.stand(s, 12.4, () =>
      parasol(m, [0, 0, 0], 0, {
        wide: 3.7,
        high: 2.7,
        color: teal,
        stand: "arm",
      }),
    );
}

function nandos(b: Bay) {
  const { m } = b;
  b.hedge(1222, 1207);
  b.box(1204.4);
  fronts(b, 13, 16, "restaurant", {
    wood: "#8a3a22",
    wall: "#c9a57a",
    seed: 33,
  });
  b.wall(bays[14], () => {
    letters(m, "Nando's", [0, 7.5, -0.1], 0, {
      high: 0.8,
      font: "hand",
      bold: 0.1,
      deep: 0.1,
      light: "front",
    });
    letters(m, "FLAME-GRILLED PERI-PERI CHICKEN", [0, 6.6, -0.1], 0, {
      high: 0.17,
      wide: 4.2,
      light: "front",
    });
  });
  b.wall(bays[13], () =>
    letters(m, "ناندوز", [0, 7.4, -0.1], 0, {
      high: 0.9,
      deep: 0.1,
      light: "front",
    }),
  );
  // Rust-red bays with bands of white rope patterns.
  for (const i of [13, 15])
    b.wall(bays[i], () => {
      const w = bays[i].w - 1.4;
      m.box([0, 4.75, -0.16], [w, 1.1, 0.04], paint("#a03a24", 0.4));
      for (let k = 0; k < 7; k++)
        shape(m, "diamond", [(k - 3) * (w / 7.4), 5.3, -0.11], 0, {
          size: 0.44,
          color: "#f1e9da",
        });
    });
  const red = paint("#b3281f", 0.2);
  for (const s of [1219, 1214, 1209])
    b.stand(s, 9.95, () => {
      m.box([0, 0, 0], [2.4, 0.7, 0.45], red);
      m.box([0, 0.65, 0], [2.2, 0.42, 0.36], clipped("#5f8433"));
    });
  b.seats([1221.4, 1206.6], [10.2, 12.9], {
    seed: 13,
    sets: [
      {
        seats: 4,
        chair: { kind: "metal", color: "#c02a20" },
        table: { color: "#8a5a34", size: 0.75 },
      },
    ],
    shaded: 0,
  });
  for (const s of [1218.4, 1213.8, 1209.2])
    b.stand(s, 11.4, () =>
      namedParasol(m, [0, 0, 0], 0, { wide: 3, color: "#efe6cf" }, "Nando's"),
    );
}

function pergola(b: Bay) {
  const { m } = b;
  b.hedge(1202, 1187);
  b.box(1184.6);
  b.hedge(1182, 1167);
  fronts(b, 8, 12, "restaurant", { wall: "#efe9dc", seed: 41 });
  panelOf(
    b,
    bays[9],
    "#f3f1ec",
    [
      {
        words: "La Pergola",
        high: 0.8,
        font: "script",
        light: "neon",
        color: "#ff4f7d",
      },
    ],
    { high: 1.9 },
  );
  b.seats([1201, 1168], [9.9, 13], {
    seed: 17,
    sets: [
      {
        seats: 4,
        chair: { kind: "cane", color: "#b98a4e" },
        table: { cloth: "#cf4a43", size: 0.85 },
      },
    ],
    parasol: {
      wide: 4,
      color: "#efe7d4",
      twice: true,
      pole: "#8d9093",
      high: 2.5,
    },
    shaded: 0.55,
  });
  for (const s of [1200.6, 1186.4, 1168.4])
    potted(m, withY(b.at(s, 10.3)), { plant: "ball", wide: 0.55, high: 0.55 });
  strings(b, 1168, 1200);
}

function northern(b: Bay) {
  const { m } = b;
  for (const s of [1163, 1144, 1125]) {
    b.hedge(s, s - 15);
    b.box(s - 17);
  }
  fronts(b, 0, 7, "restaurant", { wood: "#6a4630", seed: 51 });
  panelOf(b, bays[5], "#23262a", [
    { words: "EUROPEAN BUTCHER", high: 0.36, font: "bold" },
    { words: "الجزار الأوروبي", high: 0.4 },
  ]);
  panelOf(b, bays[4], "#1c4f9e", [
    { words: "MAMA", high: 0.62, font: "heavy" },
  ]);
  panelOf(b, bays[3], "#15161a", [
    { words: "CASA DEL BENE", high: 0.42, font: "bold", color: "#d23a31" },
    { words: "RESTAURANT & CAFE", high: 0.2, color: "#4fae5a" },
  ]);
  panelOf(b, bays[2], "#15161a", [
    { words: "كازا دل بيني", high: 0.55, color: "#4fae5a" },
  ]);
  panelOf(b, bays[0], "#141416", [
    {
      words: "Lilyan",
      high: 0.75,
      font: "script",
      color: "#ffc93a",
      light: "front",
    },
  ]);
  b.seats([1161, 1108], [9.9, 12.6], {
    seed: 23,
    sets: [
      {
        seats: 4,
        share: 2,
        chair: { kind: "wood", color: "#8a5c36", pad: "#2aa3a5" },
        table: { shape: "long", long: 1.8, color: "#9a6b40" },
      },
      {
        seats: 4,
        chair: { kind: "tub", color: "#6a4a34" },
        table: { size: 0.8 },
      },
    ],
    parasol: { wide: 3.4, color: "#e2cda4", high: 2.5 },
    shaded: 0.35,
  });
  for (const s of [1158, 1136, 1118]) heater(m, withY(b.at(s, 12.4)));
  strings(b, 1110, 1160);
  // Two boards over a desk with four flaps: here one sorts one's rubbish.
  recycling(b, 1108.5, 6.1);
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
    withY(b.at(1086, 7.2)),
    b.turn(1086) + 1.2,
    { post: 1.9 },
  );
}

/** Grey desk with a slanting front, words in blue, a dark blue wave below. */
export function recycling(b: Bay, s: number, d: number) {
  b.stand(s, d, () => {
    binGroup(b.m, [0, 0, 0], 0, {
      name: "RECYCLING STATION",
      body: "#98a0a6",
      ink: "#1d3f9a",
      high: 1.4,
      deep: 0.7,
      wide: 0.47,
      parts: [
        {
          color: "#d2323f",
          words: "Plastic",
          arabic: "بلاستيك",
          sign: "bottle",
        },
        { color: "#7d8a99", words: "Cans", arabic: "علب", sign: "cup" },
        { color: "#22b7cf", words: "Paper", arabic: "ورق", sign: "square" },
        { color: "#2f8f58", words: "Glass", arabic: "زجاج", sign: "recycle" },
      ],
    });
  });
}

/** Al Habtoor Tower: a supermarket at the corner, then Stefano's. */
function corner(b: Bay) {
  const { m } = b;
  const [x, z] = b.near([799.6, -611.9]);
  const turn = Math.atan2(-0.36, -0.93);
  m.at(x, LEVEL, z, turn, () => {
    m.box([0, 3.9, 0.7], [4, 1.5, 0.35], paint("#f4f5f1", 0.8));
    letters(m, "SUPERMARKET", [0, 4.4, 0.89], 0, {
      high: 0.34,
      wide: 3.2,
      font: "bold",
      color: "#1c8a4c",
    });
    letters(m, "سوبرماركت", [0, 4.95, 0.89], 0, {
      high: 0.36,
      color: "#1c8a4c",
    });
  });
  // A curved wall of split sandstone with a red lid holds the terrace.
  const wall = b.line(1096, 1077, 9.4);
  trimmed(m, wall, LEVEL, {
    wide: 0.42,
    high: 0.95,
    finish: flags("#d2ba92", "#86725a", 0.34, 0.09, 0.4),
  });
  trimmed(m, wall, LEVEL + 0.95, {
    wide: 0.46,
    high: 0.07,
    finish: flags("#7d4a40", "#3a2421", 1.2, 0.6, 0.35),
  });
  for (const s of [1095, 1090, 1085, 1080])
    b.stand(s, 10.1, () =>
      potted(m, [0, 0, 0], { plant: "bush", wide: 0.6, high: 0.7 }),
    );
  b.seats([1095.6, 1078], [10.2, 13.6], {
    seed: 29,
    sets: [
      {
        seats: 4,
        share: 2,
        chair: { kind: "tub", color: "#3b2f2a", pad: "#d6457c" },
        table: { color: "#4a3a30", size: 0.8 },
      },
      { sofa: { color: "#3b2f2a", pad: "#d6457c", pillows: ["#f0d23c"] } },
    ],
    shaded: 0,
  });
  const [u, v] = b.near([809.4, -615.2]);
  m.at(u, LEVEL, v, Math.atan2(0.2, -0.98), () => {
    m.box([1.5, 3.4, 0.5], [7.4, 0.95, 0.3], paint("#f2dfa3", 0.7));
    letters(m, "Stefano's", [1.5, 3.88, 0.66], 0, {
      high: 0.52,
      font: "script",
      bold: 0.08,
      color: "#c02a26",
      light: "front",
    });
    // Ice cream as tall as a man.
    m.bar(
      [
        [-3.2, 0, 1.4],
        [-3.2, 1, 1.4],
      ],
      0.12,
      paint("#c98a44", 0.2),
      10,
      0.34,
    );
    for (const [y, r, hex] of [
      [1.2, 0.36, "#5a3524"],
      [1.6, 0.29, "#f0e7d6"],
      [1.95, 0.2, "#5a3524"],
    ] as const)
      m.bar(
        [
          [-3.2, y - r * 0.6, 1.4],
          [-3.2, y + r * 0.6, 1.4],
        ],
        r,
        paint(hex, 0.2),
        12,
        r * 0.7,
      );
  });
  signpost(m, withY(b.at(1087.5, 5.6)), [
    {
      words: "Marina Diamond 1, 3-6",
      arabic: "مارينا دايموند 1، 3-6",
      way: 1.7,
    },
    { words: "Marina View Hotel", arabic: "فندق مارينا فيو", way: 1.7 },
    { words: "Dubai Marina Towers", arabic: "دبي مارينا تاورز", way: -1.4 },
    {
      words: "Marriott Harbour Hotel",
      arabic: "فندق ماريوت هاربور",
      way: -1.4,
    },
    { words: "Princess Tower", arabic: "برنسس تاور", way: -1.4 },
  ]);
}

/** A long sofa and a low table outside a door. */
export function lounge(b: Bay, s: number, d: number, pad: string) {
  b.stand(s, d, () => {
    sofa(b.m, [0, 0, -0.9], 0, { long: 1.9, pad });
    table(b.m, [0, 0, 0.1], 0, { high: 0.4, size: 0.6, shape: "round" });
  });
}
export const RAIL = metal("#b4babb", 0.15);

export const eastShops: [mid: number, build: (b: Bay) => void][] = [
  [1284, mandala],
  [1256, amoroso],
  [1235, shisheo],
  [1213, nandos],
  [1184, pergola],
  [1135, northern],
  [1087, corner],
];

export const shopsOf =
  (quay: Quay, mid: number, build: (b: Bay) => void) => () => {
    const b = new Bay(quay, mid);
    build(b);
    return b.build();
  };
