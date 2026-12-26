// Height of the map's ground round Nasaq Street in Dubai Marina, without anything
// that draws: the models stand by it, and footings.ts tells walkers and cars by it
// how high the paving lies.
import type { Point } from "./kit";

/**
 * Bare ground of the map in decimetres above the sea, every 50 m from the place
 * (-800, 800) of the plan to the east and, row by row, to the south.
 */
const LIE = [
  [0, 0, 8, 16, 16, 16, 16],
  [0, 4, 16, 16, 16, 16, 16],
  [0, 8, 16, 16, 16, 16, 16],
  [0, 14, 18, 17, 17, 17, 17],
  [20, 19, 19, 19, 19, 19, 19],
  [21, 20, 20, 20, 20, 20, 20],
  [22, 21, 21, 21, 21, 20, 20],
];
/** Its height at a place, on the same triangles as the ground, see grid.ts. */
export function lie([x, z]: Point) {
  const [u, v] = [(x + 800) / 50, (z - 800) / 50];
  const i = Math.min(Math.max(Math.floor(u), 0), 5);
  const j = Math.min(Math.max(Math.floor(v), 0), 5);
  const [p, q] = [u - i, v - j];
  const [a, b, c, d] = [
    LIE[j][i],
    LIE[j][i + 1],
    LIE[j + 1][i],
    LIE[j + 1][i + 1],
  ];
  return (
    (p > q ? a + p * (b - a) + q * (d - b) : a + q * (c - a) + p * (d - c)) / 10
  );
}
