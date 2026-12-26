// The flats that line the trunk of Palm Jumeirah: twenty Shoreline houses in cream
// plaster with round corner towers, and the ten blocks of Golden Mile in ochre above
// their shops. Plans and storeys are mapped, the looks after street pictures
// (KartaView, May 2022 to February 2023) and dubai360 (2021). Unchanged since.
import {
  type Finish,
  facade,
  grow,
  Model,
  paint,
  rect,
  tile,
  turned,
} from "./coat";
import type { Point } from "./kit";
import {
  boxOn,
  gable,
  onWalls,
  plant,
  plot,
  soffit,
  span,
} from "./palm-coast-kit";
import { Street } from "./street-kit";
import { letters } from "./street-signs";

const { PI } = Math;

// ----- Shoreline Apartments -----

/**
 * Middle in world metres, height of the roof and the name over the porch (the map
 * calls the sixth Palm Terrace, no picture shows its sign); the court looks at the road.
 * Then the end where a ramp of the car park runs below the first floor, right 1 or
 * left -1, twice as much if it reaches the round tower; and 1 for a parking lane
 * along the slanted wall on the right.
 */
type House = [number, number, number, string, number?, number?];
const SEA_TURN = -0.6966;
const LAND_TURN = -0.7008 + PI;
const SEA_ROW: House[] = [
  [-12430.7, 9981.9, 49, "Al Basari", 2],
  [-12515.5, 9914.3, 45, "Al Dabas", -1, 1],
  [-12602.8, 9841.2, 41, "Al Sultana", 2],
  [-12685.7, 9772.5, 41, "Jash Falqa", -1, 1],
  [-12774, 9699.4, 45, "Al Hatimi", 2],
  [-12856.7, 9630.5, 49, "", -1, 1],
  [-13129.7, 9403.5, 49, "Al Haseer", 2],
  [-13213.4, 9333.3, 45, "Al Nabat", 0, 1],
  [-13300.5, 9260.1, 45, "Al Msalli", 2],
  [-13384.2, 9191.6, 41, "Al Das", 0, 1],
];
const LAND_ROW: House[] = [
  [-12538.4, 10084.2, 49, "Al Khushkar", 1],
  [-12625, 10011.3, 45, "Al Hamri", -2],
  [-12713, 9937.8, 41, "Jash Hamad", 1],
  [-12800.2, 9866.7, 41, "Abu Keibal", -2],
  [-12888, 9793.2, 45, "Al Shahla", 1],
  [-12975.2, 9720.6, 49, "Al Tamr", -2],
  [-13214.7, 9520.2, 49, "Al Hallawi", 2],
  [-13302.7, 9448.4, 45, "Al Sarrood", -2],
  [-13391, 9375.4, 45, "Al Anbara", 1],
  [-13477, 9302.2, 41, "Al Habool", -2],
];

/** Right half of the plan from the sea side to the court, its mirror is the left. */
// biome-ignore format: a table of coordinates
const HALF: Point[] = [[7.2, -23.6], [7.2, -20.9], [14.5, -20.9], [28, -6.6], [30.4, -8.2], [44.4, 7.2], [40.6, 10.9], [43.6, 14.8], [33.6, 23.6], [18.6, 23.6], [18.6, 11.4], [12.4, 5.1]];
const whole = (right: Point[], left: Point[]) => [
  ...right,
  ...[...left].reverse().map(([x, z]): Point => [-x, z]),
];
const PLAN = whole(HALF, HALF);
/** The right half at the ground: behind the ramp at its end, or behind the lane. */
const foot = (ramp: boolean, lane: boolean) =>
  HALF.map((p, i): Point => {
    if (ramp && i === 8) return [37.4, 20.2];
    if (ramp && i === 9) return [18.6, 20.2];
    if (lane && i === 7) return [42.1, 12.8];
    if (lane && i === 8) return [30.8, 23.6];
    return p;
  });
