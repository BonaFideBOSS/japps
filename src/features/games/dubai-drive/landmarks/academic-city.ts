// What surrounds the park in Dubai International Academic City.
import * as THREE from "three";
import { DARK, HEDGE, PALE, PAVER } from "./academic-kit";
import {
  collegeGate,
  collegeRoofs,
  hardCourts,
  shadedParking,
  sportsGround,
  studentHomes,
} from "./academic-sites";
import {
  avenue,
  frontage,
  innerVerge,
  outerVerge,
  roundabout,
} from "./academic-streets";
import { paved } from "./coat";
import type { Point } from "./kit";

/** Middle of the street from the ring road to the roundabout. */
const EAST_LINK: Point[] = [
  [228, -74.5],
  [255.9, -82],
  [283.5, -89],
  [311.2, -93.9],
  [337, -95.3],
];
/** The asphalt of these streets as it lies in the map: its middle line. */
const EAST_ROAD: Point[] = [
  [205.2, -69],
  [325.6, -92.4],
  [335.7, -94.7],
  [340.8, -95.3],
];
const SOUTH_ROAD: Point[] = [
  [-125, 188.4],
  [-131.6, 202.1],
  [-172.6, 292.4],
];
/** Middle of the street from the ring road to the south-west. */
const SOUTH_LINK: Point[] = [
  [-134.3, 208.5],
  [-146.6, 237.3],
  [-160.9, 272.9],
  [-171.2, 292.3],
];
/** The street past BITS Pilani, from the south-west to the ring road. */
const WEST_STREET: Point[] = [
  [-505, 184.5],
  [-437.5, 128.5],
  [-400.4, 97.3],
  [-389.3, 88.5],
  [-377.1, 81],
  [-364.2, 75.1],
  [-350.6, 70.8],
  [-311.4, 62.6],
  [-247, 51.4],
];
const WEST_STREET_INSIDE: Point[] = [
  [-430, 122.2],
  [-400.4, 97.3],
  [-377.1, 81],
  [-364.2, 75.1],
  [-331, 66.8],
];
const COLLEGE_LANE: Point[] = [
  [-261.3, 14.7],
  [-261.5, -0.8],
  [-260.7, -16.3],
  [-258.9, -31.7],
  [-256.2, -47],
];
const BAYS = paved("#b39f84", 0.4, 0.2);
const DESERT_PATH: Point[] = [
  [137, 184.5],
  [180, 238.9],
  [225, 295.9],
];
/** West and east carriageway of the street south of the roundabout. */
const SOUTH_STREET_WEST: Point[] = [
  [385.9, -54.7],
  [389.3, -26],
  [390.3, 5.2],
  [388.9, 36.5],
  [384.9, 67.5],
  [378.6, 98.2],
  [366.9, 136.1],
  [348.1, 180.2],
  [324, 221.7],
  [295.1, 260.1],
  [252, 302.6],
];
const SOUTH_STREET_EAST: Point[] = [
  [399.4, -56.1],
  [402.2, -24.7],
  [403.8, -2.5],
  [402.5, 37.1],
  [397.2, 76.3],
  [387.8, 114.8],
  [373.9, 154.6],
  [357, 191],
];
const SOUTH_STREET_LAST: Point[] = [
  [326, 241.5],
  [303.8, 269.5],
  [270.1, 303.8],
  [240, 328.2],
];
// biome-ignore format: two tables of places
/** The same carriageways in full, whose bends the lines above cut short. */
const WEST_ROAD: Point[] = [[384.5, -63.6], [387.9, -41.6], [389.3, -26.1], [390.1, -10.4], [390.3, 5.2], [389.9, 20.9], [388.9, 36.5], [387.2, 52.1], [384.9, 67.5], [382, 82.9], [378.5, 98.2], [374.3, 113.2], [366.9, 136.1], [358.2, 158.4], [348.1, 180.2], [336.7, 201.3], [324, 221.7], [310.2, 241.4], [295.1, 260.1], [277.8, 278.1], [264.5, 291.3], [250.6, 303.8], [237.6, 314.4]];
// biome-ignore format: a table of places
const EASTERN_ROAD: Point[] = [[398.5, -65.2], [399.4, -56.6], [402.2, -24.7], [403.8, -2.5], [403.7, 17.3], [402.5, 37.1], [400.4, 56.8], [397.2, 76.3], [393, 95.7], [387.9, 114.8], [381.2, 134.9], [374, 154.6], [365.6, 174], [356.1, 192.8], [345, 212.7], [332.9, 231.4], [318.9, 250.9], [303.8, 269.5], [287.5, 287.2], [270.1, 303.8], [254.4, 317.2], [239.5, 328.7]];
// biome-ignore format: a table of places
/** Medians south and east of the roundabout, and the streets beside them. */
const SOUTH_MEDIAN: Point[] = [[391.5, -64.5], [394.3, -41.3], [395.7, -26.7], [396.6, -12], [396.9, 2.8], [396.8, 18.3], [395.3, 40.4], [393.7, 54.9], [391.4, 69.7], [388.6, 84.5], [385.1, 99.3], [381.1, 113.8], [374.2, 134.9], [366.3, 155.7], [360.5, 169], [354, 182.7], [347, 195.8], [339.9, 208.4], [331.8, 221.4], [315, 245.5], [300.9, 263.1], [280.2, 285], [264.1, 300.5], [241.4, 319.4]];
const EAST_MEDIAN: Point[] = [
  [420, -110.8],
  [430, -112],
  [480, -121.2],
  [524, -129.2],
];
const EAST_STREET_NORTH: Point[] = [
  [432, -120],
  [480, -128.8],
  [508, -133.9],
];
const EAST_STREET_SOUTH: Point[] = [
  [432, -105],
  [480, -113.4],
  [560, -127.4],
];
const BED: Point = [13.4, 2.4];

