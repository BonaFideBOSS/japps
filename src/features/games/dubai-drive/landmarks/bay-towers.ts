// The hand-made towers of Business Bay with their places on the map.
import type * as THREE from "three";
import {
  aykonCity,
  baySquare,
  eastRow,
  marasiBay,
  palaceRow,
} from "./bay-east";
import {
  agTower,
  mag318,
  mamaShelter,
  marquiseSquare,
  northside,
  oneOfOne,
  sls,
  tamaniArts,
  theAtria,
  theExchange,
  wavesTower,
} from "./bay-grids";
import { executiveTowers, peninsula } from "./bay-north";
import { PLANS } from "./bay-plans";
import { alNoor, irisBay, jOne, jumeirahLiving } from "./bay-sails";
import {
  AYKON,
  EAST,
  LANA,
  LOWER,
  MARASI,
  MIDDLE,
  NORTH,
  PALACE,
  PENINSULA,
  SOUTH,
  SQUARE,
  UPPER,
  WEST,
} from "./bay-sites";
import { lowerBank, southBank } from "./bay-south";
import { churchill, damacTowers, ubora } from "./bay-tall";
import { marasiBank, upperBank } from "./bay-water";
import { middleRow, westRow } from "./bay-west";
import type { Point } from "./kit";

export const bayTowers: [string, () => THREE.Group, Point][] = [
  ["Iris Bay", irisBay, PLANS.iris.at],
  ["J One", jOne, PLANS.jOne.at],
  ["DAMAC Towers by Paramount", damacTowers, PLANS.damac.at],
  ["Al Noor Tower", alNoor, PLANS.alNoor.at],
  ["Jumeirah Living Business Bay", jumeirahLiving, PLANS.jumeirah.at],
  ["SLS Dubai", sls, PLANS.sls.at],
  ["The Atria", theAtria, PLANS.atria.at],
  ["One of One", oneOfOne, PLANS.oneOfOne.at],
  ["AG Tower", agTower, PLANS.ag.at],
  ["U-Bora Towers", ubora, PLANS.ubora.at],
  ["Churchill Towers", churchill, PLANS.churchill.at],
  ["Mama Shelter", mamaShelter, PLANS.mama.at],
  ["Marquise Square Tower", marquiseSquare, PLANS.marquise.at],
  ["15 Northside", northside, PLANS.northside.at],
  ["The Exchange Tower", theExchange, PLANS.exchange.at],
  ["Tamani Arts Offices", tamaniArts, PLANS.tamani.at],
  ["Waves Tower", wavesTower, PLANS.waves.at],
  ["MAG 318", mag318, PLANS.mag.at],
  ["Towers around the Citadel", westRow, WEST.at],
  ["Towers around the Burlington", middleRow, MIDDLE.at],
  ["Executive Towers", executiveTowers, NORTH.at],
  ["Peninsula", peninsula, PENINSULA.at],
  ["Towers around the Binary", upperBank, UPPER.at],
  ["Towers of Marasi Drive", marasiBank, MARASI.at],
  ["Towers around O-14", lowerBank, LOWER.at],
  ["Towers around Skyrise", southBank, SOUTH.at],
  ["Bay Square", baySquare, SQUARE.at],
  ["Towers around the Pad", eastRow, EAST.at],
  ["Towers around The Lana", marasiBay, LANA.at],
  ["Towers around SLS", palaceRow, PALACE.at],
  ["Aykon City", aykonCity, AYKON.at],
];
