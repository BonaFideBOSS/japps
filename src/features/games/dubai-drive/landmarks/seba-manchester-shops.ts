// Shops in the foot of Manchester Tower: restaurant, pharmacy and salon with their
// boards, words as on photographs from the street, December 2026. x counts from the
// left corner of the front towards the island, y from the pavement.
import { lamp, metal, paint, tile } from "./coat";
import { blade, foil, lightBox, room } from "./seba-prints";
import { type Front, hung, type Rect } from "./seba-walls";
import { parasol, shade, table } from "./street-kit";
import { block, faces, near, rod } from "./street-shapes";
import { featherFlag, letters, rows, shape } from "./street-signs";

const PIER = hung("#96836f", 1.2, 0.9, 0.03);
const WHITE = tile("#cfcfcd", 0.08);
const BLACK = tile("#141416", 0.04);
const GOLD = metal("#a88a4c", 0.15);
const BAR = paint("#8f9293", 0.05);

/** Red letters of the salon with the little scissors over their end. */
function budget(f: Front, x: number, y: number, high: number, z: number) {
  letters(f.m, "Budget", [x, y, z], 0, {
    high,
    font: "round",
    color: "#c01f33",
    light: "front",
    strong: 0.5,
    deep: 0.05,
  });
  near(f.m, () =>
    shape(f.m, "scissors", [x + high * 2.1, y + high * 0.75, z + 0.03], 0, {
      size: high * 0.9,
      color: "#c01f33",
      roll: 0.6,
    }),
  );
}

export function manchesterShops(f: Front) {
  const { m } = f;
  const holes: Rect[] = [
    [4.9, 0, 10.5, 4.1],
    [12.4, 0, 18, 4.7],
    [20, 0, 22.6, 3.3],
  ];
  f.wall([0, -0.5, 22.6, 6.5], PIER, holes);
  for (const r of holes) f.reveal(r, 0.5, PIER);
  // Marina Pot: white marble in two steps, letters of brass.
  f.box([0, 4.15, 3.4, 6.05], [0, 1.15], WHITE);
  f.box([3.4, 4.2, 11.3, 6.5], [0, 0.95], WHITE);
  letters(m, "MARINA POT", [7.3, 5.4, 0.95], 0, {
    high: 0.78,
    font: "roman",
    color: "#8d7440",
    side: "#c8b27a",
    metal: true,
    deep: 0.14,
    light: "back",
    strong: 0.35,
    wide: 6.9,
  });
  letters(m, "RESTAURANT", [6.9, 4.62, 0.95], 0, {
    high: 0.28,
    font: "roman",
    color: "#8d7440",
    metal: true,
    deep: 0.08,
    wide: 3.2,
  });
  for (const [x, w] of [
    [0.75, 0.3],
    [1.2, 0.3],
    [1.65, 0.3],
  ])
    faces(
      m,
      [
        [x, 4.45, 1.2],
        [x + w, 4.45, 1.2],
        [x + w + 0.28, 5.75, 1.2],
        [x + 0.28, 5.75, 1.2],
      ],
      GOLD,
    );
  foil(f, [4.9, 3.35, 10.5, 4.12], "#1d1512", {
    patches: [
      ["#7a2a1c", 5, 0.5, 0.35],
      ["#3f5a2a", 5, 0.4, 0.3],
      ["#b8742c", 3, 0.36, 0.26],
    ],
    seed: 91,
    z: -0.1,
  });
  room(f, [4.9, 0, 10.5, 3.35], "restaurant", { seed: 21, z: -0.3 });
  for (const x of [4.9, 6.8, 8.7, 10.5])
    m.box([x, 0, -0.2], [0.08, 3.35, 0.1], BAR);
  f.box([1.2, 0, 4.7, 3.9], [0, 0.12], paint("#77787a", 0.03));
  // Lit upright board beside the door.
  m.box([10.15, 1.2, 0.25], [0.62, 1.75, 0.14], lamp("#c22433", 0.6));
  near(m, () => {
    for (let i = 0; i < 4; i++)
      shape(m, "disc", [10.15, 2.65 - i * 0.4, 0.325], 0, {
        size: 0.32,
        color: i % 2 ? "#f0c23a" : "#f4efe6",
        light: "front",
      });
  });
  for (const [x, z] of [
    [-1.2, 4],
    [2.4, 4.2],
    [6, 4],
  ]) {
    parasol(m, [x, 0, z], 0, { wide: 3.6, color: "#26272a" });
    table(m, [x + 0.3, 0, z + 0.4], 0.3, { shape: "square", size: 0.8 });
  }
  // Community Pharmacy: green board, white disc, blade with the red crescent.
  lightBox(f, [11.4, 4.8, 18.3, 6.5], "#3b8a3a", 0.6, 0.3);
  shape(m, "disc", [13.4, 5.68, 0.61], 0, {
    size: 1.24,
    color: "#eef3ea",
    light: "front",
    strong: 0.4,
  });
  letters(m, "CHS", [13.4, 5.68, 0.62], 0, {
    high: 0.3,
    font: "round",
    color: "#2f7a34",
    layer: 2,
  });
  for (const [words, y] of [
    ["Community", 5.94],
    ["Pharmacy", 5.4],
  ] as const)
    letters(m, words, [14.4, y, 0.61], 0, {
      high: 0.42,
      font: "round",
      align: "left",
      light: "front",
      strong: 0.4,
    });
  blade(f, 18.75, [4.9, 6.75], 0.9, "#e4e6ea", (at, turn) => {
    shape(m, "moon", at(0.45, 0.8), turn, { size: 0.62, color: "#c0273a" });
    letters(m, "CHS", at(0.45, 1.5), turn, { high: 0.14, color: "#2f5fa0" });
  });
  f.wall([12.4, 2.6, 18, 4.7], paint("#c9ccc6", 0.12), [], -0.24);
  room(f, [12.4, 0, 18, 2.6], "pharmacy", { seed: 23, z: -0.3 });
  for (const x of [12.4, 14.3, 16.2, 18])
    m.box([x, 0, -0.2], [0.07, 4.7, 0.09], BAR);
  near(m, () => {
    m.box([15.1, 0.4, -0.12], [0.8, 1.6, 0.03], lamp("#8fd0cf", 0.3));
    m.box([16.3, 0.4, -0.12], [1, 1.9, 0.03], lamp("#a9b7c8", 0.3));
  });
  // Budget: black board round the corner, words in red and white.
  f.box([19.7, 3.2, 23.1, 5.4], [-0.6, 0.7], BLACK);
  budget(f, 21.3, 4.5, 0.55, 0.7);
  letters(m, "Gents salon", [21.4, 3.72, 0.7], 0, {
    high: 0.42,
    font: "bold",
    light: "front",
    strong: 0.5,
    deep: 0.05,
    wide: 3,
  });
  room(f, [20, 0, 22.6, 3.2], "salon", { seed: 25, z: -0.3 });
  featherFlag(m, [22.7, 0, 1.8], 0.2, {
    words: "Budget",
    color: "#c01f33",
  } as never);
  // Ticket machine and a row of steel posts along the kerb.
  block(m, [20.7, 0, 2.2], [0.36, 1.6, 0.32], paint("#1f8a4c", 0.08), {
    r: 0.03,
  });
  block(m, [20.7, 1.6, 2.15], [0.62, 0.22, 0.34], paint("#1f8a4c", 0.08), {
    r: 0.02,
  });
  for (let x = 13; x < 20; x += 1.55) {
    rod(m, [x, 0, 3, x, 1, 3], 0.06, metal("#a9abaa", 0.06), 7);
    shade(m, [x, 0, 3], 0.14, 0.14, 0, { round: true });
  }
  parkingNote(f, 1.2);
  parkingNote(f, 13.9);
}

