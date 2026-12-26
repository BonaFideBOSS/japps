// The plan of Nasaq Street, the roundabout and Al Seba Street in Dubai Marina up to
// the fence of Al Rahim Mosque: kerbs, walls and edges in metres of the map, read
// off photographs from the street, December 2026. nasaq-ground.ts paves it.
import type { Point } from "./kit";
import { count, long, off } from "./nasaq-kit";
import { beside, smooth } from "./street-ground";

export const HUB: Point = [-605.1, 948.9];
/** Inner edge of the asphalt round the hub. */
export const CORE = 10.6;
export const ring = (r: number, from: number, to: number, n = 40): Point[] =>
  count(0, n).map((i): Point => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [HUB[0] + Math.cos(a) * r, HUB[1] + Math.sin(a) * r];
  });

/**
 * Front of Marina Pearl from end to end. The outline in the map lies 3.4 m too near
 * to the street: two photographs and a second outline from the air agree on that.
 */
export const PEARL_FRONT: [Point, Point] = [
  [-527.45, 886.05],
  [-573.25, 937.85],
];
/** A place before that front: x along it, z out to the street. */
export const pearl = (x: number, z: number): Point =>
  off(PEARL_FRONT[0], PEARL_FRONT[1], x + 34.57, z);
/** The same before Marina Park. */
export const park = (x: number, z: number): Point =>
  off([-603.9, 970.8], [-657.8, 1022.1], x + 37.2, z);

export const turned = (list: Point[], by: (x: number, z: number) => Point) =>
  list.map(([x, z]) => by(x, z));

/** Edges of the pavements: first the kerb, then where walls and houses stand. */
export const PEARL: [Point[], Point[]] = [
  [
    ...turned(
      [
        [-34.6, 10.2],
        [-20, 10.2],
        [-8, 10.2],
        [4, 10.2],
        [12.2, 10.2],
        [14.4, 13.4],
        [20, 13.3],
        [26, 12.9],
        [31, 11.4],
        [34.5, 9.7],
        [39, 7.5],
        [43.5, 5.2],
        [48, 2.6],
      ],
      pearl,
    ),
    [-585.3, 949],
    [-582, 956.5],
    [-578.8, 962.2],
    [-572.5, 969.9],
    [-564.9, 977.7],
  ],
  turned(
    [
      [-34.6, 0],
      [-20, 0],
      [-8, 0],
      [4, 0],
      [14, 0],
      [22, 0],
      [28, 0],
      [33, 0],
      [36.4, 0],
      [36.6, -8],
      [36.8, -16],
      [40, -26],
      [52, -34],
    ],
    pearl,
  ),
];
/**
 * Both kerbs of Nasaq Street, from its mouth round the bend, and the walls along
 * them. Read off photographs from both of its ends that agree within a metre.
 */
export const OUTER = smooth([
  [-577.9, 892.6],
  [-583, 888.9],
  [-588.5, 884],
  [-600, 873.4],
  [-610, 863.9],
  [-618.4, 855.8],
  [-623.1, 851.4],
  [-627.8, 847.2],
  [-630.2, 845.4],
  [-632.4, 844.3],
  [-634.5, 844],
  [-636.6, 844.3],
  [-638.6, 845],
  [-641.2, 846.7],
  [-643.2, 848.6],
  [-645.2, 850.9],
  [-647.2, 853.7],
  [-650, 857.5],
  [-652.2, 860.3],
  [-653.6, 861.3],
  [-655, 860.9],
  [-655.7, 859.8],
]);
export const INNER = smooth([
  [-583.2, 895.9],
  [-585.6, 893.9],
  [-591.8, 889.1],
  [-597.4, 884.9],
  [-603.2, 880.2],
  [-610.6, 873.2],
  [-617.6, 866],
  [-623.9, 860.2],
  [-627.4, 857.2],
  [-630.6, 855.2],
  [-633.3, 854.1],
  [-635.2, 853.8],
  [-636.8, 853.9],
  [-638.4, 854.4],
  [-640, 855.4],
  [-642.9, 858.6],
  [-645.4, 861.6],
  [-650, 867.2],
  [-654.5, 872.9],
  [-657.6, 877.6],
  [-659.1, 881],
  [-659, 884.4],
  [-657.4, 887.9],
  [-654.8, 891.2],
  [-652.3, 893.4],
  [-649.2, 895.9],
]);
/** Garden wall of Westside Marina, from the cut corner to the bend and past it. */
export const wallNorth: Point[] = smooth([
  [-586.7, 897.4],
  [-592.2, 893],
  [-599, 887.4],
  [-606.2, 882.4],
  [-614, 874],
  [-621.4, 866.2],
  [-626.5, 861.5],
  [-631.4, 857.4],
]);
export const wallWest: Point[] = smooth([
  [-631.4, 857.4],
  [-634.4, 856.3],
  [-637.2, 856.2],
  [-639.2, 857.1],
  [-641, 859.4],
  [-645, 864.2],
  [-650, 870.2],
  [-653.4, 874.6],
  [-656, 878.6],
  [-657, 881.9],
  [-656.6, 884.9],
  [-654.6, 888],
  [-650.7, 891.7],
]);
/** The side of the gates, from the corner of the yard towards the roundabout. */
export const wallSouth: Point[] = [
  [-650.7, 891.7],
  [-617.1, 924.4],
];
/** A place there: metres from the middle of Westside Marina, metres to the street. */
export const entry = (x: number, out = 0): Point =>
  off(wallSouth[0], wallSouth[1], x + 21.9, out);
