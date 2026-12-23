// Sports courts, playgrounds and shade sails of the park in Dubai International Academic City.
import * as THREE from "three";
import { diacBowls } from "./diac-bowls";
import { diacCourts } from "./diac-courts";
import { diacPlaygrounds } from "./diac-playground";

export function diacPlay() {
  const group = new THREE.Group();
  group.add(diacCourts(), diacPlaygrounds(), diacBowls());
  return group;
}
