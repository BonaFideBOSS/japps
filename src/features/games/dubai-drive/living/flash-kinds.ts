// What the points of light in flashes.ts can do, and the lists that they are made
// from. Plain numbers, so that models may use them without loading any shader.

/** What a light does; the numbers are read by the shader. */
export const FLASH = {
  /** Arc of a welder, the glare around it, and one of its sparks. */
  arc: 0,
  glare: 1,
  spark: 2,
  /** Amber lamp on a barrier, one flash a second. */
  amber: 3,
  /** Lamps that light up one after the other along a row, `step` of eight. */
  runner: 4,
  /** Two lamps that take turns. */
  turns: 5,
  /** Steady small lamp, as of a sign. */
  steady: 6,
} as const;

/** Place x and z, height above the street, kind, step or share, size, colour. */
export type Flash = readonly [
  x: number,
  z: number,
  y: number,
  kind: number,
  step: number,
  size: number,
  color: string,
];

/** Sparks that fall from one arc. */
const SPARKS = 9;
/** An arc with its glare and its sparks at a place on a raw floor. */
export const welding = (x: number, z: number, y: number): Flash[] => [
  [x, z, y, FLASH.arc, 0, 0.16, "#dfeaff"],
  [x, z, y, FLASH.glare, 0, 3.4, "#7fa6ff"],
  ...Array.from(
    { length: SPARKS },
    (_, k): Flash => [x, z, y, FLASH.spark, k / SPARKS, 0.035, "#ffb45a"],
  ),
];
