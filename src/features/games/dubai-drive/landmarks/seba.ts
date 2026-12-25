// The models of Al Seba Street between the mosque and the First Collection.
import { belvedere } from "./seba-belvedere";
import { clinic, forecourt } from "./seba-clinic";
import { decHouse } from "./seba-dec";
import { sebaGround } from "./seba-ground";
import { gym } from "./seba-gym";
import { husn } from "./seba-husn";
import { jannah } from "./seba-jannah";
import { at } from "./seba-lines";
import { manchester } from "./seba-manchester";
import { pearl } from "./seba-pearl";
import { part } from "./seba-plan";
import { porch, signatureFront } from "./seba-porch";
import { glassRow } from "./seba-row";
import { easternThings, middleThings, westernThings } from "./seba-scene";
import { sheebani } from "./seba-sheebani";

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
  part("Front of Signature", [-871, 1040], (to, m) => {
    signatureFront(m, to);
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
