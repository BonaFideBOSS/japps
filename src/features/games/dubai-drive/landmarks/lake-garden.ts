// Edge of the gardens below the Burj Khalifa where the walk meets the mall: a
// smooth brown wall with a lawn level with its top, plumeria trees behind it,
// and the old olive grove at the bow of the mall, lit from below.

import { washed } from "./blue-skin";
import type { Model, Vec } from "./coat";
import type { Point } from "./kit";
import { between, curtain, groundAt, placedRich, Way } from "./lake-kit";
import { LIFT } from "./lake-shore";
import { clipped, flags, mown } from "./marina-walk-skin";
import { tree } from "./street-green";
import { near, pool, uplight } from "./street-kit";

/** Front of the wall from the fence to the glass of the mall. */
const WALL = new Way([
  [95.4, 109],
  [101, 100.6],
  [106, 92],
  [109.6, 81],
  [112.6, 69],
  [115.4, 58],
  [117, 52.4],
]);
const HIGH = 1.18;
/** Smooth brown stone; small lamps at its foot light it at night. */
const BROWN = washed("#5b4236", "#ffb861", 0.9, {
  at: 2.35,
  fall: 1.1,
  foot: true,
  w: 3,
  h: 2.4,
});
const COPE = flags("#4a3a32", "#33281f", 1.5, 0.5, 0.3);
const LAWN = mown;
const BOX = clipped("#7f9b3a");
const FLOWERS = clipped("#4f7234", "#d1307f");

function wall(m: Model) {
  // The walk lies on the left of the way, so depths behind the wall are positive.
  const at = (d: number) => WALL.beside(d);
  const y = (path: Point[], h: number) => (i: number) =>
    groundAt(...path[i]) + LIFT + h;
  const front = [...at(0)].reverse();
  curtain(m, front, y(front, -0.3), y(front, HIGH), BROWN);
  const flatly = (d0: number, d1: number, h: number, look: typeof BOX) => {
    const [a, b] = [at(d0), at(d1)];
    for (let i = 1; i < a.length; i++)
      between(
        m,
        b.slice(i - 1, i + 1),
        a.slice(i - 1, i + 1),
        groundAt(...a[i]) + LIFT + h,
        look,
      );
  };
  flatly(0, 0.35, HIGH, COPE);
  // Low lime hedge along the top, the lawn, and a second step with flowers.
  const row = (
    d0: number,
    d1: number,
    h0: number,
    h1: number,
    look: typeof BOX,
  ) => {
    const [a, b] = [[...at(d0)].reverse(), at(d1)];
    curtain(m, a, y(a, h0), y(a, h1), look);
    curtain(m, b, y(b, h0), y(b, h1), look);
    flatly(d0, d1, h1, look);
  };
  row(0.36, 0.95, HIGH - 0.1, HIGH + 0.3, BOX);
  flatly(0.9, 6.1, HIGH - 0.06, LAWN);
  row(6, 6.35, HIGH - 0.1, HIGH + 0.6, BROWN);
  row(6.36, 7.1, HIGH + 0.4, HIGH + 0.85, FLOWERS);
  const back = at(7.12);
  curtain(m, back, y(back, -0.3), y(back, HIGH + 0.45), BROWN);
  // The two short ends.
  for (const u of [0, WALL.l]) {
    const line: Point[] = [WALL.at(u, 0), WALL.at(u, 7.1)];
    if (u) line.reverse();
    const low = groundAt(...line[0]) + LIFT;
    curtain(m, line, low - 0.3, low + HIGH, BROWN);
  }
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
    [4, 12.5, 21, 31, 42].forEach((u, i) => {
      const [x, z] = WALL.at(u, 3.6);
      const y = groundAt(x, z) + LIFT + HIGH - 0.08;
      tree(m, [x, y, z], "frangipani", {
        high: 4.3,
        wide: 4.4,
        green: i % 3 === 1 ? "lime" : "ficus",
        lit: "#ffe29a",
        seed: i + 2,
      });
    });
    for (const [x, z] of GROVE) {
      const p: Vec = [x, groundAt(x, z) + LIFT, z];
      pool(m, p, 6.5, "#bff2d2", 0.8);
      near(m, () => uplight(m, [x + 0.7, p[1], z + 0.4], 0, { strong: 0 }));
    }
  });
