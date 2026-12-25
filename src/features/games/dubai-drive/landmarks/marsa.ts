// Houses round the junction of Al Marsa and Al Sayorah Street in Dubai Marina,
// their shops, kiosks and garden walls.
import type { Point } from "./kit";
import { blockA, blockB } from "./marsa-central";
import { centralShops } from "./marsa-central-shops";
import { diamond } from "./marsa-diamond";
import { diamondShops } from "./marsa-diamond-shops";
import { dreamGarden, dreamShops } from "./marsa-dream";
import { marsaPart } from "./marsa-kit";
import {
  betweenBlocks,
  louvreWall,
  oudKiosk,
  outlet,
  smokeShop,
  teaKiosk,
} from "./marsa-outlet";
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

export const marsa = [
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
