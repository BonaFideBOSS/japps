// Houses round the junction of Al Marsa and Al Sayorah Street in Dubai Marina,
// their shops, kiosks and garden walls.
import type { Point } from "./kit";
import { bakery, bakerySide } from "./marsa-bakery";
import { byblosGlass, dreamsB, marinaSail } from "./marsa-behind";
import { blockA, blockB } from "./marsa-central";
import { centralShops } from "./marsa-central-shops";
import { diamond } from "./marsa-diamond";
import { diamondShops } from "./marsa-diamond-shops";
import { dreamGarden, dreamShops } from "./marsa-dream";
import { dreamTower } from "./marsa-dream-tower";
import { junctionGround } from "./marsa-ground";
import { horizonFoot } from "./marsa-horizon";
import { horizonDeck, horizonTower } from "./marsa-horizon-tower";
import { marsaPart } from "./marsa-kit";
import { millenniumTower } from "./marsa-millennium";
import { millenniumFoot } from "./marsa-millennium-foot";
import {
  betweenBlocks,
  louvreWall,
  oudKiosk,
  outlet,
  smokeShop,
  teaKiosk,
} from "./marsa-outlet";
import { carPark, trackSigns } from "./marsa-park";
import { alongTheTram, junctionThings, sideRoadSigns } from "./marsa-street";
import { walkGround, walkThings } from "./marsa-walk";
import { wavesTower } from "./marsa-waves";
import { yachtBay } from "./marsa-yacht";
import type { Street } from "./street-kit";

/** Things with a front of their own: place in the plan, and where they look. */
const facing = (
  name: string,
  at: Point,
  turn: number,
  build: (m: Street) => void,
) => marsaPart(name, at, (m) => m.at(0, 0, 0, turn, () => build(m)), [80, 160]);

/** Towards Al Marsa Street. */
const MARSA = 0.84;

/** Middle of the ground of the junction. */
const GROUND: Point = [-430, 915];
/** Middle of the pavement from Horizon Tower to the bakery. */
const WALK: Point = [-270, 756];

export const marsa = [
  marsaPart(
    "Paving at the junction of Al Marsa Street",
    GROUND,
    () => {},
    [90, 400],
    () => {
      const mesh = junctionGround();
      mesh.position.set(-GROUND[0], 0, -GROUND[1]);
      return [mesh];
    },
  ),
  marsaPart(
    "Fences and signals at the junction of Al Marsa Street",
    GROUND,
    junctionThings,
    [70, 240],
  ),
  marsaPart(
    "Guard rails of the tram at Al Sayorah Street",
    [-420, 885],
    alongTheTram,
    [170, 420],
  ),
  marsaPart(
    "Car park beside Marina Diamond 2",
    [-453, 962],
    carPark,
    [80, 260],
  ),
  marsaPart("Signs beside the tram", [-478, 892], trackSigns, [70, 220]),
  marsaPart("Dream Tower", [-381, 836], dreamTower, [140, 600]),
  marsaPart("Horizon Tower", [-250.6, 680], horizonTower, [150, 700]),
  marsaPart("Podium of Horizon Tower", [-285, 672], horizonDeck, [90, 420]),
  marsaPart("Entrance of Horizon Tower", [-238, 696], horizonFoot, [90, 320]),
  marsaPart("Yacht Bay Tower", [-280.5, 718.5], yachtBay, [140, 600]),
  marsaPart(
    "Pavement of Al Marsa Street at Horizon Tower",
    WALK,
    () => {},
    [90, 400],
    () => {
      const mesh = walkGround();
      mesh.position.set(-WALK[0], 0, -WALK[1]);
      return [mesh];
    },
  ),
  marsaPart(
    "Things on the pavement at Horizon Tower",
    WALK,
    walkThings,
    [70, 240],
  ),
  marsaPart("Marina Sail", [-435, 690], marinaSail, [150, 600]),
  marsaPart(
    "Blue glass of Marina Byblos",
    [-466, 762],
    byblosGlass,
    [150, 600],
  ),
  marsaPart("Southern end of Dreams Tower B", [-442, 822], dreamsB, [130, 420]),
  marsaPart("The Waves A", [-527, 791], wavesTower, [170, 700]),
  marsaPart(
    "Signs at Al Thamaneen Street",
    [-330, 831],
    sideRoadSigns,
    [70, 220],
  ),
  marsaPart("Millennium Place", [-329.6, 775.8], millenniumTower, [150, 700]),
  marsaPart("Foot of Millennium Place", [-300, 766], millenniumFoot, [90, 400]),
  marsaPart("Bakery at Millennium Place", [-316, 797], (m, near) => {
    bakery(m, near([-316.9, 799]), near([-304.8, 785.3]));
    bakerySide(m, near([-354.4, 766.4]), near([-316.9, 799]));
  }),
  marsaPart(
    "Central 1 Dubai, block A",
    [-424, 891],
    (m, near) => {
      blockA(m, near);
      centralShops(m, near);
      louvreWall(m, near);
    },
    [110, 600],
  ),
  marsaPart(
    "Central 1 Dubai, block B",
    [-474, 844],
    (m, near) => {
      blockB(m, near);
      outlet(m, near);
    },
    [100, 500],
  ),
  marsaPart(
    "Marina Diamond 2",
    [-476, 938.5],
    (m, near) => {
      diamond(m, near);
      diamondShops(m, near);
    },
    [110, 600],
  ),
  marsaPart(
    "Shops at the foot of Dream Tower",
    [-377, 830.6],
    (m, near) => {
      dreamShops(m, near);
      dreamGarden(m, near);
    },
    [110, 400],
  ),
  facing("Tea kiosk at Central 1 Dubai", [-459.75, 879.2], -0.775, teaKiosk),
  marsaPart(
    "Garden wall at Central 1 Dubai",
    [-455, 868],
    betweenBlocks,
    [90, 260],
  ),
  facing("Perfume kiosk at Central 1 Dubai", [-399, 901.3], MARSA, oudKiosk),
  facing("Smoke shop at Central 1 Dubai", [-401.9, 904.4], MARSA, smokeShop),
];
