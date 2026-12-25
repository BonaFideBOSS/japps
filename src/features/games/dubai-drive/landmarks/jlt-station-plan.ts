// Plan of the plaza between the metro entrance DMCC and Cluster D in Jumeirah Lakes
// Towers. Its paving runs along the wall of the cluster's deck, so every place is
// given in metres on that line: b to the right of somebody who walks along the wall
// towards the entrance (the plaza is on the left), a ahead of them. Measured on
// photographs of December 2026 whose cameras were worked out from the towers.
import * as THREE from "three";
import { curve } from "./jlt-plaza-ground";
import type { Spot } from "./jlt-plaza-plan";
import type { Point } from "./kit";

/** West corner of the deck, in the world, and how the model is turned. */
export const STATION_AT: Point = [-13595.8, 14056.2];
const WAY = (38.1 * Math.PI) / 180;
export const STATION_TURN = -WAY;

/** A place of the world on the lattice. */
export const spot = ([x, z]: Point): Spot => {
  const [dx, dz] = [x - STATION_AT[0], z - STATION_AT[1]];
  return [
    dx * Math.cos(WAY) + dz * Math.sin(WAY),
    dx * Math.sin(WAY) - dz * Math.cos(WAY),
  ];
};

const line = (points: Point[]) => points.map(spot);

/** Kerb of the slip road from the crossing round to the metro entrance. */
export const SLIP: Spot[] = curve(
  line([
    [-13628.4, 14057.4],
    [-13631.3, 14054.9],
    [-13632.8, 14053.4],
    [-13635.3, 14050.2],
    [-13637.6, 14046.3],
    [-13639.6, 14038.4],
    [-13640.7, 14029.9],
    [-13639.5, 14021.7],
    [-13635.8, 14014.4],
    [-13629, 14005.1],
    [-13627, 14001.4],
    [-13625.3, 13994.2],
    [-13619.8, 13987],
  ]),
  2.5,
);
/** Edge of the lane before Cluster D as the map has it; a yard joins it. */
export const LANE: Spot[] = line([
  [-13577, 13970],
  [-13578, 13977.8],
  [-13577.1, 13983],
  [-13575, 13986.9],
  [-13573.2, 13990.2],
  [-13571.5, 13994.6],
  [-13568.7, 13999.1],
  [-13564.9, 14002.7],
]);
/** Where the plaza ends at that yard, and the raised way before the station. */
export const END = 59.2;
export const STOOP: Spot[] = [
  [-38.6, 80],
  [-38.2, 72.5],
  [-37.2, 66],
  [-36.4, 62.8],
  [-36.2, 57.4],
];

/** The low bed at the plaza's end, and the way of setts beside it. */
export const FRONT_BED: Spot[] = curve(
  [
    [-12.6, -7],
    [-13.2, -5.8],
    [-14.4, -5.4],
    [-15.8, -6],
    [-16.9, -7.8],
    [-17.7, -10.2],
    [-17.9, -12.6],
    [-17.6, -14.2],
    [-16.7, -14.5],
    [-14.9, -13.4],
    [-13.4, -12.1],
    [-12.5, -10.3],
    [-12.6, -7],
  ],
  0.8,
).slice(1);
/** The sign at its near corner. */
export const EXCEPT_AT: Spot = [-15.4, -13.95];

/** Bowls of the plaza: place, length, turn against the lattice. */
export const BOWLS: [spot: Spot, long: number, turn: number][] = [
  [[-29.7, -10.3], 3.1, 0.35],
  [[-40.4, -9.4], 2.9, -0.5],
  [[-30.6, 0.9], 2.9, 0.2],
  [[-26.6, 9.6], 3.2, 1.1],
  [[-22.9, 14.6], 2.7, 0.1],
  [[-41.9, 2.6], 2.9, 0.9],
  [[-46.2, 8.2], 3, -0.2],
  [[-36.3, 12.4], 2.8, 1.4],
  [[-50.6, 16.4], 3.1, 0.5],
];

/** The row between the plaza and the lane: trees in grass, and square hedges. */
export const TREES: [spot: Spot, bed: "grass" | "box", size: number][] = [
  [[-23.6, -15.8], "box", 0.98],
  [[-22.2, -9.1], "grass", 0.9],
  [[-21.9, 4.7], "grass", 1.06],
  [[-21.5, 16.9], "grass", 0.96],
  [[-21.1, 29.8], "grass", 1.02],
  [[-21.1, 37.1], "grass", 1.06],
  [[-21.1, 44.4], "grass", 1.02],
  [[-21.1, 51.7], "grass", 1.12],
];
export const BOXES: Spot[] = [
  [-21.5, -2.4],
  [-21.3, 10.7],
];
/** Yellow-green block at the end of the low bed. */
export const LIME: Spot[] = [
  [-15.7, 2.1],
  [-13, 2.8],
  [-13, 7.2],
  [-15.9, 7.2],
];

/** Walls of the painted building at the corner of the deck. */
export const PAINTED = { b0: -7.2, b1: -0.05, a0: 1, a1: 18.2, high: 4.25 };
/** The pavilion of a coffee shop: its walls, up to the flat roof. */
export const PAVILION = { b0: -13.1, b1: -6, a0: 23.8, a1: 33.5, high: 4.35 };

/** Middle of the raised crossing, and the lines of the street's kerbs. */
export const CROSSING = -27.9;
export const STREET = { near: -21.25, median: [-27.95, -30.05], far: -37.1 };

/** The place of the world that belongs to a spot of the lattice. */
const world = ([b, a]: Spot): Point => [
  STATION_AT[0] + b * Math.cos(WAY) + a * Math.sin(WAY),
  STATION_AT[1] + b * Math.sin(WAY) - a * Math.cos(WAY),
];

/**
 * One part of the place, built on the common lattice. Its own middle is where the
 * distance to it is taken from, so that far parts let go of their details.
 */
export const part = (
  name: string,
  middle: Spot,
  build: () => THREE.Object3D[],
) => ({
  name,
  at: world(middle),
  build: () => {
    const inner = new THREE.Group().add(...build());
    inner.position.set(-middle[0], 0, middle[1]);
    const group = new THREE.Group().add(inner);
    group.rotation.y = STATION_TURN;
    return group;
  },
});
