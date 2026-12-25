// Plan of the building site at the tip of the Palm's trunk. The Pointe stood here
// until spring 2025; since then Nakheel builds Palm Crown: 38 garden houses in six
// rows, 18 empty plots along the beach and a new ring road. Places come from the
// satellite passes of 13 and 23 December 2026, heights of the shells from the
// length of their shadows, the order of the rows from the published layout.
//
// Metres about the line of the monorail: b to the right of somebody who looks out
// to sea towards Atlantis, a ahead of them.
import type { Point } from "./kit";

export const POINTE_AT: Point = [-15402.5, 7769.1];
/** Turns the model so that a runs out to sea, 309 degrees on the compass. */
export const POINTE_TURN = 0.8856;
/** Height of the ground above the sea, the same all over the site. */
export const LEVEL = 1.6;

export type Spot = [b: number, a: number];
/** The same as x and z of the model. */
export const xz = ([b, a]: Spot): Point => [b, -a];

export interface Shell {
  at: Spot;
  /** Degrees from b towards a in which its street front looks. */
  front: number;
  /**
   * How far it has grown: 0 columns of the ground floor, 1 the first slab, 2 the
   * roof slab on its props, 3 upper walls and parapet, 4 the room on the roof.
   */
  stage: 0 | 1 | 2 | 3 | 4;
  /** One of three plans, mirrored if negative. */
  plan: 1 | 2 | 3 | -1 | -2 | -3;
}

const row = (
  front: number,
  list: [number, number, number, number, number?][],
) =>
  list.map(
    ([b, a, stage, plan, way]): Shell => ({
      at: [b, a],
      front: way ?? front,
      stage: stage as Shell["stage"],
      plan: plan as Shell["plan"],
    }),
  );

export const SHELLS: Shell[] = [
  // Seven on the left along the new road, looking at the beach plots.
  ...row(90, [
    [-183, -195.8, 4, 1, 88],
    [-162.2, -195.8, 4, 2, 90],
    [-140.2, -195, 3, -1, 93],
    [-120.2, -191.8, 4, 3, 102],
    [-95.4, -182.6, 2, 2, 109],
    [-75.4, -173, 1, -3, 121],
    [-56.2, -162.6, 2, 1, 129],
  ]),
  // Six beside the trunk road on the left.
  ...row(0, [
    [-57.1, -212.3, 3, 2],
    [-57.1, -232.3, 3, -2],
    [-57.1, -252.3, 3, 1],
    [-57.6, -271.1, 2, -1],
    [-57.6, -291.1, 2, 3],
    [-57.6, -309.9, 4, 2],
  ]),
  // Ten along the road of the frond on the left.
  ...row(211, [
    [-155.4, -240.7, 3, 1],
    [-143.8, -257.5, 4, -1],
    [-131.8, -275.5, 3, 2],
    [-121.8, -293.5, 2, 3],
    [-110.6, -309.5, 2, -3],
    [-100.6, -323.5, 2, 1],
    [-89.4, -346.7, 2, 2, 210],
    [-79.8, -365.5, 3, -2, 208],
    [-70.6, -383.5, 2, 3, 208],
    [-63.4, -399.5, 3, 1, 207],
  ]),
  // Seven on the right along the new road.
  ...row(90, [
    [56.4, -162.7, 4, -1, 54],
    [74.4, -174.7, 3, 3, 60],
    [93.6, -184.7, 3, -2, 68],
    [113.2, -192.7, 3, 1, 76],
    [138.4, -198.7, 2, 2, 87],
    [160.4, -199.9, 2, -3, 90],
    [179.2, -199.9, 2, -1, 92],
  ]),
  // Four beside the trunk road on the right.
  ...row(180, [
    [52.5, -218.7, 3, 1],
    [52.5, -239.1, 1, 2],
    [52.5, -261.1, 1, -1],
    [52.5, -278.7, 4, 3],
  ]),
  // Four along the road of the frond on the right.
  ...row(-35, [
    [150.2, -241.3, 2, -2],
    [139, -259.3, 0, 1],
    [127, -278.5, 0, -1],
    [115.2, -294.5, 2, 3],
  ]),
];

