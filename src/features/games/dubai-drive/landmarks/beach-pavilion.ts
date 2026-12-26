// The southern end of The Beach: a dark wall with drawings in white and green along the
// promenade, a hedge in flower on top of it, stairs through it, and above them the
// Pavilion, six restaurants on two storeys in white blocks and brown steel frames.
import {
  bank,
  facing,
  greyBoards,
  guard,
  ink,
  pergola,
  shore,
  slats,
  stepsOf,
  terraceOf,
  umber,
  WALK,
} from "./beach-kit";
import { fabric, lamp, paint, type Vec } from "./coat";
import { field, Stage } from "./jbr-stage";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { shopFront } from "./shop-front";
import { flowerBed, planter } from "./street-green";
import { litEdge, near, parasol, rod, terrace } from "./street-kit";
import { board, letters, roundSign, type Shape, shape } from "./street-signs";

const MIDDLE: Point = [-965, 300];
/** Height of the ground behind the wall. */
const UP = 1.5;
const [FROM, GAP, REST, TO] = [492, 562, 567.4, 592];
const EDGE = 6.6;
const anthracite = paint("#3b3d40", 0.35);
const white = paint("#e9e6e0", 0.45);

/** The painted wall between two places, with drawings `every` few metres. */
function drawings(s: Stage) {
  const { m } = s;
  const things: [Shape, number][] = [
    ["wave", 1.3],
    ["pizza", 1.05],
    ["leaf", 0.9],
    ["bottle", 1.2],
    ["cup", 0.95],
    ["fish", 1.1],
    ["leaf", 0.8],
    ["burger", 1],
    ["wave", 1.4],
    ["fork", 1.05],
    ["pizza", 0.95],
    ["cone", 1.1],
  ];
  const step = 4;
  for (let a = FROM; a < TO - 0.1; a += step) {
    if (a > GAP - 1 && a < REST) continue;
    const b = Math.min(a + step, a < GAP ? GAP : TO);
    s.on(bank(a, EDGE - 0.02), bank(b, EDGE - 0.02), (l) => {
      m.box([l / 2, 0, 0], [l + 0.02, UP + 0.12, 0.16], anthracite);
      const k = Math.round((a - FROM) / step);
      // Fine lines run on from field to field like waves.
      if (k % 4 === 0)
        near(m, () => {
          for (let q = 0; q < 5; q++)
            rod(
              m,
              Array.from(
                { length: 13 },
                (_, i): Vec => [
                  (i / 12) * l,
                  0.35 + q * 0.17 + 0.16 * Math.sin((i / 12) * 5 + q * 0.5 + k),
                  0.095,
                ],
              ),
              0.012,
              paint("#e8e8e4", 0.6),
              3,
            );
        });
      else
        for (const e of [0.27, 0.73]) {
          const [name, size] =
            things[(k * 2 + (e > 0.5 ? 1 : 0)) % things.length];
          shape(m, name, [l * e, 0.82 + (k % 2) * 0.08, 0.09], 0, {
            size,
            color: (k + (e > 0.5 ? 1 : 0)) % 3 === 0 ? "#4fbf62" : "#eeeeea",
            roll: ((k * 5) % 7) * 0.08 - 0.24,
          });
        }
    });
  }
  const names: [number, string[], number][] = [
    [
      498,
      [
        "EATALY",
        "HURRICANE'S GRILL & BAR",
        "LA MEZCALERIA",
        "CLAW BBQ",
        "BABUSHKA",
        "MU-KII PAN ASIAN TAPAS",
      ],
      0.13,
    ],
    [504.5, ["EATALY"], 0.34],
    [512, ["Pavilion", "AT THE BEACH"], 0.3],
    [522.5, ["HURRICANE'S", "GRILL & BAR"], 0.24],
    [535, ["BABUSHKA"], 0.3],
    [546, ["MU-KII", "PAN ASIAN TAPAS"], 0.26],
    [556.5, ["LA MEZ", "CALERIA"], 0.3],
  ];
  for (const [a, words, high] of names) {
    const [x, z] = s.p(bank(a, EDGE - 0.15));
    m.at(x, 0.95, z, facing(a), () =>
      board(m, [0, 0, 0], 0, {
        w: words.length > 3 ? 2.6 : 2.3,
        h: words.length > 3 ? 1.25 : 0.95,
        deep: 0.05,
        color: "#1b1c1e",
        rows: words.map((q, i) => ({
          words: q,
          high: i && words.length < 3 ? high * 0.6 : high,
          font: q === "Pavilion" ? ("script" as const) : ("sans" as const),
          light: "front" as const,
        })),
      }),
    );
  }
}

