// FIVE Jumeirah Village: a round tower of white balcony rings with deep gaps
// that change places every second floor, on a white car park with a pool garden.
// After photographs of 2019 to 2025; 266 m to the roof (CTBUH). Plan metres run
// east (x) and south (z) from the middle of the tower.

import {
  chance,
  DEEP,
  entrance,
  Front,
  hall,
  type Land,
  machines,
  type Place,
  place,
  rect,
  SLAB,
  shopGlass,
  words,
} from "./big-west-kit";
import { facade, leaf, metal, paint, stone, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import type { Street } from "./street-core";
import { palm } from "./street-green";

const WHITE = paint("#e9e8e2", 0.34);
const SHADE = paint("#c9c7bf", 0.4);
const FLOOR = paint("#b9b3a6", 0.3);
const GLASS = facade("#d5dadb", "#3b6f94", {
  pane: 2.1,
  storey: 4.43,
  band: 0.16,
  pier: 0.06,
  depth: 0.1,
});
const DIM = facade("#55585a", "#1d262c", {
  pane: 3.4,
  storey: 4.43,
  band: 0.1,
  pier: 0.12,
  depth: 0,
});
const WATER = tile("#2f9db4", 0.6);
const LAWN = leaf("#5d7336");

/** Podium roof, storeys of the tower and their height. */
const [BASE, FLOORS, HIGH] = [18.4, 55, 4.43];
/** Radius of the glass and of the balcony edge. */
const [IN, OUT] = [23.4, 28.2];

const round = (r: number, a: number, y: number): Vec => [
  Math.cos(a) * r,
  y,
  Math.sin(a) * r,
];

/** A balcony on its floor: edge, underside, floor and the walls at its ends. */
function tray(m: Street, y: number, a: number, b: number, top = 1.3) {
  const n = 6;
  const at = (r: number, v: number) => (u: number, w: number) =>
    round(r, a + (b - a) * u, y + v * w);
  const edge = at(OUT, 1);
  m.sheet(n, 1, (u, v) => edge(u, -0.75 + v * (top + 0.75)), WHITE);
  m.sheet(
    n,
    1,
    (u, v) => round(IN + (OUT - IN) * v, a + (b - a) * u, y - 0.75),
    SHADE,
  );
  m.sheet(
    n,
    1,
    (u, v) => round(OUT - 0.25 - (OUT - IN) * v, a + (b - a) * u, y + 0.04),
    FLOOR,
  );
  for (const e of [a, b])
    m.sheet(
      1,
      1,
      (u, v) =>
        round(IN + (OUT - IN) * u, e, y - 0.75 + v * (u ? top + 0.75 : HIGH)),
      WHITE,
    );
}

function tower(m: Street) {
  const ring = Array.from({ length: 28 }, (_, i): Point => {
    const a = (i / 28) * Math.PI * 2;
    return [Math.cos(a) * IN, Math.sin(a) * IN];
  });
  const top = BASE + FLOORS * HIGH;
  m.tower(
    [
      { y: BASE - 1, p: ring },
      { y: top, p: ring },
    ],
    GLASS,
    null,
  );
  m.plate({ y: top + 0.6, p: ring }, SLAB);
  // Four balconies on a floor with gaps between them; two floors alike, then
  // the next two are turned by half a step.
  const step = Math.PI / 2;
  for (let k = 0; k <= FLOORS; k++) {
    const y = BASE + k * HIGH;
    const pair = Math.floor(k / 2);
    const from = (pair % 2) * (step / 2) + 0.12 * (k % 2) + 0.3;
    const last = k === FLOORS;
    for (let i = 0; i < 4; i++) {
      const a = from + i * step;
      // Service floors are closed all the way round.
      const wide = k === 22 || k === 41 ? step - 0.06 : 1.12;
      tray(m, y, a, a + wide, last ? 3.4 : 1.3);
      if (k % 2 || last) continue;
      const [p, q] = [a + 1.24, a + step];
      m.sheet(
        2,
        1,
        (u, v) =>
          round(IN + 0.12, p + (q - p) * u, y + 0.1 + v * (HIGH * 2 - 0.6)),
        DIM,
      );
    }
  }
  m.box([3, top + 0.6, -2], [15, 4.6, 12], WHITE);
  m.box([-9, top + 0.6, 7], [8, 2.6, 6], SHADE);
  m.box([4, top + 5.2, -2], [0.3, 5.4, 0.3], metal("#c4c8ca"));
}

// biome-ignore format: corners of the mapped plot
const PLOT: Point[] = [[23.2, -50.9], [-47.7, -1.7], [-54.1, 27.9], [33.9, 46.7], [53.5, -44.5]];

function podium(m: Street, land: Land) {
  hall(m, PLOT, BASE, WHITE, { roof: SLAB, lip: 1.1 });
  const open = paint("#2c2d2d", 0.5);
  PLOT.forEach((a, i) => {
    const b = PLOT[(i + 1) % PLOT.length];
    // The ring runs clockwise on the map, so walls are met from b to a.
    const f = new Front(m, a, b);
    const inside = f.at(f.long / 2, 0, 5);
    const g =
      Math.hypot(inside[0], inside[2]) > Math.hypot(...mid(a, b))
        ? f
        : new Front(m, b, a);
    for (const y of [5, 8.4, 11.8])
      g.flat(open, 3, g.long - 7, y, y + 1.9, 0.05);
    for (let s = 3; s < g.long - 8; s += 8.4)
      g.block(WHITE, s - 0.35, s + 0.35, 4.6, 14, 0.2);
    g.windows(
      shopGlass("#dcdcd6", "#2c3a42", 3),
      8,
      g.long - 10,
      0.2,
      3.6,
      0.05,
    );
    if (i === 3) {
      const s = g.long / 2 - 18;
      g.block(WHITE, s - 5.2, s + 5.2, DEEP, 5.6, 0.7);
      g.block(paved_, s - 4.2, s + 4.2, 0.5, 4.8, 0.76, 0.6);
      const look = { color: "#f4f4f1", light: "back" } as const;
      words(m, g, "FIVE", s, 3.2, { ...look, high: 1.3, space: 0.5 }, 0.84);
      words(m, g, "فايف", s, 1.7, { ...look, high: 1.2 }, 0.84);
      const y = land.y(g.at(s + 24, 0)[0], g.at(s + 24, 0)[2]);
      entrance(g, s + 16, s + 34, y, 4);
      g.block(WHITE, s + 14, s + 36, 5, 5.8, 8);
    }
    g.done();
  });
  // Pool garden on the roof: water, lawns, palms and sun beds under white shades.
  const y = BASE - 1.08;
  const pool = (p: Point[]) => {
    m.plate({ y: y + 0.42, p }, WATER);
    m.tower(
      [
        { y, p },
        { y: y + 0.4, p },
      ],
      stone("#d9d2c2"),
      null,
    );
  };
  pool([
    [34, -38],
    [47, -36],
    [42, -10],
    [33, -12],
  ]);
  pool([
    [-44, 6],
    [-36, 0],
    [-33, 20],
    [-46, 22],
  ]);
  for (const r of [
    rect(29, 14, 35.5, 32),
    rect(-30, 24, -12, 31),
    rect(20, -44, 30, -36),
  ])
    m.plate({ y: y + 0.1, p: r }, LAWN);
  for (const [x, z] of [
    [31, 18],
    [36, 26],
    [31, 33],
    [-28, 33],
    [-14, 34],
    [24, -41],
    [31, -34],
    [50, -40],
    [-48, 14],
    [44, -4],
  ] as Point[])
    palm(m, [x, y, z], "date", { high: 5.5 + 2 * chance(x, z) });
  for (let i = 0; i < 6; i++)
    m.box([30 + i * 1.2, y + 2.6, -30 + i * 6], [3, 0.12, 3], WHITE);
  machines(m, [-20, 28, 6, 38], y, 13, 0.4);
}
const paved_ = stone("#26282a", 0.1);
const mid = (a: Point, b: Point): Point => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
];

export const fiveVillage: Place[] = [
  place(
    "FIVE Jumeirah Village",
    [-6827, 15845],
    90,
    // biome-ignore format: a table of heights
    { from: [-6950, 15750], rows: [
[-1.2,-0.9,-0.6,-0.3,0,0.3],
[-1,-0.7,-0.4,-0.1,0.3,0.6],
[-0.9,-0.5,-0.2,0.2,0.5,0.9],
[-0.7,-0.3,0,0.4,0.8,1.2],
[-0.5,-0.1,0.3,0.7,1.1,1.5],
] },
    400,
    (m, land) => {
      podium(m, land);
      tower(m);
    },
  ),
];
