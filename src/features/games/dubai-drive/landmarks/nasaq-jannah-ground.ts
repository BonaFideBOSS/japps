// The ground before Jannah Place: brown polished stone between dark borders, strips
// of grass and paths beside it, after photographs from the street, December 2026.
// Places in the frame of the house: metres along Nasaq Street to the north-west,
// metres back from its pavement.
import type { Point } from "./kit";
import { walk } from "./nasaq-kit";
import { type Laid, type Look, Pavement } from "./street-ground";

/** The mark on the pavement from which everything here is measured. */
export const MARK: Point = [-639.05, 915.55];
const [AX, AZ] = [-0.7255, -0.688];
/** `a` metres along the street, `s` back from it. */
export const jannah = (a: number, s: number): Point => [
  MARK[0] + AX * a + AZ * s,
  MARK[1] + AZ * a - AX * s,
];

const STONE: Look = { hue: "#8b7465", worn: 0.3 };
const PATH: Look = { hue: "#8f7d6d", worn: 0.5 };
const EDGE: Look = { hue: "#2f3033", worn: 0.1 };

export function courtGround(to: (p: Point) => Point, middle: Point) {
  const g = new Pavement((x, z) => walk([x + middle[0], z + middle[1]]));
  const field = (
    [a0, a1]: Point,
    [s0, s1]: Point,
    laid: Laid,
    look: Look,
    up: number,
  ) =>
    g.lay(
      [jannah(a0, s0), jannah(a1, s0), jannah(a1, s1), jannah(a0, s1)].map(to),
      laid,
      { ...look, up, along: 0.759, from: to(MARK) },
    );
  // Below everything a sheet of paler stone, from house to house.
  field([-12.4, 30], [1.1, 14.3], "flags", PATH, 0.004);
  field([-0.4, 5.3], [1.1, 10.9], "flags", STONE, 0.022);
  field([5.3, 15.9], [8.3, 15.8], "flags", STONE, 0.022);
  // Grass by turns with paths, on both sides of the way in.
  const strips = [
    [-2.35, -0.6, 1.76, 4.3],
    [-2.3, -0.7, 6.15, 7.3],
    [-2.35, -0.6, 9.4, 13.2],
    [5.5, 15.8, 1.38, 3],
    [5.6, 15.8, 4.3, 8.05],
  ];
  for (const [a, b, s0, s1] of strips)
    field([a, b], [s0, s1], "turf", { hue: "#56602f", worn: 0.8 }, 0.034);
  // Dark borders round the way in and round the strips.
  for (const [a, b, s0, s1] of [
    [-0.62, -0.4, 1.1, 14],
    [5.3, 5.52, 3.6, 11],
    [5.5, 15.8, 8.05, 8.28],
    [5.5, 15.8, 4.1, 4.3],
    [5.5, 15.8, 3, 3.18],
    [-2.35, -0.62, 4.3, 4.46],
    [-2.35, -0.62, 5.95, 6.15],
    [-2.35, -0.62, 7.3, 7.5],
    [-2.5, -2.3, 5.95, 7.5],
    // The edge of the way in climbs in steps from the pavement.
    [3.5, 5.32, 3.3, 3.52],
    [3.35, 3.57, 2.2, 3.52],
    [2, 3.4, 2.2, 2.42],
    [1.9, 2.12, 1.15, 2.42],
  ])
    field([a, b], [s0, s1], "tiles", EDGE, 0.046);
  return g.build();
}
