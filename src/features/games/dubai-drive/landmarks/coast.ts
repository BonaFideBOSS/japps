// Landmarks along the coast, the creek and the southern districts.

import type * as THREE from "three";
import { lakeSite } from "../living/lake-site";
import { lightWalls } from "../living/light-walls";
import { livingPlots } from "../living/plots";
import { roadWorks } from "../living/road-works";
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
import { bayCanal } from "./bay-canal";
import { bayTowers } from "./bay-towers";
import { beachHotel } from "./beach-hotel";
import { beachPavilions, THE_BEACH } from "./beach-pavilions";
// big-east begin
import { deiraParts } from "./big-east-deira";
import { festivalParts } from "./big-east-festival-towers";
import { mirdifParts } from "./big-east-mirdif";
// big-east end
import { battuta } from "./big-west-battuta";
import { exhibition } from "./big-west-dec";
import { festival } from "./big-west-festival";
import { fiveVillage } from "./big-west-five";
import { hillsMall } from "./big-west-hills";
import { birminghamCampus } from "./birmingham-campus";
import { level, WHARF_AT } from "./blue-kit";
import { SEA_WALK } from "./blue-walk";
import { blueWharf } from "./blue-wharf";
import { BLUEWATERS, bluewatersFunnels } from "./bluewaters";
import { burjAlArab } from "./burj-al-arab";
import { bankOnTheCreek, creekClubhouse } from "./creek";
import { hisnTower, roundTower, squareTower } from "./creek-towers";
import { designDistrict } from "./design-district";
import { diacPark } from "./diac-park";
import { diacPlay } from "./diac-play";
import {
  AVENUE_SOUTH,
  gateAvenueNorth,
  gateAvenueSouth,
  NORTH,
} from "./difc-avenue";
import {
  GATE as DIFC_GATE,
  difcGateDistrict,
  difcGateVillage,
  VILLAGE_AT,
} from "./difc-gate";
import { DIFC } from "./difc-kit";
import {
  CENTRE,
  DAMAN,
  difcCentre,
  difcDaman,
  difcRoadside,
  difcSouth,
  difcWest,
  PARK_TOWERS,
  ROAD_SIDE,
  SOUTH,
} from "./difc-towers";
import { downtown } from "./downtown";
import { emiratesAround } from "./emirates-around";
import { emiratesMall } from "./emirates-mall";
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
import { BLUE_HOUSES, blueHouses } from "./jbr-blue";
import { JBR_DECKS } from "./jbr-decks";
import { JBR_HOTELS } from "./jbr-hotels";
import { LINK, wharfLink } from "./jbr-link";
import { RESIDENCE } from "./jbr-residence";
import { RITZ, ritzRoofs } from "./jbr-ritz";
import { beachShore, SHORE } from "./jbr-shore";
import { WALK_SPANS } from "./jbr-spans";
import { JBR_WALK } from "./jbr-walk";
import { globalLakeView } from "./jlt-cde-global";
import {
  bareFrames,
  dogPark,
  padelIslands,
  paintedCourt,
  parkGate,
  ringSquare,
  roundLawn,
  runningTrack,
  sailGround,
  sandGround,
} from "./jlt-cluster-grounds";
import { DIAMONDZ, diamondz } from "./jlt-diamondz";
// jlt-all begin
import { jltGates } from "./jlt-gate";
// jlt-all end
import { dubaiArch, indigoIcon } from "./jlt-lake";
import { blackBoxes, concorde } from "./jlt-lake-east";
import { goldTower, mazaya, silverTower } from "./jlt-lake-mirrors";
import { alShera } from "./jlt-lake-west";
import { JLT_MOSQUE, jltMosque } from "./jlt-m-mosque";
import { meDoRe } from "./jlt-me-do-re";
import { dubaiGate, lagunaTower, preatoniTower } from "./jlt-north";
import { jltPark } from "./jlt-park";
import { jltPlazaParts } from "./jlt-plaza";
import { domeTower, jumeirahCentre, lakePoint } from "./jlt-south";
// jlt-station begin
import { jltStationParts } from "./jlt-station";
// jlt-station end
import { hdsCentre, iconTower } from "./jlt-towers";
import { jltTowers } from "./jlt-towers-list";
import { jumeirahMosque } from "./jumeirah-mosque";
import { JW_MARRIOTT, jwMarriott } from "./jw-marriott";
import { karamaBlocks, karamaRows } from "./karama";
// kg begin
import { kgCorner } from "./kg-corner";
// kg end
// khalifa-garden begin
import { khalifaGarden } from "./khalifa-garden";
// khalifa-garden end
// khalifa-tower begin
import { khalifaModels } from "./khalifa-models";
// khalifa-tower end
import { centre, later, outline, type Point } from "./kit";
// lake begin
import { lakeParts } from "./lake-parts";
import { CANALS, canalBoulders, SOUK_GATE, soukGate } from "./madinat";
import { marinaEast } from "./marina-east";
import { GATE, marinaGate } from "./marina-gate";
import { MARINA_MALL, marinaMall, PIER_7, pierSeven } from "./marina-mall";
import { marinaNorth } from "./marina-north";
import { marinaRoads } from "./marina-streets";
import { marinaWalk } from "./marina-walk";
import { marinaWest } from "./marina-west";
// marsa begin
import { marsa } from "./marsa";
// marsa end
import { mcDonalds } from "./mcdonalds";
import { meydanGrandstand } from "./meydan";
import { myriad } from "./myriad";
// nasaq begin
import { nasaq } from "./nasaq";
import { NAIF_AT, naifMarket, OVALS_AT, ovalScreen } from "./old-fronts";
import { oldTown } from "./old-list";
import { clocktower, fahidiFort } from "./old-town";
import {
  CONCOURSE_D,
  concourseD,
  DWC_TOWER,
  DXB_TOWER,
  dwcTower,
  dxbTower,
  NOOR,
  noorEnergy,
} from "./outer-airport";
import {
  BATTUTA,
  CONTROL,
  controlTower,
  ibnBattutaGate,
  JAFZA,
  jafzaViews,
  MILLENNIUM,
  millenniumTower,
  OPALZ,
  OXFORD,
  opalz,
  oxfordGardens,
  SIRAJ,
  SKYZ,
  sirajTower,
  skyz,
} from "./outer-towers";
import { AQUA, aquaventure, atlantisGrounds } from "./palm-atlantis";
// seba end
// palm-coast begin
import { palmTrunk } from "./palm-coast";
import {
  OCEANA,
  oceanaHouse,
  palmTowerDark,
  TIARA,
  tiaraHouse,
} from "./palm-coast-towers";
import { palmCrescent } from "./palm-crescent";
import { FIVE, fivePalm } from "./palm-five";
// palm-coast end
// palm-homes begin
import { palmHomes } from "./palm-homes";
// palm-homes end
import { NAKHEEL, nakheelMall } from "./palm-mall";
import { MARINA_RESIDENCES, marinaResidence } from "./palm-marina";
import { crescentWalk, ittihadPark } from "./palm-park";
// palm-pointe begin
import { palmCrown } from "./pointe";
// nasaq end
// seba begin
import { seba } from "./seba";
// palm-pointe end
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
import { burjTerrace } from "./sky-burj-terrace";
import { FALCON, uaePavilion } from "./sky-expo";
import { KAZIM, kazimTowers } from "./sky-kazim";
import { souks } from "./souks";
import { theBlock } from "./the-block";
import { toleranceBridge } from "./tolerance-bridge";
import { UPTOWN_RAW, uptownRaw } from "./uptown-raw";
import { uptownSite } from "./uptown-site";
import { uptownTower } from "./uptown-tower";
import { madinatTowers } from "./wind-towers";

