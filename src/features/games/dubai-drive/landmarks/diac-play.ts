// Sports courts, playgrounds and shade sails of the park in Dubai International Academic City.
import * as THREE from "three";
import { Model } from "./coat";
import { diacBowls } from "./diac-bowls";
import { diacCourts } from "./diac-courts";
import { Netting } from "./diac-kit";
import { diacPlaygrounds } from "./diac-playground";

export function diacPlay() {
  const group = new THREE.Group();
  // One model and one sheet of netting for all of it keep the draw calls few.
  const m = new Model(460);
  const net = new Netting();
  diacBowls(m);
  group.add(...diacCourts(m, net), ...diacPlaygrounds(m, net));
  group.add(m.build(), net.build());
  return group;
}