/** Small plate on a post: who may stop here. */
function parkingNote(f: Front, x: number) {
  const { m } = f;
  rod(m, [x, 0, 5.4, x, 3.4, 5.4], 0.035, metal("#8d9193", 0.05), 6);
  near(m, () => {
    m.box([x, 2.6, 5.44], [0.6, 0.9, 0.02], paint("#e4e2dc", 0.08));
    rows(
      m,
      [x, 3.05, 5.455],
      0,
      [0.54, 0.84],
      [
        { shapes: ["square"], high: 0.22, color: "#23262a" },
        { words: "يسمح بالوقوف", high: 0.07, color: "#23262a" },
        { words: "ONLY", high: 0.07, color: "#23262a" },
      ],
    );
  });
}

/** Along the lane: more boards of the salon and dark shop windows. */
export function manchesterSideShops(f: Front) {
  const { m } = f;
  const w = f.wide;
  f.wall([0, -0.5, w, 8.3], PIER, [
    [0.4, 0, 8.6, 3.4],
    [9.4, 0, 17.4, 3.4],
    [18.4, 0, 24.6, 3.4],
  ]);
  const tan = paint("#a08d78", 0.03);
  for (const [i, [a, b]] of [
    [0.4, 8.6],
    [9.4, 17.4],
    [18.4, 24.6],
  ].entries()) {
    f.reveal([a, 0, b, 3.4], 0.4, PIER);
    room(f, [a, 0, b, 3.4], i ? "empty" : "salon", { seed: 31 + i, z: -0.3 });
    for (let x = a; x <= b + 0.01; x += (b - a) / 4)
      m.box([x, 0, -0.2], [0.07, 3.4, 0.09], paint("#2a2a2c"));
    f.box([a - 0.4, 3.4, b + 0.4, 4.9], [0, 0.6], BLACK);
    f.box([a - 0.4, 4.9, b + 0.4, 6.4], [0, 0.95], tan);
  }
  for (const [x, words] of [
    [2.1, "Gents salon"],
    [11, "Gents salon"],
  ] as const) {
    letters(m, words, [x, 4.12, 0.6], 0, {
      high: 0.34,
      font: "bold",
      light: "front",
      strong: 0.4,
    });
    budget(f, x + 3.1, 4.18, 0.4, 0.6);
    letters(m, "صالون للرجال", [x + 5.2, 4.12, 0.6], 0, {
      high: 0.28,
      light: "front",
      strong: 0.4,
    });
  }
}