export function academicCity() {
  const group = new THREE.Group();
  for (const span of [
    [-21, -2.4],
    [0.8, 25],
    [25, 50.2],
    [54.3, 78],
    [78, 102],
    [104.8, 124.5],
  ] as Point[])
    group.add(frontage(span));
  for (const span of [
    [-9, 20],
    [20, 50.5],
    [55.5, 85, 0.3],
    [85, 114],
    [129, 159, 0.35],
    [175, 191.6],
    [194.4, 205],
    [208, 242, 0.95],
    [246, 284, 0.5],
    [305, 327],
  ])
    group.add(outerVerge([span[0], span[1]], span[2]));
  for (const span of [
    [131, 154],
    [154, 177.5],
  ] as Point[])
    group.add(innerVerge(span, 0.6));
  group.add(
    roundabout(),
    avenue(WEST_STREET, [
      [5.9, 7.2, PAVER],
      [7.2, 8.4, HEDGE, 0.5, [9, 3]],
      [8.4, 10.6, PAVER],
      [14.6, 16.8, DARK, 1.4, [7.9, 0]],
    ]),
    avenue(WEST_STREET_INSIDE, [[-10.4, -8.8, DARK, 1.1, [7.9, 0]]]),
    // Pale parking bays beside the two lanes east of BITS Pilani.
    avenue(COLLEGE_LANE, [
      [3.2, 8, BAYS],
      [-8, -3.2, BAYS],
      [9.6, 14.4, BAYS],
    ]),
    // Footpath to the south-east between two hedges.
    avenue(DESERT_PATH, [
      [1.8, 4.4, DARK, 1.2, [7.9, 0]],
      [-4.4, -1.8, DARK, 1.2, [7.9, 0]],
    ]),
    avenue(EAST_LINK, [
      // North of the street: hedges between bands of pale blocks. The beds bend, the
      // asphalt runs straight.
      [-8.3, [EAST_ROAD, -5.6], PAVER],
      [-9.3, -8.3, HEDGE, 0.5, BED],
      [-12.1, -9.3, PAVER],
      [-13.5, -12.1, DARK, 0.6, BED],
      [-14.9, -13.5, PAVER],
      [-16.1, -14.9, HEDGE, 0.6, BED],
      [-18.1, -16.1, PAVER],
      [-19.3, -18.1, DARK, 0.6, [10, 1.6]],
      [-21.3, -19.3, PALE],
      [-25.4, -22.9, DARK, 1.7, [7.9, 0]],
      [[EAST_ROAD, 5.6], 12, PAVER],
      [12, 13.1, HEDGE, 0.5, [22, 2.4]],
      [13.1, 15.6, PAVER],
      [15.6, 17.4, PALE],
      [18.2, 20.6, DARK, 1.5, [7.9, 0]],
    ]),
    avenue(
      SOUTH_LINK,
      [
        [[SOUTH_ROAD, 5.6], 9, PAVER],
        [9, 9.9, HEDGE, 0.5, [4.6, 0]],
        [9.9, 11.8, PAVER],
        [14.4, 16, PAVER],
        [18.6, 19.5, HEDGE, 0.5, [4.6, 0]],
        [19.5, 21.2, PALE],
        [22.6, 24.8, DARK, 1.4, [7.9, 0]],
        [-9, [SOUTH_ROAD, -5.6], PAVER],
        [-9.9, -9, HEDGE, 0.5, [4.6, 0]],
        [-11.8, -9.9, PAVER],
        [-19.6, -17.4, DARK, 1.5, [7.9, 0]],
      ],
      [21.6, 47.7, 73.7],
    ),
    avenue(SOUTH_STREET_WEST, [
      [[WEST_ROAD, 4.4], 11.4, PALE],
      [12, 14.4, DARK, 1.6, [7.9, 0]],
      [15, 17, DARK, 1.2, [7.4, 0.5]],
    ]),
    avenue(SOUTH_STREET_EAST, [
      [-8, [EASTERN_ROAD, -4.4], PALE],
      [-9.2, -8, HEDGE, 0.5, [7, 1.8]],
      [-12.6, -10.4, DARK, 1.6, [7.9, 0]],
    ]),
    avenue(SOUTH_MEDIAN, [
      [[EASTERN_ROAD, 4.35, -2.3], [WEST_ROAD, -4.35, 2.3], PAVER],
      [-0.5, 0.5, HEDGE, 0.5, [6, 3]],
    ]),
    avenue(SOUTH_STREET_LAST, [
      [-8, [EASTERN_ROAD, -4.4], PALE],
      [-9.2, -8, HEDGE, 0.5, [7, 1.8]],
      [-12.6, -10.4, DARK, 1.6, [7.9, 0]],
    ]),
    avenue(EAST_MEDIAN, [
      [-3, 3, PAVER],
      [-0.6, 0.6, HEDGE, 0.5, [6, 3]],
    ]),
    avenue(EAST_STREET_NORTH, [
      [-7.2, -4.4, PALE],
      [-8.4, -7.2, HEDGE, 0.5, [7, 2]],
      [-10.4, -8.4, PAVER],
      [-13.4, -11.2, DARK, 1.5, [7.9, 0]],
    ]),
    avenue(EAST_STREET_SOUTH, [
      [4.4, 7.4, PALE],
      [8.2, 10.4, DARK, 1.5, [7.9, 0]],
    ]),
    sportsGround(),
    hardCourts(),
    collegeRoofs(),
    collegeGate(),
    studentHomes(),
    shadedParking(),
  );
  return group;
}
