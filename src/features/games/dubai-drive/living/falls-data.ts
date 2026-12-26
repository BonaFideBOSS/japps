// The waterfall at the bridge of Sheikh Zayed Road over the Dubai Water Canal. Water
// falls from both edges of the bridge (Gulf News, November 2016: 80 pumps); pipes and
// frame were renewed and sensors stop it for boats (rta.ae, 21 February 2024). Its
// length and its violet light after dark are measured on a public aerial video of 2023,
// for the side towards the sea; the other side is as long as the canal is wide there.
// Both curtains hang from the outer edges of the footbridges beside the road, as those
// lie in the map. Hours are not published, so it always runs.

/** From one bank to the other: x and z of both ends. */
export const FALLS: readonly (readonly [
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
])[] = [
  [-1985, 1198, -2039.6, 1261],
  [-1962.7, 1291.5, -1907.9, 1225.9],
];
/** Metres that the water falls, and a lamp above it every so many. */
export const DROP = 6.5;
export const LAMPS = 5.2;
/** Bank beside the bridge, from whose height the water's own is counted. */
export const BANK = [-2060, 1284] as const;
/** The canal lies so far below that bank. */
export const BELOW = 1.3;
