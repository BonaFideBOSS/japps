// Edge of the gardens below the Burj Khalifa where the walk meets the mall: a
// smooth brown wall that holds a pool and a lawn, with a low hedge on it, and the
// old olive grove at the bow of the mall, lit from below. What lies behind the
// wall is in khalifa-garden.ts.

import { washed } from "./blue-skin";
import type { Model, Vec } from "./coat";
import type { Point } from "./kit";
import { between, curtain, groundAt, placedRich, Way } from "./lake-kit";
import { LIFT } from "./lake-shore";
import { clipped, flags } from "./marina-walk-skin";
import { near, pool, uplight } from "./street-kit";

/** The outer edge of the terraces from the glass of the mall to the fence. */
const WALL = new Way([
  [117, 52.4],
  [116.4, 54.9],
  [115.5, 64.24],
  [114.59, 70.47],
  [113.28, 76.29],
  [111.38, 81.99],
  [108.85, 87.56],
  [105.1, 93.3],
  [101.3, 99.7],
  [97.2, 106],
  [95.4, 109],
]);
/** Its top, about a metre above the walk, just above the lawn and the pool. */
const TOP = 2.76;
/** It stands a little before the terraces, whose own edges end behind it. */
const [FRONT, BACK] = [-0.18, 0.47];
/** Where a lawn lies behind it, in metres along it. */
const LAWN: Point = [13.9, 42.7];
/** Smooth brown stone; small lamps at its foot light it at night. */
const BROWN = washed("#5b4236", "#ffb861", 0.9, {
  at: 2.35,
  fall: 1.1,
  foot: true,
  w: 3,
  h: 2.4,
});
const COPE = flags("#4a3a32", "#33281f", 1.5, 0.5, 0.3);
const BOX = clipped("#7f9b3a");

function wall(m: Model) {
  // The walk lies on the left of the way, so depths behind the wall are positive.
  const foot = (path: Point[]) => (i: number) =>
    groundAt(...path[i]) + LIFT - 0.3;
  const front = WALL.beside(FRONT).reverse();
  curtain(m, front, foot(front), TOP, BROWN);
  between(m, WALL.beside(BACK), WALL.beside(FRONT), TOP, COPE);
  // The pool ends a hand below its top.
  curtain(m, WALL.beside(BACK), TOP - 0.3, TOP, COPE);
  for (const u of [0, WALL.l]) {
    const line: Point[] = [WALL.at(u, FRONT), WALL.at(u, BACK)];
    if (u) line.reverse();
    curtain(m, line, foot(line), TOP, BROWN);
  }
  // Low lime hedge at the edge of the lawn.
  const [a, b] = [0.49, 1.05].map((d) => WALL.beside(d, ...LAWN));
  const [low, high] = [TOP - 0.3, TOP + 0.3];
  const last = a.length - 1;
  for (const line of [[...a].reverse(), b, [a[0], b[0]], [b[last], a[last]]])
    curtain(m, line, low, high, BOX);
  between(m, b, a, high, BOX);
}

/** Trunks of the grove as mapped, in two rows; see also sites/lake.json. */
export const GROVE: Point[] = [
  [113.4, 93],
  [118.4, 86.6],
  [122.8, 80.4],
  [126.4, 73.8],
  [128.8, 67.4],
  [130.6, 61],
  [111.6, 84.6],
  [115, 78],
  [117.6, 71.4],
  [119.8, 64.8],
  [121.6, 58.6],
];
export const GARDEN_AT: Point = [112, 78];
export const lakeGarden = () =>
  placedRich(GARDEN_AT, 90, (m) => {
    wall(m);
    for (const [x, z] of GROVE) {
      const p: Vec = [x, groundAt(x, z) + LIFT, z];
      pool(m, p, 6.5, "#bff2d2", 0.8);
      near(m, () => uplight(m, [x + 0.7, p[1], z + 0.4], 0, { strong: 0 }));
    }
  });
