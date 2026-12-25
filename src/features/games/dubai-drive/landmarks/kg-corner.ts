// The corner of KG Tower at the southern entrance of Dubai Marina, part by part.
import * as THREE from "three";
import { kgDeck } from "./kg-deck";
import { FIRST, FIRST_TURN, firstCollection } from "./kg-first";
import { kgFlyover } from "./kg-flyover";
import { CORNER, kgGround } from "./kg-ground";
import { part, TOWER, TOWER_TURN } from "./kg-kit";
import { kgRoad } from "./kg-road";
import { kgRove, ROVE, ROVE_TURN } from "./kg-rove";
import { kgShop } from "./kg-shop";
import { kgStation, PORT, portCranes, STATION } from "./kg-station";
import { kgStreet } from "./kg-street";
import { kgTanks, TANKS } from "./kg-tanks";
import { kgTower } from "./kg-tower";
import { paveAll } from "./kg-way";
import { Street } from "./street-kit";

/** The house from the shops up to its mast. */
function house() {
  const m = new Street(150, 200);
  kgTower(m);
  kgDeck(m);
  kgShop(m);
  return m.build();
}

/** Plaza, lane, island and side street with all that stands on them. */
function plaza() {
  const m = new Street(120, 260);
  const ground = kgGround(m);
  kgStreet(m);
  return new THREE.Group().add(ground, m.build());
}

/** The raised road with wall, stairs and footway, and the flyover behind it. */
function bridges() {
  const m = new Street(130, 500);
  const surfaces = [...kgRoad(m), ...kgFlyover(m)];
  return new THREE.Group().add(paveAll(surfaces), m.build());
}

export const kgCorner = [
  part("KG Tower", TOWER, house, TOWER_TURN),
  part("Plaza at KG Tower", CORNER, plaza),
  part("Rove Dubai Marina", ROVE, kgRove, ROVE_TURN),
  part("The First Collection Marina", FIRST, firstCollection, FIRST_TURN),
  part("Raised road and flyover at KG Tower", CORNER, bridges),
  part("Tanks behind KG Tower", TANKS, kgTanks),
  part("Jebel Ali power station", STATION, kgStation),
  part("Cranes of the port of Jebel Ali", PORT, portCranes),
];
