// Landmarks along the coast, the creek and the southern districts.
import type * as THREE from "three";
import { academicCity } from "./academic-city";
import { academicParts } from "./academic-core";
import { BITS_PORCH, bitsEntrance } from "./academic-core-bits";
import { addressBeach } from "./address-beach";
import { ainDubai } from "./ain-dubai";
import { SEEF_LANE, SEEF_SHORE, seefLane, seefShore } from "./al-seef";
import { alifPavilion } from "./alif";
import { almasTower } from "./almas";
import { atlantis } from "./atlantis";
import { atlantisRoyal } from "./atlantis-royal";
import { beachHotel } from "./beach-hotel";
import { beachPavilions, THE_BEACH } from "./beach-pavilions";
import { birminghamCampus } from "./birmingham-campus";
import { BLUEWATERS, bluewatersFunnels } from "./bluewaters";
import { burjAlArab } from "./burj-al-arab";
import { cayanTower } from "./cayan";
import { bankOnTheCreek, creekClubhouse } from "./creek";
import { hisnTower, roundTower, squareTower } from "./creek-towers";
import { designDistrict } from "./design-district";
import { diacPark } from "./diac-park";
import { diacPlay } from "./diac-play";
import { etihadMuseum } from "./etihad-museum";
import {
  DAM,
  DOCK,
  FORT,
  hattaDam,
  hattaDock,
  hattaFort,
  hattaLetters,
  LETTERS,
} from "./hatta";
import { hyattRegency } from "./hyatt-regency";
import { infinityBridge } from "./infinity-bridge";
import {
  alFattan,
  FATTAN,
  MOVENPICK,
  movenpickBridge,
  SCREEN_BRIDGE,
  SOFITEL,
  screenBridge,
  sofitelPortal,
  THE_BRIDGE,
  theBridge,
} from "./jbr";
import { dubaiArch, indigoIcon } from "./jlt-lake";
import { blackBoxes, concorde } from "./jlt-lake-east";
import { goldTower, mazaya, silverTower } from "./jlt-lake-mirrors";
import { alShera, globalLakeView } from "./jlt-lake-west";
import { dubaiGate, lagunaTower, meDoRe, preatoniTower } from "./jlt-north";
import { jltPark } from "./jlt-park";
import { domeTower, jumeirahCentre, lakePoint } from "./jlt-south";
import { hdsCentre, iconTower } from "./jlt-towers";
import { jumeirahMosque } from "./jumeirah-mosque";
import { JW_MARRIOTT, jwMarriott } from "./jw-marriott";
import { karamaBlocks, karamaRows } from "./karama";
import { centre, later, outline, type Point } from "./kit";
import { CANALS, canalBoulders, SOUK_GATE, soukGate } from "./madinat";
import { GATE, marinaGate } from "./marina-gate";
import { MARINA_MALL, marinaMall, PIER_7, pierSeven } from "./marina-mall";
import {
  damacHeights,
  eliteResidence,
  grosvenorHouse,
  marina23,
  oceanHeights,
  princessTower,
  theTorch,
} from "./marina-towers";
import { mcDonalds } from "./mcdonalds";
import { meydanGrandstand } from "./meydan";
import { myriad } from "./myriad";
import { NAIF_AT, naifMarket, OVALS_AT, ovalScreen } from "./old-fronts";
import { clocktower, fahidiFort } from "./old-town";
import { crescentWalk, ittihadPark } from "./palm-park";
import { palmTower } from "./palm-tower";
import { AVENUE, siliconAvenue, siliconHub } from "./silicon-hub";
import { DIGITAL, digitalPark } from "./silicon-hub-digital";
import {
  CEDRE,
  cedreCentre,
  SHEIKHA_ALI,
  SIT,
  sheikhaAliMosque,
  sitTower,
  WAHA,
  wahaMosque,
} from "./silicon-hub-homes";
import {
  CENTRAL_PARK,
  centralPark,
  NORTH_PARK,
  northPark,
} from "./silicon-hub-parks";
import { siliconMall } from "./silicon-mall";
import { skiDubai } from "./ski-dubai";
import { souks } from "./souks";
import { theBlock } from "./the-block";
import { toleranceBridge } from "./tolerance-bridge";
import { uptownSite } from "./uptown-site";
import { uptownTower } from "./uptown-tower";
import { fahidiTowers, madinatTowers } from "./wind-towers";

