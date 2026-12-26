// What every kind of sound is like: how loud it is, how far it carries, and how much of
// it is the wind's. Numbers only; hearing.ts decides from them what is heard.
import type { Sound } from "./synth";

export interface Nature {
  sound: Sound;
  /** Decibels at `near` metres and closer. */
  level: number;
  near: number;
  /** Silent from here on. */
  far: number;
  /** Loss with distance: 1 for a point, less for a row or a field. */
  fall: number;
  /** How strongly it follows the wind. */
  wind: number;
  /** Most voices of this kind at once. */
  most: number;
}

const kinds = {
  palm: n("palm", -17, 6, 130, 0.85, 2, 2),
  leaves: n("leaves", -19, 6, 120, 0.85, 2, 2),
  scrub: n("scrub", -12, 3, 60, 0.8, 1.4, 2),
  wall: n("lap", -11, 4, 140, 0.75, 0.35, 2),
  roof: n("aircon", -13, 4, 110, 1, 0, 2),
  louvre: n("vent", -15, 3, 80, 1, 0, 2),
  corner: n("whistle", -17, 10, 120, 0.8, 2.2, 2),
  transformer: n("transformer", -9, 2.5, 70, 1, 0, 1),
  cooling: n("aircon", 0, 10, 320, 0.95, 0, 1),
  escalator: n("escalator", -8, 3, 60, 1, 0, 1),
  shaft: n("vent", -4, 3, 110, 1, 0, 1),
  spray: n("spray", -9, 3, 160, 0.95, 0, 2),
  jets: n("jets", -3, 14, 900, 0.8, 0, 3),
  /**
   * The waterfall at the canal bridge: a long row, so it fades slowly. The hiss of
   * its spray over the roar where the water strikes.
   */
  cascade: n("spray", -7, 9, 420, 0.75, 0, 2),
  torrent: n("jets", -2, 9, 420, 0.68, 0, 2),
  flag: n("flag", -11, 7, 130, 0.95, 1.6, 2),
  halyard: n("halyard", -8, 6, 80, 1, 1.8, 1),
  pontoon: n("creak0", -5, 4, 60, 1, 0.3, 1),
  sand: n("sand", -9, 5, 60, 0.7, 3, 1),
  /** Breakers one by one, and the whole beach behind them. */
  breaker: n("wave0", -4, 7, 330, 0.8, 0.25, 3),
  surf: n("surf", -12, 25, 2600, 0.62, 0.3, 1),
  /** Wavelets under somebody who flies low over open water. */
  chop: n("lap", -15, 3, 70, 0.7, 0.8, 1),
  /** Building sites, see living/sites-data.ts; they work by day. */
  hammer: n("hammer", 0, 12, 420, 0.9, 0, 2),
  grinder: n("grinder", -4, 12, 380, 0.95, 0, 1),
  crane: n("crane", -5, 14, 280, 0.95, 0, 1),
  beeper: n("beeper", -7, 25, 460, 0.85, 0, 1),
  arc: n("arc", -7, 5, 110, 1, 0, 1),
  generator: n("generator", -1, 5, 200, 1, 0, 1),
  net: n("net", -7, 8, 150, 0.9, 1.7, 1),
  /** Rain on leaves, on sheets of metal, and running down the corners of houses. */
  patter: n("patter", -5, 5, 70, 0.8, 0, 2),
  drum: n("drum", -5, 4, 60, 1, 0, 1),
  gutter: n("gutter", -5, 2.5, 45, 1, 0, 2),
} satisfies Record<string, Nature>;
export type Kind = keyof typeof kinds;
export const natures: Record<Kind, Nature> = kinds;
const order = Object.keys(kinds) as Kind[];

function n(
  sound: Sound,
  level: number,
  near: number,
  far: number,
  fall: number,
  wind: number,
  most: number,
): Nature {
  return { sound, level, near, far, fall, wind, most };
}

/** Notes something that sounds at a place, so many decibels louder than usual. */
export type Add = (
  kind: Kind,
  x: number,
  y: number,
  z: number,
  extra: number,
  rate?: number,
  far?: number,
) => void;

/** A number for a thing at a place, exact to a metre. */
export const place = (kind: Kind, x: number, z: number) =>
  kind === "surf" || kind === "chop" || kind === "sand"
    ? order.indexOf(kind)
    : (Math.round(x + 131072) * 262144 + Math.round(z + 131072)) * 64 +
      order.indexOf(kind) +
      32;

// ----- waves ---------------------------------------------------------------