/** Raised ground, the hedge along its edge, and the stairs through the wall. */
function ground(s: Stage) {
  const { m } = s;
  terraceOf(
    s,
    [FROM, GAP],
    EDGE,
    [
      [-989.6, 319],
      [-986, 334.5],
      [-948, 294],
      [-947, 288.6],
      [-934, 273],
    ],
    UP,
  );
  terraceOf(
    s,
    [REST, TO],
    EDGE,
    [
      [-1001, 343],
      [-994, 347],
      [-985, 336],
    ],
    UP,
  );
  terraceOf(
    s,
    [GAP, REST],
    10.3,
    [
      [-992, 336],
      [-984, 326],
    ],
    UP,
  );
  stepsOf(s, [GAP, REST], 10.3, UP, 10, 0.37, [
    GAP + 0.3,
    (GAP + REST) / 2,
    REST - 0.3,
  ]);
  for (const [a, b] of [
    [FROM, GAP - 0.4],
    [REST + 0.4, TO],
  ]) {
    const ring = [...shore(a, b, EDGE + 0.2, 4), ...shore(b, a, EDGE + 1.5, 4)];
    flowerBed(
      m,
      ring.map((q) => s.p(q)),
      UP,
      {
        high: 0.75,
        petals: ["pink", "white"],
        bloom: 0.16,
        green: "ficus",
        seed: a,
      },
    );
    litEdge(
      m,
      shore(a, b, EDGE + 0.12, 4).map((q): Vec => {
        const [x, z] = s.p(q);
        return [x, UP + 0.02, z];
      }),
      { light: "#ffcf7a" },
    );
  }
  // Pillar with the names beside the stairs.
  const [x, z] = s.p(bank(GAP - 1.4, EDGE - 0.7));
  m.at(x, WALK, z, facing(GAP), () =>
    board(m, [0, 1.2, 0.12], 0, {
      w: 0.9,
      h: 2.4,
      deep: 0.24,
      color: "#17181a",
      rows: [
        { words: "Pavilion", high: 0.17, font: "script" },
        { words: "AT THE BEACH", high: 0.05 },
        { rule: true },
        { words: "EATALY", high: 0.07 },
        { words: "HURRICANE'S", high: 0.07 },
        { words: "LA MEZCALERIA", high: 0.07 },
        { words: "CLAW BBQ", high: 0.07 },
        { words: "BABUSHKA", high: 0.07 },
        { words: "MU-KII", high: 0.07 },
      ],
    }),
  );
}

