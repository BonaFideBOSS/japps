// Bonnington Jumeirah Lakes Towers in Cluster J: white stone frame, blue glass
// between it, an open storey at a third of its height and a vaulted top. After
// photographs of December 2026; the tower stands on the deck of the cluster,
// 4.5 m above the street.
import { every, facade, Model, metal, paint, rect, type Vec } from "./coat";
import { boxy, DEEP, Faces, facing, finish, name, side } from "./jlt-kit";
import { hoops, pane, RAIL, ROOF, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

const WHITE = paint("#e4e0d6", 0.3);
const UNDER = paint("#8b8980");
const DARK = paint("#2b3035");
const WOOD = paint("#9a5b2c", 0.2);
/** Storeys of the hotel below the open storey, and of the flats above it. */
const LOW = 3.48;
const HIGH = 3.65;
/** Bottom and top of the glass fields on the broad sides, and their storeys. */
const FIELDS: [number, number, number][] = [
  [55.6, 74.2, 5],
  [76.1, 90.7, 4],
  [92.8, 110.9, 5],
];
const OPEN: Point = [43.2, 53.4];
const SHOULDER = 119.9;
const TOP = 146.5;

/** Rows of glass between white sills. */
const rows = (storey: number, glass: string) =>
  facade("#dfe1dc", glass, {
    pane: 1.5,
    storey,
    band: 0.27,
    pier: 0.03,
    depth: 0.12,
  });

/** One of the two broad sides, towards the lake and towards the street. */
function broad(m: Model, f: Faces, half: number, vault: 1 | -1) {
  pane(m, -7.7, 7.7, 6.2, 41, 0.06, rows(LOW, "#2f9fc4"));
  for (const [y0, y1, n] of FIELDS) {
    // Set back in a deep frame, dark under its lintel.
    pane(m, -7.7, 7.7, y0, y1, 0.05, rows((y1 - y0) / n, "#1f5f8f"));
    slat(f, [-8.5, -7.7], [y0 - 0.6, y1 + 0.8], [0, 0.75]);
    slat(f, [7.7, 8.5], [y0 - 0.6, y1 + 0.8], [0, 0.75]);
    slat(f, [-8.5, 8.5], [y1, y1 + 1.5], [0, 0.85]);
  }
  // The open storey with its two columns.
  pane(m, -7.7, 7.7, OPEN[0] + 1.2, OPEN[1] - 0.6, 0.07, DARK);
  for (const x of [-3.6, 3.9])
    slat(f, [x - 0.55, x + 0.55], [OPEN[0], OPEN[1] - 0.6], [0.07, 0.6]);
  slat(f, [-9.4, 9.4], [OPEN[0] - 1, OPEN[0] + 0.5], [0, 0.95]);
  slat(f, [-8.6, 8.6], [OPEN[1] - 0.6, OPEN[1] + 0.9], [0, 0.95]);
  // A window and a small loggia side by side on every floor.
  const window = facade("#e4e0d6", "#2f4c5a", {
    pane: 3,
    storey: LOW,
    band: 0.56,
    pier: 0.42,
    depth: 0.2,
  });
  const loggia = facade("#d9d5cb", "#33393c", {
    pane: 3.1,
    storey: HIGH,
    band: 0.3,
    pier: 0.16,
    depth: 1.2,
  });
  for (const s of [-1, 1]) {
    const [near, far] = [s * 10.9, s * 14.4];
    for (const x of [near, far])
      pane(m, x - 1.5, x + 1.5, 6.2, 41, 0.04, window);
    pane(m, near - 1.55, near + 1.55, 55.6, 110.9, 0.04, loggia);
    pane(
      m,
      far - 1.5,
      far + 1.5,
      55.6,
      110.9,
      0.04,
      facade("#e4e0d6", "#35586a", {
        pane: 3,
        storey: HIGH,
        band: 0.52,
        pier: 0.3,
        depth: 0.2,
      }),
    );
  }
  // Flat slabs that look round the corners.
  for (const y of [53, 115.6])
    for (const s of [-1, 1])
      slat(
        f,
        [
          Math.min(s * (half - 3), s * (half + 1.1)),
          Math.max(s * (half - 3), s * (half + 1.1)),
        ],
        [y, y + 0.7],
        [-2, 1.2],
      );
  // Crown: a vaulted wall on one side, set-back glass on the other.
  const [a, b] = vault > 0 ? [-half * 0.12, half] : [-half, half * 0.12];
  for (let i = 0; i < 10; i++) {
    const rise = (t: number) =>
      TOP - 5.4 + 5.4 * Math.sin((vault > 0 ? 1 - t : t) * 1.9 + 0.35);
    const x = (t: number) => a + (b - a) * t;
    const [t0, t1] = [i / 10, (i + 1) / 10];
    f.quad(
      [x(t0), SHOULDER, 0.02],
      [x(t1), SHOULDER, 0.02],
      [x(t1), rise(t1), 0.02],
      [x(t0), rise(t0), 0.02],
    );
    f.quad(
      [x(t0), rise(t0), 0.02],
      [x(t1), rise(t1), 0.02],
      [x(t1), rise(t1), -15],
      [x(t0), rise(t0), -15],
    );
  }
  for (const [x, wide, glass] of [
    [0.24, 2.6, "#35586a"],
    [0.52, 3.6, "#1f5f8f"],
    [0.8, 4.4, "#33393c"],
  ] as [number, number, string][]) {
    const c = vault > 0 ? b - (b - a) * x : a + (b - a) * x;
    pane(
      m,
      c - wide / 2,
      c + wide / 2,
      SHOULDER + 1,
      TOP - 6.4,
      0.07,
      facade("#e4e0d6", glass, {
        pane: wide / 2,
        storey: HIGH,
        band: 0.36,
        pier: 0.14,
        depth: 0.4,
      }),
    );
  }
  const [c, d] = vault > 0 ? [-half, a] : [b, half];
  pane(m, c, d, SHOULDER, TOP - 4.4, -1.9, rows(HIGH, "#1f5f8f"));
  slat(f, [c, d], [TOP - 4.4, TOP - 3.4], [-6, -0.4]);
}

/** The two narrow sides: glass behind level sun louvres, balconies at the corners. */
function narrow(m: Model, f: Faces, half: number, balconies: boolean) {
  const wide = half - 4.4;
  pane(m, -wide, wide, 6.2, 41, 0.05, rows(LOW, "#2b86b8"));
  pane(
    m,
    -wide,
    wide,
    55.6,
    114.6,
    0.05,
    facade("#dad8cf", "#41525c", {
      pane: 3.4,
      storey: HIGH,
      band: 0.34,
      pier: 0.05,
      depth: 0.7,
    }),
  );
  pane(m, -wide, wide, 118, TOP - 5, 0.05, rows(HIGH, "#4b7f9d"));
  for (const x of [-wide / 2, 0, wide / 2])
    slat(f, [x - 0.3, x + 0.3], [55.6, 114.6], [0, 0.75]);
  pane(m, -wide, wide, OPEN[0] + 1.2, OPEN[1] - 0.6, 0.07, DARK);
  for (const x of [-wide * 0.62, wide * 0.62])
    slat(f, [x - 0.6, x + 0.6], [OPEN[0], OPEN[1] - 0.6], [0.07, 0.9]);
  // Balcony of the open storey, all along the glass.
  f.slab(boxy(-wide - 0.6, wide + 0.6, 3.2), OPEN[0] - 1.1, OPEN[0], true);
  pane(m, -wide - 0.6, wide + 0.6, OPEN[0], OPEN[0] + 1.15, 3.2, RAIL);
  // Two bars of a louvre stand before every ribbon of the hotel.
  const bars = new Faces();
  for (const y of every(6.2 + LOW, 41, LOW))
    for (const z of [0.7, 1.15, 1.6])
      bars.slab(
        [
          [-wide, z],
          [-wide, z + 0.22],
          [wide, z + 0.22],
          [wide, z],
        ],
        y - 0.5,
        y - 0.42,
        true,
      );
  bars.into(m, WHITE, metal("#b0afa8", 0.1));
  // Balconies at both corners below the open storey.
  for (const s of balconies ? [-1, 1] : [])
    hoops(
      m,
      boxy(s * half - 2.6, s * half + 2.1, 1.7, 0.2),
      every(6.2 + LOW, 40, LOW),
      [0.35, 0.12],
      WHITE,
      UNDER,
    );
}

/** Street level below the deck on which the tower stands. */
const STREET = -4.5;

/** Hall behind a bent glass front towards the street of Almas. */
function hall(m: Model, a: number, b: number) {
  side(m, Math.PI / 2, a, () => {
    const [l, r] = [-b + 0.6, b - 0.6];
    const line = (out: number): Point[] => [
      [l, 0],
      ...Array.from({ length: 15 }, (_, i): Point => {
        const t = (i / 14) * 2 - 1;
        return [((r - l) / 2) * t, 3.3 + out * (1 - t * t)];
      }),
      [r, 0],
    ];
    const f = new Faces();
    f.slab(line(5.1), 3.1, 7.8, true);
    f.into(m, WHITE, UNDER);
    const glass = line(4.7);
    const n = glass.length - 1;
    m.sheet(
      n,
      1,
      (u, v): Vec => {
        const [x, z] = glass[Math.round(u * n)];
        return [x, DEEP + (3.1 - DEEP) * v, z];
      },
      facade("#30383c", "#2c6d7e", {
        pane: 2.2,
        storey: 3.9,
        band: 0.03,
        pier: 0.04,
        depth: 0.1,
      }),
    );
    // Sliding door in a pale frame.
    pane(m, -9.4, -6.2, STREET, STREET + 2.9, 7.2, metal("#d7dad9", 0.1));
    pane(m, -9.1, -6.5, STREET, STREET + 2.65, 7.24, DARK);
  });
}

/**
 * Corners of the yard of McGettigan's below the deck, north of the tower: metres
 * to the north-east and south-east of its middle.
 */
const YARD: Point[] = [
  [10.4, -57.6],
  [32.8, -50.8],
  [25.3, -34.2],
];
/** Middle, length and turn of the wall that starts at a corner of the yard. */
function yardWall(i: number) {
  const [[x0, z0], [x1, z1]] = [YARD[i], YARD[i + 1]];
  const long = Math.hypot(x1 - x0, z1 - z0);
  // The wall looks away from the yard.
  const turn = Math.atan2(z1 - z0, x0 - x1);
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, long, turn };
}

