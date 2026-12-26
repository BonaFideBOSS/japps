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
  [0, 1.7], [4, 1.8], [8, 2.2], [14, 2.5], [20, 2.8], [30, 3.2], [44, 3.7], [58, 4], [82, 3.9], [92, 3.6], [100, 3.3], [110, 3], [120, 3.1], [150, 3.6], [180, 4], [199, 4.4], [208, 4.7], [217, 4.6], [228, 4.3], [242, 3.9], [256, 3.4], [272, 2.9], [289, 2.7], [303, 2.6], [322, 3], [340, 3.2], [354, 3.5], [371, 3.6], [408, 3.6],
];
// biome-ignore format: a table
export const SOUTH: Line = [
  [0, -4], [3, -3.9], [6.5, -3.3], [9.5, -2.7], [14, -2.7], [19, -3.1], [21.5, -3.7], [23.5, -5.6], [28, -5.9], [38, -5.6], [52, -5.4], [66, -5.2], [80, -5.1], [88, -4.7], [97, -4], [110, -3.6], [130, -3.4], [160, -3.2], [190, -2.8], [206, -2.5], [218, -2.6], [232, -2.9], [256, -3], [284, -2.9], [306, -3.2], [338, -3.3], [354, -3.3], [408, -3.6],
];
/** Kerbs of the pavements, behind the bays where there are some. */
// biome-ignore format: a table
export const NORTH_KERB: Line = [
  [0, 3.9], [3, 4.3], [8, 5], [12, 5.5], [16, 5.8], [24, 5.8], [34, 6], [46, 6.4], [57, 6.6],
];
// biome-ignore format: a table
export const WEST_KERB: Line = [
  [118, 3.3], [148, 3.9], [150.5, 6.2], [186, 6.5], [189.5, 4.5], [196, 4.6], [197.6, 7.1], [208, 7.4], [219, 7], [226.5, 6.9], [228, 4.4], [242, 4], [243.5, 6.3], [256, 5.8], [274, 5], [291, 4.9], [303, 5], [322, 5.2], [323.7, 3], [333, 3.2], [334.7, 5.4], [345.5, 5.9], [352.5, 6.2], [369.5, 6.7], [404, 6.7],
];
// biome-ignore format: a table
export const SOUTH_KERB: Line = [
  [24, -5.7], [28, -6], [38, -5.7], [44, -5.6], [46, -7.9], [60, -7.7], [80, -7.5], [88, -7.1], [98, -6.5], [110, -6], [206, -4.9], [222.5, -5.1], [224, -2.9], [241, -3.1], [242.5, -5.4], [258, -5.4], [259.5, -3.2], [275, -3.2], [276.5, -5.3], [316, -5.6], [318, -3.4], [333, -3.4], [334.5, -5.9], [354, -6], [377, -6], [378.5, -3.5], [404, -3.6],
];
/** Where the bricks end: at granite, sandstone and walls. */
// biome-ignore format: a table
export const STAR_BACK: Line = [
  [14, 8.3], [22, 8.6], [32, 8.9], [45, 9.5], [51, 9.7], [57, 9.7],
];
// biome-ignore format: a table
export const NORTH_BACK: Line = [
  [118, 8.4], [150, 8.8], [188, 10.2], [203, 10.8], [208, 10.6], [214, 10.1], [218, 10], [232, 10.3], [252, 11], [264, 10.4], [275, 9], [289, 8.9], [311, 8.7], [331, 8.1], [345.5, 8.9], [354.6, 9.8], [369.6, 10.6], [404, 10.6],
];
// biome-ignore format: a table
export const SOUTH_BACK: Line = [
  [24.5, -12], [28, -11.4], [42, -10.2], [56, -10.6], [70, -11], [82, -11.3], [98, -10.8], [124, -10], [142, -9.9], [206, -9.5], [256, -9.4], [271, -10], [321, -9.8], [336, -9.2], [354, -9.6], [404, -9.4],
];
