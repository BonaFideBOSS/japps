// Abdulrahman Siddik Mosque at the end of the trunk of Palm Jumeirah: cream stone
// cubes, a dome of blue glass under a net of white ribs and a slender minaret of
// two slabs and a fin. Plan measured in aerial pictures of 2019, heights in a
// picture from the street; seen unchanged on 26 February 2023.
// Local x points east, +z south.
import {
  type Finish,
  facade,
  finned,
  Model,
  metal,
  oval,
  paint,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { type Box, DOWN, panes, Skins } from "./palm-homes-kit";

export const MOSQUE_AT: Point = [-15072.4, 7979.9];
const TURN = 0.1657;

const WALL = paint("#ebe1d2", 0.35);
const WHITE = paint("#f2ede3", 0.35);
const ROOF = paint("#cdbba4", 0.04);
const RIB = paint("#f1efe9", 0.5);
const GLASS = panes("#dfe3e0", "#39506a", 1.2);
/** Glazed tiles with stars, one above the other in the slabs of the minaret. */
const STARS = facade("#dfe2dc", "#66756f", {
  pane: 1.6,
  storey: 1.6,
  band: 0.14,
  pier: 0.1,
  depth: 0.12,
});
const CURTAIN = facade("#d5dedb", "#5f8c88", {
  pane: 2.4,
  storey: 3.2,
  band: 0.03,
  pier: 0.03,
  depth: 0.08,
});
const LANTERN = finned("#e9ebe6", "#5a6a6c", 0.7, 0.9);
const DARK = paint("#5b5047");
const SAIL = paint("#e6dbc7", 0.12);
const SHADE = paint("#eef0f2", 0.1);
const POST = metal("#cfcbc2");
const UNIT = metal("#dfdfda");
const LATTICE = panes("#d9d2c4", "#4a5658", 0.5);

/** The dome: glass between ribs that part and meet like pointed arches. */
function dome(m: Model, foot: number) {
  const [r, h] = [4.05, 6.3];
  const at = (a: number, t: number, out = 0): Vec => {
    // A little fuller than half a ball, drawn to a soft point.
    const s = Math.cos((t * Math.PI) / 2) ** 0.82;
    return [
      Math.cos(a) * (r * s + out),
      foot + h * Math.sin((t * Math.PI) / 2) ** 0.96,
      Math.sin(a) * (r * s + out),
    ];
  };
  const steps = [0, 0.16, 0.32, 0.48, 0.64, 0.8, 0.92, 1];
  turned(
    m,
    [0, 0, 0],
    steps.map((t): Point => {
      const [x, y] = at(0, t);
      return [x, y];
    }),
    GLASS,
    28,
  );
  const n = 28;
  const ribs = new Skins();
  /** A flat band on the glass from one place to the next. */
  const band = (a0: number, t0: number, a1: number, t1: number, w: number) => {
    const [p0, p1] = [
      w / (r * Math.cos(t0 * 1.35)),
      w / (r * Math.cos(t1 * 1.35)),
    ];
    const q = [
      at(a0 - p0, t0, 0.06),
      at(a1 - p1, t1, 0.06),
      at(a1 + p1, t1, 0.06),
      at(a0 + p0, t0, 0.06),
    ];
    ribs.face(RIB, ...(q as [Vec, Vec, Vec, Vec]));
  };
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const part = Math.PI / n;
    band(a, 0, a, 0.3, 0.09);
    // From there each rib leans to both sides and crosses its neighbours.
    for (const s of [-1, 1])
      [0.3, 0.42, 0.54, 0.66, 0.78, 0.88].forEach((t, k, list) => {
        if (k)
          band(
            a + s * part * (k - 1) ** 1.25,
            list[k - 1],
            a + s * part * k ** 1.25,
            t,
            0.075,
          );
      });
  }
  ribs.into(m);
  m.solid(oval(1.1, 1.1, 10), foot + h - 0.42, foot + h - 0.05, RIB, RIB);
  m.bar(
    [
      [0, foot + h - 0.1, 0],
      [0, foot + h + 1.7, 0],
    ],
    0.05,
    POST,
    6,
  );
  // The crescent opens upwards.
  m.bar(
    Array.from({ length: 9 }, (_, i): Vec => {
      const a = -Math.PI / 2 + (i / 8 - 0.5) * 4.6;
      return [Math.cos(a) * 0.34, foot + h + 2 + Math.sin(a) * 0.34, 0];
    }),
    0.045,
    POST,
    5,
  );
}