/** The kerb before it; the pavement gets a little narrower to the roundabout. */
export const edge = (x: number): Point => entry(x, 2.1 - 0.014 * (x + 21.9));
/** Both drives through that pavement, metres from the same middle. */
export const DRIVES: Point[] = [
  [-9.5, -5.3],
  [6, 10.6],
];
/**
 * Plain wall of the raised beds: from the drive of Zumurud Tower round the corner
 * at the mouth of the street to the place where the motorbikes stand.
 */
export const bedLine: Point[] = [
  [-570.2, 885],
  [-572.4, 886.8],
  [-575.8, 887],
  [-579.9, 887.5],
  [-588.4, 879.4],
  [-600.4, 868.4],
  [-612.3, 857.2],
  [-620.9, 848.8],
  [-626.6, 843.4],
  [-630.8, 838.9],
  [-634.2, 834.9],
];
/** Foot of the balustrade before Orra Marina, from its stone wall to the gate house. */
export const glassLine: Point[] = [
  [-635.9, 836.7],
  [-637.4, 838.7],
  [-638.8, 840.5],
  [-640.2, 842.3],
  [-641.8, 844.3],
  [-644, 846.7],
  [-646.8, 850],
];
export const BED: [Point[], Point[]] = [
  [
    ...smooth([
      pearl(-34.6, 23.6),
      pearl(-20, 23.6),
      pearl(-7.2, 23.5),
      pearl(-2.4, 24.7),
      pearl(-0.4, 26),
      [-574.4, 894.8],
    ]),
    ...OUTER,
  ],
  [
    // Paved up to the shop in Zumurud Tower and the drive beside it.
    pearl(-34.6, 42.75),
    pearl(-24, 42.75),
    pearl(-14.2, 42.75),
    [-571.8, 879],
    ...bedLine,
    ...glassLine,
    [-647.8, 851.6],
    [-651.3, 855.7],
    [-654.7, 859.7],
  ],
];
/** Before the court of Jannah Place, from its western corner to the roundabout. */
export const FAR: [Point[], Point[]] = [
  smooth([
    [-660.0, 896.1],
    [-659.2, 896.0],
    [-658.3, 896.6],
    [-656.1, 898.7],
    [-648.6, 905.3],
    [-638.1, 914.6],
    [-630.6, 921.2],
    [-626.5, 924.8],
    [-624, 927.6],
    [-622.4, 931],
    [-621.7, 935],
    [-622, 938.4],
    [-622.6, 941],
  ]),
  [
    [-660.8, 896.9],
    [-651.4, 905.3],
    [-639.8, 916.3],
    [-631.1, 924.6],
    [-626.9, 928.9],
    [-626.2, 931.9],
    [-627.7, 937.9],
    [-626.4, 941],
  ],
];
/** Round that corner, along the lane behind the house. */
export const CORNER: [Point[], Point[]] = [
  smooth([
    [-689.3, 905.1],
    [-683.1, 898.6],
    [-677.8, 893.9],
    [-673.6, 891.9],
    [-669.5, 891.7],
    [-665.7, 892.8],
    [-662.9, 894.5],
    [-661.2, 895.6],
    [-660.0, 896.1],
  ]),
  [
    [-685.0, 909.1],
    [-678.9, 902.6],
    [-674.6, 898.1],
    [-671.6, 900.4],
    [-668.8, 902.5],
    [-665.2, 899.0],
    [-662.5, 896.4],
    [-660.8, 896.9],
  ],
];
/** Between the drive through the gate house and the court of Stella Maris. */
export const SIDE: [Point[], Point[]] = [
  smooth([
    [-659, 864.4],
    [-658.2, 865.6],
    [-658.3, 867.4],
    [-659.6, 869.9],
    [-661.6, 872.8],
    [-664.2, 876],
    [-666.2, 877.9],
    [-668.3, 878.6],
    [-669.9, 877.7],
  ]),
  [
    [-659.4, 865],
    [-663.4, 869.9],
    [-664.2, 870.6],
    [-668.5, 876.4],
    [-669.4, 876.9],
  ],
];
/** The drive through the gate house of Orra Marina to the harbour side. */
export const DRIVE: Point[] = [
  [-653.6, 861.4],
  [-655.6, 859.9],
  [-654.7, 859.7],
  [-671.2, 845.1],
  [-675.9, 850.4],
  [-659.4, 865],
  [-658.3, 866.2],
];
/** Court of Stella Maris: grey blocks from the line where its lanes give way. */
export const COURT: Point[] = [
  [-665.6, 877.4],
  [-668.3, 878.6],
  [-669.9, 877.7],
  [-672.6, 876.4],
  [-679, 875],
  [-690, 872],
  [-697, 874],
  [-695, 882],
  [-694.6, 896],
  [-697.6, 905],
  [-689.3, 905.1],
  [-683.1, 898.6],
  [-677.8, 893.9],
  [-673.6, 891.9],
  [-669.5, 891.7],
  [-665.7, 892.8],
  [-662.9, 894.5],
  [-665.4, 891.6],
];
/** Middle of Al Seba Street from the roundabout to the west. */
export const SEBA = smooth([
  [-633.1, 975.3],
  [-640.1, 981.6],
  [-651.8, 992.3],
  [-663.6, 1002.7],
  [-680.5, 1015.8],
  [-692.4, 1024.2],
  [-709.3, 1033.3],
  [-729, 1042.2],
  [-748, 1050],
  [-768, 1057.6],
  [-790, 1065.3],
]);
/** West of the crossing its lanes part round an island: the northern one ... */
export const NORTH = smooth([
  [-729, 1042.5],
  [-745, 1047.2],
  [-763.7, 1052.8],
  [-776.6, 1056.9],
  [-789.7, 1060.6],
  [-794.4, 1061.8],
]);
/** ... and the southern one. */
export const SOUTH = smooth([
  [-730.4, 1043.2],
  [-741, 1049],
  [-753.9, 1055.6],
  [-774, 1064.5],
  [-794.4, 1073.4],
]);
export const west = (list: Point[], from: number, end = -790.4) =>
  list.filter(([x]) => x <= from && x >= end);
