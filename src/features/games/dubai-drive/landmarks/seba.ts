// The models of Al Seba Street between the mosque and the First Collection.
import { clinic, forecourt } from "./seba-clinic";
import { decHouse } from "./seba-dec";
import { sebaGround } from "./seba-ground";
import { at } from "./seba-lines";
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
