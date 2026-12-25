// The deck round the foot of KG Tower: a brim of white plates with a slanting
// balustrade of frosted glass, two pools, hedge, planters and the white wall of
// the ramp with the name of the house. Same frame as the tower, see kg-kit.ts.
import { chrome, louvres, metal, oval, paint, paved, turned } from "./coat";
import { Faces } from "./jlt-kit";
import {
  at,
  BLACK,
  count,
  DECK,
  inset,
  Skin,
  STEEL,
  slabs,
  WHITE,
} from "./kg-kit";
import type { Point } from "./kit";
import { hedge, planter } from "./street-green";
import { bollard, pane, pool, rod, type Street, sunbed } from "./street-kit";
import { letters } from "./street-signs";

const path = (list: Point[]) => list.map(([u, v]) => at(u, v));

/** Outer edge of the brim, left to right as seen from the plaza. */
export const RIM = path([
  [23.4, 33.6],
  [20.1, 32.15],
  [13.35, 29.15],
  [6.7, 26.3],
  [3.7, 25],
  [1.6, 24],
  [-0.3, 23],
  [-2, 21.95],
  [-3.7, 20.75],
  [-5.2, 19.4],
  [-6.5, 17.8],
  [-7.6, 16],
  [-8.35, 14.2],
  [-8.85, 12.4],
  [-9.1, 10.6],
  [-9.17, 9],
  [-9.1, 7.4],
  [-8.85, 5.7],
  [-8.3, 3.7],
  [-7.4, 1.8],
  [-6.2, 0],
  [-4.9, -1.6],
  [-3.2, -3.2],
  [-1, -4.7],
  [1.5, -6],
  [3.7, -6.7],
  [5.8, -6.95],
]);
const PLATE = slabs("#f3f5f4", 0, 0.1);
const UNDER = slabs("#e3ddd1", 0, 0.16);
/** Metres inwards from the edge, and height, along the underside. */
const BELLY: Point[] = [
  [0, 6.38],
  [0.45, 6],
  [1.2, 5.6],
  [2.3, 5.22],
  [3.4, 5.02],
];

