// Walls of light diodes that stand in Dubai, and where they are.
//
// Sources: the screens at The Beach, on The Walk and on the tower Sensoria are part of
// the models of JBR, which were made after street photographs; here they get pictures
// that change. Dubai Jawhara: opposite the Museum of the Future, 24 m tall, two screens
// of 177 square metres together (invidis.com, 23 February 2022, with a picture; Gulf
// News). The tower of light at the canal bridge and the crown of V Hotel: public aerial
// videos, their places worked out from the towers around them, to some ten metres.
import type { Point } from "../landmarks/kit";

export type Screen = readonly [
  /** Middle of the picture, its height counted from the ground of the model. */
  x: number,
  y: number,
  z: number,
  /** Bearing that it looks to, in degrees. */
  facing: number,
  wide: number,
  high: number,
  /** Where its model stands. */
  groundX: number,
  groundZ: number,
  /** Metres by which its top is narrower: at the right edge, or the left if negative. */
  lean?: number,
];

/** Foot of the mast of Dubai Jawhara, and the bearing from there to the road. */
export const JAWHARA: Point = [607, -2471];
export const TO_ROAD = 121;
/** Tower of light on the northern bank of the canal, beside the bridge. */
export const CANAL_LIGHT: Point = [-1981, 1132];
export const CANAL_FACES = 40;
/** V Hotel: middle of the tower, its corner at the road, and the way along its front. */
export const V_HOTEL: Point = [-1986.2, 1422.1];
export const V_CORNER: Point = [-2014.5, 1432];
export const V_ALONG = 40.9;

/** A place so far on a bearing, and so far to the right of it. */
export function off(
  [x, z]: Point,
  bearing: number,
  on: number,
  right = 0,
): Point {
  const a = (bearing * Math.PI) / 180;
  return [
    x + Math.sin(a) * on + Math.cos(a) * right,
    z - Math.cos(a) * on + Math.sin(a) * right,
  ];
}

/** A picture whose middle is at a place on the ground, so high above it. */
const hung = (
  [x, z]: Point,
  y: number,
  facing: number,
  wide: number,
  high: number,
  foot: Point,
  lean = 0,
): Screen => [x, y, z, facing, wide, high, ...foot, lean];

/** The pictures of Jawhara: their middle between the mast and the road. */
export const HARP_LOOK = {
  middle: 5.25,
  wide: 7.8,
  high: 12.5,
  lean: 1.8,
  low: 5.6,
  half: 0.5,
};
const { wide, high, lean, low, half } = HARP_LOOK;
const HARP = off(JAWHARA, TO_ROAD, HARP_LOOK.middle);
const HARP_AT = low + high / 2;

export const SCREENS: readonly Screen[] = [
  // Cinema at The Beach, to the square and to the roundabout, and the box beside it.
  [-14210.703, 10.415, 13189.267, 190.1, 25.71, 7.8, -14208, 13186],
  [-14190.299, 10.415, 13184.238, 134.4, 19.53, 7.8, -14208, 13186],
  [-14219.349, 2.065, 13203.435, 223, 3.6, 2.2, -14208, 13186],
  // Pavilion opposite.
  [-14209.46, 8.215, 13222.815, 30, 23.8, 5.4, -14290, 13280],
  [-14205.969, 8.215, 13238.5, 132.2, 21.6, 5.4, -14290, 13280],
  // Walls of light on The Walk: by the bridge at Rimal, in silver lace at Bahar.
  [-14256.613, 9.2, 13281.671, 221.9, 6.5, 7.6, -14225.8, 13298.4],
  [-14130.645, 8.925, 13228.354, 221.8, 12.2, 7.45, -14090, 13170],
  // Edge of the footbridge at Amwaj.
  [-14514, 8.45, 13609.32, 43.8, 13.74, 2.8, -14521.8, 13602.4],
  // Sensoria, over the drive of FIVE Luxe.
  [-13972.61, 26, 12765.9, 312.2, 12, 36, -13872.7, 12729],
  // Dubai Jawhara: to the traffic from Trade Centre, and to that from Downtown.
  hung(off(HARP, 31, half), HARP_AT, 31, wide, high, JAWHARA, lean),
  hung(off(HARP, 211, half), HARP_AT, 211, wide, high, JAWHARA, -lean),
  hung(off(CANAL_LIGHT, 220, 1.33), 24.2, 220, 8.4, 16.6, CANAL_LIGHT),
  hung(off(CANAL_LIGHT, 40, 1.33), 24.2, 40, 8.4, 16.6, CANAL_LIGHT),
  hung(
    off(V_CORNER, V_ALONG, 16.6, -0.62),
    141,
    V_ALONG + 270,
    30,
    11,
    V_HOTEL,
  ),
];
