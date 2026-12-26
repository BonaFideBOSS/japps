// The models round Nasaq Street and Al Seba Street in Dubai Marina, house by house,
// and the fence of Al Rahim Mosque.
import type * as THREE from "three";
import type { Point } from "./kit";
import { PLANS } from "./marina-east-plans";
import { bendCorner } from "./nasaq-corner";
import {
  fenceRun,
  fieldsOf,
  gateway,
  ornaments,
  schoolHouse,
} from "./nasaq-fence";
import { streets } from "./nasaq-ground";
import { jannahHouse } from "./nasaq-jannah";
import { jannahCourt } from "./nasaq-jannah-court";
import { courtGround, jannah, MARK } from "./nasaq-jannah-ground";
import { along, count, part, walk } from "./nasaq-kit";
import { orraTower } from "./nasaq-orra";
import { orraYard } from "./nasaq-orra-yard";
import { park } from "./nasaq-park";
import { pearlHouse } from "./nasaq-pearl";
import { pearlShops } from "./nasaq-pearl-shops";
import { pearlTerraces } from "./nasaq-pearl-terrace";
import { fenceLine } from "./nasaq-plan";
import { streetThings } from "./nasaq-scene";
import { gardenHouse, stellaMaris } from "./nasaq-stella";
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
import { umbrellaTrees } from "./umbrella-trees";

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
const HOUSE: Point = [-620, 890.1];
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

/** Middle of Orra Marina and a place on its axis before the front. */
const ORRA: [Point, Point] = [
  [-653.3, 814.9],
  [-635.3, 830.5],
];

/** Stretches of the fence between its gates, and which of their ends have one. */
const RUNS: [number, number, boolean, boolean][] = [
  [-689.2, -696.4, false, true],
  [-700.4, -730.4, true, true],
  [-733.2, -770, true, true],
  [-776.6, -790, true, false],
];
const runPath = (from: number, end: number) =>
  [from, ...bends(from, end), end].map(fence);
/** Spears and scrolls, four fields to a model: one sees them from a few steps. */
const IRONS = RUNS.flatMap(([from, end]) => {
  const all = fieldsOf({ path: runPath(from, end) });
  return count(0, Math.ceil(all.length / 4) - 1).map((i) =>
    all.slice(i * 4, i * 4 + 4),
  );
}).map((fields, i) => {
  const mid = fields[fields.length >> 1].mid;
  return part(
    `Iron of the fence ${i + 1}`,
    mid,
    (m, to) => {
      for (const { mid: p, turn, w } of fields) {
        const [x, z] = to(p);
        m.at(x, walk(p), z, turn, () =>
          m.at(-w / 2, 0, 0.02, 0, () => ornaments(m, w)),
        );
      }
    },
    [28, 28],
  );
});

const YARDS: Point = [-612, 880];
const GROUND: Point = [-655, 960];

/** Deeper green than that of the trees at the metro station. */
const DEEP: [number, number, number] = [0.6, 0.72, 0.58];

export const nasaq: { group: THREE.Group; at: Point }[] = [
  part("Ground of Nasaq Street", GROUND, (_, to) => streets(to, GROUND)),
  part("Court of Jannah Place, its floor", jannah(8, 7), (_, to) =>
    courtGround(to, jannah(8, 7)),
  ),
  part(
    "Jannah Place",
    jannah(6, 22),
    (m, to) => {
      const [x, z] = to(MARK);
      m.at(x, walk(MARK), z, along(jannah(0, 0), jannah(1, 0)), () =>
        jannahHouse(m),
      );
    },
    [110, 300],
  ),
  part(
    "Court of Jannah Place",
    jannah(8, 6),
    (m, to) => {
      const [x, z] = to(MARK);
      m.at(x, walk(MARK), z, along(jannah(0, 0), jannah(1, 0)), () =>
        jannahCourt(m),
      );
    },
    [50, 72],
  ),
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
  part(
    "Terraces of Marina Pearl",
    middle(...PEARL),
    (m) => {
      m.at(0, walk(middle(...PEARL)), 0, along(...PEARL), () =>
        pearlTerraces(m),
      );
    },
    [48, 50],
  ),
  part("Marina Park", middle(...PARK), (m) => {
    m.at(0, walk(middle(...PARK)), 0, along(...PARK), () => park(m));
  }),
  part("Westside Marina", HOUSE, (m) => {
    // Its floors lie a good step above the street.
    m.at(0, walk(HOUSE) + 0.6, 0, along(...WESTSIDE), () => westside(m));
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
  part(
    "Gate house and balustrade of Orra Marina",
    [-645, 848],
    (m, to) => {
      orraYard(m, to);
      // Broad trees with feathered leaves between the tower and its neighbour.
      return umbrellaTrees(
        (
          [
            [-627.8, 832.2, 1.6, 0.4],
            [-623.6, 833.4, 1.5, 2.1],
          ] as [number, number, number, number][]
        ).map(([x, z, size, turn]) => {
          const [u, v] = to([x, z]);
          return {
            at: [u, walk([x, z]) - 0.1, v],
            turn,
            size,
            tall: 1.1,
            hue: DEEP,
          };
        }),
      );
    },
    [70, 115],
  ),
  part(
    "Orra Marina",
    ORRA[0],
    (m) => {
      const [[x, z], [u, v]] = ORRA;
      m.at(0, walk([-640, 825]), 0, Math.atan2(u - x, v - z), () =>
        orraTower(m),
      );
    },
    [130, 320],
  ),
  part(
    "Stella Maris",
    [-720, 893],
    (m, to) => m.at(0, walk([-705, 885]), 0, 0, () => stellaMaris(m, to)),
    [130, 340],
  ),
  part(
    "Corner at the court of Stella Maris",
    [-674, 876],
    bendCorner,
    [70, 150],
  ),
  part(
    "White house before Stella Maris",
    [-700, 856],
    (m, to) => m.at(0, walk([-692, 856]), 0, 0, () => gardenHouse(m, to)),
    [110, 240],
  ),
  part(
    "Fence and school of Al Rahim Mosque",
    FENCE,
    (m, to) => {
      const y = ([x, z]: Point) => walk([x + FENCE[0], z + FENCE[1]]);
      schoolHouse(m, PLANS.school.map(to), walk([-718, 1012]), [
        { wall: 4, at: [2.1, 4.9] },
        { wall: 3, at: [3.4, 8.2, 13, 17.8, 22.6] },
      ]);
      for (const [from, end, ...gates] of RUNS)
        fenceRun(m, { path: runPath(from, end).map(to), gates }, y);
      gateway(m, to(fence(-696.4)), to(fence(-700.4)), y);
      gateway(m, to(fence(-730.4)), to(fence(-733.2)), y);
      gateway(m, to(fence(-770)), to(fence(-776.6)), y);
    },
    [60, 150],
  ),
  ...IRONS,
];
