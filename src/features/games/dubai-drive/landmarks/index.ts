// Every building whose shape cannot be described by extruding a footprint.

import * as THREE from "three";
import { DECK, decks } from "../decks";
import { casts, extent } from "../layers";
import { addressDowntown } from "./address-downtown";
import { alWaslDome } from "./al-wasl";
import { arena } from "./arena";
import { burjKhalifaTrim } from "./burj-khalifa";
import { marriottMarquis, theOpus } from "./business-bay";
import { cityWalkCanopy } from "./city-walk";
import { coastLandmarks } from "./coast";
import { dubaiFrame } from "./dubai-frame";
import { dubaiMallFront } from "./dubai-mall";
import { emiratesTower } from "./emirates-towers";
import { EXPO_WATER, expoWater } from "./expo-water";
import { dubaiFountain } from "./fountain";
import { BANKS, fountainBank, fountainWalk, WALK } from "./fountain-walk";
import {
  CHINA_AT,
  chinaTowers,
  DRAGON_AT,
  dragonLane,
  PERSIA_AT,
  persiaPortals,
} from "./international-city";
import { jltDeck } from "./jlt-decks";
import { centre, later, outline, type Point } from "./kit";
import { museumOfTheFuture } from "./museum";
import { dubaiOpera } from "./opera";
import { loveHeart, wingsOfMexico } from "./sculptures";
import { landmarkSkin } from "./skin";
import { addressSkyView, oneZaabeel } from "./sky-bridges";
import { soukBridge } from "./souk-bridge";
import {
  alYaqoub,
  centuryTower,
  difcGate,
  dusitThani,
  etisalatBall,
  gevora,
  roseRayhaan,
  theTower,
  tradeCentre,
} from "./zayed-road";

export function buildLandmarks(
  footprints: Record<string, [number, number][]>,
  skin: THREE.Material,
  /** World position of the map's north-west corner. */
  corner: Point,
): THREE.Group[] {
  const own = landmarkSkin();
  const list: [THREE.Group, number, number][] = [
    [later(() => museumOfTheFuture(own)), 748, -2433],
    [later(() => alWaslDome()), -12486, 26170],
    [later(() => dubaiFrame(own)), 2618.4, -4243.7],
    [later(() => burjKhalifaTrim(own)), -22.5, -7.9],
    [later(() => dubaiMallFront(own)), 0, 0],
    [later(() => dubaiFountain()), 178, 180],
    [later(() => soukBridge(own)), 296, 196],
    [later(() => fountainWalk(own)), ...WALK],
    [later(() => fountainBank(own)), ...BANKS],
    [later(() => loveHeart(own)), 406, 209],
    [later(() => wingsOfMexico(own)), 114, 659],
    [later(() => cityWalkCanopy(own)), -1182, -1127],
    [later(() => arena(own)), -862.8, -720.5],
    [later(() => expoWater()), ...EXPO_WATER],
    [later(() => dragonLane()), ...DRAGON_AT],
    [later(() => persiaPortals()), ...PERSIA_AT],
    [later(() => chinaTowers()), ...CHINA_AT],
  ];
  const add = (id: string, build: (ring: Point[]) => THREE.Group) => {
    const footprint = footprints[id];
    if (!footprint) return;
    const [x, z] = centre(footprint);
    list.push([later(() => build(outline(footprint, x, z))), x, z]);
  };
  add("80107933", (ring) => addressDowntown(ring, own));
  add("8af10775", (ring) => dubaiOpera(ring, own));
  // The eastern one is the taller office tower; the map has their names swapped.
  add("c770cbb0", (ring) => emiratesTower(ring, 1, 196, 243, 309, own));
  add("35ce9f81", (ring) => emiratesTower(ring, -1, 230, 280, 355, own));
  add("2e76739c", (ring) => dusitThani(ring, own));
  add("5f13cd7c", (ring) => tradeCentre(ring, own));
  add("caef1c98", (ring) => difcGate(ring, own));
  add("a560d9aa", (ring) => roseRayhaan(ring, own));
  add("ce7f6dc2", (ring) => alYaqoub(ring, own));
  add("dd802a4b", (ring) => gevora(ring, own));
  add("7aaf5107", (ring) => theTower(ring, own));
  add("f7154921", (ring) => centuryTower(ring, own));
  add("8909a602", (ring) => theOpus(ring, own));
  // Groups of outlines that make up one design share the origin of the first.
  const together = (
    ids: string[],
    make: (rings: Point[][], x: number, z: number) => THREE.Group,
  ) => {
    const found = ids.map((id) => footprints[id]);
    if (!found.every(Boolean)) return;
    const [x, z] = centre(found[0]);
    list.push([
      later(() =>
        make(
          found.map((f) => outline(f, x, z)),
          x,
          z,
        ),
      ),
      x,
      z,
    ]);
  };
  together(["0c6c2e6c", "ebe8f96d", "aaa9eb4e"], ([podium, ...twins]) =>
    marriottMarquis(podium, own, twins),
  );
  together(["cb581c8a", "cf7270cf", "caa02536"], ([podium, tall, low], x, z) =>
    addressSkyView(podium, tall, low, [x, z], own),
  );
  together(["a3e7030c", "fc5e5e8e", "247d4d94"], ([tall, short, link]) =>
    oneZaabeel(tall, short, link, own),
  );
  list.push([later(() => etisalatBall(185, own)), 1712, -3759]);
  list.push(...coastLandmarks(footprints, skin));
  for (const deck of decks) {
    const group = later(() => jltDeck(deck));
    group.name = `JLT Cluster ${deck.name}`;
    group.userData.lift = DECK;
    list.push([group, corner[0] + deck.x, corner[1] + deck.z]);
  }
  return list.map(([group, x, z]) => {
    group.position.set(x, 3, z);
    return group;
  });
}

function shade(group: THREE.Group) {
  group.traverse((o) => {
    if (o instanceof THREE.Mesh && !o.userData.ghost) {
      const detail = o.parent instanceof THREE.LOD;
      casts(o, !detail && extent(o).radius > 9 ? "large" : "small");
      o.receiveShadow = true;
    }
  });
}

/** Builds and returns the nearest landmark still waiting; null if none is near enough. */
export function raiseLandmark(groups: THREE.Group[], x: number, z: number) {
  let next = null as THREE.Group | null;
  let least = Number.POSITIVE_INFINITY;
  for (const group of groups) {
    if (!group.userData.raise) continue;
    const { position: p, userData } = group;
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (userData.within && d > userData.within ** 2) continue;
    if (d < least) [next, least] = [group, d];
  }
  if (!next) return null;
  next.userData.raise();
  shade(next);
  return next;
}

export { coat } from "./coat";

export function setLandmarkNight(groups: THREE.Group[], night: number) {
  for (const group of groups)
    group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        const m = o.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = night * 0.5;
      }
    });
}
export { refade } from "../layers";
