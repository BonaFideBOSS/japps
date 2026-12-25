// Lines of the ground of Al Seba Street, told along its middle: `s` metres from the
// mosque to the west, `n` metres to the north of it. Measured on photographs from the
// street, December 2026.
import type { Point } from "./kit";

/** The middle of the street every 8 m, in the plan of the marina. */
const STEP = 8;
// biome-ignore format: a table
const MIDDLE: Point[] = [
  [-789.7, 1060.6],
  [-797.6, 1062.0],
  [-805.5, 1063.4],
  [-813.4, 1063.5],
  [-821.4, 1063.1],
  [-829.4, 1062.4],
  [-837.3, 1061.6],
  [-845.3, 1060.6],
  [-853.2, 1059.5],
  [-861.0, 1057.9],
  [-868.8, 1056.0],
  [-876.5, 1053.9],
  [-884.1, 1051.3],
  [-891.6, 1048.6],
  [-899.0, 1045.5],
  [-906.2, 1042.2],
  [-913.4, 1038.5],
  [-920.3, 1034.7],
  [-927.1, 1030.4],
  [-933.9, 1026.2],
  [-940.6, 1021.8],
  [-946.9, 1016.9],
  [-953.1, 1011.8],
  [-958.9, 1006.3],
  [-964.5, 1000.6],
  [-970.0, 994.8],
  [-975.3, 988.8],
  [-980.6, 982.8],
  [-986.0, 976.9],
  [-991.9, 971.5],
  [-997.9, 966.2],
  [-1004.3, 961.5],
  [-1010.9, 957.0],
  [-1017.8, 952.9],
  [-1025.0, 949.5],
  [-1032.6, 946.9],
  [-1040.2, 944.5],
  [-1047.8, 942.1],
  [-1055.5, 939.6],
  [-1063.1, 937.2],
  [-1070.8, 935.0],
  [-1078.5, 932.8],
  [-1086.2, 930.6],
  [-1093.8, 928.4],
  [-1101.5, 926.3],
  [-1109.2, 924.1],
  [-1116.9, 921.9],
  [-1124.6, 919.7],
  [-1132.3, 917.6],
  [-1140.1, 915.4],
  [-1147.8, 913.3],
  [-1155.5, 911.2],
];

