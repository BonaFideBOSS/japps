// The power and water station of Jebel Ali as it stands on the horizon of Dubai
// Marina: ribbed chimneys, red and white ones, dark stacks on blue feet, two blue
// tanks; and far behind them the cranes of the port. Places from OpenStreetMap,
// heights from photographs of 25 December 2026. Cheap shapes: nobody comes near.
import { paint, turned, type Vec } from "./coat";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { Street } from "./street-kit";

export const STATION: Point = [-15300, 14620];
/** The quays of the port, amid the cranes. */
export const PORT: Point = [-20800, 18200];

const GREY = paint("#a5a4a1", 0.05);
const PALE = paint("#c4c3bf", 0.05);
const RED = paint("#b2524a", 0.06);
const WHITE = paint("#dcdad5", 0.06);
const BRONZE = paint("#6b645c", 0.03);
const BLUE = paint("#5d7d97", 0.05);

type Stack = [x: number, z: number, high: number, r: number];

/** Concrete chimneys with rings and two collars. */
const RIBBED: Stack[] = [
  [-15264, 14735, 58.4, 3],
  [-15245, 14714, 58.4, 3],
  [-15225, 14693, 58.4, 3],
  [-15208, 14706, 58.4, 3],
  [-15229, 14730, 58.4, 3],
  [-15246, 14752, 58.4, 3],
];
const DARK: Stack[] = [
  [-15291, 14499, 38.8, 1.7],
  [-15277, 14481, 38.8, 1.7],
  [-15261, 14464, 38.8, 1.7],
  [-15244, 14443, 39.2, 1.7],
  [-15226, 14425, 39.2, 1.7],
];
const PLAIN: Stack[] = [
  [-15756, 15244, 59.3, 4],
  [-15782, 15272, 52.6, 4],
  [-15805, 15301, 52.6, 4],
  [-15784, 15218, 59.3, 4],
  [-15810, 15247, 55, 4],
  [-15837, 15280, 55, 4],
  [-15739, 15009, 59.7, 2.6],
  [-15766, 15040, 59.7, 2.6],
  [-15721, 15028, 47, 2.4],
  [-15744, 15058, 47, 2.4],
  [-15843, 15324, 48, 2.6],
  [-15858, 15345, 48, 2.6],
  [-16015, 15552, 58, 2.4],
  [-16031, 15571, 58, 2.4],
  [-16053, 15599, 58, 2.4],
  [-16070, 15617, 58, 2.4],
];
/** Red and white in turns. */
const BANDED: Stack[] = [
  [-15349, 14583, 39.8, 1.5],
  [-15332, 14564, 39.8, 1.5],
  [-15316, 14546, 39.8, 1.5],
  [-15606, 14863, 41.2, 1.4],
  [-15628, 14888, 41.2, 1.4],
  [-15650, 14912, 41.2, 1.4],
  [-15594, 14872, 38, 1.4],
  [-15616, 14897, 38, 1.4],
  [-15641, 14922, 38, 1.4],
  [-16173, 15727, 79, 2.8],
  [-16155, 15742, 79, 2.8],
  [-16319, 16049, 57, 2],
  [-16288, 16009, 57, 2],
  [-15999, 15570, 53, 2],
  [-16014, 15586, 53, 2],
];
/** Cranes on the quays: compass bearing and height, seven kilometres away. */
const CRANES: Point[] = [
  [229.7, 122],
  [230.2, 125],
  [230.9, 125],
  [232.1, 122],
  [233, 118],
  [233.4, 119],
  [234, 124],
  [234.4, 123],
  [235.1, 123],
  [236.3, 98],
  [236.7, 98],
  [237.5, 105],
  [240.3, 118],
  [240.7, 118],
  [242.1, 114],
];

export function kgStation() {
  const m = new Street(600, 3000);
  const at = (x: number, z: number, y = 0): Vec => [
    x - STATION[0],
    y,
    z - STATION[1],
  ];
  for (const [x, z, high, r] of RIBBED) {
    const body: Point[] = [];
    for (const k of count(0, 18)) {
      const y = (high * k) / 18;
      body.push([r, y], [r, y + 2.4], [r - 0.18, y + 2.5], [r - 0.18, y + 3.1]);
    }
    turned(
      m,
      at(x, z),
      body.filter(([, y]) => y < high),
      GREY,
      14,
    );
    for (const [y, w] of [
      [high * 0.63, 1.1],
      [high - 1.2, 0.9],
    ])
      turned(
        m,
        at(x, z),
        [
          [r, y],
          [r + w, y + 0.2],
          [r + w, y + 1.1],
          [r, y + 1.2],
        ],
        PALE,
        14,
      );
    turned(
      m,
      at(x, z),
      [
        [r - 0.4, high],
        [0, high - 0.3],
      ],
      BRONZE,
      14,
    );
  }
  for (const [x, z, high, r] of DARK) {
    turned(
      m,
      at(x, z),
      [
        [r, 11],
        [r, high - 1],
        [r + 0.4, high - 0.9],
        [r + 0.4, high],
        [0, high],
      ],
      BRONZE,
      12,
    );
    const [u, , w] = at(x, z);
    m.box([u, -1, w], [4.8, 12.3, 4.8], BLUE, 0.85);
  }
  for (const [x, z, high, r] of PLAIN)
    turned(
      m,
      at(x, z),
      [
        [r * 1.08, 0],
        [r, high - 2.2],
        [r + 0.5, high - 2],
        [r + 0.5, high - 0.6],
        [r, high],
        [0, high],
      ],
      PALE,
      12,
    );
  for (const [x, z, high, r] of BANDED) {
    const n = Math.round(high / 5.5);
    for (const k of count(0, n - 1))
      turned(
        m,
        at(x, z),
        [
          [r, (high * k) / n],
          [r, (high * (k + 1)) / n],
        ],
        (n - k) % 2 ? RED : WHITE,
        10,
      );
    turned(
      m,
      at(x, z),
      [
        [r, high],
        [0, high],
      ],
      WHITE,
      10,
    );
  }
  for (const [x, z, r] of [
    [-15273, 14485, 6.4],
    [-15254, 14440, 8.4],
  ])
    turned(
      m,
      at(x, z),
      [
        [r, -1],
        [r, 26.4],
        [0, 27.2],
      ],
      BLUE,
      24,
    );
  return m.build();
}

/** Cranes with their arms up: legs, a beam, a mast and a slanting arm. */
export function portCranes() {
  const m = new Street(600, 3000);
  const orange = paint("#cfa27c", 0.1);
  for (const [bearing, high] of CRANES) {
    const a = (bearing * Math.PI) / 180;
    const [x, z] = [-14860 + 7300 * Math.sin(a), 14080 - 7300 * Math.cos(a)];
    m.at(x - PORT[0], -4, z - PORT[1], -a + 1.2, () => {
      for (const u of [-13, 13])
        for (const w of [-9, 9]) m.box([u, 0, w], [2.2, 52, 2.2], orange);
      for (const y of [22, 50]) m.box([0, y, 0], [30, 3, 20], orange);
      m.box([10, 52, 0], [2.4, high - 62, 3], orange);
      m.box([-22, 52, 0], [40, 2.6, 5], orange);
      m.box([14, 52, 0], [2.6, high - 48, 4], orange, 0, 0);
      m.box([20, 54, 0], [2.6, high - 56, 4], orange, 0, 0);
    });
  }
  return m.build();
}
