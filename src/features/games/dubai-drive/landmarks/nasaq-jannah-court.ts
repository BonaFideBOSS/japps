// The court of Jannah Place and what stands along Nasaq Street before the house:
// the entrance under its steel lattice, the minimart, two restaurants in white and
// dark pavilions, hedges in granite beds, flag poles and iron lamps. Read off
// photographs from the street, December 2026. Frame as in nasaq-jannah.ts: x along
// the street to the north-west, z out to it, y from the pavement.
import { goods, lamp, louvres, paint, panels, type Vec, weave } from "./coat";
import type { Point } from "./kit";
import {
  BLACK,
  FILM,
  FRAME,
  GOLD,
  GRANITE,
  INK,
  ironLamp,
  STEEL,
} from "./nasaq-jannah-kit";
import { mercan } from "./nasaq-jannah-mercan";
import { siamSmile } from "./nasaq-jannah-thai";
import {
  chest,
  count,
  Faces,
  glazed,
  hedgeBlock,
  near,
  rod,
  type Street,
} from "./nasaq-kit";
import { flagPole } from "./nasaq-things";
import { clipped, plant } from "./street-green";
import { board, letters } from "./street-signs";

/** Wall of film with the name of the hotel, glass doors, steps and the lattice. */
function entrance(m: Street) {
  const z = -14.2;
  chest(m, [-2.3, 8.6], [0.28, 4.72], [z - 0.3, z], FRAME);
  chest(m, [-2.2, 8.5], [3.42, 4.66], [z, z + 0.05], paint("#b9bab7", 0.3));
  for (const [a, b] of [
    [-2.2, 1.12],
    [4.28, 7.3],
  ] as Point[])
    chest(m, [a, b], [0.34, 3.34], [z, z + 0.03], FILM);
  letters(m, "JANNAH", [0.35, 4.2, z + 0.05], 0, {
    high: 0.52,
    wide: 3.2,
    font: "light",
    color: INK,
    deep: 0.04,
    light: "back",
    glow: "#f5f0e4",
  });
  letters(m, "HOTELS & RESORTS", [0.35, 3.72, z + 0.051], 0, {
    high: 0.2,
    wide: 3.2,
    color: INK,
  });
  letters(m, "جنـــة", [5.35, 4.22, z + 0.05], 0, {
    high: 0.5,
    wide: 2.3,
    color: INK,
    deep: 0.04,
    light: "back",
    glow: "#f5f0e4",
  });
  letters(m, "للفنادق و المنتجعات", [5.35, 3.72, z + 0.051], 0, {
    high: 0.2,
    wide: 2.3,
    color: INK,
  });
  // A golden tree between both names: trunk, boughs, a round of leaves.
  near(m, () => {
    const gold = paint(GOLD, 0.2);
    m.box([3.1, 3.5, z + 0.06], [0.07, 0.4, 0.02], gold);
    m.box([3.1, 3.5, z + 0.062], [0.62, 0.03, 0.02], gold);
    for (const i of count(0, 22)) {
      const a = (i * 2.4) % 6.283;
      const r = 0.12 + ((i * 37) % 23) / 60;
      const leaf: Vec = [
        3.1 + Math.cos(a) * r * 1.05,
        4.12 + Math.sin(a) * r * 0.72,
        z + 0.066,
      ];
      m.box(leaf, [0.09, 0.055, 0.02], gold, 0, 0);
    }
  });
  // Pattern of small stars along the foot of the film, and the glass doors.
  for (const [a, b] of [
    [-2.2, 1.12],
    [4.28, 7.3],
  ] as Point[])
    chest(
      m,
      [a, b],
      [0.34, 0.95],
      [z + 0.03, z + 0.034],
      weave("#b7b8b5", "#8b8c8a", 0.22, 0.2),
    );
  glazed(m, [1.2, 4.2, 0.32, 3.36], z + 0.01, [4, 1], {
    frame: "#6d7173",
    glass: "#1b2023",
    bar: 0.05,
    depth: 0.04,
  });
  near(m, () => {
    for (const c of [1.95, 3.45])
      for (const i of count(0, 5)) {
        const a = (i * Math.PI) / 6;
        const [u, v] = [Math.cos(a) * 0.68, Math.sin(a) * 1.15];
        rod(
          m,
          [c - u, 1.85 - v, z + 0.03, c + u, 1.85 + v, z + 0.03],
          0.009,
          STEEL,
          4,
        );
      }
  });
  // Lattice of steel over it: three girders and the bars between them.
  const lines: Point[] = [
    [4.78, -13.7],
    [6.35, -13.5],
    [5.3, -11],
  ];
  for (const [y, w] of lines) rod(m, [-3.2, y, w, 8, y, w], 0.075, STEEL, 6);
  for (const i of count(0, 9)) {
    const x = -3.2 + i * 1.12;
    for (const [p, q] of [
      [0, 1],
      [1, 2],
      [2, 0],
    ]) {
      const [a, b] = [lines[p], lines[q]];
      rod(m, [x, a[0], a[1], x + 1.12, b[0], b[1]], 0.042, STEEL, 4);
      rod(m, [x, b[0], b[1], x + 1.12, a[0], a[1]], 0.042, STEEL, 4);
    }
  }
  // Floor of the porch with black steps before it and a ramp at its end.
  chest(
    m,
    [-2.4, 8.7],
    [-0.4, 0.3],
    [z, -11.5],
    panels("#75635a", 1.2, 0.6, 0, 0.1),
  );
  for (const k of [1, 2])
    chest(
      m,
      [-2.4, 4.6],
      [-0.4, 0.3 - k * 0.1],
      [-11.5, -11.5 + k * 0.36],
      BLACK,
    );
  const ramp = new Faces();
  ramp.quad(
    [4.6, 0.02, -10.2],
    [7.2, 0.02, -10.2],
    [7.2, 0.31, -11.5],
    [4.6, 0.31, -11.5],
  );
  ramp.into(m, panels("#8b7a6e", 1.2, 0.6, 0, 0.1));
}

