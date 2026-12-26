// The two towers 52|42 at the southern entrance of the Marina on one podium of
// parking floors: ribbed grey metal, long openings with bars, the number of the
// house in tall figures. The towers are in marina-pair-tower.ts. Measured on
// photographs from the street, December 2026; the taller tower stands behind the
// other one there and repeats it with more floors, 198 m by the CTBUH.

import * as THREE from "three";
import { finned, louvres, metal, paint } from "./coat";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { type Heights, pairTower, ROOF } from "./marina-pair-tower";
import { hedge } from "./street-green";
import { near, Street } from "./street-kit";
import { letters } from "./street-signs";
import { umbrellaTrees } from "./umbrella-trees";

const SITE: Point = [-13600, 13200];
/** Middle of the podium in the plan of the Marina. */
const AT: Point = [-1420, 762];
/** Level of the street above the foot of the model. */
const LIFT = 0.4;
/** South-eastern corner of each tower at its front, and the turn of the front. */
const FORTY: Point = [-1389.1, 799.1];
const FIFTY: Point = [-1448.8, 732.3];
const [TURN, TURNED] = [1.3558, 1.786];

/** Corners of the podium from the south, left to right as seen from outside. */
const BASE: Point[] = [
  [-1503, 721],
  [-1368.6, 835.2],
  [-1338, 806.6],
  [-1476.4, 689.2],
];

const RIBS = finned("#a4aaad", "#5f666a", 1.7, 0.2);
const BROAD = louvres("#a7adb0", 14, 0.36);
const FINE = louvres("#c3c8ca", 14, 0.3);
const POST = metal("#8b9194", 0.06);
const VOID = paint("#14171a", 0.06);
const BAR = metal("#596066", 0.05);
const EDGE = paint("#b9bdbd", 0.1);

/** Floors with openings: foot and head of each. */
const OPEN: Point[] = [
  [6, 7.75],
  [9.6, 11.35],
  [13.2, 14.95],
];

/** One side of the podium; `quiet` metres at both ends have no openings. */
function side(m: Street, long: number, [from, to]: Point, number?: number) {
  const skin = ([x0, x1]: Point, [y0, y1]: Point, look = RIBS, z = 0) =>
    m.sheet(1, 1, (u, v) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z], look, [
      x1 - x0,
      y1 - y0,
    ]);
  skin([0, long], [2.7, 4.9], BROAD, 0.12);
  m.box([long / 2, 4.9, 0.04], [long, 0.16, 0.3], EDGE);
  skin([0, from], [0, ROOF + 0.9]);
  skin([to, long], [0, ROOF + 0.9], FINE, 0.05);
  const levels = [5.06, ...OPEN.flat(), ROOF + 0.9];
  for (let i = 0; i < levels.length; i += 2)
    skin([from, to], [levels[i], levels[i + 1]]);
  for (const [i, [y0, y1]] of OPEN.entries()) {
    // The figures hang on plain wall.
    const x0 = number !== undefined && i === 1 ? number + 7.4 : from;
    if (x0 > from) skin([from, x0], [y0, y1]);
    skin([x0, to], [y0, y1], VOID, -0.5);
    const n = Math.round((to - x0) / 5.2);
    const w = (to - x0) / n;
    for (const k of count(0, n))
      m.box([x0 + k * w, y0, -0.05], [0.42, y1 - y0, 0.2], POST);
    for (const k of count(1, 5))
      m.box(
        [(x0 + to) / 2, y0 + (k * (y1 - y0)) / 6, -0.12],
        [to - x0, 0.05, 0.05],
        BAR,
      );
    m.fine = true;
    for (const k of count(0, n * 3 - 1))
      if (k % 3)
        m.box([x0 + (k * w) / 3, y0, -0.14], [0.05, y1 - y0, 0.05], BAR);
    m.fine = false;
  }
  // Gates and dark ways in on the ground floor.
  skin([0, long], [0, 2.7]);
  for (let x = from + 2.5; x < to - 6; x += 9.5) {
    skin([x, x + 4.6], [0, 2.6], VOID, 0.04);
    m.box([x + 2.3, 2.6, 0.1], [4.9, 0.14, 0.24], EDGE);
  }
  if (number !== undefined)
    letters(m, "52|42", [number + 3, 10.1, 0.08], 0, {
      high: 4.4,
      wide: 5.6,
      color: "#c9cdcd",
      side: "#7b8083",
      deep: 0.12,
      font: "narrow",
    });
}