function brim(m: Street) {
  const [top, under, rails] = [new Skin(), new Skin(), new Faces()];
  const long = [0];
  for (let i = 1; i < RIM.length; i++) {
    const [a, b] = [RIM[i - 1], RIM[i]];
    long.push(long[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.12);
  }
  /** Plates between two lines along the edge, joints across them alone. */
  const plates = (
    s: Skin,
    [p, y0]: [Point[], number],
    [q, y1]: [Point[], number],
  ) => {
    for (let i = 1; i < p.length; i++)
      s.quad(
        [
          [p[i - 1][0], y0, p[i - 1][1]],
          [p[i][0], y0, p[i][1]],
          [q[i][0], y1, q[i][1]],
          [q[i - 1][0], y1, q[i - 1][1]],
        ],
        [long[i - 1], 0.4, long[i], 0.4, long[i], 1.3, long[i - 1], 1.3],
      );
  };
  const foot = inset(RIM, 0.62);
  plates(top, [RIM, 6.38], [RIM, 6.5]);
  plates(top, [RIM, 6.5], [foot, 6.78]);
  plates(top, [foot, 6.78], [inset(RIM, 0.8), 6.78]);
  plates(top, [inset(RIM, 0.8), DECK - 0.05], [inset(RIM, 0.8), 6.78]);
  top.into(m, PLATE);
  for (let i = 1; i < BELLY.length; i++) {
    const [[a, y0], [b, y1]] = [BELLY[i - 1], BELLY[i]];
    plates(under, [inset(RIM, a), y0], [inset(RIM, b), y1]);
  }
  under.into(m, UNDER);
  // Cut off flat where it meets the wall towards the lane.
  const end: Point[] = [
    [6.95, 6.5],
    [6.95, 6.38],
    [6.5, 6],
    [5.75, 5.6],
    [4.8, 5.25],
    [4.8, 6.78],
    [6.33, 6.78],
  ];
  m.sheet(
    end.length - 2,
    1,
    (u, v) => {
      const i = Math.round(u * (end.length - 2));
      const [z, y] = v ? end[i + 1] : end[0];
      return [5.8, y, z];
    },
    paint("#e6e2d8", 0.1),
  );
  // The glass leans out over the plates.
  const [low, high] = [inset(RIM, 0.66), inset(RIM, 0.3)];
  const behind = inset(RIM, 0.36);
  for (let i = 1; i < RIM.length; i++) {
    const [a, b, c, d] = [low[i - 1], low[i], high[i], high[i - 1]];
    pane(
      m,
      [
        [a[0], 6.79, a[1]],
        [b[0], 6.79, b[1]],
        [c[0], 7.82, c[1]],
        [d[0], 7.82, d[1]],
      ],
      { hex: "#a9c0b9", body: 0.72 },
    );
    const [e, f] = [behind[i - 1], behind[i]];
    rails.quad(
      [d[0], 7.86, d[1]],
      [c[0], 7.86, c[1]],
      [f[0], 7.86, f[1]],
      [e[0], 7.86, e[1]],
    );
  }
  rails.band(high, 7.8, 7.86).into(m, WHITE);
}

const STONES = paved("#a4978d", 0.55, 0.27);
const COPING = paved("#aa9e95", 0.6, 0.4);
/** Edge of the deck towards the ramp and the hotel. */
const EAST = path([
  [6.2, -4.8],
  [30, -4.8],
  [31.5, 9],
  [31.5, 14.4],
  [29.4, 16.3],
  [24, 31.8],
]);
/** Where cars set down, behind the white wall with the name. */
const RAMP = path([
  [58.6, -6.6],
  [58.6, 15.2],
  [38.2, 15.2],
]);

function water(m: Street, [u, v]: Point, a: number, b: number, turn: number) {
  const ring = (d: number, n = 48) =>
    oval(a + d, b + d, n, turn).map(([x, z]): Point => [x + u, z - v]);
  const band = (from: number, to: number, y: number, look: typeof STONES) => {
    const [p, q] = [ring(from), ring(to)];
    m.sheet(
      48,
      1,
      (s, t) => {
        const [x, z] = (t ? q : p)[Math.round(s * 48) % 48];
        return [x, y, z];
      },
      look,
      [30, 0.6],
    );
  };
  band(0.42, 0, DECK + 0.045, COPING);
  band(0.02, -0.13, DECK + 0.03, paint("#27406b", 0.1));
  m.plate({ y: DECK + 0.015, p: ring(0) }, metal("#35688f", 0.4));
  // A dark line of tiles marks the deep part.
  band(-1.2, -1.38, DECK + 0.03, paint("#29447a", 0.2));
}

/** Louvred hut of the pool pumps, its roof cut off to let the air out. */
function hut(m: Street) {
  const [u0, u1, v0, v1] = [20.35, 22.75, 14.55, 16];
  const box = (d: number) =>
    path([
      [u1 - d, v0],
      [u1 - d, v1 - d],
      [u0 + d, v1 - d],
      [u0 + d, v0],
    ]);
  const slats = louvres("#f0efe9", 1.2, 0.1);
  const y = DECK;
  m.tower(
    [
      { y, p: box(0) },
      { y: y + 2.05, p: box(0) },
      { y: y + 2.85, p: box(0.62) },
    ],
    slats,
    null,
  );
  m.plate({ y: y + 2.6, p: box(0.5) }, BLACK);
  m.box([u0 + 1.2, y, -v1 - 0.02], [0.05, 1.95, 0.03], WHITE);
}

function furniture(m: Street) {
  // Steel ladder on the far rim of the pool.
  for (const s of [-0.26, 0.26])
    rod(
      m,
      [
        [15.7 + s * 0.6, DECK - 0.1, -20.6 + s * 0.8],
        [15.7 + s * 0.6, DECK + 0.85, -20.6 + s * 0.8],
        [16.05 + s * 0.6, DECK + 1, -20.4 + s * 0.8],
        [16.4 + s * 0.6, DECK + 0.85, -20.1 + s * 0.8],
        [16.4 + s * 0.6, DECK, -20.1 + s * 0.8],
      ],
      0.022,
      STEEL,
      5,
    );
  // White railing between the pools.
  const line = path([
    [4.44, 16.7],
    [5.6, 16.45],
    [6.7, 15.95],
    [7.27, 15.3],
    [7.3, 14.5],
    [7.15, 13.6],
  ]);
  const f = new Faces();
  f.rails(line, [DECK + 0.12, DECK + 0.95], 0.06).into(m, WHITE);
  m.fine = true;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12);
    for (const k of count(0, n - 1))
      m.blade(
        [
          a[0] + ((b[0] - a[0]) * k) / n,
          DECK + 0.12,
          a[1] + ((b[1] - a[1]) * k) / n,
        ],
        0.03,
        0.84,
        0,
        WHITE,
      );
  }
  m.fine = false;
  for (const [u, v, turn] of [
    [12.2, 13.2, 2.7],
    [4.4, 12.2, 2.2],
    [2.9, 11.6, 2.2],
  ])
    sunbed(m, [u, DECK, -v], turn);
  for (const [u, v] of [
    [-0.95, 12.35],
    [-0.45, 11.3],
  ])
    turned(
      m,
      [u, DECK, -v],
      [
        [0.4, 0],
        [0.42, 0.62],
        [0.36, 0.62],
        [0.35, 0.4],
        [0, 0.38],
      ],
      paint("#d9d5cd", 0.05),
      18,
    );
  for (const [u, v] of [
    [-0.8, -2.85],
    [-4.55, 0.4],
    [-7.1, 13.6],
    [2.6, 23.2],
    [14, 28.2],
  ]) {
    bollard(m, [u, DECK, -v], { kind: "lamp" });
    pool(m, [u, DECK, -v], 7, "#d9f2dc", 0.5);
  }
  // Clipped hedge behind the glass of the round end.
  hedge(m, inset(RIM, 1.75).slice(9, 21), DECK, {
    wide: 1.25,
    high: 0.95,
    green: "olive",
  });
  // White troughs with small trees close the deck towards the hotel.
  for (const i of count(0, 5)) {
    const t = 1.3 + i * 2.55;
    const [u, v] = [22.55 + t * 0.342, 31.1 - t * 0.94];
    planter(m, [u, DECK, -v], 0.35 - Math.PI / 2, {
      long: 2.4,
      deep: 0.75,
      high: 0.55,
      color: "#efece4",
      hedge: 1.55,
    });
  }
}