/**
 * White walls with the name in green, a wooden door towards the lake, a steel
 * one towards the street, and above them the edge of a dark awning.
 */
function pub(m: Model) {
  const plaster = paint("#dfe0de", 0.25);
  const top = STREET + 2.9;
  [0, 1].forEach((i) => {
    const { x, z, long, turn } = yardWall(i);
    m.at(x, 0, z, turn, () => {
      m.box([0, DEEP, -0.12], [long + 0.24, top - DEEP, 0.24], plaster);
      const f = new Faces();
      if (i) {
        // Double door of steel, pale like the wall.
        const c = -long / 2 + 2.8;
        pane(m, c - 1, c + 1, STREET, STREET + 2.2, 0.03, metal("#c9cbc8"));
        for (const e of [-1.05, 0, 1.05])
          slat(
            f,
            [c + e - 0.03, c + e + 0.03],
            [STREET, STREET + 2.25],
            [0, 0.06],
          );
      } else {
        const c = long / 2 - 1.7;
        pane(m, c - 1, c + 1, STREET, STREET + 2.3, 0.03, WOOD);
        slat(f, [c - 0.03, c + 0.03], [STREET, STREET + 2.3], [0, 0.05]);
        // Awning of the terrace behind the wall, its edge in dark green.
        m.box(
          [1, top + 0.95, -5],
          [long - 5, 0.16, 8.4],
          paint("#2a2d2b"),
          0,
          0.05,
        );
        m.box(
          [1, top + 0.35, -0.95],
          [long - 5, 0.66, 0.05],
          paint("#1f4a38", 0.35),
        );
        for (const u of every(-long / 2 + 3.6, long / 2 - 1.6, 3.8))
          m.box([u, STREET, -1.05], [0.11, 3.75, 0.11], DARK);
      }
      f.into(m, DARK);
    });
  });
}

