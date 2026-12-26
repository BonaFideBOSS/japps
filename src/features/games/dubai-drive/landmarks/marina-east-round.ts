// Around the roundabout of Al Seba Street: Stella Maris, Orra Marina, Zumurud,
// Westside Marina, Jannah Place, Marina Pearl.
import { paint } from "./coat";
import type { Point } from "./kit";
import {
  curtain,
  House,
  loggia,
  shops,
  TEAL,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place } from "./marina-west-kit";

/** Row of low houses behind Orra Marina, rounded ribs between them. */
function orraRow(p: Place) {
  const skin = paint("#dcdddb", 0.14);
  const row: Point[] = [
    [-662.1, 769.5],
    [-698.3, 812.2],
    [-689.9, 819.3],
    [-653.7, 776.6],
  ];
  const grey = "#b4b6b8";
  const low = new House(p, row, 3.5, paint(grey, 0.14), {
    l: {
      look: loggia(grey, { band: 0.12, inside: "#33424a", depth: 1.4 }),
      rail: TEAL,
    },
    d: { look: curtain("#5a5f63", "#2f4650", { pane: 1.6 }) },
  });
  low.body(-2, 4.6, shops("#c8c9c8", 4.6), skin);
  low.walls(["l5 l5 l5 d4 l5 l5 l5 l5", "l1", "l1", "l1"], 4.6, 11.6);
  low.on(0, (g2, l) => {
    // Rounded ribs between the houses.
    const step = (l - 1) / 8;
    for (let i = 0; i <= 8; i++) {
      const x = -l / 2 + 0.5 + i * step;
      g2.box([x, 4.6, 0.7], [0.8, 7.4, 2], paint(grey, 0.14));
      g2.bar(
        [
          [x, 12, 1.6],
          [x, 12.8, 0.6],
          [x, 13, -1.2],
        ],
        0.5,
        paint(grey, 0.14),
        5,
      );
    }
    g2.box([0, 4.4, 1.6], [l + 1, 0.8, 3.4], skin);
  });
}

/** Service block at the foot of the bridge beside Orra Marina. */
function hut(p: Place) {
  const grey = paint("#c4c5c4", 0.14);
  new House(p, PLANS.orraHut, 4, grey)
    .body(-2, 5, windows("#c4c5c4", "#4a5054", 4, 0.5, 0.5)(20, 5), grey)
    .belt(4.7, 5.8, 0.15);
}

export function round(p: Place) {
  hut(p);
  orraRow(p);
}
