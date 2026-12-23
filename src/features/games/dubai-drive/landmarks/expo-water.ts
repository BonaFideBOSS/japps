// The Surreal water feature at Expo City: three walls that rise out of the
// floor like the inside of a bowl, and a crown of stone horns in the middle.
// The ring follows the mapped outlines; the shapes are judged from frames.
import {
  lamp,
  leaf,
  louvres,
  Model,
  metal,
  paint,
  paved,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

/** World metres of the middle of the ring. */
export const EXPO_WATER: Point = [-12461, 26378.7];

const HIGH = 13;
const STEP = 0.42;
/** Where the walls leave the floor, and where they stand upright. */
const [FOOT, TOP, BACK] = [20.8, 34.4, 39.4];
/** From end to end, in radians from east towards south. */
const WALLS = [
  [-83, 12],
  [31, 136],
  [158, 250],
].map((w) => w.map((a) => (a * Math.PI) / 180));

const STONE = paved("#cdb58f", 2.4, 6.5, 0.35);
const END = paint("#cdb48c", 0.35);
const RIM = paint("#d3bf9d", 0.3);
const FLOOR = paved("#cdbfa8", 1.2, 0.6, 0.5);
const LINE = paved("#a4907a", 1.2, 0.6, 0.4);
const RAIL = metal("#c3c7c9");
/** Black pebbled wall whose ridges carry threads of water. */
const WALL = { ...louvres("#2c2f42", 5, 0.42, 0.13), tint: [98, 108, 138, 0] };
const FALL = {
  ...louvres("#6f7993", 2.6, 0.3, 0.42),
  tint: [214, 222, 235, 90],
};

const polar = (a: number, r: number, y: number): Vec => [
  Math.cos(a) * r,
  y,
  Math.sin(a) * r,
];
/** The face of a wall: t runs from the floor to the rim. */
const curve = (t: number): Point => {
  const a = t * 1.46;
  return [
    FOOT + (TOP - FOOT) * (Math.sin(a) / Math.sin(1.46)),
    0.06 + HIGH * ((1 - Math.cos(a)) / (1 - Math.cos(1.46))),
  ];
};
/** The battered back, from the rim down. */
const back = (t: number): Point => [
  TOP + 0.9 + (BACK - TOP - 0.9) * t,
  HIGH * (1 - t),
];

function wall(m: Model, [from, to]: number[], seed: number) {
  const long = (to - from) * 30;
  const n = Math.ceil(long / 2);
  const angle = (v: number) => from + (to - from) * v;
  m.sheet(12, n, (u, v) => polar(angle(v), ...curve(u)), WALL, [22, long]);
  m.sheet(
    n,
    1,
    (u, v) => polar(angle(u), v ? TOP + 0.9 : TOP - 0.1, HIGH + 0.06),
    RIM,
  );
  m.sheet(n, 1, (u, v) => polar(angle(u), ...back(1 - v)), STONE, [long, HIGH]);
  // Both ends show the curve in stone, with a rim along the water.
  for (const a of [from, to]) {
    m.sheet(
      12,
      1,
      (u, v) => {
        const [r, y] = curve(u);
        // The far edge of the slab: along the ground, then up the back.
        const far = Math.min(
          r + 4 + 9 * (1 - u),
          BACK - (y / HIGH) * (BACK - TOP - 0.9),
        );
        return polar(a, v ? Math.max(far, r) : r, y);
      },
      END,
    );
    m.sheet(1, 1, (u, v) => polar(a, u ? BACK : FOOT + 4, v ? 2.2 : 0), END);
    m.bar(
      Array.from({ length: 13 }, (_, i) => polar(a, ...curve(i / 12))),
      0.32,
      RIM,
      6,
    );
  }
  // Sheets of white water run down in turns.
  for (let k = 0; k < 7; k++) {
    const r = (q: number) => {
      const v = Math.sin((seed + k) * 127.1 + q * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    const mid = (k + 0.3 + 0.4 * r(1)) / 7;
    const wide = (1.6 + 3.4 * r(2)) / long;
    const low = 0.12 + 0.5 * r(3) ** 2;
    m.sheet(
      14,
      4,
      (u, v) => {
        const t = low + (1 - low) * u;
        const [x, y] = curve(t);
        const lift = v === 0 || v === 1 || u === 0 ? -0.04 : 0.16;
        // Wider and thinner towards the foot.
        const w = wide * (1.25 - 0.5 * u);
        return polar(angle(mid + (v - 0.5) * w * 2), x - lift, y + lift * 0.4);
      },
      FALL,
      [16 * (1 - low), wide * long * 2],
    );
  }
  // A hedge and lights at the back.
  m.sheet(
    n,
    3,
    (u, v) =>
      polar(
        angle(u),
        BACK + [0, 0.25, 1.35, 1.6][Math.round(v * 3)],
        [0, 1.1 + 0.15 * Math.sin(u * 90), 1.05 + 0.15 * Math.sin(u * 70), 0][
          Math.round(v * 3)
        ],
      ),
    leaf("#4b6133"),
  );
}

/** A strip that peels off the floor: stone outside, orange within. */
function horn(m: Model, a: number, high: number) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at =
    (skin: number) =>
    (u: number, v: number): Vec => {
      const t = u * 1.5;
      const r = 8.6 - 6 * (Math.sin(t) / Math.sin(1.5)) - skin * Math.sin(t);
      const y =
        0.1 +
        high * ((1 - Math.cos(t)) / (1 - Math.cos(1.5))) -
        skin * Math.cos(t);
      const w = (v - 0.5) * (3.6 - 2.1 * Math.min(u * 1.25, 1));
      return [c * r - s * w, Math.max(y, 0.04), s * r + c * w];
    };
  const [out, inn] = [at(0), at(0.75)];
  m.sheet(16, 2, out, paved("#cdc09c", 0.9, 0.55, 0.6));
  const red = paint("#c4532a", 0.7);
  m.sheet(16, 2, inn, red);
  for (const v of [0, 1])
    m.sheet(16, 1, (u, k) => (k ? inn(u, v) : out(u, v)), red);
  m.sheet(1, 1, (u, k) => (k ? inn(1, u) : out(1, u)), red);
}

/** A round lookout beside the end of a wall, with stairs to the outside. */
function lookout(m: Model, a: number) {
  const [x, , z] = polar(a, 33.5, 0);
  const turn = -a;
  m.at(x, 0, z, turn, () => {
    const ring = (r: number, y: number) => ({
      y,
      p: Array.from({ length: 20 }, (_, i): Point => {
        const t = (i / 20) * Math.PI * 2;
        return [Math.cos(t) * r, Math.sin(t) * r];
      }),
    });
    m.tower(
      [ring(1.7, 0), ring(2, 1.6), ring(3.6, 2.5), ring(3.6, 3.2)],
      RIM,
      FLOOR,
    );
    for (let i = 0; i < 9; i++)
      m.box([3.6 + i * 0.42, 0, 0], [0.44, 3.2 - i * 0.34, 3], FLOOR);
    m.fine = true;
    // The rail leaves the stairs open.
    const rail = Array.from({ length: 15 }, (_, i): Vec => {
      const t = 0.46 + (i / 14) * (Math.PI * 2 - 0.92);
      return [Math.cos(t) * 3.45, 4.25, Math.sin(t) * 3.45];
    });
    m.bar(rail, 0.035, RAIL, 5);
    for (const [px, y, pz] of rail)
      m.blade([px, 3.2, pz], 0.05, y - 3.2, 0, RAIL);
    for (const side of [-1.45, 1.45]) {
      m.bar(
        [
          [3.4, 4.2, side],
          [7.2, 1.15, side],
        ],
        0.035,
        RAIL,
        5,
      );
      for (let i = 0; i < 4; i++)
        m.blade([3.8 + i * 1.1, 2.9 - i * 0.88, side], 0.05, 1, 0, RAIL);
    }
    m.fine = false;
  });
}

export function expoWater() {
  const m = new Model(700);
  // Everything stands on one broad step above the water of the map.
  m.at(0, STEP, 0, 0, () => plaza(m));
  return m.build();
}

function plaza(m: Model) {
  WALLS.forEach((w, i) => {
    wall(m, w, i * 9);
    lookout(m, w[1] + 0.115);
  });
  // The dark foot of the water, then the plaza with its curved lines.
  const disc = (r0: number, r1: number, y: number, finish = FLOOR) =>
    m.sheet(64, 1, (u, v) => polar(-u * Math.PI * 2, v ? r1 : r0, y), finish, [
      r1 * 6.28,
      r1 - r0,
    ]);
  disc(18.6, FOOT + 0.3, 0.06, paint("#2b2e3e"));
  disc(0, 18.8, 0.09);
  disc(FOOT, 42.6, 0.03);
  m.sheet(
    72,
    1,
    (u, v) => polar(-u * Math.PI * 2, 42.6 + v * 0.3, 0.03 - v * (STEP + 0.1)),
    RIM,
  );
  disc(9.2, 10.6, 0.1, LINE);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    m.sheet(
      10,
      1,
      (u, v) => polar(a + u * 0.7 + v * 0.05, 10.6 + u * 8.1, 0.1),
      LINE,
    );
    horn(m, a - 0.1, k % 2 ? 7 : 8.2);
  }
  // Mist rises here, from a dark grating between the horns.
  disc(0, 2.6, 0.11, paint("#3b3936"));
  m.fine = true;
  // Dark posts and glowing benches round the horns.
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2 + 0.1;
    const [x, , z] = polar(a, 16.4, 0);
    m.bar(
      [
        [x, 0.08, z],
        [x, 2.6, z],
      ],
      0.13,
      paint("#2a2725"),
      8,
    );
    m.bar(
      [
        [x, 2.3, z],
        [x, 2.42, z],
      ],
      0.14,
      lamp("#ffd9a0", 0.9),
      8,
    );
    if (k % 2) continue;
    const seat = (y: number, h: number, grow: number, finish = RIM) =>
      m.sheet(
        8,
        3,
        (u, v) => {
          const r = 13.4 + [-grow, -grow, grow, grow][Math.round(v * 3)];
          const up = [0, h, h, 0][Math.round(v * 3)];
          return polar(a + 0.12 + u * 0.24, r, y + up);
        },
        finish,
      );
    seat(0.32, 0.16, 0.42);
    seat(0.1, 0.2, 0.3, lamp("#ff9a3c", 0.8));
  }
  m.fine = false;
}
