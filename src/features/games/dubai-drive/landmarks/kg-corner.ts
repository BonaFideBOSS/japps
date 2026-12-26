// The corner of KG Tower at the southern entrance of Dubai Marina, part by part.
import * as THREE from "three";
import { kgBack } from "./kg-back";
import { kgDeck } from "./kg-deck";
import { kgDrive } from "./kg-drive";
import { FIRST, FIRST_TURN, firstCollection } from "./kg-first";
import { kgFlyover } from "./kg-flyover";
import { CORNER, kgGround } from "./kg-ground";
import { HOUSES, stationHouses, YELLOW, yellowHouse } from "./kg-houses";
import { part, TOWER, TOWER_TURN } from "./kg-kit";
import { kgLane } from "./kg-lane";
import { kgLobby } from "./kg-lobby";
import { HOUSE, HOUSE_TURN, marinaFirst } from "./kg-marina-first";
import { PANORAMIC, PANORAMIC_TURN, panoramic } from "./kg-panoramic";
import { drift, northWalk, plazaPaving } from "./kg-paving";
import { kgPit, pitGround, pitTrees } from "./kg-pit";
import { kgRoad } from "./kg-road";
import { kgRove, ROVE, ROVE_TURN } from "./kg-rove";
import { kgShop } from "./kg-shop";
import { kgSkin } from "./kg-skin";
import { kgStation, PORT, portCranes, STATION } from "./kg-station";
import { kgStreet } from "./kg-street";
import { kgTanks, TANKS } from "./kg-tanks";
import { kgTower } from "./kg-tower";
import { kgWalkway } from "./kg-walkway";
import { kgWall } from "./kg-wall";
import { paveAll } from "./kg-way";
import { Street } from "./street-kit";

/** The house from the shops up to its mast. */
function house() {
  const m = new Street(150, 200);
  kgTower(m);
  kgDeck(m);
  kgShop(m);
  kgLobby(m);
  kgBack(m);
  return m.build();
}

/** Plaza, lane, island and side street with all that stands on them. */
function plaza() {
  const m = new Street(120, 260);
  const ground = kgGround(m);
  kgStreet(m);
  kgWalkway(m);
  kgLane(m);
  kgDrive(m);
  kgPit(m);
  return new THREE.Group().add(
    ground,
    northWalk(),
    plazaPaving(),
    drift(),
    pitGround(),
    pitTrees(),
    m.build(),
  );
}

/** The raised road with wall, stairs and footway, and the flyover behind it. */
function bridges() {
  const m = new Street(130, 500);
  kgWall(m);
  const surfaces = [...kgRoad(m), ...kgFlyover(m)];
  return new THREE.Group().add(paveAll(surfaces), m.build(kgSkin()));
}

export const kgCorner = [
  part("KG Tower", TOWER, house, TOWER_TURN),
  part("Plaza at KG Tower", CORNER, plaza),
  part("Rove Dubai Marina", ROVE, kgRove, ROVE_TURN),
  part("The First Collection Marina", FIRST, firstCollection, FIRST_TURN),
  part("King Salman Street Bridge at KG Tower", CORNER, bridges),
  part("Marina First", HOUSE, marinaFirst, HOUSE_TURN),
  part("Panoramic", PANORAMIC, panoramic, PANORAMIC_TURN),
  part("Tanks behind KG Tower", TANKS, kgTanks),
  part("Jebel Ali power station", STATION, kgStation),
  part("White houses of the power station", HOUSES, stationHouses),
  part("Yellow house at King Salman Street", YELLOW, yellowHouse),
  part("Cranes of the port of Jebel Ali", PORT, portCranes),
];