/** Height of the ground floor, and so of the ramps below the others. */
const LOW = 4.5;

const CREAM = "#ddd5c1";
const cream = paint(CREAM, 0.14);
const edge = paint("#e4ddcb", 0.18);
const roof = paint("#c9c1ae");
const base = paint("#b29f82", 0.2);
const GREEN = "#2f6b60";

const flats = (storey: number) => ({
  /** Single windows, two metres wide. */
  single: facade(CREAM, GREEN, {
    pane: 4.4,
    storey,
    band: 0.5,
    pier: 0.56,
    depth: 0.35,
  }),
  /** A column of windows with panels of lattice between them. */
  strip: facade("#cfc7b3", GREEN, {
    pane: 2.7,
    storey,
    band: 0.44,
    pier: 0.12,
    depth: 0.3,
  }),
  balcony: facade(CREAM, "#39423e", {
    pane: 5.8,
    storey,
    band: 0.33,
    pier: 0.14,
    depth: 1.8,
  }),
  /** Green glass before a stair, from the ground to the roof. */
  slot: facade("#7f9c8c", "#356a5b", {
    pane: 1.4,
    storey: 1.3,
    band: 0.12,
    pier: 0.1,
    depth: 0.12,
  }),
});

/**
 * Round tower at a corner: a ring half way up and a lantern or a crown on top. It
 * stands on the ground or hangs on the wall over a ramp.
 */
function minaret(
  m: Model,
  [x, z]: Point,
  high: number,
  lantern: boolean,
  hangs = false,
) {
  const ring = high * 0.56;
  turned(
    m,
    [x, 0, z],
    [
      ...(hangs
        ? ([
            [0.05, LOW],
            [2.4, 5.6],
          ] as Point[])
        : ([
            [2.9, 0],
            [2.9, 4.4],
            [2.4, 5],
          ] as Point[])),
      [2.3, ring - 1.2],
      [3.1, ring],
      [3.1, ring + 1.1],
      [2.1, ring + 1.1],
      [2.05, high],
      [2.9, high + 1.4],
      [2.9, high + 2],
      [1.5, high + 2],
    ],
    cream,
    14,
  );
  if (lantern) {
    turned(
      m,
      [x, high + 2, z],
      [
        [1.35, 0],
        [1.35, 2.3],
      ],
      paint("#8f8a7c", 0.3),
      8,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      m.box(
        [x + Math.cos(a) * 1.75, high + 2, z + Math.sin(a) * 1.75],
        [0.42, 2.4, 0.42],
        edge,
        -a,
      );
    }
    turned(
      m,
      [x, high + 4.3, z],
      [
        [2.25, 0],
        [2.25, 0.5],
        [1.85, 0.6],
        [1.6, 1.6],
        [0.9, 2.4],
        [0.12, 2.75],
        [0.05, 3.6],
      ],
      edge,
      12,
    );
  } else
    turned(
      m,
      [x, high + 2, z],
      [
        [1.9, 0],
        [1.9, 0.9],
        [3, 1.7],
        [3, 2.4],
        [1.2, 2.45],
        [0.05, 2.9],
      ],
      edge,
      14,
    );
  // Arched slits above the ring, little round balconies below it.
  m.fine = true;
  for (let y = ring + 2; y < high - 2; y += 3.9)
    for (const a of [0.4, 2.5, 4.6])
      m.box(
        [x + Math.cos(a) * 2.02, y, z + Math.sin(a) * 2.02],
        [0.3, 1.7, 0.75],
        paint("#5b6660"),
        -a,
      );
  for (let y = 9; y < ring - 3; y += 3.9)
    turned(
      m,
      [x + (x < 0 ? -1.7 : 1.7), y, z + 0.7],
      [
        [0.3, -0.7],
        [1.35, 0],
        [1.35, 1],
        [1.15, 1],
        [1.15, 0.1],
      ],
      edge,
      10,
    );
  m.fine = false;
}

