// All towers of jlt-towers-*.ts with their places, for coast.ts.
import type * as THREE from "three";
import { bonningtonTower } from "./jlt-almas-bonnington";
import { indigoTower } from "./jlt-cde-indigo";
import { lakeCityTower } from "./jlt-cde-lake-city";
import { palladiumTower } from "./jlt-cde-palladium";
import { lakesideResidence } from "./jlt-lakeside";
import { orraEmbankment } from "./jlt-orra";
import {
  goldcrestViews1,
  goldcrestViews2,
  swissTower,
  tiffanyTower,
} from "./jlt-towers-2";
import {
  hiltonResidences,
  mblSignature,
  meDoRe2,
  o2Residence,
} from "./jlt-towers-3";
import {
  amescoTower,
  marriottResidences,
  upperHouse,
} from "./jlt-towers-canal";
import { PLOTS, type Plot } from "./jlt-towers-data";
import { mblResidence, mblRoyal, platinumTower } from "./jlt-towers-lake";
import {
  alSeefTowers,
  businessCentre,
  fortuneExecutive,
  greenLakes,
  jumeirahBay1,
  jumeirahBay3,
  lakeshoreTower,
  liwaHeights,
  mag214,
} from "./jlt-towers-north";
import { armadaTowers, sabaTower1, sabaTowers } from "./jlt-towers-park";
import { sevenCity, tajTower } from "./jlt-towers-taj";
import {
  dubaiGateOne,
  goldcrestExecutive,
  lakeTerrace,
  lakeViewTower,
  madinaTower,
  reefTower,
  verdeTower,
  windTowerOne,
  windTowerTwo,
} from "./jlt-towers-west";
import { viewzTowers } from "./jlt-viewz";
import type { Point } from "./kit";

const stand = (
  { name, at, rings }: Plot,
  build: (...rings: Point[][]) => THREE.Group,
) => ({ name, at, build: () => build(...rings) });

export const jltTowers = [
  stand(PLOTS.tiffany, tiffanyTower),
  stand(PLOTS.swiss, swissTower),
  stand(PLOTS.goldcrest1, goldcrestViews1),
  stand(PLOTS.goldcrest2, goldcrestViews2),
  stand(PLOTS.armada, armadaTowers),
  stand(PLOTS.saba1, sabaTower1),
  stand(PLOTS.saba23, sabaTowers),
  stand(PLOTS.mblResidence, mblResidence),
  stand(PLOTS.mblRoyal, mblRoyal),
  stand(PLOTS.platinum, platinumTower),
  stand(PLOTS.indigo, indigoTower),
  stand(PLOTS.taj, tajTower),
  stand(PLOTS.seven, sevenCity),
  stand(PLOTS.amesco, amescoTower),
  stand(PLOTS.orra, orraEmbankment),
  stand(PLOTS.lakeside, lakesideResidence),
  stand(PLOTS.viewz, viewzTowers),
  stand(PLOTS.marriott, marriottResidences),
  stand(PLOTS.upperWest, upperHouse),
  stand(PLOTS.upperEast, upperHouse),
  stand(PLOTS.o2, o2Residence),
  stand(PLOTS.meDoRe2, meDoRe2),
  stand(PLOTS.hilton, hiltonResidences),
  stand(PLOTS.mblSignature, mblSignature),
  stand(PLOTS.alSeef, alSeefTowers),
  stand(PLOTS.fortuneExecutive, fortuneExecutive),
  stand(PLOTS.lakeshore, lakeshoreTower),
  stand(PLOTS.liwa, liwaHeights),
  stand(PLOTS.jbc2, (ring) => businessCentre(ring, 221, "#3f5a78", "#2a5284")),
  stand(PLOTS.jbc3, (ring) => businessCentre(ring, 71, "#28303f", "#1c2a48")),
  stand(PLOTS.jbc5, (ring) => businessCentre(ring, 220, "#5d6972", "#56707f")),
  stand(PLOTS.mag214, mag214),
  stand(PLOTS.bay1, jumeirahBay1),
  stand(PLOTS.bay3, jumeirahBay3),
  stand(PLOTS.greenLakes, greenLakes),
  stand(PLOTS.goldcrestExecutive, goldcrestExecutive),
  stand(PLOTS.lakeTerrace, lakeTerrace),
  stand(PLOTS.palladium, palladiumTower),
  stand(PLOTS.reef, reefTower),
  stand(PLOTS.madina, madinaTower),
  stand(PLOTS.bonnington, bonningtonTower),
  stand(PLOTS.lakeCity, lakeCityTower),
  stand(PLOTS.lakeView, lakeViewTower),
  stand(PLOTS.dubaiGate1, dubaiGateOne),
  stand(PLOTS.wind1, windTowerOne),
  stand(PLOTS.wind2, windTowerTwo),
  stand(PLOTS.verde, verdeTower),
];
