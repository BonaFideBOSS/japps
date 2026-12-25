// The shore of Burj Lake as the promenade follows it, and where the ground of
// the walk lies; metres from the Burj Khalifa.
import type { Vec } from "./coat";
import type { Point } from "./kit";
import { groundAt, Way } from "./lake-kit";

/** The shore as mapped with its small steps smoothed, the water on the right:
 * from the lawns below the tower past the bridge and round to the cove. */
export const SHORE = new Way([
  [-97, 169],
  [-57, 184.2],
  [-23, 187],
  [12.4, 180.8],
  [44.2, 166.9],
  [76.3, 143.7],
  [92.5, 127.5],
  [115.7, 113.8],
  [128.2, 104.6],
  [142, 93.5],
  [161, 76.5],
  [180, 75],
  [203, 84],
  [222, 75.5],
  [237, 73],
  [255, 90.5],
  [271, 111],
  [282, 129],
  [293.5, 141],
  [299, 156],
  [308, 167.5],
  [317.5, 175],
  [329, 180.5],
  [355, 181.5],
  [367, 184.2],
  [383, 190.7],
  [394.5, 198.7],
  [398.6, 210.5],
  [394, 222.5],
  [385, 227.3],
  [364, 228.7],
  [349, 235.8],
  [338, 244.7],
  [331.2, 256.8],
  [323.4, 263.8],
  [312.2, 263.6],
  [304.4, 255.6],
  [301.9, 246],
  [301, 238],
]);
/** Metres along the shore to the point next to a place. */
export function shoreAt([x, z]: Point) {
  let [best, at] = [1e9, 0];
  for (let u = 0; u <= SHORE.l; u += 0.5) {
    const p = SHORE.at(u);
    const d = Math.hypot(p[0] - x, p[1] - z);
    if (d < best) [best, at] = [d, u];
  }
  return at;
}

/** Hides the mapped footpaths, which run underneath. */
export const LIFT = 0.16;
export const over = ([x, z]: Point, up = LIFT): Vec => [
  x,
  groundAt(x, z) + up,
  z,
];

/** Places along the shore where the look of the walk changes. */
export const U = {
  bank: shoreAt([86, 134]),
  brick: shoreAt([236, 73]),
  hall: shoreAt([298, 152]),
  square: shoreAt([365, 183.6]),
  cove: shoreAt([311, 263.2]),
};
/** Where the bridge meets the walk, between these two places on the shore. */
export const LANDING: Point = [shoreAt([309, 168.4]), shoreAt([327.5, 180])];