function podium(m: Street) {
  const ring = BASE.map(([x, z]): Point => [x - AT[0], z - AT[1]]);
  const inner = ring.map(([x, z], i): Point => {
    // Half a metre behind the skins, so that the openings have depth.
    const [cx, cz] = [0, 0];
    const l = Math.hypot(x - cx, z - cz);
    const by = i % 2 ? 0.9 : 0.9;
    return [x - (x / l) * by, z - (z / l) * by];
  });
  m.solid(inner, -1.5, ROOF, VOID, paint("#b4b1a8", 0.08));
  for (const i of count(0, 3)) {
    const [[ax, az], [bx, bz]] = [ring[i], ring[(i + 1) % 4]];
    const l = Math.hypot(bx - ax, bz - az);
    m.at(ax, 0, az, Math.atan2(az - bz, bx - ax), () =>
      side(m, l, i % 2 ? [4.5, l - 7] : [6, l - 6], i === 1 ? 6 : undefined),
    );
  }
  // The southern corner is higher, a box of the same ribs.
  const [[ax, az], [bx, bz]] = [ring[1], ring[2]];
  m.at(ax, ROOF - 0.5, az, Math.atan2(az - bz, bx - ax), () =>
    m.box([6.5, 0, -8], [12.6, 5, 15.6], RIBS),
  );
  // Coping round the deck.
  for (const i of count(0, 3)) {
    const [[ax, az], [bx, bz]] = [ring[i], ring[(i + 1) % 4]];
    const l = Math.hypot(bx - ax, bz - az);
    m.box(
      [(ax + bx) / 2, ROOF + 0.9, (az + bz) / 2],
      [l + 0.3, 0.14, 0.4],
      EDGE,
      Math.atan2(az - bz, bx - ax),
    );
  }
}

/** Clipped hedges and small trees in tubs along the drive before the podium. */
function green(m: Street) {
  const at = ([x, z]: Point): Point => [x - AT[0], z - AT[1]];
  near(m, () => {
    for (const line of [
      [
        [-1360, 838],
        [-1349, 828],
        [-1338, 816.5],
      ],
      [
        [-1334, 812],
        [-1327, 804.5],
      ],
    ] as Point[][])
      hedge(m, line.map(at), 0, { wide: 1.3, high: 0.7, green: "olive" });
  });
}

const TREES: Point[] = [
  [-1357, 833],
  [-1350.5, 826.5],
  [-1344, 820],
  [-1337.5, 813.5],
];

export const marinaPair = {
  name: "Fifty Two and Forty Two",
  at: [SITE[0] + AT[0], SITE[1] + AT[1]] as Point,
  build: () => {
    const m = new Street(260, 900);
    m.at(0, LIFT, 0, 0, () => {
      const put = ([x, z]: Point, turn: number, h: Heights) =>
        m.at(x - AT[0], 0, z - AT[1], turn, () => pairTower(m, h));
      put(FORTY, TURN, { low: 18, high: 13, sign: "EMAAR" });
      put(FIFTY, TURNED, { low: 27, high: 19 });
      podium(m);
      green(m);
    });
    return new THREE.Group().add(
      m.build(),
      umbrellaTrees(
        TREES.map(([x, z], i) => ({
          at: [x - AT[0], LIFT, z - AT[1]] as [number, number, number],
          turn: i * 1.7,
          size: 0.62,
        })),
      ),
    );
  },
};