// lake end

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
  put("Gardens of Atlantis, The Palm", atlantisGrounds, -15870, 7376.7);
  put("Aquaventure", aquaventure, ...AQUA);
  for (const [x, z, turn] of MARINA_RESIDENCES)
    put("Marina Residences", () => marinaResidence(turn), x, z);
  put("Palm Jumeirah Mall", nakheelMall, ...NAKHEEL);
  put("Five Palm Jumeirah", fivePalm, ...FIVE);
  put("United Arab Emirates Pavilion", uaePavilion, ...FALCON);
  put("Terrace of Burj Al Arab", burjTerrace, -8986, 6175);
  put("Al Kazim Towers", kazimTowers, ...KAZIM);
  add("The Palm Tower", "a25771d1", palmTowerDark);
  add("Address Beach Resort", "c9537f4d", addressBeach);
  add("Jumeirah Beach Hotel", "d0f03cfd", beachHotel);
  add("Jumeirah Mosque", "61287b48", jumeirahMosque);
  add("Ain Dubai", "1951ad83", ainDubai);
  list.push([level("Bluewaters funnels", bluewatersFunnels), ...BLUEWATERS]);
  put("Bluewaters Residences", blueHouses, ...BLUE_HOUSES);
  list.push([level("Bluewaters Wharf", blueWharf), ...WHARF_AT]);
  for (const { name, at, build } of SEA_WALK)
    list.push([level(name, build), ...at]);
  list.push([level("Bluewaters footbridge", wharfLink), ...LINK]);
  put("Roofs of The Ritz-Carlton", ritzRoofs, ...RITZ);
  for (const { name, at, build } of [
    ...RESIDENCE,
    ...JBR_DECKS,
    ...JBR_HOTELS,
    ...JBR_WALK,
    ...WALK_SPANS,
  ])
    put(name, build, ...at);
  put("Al Fattan Marine Towers", alFattan, ...FATTAN);
  put("Sofitel portal", sofitelPortal, ...SOFITEL);
  put("Mövenpick bridge", movenpickBridge, ...MOVENPICK);
  put("The Bridge", theBridge, ...THE_BRIDGE);
  put("Screen footbridge", screenBridge, ...SCREEN_BRIDGE);
  put("The Beach", beachPavilions, ...THE_BEACH);
  put("Boardwalk to Bluewaters", beachShore, ...SHORE);
  put("Marina Gate", marinaGate, ...GATE);
  for (const [name, build, at] of marinaEast) put(name, build, ...at);
  for (const { name, at, build } of marinaNorth) put(name, build, ...at);
  put("Pier 7", pierSeven, ...PIER_7);
  put("Dubai Marina Mall", marinaMall, ...MARINA_MALL);
  put("JW Marriott Marina", jwMarriott, ...JW_MARRIOTT);
  add("Etihad Museum", "dca58bd8", etihadMuseum);
  put("Atlantis The Royal", atlantisRoyal, -14781, 6516);
  put("Infinity Bridge", infinityBridge, 2053, -8650);
  for (const { name, at, build } of emiratesMall) put(name, build, ...at);
  list.push(...emiratesAround());
  put("JLT Park gym", jltPark, -12953.5, 13579.9);
  put("JLT Lake D building site", lakeSite, -12690, 13270);
  put("JLT padel courts on the lake", padelIslands, -13270, 14070);
  put("JLT Cluster H frames", bareFrames, -13100, 14112);
  put("JLT dog park of Cluster V", dogPark, -12300, 13232);
  put("JLT playground of Clusters D and E", sailGround, -13436, 13974);
  put("JLT Park round lawn", roundLawn, -12908.2, 13492);
  put("JLT Park ring square north", ringSquare, -12864.7, 13360.3);
  put("JLT Park ring square south", ringSquare, -13081.4, 13618.8);
  put("JLT Park running track", runningTrack, -12910, 13560);
  put("JLT Park painted court", paintedCourt, -13108.8, 13730.7);
  put("JLT Park gate 1", parkGate, -12757, 13372);
  put("JLT Park gate 2", parkGate, -12956, 13630);
  put("JLT Park sand playground", sandGround, -12861.5, 13406.5);
  add("Almas Tower", "c1421988", almasTower);
  put("McDonald's JLT", mcDonalds, -13602, 14723);
  for (const { name, at, build } of jltPlazaParts) put(name, build, ...at);
  // jlt-station begin
  for (const { name, at, build } of jltStationParts) put(name, build, ...at);
  // jlt-station end
  // jlt-all begin
  for (const { name, at, build } of jltGates) put(name, build, ...at);
  // jlt-all end
  add("Uptown Tower", "4509903c", uptownTower);
  add("HDS Business Centre", "2f39e2ce", hdsCentre);
  add("Icon Tower 1", "190e7566", (ring) => iconTower(ring, "ICON-1"));
  add("Icon Tower 2", "fca8ea71", (ring) => iconTower(ring, "ICON-2"));
  add("Dubai Gate 2", "46b8c21a", dubaiGate);
  add("Laguna Tower", "56ebe2f4", lagunaTower);
  add("Me Do Re 1", "13b66e3c", meDoRe);
  add("Lake Point Tower", "0643a32e", lakePoint);
  put("Diamondz by Danube", diamondz, ...DIAMONDZ);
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
  for (const { name, at, build } of jltTowers) put(name, build, ...at);
  add("National Bank of Dubai", "d0f42180", bankOnTheCreek);
  add("Creek Golf clubhouse", "0afe245c", creekClubhouse);
  add("Al Fahidi Fort", "4c21d0ec", fahidiFort);
  add("Hyatt Regency", "938ca467", hyattRegency);
  add("Alif", "789ea7f3", alifPavilion);
  put("Meydan grandstand", meydanGrandstand, 2840, 4310);
  put("Clocktower", clocktower, 4862, -6646);
  put("Tolerance Bridge", toleranceBridge, -3022, 872);
  put("Madinat Jumeirah", madinatTowers, -8940, 6980);
  for (const [name, build, at] of oldTown) put(name, build, ...at);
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
  put("Uptown building sites", uptownRaw, ...UPTOWN_RAW);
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
  for (const [name, build, at] of bayTowers) put(name, build, ...at);
  list.push(...bayCanal());
  const financial = (name: string, build: () => THREE.Group, [x, z]: Point) =>
    put(name, build, DIFC[0] + x, DIFC[1] + z);
  financial("Park Towers and Index Tower", difcSouth, SOUTH);
  financial("Central Park Towers", difcWest, PARK_TOWERS);
  financial("The Maze Tower and Al Attar Tower", difcRoadside, ROAD_SIDE);
  financial("ICD Brookfield Place", difcCentre, CENTRE);
  financial("Burj Daman", difcDaman, DAMAN);
  financial("The Gate", difcGateDistrict, DIFC_GATE);
  financial("Gate Village", difcGateVillage, VILLAGE_AT);
  financial("Gate Avenue", gateAvenueNorth, NORTH);
  financial("Gate Avenue South", gateAvenueSouth, AVENUE_SOUTH);
  put("Millennium Tower", millenniumTower, ...MILLENNIUM);
  put("Opalz", opalz, ...OPALZ);
  put("Oxford Gardens", oxfordGardens, ...OXFORD);
  put("Skyz", skyz, ...SKYZ);
  put("Siraj Tower", sirajTower, ...SIRAJ);
  put("Control Tower", controlTower, ...CONTROL);
  put("JAFZA View 18 and 19", jafzaViews, ...JAFZA);
  put("Ibn Battuta Gate", ibnBattutaGate, ...BATTUTA);
  put("Control tower of Dubai Airport", dxbTower, ...DXB_TOWER);
  put("Control tower of Al Maktoum Airport", dwcTower, ...DWC_TOWER);
  put("Dubai Airport Concourse D", concourseD, ...CONCOURSE_D);
  put("Noor Energy 1", noorEnergy, ...NOOR);
  for (const { at, build } of ittihadPark) put("Al Ittihad Park", build, ...at);
  for (const { at, build } of crescentWalk)
    put("Palm Jumeirah promenade", build, ...at);
  // palm-coast begin
  for (const at of TIARA)
    put("Tiara Residences", () => tiaraHouse(at), at[0], at[1]);
  for (const at of OCEANA) put("Oceana", () => oceanaHouse(at), at[0], at[1]);
  for (const { name, at, build } of [...palmCrescent, ...palmTrunk])
    put(name, build, ...at);
  // palm-coast end
  // palm-homes begin
  for (const { name, at, build } of palmHomes) put(name, build, ...at);
  // palm-homes end
  list.push(...marinaWalk());
  for (const [name, build, at] of downtown) put(name, build, ...at);
  for (const { name, at, build } of marinaRoads) put(name, build, ...at);
  for (const [name, build, at] of marinaWest) put(name, build, ...at);
  // marsa begin
  for (const { name, at, build } of marsa) put(name, build, ...at);
  // marsa end
  // kg begin
  for (const { group, at } of kgCorner) list.push([group, ...at]);
  // kg end
  // nasaq begin
  for (const { group, at } of nasaq) list.push([group, ...at]);
  // nasaq end
  // seba begin
  for (const { group, at } of seba) list.push([group, ...at]);
  // seba end
  for (const { name, at, build } of [
    ...battuta,
    ...hillsMall,
    ...fiveVillage,
    ...festival,
    ...exhibition,
  ])
    put(name, build, ...at);
  // khalifa-garden begin
  list.push(...khalifaGarden());
  // khalifa-garden end
  // khalifa-tower begin
  list.push(...khalifaModels());
  // khalifa-tower end
  // lake begin
  for (const [name, build, at] of lakeParts) put(name, build, ...at);
  // lake end
  // palm-pointe begin
  list.push(...palmCrown());
  // palm-pointe end
  // big-east begin
  for (const { name, at, build } of [
    ...mirdifParts,
    ...festivalParts,
    ...deiraParts,
  ])
    put(name, build, ...at);
  // big-east end
  put("Mosque of Jumeirah Lakes Towers", jltMosque, ...JLT_MOSQUE);
  // living begin
  for (const { name, at, build } of livingPlots) put(name, build, ...at);
  for (const { name, at, build } of roadWorks) put(name, build, ...at);
  for (const { name, at, build } of lightWalls) put(name, build, ...at);
  // living end
  return list;
}
