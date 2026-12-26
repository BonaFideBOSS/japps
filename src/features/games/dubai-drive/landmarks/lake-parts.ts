// Models on and round Burj Lake beyond those in index.ts, with their places.
import type * as THREE from "three";
import { burjOffices } from "./burj-offices";
import { mallParts } from "./dubai-mall";
import { walkParts } from "./fountain-walk";
import type { Point } from "./kit";
import { GARDEN_AT, lakeGarden } from "./lake-garden";
import { walkThings } from "./lake-walk";

export const lakeParts: [string, () => THREE.Group, Point][] = [
  ...mallParts,
  ...walkParts,
  ...walkThings,
  ...burjOffices,
  ["Garden wall below the Burj Khalifa", lakeGarden, GARDEN_AT],
];
