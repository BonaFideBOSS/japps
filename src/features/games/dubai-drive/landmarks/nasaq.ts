// The models round Nasaq Street and Al Seba Street in Dubai Marina, house by house,
// and the fence of Al Rahim Mosque.
import type * as THREE from "three";
import type { Point } from "./kit";
import { PLANS } from "./marina-east-plans";
import { bendCorner } from "./nasaq-corner";
import { emerald } from "./nasaq-emerald";
import { escanTower, troughs } from "./nasaq-escan";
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
import { opalTower } from "./nasaq-opal";
import { orraTower } from "./nasaq-orra";
import { orraYard } from "./nasaq-orra-yard";
import { park } from "./nasaq-park";
import { pearlHouse } from "./nasaq-pearl";
import { pearlShops } from "./nasaq-pearl-shops";
import { pearlTerraces } from "./nasaq-pearl-terrace";
import { fenceLine, PEARL_FRONT } from "./nasaq-plan";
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
import { plant } from "./street-green";
import { umbrellaTrees } from "./umbrella-trees";

const middle = (a: Point, b: Point): Point => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
];
/** Street fronts, left to right as seen from the street. */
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

/** Fronts of Escan and Opal Tower, left to right as seen from the street. */
const ESCAN: [Point, Point] = [
  [-656, 1041.3],
  [-673.6, 1053],
];
const OPAL: [Point, Point] = [
  [-706.1, 1064.1],
  [-726.2, 1071.6],
];

/** Middle of Orra Marina and a place on its axis before the front. */
const ORRA: [Point, Point] = [
  [-653.3, 814.9],
  [-635.3, 830.5],
];

/** Stretches of the fence between its gates: which of their ends have one, and
 * the metres between piers; beside the first gate there are only iron posts. */
const RUNS: [number, number, boolean, boolean, number][] = [
  [-689.2, -699, false, true, 6],
  [-703.9, -730.4, true, true, 3.05],
  [-733.2, -770, true, true, 3.05],
  // Its last pier stands at the corner to the lane, where seba-ground.ts goes on.
  [-776.6, -785.2, true, false, 3.05],
];
const runPath = (from: number, end: number) =>
  [from, ...bends(from, end), end].map(fence);
/** Spears and scrolls, four fields to a model: one sees them from a few steps. */
const IRONS = RUNS.flatMap(([from, end, , , step]) => {
  const all = fieldsOf({ path: runPath(from, end), step });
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
const DEEP: [number, number, number] = [0.46, 0.54, 0.4];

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
    "Emerald at Jannah Place",
    [-638, 953],
    (m, to) => {
      // Along the south-eastern front of the house, from its southern end.
      const [a, b]: Point[] = [
        [-653.5, 964.8],
        [-629.2, 938.3],
      ];
      const [x, z] = to(a);
      m.at(x, walk([-638, 953]), z, along(a, b), () => emerald(m));
    },
    [45, 50],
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
  part("Marina Pearl", middle(...PEARL_FRONT), (m) => {
    m.at(0, walk(middle(...PEARL_FRONT)), 0, along(...PEARL_FRONT), () => {
      pearlHouse(m);
      pearlShops(m);
    });
  }),
  part(
    "Terraces of Marina Pearl",
    middle(...PEARL_FRONT),
    (m) => {
      m.at(0, walk(middle(...PEARL_FRONT)), 0, along(...PEARL_FRONT), () =>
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
      // Dense dark crowns behind them that hang down to the wall, bushes below.
      for (const [px, pz, high, wide, k] of [
        [-618.2, 827.6, 9, 6.2, 3],
        [-621.2, 829.4, 6.6, 4.8, 8],
      ])
        for (const i of count(0, 9)) {
          const r = wide * 0.4 * Math.sqrt((i + 0.4) / 10);
          const p: Point = [
            px + Math.cos(i * 2.4 + k) * r,
            pz + Math.sin(i * 2.4 + k) * r,
          ];
          const [u, v] = to(p);
          const up = high * (0.16 + (0.6 * ((i * 7) % 10)) / 10);
          plant(m, [u, walk(p) + up, v], "bush", {
            wide: 3 - (i % 3) * 0.35,
            high: 2.3,
            green: (["ficus", "dark", "olive"] as const)[i % 3],
            seed: i * 7 + k,
          });
        }
      for (const i of count(0, 5)) {
        const p: Point = [-630.6 + i * 1.7, 832.6 - i * 0.5];
        const [u, v] = to(p);
        plant(m, [u, walk(p) + 0.5, v], "bush", {
          wide: 1.9,
          high: 1.25 + (i % 3) * 0.2,
          green: i % 2 ? "ficus" : "olive",
          seed: i * 3,
        });
      }
      // Broad trees with feathered leaves between the tower and its neighbour.
      return umbrellaTrees(
        (
          [
            [-627.8, 832.2, 1.75, 0.4],
            [-623.6, 833.4, 1.6, 2.1],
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
    "Escan Tower",
    ESCAN[0],
    (m, to) => {
      const [x, z] = to(middle(...ESCAN));
      const y = walk(ESCAN[0]);
      m.at(x, y, z, along(...ESCAN), () => escanTower(m));
      // Rows of small trees between the pavement and the bays before the tower.
      for (const [a, b] of [
        [
          [-664.6, 1029],
          [-684.4, 1043.6],
        ],
        [
          [-690.4, 1046.6],
          [-698.6, 1050.4],
        ],
      ] as [Point, Point][]) {
        const [p, q] = [to(a), to(b)];
        m.at(p[0], walk(a), p[1], along(p, q), () =>
          troughs(m, [0, Math.hypot(q[0] - p[0], q[1] - p[1])], 0),
        );
      }
    },
    [120, 300],
  ),
  part(
    "Opal Tower",
    OPAL[0],
    (m) => m.at(0, walk(OPAL[0]), 0, along(...OPAL), () => opalTower(m)),
    [120, 300],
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
      for (const [from, end, a, b, step] of RUNS)
        fenceRun(
          m,
          { path: runPath(from, end).map(to), gates: [a, b], step },
          y,
        );
      gateway(m, to(fence(-699)), to(fence(-703.9)), y);
      // Loose shrubs in the court lean over the iron beside the first gate.
      for (const [k, [px, back, up]] of [
        [-697.6, 1.2, 0.9],
        [-697, 1.7, 1.5],
        [-696.4, 1.1, 1.9],
        [-695.7, 1.6, 1.2],
        [-695.2, 1, 1.8],
        [-694.5, 1.5, 1.6],
        [-693.6, 1.1, 1],
        [-692.8, 1.5, 1.7],
        [-691.9, 1.1, 1.3],
        [-690.9, 1.5, 1.8],
      ].entries()) {
        const [x, z] = fence(px);
        const p: Point = [x - 0.55 * back, z - 0.83 * back];
        const [u, v] = to(p);
        plant(m, [u, walk(p) + up * 0.55, v], "bush", {
          wide: 1.25,
          high: 0.95,
          green: k % 3 ? "lime" : "box",
          seed: k * 5 + 1,
        });
      }
      gateway(m, to(fence(-730.4)), to(fence(-733.2)), y);
      gateway(m, to(fence(-770)), to(fence(-776.6)), y);
    },
    [60, 150],
  ),
  ...IRONS,
];