/** The minimart: black boards, its open door and shelves, posters. */
function minimart(m: Street) {
  const z = -15.6;
  chest(
    m,
    [8.6, 13.4],
    [3.36, 4.7],
    [z - 0.2, z + 0.1],
    paint("#16181a", 0.05),
  );
  letters(m, "Fresh", [9.75, 4.3, z + 0.1], 0, {
    high: 0.46,
    font: "bold",
    color: "#7fb53c",
    light: "front",
    strong: 0.6,
  });
  letters(m, "& Care", [11.5, 4.3, z + 0.1], 0, {
    high: 0.42,
    font: "bold",
    color: "#f1f1ec",
    light: "front",
    strong: 0.6,
  });
  letters(m, "minimart", [10.7, 3.9, z + 0.1], 0, {
    high: 0.26,
    font: "bold",
    color: "#7fb53c",
  });
  letters(m, "FREE HOME DELIVERY", [10.8, 3.55, z + 0.1], 0, {
    high: 0.19,
    font: "bold",
    color: "#ecd23c",
  });
  chest(m, [8.6, 9.7], [0.3, 3.36], [z - 0.1, z + 0.04], paint("#e9e7e1", 0.2));
  chest(m, [12, 13.4], [0.3, 3.36], [z - 0.1, z + 0.04], paint("#3a5f3a", 0.2));
  m.box(
    [10.85, 0.3, z - 1.4],
    [2.3, 3, 0.06],
    goods("#23272a", "#d9693c", 0.28, 0.34, 1, 1),
  );
  for (const x of [9.72, 11.98])
    m.box(
      [x, 0.3, z - 0.7],
      [0.05, 3.06, 1.4],
      goods("#23272a", "#58a15a", 0.28, 0.34, 1, 0.9),
    );
  m.box([10.85, 3.3, z - 0.7], [2.3, 0.05, 1.4], lamp("#f4f3ea", 0.9));
  for (const [y, words, tone] of [
    [2.9, "FRESH", "#c8322c"],
    [2.7, "VEGETABLES", "#c8322c"],
  ] as [number, string, string][])
    board(m, [12.7, y, z + 0.05], 0, {
      w: 1.2,
      h: 0.18,
      deep: 0.01,
      color: tone,
      rows: [{ words, high: 0.11, font: "bold", color: "#f4f1ea" }],
    });
  // Poster of the deliveries at the end of the wall of film.
  chest(m, [7.36, 8.55], [0.36, 3.34], [-14.2, -14.16], paint("#eeeae2", 0.26));
  const row = (y: number, high: number, words: string, color: string) =>
    letters(m, words, [7.95, y, -14.155], 0, {
      high,
      wide: Math.min(1.05, words.length * high * 0.7),
      font: "bold",
      color,
    });
  row(2.35, 0.17, "DELIVERY", "#c8322c");
  row(1.95, 0.09, "ONLINE SHOPPING", "#2d6b38");
  row(1.8, 0.09, "AVAILABLE", "#2d6b38");
  for (const [x, y, tone] of [
    [7.68, 1.45, "#1c1d1f"],
    [8.22, 1.45, "#1c1d1f"],
    [7.68, 1.25, "#d53f6f"],
    [8.22, 1.25, "#2f9c4a"],
    [7.68, 1.05, "#e07a2e"],
    [8.22, 1.05, "#2db5b0"],
  ] as [number, number, string][])
    chest(
      m,
      [x - 0.24, x + 0.24],
      [y - 0.07, y + 0.07],
      [-14.158, -14.15],
      paint(tone, 0.2),
    );
  // Slatted brown board on the white slab of the house.
  chest(
    m,
    [9.75, 13.75],
    [4.74, 6.28],
    [-10.3, -10.22],
    louvres("#4b4038", 4, 0.12),
  );
  const deep = {
    deep: 0.07,
    light: "front",
    strong: 0.55,
    font: "bold",
  } as const;
  letters(m, "Fresh", [10.75, 5.78, -10.2], 0, {
    ...deep,
    high: 0.62,
    wide: 1.6,
    color: "#7fb53c",
  });
  letters(m, "& Care", [12.6, 5.78, -10.2], 0, {
    ...deep,
    high: 0.56,
    wide: 1.9,
    color: "#efefea",
  });
  letters(m, "mini", [11.2, 5.13, -10.2], 0, {
    ...deep,
    high: 0.44,
    wide: 0.95,
    color: "#7fb53c",
  });
  letters(m, "mart", [12.3, 5.13, -10.2], 0, {
    ...deep,
    high: 0.44,
    wide: 1.05,
    color: "#efefea",
  });
}

