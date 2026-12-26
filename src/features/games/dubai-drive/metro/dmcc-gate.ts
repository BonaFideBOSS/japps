// The entrance building of the station DMCC in Jumeirah Lakes Towers: a golden leaf
// climbs from a round grey mouth to a point high over a leaning frame; behind the
// frame stands a box of dark glass in six rows, and a windowless block of level
// slats closes the end. Lengths and heights measured on photographs of its long
// side; the far side is drawn like the near one.

import {
  facade,
  lamp,
  louvres,
  Model,
  metal,
  paint,
  panels,
  type Vec,
} from "../landmarks/coat";
import { curve } from "./classic";

const GOLD = panels("#a88b62", 1.6, 1.15, 0, 0.45);
const DARK = facade("#161c20", "#10171c", {
  pane: 2.6,
  storey: 3.3,
  band: 0.02,
  pier: 0.02,
  depth: 0.05,
});
const GLASS = facade("#b4b6b3", "#10171c", {
  pane: 2.6,
  storey: 2.1,
  band: 0.05,
  pier: 0.014,
  depth: 0.06,
});
const SLATS = louvres("#a4957e", 12, 0.3);
const LIGHT = metal("#c3c2bd", 0.2);
const FRAME = metal("#b3b2ac", 0.3);
const MOUTH = metal("#a5a6a2", 0.35);
const STONE = paint("#b1aea6", 0.12);
const DOORS = facade("#c5c8c9", "#2c3a42", {
  pane: 1.2,
  storey: 2.7,
  band: 0.05,
  pier: 0.06,
  depth: 0.12,
});
const NAVY = lamp("#1b2231", 0.6);
const WORDS = lamp("#f0f3f5", 0.9);

/** Doors in a pale frame with a dark board over them, looking at +z. */
function portal(
  m: Model,
  [x, y, z]: Vec,
  side: number,
  [wide, high]: [number, number],
) {
  const at = (deep: number) => z + side * deep;
  const door = high - 0.85;
  m.box([x, y, at(0.12)], [wide - 0.8, door, 0.2], DOORS);
  for (const s of [-1, 1])
    m.box([x + s * (wide / 2 - 0.2), y, at(0.2)], [0.42, high, 0.5], LIGHT);
  m.box([x, y + door, at(0.2)], [wide, high - door, 0.5], LIGHT);
  m.box([x, y + door - 0.08, at(0.47)], [wide - 0.5, 0.3, 0.05], NAVY);
  m.fine = true;
  m.box([x - side * 0.4, y + door + 0.01, at(0.5)], [0.75, 0.12, 0.02], WORDS);
  m.box([x + side * 0.9, y + door + 0.01, at(0.5)], [0.95, 0.11, 0.02], WORDS);
  m.fine = false;
}

/** Metres from the middle of the plot, towards the mouth: +x. */
const MOUTH_AT = 28.6;
const TIP = -8.6;
const PEAK = 16.6;
const FOOT = 1;
const GLASS_END = -21.1;
const END = -28.6;
/** Height of the floor before the doors. */
const FLOOR = 0.32;

