// Ground of the park in Dubai International Academic City taken by courts and
// playgrounds, in metres of the site: no hedge or bed of the park belongs here.
import { GARDENS } from "./diac-bowls";
import type { Point } from "./kit";

const box = (x0: number, z0: number, x1: number, z1: number): Point[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
/** A box of the eastern courts, which are turned about the middle of the pitch. */
const turned = (x0: number, z0: number, x1: number, z1: number) =>
  box(x0, z0, x1, z1).map(
    ([x, z]): Point => [
      146 + 0.98 * x - 0.199 * z,
      62.2 + 0.199 * x + 0.98 * z,
    ],
  );

export const TAKEN: Point[][] = [
  // South: shelter, both basketball courts, tiers, padel.
  box(-18.2, 143.6, 40, 178.6),
  box(40, 146.5, 45.6, 176),
  box(45.6, 149.4, 69.2, 172.6),
  // The red path from the pavilion to the courts, with its lawn and bed.
  [
    [-20.6, 137.4],
    [-18.8, 134],
    [-12, 133.3],
    [-7, 132.7],
    [-3, 133.6],
    [0.5, 134.8],
    [2.6, 132.7],
    [7, 131.3],
    [12, 131.2],
    [17, 132.6],
    [21, 135.3],
    [24, 138],
    [30, 139.2],
    [36, 141],
    [40, 143.6],
    [-11, 143.6],
    [-14, 137.6],
    [-19.2, 140.4],
  ],
  // East: football with its seats, tennis with its own.
  turned(-17.4, -34, 17.4, 21.8),
  turned(-14, 21.8, 10.5, 28.4),
  turned(-12.8, 28.4, 8.6, 62.6),
  // The large playground with the table tennis beside it.
  [
    [-44, 58],
    [-29, 58],
    [-29.6, 87],
    [-33.6, 88],
    [-33.6, 105],
    [-39, 110.4],
    [-60.6, 110.4],
    [-60.4, 86],
    [-56, 74],
    [-46, 66.6],
  ],
  box(-23.4, 99, -17.4, 110.8),
  // The smaller playground, picnic tables and sand court.
  [
    [101.8, -5.4],
    [104, -11],
    [103, -17.4],
    [99.6, -23],
    [94, -26.8],
    [87, -28.8],
    [79.4, -27.8],
    [72.2, -23.4],
    [66.8, -17],
    [66.8, -9.6],
    [70.6, -6.2],
    [78, -6.6],
    [84, 1.4],
    [94, 1.4],
  ],
  box(101.2, -18.6, 111.6, 0.6),
  box(113.2, -28, 139.6, 7.4),
  ...GARDENS,
];