function minaret(m: Model, s: Skins) {
  const slab = (
    x0: number,
    x1: number,
    top: number,
    from: number,
    to: number,
  ) => {
    s.block(WHITE, WHITE, [x0, -25.4, x1, -21.2], DOWN, top);
    // A column of tiles on the south and on the north side.
    s.wall(STARS, [from, -21.17], [to, -21.17], 6.4, top - 0.9);
    s.wall(STARS, [to, -25.43], [from, -25.43], 6.4, top - 0.9);
  };
  slab(-3.5, -0.1, 37.6, -2.1, -0.5);
  slab(-0.1, 2.3, 46.6, 0.3, 1.9);
  // The round gallery at the top, glazed, behind the fin.
  m.solid(
    oval(2, 2, 18).map(([x, z]): Point => [x + 0.5, z - 23.3]),
    46.6,
    50.2,
    LANTERN,
    ROOF,
  );
  m.solid(
    oval(2.15, 2.15, 18).map(([x, z]): Point => [x + 0.5, z - 23.3]),
    50.2,
    50.6,
    WHITE,
    ROOF,
  );
  s.block(WHITE, WHITE, [2.3, -26.2, 3.05, -20.6], DOWN, 54);
}

/** Cloth between four corners, sagging in the middle. */
function sail(m: Model, finish: Finish, corners: Vec[], sag: number) {
  const [a, b, c, d] = corners;
  const mix = (p: Vec, q: Vec, t: number) =>
    p.map((v, k) => v + (q[k] - v) * t) as Vec;
  m.sheet(
    8,
    8,
    (u, v) => {
      const q = mix(mix(a, b, u), mix(d, c, u), v);
      q[1] -= sag * 16 * u * (1 - u) * v * (1 - v);
      return q;
    },
    finish,
  );
}

