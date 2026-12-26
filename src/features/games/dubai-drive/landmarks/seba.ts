// The models of Al Seba Street between the mosque and the First Collection.
import { belvedere } from "./seba-belvedere";
import { clinic, forecourt } from "./seba-clinic";
import { decHouse } from "./seba-dec";
import { firstFront } from "./seba-first";
import { gardenTrees } from "./seba-green";
import { sebaGround } from "./seba-ground";
import { gym } from "./seba-gym";
import { husn } from "./seba-husn";
import { islandThings } from "./seba-island";
import { jannah } from "./seba-jannah";
import { at } from "./seba-lines";
import { lounge } from "./seba-lounge";
import { manchester } from "./seba-manchester";
import { pearl } from "./seba-pearl";
import { part } from "./seba-plan";
import { porch } from "./seba-porch";
import { garageRamp } from "./seba-ramp";
import { glassRow } from "./seba-row";
import { easternThings, middleThings, westernThings } from "./seba-scene";
import { sheebani } from "./seba-sheebani";
import { signature } from "./seba-signature";
import { stairHouse } from "./seba-stairs";
import { star } from "./seba-star";
import { backTowers } from "./seba-towers";
import { trident, zen } from "./seba-waterfront";
import { darkYard, substation, westernEnd } from "./seba-west";
import { hotelYard } from "./seba-yard";

const GROUND = at(200, 0);

export const seba = [
  part("Ground of Al Seba Street", GROUND, () => [sebaGround(GROUND)]),
  part("Porch of Marina Star", [-829, 1048], (to, m) => {
    porch(m, to);
    return [];
  }),
  part("Manchester Tower", [-764, 1100], (to, m) => {
    manchester(m, to);
    return [];
  }),
  part("The Belvedere", [-898, 1077], (to, m) => {
    belvedere(m, to);
    return [];
  }),
  part("Jannah Marina Hotel Apartments", [-923, 1002], (to, m) => {
    jannah(m, to);
    return [];
  }),
  part("Pearl Marina", [-1054, 907], (to, m) => {
    pearl(m, to);
    return [];
  }),
  part("Al Husn Marina", [-1118, 890], (to, m) => {
    husn(m, to);
    return [];
  }),
  part("Gym and salon beside Al Husn", [-1096, 912], (to, m) => {
    gym(m, to);
    return [];
  }),
  part("DEC Towers and Studio One", [-1040, 1055], (to, m) => {
    backTowers(m, to);
    return [];
  }),
  part("Trident Waterfront", [-816, 1138], (to, m) => {
    trident(m, to);
    return [];
  }),
  part("The Zen", [-864, 1141], (to, m) => {
    zen(m, to);
    return [];
  }),
  part("Marina Star", [-824, 1030], (to, m) => {
    star(m, to);
    return [];
  }),
  part("Stair house of Marina Star", [-852, 1045], (to, m) => {
    stairHouse(m, to);
    return [];
  }),
  part("Signature Hotel Apartments", [-866, 1026], (to, m) => {
    signature(m, to);
    return [];
  }),
  part("Lounge of Signature", [-898, 1024], (to, m) => {
    lounge(m, to);
    return [];
  }),
  part("Shops under the DEC Towers", [-968, 1012], (to, m) => {
    decHouse(m, to);
    return [];
  }),
  part("Al Sheebani Residence", [-985, 940], (to, m) => {
    sheebani(m, to);
    return [];
  }),
  part("Dental clinic on Al Seba Street", [-970, 964], (to, m) => {
    clinic(m, to);
    forecourt(m, to);
    return [];
  }),
  part("Glass row beside Studio One", [-1045, 958], (to, m) => {
    glassRow(m, to);
    return [];
  }),
  part("Round the island of Al Seba Street", [-803, 1052], (to, m) =>
    islandThings(m, to),
  ),
  part("Trees in the gardens of Al Seba Street", [-865, 1085], (to, m) =>
    gardenTrees(m, to),
  ),
  part("Front of The First Collection", [-1110, 972], (to, m) => {
    firstFront(m, to);
    return [];
  }),
  part("Car park of The First Collection", [-1106, 952], (to, m) => {
    hotelYard(m, to);
    return [];
  }),
  part("Substation beside the car park", [-1062, 952], (to, m) => {
    substation(m, to);
    darkYard(m, to);
    return [];
  }),
  part("Pale block beside Al Husn", [-1144, 895], (to, m) => {
    westernEnd(m, to);
    return [];
  }),
  part("Garage ramp beside Jannah", [-952, 990], (to, m) => {
    garageRamp(m, to);
    return [];
  }),
  part("Al Seba Street by Marina Star", at(66, 0), (to, m) => {
    easternThings(m, to);
    return [];
  }),
  part("Al Seba Street by the DEC Towers", at(205, 0), (to, m) => {
    middleThings(m, to);
    return [];
  }),
  part("Al Seba Street by Pearl Marina", at(335, 0), (to, m) => {
    westernThings(m, to);
    return [];
  }),
];
