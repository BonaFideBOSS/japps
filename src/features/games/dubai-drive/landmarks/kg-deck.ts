// The deck round the foot of KG Tower: a brim of white plates with a slanting
// balustrade of frosted glass, two pools, hedge, planters and the white wall of
// the ramp with the name of the house. Same frame as the tower, see kg-kit.ts.
import { lamp, louvres, metal, oval, paint, paved, turned } from "./coat";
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
import { hedge, plant, planter } from "./street-green";
import { bollard, pane, pool, rod, type Street, sunbed } from "./street-kit";
import { letters } from "./street-signs";

const path = (list: Point[]) => list.map(([u, v]) => at(u, v));

/** Outer edge of the brim, left to right as seen from the plaza. */
export const RIM = path([
  [28.3, 21.9],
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
const PLATE = slabs("#d6d3cb", 0, 0.1);
const UNDER = slabs("#c2b9a9", 0, 0.12);
/** The first points of it go round the corner of the lobby. */
export const LOBBY = 4;
/** Over the lobby the underside ends at a band of panels. */
const SHORT: Point[] = [
  [0, 6.38],
  [0.35, 6.02],
  [0.85, 5.65],
  [1.45, 5.3],
];
/** Metres inwards from the edge, and height, along the underside. */
const BELLY: Point[] = [
  [0, 6.38],
  [0.45, 6],
  [1.2, 5.6],
  [2.3, 5.22],
  [3.4, 5.02],
];

/**
 * Plates between two lines along the edge, joints across them alone. All rows
 * that share a `ruler` have their joints in one line.
 */
export function plates(
  s: Skin,
  [p, y0]: [Point[], number],
  [q, y1]: [Point[], number],
  ruler = p,
) {
  let long = 0;
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]];
    const [c, d] = [ruler[i - 1], ruler[i]];
    const end = long + Math.hypot(d[0] - c[0], d[1] - c[1]) / 1.12;
    s.quad(
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [q[i][0], y1, q[i][1]],
        [q[i - 1][0], y1, q[i - 1][1]],
      ],
      [long, 0.4, end, 0.4, end, 1.3, long, 1.3],
    );
    long = end;
  }
}

