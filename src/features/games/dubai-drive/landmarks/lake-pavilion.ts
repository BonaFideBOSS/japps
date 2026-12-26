// Restaurants at the foot of Address Downtown on the fountain lake: a curved
// pavilion of dark glass under a roof garden with umbrellas, its garden with
// hedges in steps, and beside it a stone wall with slots like falling rain.

import { shop } from "./blue-skin";
import {
  facade,
  finned,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  panels,
  paved,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  between,
  curtain,
  flat,
  groundAt,
  type Plane,
  plane,
  quads,
  railing,
  shine,
  slab,
  Way,
} from "./lake-kit";
import { LIFT } from "./lake-shore";
import { clipped, flags } from "./marina-walk-skin";
import { ball, clipped as block, tree } from "./street-green";
import { bench, pool, type Street } from "./street-kit";
import { letters } from "./street-signs";

/** Dark blue glass; golden rooms are laid before it at night. */
const GLASSY = facade("#2f393d", "#24404c", {
  pane: 2.4,
  storey: 6.6,
  band: 0.02,
  pier: 0.03,
  depth: 0.05,
});
const SILVER = panels("#ccd3d6", 1.5, 1.7, 0, 0.3);
const EDGE = lamp("#fff0cf", 0.7);
const DECK = paved("#a58f78", 1.2, 0.6, 0.35);
const STONE = flags("#c9c8c1", "#a9a8a1", 2.4, 1.2, 0.3);
const SLOT = paint("#6c6e6c", 0.05);
const HEDGE = clipped("#4c7a30");
const LIME = clipped("#86a23c");
const RED = clipped("#44702c", "#c22a3c");
const WOOD = paint("#4a1f1c", 0.2);

/** Level of the walk before it, of its ceiling, and of its roof garden. */
const G = 2.4;
export const TOP = 10.4;
const LOW = 7.6;

/** Edge of the pavilion from the notch by the wall round to Old Town. */
export const FRONT: Point[] = [
  [393.4, 250.5],
  [393.1, 244.4],
  [385, 244.4],
  [377.4, 245.3],
  [371, 248.4],
  [365.4, 252.6],
  [358.1, 259.8],
  [354.2, 266],
  [351.9, 272.1],
  [351, 283.7],
  [354.1, 293.6],
  [358.4, 300.2],
];
export const BACK: Point[] = [
  [378, 306],
  [382, 283],
  [396, 268],
  [402, 262],
];
/** Round the bow only; the outside lies on the left. */
const BOW = new Way(FRONT.slice(1));

/** Large umbrella of timber slats on one leg. */
function umbrella(m: Model, [x, y, z]: Vec, r: number, h: number) {
  turned(
    m,
    [x, y + h - 0.7, z],
    [
      [r, 0],
      [r * 0.55, 0.42],
      [0.1, 0.72],
    ],
    paint("#9c7448", 0.4),
    8,
  );
  m.bar(
    [
      [x, y, z],
      [x, y + h, z],
    ],
    0.07,
    paint("#6d5138"),
    5,
  );
}