/** The new road from its bend at the tip along the left row to the frond. */
export const ROAD_LEFT: Spot[] = [
  [-1, -19.8],
  [-6.4, -20.9],
  [-11.3, -24.2],
  [-14.4, -30],
  [-15.3, -37],
  [-15.5, -49.2],
  [-16.6, -62.2],
  [-21.6, -76.2],
  [-29.8, -90.2],
  [-38, -102.2],
  [-48.3, -114.2],
  [-60.7, -125.2],
  [-74.1, -136.2],
  [-89.5, -145.2],
  [-107, -153.2],
  [-127.7, -160.2],
  [-148.3, -164.2],
  [-168.9, -166.4],
  [-189.5, -165.2],
  [-204.9, -162.4],
  [-217, -162],
  [-227, -166.5],
];
export const ROAD_RIGHT: Spot[] = [
  [-1, -19.8],
  [4.4, -20.9],
  [9.3, -24.2],
  [12.8, -30],
  [14.2, -37],
  [15, -49.2],
  [15.8, -62.2],
  [20.7, -76.2],
  [27.9, -90.2],
  [37.2, -104.2],
  [48.5, -118.2],
  [60.8, -130.2],
  [75.3, -143.2],
  [91.7, -154.2],
  [109.3, -162.2],
  [129.9, -168.7],
  [150.5, -173.2],
  [171, -174.2],
  [191.7, -171.2],
  [207, -169.4],
  [218, -172.6],
];
/** The street between the two halves of the ring. */
export const ROAD_CROSS: Spot[] = [
  [-17.6, -67.4],
  [-9, -65.2],
  [-0.5, -64.6],
  [8, -65.2],
  [17, -67.4],
];
/** From the ring down the old ramp beside the trunk road, half under sand. */
export const ROAD_RAMP: Spot[] = [
  [-46, -111.6],
  [-39.8, -118.6],
  [-35.6, -127],
  [-32.6, -137],
  [-30.2, -150],
  [-29.2, -164],
  [-28.9, -200],
  [-29.2, -300],
  [-29.4, -356],
  [-28.4, -380],
  [-26.8, -400],
];
/** What is still used of both ramps: the slip road and the way to the mosque. */
export const RAMP_ENDS: Spot[][] = [
  [
    [-26.8, -399.6],
    [-24.6, -412],
    [-21.2, -428],
    [-17.6, -442],
  ],
  [
    [8.6, -424],
    [11.6, -412],
    [14.6, -398],
    [16.6, -384],
    [18.2, -368],
    [18.8, -352],
    [19, -330.4],
  ],
];

/** Low wall between plots and beach, as far as it stands. */
export const BEACH_WALLS: Spot[][] = [
  [
    [-152, -116.5],
    [-138, -118.6],
    [-124, -118.8],
    [-109, -116.4],
    [-97, -111.4],
  ],
  [
    [-43, 6],
    [-39.5, 14],
    [-33, 22],
    [-23.5, 29.5],
    [-10, 34.6],
    [-3.4, 35.6],
  ],
  [
    [9, 36],
    [18, 34.6],
    [32, 29.4],
    [45, 21],
    [55, 9],
    [61, -5.6],
    [64, -25],
    [67.4, -48],
    [74.4, -70],
    [86, -88],
    [100, -102],
    [116, -112],
    [134, -118.6],
    [156, -121.6],
  ],
];

/**
 * Fences of white panels, the site on their left: along both fronds, beside the
 * ramp and the open cut of the trunk road, over the tunnel and at the mosque.
 */
export const HOARDINGS: Spot[][] = [
  [
    [-318, -52],
    [-300, -73.5],
    [-280, -97.6],
    [-262, -119.4],
    [-246, -138.6],
    [-233.4, -153.8],
  ],
  [
    [-221.6, -170],
    [-207, -188],
    [-192.4, -206.4],
    [-182, -221.4],
    [-160.6, -258],
    [-137.4, -298.6],
  ],
  [
    [-137.4, -298.6],
    [-114.2, -339.6],
    [-91.6, -380],
    [-77.6, -405.4],
    [-68, -416],
    [-56, -419.4],
    [-42, -416.6],
    [-39.6, -411],
  ],
  [
    [-39.6, -411],
    [-39.2, -380],
    [-39, -340],
    [-38.8, -290],
  ],
  [
    [-38.8, -290],
    [-38.6, -250],
    [-38.4, -212],
  ],
  [
    [-24.6, -179.4],
    [-22.6, -179.4],
    [-22.4, -149.6],
    [14.2, -149.6],
    [14, -200],
    [13.8, -245],
  ],
  [
    [13.8, -245],
    [13.4, -328.6],
    [33.4, -329.4],
    [34, -309.6],
    [70, -309.6],
    [103, -309.4],
  ],
  [
    [103, -309.4],
    [122, -308],
    [130, -303],
    [145, -278],
    [162, -250.6],
    [176, -228.4],
    [189, -209],
    [202, -191.6],
    [211, -180.8],
  ],
  [
    [225.4, -164.4],
    [246, -140],
    [270, -111.6],
    [294, -83],
    [318, -54.6],
  ],
];

/** The taller white wall beside the ramp, left of the gate. */
export const TALL_FENCE: Spot[] = [
  [-38.4, -212],
  [-38, -180],
  [-36, -179.8],
];

/** Closed gates between two ends of the fence. */
export const GATES: [Spot, Spot][] = [
  [
    [-233.4, -153.8],
    [-221.6, -170],
  ],
  [
    [-36, -179.8],
    [-24.6, -179.4],
  ],
  [
    [211, -180.8],
    [225.4, -164.4],
  ],
];

/** The jetty that is left of The Pointe: its walk, and the pier across its end. */
export const JETTY: [Spot, Spot][] = [
  [
    [27, 68],
    [57, 97],
  ],
  [
    [47.4, 110.4],
    [70.6, 86.6],
  ],
];