export function palmMosque() {
  const m = new Model(260);
  const s = new Skins();
  const flat = (box: Box, top: number, rim = 0.6) =>
    s.terrace(WALL, WHITE, ROOF, box, [DOWN, top, rim], 0.35);
  // The hall, and the step in its roof that carries the dome.
  flat([-8.6, -16.6, 9, 17.8], 13.9);
  s.block(WALL, ROOF, [-6, -8.6, 6.3, 10.6], 13.9, 15.4);
  s.drum(WHITE, [0, 0], 5.7, 15.4, 16.5, 8);
  s.disc(WHITE, [0, 0], 5.7, 16.5, 8);
  dome(m, 16.5);
  minaret(m, s);
  // Lower cubes: the ablution rooms and the school.
  flat([15.6, 23.6, 24.2, 35], 8.6);
  flat([17.2, 12.2, 24.8, 23.6], 8.2);
  flat([-1.2, 18, 9.8, 31.2], 7.6);
  flat([3.6, 18, 7.6, 24.5], 10.2, 0.4);
  s.block(DARK, DARK, [-0.6, 26.4, 3, 30.6], 7.7, 7.9);
  flat([13.4, -20.4, 18.2, -10.4], 6);
  // Its corner ends before the lane of the car park.
  flat([10.2, -26.6, 19, -20.4], 5.6);
  flat([14.2, -29, 18.4, -26.6], 6.4, 0.4);
  flat([5.4, -23.4, 9.8, -17], 5.8, 0.4);
  // The women's court under white cloth between two long walls.
  s.block(WALL, WHITE, [18.6, -9.6, 21, 12], DOWN, 6.4);
  s.block(WALL, WHITE, [11, -9.6, 18.6, -8], DOWN, 6.4);
  flat([10.4, -4, 13.4, 4.2], 7.9, 0.3);
  // Cooling units stand in a trough along the eastern rim of the hall.
  for (let i = 0; i < 8; i++) {
    const z = -12.6 + i * 2.9;
    s.block(UNIT, UNIT, [7, z - 1, 8.4, z + 1], 13.95, 15.2);
  }
  // North: a wall of glass with a white box before it.
  s.wall(CURTAIN, [7.6, -16.64], [-7.2, -16.64], 0.4, 10.8);
  s.block(WHITE, WHITE, [-3.6, -18.6, 4, -16.6], DOWN, 6.6);
  s.opening(DARK, [4, -18.6], [-3.6, -18.6], [3.8, 0.05, 2.4, 3.2]);
  // West: a screen wall two metres before the hall, slots of light behind it.
  s.block(WALL, WHITE, [-11.2, -8, -10.7, 6], DOWN, 6.2);
  s.row(GLASS, [-8.6, -14], [-8.6, 16], 9, [1.2, 0.55, 9.6]);
  s.row(GLASS, [9, 9], [9, -15], 4, [9, 0.55, 3.6]);
  // South: doors in the shade of the sails.
  s.row(DARK, [-8.6, 17.8], [-1.2, 17.8], 2, [0.05, 2, 3.4]);
  s.row(DARK, [-1.2, 31.2], [9.8, 31.2], 3, [0.05, 2.2, 3.2]);
  s.row(LATTICE, [24.8, 23], [24.8, 13], 3, [1.4, 1.3, 1.5]);
  s.row(LATTICE, [21, 11], [21, -9], 5, [1.4, 1.3, 1.5]);
  s.row(LATTICE, [24.2, 34], [24.2, 25], 2, [1.4, 1.3, 1.5]);
  s.into(m);
  // Cream sails over the entrance, white cloth over court and walk.
  sail(
    m,
    SAIL,
    [
      [-6.2, 5, 35],
      [9.6, 7.8, 33],
      [8.6, 4.2, 44],
      [-3, 4, 46],
    ],
    1,
  );
  sail(
    m,
    SAIL,
    [
      [9.6, 7.8, 33],
      [24, 5, 36.4],
      [25, 4, 44],
      [10.6, 6.4, 44],
    ],
    1,
  );
  sail(
    m,
    SAIL,
    [
      [-3, 4, 46],
      [8.6, 6.6, 44.4],
      [12, 4, 53],
      [2, 4.2, 50],
    ],
    0.8,
  );
  sail(
    m,
    SHADE,
    [
      [13.2, 6.1, -7.8],
      [18.6, 6, -7.8],
      [18.6, 5.8, 2],
      [13.2, 5.9, 2],
    ],
    0.5,
  );
  sail(
    m,
    SHADE,
    [
      [13.2, 5.9, 2.2],
      [18.6, 5.8, 2.2],
      [18.6, 5.6, 11],
      [13.2, 5.7, 11],
    ],
    0.5,
  );
  sail(
    m,
    SHADE,
    [
      [21, 5.8, -8],
      [23.4, 4.2, -5],
      [25.3, 3.9, 5],
      [21, 5.4, 3],
    ],
    0.7,
  );
  sail(
    m,
    SHADE,
    [
      [21, 5.4, 3.4],
      [25.4, 3.9, 5.6],
      [27, 3.8, 13.6],
      [21, 5.4, 11.8],
    ],
    0.7,
  );
  for (const [x, z, h] of [
    [-6.2, 35, 5],
    [-3, 46, 4],
    [9.6, 33, 7.8],
    [8.6, 44.2, 6.6],
    [2, 50, 4.2],
    [12, 53, 4],
    [24, 36.4, 5],
    [25, 44, 4],
    [23.4, -5, 4.2],
    [25.35, 5.3, 3.9],
    [27, 13.6, 3.8],
  ])
    m.bar(
      [
        [x, DOWN, z],
        [x, h, z],
      ],
      0.09,
      POST,
      8,
    );
  const group = m.build();
  group.rotation.y = TURN;
  return group;
}
