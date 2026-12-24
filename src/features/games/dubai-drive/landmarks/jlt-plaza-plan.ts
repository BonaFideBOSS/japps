// Plan of the corner between Cluster M's car park and First Al Khail Street in
// Jumeirah Lakes Towers. Its paving is a lattice of 60 cm slabs, so every place
// is given in metres on that lattice: b to the right of somebody who walks along
// the street towards Dubai, a ahead of them. Measured on photographs of December
// 2026 whose cameras were worked out from the same lattice and the towers.
import type { Point } from "./kit";

/** Where the lattice starts, in the world, and how the model is turned. */
export const PLAZA_AT: Point = [-13580.4, 14753.1];
export const PLAZA_TURN = (-41.3 * Math.PI) / 180;

/** A place on the lattice: b, a. */
export type Spot = [b: number, a: number];
/** The same as x and z of the model. */
export const xz = ([b, a]: Spot): Point => [b, -a];

const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(Math.max((v - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

/** The kerb of the service lane, which draws away towards the south-west. */
export const laneSide = (a: number) =>
  a < 24.5 ? 7.337 - 0.1219 * a : 4.35 + 0.0627 * (a - 24.5);

/** Far side of the way in, from the service lane round into the car park. */
export const FAR_SIDE: Spot[] = [
  [laneSide(35.3), 35.3],
  [-3, 35.3],
  [-8.6, 35.3],
  [-11.4, 35.35],
  [-12.6, 35.75],
  [-13.9, 36.6],
  [-14.9, 37.9],
  [-15.6, 39.6],
  [-15.9, 41.4],
];
/** Car park, its lanes and the way in from the street, all on one level. */
export const CAR_PARK: Spot[] = [
  [-11.15, -5.2],
  [-11.15, 1.05],
  [-14.3, 1.4],
  [-14.3, 18.6],
  [-20.5, 19.4],
  [-20.6, 27.2],
  [-20.1, 28.7],
  [-18.7, 29.4],
  [laneSide(29.4), 29.4],
  ...FAR_SIDE,
  [-16.1, 47.4],
  [-39.4, 47.9],
  [-41.8, 41.9],
  [-41.6, 35.5],
  [-45.4, 33.2],
  [-50, 29.8],
  [-56.2, 25.9],
  [-60.4, 23.2],
  [-62.3, 20],
  [-62.3, -18.7],
  [-19.9, -18.7],
  [-20.3, -16.4],
  [-19.6, -12.1],
  [-19.2, -11.1],
  [-16.8, -9.5],
  [-14.5, -9],
  [-14.4, -5.5],
];

/** Metres outside a ring, 0 within. */
export function outside(ring: Spot[], b: number, a: number) {
  let inside = false;
  let near = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[p, q], [r, s]] = [ring[i], ring[j]];
    if (q > a !== s > a && b < p + ((a - q) / (s - q)) * (r - p))
      inside = !inside;
    const [dx, dy] = [r - p, s - q];
    const t = Math.min(
      Math.max(((b - p) * dx + (a - q) * dy) / (dx * dx + dy * dy || 1), 0),
      1,
    );
    near = Math.min(near, Math.hypot(b - p - dx * t, a - q - dy * t));
  }
  return inside ? 0 : near;
}

/** Height of the natural ground, which falls gently towards the lakes. */
const natural = (b: number, a: number) =>
  0.0021 * b - 0.0016 * Math.max(a, 0) + 0.015;

/** Top of the kerbs along the streets, above the natural ground. */
const STREET = 0.17;
const PARKED = 0.1;
/**
 * The plaza lies higher than the car park, the beds between fall from one to the
 * other. Everything in this place stands on this height.
 */
export function level(b: number, a: number) {
  const rise =
    smooth(-0.2, 1.9, laneSide(a) - b) *
    smooth(-27, -15, a) *
    (a < 32 ? smooth(29.2, 23.9, a) : smooth(35.5, 43, a));
  const plaza = STREET + 0.26 * rise;
  const low = 1 - smooth(0, 4.4, outside(CAR_PARK, b, a));
  return natural(b, a) + plaza + (PARKED - plaza) * low;
}