/** Cone of green twigs with small coloured lights, a red ball here and there. */
function festiveTree(m: Street, [x, y, z]: Vec) {
  plant(m, [x, y + 0.2, z], "cone", {
    wide: 1.2,
    high: 2.35,
    green: "dark",
    seed: 12,
  });
  m.box([x, y, z], [0.36, 0.2, 0.36], BLACK);
  near(m, () => {
    const tones = ["#ff4b3a", "#4bb1ff", "#ffd24a", "#4bff8a", "#ff63d0"];
    for (const i of count(0, 60)) {
      const h = i / 60;
      const r = 0.6 * (1 - h) + 0.03;
      const a = i * 2.4;
      m.box(
        [x + Math.cos(a) * r, y + 0.36 + h * 2.05, z + Math.sin(a) * r],
        [0.035, 0.035, 0.035],
        lamp(tones[i % 5], 1),
      );
    }
    m.box([x, y + 2.52, z], [0.16, 0.16, 0.03], lamp("#ffd76a", 1), 0.3);
  });
}

/** Granite edges, hedges and poles between the pavement and the houses. */
function beds(m: Street) {
  for (const [a, b, z0, high] of [
    [-5.6, -1.1, -1.5, 0.52],
    [4.7, 13.6, -1.36, 0.5],
    [-21, -9, -1.6, 0.4],
    [13.6, 28.2, -1.36, 0.42],
  ])
    chest(m, [a, b], [-0.4, high], [z0, z0 + 0.26], GRANITE);
  chest(m, [4.6, 4.76], [-0.4, 0.3], [-2.8, -1.1], BLACK);
  const block = (
    a: number,
    b: number,
    z0: number,
    z1: number,
    high: number,
    green: "ficus" | "box" = "ficus",
  ) =>
    clipped(m, [(a + b) / 2, 0.02, (z0 + z1) / 2], 0, {
      long: b - a,
      wide: z1 - z0,
      high,
      green,
      seed: a * 3,
    });
  block(5.4, 8.9, -2.75, -1.42, 1.72);
  hedgeBlock(m, [10.4, 13.4], [0, 1.6], [-2.6, -1.42]);
  block(5.95, 9, -7.4, -5.7, 1.66);
  hedgeBlock(m, [-17.5, -10.6], [0, 1.45], [-2.7, -1.62]);
  hedgeBlock(m, [-21, -17.6], [0, 1.4], [-2.7, -1.62]);
  hedgeBlock(m, [19, 27], [0, 1.15], [-2.1, -1.42], "lime");
  // Box of the electricity, clad in stone, with two dark oval panes.
  chest(m, [9.1, 10.1], [0, 1.52], [-1.9, -1.34], GRANITE);
  for (const x of [9.38, 9.82])
    m.box([x, 0.85, -1.33], [0.26, 0.48, 0.02], paint("#24272a"));
  for (const [x, z, high] of [
    [-1.26, -2.74, 9.2],
    [-1.55, -10.28, 9.2],
    [6.8, -2.6, 9.2],
    [7.7, -11.6, 10.3],
  ])
    flagPole(m, [x, 0.02, z], high);
  m.flag([7.7, 8.7, -11.6], 2.1, 1.1, "emirates", 0.2);
  m.flag([6.8, 8.1, -2.6], 1.4, 0.65, "white", 0.2);
  // A white box with two switches on the first of them.
  near(m, () =>
    m.box([-1.18, 1.42, -2.66], [0.07, 0.24, 0.07], paint("#e9e8e3", 0.1), 0.6),
  );
  for (const [x, z] of [
    [-3.2, -12.4],
    [-1.3, -11.7],
    [-0.3, -12.5],
  ] as Point[])
    plant(m, [x, 0.02, z], x < -3 ? "areca" : x < -1 ? "agave" : "bush", {
      wide: 1.1,
      high: 1.2,
      seed: x * 5,
    });
  ironLamp(m, [14.6, 0.02, -3.4], 1, 0.6);
  festiveTree(m, [-9.55, 0.17, -2]);
}

export function jannahCourt(m: Street) {
  entrance(m);
  minimart(m);
  siamSmile(m);
  mercan(m);
  beds(m);
}