type Placed = [THREE.Group, number, number];

/** Middle of the ring road in Dubai International Academic City. */
const DIAC: Point = [15000, 7260];

export function coastLandmarks(
  footprints: Record<string, Point[]>,
  skin: THREE.Material,
): Placed[] {
  const list: Placed[] = [];
  // Only an empty group for now, filled when somebody comes near, see yard.ts.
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
  put("Bluewaters funnels", bluewatersFunnels, ...BLUEWATERS);
  put("Al Fattan Marine Towers", alFattan, ...FATTAN);
  put("Sofitel portal", sofitelPortal, ...SOFITEL);
  put("Mövenpick bridge", movenpickBridge, ...MOVENPICK);
  put("The Bridge", theBridge, ...THE_BRIDGE);
  put("Screen footbridge", screenBridge, ...SCREEN_BRIDGE);
  put("The Beach", beachPavilions, ...THE_BEACH);
  put("Marina Gate frames", marinaGate, ...GATE);
  put("Pier 7", pierSeven, ...PIER_7);
  put("Dubai Marina Mall", marinaMall, ...MARINA_MALL);
  put("JW Marriott Marina", jwMarriott, ...JW_MARRIOTT);
  add("Etihad Museum", "dca58bd8", etihadMuseum);
  put("Atlantis The Royal", atlantisRoyal, -14781, 6516);
  put("Infinity Bridge", infinityBridge, 2053, -8650);
  put("Ski Dubai", skiDubai, -7600, 8853);
  put("JLT Park gym", jltPark, -12861, 13406);
  add("Princess Tower", "3717d805", princessTower);
  add("Elite Residence", "84090dac", eliteResidence);
  add("The Torch", "4674530c", theTorch);
  add("23 Marina", "78c98e6d", marina23);
  add("Ocean Heights", "00a17979", oceanHeights);
  add("Damac Heights", "a13b5a2e", damacHeights);
  const grosvenor = (name: string, id: string, shaft: Point[], wing: number) =>
    add(name, id, (ring) => grosvenorHouse(ring, shaft, wing));
  grosvenor(
    "Grosvenor House",
    "b91768c1",
    [
      [4, -17],
      [26, 2],
      [7, 25],
      [-15, 6],
    ],
    6,
  );
  grosvenor(
    "Grosvenor House East",
    "dcff1f35",
    [
      [3, -6],
      [29, 17],
      [10, 38],
      [-16, 15],
    ],
    14,
  );
  add("Almas Tower", "c1421988", almasTower);
  add("McDonald's JLT", "d78f2b6d", mcDonalds);
  add("Uptown Tower", "4509903c", uptownTower);
  add("HDS Business Centre", "2f39e2ce", hdsCentre);
  add("Icon Tower 1", "190e7566", (ring) => iconTower(ring, "ICON-1"));
  add("Icon Tower 2", "fca8ea71", (ring) => iconTower(ring, "ICON-2"));
  add("Dubai Gate 2", "46b8c21a", dubaiGate);
  add("Laguna Tower", "56ebe2f4", lagunaTower);
  add("Me Do Re 1", "13b66e3c", meDoRe);
  add("Lake Point Tower", "0643a32e", lakePoint);
  add("The Dome Tower", "b241a863", domeTower);
  add("Jumeirah Business Centre 4", "54ba7181", jumeirahCentre);
  add("Preatoni Tower", "e14d28ec", preatoniTower);
  add("Indigo Icon", "6a5d01f6", indigoIcon);
  add("Dubai Arch Tower", "0cdaf599", dubaiArch);
  add("Jumeirah Business Centre 1", "545334c9", blackBoxes);
  add("Concorde Tower", "cb81398e", concorde);
  add("Al Shera Tower", "81aeb4de", alShera);
  add("Global Lake View", "49c58592", globalLakeView);
  add("Gold Tower", "581ed3c2", goldTower);
  add("Silver Tower", "4e199b93", silverTower);
  add("Mazaya Business Avenue BB1", "3149e347", mazaya);
  add("Mazaya Business Avenue BB2", "dbbf016e", mazaya);
  add("Mazaya Business Avenue AA1", "da124449", mazaya);
  add("National Bank of Dubai", "d0f42180", bankOnTheCreek);
  add("Creek Golf clubhouse", "0afe245c", creekClubhouse);
  add("Al Fahidi Fort", "4c21d0ec", fahidiFort);
  add("Hyatt Regency", "938ca467", hyattRegency);
  add("Alif", "789ea7f3", alifPavilion);
  put("Meydan grandstand", meydanGrandstand, 2840, 4310);
  put("Clocktower", clocktower, 4862, -6646);
  put("Tolerance Bridge", toleranceBridge, -3022, 872);
  put("Madinat Jumeirah", madinatTowers, -8940, 6980);
  put("Al Fahidi", fahidiTowers, 2560, -7390);
  put("Al Shindagha watchtower", squareTower, 1600, -7543.2);
  put("Watchtower at the abra station", roundTower, 1906.7, -7472.7);
  put("Wind tower on Al Hisn Street", hisnTower, 2130.8, -7251.6);
  put("Naif Market", naifMarket, ...NAIF_AT);
  put("Oval screen on Al Fahidi Street", ovalScreen, ...OVALS_AT);
  put("Al Seef heritage lane", seefLane, ...SEEF_LANE);
  put("Al Seef promenade", seefShore, ...SEEF_SHORE);
  for (const row of karamaRows)
    put("Karama Shopping Complex", () => karamaBlocks(row), ...row.at);
  for (const [name, build, at] of souks) put(name, build, ...at);
  for (const [name, build] of academicParts) put(name, build, 13450, 9440);
  put("Entrance of BITS Pilani", bitsEntrance, ...BITS_PORCH);
  put("Headquarters of Dubai Silicon Oasis", siliconHub, 10860, 8120);
  const oasis = (name: string, build: () => THREE.Group, [x, z]: Point) =>
    put(name, build, 10860 + x, 8120 + z);
  oasis("Avenue to the headquarters", siliconAvenue, AVENUE);
  oasis("Dubai Digital Park", digitalPark, DIGITAL);
  oasis("North Park", northPark, NORTH_PARK);
  oasis("Cedre Shopping Centre", cedreCentre, CEDRE);
  oasis("Al Waha Mosque", wahaMosque, WAHA);
  oasis("Sheikha Ali Mosque", sheikhaAliMosque, SHEIKHA_ALI);
  oasis("SIT Tower", sitTower, SIT);
  oasis("Central Park", centralPark, CENTRAL_PARK);
  put(
    "Silicon Central Mall and the streets beside it",
    siliconMall,
    10145,
    9515,
  );
  put("Dubai Design District", designDistrict, 2780, 1160);
  put("The Block", theBlock, 2780, 1160);
  put("Podium", uptownSite, -13400, 15110);
  put("The Myriad", myriad, 14590, 7580);
  put("DIAC Park", diacPark, ...DIAC);
  put("DIAC Park courts", diacPlay, ...DIAC);
  put("University of Birmingham Dubai", birminghamCampus, ...DIAC);
  put("Dubai International Academic City", academicCity, ...DIAC);
  put("Hatta fort", hattaFort, ...FORT);
  put("Hatta letters", hattaLetters, ...LETTERS);
  put("Hatta Dam", hattaDam, ...DAM);
  put("Hatta Dam dock", hattaDock, ...DOCK);
  put("Souk Madinat gate", soukGate, ...SOUK_GATE);
  put("Madinat canals", canalBoulders, ...CANALS);
  for (const { at, build } of ittihadPark) put("Al Ittihad Park", build, ...at);
  for (const { at, build } of crescentWalk)
    put("Palm Jumeirah promenade", build, ...at);
  return list;
}
