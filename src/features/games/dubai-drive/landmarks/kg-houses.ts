// White houses behind the fence of the power station, seen under the bridges at KG
// Tower: plain walls with tall blind windows in two rows, small openings in pairs
// above them, flat roofs with a few tanks. Places from OpenStreetMap, height and
// windows after photographs from the street, December 2026; only the sides towards
// the Marina were seen, the others follow them.
import { paint } from "./coat";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { Street } from "./street-kit";

export const HOUSES: Point = [-15096, 14060];
const PLAN: Point = [-13600, 13200];

const WALL = paint("#ddd6c6", 0.1);
const BLIND = paint("#c6bfae", 0.08);
const LINE = paint("#a79f8e", 0.05);
const HOLE = paint("#4b4a47", 0.03);

/** Corners in the plan of the Marina, and height. */
const PLACES: [Point[], number][] = [
  [
    [
      [-1445.5, 844],
      [-1470.2, 872.4],
      [-1441.2, 897.4],
      [-1416.4, 869],
    ],
    14.2,
  ],
  [
    [
      [-1485.5, 804.9],
      [-1509.8, 831.2],
      [-1492.8, 846.8],
      [-1468.5, 820.5],
    ],
    12.6,
  ],
  [
    [
      [-1557.3, 814.6],
      [-1588.6, 848],
      [-1557.9, 876.5],
      [-1526.6, 843.1],
    ],
    12.6,
  ],
  [
    [
      [-1523.4, 846.1],
      [-1551.8, 879.2],
      [-1536.5, 892.3],
      [-1508, 859.2],
    ],
    12.6,
  ],
  [
    [
      [-1506.4, 860.5],
      [-1534.9, 893.6],
      [-1519.5, 906.7],
      [-1491, 873.6],
    ],
    12.6,
  ],
  [
    [
      [-1488.9, 877.1],
      [-1519.1, 909.7],
      [-1507, 920.8],
      [-1476.8, 888.1],
    ],
    12.6,
  ],
];

export function stationHouses() {
  const m = new Street(260, 1200);
  for (const [plan, high] of PLACES) {
    const ring = plan.map(
      ([x, z]): Point => [x + PLAN[0] - HOUSES[0], z + PLAN[1] - HOUSES[1]],
    );
    m.solid(ring, -1, high, WALL, paint("#b9b3a6", 0.05));
    m.solid(ring, high, high + 0.7, WALL, paint("#b9b3a6", 0.05));
    ring.forEach(([ax, az], i) => {
      const [bx, bz] = ring[(i + 1) % 4];
      const l = Math.hypot(bx - ax, bz - az);
      const n = Math.max(Math.floor((l - 2.4) / 4.9), 1);
      m.at(ax, 0, az, Math.atan2(az - bz, bx - ax), () => {
        for (const k of count(0, n - 1)) {
          const x = l / 2 + (k - (n - 1) / 2) * 4.9;
          for (const y of [1.4, 6.1]) {
            m.box([x, y, 0.02], [2.1, 3.7, 0.05], LINE);
            m.box([x, y + 0.12, 0.05], [1.8, 3.4, 0.04], BLIND);
          }
          for (const e of [-0.65, 0.65])
            m.box([x + e, 10.7, 0.02], [0.5, 0.6, 0.04], HOLE);
        }
        m.box([l / 2, 5.35, 0.02], [l, 0.12, 0.05], LINE);
      });
    });
    const [cx, cz] = [
      ring.reduce((s, p) => s + p[0], 0) / 4,
      ring.reduce((s, p) => s + p[1], 0) / 4,
    ];
    for (const k of count(0, 2))
      m.box(
        [cx + (k - 1) * 4.4, high, cz + (k % 2) * 3 - 1],
        [2, 1.7, 2],
        paint("#cfcbc0", 0.06),
        0.7,
      );
  }
  return m.build();
}