/** Place before the hoarding and the fence of the mosque: `s` metres along the line
 * of the front of Jannah Place to the south-west, `o` out from it. */
export const mosque = (s: number, o: number): Point => [
  -629.2 - 0.676 * s + 0.737 * o,
  938.3 + 0.737 * s + 0.675 * o,
];
/** Beside a line, at a distance that goes over from one value to another. */
const drawn = (list: Point[], d0: number, d1: number): Point[] => {
  const [a, b] = [beside(list, d0), beside(list, d1)];
  return a.map((p, i): Point => {
    const t = Math.min((i / (a.length - 1)) * 2, 1);
    return [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t];
  });
};
/** Hoarding and fence, and the kerb before them. */
export const MOSQUE: [Point[], Point[]] = [
  [
    ...smooth([
      [-622.6, 941],
      [-622.4, 947],
      [-622.4, 952.5],
      [-624.5, 956.4],
      [-626.6, 957.8],
      [-628.8, 958.6],
      [-630.7, 960],
      [-633, 962.8],
      [-636.6, 967.2],
      [-641.3, 973.2],
    ]),
    ...drawn(west(SEBA, -645, -722), 6.3, 5),
    ...beside(west(NORTH, -738), 4.9),
  ],
  [
    ...smooth([
      [-626.4, 941],
      [-630, 946],
      [-636, 951.6],
      [-642, 959],
      [-646, 965.4],
    ]),
    ...beside(west(SEBA, -648, -722), 12.3),
    ...beside(west(NORTH, -740), 9.4),
  ],
];
export const PARK: [Point[], Point[]] = [
  smooth([
    [-569.9, 982.5],
    [-577.5, 974.7],
    [-584, 971.2],
    [-592, 968.6],
    [-601, 966.4],
    [-609, 967.6],
    ...turned(
      [
        [-26, 11.8],
        [-14, 10.4],
        [0, 10],
        [14, 9.8],
        [28, 9.6],
        [37, 9.9],
      ],
      park,
    ),
    [-680.6, 1027],
    [-692, 1034.2],
    [-709, 1042.4],
    [-728, 1050.4],
    [-752, 1060.4],
    [-772, 1069.2],
    [-790.4, 1077.2],
  ]),
  smooth([
    [-563, 990],
    [-572, 982],
    [-582, 977.4],
    [-593, 974.4],
    [-603, 972],
    [-611, 974],
    ...turned(
      [
        [-28, 4.2],
        [-14, 4],
        [0, 4],
        [14, 4],
        [28, 4],
        [37, 1],
      ],
      park,
    ),
    [-672, 1036],
    [-686, 1046],
    [-704, 1054],
    [-726, 1061],
    [-749, 1069.6],
    [-769, 1078.2],
    [-790.4, 1086.6],
  ]),
];
/** The pavement round Westside Marina: the kerb, and the walls of its yard. */
export const BLOCK: Point[] = [
  ...INNER,
  edge(-9.5),
  edge(-5.3),
  edge(6),
  edge(10.6),
  ...smooth([
    edge(21),
    edge(23.4),
    [-616.6, 927.2],
    [-613, 929.6],
    [-608, 930.4],
    [-602, 929.3],
    [-596, 926.4],
    [-589.9, 921.4],
    [-584.3, 914.4],
    [-581, 909.5],
    [-579.4, 906],
    [-578.8, 903],
    [-579.5, 900.3],
    [-581.2, 897.6],
  ]),
];
/** From the side of the gates back to the mouth of the street. */
export const wallEast: Point[] = [
  [-617.1, 924.4],
  [-613.5, 926.2],
  [-608.8, 926],
  [-604.8, 924.2],
  [-599.6, 918.9],
  [-593, 911.4],
  [-586.4, 903.9],
  [-586.7, 897.4],
];
/** The line of the fence of the mosque. */
export const fenceLine = MOSQUE[1].slice(12);
export const YARD: Point[] = [
  ...wallNorth,
  ...wallWest,
  ...wallSouth,
  ...wallEast.slice(1, -1),
];

