// Road works as they stood in December 2026: the closed areas between the lanes that
// traffic still uses, and the lamps that blink along them. Plain numbers, so that the
// page can place the lamps without loading the models of road-works.ts.
//
// Al Mustaqbal Street at Trade Centre Street: three underpasses 85 per cent done on 20
// December, traffic led round the open cut (rta.ae and Gulf News, 20 December 2026;
// satellite picture of 13 December). Al Safa Street at City Walk: closed since 14
// September for two bridges and two tunnels, nothing of them standing yet (The
// National, 13 September 2026; the same satellite picture). The areas follow the open
// lanes in OpenStreetMap of December 2026.
import type { Point } from "../landmarks/kit";
import { FLASH, type Flash } from "./flash-kinds";

/** Closed oval at Trade Centre Street, against the clock from its southern end. */
export const OVAL: Point[] = [
  [1166.1, -2283.3],
  [1159.8, -2260.7],
  [1159.5, -2245.9],
  [1162.4, -2230.1],
  [1169.7, -2210.4],
  [1176.8, -2200.9],
  [1187.4, -2192.9],
  [1198.5, -2188.7],
  [1209.6, -2187.6],
  [1220.2, -2189.1],
  [1233.6, -2195.0],
  [1246.5, -2206.6],
  [1256.1, -2218.5],
  [1263.9, -2231.7],
  [1269.8, -2245.9],
  [1273.5, -2260.0],
  [1275.2, -2278.8],
  [1273.9, -2289.0],
  [1270.9, -2297.4],
  [1261.2, -2311.8],
  [1252.4, -2318.8],
  [1242.4, -2323.2],
  [1230.9, -2325.7],
  [1221.8, -2326.0],
  [1204.6, -2322.5],
  [1195.6, -2318.2],
  [1186.6, -2311.6],
  [1173.1, -2295.0],
];
/** Strip between the carriageways south-west of it. */
export const STRIP: Point[] = [
  [1126.6, -2060.0],
  [1149.3, -2080.7],
  [1163.7, -2098.4],
  [1212.0, -2175.9],
  [1199.0, -2176.6],
  [1185.5, -2180.7],
  [1176.4, -2185.8],
  [1166.2, -2193.9],
  [1162.8, -2178.9],
  [1156.4, -2162.3],
  [1097.3, -2060.0],
];
/** Middle of Al Safa Street between Sheikh Zayed Road and City Walk, up to its lanes. */
export const SAFA: Point[] = [
  [-1145, -1308.2],
  [-1221.9, -1350.8],
  [-1329, -1415],
  [-1363, -1442],
  [-1472, -1510.7],
  [-1479.6, -1513.4],
  [-1487.3, -1516.2],
  [-1501.7, -1523.2],
  [-1513, -1528.3],
  [-1525, -1524],
  [-1525, -1515],
  [-1518.9, -1509.9],
  [-1505.2, -1501.5],
  [-1498.8, -1496.7],
  [-1486.3, -1486.3],
  [-1451.9, -1465.8],
  [-1444.8, -1462.1],
  [-1415.8, -1448.4],
  [-1408.8, -1444.5],
  [-1353.6, -1412.1],
  [-1350.5, -1408.1],
  [-1145, -1284],
];

/** Metres of one plastic barrier, and how many go to one lamp. */
export const TANK = 1.6;
const EACH = 4;

const far = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** A ring moved inwards by so many metres. */
export function inwards(p: Point[], by: number): Point[] {
  const side =
    p.reduce((sum, [x, z], i) => {
      const [u, v] = p[(i + 1) % p.length];
      return sum + x * v - u * z;
    }, 0) > 0
      ? 1
      : -1;
  return p.map((b, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const c = p[(i + 1) % p.length];
    const [la, lb] = [far(a, b) || 1, far(b, c) || 1];
    const n = [(a[1] - b[1]) / la, (b[0] - a[0]) / la];
    const m = [(b[1] - c[1]) / lb, (c[0] - b[0]) / lb];
    const k = (by * side) / Math.max(1 + n[0] * m[0] + n[1] * m[1], 0.5);
    return [b[0] + (n[0] + m[0]) * k, b[1] + (n[1] + m[1]) * k];
  });
}

