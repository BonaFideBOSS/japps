// Everything of Jumeirah Beach Residence that is built house by house, with its
// place on the map. jbr-walk.ts hands the list on.
import type * as THREE from "three";
import { barrels, beachBarrels } from "./beach-barrels";
import { PROMENADES } from "./beach-ground";
import { beachNorth, northHouses } from "./beach-north";
import { beachPavilion, pavilionPlace } from "./beach-pavilion";
import { beachSouth, southHouses } from "./beach-south";
import { BAHAR_FRONT, baharFront } from "./jbr-bahar";
import { RIMAL_SOUTH, rimalSouth } from "./jbr-rimal";
import { RIMAL_NORTH, rimalNorth } from "./jbr-rimal-north";
import { beachSquare, square } from "./jbr-square";
import { southernWalk, street } from "./jbr-street";
import { baharStreet, baharWalk } from "./jbr-street-bahar";
import { northernStreet, northernWalk } from "./jbr-street-north";
import type { Point } from "./kit";

export const JBR_PLACES: {
  name: string;
  at: Point;
  build: () => THREE.Group;
}[] = [
  { name: "The Walk at Rimal, south", at: RIMAL_SOUTH, build: rimalSouth },
  { name: "The Walk at Rimal, north", at: RIMAL_NORTH, build: rimalNorth },
  { name: "The Walk at Bahar, fronts", at: BAHAR_FRONT, build: baharFront },
  { name: "The Walk before Rimal, south", at: street, build: southernWalk },
  {
    name: "The Walk before Rimal, north",
    at: northernStreet,
    build: northernWalk,
  },
  { name: "The Walk before Bahar", at: baharStreet, build: baharWalk },
  ...PROMENADES,
  {
    name: "The Beach, houses at the north",
    at: northHouses,
    build: beachNorth,
  },
  {
    name: "The Beach, houses at the south",
    at: southHouses,
    build: beachSouth,
  },
  { name: "The Beach, vaults on the sand", at: barrels, build: beachBarrels },
  { name: "The Beach, Pavilion", at: pavilionPlace, build: beachPavilion },
  { name: "The Beach, squares and cinema", at: square, build: beachSquare },
];
