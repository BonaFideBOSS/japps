// Dubai Marina between the water and Sheikh Zayed Road, from the southern tip
// to Marina Diamond 4. Buildings that stand together share one model.
import { dreams } from "./marina-east-dream";
import { gate } from "./marina-east-gate";
import { harbours } from "./marina-east-harbour";
import { bend, middle } from "./marina-east-mid";
import { round } from "./marina-east-round";
import { seba } from "./marina-east-seba";
import { tip } from "./marina-east-tip";
import { diamonds2, views2 } from "./marina-east-view";
import { yacht } from "./marina-east-yacht";
import { type Spot, spot } from "./marina-west-kit";

export const marinaEast: Spot[] = [
  spot("Towers by the southern bridge of the Marina", [-1160, 930], tip, 600),
  spot("Towers on Al Seba Street", [-900, 1040], seba, 600),
  spot("Towers by the ramps to Sheikh Zayed Road", [-660, 1050], gate, 600),
  spot("Towers at the roundabout of Al Seba Street", [-600, 890], round, 600),
  spot(
    "Dream Towers, The Waves and their neighbours",
    [-470, 770],
    dreams,
    600,
  ),
  spot("Yacht Club, Horizon Tower and Azure", [-270, 640], yacht, 600),
  spot("Al Majara, Marina Mansions and West Avenue", [-160, 450], middle, 600),
  spot("Silverene, Crowne Plaza and Marina Plaza", [-70, 295], bend, 700),
  spot("Orra Harbour, The Atlantic and Moon Tower", [150, -20], harbours, 700),
  spot("Marina View Towers and their neighbours", [320, -140], views2, 700),
  spot("Sukoon Tower and Marina Diamond", [490, -180], diamonds2, 700),
];