/** A place beside the street in the plan of the marina. */
export function at(s: number, n: number): Point {
  const i = Math.min(Math.max(Math.floor(s / STEP), 0), MIDDLE.length - 2);
  const t = s / STEP - i;
  const way = (k: number): Point => {
    const [a, b] = [
      MIDDLE[Math.max(k - 1, 0)],
      MIDDLE[Math.min(k + 1, MIDDLE.length - 1)],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const [p, q, u, v] = [MIDDLE[i], MIDDLE[i + 1], way(i), way(i + 1)];
  const [ux, uz] = [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
  return [p[0] + (q[0] - p[0]) * t - uz * n, p[1] + (q[1] - p[1]) * t + ux * n];
}
/** Which way the street runs there, radians from east towards south. */
export function way(s: number) {
  const [a, b] = [at(s - 2, 0), at(s + 2, 0)];
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
}

/** Values `n` at places `s`, straight in between. */
export type Line = readonly (readonly [s: number, n: number])[];
export function level(line: Line, s: number) {
  let i = 1;
  while (i < line.length - 1 && line[i][0] < s) i++;
  const [[a, p], [b, q]] = [line[i - 1], line[i]];
  return p + (q - p) * Math.min(Math.max((s - a) / (b - a || 1), 0), 1);
}
/** That line from s0 to s1 as places of the plan, with all its corners. */
export function trace(line: Line, s0: number, s1: number, step = 4): Point[] {
  const list = [
    s0,
    s1,
    ...line.map(([s]) => s).filter((s) => s > s0 && s < s1),
  ];
  for (let s = s0 + step; s < s1; s += step) list.push(s);
  return [...new Set(list.map((s) => Math.round(s * 100) / 100))]
    .sort((a, b) => a - b)
    .map((s) => at(s, level(line, s)));
}
/** Two lines cut at the same places, for what lies between them. */
export function both(
  a: Line,
  b: Line,
  s0: number,
  s1: number,
): [Point[], Point[]] {
  const cuts: Line = [...a, ...b].map(([s]) => [s, 0] as const);
  const every = (line: Line): Line => {
    const all = [
      ...new Set([...line.map(([s]) => s), ...cuts.map(([s]) => s)]),
    ];
    return all.sort((p, q) => p - q).map((s) => [s, level(line, s)] as const);
  };
  return [trace(every(a), s0, s1), trace(every(b), s0, s1)];
}

/** Edge of the asphalt to the north and to the south, bays left out. */
// biome-ignore format: a table
export const NORTH: Line = [
  [0, 2.3], [2, 2.9], [4.5, 4.2], [7.5, 5.7], [10.5, 6.4],
  [15, 6.6],
  [20, 6.3],
  [26, 5.6],
  [36, 4.2],
  [48, 2.7],
  [58, 1.9],
  [68, 1.9],
  [80, 2.4],
  [88, 3.1],
  [96, 3.5],
  [104, 3.8],
  [118, 3.7],
  [150, 3.6],
  [180, 4],
  [205, 4.4],
  [222, 4],
  [236, 3.4],
  [250, 2.9],
  [270, 2.1],
  [286, 1.7],
  [300, 1.9],
  [318, 2.4],
  [335, 2.7],
  [348, 3.1],
  [365, 3.6],
  [408, 3.6],
];
// biome-ignore format: a table
export const SOUTH: Line = [
  [0, -2.3], [2, -1.7], [4.5, -0.4], [7.5, 1.1], [10.5, 1.9],
  [14, 2.2],
  [19, 2.3],
  [22.4, 1.5],
  [24.5, -1.6],
  [28, -2.3],
  [35, -2.6],
  [44, -2.3],
  [56, -2.8],
  [70, -4.3],
  [82, -5],
  [90, -4.3],
  [98, -3.6],
  [110, -3.4],
  [150, -3.4],
  [206, -3.2],
  [216, -3.5],
  [240, -3.6],
  [252, -3.8],
  [286, -3.9],
  [310, -3.9],
  [335, -4],
  [348, -4.1],
  [408, -3.9],
];
/** Kerbs of the pavements, behind the bays where there are some. */
// biome-ignore format: a table
export const NORTH_KERB: Line = [
  [0, 4.7], [2, 5.3], [4.5, 6.6], [7.5, 8.1], [10.5, 8.8], [18, 9.2], [22, 8.9], [30, 7.5], [40, 6.1], [50, 5], [58, 4.2], [67, 4.1],
];
// biome-ignore format: a table
export const WEST_KERB: Line = [
  [103, 3.9], [148, 3.9], [150, 6.2], [188, 6.4], [189.5, 4.3], [194.5, 4.5], [196, 6.7],
  [204, 6.7], [215, 6.4], [221, 6.5], [222.5, 4], [234, 3.7], [235.5, 6], [250, 5.4], [270, 4.6],
  [288, 4.1], [299, 4.3], [317, 4.8], [318.5, 2.6], [327, 2.7], [328.5, 5], [339, 5.4],
  [346, 5.9], [363, 6.6], [398, 6.6],
];
// biome-ignore format: a table
export const SOUTH_KERB: Line = [
  [24.5, -1.7], [28, -2.4], [44, -2.4], [46, -4.8], [56, -5.1], [70, -6.6], [82, -7.3], [90, -6.7],
  [98, -6], [110, -5.7], [206, -5.6], [220, -6], [221.5, -3.7], [234, -3.7], [235.5, -6],
  [252, -6.2], [253.5, -4], [272, -4], [273.5, -6.2], [312, -6.3], [313.5, -4.1], [327, -4.1],
  [328.5, -6.6], [348, -6.8], [371, -6.6], [372.5, -4], [398, -4],
];
/** Where the bricks end: at granite, sandstone and walls. */
// biome-ignore format: a table
export const STAR_BACK: Line = [
  [16, 12.4], [22, 12.1], [30, 11.2], [40, 9.6], [50, 8.8], [58, 8.2], [67, 8.1],
];
// biome-ignore format: a table
export const NORTH_BACK: Line = [
  [103, 8.2], [150, 8.6], [188, 9.8], [203, 9.8], [206, 9.2], [211, 8.8], [214, 8.9], [227, 9.7],
  [246, 10.9], [258, 10.4], [272, 8.2], [286, 6.8], [308, 6.9], [325, 7.6], [339, 8.6], [348, 9.4],
  [363, 10.4], [398, 10.4],
];
// biome-ignore format: a table
export const SOUTH_BACK: Line = [
  [24.5, -8], [28, -7.7], [42, -6.6], [56, -9.4], [70, -11], [82, -11.6], [98, -10.4], [124, -9.7],
  [142, -9.7], [254, -9.4], [268, -10.4], [318, -10.4], [330, -9.8], [348, -9.9], [398, -9.4],
];