function brim(m: Street) {
  const [top, under, rails] = [new Skin(), new Skin(), new Faces()];
  const foot = inset(RIM, 0.62);
  plates(top, [RIM, 6.38], [RIM, 6.5]);
  plates(top, [RIM, 6.5], [foot, 6.78]);
  plates(top, [foot, 6.78], [inset(RIM, 0.8), 6.78]);
  plates(top, [inset(RIM, 0.8), DECK - 0.05], [inset(RIM, 0.8), 6.78]);
  top.into(m, PLATE);
  for (const [line, belly] of [
    [RIM.slice(0, LOBBY), SHORT],
    [RIM.slice(LOBBY - 1), BELLY],
  ])
    for (let i = 1; i < belly.length; i++) {
      const [[a, y0], [b, y1]] = [belly[i - 1], belly[i]];
      plates(under, [inset(line, a), y0], [inset(line, b), y1], line);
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
  const [low, high] = [inset(RIM, 0.66), inset(RIM, 0.46)];
  const behind = inset(RIM, 0.52);
  for (let i = 1; i < RIM.length; i++) {
    const [a, b, c, d] = [low[i - 1], low[i], high[i], high[i - 1]];
    pane(
      m,
      [
        [a[0], 6.79, a[1]],
        [b[0], 6.79, b[1]],
        [c[0], 7.34, c[1]],
        [d[0], 7.34, d[1]],
      ],
      { hex: "#a9c0b9", body: 0.72 },
    );
    const [e, f] = [behind[i - 1], behind[i]];
    rails.quad(
      [d[0], 7.38, d[1]],
      [c[0], 7.38, c[1]],
      [f[0], 7.38, f[1]],
      [e[0], 7.38, e[1]],
    );
  }
  rails.band(high, 7.32, 7.38).into(m, WHITE);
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
]);
/** Where cars set down: the white wall with the name, seen from outside. */
const RAMP = path([
  [55.7, 3],
  [49.9, 15.85],
  [28.4, 17],
]);
const [WALL, WALL_TOP] = [4.65, 6.38];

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
  hedge(m, inset(RIM, 1.75).slice(9, 23), DECK, {
    wide: 1.25,
    high: 1.55,
    green: "ficus",
  });
  // Bushes that nobody clips, over the corner of the lobby and towards the car park.
  const wild = inset(RIM, 1.5);
  for (const k of count(0, 13)) {
    const s = k / 13;
    const [a, b] = s < 0.72 ? [wild[0], wild[1]] : [wild[1], wild[2]];
    const w = s < 0.72 ? s / 0.72 : ((s - 0.72) / 0.28) * 0.75;
    plant(
      m,
      [a[0] + (b[0] - a[0]) * w, DECK, a[1] + (b[1] - a[1]) * w],
      "bush",
      {
        wide: 1.35 + (k % 3) * 0.2,
        high: 1.55 + ((k * 5) % 4) * 0.22,
        green: k % 3 ? "ficus" : "olive",
        seed: k + 40,
      },
    );
  }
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
  const edge = [...path([[28, 21.9]]), ...EAST.slice(3).reverse()];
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
  // The wall of the ramp: white slabs over an open car park, the name on it.
  const inner = inset(RAMP, 0.24);
  const wall = new Skin();
  wall
    .sides(RAMP, WALL, WALL_TOP)
    .sides([...inner].reverse(), WALL + 0.6, WALL_TOP);
  wall.into(m, slabs("#f4f2ec", 0, 0.12));
  const cap = new Faces();
  for (let i = 1; i < RAMP.length; i++) {
    const [a, b, c, d] = [RAMP[i - 1], RAMP[i], inner[i], inner[i - 1]];
    cap.quad(
      [a[0], WALL_TOP, a[1]],
      [b[0], WALL_TOP, b[1]],
      [c[0], WALL_TOP, c[1]],
      [d[0], WALL_TOP, d[1]],
    );
  }
  cap.into(m, WHITE);
  const floor = [
    ...path([
      [31.4, 9],
      [31.4, 14.4],
      [29, 16.6],
    ]),
    ...[...inner].reverse(),
    ...path([[36, 0]]),
  ];
  m.plate({ y: WALL + 0.62, p: floor }, paint("#b5b1ab", 0.05));
  m.plate({ y: WALL + 0.02, p: floor }, paint("#4a4843", 0.05));
  // Below it an open hall for cars: black posts of granite, light strips in the
  // ceiling, far back a brown wall with the pale doors of the lifts.
  new Faces()
    .band(
      path([
        [51.5, 1.5],
        [50.8, 3.2],
        [29.5, 3.6],
      ]),
      -0.6,
      WALL,
    )
    .into(m, paint("#131110", 0.03));
  for (const [u, wide] of [
    [46.2, 1.9],
    [41.5, 1.1],
    [34.2, 1.9],
  ])
    m.box([u, 0, -3.62], [wide, 2.4, 0.06], paint("#5f594d", 0.2));
  for (const u of [49.1, 44.6, 39.8, 35, 30.4]) {
    const v = 15.2 + (49.9 - u) * 0.053;
    for (const back of [0, 6.2]) {
      m.box(
        [u, -0.6, back - v],
        [0.7, WALL + 0.6, 0.7],
        paint("#17181a", 0.22),
      );
      // Polish on the side of the street.
      pane(
        m,
        [
          [u + 0.33, 0.1, back - v - 0.36],
          [u - 0.33, 0.1, back - v - 0.36],
          [u - 0.33, WALL, back - v - 0.36],
          [u + 0.33, WALL, back - v - 0.36],
        ],
        { hex: "#000000", body: 0 },
      );
    }
    for (const back of [1.4, 4.6, 8])
      m.box(
        [u + 2.3, WALL - 0.03, back - v],
        [1.3, 0.04, 0.12],
        lamp("#fff1d6", 1.3),
      );
  }
  hedge(m, inset(RAMP, 0.95).slice(1), WALL + 0.62, { wide: 0.7, high: 0.9 });
  const turn = Math.PI - 0.053;
  const blue = { color: "#2a2fae", side: "#1b1f7d", weight: 800, deep: 0.09 };
  const on = (u: number, y: number): [number, number, number] => [
    u,
    y,
    -(15.9 + (49.9 - u) * 0.053),
  ];
  letters(m, "KG", on(45.15, 5.6), turn, { ...blue, high: 1.12, wide: 2.35 });
  letters(m, "TOWER", on(42.05, 5.32), turn, {
    ...blue,
    high: 0.56,
    wide: 3.1,
  });
}

/** Round columns of polished steel under the brim, rings at head and foot. */
export function column(m: Street, u: number, v: number, foot: number) {
  const steel = metal("#c3c8cb", 0.12);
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
