// Kept apart from synth.ts and places.ts, so that the page does not load what
// only the worker needs.
import { TILE } from "../grid";

/** How many different waves and creaks there are; they take turns. */
export const WAVES = 5;
export const CREAKS = 4;

/** Kinds of places, as numbers in the lists below. */
export const PALM = 0;
export const LEAVES = 1;
export const SCRUB = 2;
/** Water that slaps against a wall. */
export const WALL = 3;
export const ROOF = 4;
export const LOUVRE = 5;
/** Corner of a tower, round which the wind whistles. */
export const CORNER = 6;

/** x, z, height above the ground, kind and size of everything with a voice. */
export const SPOT = 5;
/** Spots are sorted into squares of this size, so few have to be looked at. */
export const CELL = 100;
export const CELLS = TILE / CELL;
/** Mean height of what is built on squares of 50 m, in metres. */
export const BUILT = 50;
/** Loose sand on squares of 20 m. */
export const SAND = 20;
/**
 * A roof over a road: ax, az, bx, bz, half the width, height of the road and of
 * what is above it, and 1 for a tunnel.
 */
export const COVER = 8;

export interface TileSounds {
  spots: Float32Array<ArrayBuffer>;
  /** Where the spots of each square begin; one more than there are squares. */
  from: Uint16Array<ArrayBuffer>;
  covers: Float32Array<ArrayBuffer>;
  built: Uint8Array<ArrayBuffer>;
  sand: Uint8Array<ArrayBuffer>;
  /** Floor space on squares of 250 m, in thousands of square metres. */
  floors: Float32Array<ArrayBuffer>;
}

/** x and z of a piece of shore, the way out to sea, and open water in metres. */
export const SHORE = 5;