/** Points spaced evenly along a line, `n` steps in all. */
export function even(list: Point[], n: number): Point[] {
  const far = [0];
  for (let i = 1; i < list.length; i++)
    far.push(far[i - 1] + long(list[i - 1], list[i]));
  return count(0, n).map((k): Point => {
    const s = (far[far.length - 1] * k) / n;
    let i = 1;
    while (i < list.length - 1 && far[i] < s) i++;
    return off(list[i - 1], list[i], s - far[i - 1]);
  });
}
/** Whether b lies to the right of somebody who walks along a. */
export const rightward = (a: Point[], b: Point[]) => {
  const k = a.length >> 1;
  const [p, q, r] = [a[k - 1], a[k + 1], b[k]];
  return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0;
};

/** All of this ground, for what the map has to leave free. */
export const OUTLINE: Point[] = [
  ...PEARL[1],
  ...PARK[1],
  ...[...MOSQUE[1]].reverse(),
  ...[...FAR[1]].reverse(),
  ...[...CORNER[1]].reverse(),
  [-697.6, 905],
  [-694.6, 896],
  [-695, 882],
  [-697, 872],
  [-690, 866.4],
  [-680, 868.6],
  [-677.3, 854.5],
  [-675.9, 850.4],
  [-671.2, 845.1],
  ...[...BED[1]].reverse(),
];
