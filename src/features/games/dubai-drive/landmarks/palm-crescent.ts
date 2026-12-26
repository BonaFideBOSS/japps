// Everything built by hand on the crescent of Palm Jumeirah, clockwise, for the
// registration in coast.ts.
import { anantaraSites } from "./palm-crescent-anantara";
import { eastCrescent } from "./palm-crescent-east";
import { northCrescent } from "./palm-crescent-north";
import { newestCrescent } from "./palm-crescent-serenia";
import { atlanticCrescent } from "./palm-crescent-sofitel";
import { southCrescent } from "./palm-crescent-south";
import { westCrescent } from "./palm-crescent-west";

export const palmCrescent = [
  ...atlanticCrescent,
  ...northCrescent,
  ...anantaraSites,
  ...eastCrescent,
  ...southCrescent,
  ...westCrescent,
  ...newestCrescent,
];
