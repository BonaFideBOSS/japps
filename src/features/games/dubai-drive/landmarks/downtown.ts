// The land side of Downtown Dubai: everything built there by hand, in one list.
import type * as THREE from "three";
import {
  boulevard,
  COURT,
  forecourt,
  metroWalk,
  ROAD,
  WALKWAY,
} from "./downtown-forecourt";
import {
  ART,
  burjPark,
  burjParkArt,
  burjParkHill,
  HILL,
  PARK,
} from "./downtown-island";
import {
  burjPlaza,
  fashionAvenue,
  MALL_AT,
  PLAZA,
  WINGS,
  wings,
} from "./downtown-mall";
import { lakesidePark, operaSquare, STAGE, STRIP } from "./downtown-promenade";
import {
  boulevardPlaza,
  burjVista,
  GRANDE_AT,
  grande,
  ilPrimo,
  operaResidences,
  PLAZA_AT,
  PRIMO_AT,
  RESIDENCES_AT,
  residences,
  SHORE_AT,
  VISTA_AT,
} from "./downtown-towers";
import type { Point } from "./kit";

export const downtown: [string, () => THREE.Group, Point][] = [
  ["Burj Park", burjPark, PARK],
  ["Burj Park hill", burjParkHill, HILL],
  ["Burj Park art", burjParkArt, ART],
  ["Park below the Burj Khalifa", lakesidePark, STRIP],
  ["Square of Dubai Opera", operaSquare, STAGE],
  ["Burj Khalifa forecourt", forecourt, COURT],
  ["Sheikh Mohammed bin Rashid Boulevard", boulevard, ROAD],
  ["Burj Vista", burjVista, VISTA_AT],
  ["Address Residences Dubai Opera", operaResidences, RESIDENCES_AT],
  ["The Residences", residences, SHORE_AT],
  ["Grande", grande, GRANDE_AT],
  ["Il Primo", ilPrimo, PRIMO_AT],
  ["Boulevard Plaza", boulevardPlaza, PLAZA_AT],
  ["Fashion Avenue", fashionAvenue, MALL_AT],
  ["Burj Plaza", burjPlaza, PLAZA],
  ["Wings of Mexico", wings, WINGS],
  ["Metro Link to Dubai Mall", metroWalk, WALKWAY],
];