/** `w` metres wide as the map has it; the walls stand a metre further out. */
export function dmccShell(_: number, w: number) {
  const m = new Model(800);
  const half = w / 2 + 1;
  const share = (x: number) => Math.min((MOUTH_AT - x) / (MOUTH_AT - TIP), 1);
  const crest = curve([
    [0, 6.3],
    [0.1, 7.4],
    [0.21, 8.9],
    [0.32, 10.4],
    [0.51, 12.8],
    [0.73, 15.1],
    [0.9, 16.3],
    [1, PEAK],
  ]);
  const wide = curve([
    [0, 4.3],
    [0.14, 5.7],
    [0.34, half - 0.4],
    [0.5, half],
    [1, half],
  ]);
  /** Lower edge of the gold on both sides. */
  const hem = curve([
    [0, 5.9],
    [0.08, 5.3],
    [0.18, 3.8],
    [0.27, 3.25],
    [0.36, 3.6],
    [0.45, 5.1],
    [0.58, 8.1],
    [0.76, 12.4],
    [0.9, 15.6],
    [1, PEAK],
  ]);
  /** The leaning frame: how far along it stands at a height. */
  const frame = (y: number) => FOOT + ((TIP - FOOT) * y) / PEAK;
  // A round arch at the mouth turns into a flat roof with sharp sides.
  const across = (t: number, y: number) => {
    const p = 0.7 - 0.45 * t * t;
    const lid = 1 - 0.3 * t * t;
    const s = Math.min(Math.max(y / crest(t), 0), lid) ** (1 / p);
    return wide(t) * Math.sqrt(Math.max(1 - s * s, 0)) ** (0.9 - 0.7 * t * t);
  };
  m.sheet(
    26,
    16,
    (u, v) => {
      const x = MOUTH_AT + (TIP - MOUTH_AT) * u;
      const [low, high] = [hem(u), crest(u)];
      // Up one side, over the crest and down the other.
      const k = Math.abs(v * 2 - 1);
      const y = low + (high - low) * (1 - k ** 2.6);
      const z = across(u, y) * (v < 0.5 ? 1 : -1);
      return [x, y, Math.abs(v - 0.5) < 0.01 ? 0 : z];
    },
    GOLD,
    [MOUTH_AT - TIP, 26],
  );
  for (const side of [1, -1]) {
    // Dark glass from the gold down to the ground, up to the leaning frame.
    const place = (u: number, v: number, out: number): Vec => {
      let y = 0;
      let x = MOUTH_AT;
      for (let k = 0; k < 7; k++) {
        x = MOUTH_AT + (Math.min(frame(y), MOUTH_AT) - MOUTH_AT) * u;
        y = v * hem(share(x));
      }
      return [x, y - 0.1, side * (across(share(x), y) + out)];
    };
    m.sheet(18, 6, (u, v) => place(side > 0 ? u : 1 - u, v, -0.12), DARK);
    // Bars that climb with the leaf.
    m.fine = true;
    for (let k = 0; k < 17; k++) {
      const line = (s: number, up: number): Vec => {
        const start = MOUTH_AT - 0.6;
        let [x, y] = [start, 0];
        for (let q = 0; q < 7; q++) {
          x = start + (frame(y) - start) * s;
          y = -12.9 + k * 1.06 + (MOUTH_AT - x) * 0.36;
        }
        return [x, y + up, side * (across(share(x), y) + 0.1)];
      };
      // Only where they are over the ground and under the gold.
      const steps = 34;
      let from = -1;
      for (let i = 0; i <= steps + 1; i++) {
        const [x, y] = line(Math.min(i / steps, 1), 0);
        const free = i <= steps && y > 0.15 && y < hem(share(x)) - 0.12;
        if (free && from < 0) from = i;
        if (free || from < 0) continue;
        const to = i - 1;
        if (to - from > 1) {
          const [a, b] = [from / steps, to / steps];
          m.sheet(
            Math.max(Math.ceil((to - from) / 3), 1),
            1,
            (u, v) => line(a + (b - a) * u, v * 0.13),
            LIGHT,
          );
        }
        from = -1;
      }
    }
    m.fine = false;
    const z = side * (half + 0.08);
    m.bar(
      [
        [FOOT, -0.1, z],
        [TIP, PEAK, z],
      ],
      0.36,
      FRAME,
      4,
    );
    // Glass between the frame and the box behind it.
    m.sheet(
      1,
      6,
      (u, v) => {
        const y = v * 13;
        const back = TIP + 0.9;
        const s = side > 0 ? u : 1 - u;
        return [back + (frame(y) - 0.2 - back) * s, y, side * (half - 0.02)];
      },
      GLASS,
    );
  }
  m.bar(
    [
      [TIP, PEAK, -half],
      [TIP, PEAK, half],
    ],
    0.34,
    FRAME,
    4,
  );
  // Grey ring round the mouth, glass and doors set back in it.
  const ring = (u: number, grow: number, back: number): Vec => {
    const a = Math.PI * u;
    const [y, z] = [6.2 * Math.sin(a) ** 0.72, 4.4 * Math.cos(a)];
    return [MOUTH_AT + 0.7 - back, y * (1 + grow / 6.2), z * (1 + grow / 4.4)];
  };
  for (const [a, b] of [
    [
      [0.35, 1.9],
      [0.35, 0],
    ],
    [
      [0.35, 0],
      [-0.75, 0.1],
    ],
    [
      [-0.75, 0.1],
      [-0.75, 1.2],
    ],
  ])
    m.sheet(
      24,
      1,
      (u, v) => (v ? ring(1 - u, b[0], b[1]) : ring(1 - u, a[0], a[1])),
      MOUTH,
    );
  m.sheet(
    18,
    1,
    (u, v) => {
      const [x, y, z] = ring(1 - u, -0.7, 1.1);
      return [x, y * v, z * (v ? 1 : 0.98)];
    },
    DARK,
  );
  m.at(MOUTH_AT - 0.35, 0, 0, Math.PI / 2, () =>
    portal(m, [0, 0.1, 0], 1, [3.7, 3.35]),
  );

  // The box of glass, its pale edge, and the block of slats at the end.
  const box = (x0: number, x1: number, y0: number, y1: number, grow: number) =>
    [
      [(x0 + x1) / 2, y0, 0] as Vec,
      [x1 - x0, y1 - y0, half * 2 + grow] as Vec,
    ] as const;
  m.box(...box(GLASS_END, TIP + 0.9, -0.4, 13, 0), GLASS);
  m.box(...box(GLASS_END - 0.1, TIP + 1.3, 13, 14.05, 0.24), LIGHT);
  m.box(...box(END, GLASS_END, -0.4, 18.2, 0.5), SLATS);
  m.box(...box(END - 0.06, GLASS_END + 0.06, 18.2, 18.38, 0.62), LIGHT);
  for (const side of [1, -1]) {
    const z = side * (half + 0.4);
    // Four pairs of longer slats stand out near the corner.
    for (let k = 0; k < 8; k++)
      m.box(
        [END + 2.6, 16.7 - (k >> 1) * 2 - (k % 2) * 0.42, z],
        [6, 0.2, 0.32],
        LIGHT,
      );
    portal(m, [-15.5, FLOOR, side * half], side, [5.2, 3.75]);
  }
  // A step along the walls; the way before the doors comes with the street.
  m.box(...box(END - 0.5, MOUTH_AT - 6, -0.1, 0.24, 1.6), STONE);
  return m;
}