function house(m: Street) {
  const inner = BOW.beside(3.4);
  const front = BOW.beside(0);
  const face = (path: Point[], y0: number, y1: number, look: typeof SILVER) =>
    curtain(m, [...path].reverse(), y0, y1, look, y0);
  // Dark glass in the shade, louvres, a band of white metal, a glass rail.
  face(inner, G - 1.4, LOW, GLASSY);
  // Golden rooms at night.
  const glow = BOW.beside(3.34);
  const lit: Vec[] = [];
  for (let i = 1; i < glow.length; i++) {
    const [q, r] = [glow[i], glow[i - 1]];
    lit.push([q[0], G + 0.2, q[1]], [r[0], G + 0.2, r[1]]);
    lit.push([r[0], LOW - 0.4, r[1]], [q[0], LOW - 0.4, q[1]]);
  }
  shine(m, lit, "#ffc24d", 0.34);
  face(front, LOW, LOW + 1.25, louvres("#8f9799", 6, 0.3));
  face(front, LOW + 1.25, TOP, SILVER);
  face(BOW.beside(0.02), LOW - 0.14, LOW, EDGE);
  for (const [y0, y1, look] of [
    [G - 1, LOW, STONE],
    [LOW, LOW + 1.25, louvres("#8f9799", 6, 0.3)],
    [LOW + 1.25, TOP, SILVER],
  ] as [number, number, typeof SILVER][])
    curtain(m, [FRONT[1], FRONT[0]], y0, y1, look);
  between(m, front, inner, LOW, paint("#8e8f8c", 0.45), true);
  m.plate({ y: TOP, p: [...FRONT, ...BACK] }, DECK);
  railing(
    m,
    front.map(([x, z]): Vec => [x, TOP, z]),
    metal("#9fb6b8"),
    { bars: 1.4, step: 1.4 },
  );
  // Names on the louvres, read from the lake.
  const sign = (
    u: number,
    words: string,
    high: number,
    color: string,
    wide = 5,
  ) => {
    // The front bows out before the straight line of the words.
    const d = -0.12 - (wide * wide) / 260;
    const [a, b] = [BOW.at(u + wide / 2, d), BOW.at(u - wide / 2, d)];
    const f = plane(a, b);
    letters(m, words, f.at(f.l / 2, LOW + 0.63, 0), f.turn, {
      high,
      color,
      light: "front",
      weight: 600,
    });
  };
  sign(12, "99 SUSHI BAR", 0.42, "#ffffff");
  sign(33.5, "SAMAD AL IRAQI RESTAURANT", 0.42, "#f7e6b8", 8);
  sign(43.5, "مطعم صمد العراقي", 0.5, "#f7e6b8", 7);
  // White portals and dark red boards stand in the glass front.
  for (const u of [22, 31, 47]) {
    const f = plane(BOW.at(u + 2, 2.6), BOW.at(u - 2, 2.6));
    const white = paint("#e8e6e2", 0.35);
    slab(m, f, [0, 0.25, G - 0.5, G + 3.6, -0.9, 0.3], white);
    slab(m, f, [f.l - 0.25, f.l, G - 0.5, G + 3.6, -0.9, 0.3], white);
    slab(m, f, [0, f.l, G + 3.4, G + 3.65, -0.9, 0.3], white);
  }
  for (const u of [38, 55]) {
    const f = plane(BOW.at(u + 0.8, 2.9), BOW.at(u - 0.8, 2.9));
    slab(m, f, [0, f.l, G + 2, LOW - 0.3, 0, 0.12], paint("#7a2d22", 0.6));
  }
}

function roof(m: Street) {
  // Bronze glass house with a folded roof, umbrellas and flowers at the edge.
  const f = plane([389, 253], [366, 259.6]);
  slab(
    m,
    f,
    [0, f.l, TOP, TOP + 3.6, -5, 0],
    shop("#5e4a2c", "#ffd98c", 2.4, 3.6, 41, 0.5),
  );
  const panes = f.l;
  quads(
    m,
    [
      f.at(0, TOP, 0.02),
      f.at(panes, TOP, 0.02),
      f.at(panes, TOP + 3.6, 0.02),
      f.at(0, TOP + 3.6, 0.02),
    ],
    [
      [0, 0],
      [panes, 0],
      [panes, 3.6],
      [0, 3.6],
    ],
    shop("#7d6335", "#ffd98c", 2.4, 3.6, 41, 0.5),
  );
  const lid = paint("#b79b62", 0.5);
  flat(
    m,
    [
      f.at(-1.4, TOP + 4.5, 1.6),
      f.at(f.l + 0.8, TOP + 3.7, 1),
      f.at(f.l + 0.8, TOP + 3.7, -5.4),
      f.at(-1.4, TOP + 4.5, -5.4),
    ],
    lid,
  );
  slab(m, f, [-0.4, f.l + 0.6, TOP + 3.6, TOP + 3.75, -5.3, 0.5], lid);
  letters(m, "URLA", f.at(2.4, TOP + 2.9, 0.06), f.turn, {
    high: 0.6,
    color: "#fff3d6",
    light: "front",
    font: "round",
  });
  for (let i = 0; i < 9; i++) {
    const [x, z] = BOW.at(13 + i * 7.4, i % 2 ? 4.2 : 3.4);
    umbrella(m, [x, TOP, z], 2.9, 3.1);
  }
  // Troughs along the rail, red bougainvillea in the middle of them.
  for (let u = 10; u < 74; u += 4) {
    const flowers = u > 28 && u < 42;
    const g = plane(BOW.at(u + 3.4, 0.75), BOW.at(u, 0.75));
    slab(
      m,
      g,
      [0, g.l, TOP, TOP + (flowers ? 1.25 : 0.8), -0.35, 0.35],
      flowers ? RED : HEDGE,
    );
  }
}