/** Barriers along a line: middle, turn and number of each. */
export function tanks(line: Point[], closed = true) {
  const out: { at: Point; turn: number; k: number }[] = [];
  const n = closed ? line.length : line.length - 1;
  let k = 0;
  for (let i = 0; i < n; i++) {
    const [a, b] = [line[i], line[(i + 1) % line.length]];
    const long = far(a, b);
    const many = Math.max(Math.round(long / TANK), 1);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    for (let j = 0; j < many; j++, k++) {
      const t = (j + 0.5) / many;
      out.push({
        at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
        turn,
        k,
      });
    }
  }
  return out;
}
/** Whether a barrier carries a lamp. */
export const lamped = (k: number) => k % EACH === 1;

/** Board on a trailer: where it stands and the way it looks, in radians. */
export interface Board {
  at: Point;
  turn: number;
  /** 1 points to the right of whoever reads it, -1 to the left. */
  way: 1 | -1;
}
/** Arrow boards before the oval, where lanes bend round it. */
export const BOARDS: Board[] = [
  { at: [1187, -2196.5], turn: -0.785, way: 1 },
  { at: [1241, -2319.5], turn: 2.356, way: 1 },
  { at: [1163.6, -2256], turn: -1.571, way: 1 },
  { at: [1271, -2264], turn: 1.571, way: 1 },
];
/** Chevrons of a board as places on it: x, y and which chevron. */
export function chevrons(way: number) {
  const out: [x: number, y: number, step: number][] = [];
  for (let c = 0; c < 3; c++)
    for (const [dx, dy] of [
      [0, 0],
      [-0.16, 0.19],
      [-0.16, -0.19],
      [-0.32, 0.38],
      [-0.32, -0.38],
    ])
      out.push([way * (-0.52 + c * 0.62 + dx), dy, c / 3]);
  return out;
}
/** Masts with floodlights: three in the oval, three along Al Safa Street. */
export const MASTS: Point[] = [
  [1192.5, -2309.5],
  [1266, -2254],
  [1204, -2194],
  [-1245, -1351],
  [-1420, -1465],
  [-1360, -1427],
];
/** Their light: middle x and z, height, radius. */
export const worksFloods = MASTS.map(([x, z]) => [x, z, 0, 30] as const);

/** Height of the middle of such a board. */
export const BOARD_AT = 2.75;

/**
 * Lamps that stand in models already: on the plastic barriers beside the pit at KG
 * Tower, and over the signs of crossings in Dubai Marina and at the station DMCC.
 */
const STANDING: readonly (readonly [number, number, number])[] = [
  [-14869.1, 14117.2, 1.05],
  [-14869.45, 14116, 1.05],
  [-13644.27, 14066.86, 3.42],
  [-13625.9, 14056.61, 3.42],
  [-13984.55, 14097.34, 4.22],
  [-13981.46, 14108.24, 4.22],
  [-14400.9, 14245.4, 3.52],
  [-14406, 14240.5, 3.42],
];

const AMBER = "#ff9d1c";
export function worksLights(): Flash[] {
  const out: Flash[] = STANDING.map(
    ([x, z, y]): Flash => [x, z, y, FLASH.amber, 0, 0.1, AMBER],
  );
  for (const line of [
    inwards(OVAL, 1.1),
    inwards(STRIP, 1.1),
    inwards(SAFA, 1.1),
  ])
    for (const { at, k } of tanks(line))
      if (lamped(k)) out.push([...at, 1.2, FLASH.amber, 0, 0.1, AMBER]);
  for (const { at, turn, way } of BOARDS)
    for (const [x, y, step] of chevrons(way))
      out.push([
        at[0] + Math.cos(turn) * x + Math.sin(turn) * 0.09,
        at[1] - Math.sin(turn) * x + Math.cos(turn) * 0.09,
        BOARD_AT + y,
        FLASH.runner,
        step,
        0.085,
        AMBER,
      ]);
  return out;
}
