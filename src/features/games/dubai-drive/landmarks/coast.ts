// Landmarks along the coast, the creek and the southern districts.
import type * as THREE from "three";
import { addressBeach } from "./address-beach";
import { ainDubai } from "./ain-dubai";
import { alifPavilion } from "./alif";
import { almasTower } from "./almas";
import { atlantis } from "./atlantis";
import { atlantisRoyal } from "./atlantis-royal";
import { beachHotel } from "./beach-hotel";
import { burjAlArab } from "./burj-al-arab";
import { cayanTower } from "./cayan";
import { bankOnTheCreek, creekClubhouse } from "./creek";
import { etihadMuseum } from "./etihad-museum";
import { hyattRegency } from "./hyatt-regency";
import { infinityBridge } from "./infinity-bridge";
import { jumeirahMosque } from "./jumeirah-mosque";
import { centre, later, outline, type Point } from "./kit";
import {
  damacHeights,
  eliteResidence,
  grosvenorHouse,
  marina23,
  oceanHeights,
  princessTower,
  theTorch,
} from "./marina-towers";
import { meydanGrandstand } from "./meydan";
import { clocktower, fahidiFort } from "./old-town";
import { palmTower } from "./palm-tower";
import { skiDubai } from "./ski-dubai";
import { toleranceBridge } from "./tolerance-bridge";
import { uptownTower } from "./uptown-tower";
import { fahidiTowers, madinatTowers } from "./wind-towers";

type Placed = [THREE.Group, number, number];

export function coastLandmarks(
  footprints: Record<string, Point[]>,
  skin: THREE.Material,
): Placed[] {
  const list: Placed[] = [];
  // Only an empty group for now; raiseLandmark() fills it while driving.
  const put = (
    name: string,
    build: () => THREE.Group,
    x: number,
    z: number,
  ) => {
    const group = later(build);
    group.name = name;
    list.push([group, x, z]);
  };
  const add = (
    name: string,
    id: string,
    build: (ring: Point[], skin: THREE.Material) => THREE.Group,
  ) => {
    const footprint = footprints[id];
    if (!footprint) return;
    const [x, z] = centre(footprint);
    put(name, () => build(outline(footprint, x, z), skin), x, z);
  };
  put("Burj Al Arab", burjAlArab, -8986, 6175);
  add("Atlantis, The Palm", "f5dd550a", atlantis);
  add("The Palm Tower", "a25771d1", palmTower);
  add("Address Beach Resort", "c9537f4d", addressBeach);
  add("Jumeirah Beach Hotel", "d0f03cfd", beachHotel);
  add("Jumeirah Mosque", "61287b48", jumeirahMosque);
  add("Cayan Tower", "3a897338", cayanTower);
  add("Ain Dubai", "1951ad83", ainDubai);
  add("Etihad Museum", "dca58bd8", etihadMuseum);
  put("Atlantis The Royal", atlantisRoyal, -14781, 6516);
  put("Infinity Bridge", infinityBridge, 2053, -8650);
  put("Ski Dubai", skiDubai, -7600, 8853);
  add("Princess Tower", "3717d805", princessTower);
  add("Elite Residence", "84090dac", eliteResidence);
  add("The Torch", "4674530c", theTorch);
  add("23 Marina", "78c98e6d", marina23);
  add("Ocean Heights", "00a17979", oceanHeights);
  add("Damac Heights", "a13b5a2e", damacHeights);
  add("Grosvenor House", "b91768c1", (ring) =>
    grosvenorHouse(ring, [
      [4, -17],
      [26, 2],
      [7, 25],
      [-15, 6],
    ]),
  );
  add("Grosvenor House East", "dcff1f35", (ring) =>
    grosvenorHouse(ring, [
      [3, -6],
      [29, 17],
      [10, 38],
      [-16, 15],
    ]),
  );
  add("Almas Tower", "c1421988", almasTower);
  add("Uptown Tower", "4509903c", uptownTower);
  add("National Bank of Dubai", "d0f42180", bankOnTheCreek);
  add("Creek Golf clubhouse", "0afe245c", creekClubhouse);
  add("Al Fahidi Fort", "4c21d0ec", fahidiFort);
  add("Hyatt Regency", "938ca467", hyattRegency);
  add("Alif", "789ea7f3", alifPavilion);
  put("Meydan grandstand", meydanGrandstand, 2840, 4310);
  put("Clocktower", clocktower, 4867, -6643);
  put("Tolerance Bridge", toleranceBridge, -3022, 872);
  put("Madinat Jumeirah", madinatTowers, -8940, 6980);
  put("Al Fahidi", fahidiTowers, 2560, -7390);
  return list;
}