/** Steps of hedges, low glass and small pines between the walk and the house. */
function garden(m: Street) {
  const ring = (d: number, u0 = 4, u1 = 72) => BOW.beside(-d, u0, u1);
  const y = (p: Point[], h: number) => (i: number) =>
    Math.max(groundAt(...p[i]), 1.2) + LIFT + h;
  const row = (
    d0: number,
    d1: number,
    h0: number,
    h1: number,
    look: typeof HEDGE,
  ) => {
    const [a, b] = [ring(d0), ring(d1)];
    curtain(
      m,
      [...b].reverse(),
      y([...b].reverse(), h0),
      y([...b].reverse(), h1),
      look,
    );
    curtain(m, a, y(a, h0), y(a, h1), look);
    for (let i = 1; i < a.length; i++)
      between(
        m,
        a.slice(i - 1, i + 1),
        b.slice(i - 1, i + 1),
        y(b, h1)(i),
        look,
      );
  };
  row(6.4, 7.8, -0.4, 0.85, HEDGE);
  row(5, 6.3, -0.4, 1.35, LIME);
  // Seat of pale stone along the foot of the hedge.
  row(7.82, 8.35, -0.4, 0.45, flags("#c8c6bd", "#aaa89f", 1.6, 0.6, 0.4));
  const glass = ring(4.6);
  curtain(m, [...glass].reverse(), y(glass, 0.9), y(glass, 1.9), GLASS);
  curtain(m, glass, y(glass, 0.9), y(glass, 1.9), GLASS);
  m.fine = true;
  for (let i = 0; i < 6; i++) {
    const [x, z] = BOW.at(16 + i * 8.6, -3.2);
    const at: Vec = [x, groundAt(x, z) + LIFT + 0.4, z];
    if (i % 3 === 1)
      block(m, at, i, { long: 1.6, wide: 0.8, high: 1.7, green: "ficus" });
    else tree(m, at, "cloud", { high: 2, wide: 1.8, lit: "#ffe0a6", seed: i });
  }
  m.fine = false;
  // Dark red pergola of three bays and the board of the sushi bar at the notch.
  const f = plane([397.5, 243.4], [385.5, 240.8]);
  const g = groundAt(391, 242) + LIFT;
  for (const u of [0, 4, 8, f.l])
    for (const d of [0, 3])
      slab(m, f, [u - 0.09, u + 0.09, g, g + 2.9, d - 0.09, d + 0.09], WOOD);
  for (const d of [0, 3])
    slab(m, f, [-0.4, f.l + 0.4, g + 2.8, g + 3.05, d - 0.09, d + 0.09], WOOD);
  for (let u = 0; u <= f.l; u += 0.55)
    slab(m, f, [u - 0.03, u + 0.03, g + 3.05, g + 3.17, -0.4, 3.4], WOOD);
  const b = plane([395.6, 250.2], [393, 250.2]);
  slab(m, b, [0, b.l, g + 1, g + 4.2, 0, 0.12], paint("#7a2f24", 0.5));
  letters(m, "99", b.at(b.l / 2, g + 3, 0.12), b.turn, {
    high: 1,
    color: "#e6b655",
    light: "front",
  });
  letters(m, "SUSHI BAR", b.at(b.l / 2, g + 2, 0.12), b.turn, {
    high: 0.24,
    color: "#e6b655",
    light: "front",
  });
  // Golden figures on the hedge.
  const nine = plane(BOW.at(30, -5.6), BOW.at(27.4, -5.6));
  const top = groundAt(...BOW.at(29, -5.6)) + LIFT + 1.95;
  letters(m, "99", nine.at(nine.l / 2, top, 0), nine.turn, {
    high: 1.1,
    color: "#d9a53f",
    metal: true,
    deep: 0.16,
    free: true,
    font: "round",
  });
  for (let u = 8; u < 70; u += 9) {
    const [x, z] = BOW.at(u, -4.4);
    pool(m, [x, groundAt(x, z) + LIFT, z], 7, "#ffd28a", 0.5);
  }
}
const GLASS = finned("#a9cfcb", "#7fb3b0", 2.4, 1.1);