export function shorelineHouse(
  [, , high, words, ramp = 0, lane = 0]: House,
  turn: number,
) {
  const m = new Street(900, 160);
  const storey = (high - 4.6) / Math.round((high - 4.6) / 3.95);
  const look = flats(storey);
  // Ground floor in brown stone, eleven storeys of plaster and a crested cornice.
  m.solid(
    grow(whole(foot(ramp > 0, lane > 0), foot(ramp < 0, false)), 0.35),
    0,
    LOW,
    facade("#b29f82", "#39403a", {
      pane: 6.2,
      storey: LOW,
      band: 0.3,
      pier: 0.52,
      depth: 1,
    }),
    roof,
  );
  m.solid(grow(PLAN, 0.6), LOW, 5, base, base);
  soffit(m, grow(PLAN, 0.6), LOW, base);
  m.solid(PLAN, 4.7, high, cream, roof);
  m.tower(
    [
      { y: high - 0.5, p: PLAN },
      { y: high - 0.1, p: grow(PLAN, 0.55) },
      { y: high + 1.1, p: grow(PLAN, 0.55) },
      { y: high + 1.11, p: grow(PLAN, 0.1) },
      { y: high + 0.05, p: grow(PLAN, 0.1) },
    ],
    edge,
    null,
  );
  /** A strip on a wall, `up` metres higher than the roof. */
  const on = (a: Point, b: Point) => {
    const box = boxOn(m, a, b);
    return (at: number, w: number, finish: Finish, out: number, up = 0) =>
      box(at, w, finish, out, 4.7, high + up);
  };
  for (const s of [-1, 1]) {
    const p = (i: number): Point => [HALF[i][0] * s, HALF[i][1]];
    const wall = (i: number) =>
      s > 0 ? on(p(i), p(i + 1)) : on(p(i + 1), p(i));
    const l = (i: number) => span(p(i), p(i + 1)).l;
    /** Metres from the corner nearer to the sea on either half. */
    const u = (i: number, at: number) => (s > 0 ? at : l(i) - at);
    // Diagonal to the sea: balconies, a raised bay with windows, single windows.
    let put = wall(2);
    put(u(2, 4.2), 5.8, look.balcony, 0.3);
    put(u(2, 10.6), 5.4, cream, 1.2, 3.4);
    put(u(2, 10.6), 2.7, look.strip, 1.4, -1);
    put(u(2, 16.4), 4.4, look.single, 0.1);
    // Outer diagonal between two round towers.
    put = wall(4);
    put(u(4, 5), 5.8, look.balcony, 0.3);
    put(u(4, 11.4), 6.2, cream, 1.3, 3.4);
    put(u(4, 11.4), 2.7, look.strip, 1.5, -1);
    put(u(4, 16.8), 2.9, look.balcony, 0.3);
    // Blank wall with small windows and the glass of the stairs.
    put = wall(7);
    put(u(7, 9.4), 1.4, look.slot, 0.15, 0.4);
    put(u(7, 4.4), 4.4, look.single, 0.1);
    put(u(7, 11.2), 3.9, cream, 0.7, 3.6);
    m.box([s * 35.6, high + 3.6, 21.2], [4.9, 0.9, 4.9], edge, s * -0.72);
    // End towards the road: two columns of windows.
    put = wall(8);
    put(u(8, 4.2), 2.7, look.strip, 0.25, -1);
    put(u(8, 9.4), 2.7, look.strip, 0.25, -1);
    put = wall(9);
    put(u(9, 6.2), 8.8, look.single, 0.1);
    put = wall(10);
    put(u(10, 4.4), 5.8, look.balcony, 0.3);
    minaret(m, [s * 42, 11.2], high, false);
    minaret(m, [s * 28.8, -7.9], high - 1, true);
    minaret(m, [s * 18.8, 23], high - 0.5, true, ramp === s * 2);
    // Set-back flats on the roof with their own cornice.
    const attic = plot(s * 23.5, 3.5, 17, 13, s * 0.82);
    m.solid(attic, high, high + 4.2, look.single, roof);
    m.solid(grow(attic, 0.5), high + 4.2, high + 5, edge, roof);
  }
  // Middle: balconies to the sea and to the court, a high attic behind them.
  m.box([0, 4.7, -23.4], [11.6, high - 6, 0.9], look.balcony);
  m.box([0, 4.7, 5.2], [23.2, high - 6, 0.7], look.balcony);
  const attic = rect(20, 15).map(([x, z]): Point => [x, z - 10]);
  m.solid(attic, high, high + 5, look.single, roof);
  m.solid(grow(attic, 0.6), high + 5, high + 6, edge, roof);
  plant(m, attic, high + 6, 4);
  // Porch in the court: segmental arches, a flat cornice and a white dome.
  m.box([0, 0, 15.4], [15, 4.9, 9.6], base);
  m.box([0, 4.9, 15.4], [16.2, 0.8, 10.8], paint("#c3b091", 0.25));
  for (const x of [-4.9, 0, 4.9]) {
    m.box([x, 0, 20.24], [3.7, 3.5, 0.12], paint("#4b443b", 0.3));
    m.box([x, 3.5, 20.24], [2.6, 0.5, 0.12], paint("#4b443b", 0.3));
  }
  if (words)
    letters(m, words, [-3.4, 4.46, 20.21], 0, {
      high: 0.42,
      color: "#7d5d3f",
      deep: 0.05,
    });
  turned(
    m,
    [0, 5.7, 14],
    [
      [3.6, 0],
      [3.6, 0.5],
      [3.3, 0.6],
      [2.9, 1.9],
      [1.9, 2.9],
      [0.05, 3.4],
    ],
    paint("#ece6d8", 0.3),
    18,
  );
  const g = m.build();
  g.rotation.y = turn;
  return g;
}