/** Two storeys over the wall: x runs from Eataly to the club, z to the sea. */
function pavilion(s: Stage) {
  const { m } = s;
  s.on(
    [-963.3, 286.7],
    [-996, 325.4],
    (l) => {
      const deep = 13;
      // Core behind the terraces.
      m.box([l / 2, 0, -deep / 2 - 0.4], [l, 4.1, deep - 0.8], white);
      m.box([l / 2, 4.1, -deep / 2], [l + 0.4, 0.34, deep + 0.4], white);
      m.box([l / 2 + 3, 4.4, -deep + 3], [l - 8, 4, 6], paint("#2d2f31", 0.3));
      m.box([l / 2 + 3, 8.4, -deep + 3.4], [l - 5, 0.3, 8.4], ink);
      m.box(
        [l / 2 + 3, 5.3, -deep + 6.02],
        [l - 9, 2.4, 0.05],
        paint("#8d7a5a", 0.8),
      );
      // Ground floor: glass in black frames under a band.
      for (const [x, w, trade, seed] of [
        [12.4, 9, "restaurant", 4],
        [29.6, 9.4, "restaurant", 9],
        [42.4, 14, "cafe", 6],
      ] as const)
        shopFront(m, [x, 0, 0], 0, w, {
          trade,
          high: 3.5,
          bay: 1.55,
          doors: [2],
          open: [2],
          seed,
        });
      // White block with the spiral, its roof edge slants.
      m.box([3.2, 0, 1.2], [7.4, 7.4, 4], white);
      m.box([3.2, 7.4, 1.2], [8, 0.3, 4.6], ink, 0, 0.05);
      roundSign(m, [3.4, 5.4, 3.22], 0, {
        r: 0.8,
        color: "#1d1c1b",
        rim: "#e8762a",
        lit: true,
        rows: [
          { words: "HURRICANE'S", high: 0.15, color: "#f2a23a" },
          { words: "GRILL", high: 0.13, color: "#f4efe6" },
        ],
      });
      // Black stairs go down beside it.
      for (let i = 0; i < 9; i++)
        m.box([8 + i * 0.42, 3.9 - i * 0.44, 2.2], [0.44, 0.07, 1.3], ink);
      for (const e of [1.55, 2.85])
        m.bar(
          [
            [7.8, 5, e],
            [11.8, 0.95, e],
          ],
          0.03,
          ink,
          4,
        );
      // Two more white blocks carry names.
      m.box([20, 0, 0.7], [7, 6.3, 3], white);
      letters(m, "Pavilion", [20, 4.8, 2.22], 0, {
        high: 0.95,
        color: "#26262a",
        font: "script",
        light: "back",
        glow: "#bcd8ff",
        deep: 0.05,
      });
      letters(m, "AT THE BEACH", [20.6, 3.85, 2.22], 0, {
        high: 0.3,
        color: "#26262a",
        light: "back",
        glow: "#bcd8ff",
      });
      m.box([31.6, 3.3, 0.9], [5.6, 3.2, 3.4], white);
      for (const [q, y] of [
        ["LA MEZ", 5.3],
        ["CALERIA", 4.45],
      ] as const)
        letters(m, q, [31.6, y, 2.62], 0, {
          high: 0.62,
          color: "#c9953c",
          deep: 0.06,
          light: "back",
          glow: "#ffd79a",
          font: "deco",
        });
      m.box([37.4, 0, 0.9], [1.1, 6.6, 3.2], greyBoards);
      // Terrace upstairs with a rail of glass, frames of brown steel over it.
      guard(m, 7.4, 16.4, 4.44, 1.2);
      guard(m, 23.6, 28.6, 4.44, 1.2);
      m.box([12, 4.1, 0.6], [9.4, 0.34, 1.6], white);
      m.box([26, 4.1, 0.6], [5.4, 0.34, 1.6], white);
      pergola(m, [7.8, 16.2], [-5.4, 0.9], [4.44, 7.5], {
        look: umber,
        bays: 4,
      });
      pergola(m, [23.8, 28.6], [-5.4, 0.9], [4.44, 7.5], {
        look: umber,
        bays: 2,
      });
      // At the southern end open frames with large panes over both floors.
      for (let k = 0; k <= 5; k++)
        m.box([38.4 + k * 2.4, 0, 2.4], [0.2, 7.8, 0.2], umber);
      for (const y of [4.1, 7.7])
        m.box([44.4, y, 2.4], [12.4, 0.24, 0.24], umber);
      m.box([44.4, 7.8, -1], [12.8, 0.16, 7.2], umber);
      panel(m, 38.6, 50.2, 4.5, 7.6, 2.3, paint("#b9a27a", 0.7));
      for (let k = 0; k < 10; k++)
        m.box(
          [39 + k * 1.2, 3, 3.1],
          [1.2, 0.05, 1.5],
          fabric(k % 2 ? "#efece4" : "#b52b33", 0.5),
          0,
          0.35,
        );
      slats(m, [l - 1.2, l], [0, 7.4], { look: umber, z: 0.2 });
      // Seats behind the hedge below open cream parasols.
      terrace(m, field(1, l - 1, 4.6, 7.6), {
        seed: 81,
        sets: [
          {
            seats: 4,
            chair: { kind: "cane", color: "#8d7a5e" },
            table: { shape: "square", size: 0.8, color: "#7a5a40", laid: 4 },
          },
        ],
        margin: 0.1,
      });
      for (let x = 13; x < l; x += 5.4)
        parasol(m, [x, 0, 5.6], 0, {
          wide: 3.4,
          high: 2.4,
          color: "#d9c39c",
          foot: "plate",
        });
      m.box([l / 2, 8.8, -deep + 4], [4, 1.1, 2.2], paint("#bdbbb4", 0.05));
      for (const x of [6, 25, 44])
        m.box([x, 7.9, 2.6], [0.24, 0.12, 0.24], lamp("#fff0d0", 1));
    },
    UP,
  );
  // The rear house with black slanting roofs, stairs to the street.
  s.on(
    [-926.9, 312.2],
    [-948.1, 293.3],
    (l) => {
      m.box([l / 2, 0, -34], [l, 8.6, 67], white);
      m.box([l / 2, 8.6, -34], [l + 1.4, 0.34, 68], ink);
      panel(m, 1.4, l - 1.4, 4.6, 8, 0.03, paint("#8fa3ab", 0.5));
      for (let k = 0; k <= 8; k++)
        m.box([1.4 + (k * (l - 2.8)) / 8, 4.6, 0.06], [0.1, 3.4, 0.1], ink);
      m.box([l / 2, 8.9, 0.6], [l + 2, 0.24, 3.6], ink, 0, -0.12);
      slats(m, [1, l - 1], [0.2, 4], { look: umber });
    },
    0.2,
  );
  s.on([-974, 364.5], [-926.9, 312.2], (l) => {
    for (let x = 4; x < l - 3; x += 8.6)
      shopFront(m, [x + 3, 0, 0], 0, 6.4, {
        trade: x > 30 ? "clothes" : "restaurant",
        high: 3.4,
        doors: [1],
        seed: Math.round(x),
      });
    for (let x = 4; x < l - 3; x += 8.6)
      panel(m, x, x + 6, 5, 7.6, 0.03, paint("#2b3034", 0.6));
  });
  for (const a of [499, 529, 551])
    planter(m, [...lift(s.p(bank(a, EDGE + 2.6)), UP)], facing(a), {
      long: 1.6,
      deep: 0.5,
      high: 0.6,
      color: "#6d5a4a",
      made: "metal",
      hedge: 0.4,
    });
}
const lift = ([x, z]: Point, y: number): Vec => [x, y, z];

export const pavilionPlace = new Stage(MIDDLE).place;
export function beachPavilion() {
  const s = new Stage(MIDDLE);
  ground(s);
  drawings(s);
  pavilion(s);
  return s.build();
}