/** Pale stone, seven metres high, with dark slots of different length. */
const WALL: Point[] = [
  [466.7, 286.7],
  [445.8, 271],
  [413.8, 258.6],
  [394.2, 256.6],
];
function rain(m: Street) {
  const [foot, head] = [G - 1, 9.6];
  const slots = (f: Plane, seed: number) => {
    const corners: Vec[] = [];
    for (let r = 0; r < 5; r++)
      for (let u = 0.5, k = 0; u < f.l - 0.4; u += 0.72, k++) {
        const h = Math.sin((k + 1) * 12.9898 + r * 78.233 + seed) * 43758.5453;
        const [a, b] = [h - Math.floor(h), (h * 7) % 1];
        if (a > 0.74) continue;
        const y = 3.4 + r * 1.22 + Math.abs(b) * 0.4;
        const long = 0.45 + a * 0.95;
        corners.push(
          f.at(u, y, 0.014),
          f.at(u + 0.1, y, 0.014),
          f.at(u + 0.1, Math.min(y + long, head - 0.3), 0.014),
          f.at(u, Math.min(y + long, head - 0.3), 0.014),
        );
      }
    quads(
      m,
      corners,
      corners.map((): Point => [0, 0]),
      SLOT,
    );
  };
  for (let i = 1; i < WALL.length; i++) {
    const f = plane(WALL[i - 1], WALL[i]);
    curtain(m, [WALL[i - 1], WALL[i]], foot, head, STONE);
    slab(m, f, [0, f.l, head, head + 0.12, -0.5, 0.06], STONE);
    // Troughs with red flowers on top of it.
    slab(m, f, [0.6, f.l - 0.6, head + 0.1, head + 0.85, -1.5, -0.4], RED);
    if (i === 1) continue;
    m.fine = true;
    slots(f, i);
    m.fine = false;
  }
  // Four signs of black metal one above the other at its right end.
  const f = plane(WALL[2], WALL[3]);
  const name = (words: string, y: number, high: number, wide?: number) =>
    letters(m, words, f.at(f.l - 4.4, y, 0.03), f.turn, {
      high,
      wide,
      color: "#1b1b1c",
      light: "back",
      glow: "#ffe2ad",
      deep: 0.05,
      weight: 700,
    });
  name("GÅL", 8.1, 0.62, 1.8);
  name("URLA", 6.85, 0.7, 1.9);
  name("مطعم صمد العراقي", 5.75, 0.42);
  name("AL IRAQI RESTAURANT", 5.05, 0.2, 2.2);
  // Clipped trees in dark pots, and a long seat with a pierced grey front.
  for (let i = 0; i < 6; i++) {
    const p = plane(WALL[1], WALL[2]).at(4 + i * 5.6, 0, 2.2);
    const at: Vec = [p[0], groundAt(p[0], p[2]) + LIFT, p[2]];
    turned(
      m,
      at,
      [
        [0.42, 0],
        [0.52, 0.7],
        [0.46, 0.72],
      ],
      paint("#2c2d2f", 0.2),
      12,
    );
    m.bar([at, [at[0], at[1] + 1.4, at[2]]], 0.05, paint("#5b4a38"), 5);
    ball(m, [at[0], at[1] + 1.1, at[2]], { wide: 1.6 });
    const q = plane(WALL[1], WALL[2]).at(4 + i * 5.6, 0, 4);
    const on: Vec = [q[0], groundAt(q[0], q[2]) + LIFT, q[2]];
    bench(m, on, plane(WALL[1], WALL[2]).turn, {
      kind: "stone",
      long: 5.5,
      deep: 0.6,
      high: 0.45,
      color: "#a9a9a5",
      glow: "#ffe3b4",
    });
  }
  const g = plane(WALL[1], WALL[2]);
  shine(
    m,
    [
      g.at(0.4, G + 0.3, 0.03),
      g.at(g.l - 0.4, G + 0.3, 0.03),
      g.at(g.l - 0.4, G + 2.4, 0.03),
      g.at(0.4, G + 2.4, 0.03),
    ],
    "#ffe0b0",
    0.12,
  );
}

export function lakePavilion(m: Street) {
  house(m);
  roof(m);
  garden(m);
  rain(m);
}