export function kgDeck(m: Street) {
  brim(m);
  m.plate({ y: DECK, p: [...inset(RIM, 0.78), ...EAST] }, STONES);
  water(m, [10.75, 19.2], 5.6, 3.45, 0.39);
  water(m, [3.95, 13.95], 2.25, 2.25, 0);
  hut(m);
  furniture(m);
  // Edge towards the hotel: glass behind the troughs, white slabs below it.
  const edge = EAST.slice(3).reverse();
  const f = new Skin();
  f.sides(edge, 5.1, DECK + 0.1).into(m, UNDER);
  for (let i = 1; i < edge.length; i++) {
    const [a, b] = [edge[i - 1], edge[i]];
    pane(
      m,
      [
        [a[0], DECK + 0.1, a[1]],
        [b[0], DECK + 0.1, b[1]],
        [b[0], DECK + 1.15, b[1]],
        [a[0], DECK + 1.15, a[1]],
      ],
      { hex: "#a9c0b9", body: 0.55 },
    );
  }
  // The wall of the ramp, white slabs over a black base.
  const wall = new Skin();
  wall.sides(RAMP, 5.2, 7.4).sides(inset(RAMP, 0.24).reverse(), DECK, 7.4);
  wall.into(m, slabs("#f4f2ec", 0, 0.12));
  const cap = new Faces();
  const inner = inset(RAMP, 0.24);
  for (let i = 1; i < RAMP.length; i++) {
    const [a, b, c, d] = [RAMP[i - 1], RAMP[i], inner[i], inner[i - 1]];
    cap.quad(
      [a[0], 7.4, a[1]],
      [b[0], 7.4, b[1]],
      [c[0], 7.4, c[1]],
      [d[0], 7.4, d[1]],
    );
  }
  cap.into(m, WHITE);
  const floor = path([
    [31.5, 9],
    [31.5, 14.4],
    [38.2, 15.1],
    [58.5, 15.1],
    [58.5, -6.5],
    [55, -6.4],
    [50, 6],
  ]);
  m.plate({ y: DECK, p: floor }, paint("#b5b1ab", 0.05));
  m.plate({ y: 5.2, p: floor }, paint("#8f8b85", 0.05));
  const base = path([
    [57.6, -6.4],
    [57.6, 13.9],
    [33, 13.9],
  ]);
  new Faces().band(base, -0.6, 5.2).into(m, BLACK);
  hedge(m, inset(RAMP, 0.95).slice(1), DECK, { wide: 0.7, high: 1.1 });
  const blue = { color: "#2b3f96", weight: 700, deep: 0.05 };
  letters(m, "KG", [50.2, 6.1, -15.22], Math.PI, { ...blue, high: 1.15 });
  letters(m, "TOWER", [46.9, 5.88, -15.22], Math.PI, { ...blue, high: 0.62 });
}

/** Round columns of polished steel under the brim, rings at head and foot. */
export function column(m: Street, u: number, v: number, foot: number) {
  const steel = chrome("#8e949b");
  const at: [number, number, number] = [u, 0, -v];
  turned(
    m,
    at,
    [
      [0.3, foot],
      [0.3, 5.3],
    ],
    steel,
    18,
  );
  const ring = (y: number, r: number, high: number) =>
    turned(
      m,
      at,
      [
        [0.3, y],
        [r, y + 0.02],
        [r + 0.02, y + high / 2],
        [r, y + high - 0.02],
        [0.3, y + high],
      ],
      steel,
      18,
    );
  for (const y of [3.55, 3.8, 4.05]) ring(y, 0.37, 0.15);
  ring(foot + 0.3, 0.32, 0.05);
}
