// The models round Nasaq Street and Al Seba Street in Dubai Marina, house by house,
// and the fence of Al Rahim Mosque.
import type * as THREE from "three";
import type { Point } from "./kit";
import { PLANS } from "./marina-east-plans";
import { fenceRun, gateway, schoolHouse } from "./nasaq-fence";
import { fenceLine, streets } from "./nasaq-ground";
import { along, part, walk } from "./nasaq-kit";
import { park } from "./nasaq-park";
import { pearlHouse } from "./nasaq-pearl";
import { pearlShops } from "./nasaq-pearl-shops";
import { streetThings } from "./nasaq-scene";
import { westside } from "./nasaq-westside";
import { yards } from "./nasaq-yards";
import {
  core,
  crown,
  LONG,
  longFront,
  shortFront,
  WIDE,
} from "./nasaq-zumurud";
import { lowBlock } from "./nasaq-zumurud-low";
import { supermarket } from "./nasaq-zumurud-shop";

const middle = (a: Point, b: Point): Point => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
];
/** Street fronts, left to right as seen from the street. */
const PEARL: [Point, Point] = [
  [-530, 883.8],
  [-575.8, 935.6],
];
const PARK: [Point, Point] = [
  [-603.9, 970.8],
  [-657.8, 1022.1],
];
/** Street front of Westside Marina, left to right as seen from it. */
const WESTSIDE: [Point, Point] = [
  [-647.5, 879.9],
  [-602.2, 920],
];
const HOUSE: Point = [-619.9, 894.4];
const FENCE: Point = [-740, 1026];
/** Place on the line of the fence at x of the plan, and its bends between two. */
const fence = (x: number): Point => {
  let i = 1;
  while (i < fenceLine.length - 1 && fenceLine[i][0] > x) i++;
  const [a, b] = [fenceLine[i - 1], fenceLine[i]];
  return [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])];
};
const bends = (from: number, end: number) =>
  [-709, -720, -748, -760].filter((x) => x < from - 4 && x > end + 4);

/** Front of Zumurud Tower to Nasaq Street, left to right as seen from it. */
const ZUMURUD: [Point, Point] = [
  [-597.86, 851.18],
  [-573.1, 873],
];

const YARDS: Point = [-612, 880];
const GROUND: Point = [-655, 960];

export const nasaq: { group: THREE.Group; at: Point }[] = [
  part("Ground of Nasaq Street", GROUND, (_, to) => streets(to, GROUND)),
  part(
    "Lamps and signs of Nasaq Street",
    GROUND,
    (m, to) => streetThings(m, to),
    [90, 170],
  ),
  part(
    "Garden walls of Nasaq Street",
    YARDS,
    (m, to) => yards(m, to),
    [80, 160],
  ),
  part("Marina Pearl", middle(...PEARL), (m) => {
    m.at(0, walk(middle(...PEARL)), 0, along(...PEARL), () => {
      pearlHouse(m);
      pearlShops(m);
    });
  }),
  part("Marina Park", middle(...PARK), (m) => {
    m.at(0, walk(middle(...PARK)), 0, along(...PARK), () => park(m));
  }),
  part("Westside Marina", HOUSE, (m) => {
    m.at(0, walk(HOUSE), 0, along(...WESTSIDE), () => westside(m));
  }),
  part(
    "Zumurud Tower",
    middle(...ZUMURUD),
    (m, to) => {
      const [x, z] = to(ZUMURUD[0]);
      m.at(x, walk(ZUMURUD[1]), z, along(...ZUMURUD), () => {
        longFront(m, true);
        m.at(LONG, 0, -WIDE, Math.PI, () => longFront(m, false));
        m.at(LONG, 0, 0, Math.PI / 2, () => {
          supermarket(m);
          shortFront(m, 4.75);
        });
        m.at(0, 0, -WIDE, -Math.PI / 2, () => shortFront(m, 31));
        crown(m);
        core(m);
        lowBlock(m);
      });
    },
    [120, 260],
  ),
  part("Fence and school of Al Rahim Mosque", FENCE, (m, to) => {
    const y = ([x, z]: Point) => walk([x + FENCE[0], z + FENCE[1]]);
    schoolHouse(m, PLANS.school.map(to), walk([-718, 1012]), [
      { wall: 4, at: [2.1, 4.9] },
      { wall: 3, at: [3.4, 8.2, 13, 17.8, 22.6] },
    ]);
    const run = (from: number, end: number, gates: [boolean, boolean]) =>
      fenceRun(
        m,
        {
          path: [from, ...bends(from, end), end].map((x) => to(fence(x))),
          gates,
        },
        y,
      );
    run(-689.2, -696.4, [false, true]);
    gateway(m, to(fence(-696.4)), to(fence(-700.4)), y);
    run(-700.4, -730.4, [true, true]);
    gateway(m, to(fence(-730.4)), to(fence(-733.2)), y);
    run(-733.2, -770, [true, true]);
    gateway(m, to(fence(-770)), to(fence(-776.6)), y);
    run(-776.6, -790, [true, false]);
  }),
];