/** The name on both walls of the yard. */
const pubSigns = (): [Vec, number][] =>
  [-4.2, 1].map((along, i): [Vec, number] => {
    const { x, z, turn } = yardWall(i);
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    return [
      [x + c * along + s * 0.05, STREET + 1.5, z - s * along + c * 0.05],
      turn,
    ];
  });

export function bonningtonTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 132);
  const m = new Model(800);
  const [a, b] = [w / 2, d / 2];
  m.solid(rect(w, d), DEEP, SHOULDER, WHITE, ROOF);
  m.solid(rect(w - 4, d - 4), SHOULDER, TOP - 4.4, UNDER, ROOF);
  for (const s of [0, Math.PI])
    side(m, s, b, () => {
      const f = new Faces();
      broad(m, f, a, s ? -1 : 1);
      f.into(m, WHITE, UNDER);
    });
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      const f = new Faces();
      narrow(m, f, b, s > 0);
      f.into(m, WHITE, UNDER);
    });
  hall(m, a, b);
  pub(m);
  const sign: [Vec, number][] = [0, Math.PI].map((t): [Vec, number] => [
    [0, 114.6, t ? -b - 0.35 : b + 0.35],
    t,
  ]);
  for (const s of [1, -1])
    sign.push([[s * (a + 0.8), 116, 0], (s * Math.PI) / 2]);
  return finish(
    m,
    turn,
    name("BONNINGTON", 30, "#4b4a48", sign),
    name("McGettigan's", 5.4, "#1d5a3c", pubSigns(), { reach: 260 }),
  );
}
