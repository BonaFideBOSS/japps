// The two sandstone fronts of the Dubai Mall as mapped, metres from the Burj
// Khalifa; the lake lies on the right of both.
import type { Point } from "./kit";
import { Way } from "./lake-kit";

export const WEST = new Way([
  [239, 36],
  [252, 46],
  [264, 56],
  [275, 68],
  [285, 81],
  [294, 97],
  [301, 114],
]);
export const EAST = new Way([
  [369, 149],
  [387, 164.5],
  [407, 179],
  [428, 190],
  [450, 200],
]);

const along = (table: Point[]) => (u: number) => {
  let i = 1;
  while (i < table.length - 1 && table[i][0] < u) i++;
  const [[a, d], [b, e]] = [table[i - 1], table[i]];
  return d + (e - d) * Math.min(Math.max((u - a) / (b - a), 0), 1);
};
/**
 * How far before the fronts the lowest step of the terraces lies. The mapped
 * palms stand 2 m behind it, between the hedges on the top step.
 */
export const WEST_EDGE = along([
  [0, 12.2],
  [15, 11.8],
  [30, 11],
  [45, 10.3],
  [60, 10.2],
  [75, 8.3],
  [85, 7.6],
  [95, 6],
  [112, 5.4],
]);
export const EAST_EDGE = along([
  [0, 16],
  [8, 15.2],
  [18, 13.1],
  [27, 11.8],
  [38, 11.4],
  [50, 11.9],
  [58, 12.6],
  [68, 13.8],
  [84, 14],
]);