// ----- Golden Mile -----

const MILE_TURN = -0.6852;
/** Middles of the blocks 1 to 10. */
const MILE: Point[] = [
  [-12622.8, 10151],
  [-12706.5, 10083.3],
  [-12780.6, 10022.9],
  [-12859.5, 9959.7],
  [-12933.5, 9898.9],
  [-13010.5, 9832.7],
  [-13293.1, 9599.6],
  [-13364.3, 9541.3],
  [-13440.9, 9478.2],
  [-13512.3, 9419],
];

const OCHRE = "#b0977a";
/** The sixth block has a ramp of the car park at either end. */
const RAMPS: Point[] = [
  [-42.7, 3.6],
  [-39.9, 3.6],
  [-39.7, 16.2],
  [38.4, 16.2],
  [38.6, 6.8],
  [42.7, 6.9],
  [42.7, -16.2],
  [-42.7, -16.2],
];
export function goldenMile(foot?: Point[]) {
  const m = new Model(900);
  const wall = paint(OCHRE, 0.1);
  const pale = paint("#bda586", 0.14);
  const flat = paint("#b9a68b");
  const storey = 3.6;
  const small = facade(OCHRE, "#3f3a33", {
    pane: 3.7,
    storey,
    band: 0.46,
    pier: 0.52,
    depth: 0.4,
  });
  const loggia = facade(OCHRE, "#3a332c", {
    pane: 4.1,
    storey,
    band: 0.32,
    pier: 0.26,
    depth: 1.6,
  });
  // Shops in dark brown stone behind an arcade, awnings over their windows.
  const [w, d, top] = [84.4, 31.4, 41];
  if (foot) soffit(m, rect(w + 1, d + 1), 5.2, pale);
  m.solid(
    foot ?? rect(w, d),
    0,
    5.2,
    facade("#6d5642", "#3b3f40", {
      pane: 5.3,
      storey: 5.2,
      band: 0.24,
      pier: 0.22,
      depth: 1.4,
    }),
    flat,
  );
  m.solid(rect(w + 1, d + 1), 5.2, 5.9, pale, flat);
  m.solid(rect(w - 0.6, d - 0.6), 5.9, 9.5, small, flat);
  m.solid(rect(w + 0.2, d + 0.2), 9.5, 10.1, pale, flat);
  m.fine = true;
  for (const s of [-1, 1])
    for (let i = 0; i < 16; i++)
      // No awning over the ramp.
      if (i % 4 !== 3 && !(foot && s > 0 && !i))
        m.box(
          [-w / 2 + 2.6 + i * 5.3, 3.5, s * (d / 2 + 0.7)],
          [4.2, 0.12, 1.7],
          paint(i % 3 ? "#7b2f27" : "#d8cbb4", 0.2),
          0,
          s * 0.34,
        );
  m.fine = false;
  /** Part of the upper house from x0 to x1: its depth and height. */
  const wing = (x0: number, x1: number, deep: number, high: number) => {
    const p = plot((x0 + x1) / 2, 0, x1 - x0, deep);
    m.solid(p, 10.1, high, small, flat);
    m.tower(
      [
        { y: high - 0.6, p },
        { y: high - 0.3, p: grow(p, 0.45) },
        { y: high + 1, p: grow(p, 0.45) },
        { y: high + 1.01, p: grow(p, 0.05) },
        { y: high, p: grow(p, 0.05) },
      ],
      pale,
      null,
    );
    return p;
  };
  // Two heads and a hump in the middle, lower houses with terraces between them.
  const parts: [number, number, number, number][] = [
    [-42, -25, 28.6, top],
    [-25, -9, 24, top - 7.2],
    [-9, 9, 27.4, top - 1.8],
    [9, 25, 24, top - 7.2],
    [25, 42, 28.6, top],
  ];
  for (const [x0, x1, deep, high] of parts) {
    const p = wing(x0, x1, deep, high);
    const tall = high > top - 5;
    onWalls(p, tall ? 8.4 : 8, 13, (x, z, turn, i) => {
      // Bays of loggias under a round gable, plain bays beside them.
      const h = high - (i % 2 ? 3.6 : 0) - 0.8;
      m.box([x, 5.9, z], [5.4, h - 5.9, 2.4], i % 2 ? small : loggia, turn);
      if (i % 2) m.box([x, h, z], [6, 0.7, 3], pale, turn);
      else {
        gable(m, x, z, h, turn, 5.4, 2.3, wall, 2.4);
      }
    });
    if (tall) {
      const attic = plot((x0 + x1) / 2, 0, (x1 - x0) * 0.62, deep * 0.55);
      m.solid(attic, high, high + 4, small, flat);
      m.solid(grow(attic, 0.4), high + 4, high + 4.7, pale, flat);
      for (const s of [-1, 1])
        turned(
          m,
          [(x0 + x1) / 2 + s * (x1 - x0) * 0.36, high, s * deep * 0.34],
          [
            [1.9, 0],
            [1.9, 2.4],
            [2.2, 2.5],
            [2.1, 3],
            [1.6, 3.9],
            [0.05, 4.5],
          ],
          pale,
          12,
        );
    }
    plant(m, p, high, 3, tile("#a99a80", 0.02));
  }
  const g = m.build();
  g.rotation.y = MILE_TURN;
  return g;
}

/** Everything of this file with its place, for the registration in coast.ts. */
export const palmFlats = [
  ...SEA_ROW.map((at) => ({
    name: "Shoreline Apartments",
    at: [at[0], at[1]] as Point,
    build: () => shorelineHouse(at, SEA_TURN),
  })),
  ...LAND_ROW.map((at) => ({
    name: "Shoreline Apartments",
    at: [at[0], at[1]] as Point,
    build: () => shorelineHouse(at, LAND_TURN),
  })),
  ...MILE.map((at, i) => ({
    name: "Golden Mile",
    at,
    build: () => goldenMile(i === 5 ? RAMPS : undefined),
  })),
];
