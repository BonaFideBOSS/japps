// The promenade round Burj Lake: its ground and railing, the lamp columns, and
// the black iron on the quays of Souk Al Bahar. The parts are models of their
// own, see lake-paving.ts, lake-lamps.ts and lake-iron.ts.
import type * as THREE from "three";
import type { Point } from "./kit";
import { ironQuay, QUAYS } from "./lake-iron";
import { placedRich } from "./lake-kit";
import { LAMPS_AT, lampColumns } from "./lake-lamps";
import { PAVING } from "./lake-paving";

type Part = [string, () => THREE.Group, Point];
const [WALK_PART, BANK_PART] = [PAVING[1], PAVING[3]];

/** The walk along the Dubai Mall. */
export const fountainWalk = (_skin?: THREE.Material) => WALK_PART[1]();
export const WALK = WALK_PART[2];
/** The same promenade further west, below the Burj Khalifa. */
export const fountainBank = (_skin?: THREE.Material) => BANK_PART[1]();
export const BANKS = BANK_PART[2];

const IRON_AT: Point = [190, 235];
export const walkParts: Part[] = [
  PAVING[0],
  PAVING[2],
  ["Lamp columns of Burj Lake", lampColumns, LAMPS_AT],
  [
    "Iron railings and lamps of Souk Al Bahar",
    () =>
      placedRich(IRON_AT, 120, (m) => {
        for (const quay of QUAYS) ironQuay(m, quay);
      }),
    IRON_AT,
  ],
];
