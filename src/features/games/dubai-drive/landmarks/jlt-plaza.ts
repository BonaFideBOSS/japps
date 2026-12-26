// The corner of Cluster M at First Al Khail Street: plaza, beds, car park and
// what stands on them. Everything is measured, see jlt-plaza-plan.ts.
import type * as THREE from "three";
import { lamp, Model, metal, paint } from "./coat";
import { plazaGarden } from "./jlt-plaza-garden";
import { curve, GroundSheet } from "./jlt-plaza-ground";
import { plazaMarks } from "./jlt-plaza-marks";
import {
  CAR_PARK,
  FAR_SIDE,
  laneSide,
  level,
  PLAZA_AT,
  PLAZA_TURN,
  type Spot,
} from "./jlt-plaza-plan";
import { plazaSigns } from "./jlt-plaza-signs";
import type { Point } from "./kit";

/** Kerb of the slip road, from the service lane round to the south-west. */
const SLIP: Spot[] = [
  [8.55, -15],
  [7.6, -16.1],
  [6.2, -17.6],
  [4.7, -19.2],
  [3.2, -20.7],
  [1.9, -21.9],
  [0.5, -22.8],
  [-1, -23.5],
  [-2.5, -24.1],
  [-4.2, -24.6],
  [-6.8, -25.1],
  [-9.4, -25.7],
  [-12.2, -26.4],
  [-20, -27.6],
  [-29, -30.2],
  [-36, -33.3],
  [-38.6, -31.8],
  [-41.5, -30.1],
  [-44.5, -28.9],
  [-50, -27.7],
  [-62.3, -26.3],
];
/** Where the map has it: up to there the asphalt is ours. */
const MAPPED: Spot[] = [
  [9.3, -15.4],
  [8.4, -17.6],
  [6.5, -20.3],
  [3.7, -23.7],
  [-0.1, -27.2],
  [-3.8, -29.2],
  [-7.6, -30.6],
  [-13.3, -31.6],
  [-24, -32.6],
  [-35.8, -33.6],
];
/** Where the slabs end and small blocks go on to the kerb. */
const INNER: Spot[] = [
  [7.6, -14.7],
  [6.2, -15.5],
  [4.6, -16.5],
  [2.8, -18.2],
  [1.3, -19.6],
  [-0.1, -20.4],
  [-1.8, -21.4],
  [-3.3, -22],
  [-5.3, -22.8],
  [-8.6, -23.6],
  [-10.05, -24],
];
const SHOULDER: Spot[] = [
  [laneSide(56), 56],
  [laneSide(46), 46],
  [laneSide(35.3), 35.3],
];
const LANE: Spot[] = [
  [laneSide(29.4), 29.4],
  [laneSide(24.5), 24.5],
  [laneSide(12), 12],
  [laneSide(0), 0],
  [laneSide(-14), -14],
];

/** The path of gravel through the beds, right side first. */
const PATH_RIGHT: Spot[] = [
  [-7.12, 25.25],
  [-7.1, 23.3],
  [-6.92, 20.5],
  [-6.6, 17.6],
  [-6.15, 15.2],
  [-5.5, 12.6],
  [-4.6, 10.3],
  [-3.45, 8.5],
];
const PATH_LEFT: Spot[] = [
  [-10.6, 1.3],
  [-8.65, 4.4],
  [-8, 6.9],
  [-7.35, 9.5],
  [-7.5, 13],
  [-7.9, 17],
  [-8.08, 21],
  [-8.2, 23.6],
  [-8.58, 25.4],
];
const PATH_HEDGE: Spot[] = [
  [-3.45, 3.3],
  [-4.5, 2.3],
  [-5.55, 0.95],
  [-6.3, -0.25],
  [-7.1, -1.7],
  [-7.75, -3.1],
  [-8.6, -4.3],
  [-9.5, -5],
];
const PATH_DRY: Spot[] = [
  [-10.05, -5.1],
  [-10.2, -1.8],
  [-10.35, 0.6],
  [-10.6, 1.3],
];

/** Raised islands in the car park. */
const PALMS: Spot[] = [
  [-26.4, -3.95],
  [-26.4, -5.1],
  [-26.75, -6],
  [-27.35, -6.9],
  [-28.15, -7.7],
  [-29.2, -8.4],
  [-30.6, -9],
  [-33, -9.6],
  [-35.3, -9.95],
  [-36.7, -9.6],
  [-36.6, -8.7],
  [-34.6, -6.2],
  [-31.7, -3.95],
];
const FRONT: Spot[] = [
  [-31.2, -3.3],
  [-31.2, 7],
  [-27.4, 7.2],
  [-26.9, 7.8],
  [-27.4, 9.8],
  [-31.6, 10.6],
  [-34.2, 10.8],
  [-34.2, 18.9],
  [-48.6, 18.9],
  [-48.6, -9.5],
  [-42.2, -9.8],
  [-40.5, -8.9],
  [-39.1, -7.6],
  [-37.5, -5.7],
  [-36.3, -4],
  [-34.6, -3.3],
];
/** Where one walks from the beds to the shop, level with the lane. */
const NOSE: Spot[] = [
  [-14.55, -5.65],
  [-19.4, -6.3],
  [-21.3, -6.5],
  [-21.85, -6.85],
  [-22.15, -7.5],
  [-22.45, -8.5],
  [-22.75, -10.4],
  [-19.5, -11.1],
  [-16.9, -9.55],
  [-14.6, -9.05],
];
const WEST: Spot[] = [
  [-52, -5],
  [-51.6, 21],
  [-54.6, 24.6],
  [-58.2, 21.5],
  [-58.4, -5],
];

const NORTH: Spot[] = [
  [-39.2, 26],
  [-37, 25.7],
  [-30.8, 25.9],
  [-27.4, 26.1],
  [-26.4, 26.8],
  [-25.7, 28.5],
  [-24.9, 30.1],
  [-23.7, 32],
  [-22, 33.6],
  [-21.2, 35],
  [-21.7, 36.1],
  [-23.2, 36.6],
  [-36.4, 37],
  [-38.2, 35.6],
  [-39.2, 33.4],
];

/** A bush stands at the end of the bays, before the wall of the deck. */
const LAST: Spot[] = [
  [-59.3, -13.7],
  [-59.3, -18.3],
  [-61.9, -18.3],
  [-61.9, -13.7],
];

/** Paved strip between the service lane and the street, both its sides. */
const STRIP_NEAR: Spot[] = [
  [22.3, -75],
  [19.8, -56.7],
  [17, -33.9],
  [14.25, -11],
  [12.9, 0],
  [11.45, 11.9],
  [9.92, 24.5],
  [10.55, 34.9],
  [11.2, 45],
  [11.6, 50],
];
const STRIP_FAR: Spot[] = [
  [12.4, 50],
  [12.65, 45],
  [12.95, 34.9],
  [13.85, 24.5],
  [14.95, 11.9],
  [16.15, 0],
  [17.45, -11],
  [20.55, -33.9],
  [24.15, -56.7],
  [27.3, -75],
];

function ground() {
  const g = new GroundSheet();
  const slip = curve(SLIP.slice(0, 15), 1.6);
  const street: Spot[] = [...LANE, ...slip, ...SLIP.slice(15)];
  // Soil lies under everything, a little lower: it is what the beds show.
  g.lay(
    [
      [-16.5, 56],
      ...SHOULDER,
      ...street,
      [-62.3, 20],
      [-60.4, 23.2],
      [-56.2, 25.9],
      [-50, 29.8],
      [-45.4, 33.2],
      [-41.8, 41.9],
      [-39.8, 52],
      [-16.5, 51.6],
    ],
    "soil",
    -0.035,
    undefined,
    3,
  );
  // The slip road is wider than on the map; its asphalt lies below the kerbs.
  g.lay([...slip, ...[...MAPPED].reverse()], "asphalt", -0.1, undefined, 3);

  // Plaza with its corner between the beds.
  const inner = curve(INNER, 1.6);
  g.lay(
    [
      [-3.45, 23.85],
      [-3.45, -3.15],
      [-6.75, -3.15],
      [-6.75, -13.35],
      [-10.05, -13.35],
      ...[...inner].reverse(),
      [5.1, -15.15],
      [3.45, -14.2],
      [3.45, 23.85],
    ],
    "slabs",
  );
  // A last row of dark pavers, then blocks run level into the way in.
  g.strip(
    [
      [-3.45, 23.85],
      [3.45, 23.85],
    ],
    "border",
    [-0.3, 0],
  );
  // Blocks between the slabs and the kerbs of the streets.
  g.lay(
    [
      ...[...inner].reverse(),
      [5.1, -15.15],
      [laneSide(-14), -14],
      ...slip.filter(([b]) => b > -10.3),
    ],
    "walk",
  );
  g.strip(LANE.slice(2), "walk", [0, 0.62], 0);
  g.strip(
    [...slip.filter(([b]) => b < -10.3), ...SLIP.slice(15)],
    "walk",
    [0.14, 1.3],
  );
  g.lay(
    [
      [-20.52, 27.2],
      [-20.52, 19.5],
      [-19.7, 19.4],
      [-19.7, 24.6],
      [-19.9, 27.2],
      [-18.8, 28.45],
      [-14.85, 28.6],
      [-13.6, 27.6],
      [-13.3, 26.1],
      [-10.6, 25.95],
      [-8.72, 25.55],
      [-8.6, 25.44],
      [-7.1, 25.29],
      [-6.1, 25.3],
      [-6.05, 26.1],
      [-3.45, 26.1],
      [-3.45, 24.15],
      [3.45, 24.15],
      [3.45, 22.75],
      [laneSide(22.75), 22.75],
      [laneSide(29.4), 29.4],
      [-18.7, 29.4],
      [-20.05, 28.7],
    ],
    "walk",
  );

  // The way in itself; a flush kerb divides it from the paving, white and black
  // by turns where one must not stop.
  g.lay(
    [
      [-7.05, 29.42],
      [laneSide(29.4), 29.42],
      [laneSide(35.2), 35.2],
      [-7.95, 35.2],
    ],
    "entry",
    0.012,
  );
  g.stroke(
    [
      [-7.05, 29.45],
      [-7.95, 35.15],
    ],
    0.3,
    "concrete",
    0.024,
  );
  for (let i = 0; i < 4; i++)
    g.stroke(
      [
        [-14.45 + i * 1.98, 29.02],
        [-13.45 + i * 1.98, 29.02],
      ],
      0.15,
      "white",
      0.013,
    );

  // Gravel and its edging stones.
  const [right, left] = [curve(PATH_RIGHT), curve(PATH_LEFT)];
  const [hedge, dry] = [curve(PATH_HEDGE), curve(PATH_DRY)];
  g.lay(
    [...right, ...hedge, ...dry, ...left.slice(1)],
    "gravel",
    -0.004,
    undefined,
    1.6,
  );
  g.kerb(right, 0.1, 0.035);
  g.kerb([...dry, ...left.slice(1)].reverse(), 0.1, 0.035);

  // Car park.
  g.lay(CAR_PARK, "blocks", 0, undefined, 3);
  g.kerb(
    [
      [-11.15, 1.05],
      [-11.15, -5.2],
      [-14.4, -5.5],
    ],
    0.12,
    0.05,
  );
  g.kerb(
    [
      [-20.5, 19.4],
      [-14.3, 18.6],
      [-14.3, 1.4],
      [-11.15, 1.05],
    ],
    0.15,
    0.13,
  );
  for (const island of [PALMS, FRONT, WEST, NORTH, LAST]) raised(g, island);
  g.lay(NOSE, "walk", 0.012);
  g.kerb(NOSE.slice(1, 5).reverse(), 0.15, 0.09, "painted");
  g.kerb(
    [
      [-14.5, -9.05],
      [-14.45, -5.6],
    ],
    0.12,
    0.09,
  );
  // A footpath behind the bays, along the slip road.
  g.lay(
    [
      [-10.9, -23.6],
      [-10.9, -25.1],
      [-62.3, -25.1],
      [-62.3, -23.6],
    ],
    "walk",
    0.012,
    undefined,
    3,
  );
  g.kerb(
    [
      [-19.2, -11.1],
      [-19.6, -12.1],
      [-20.3, -16.4],
      [-19.9, -18.7],
      [-62.3, -18.7],
    ],
    0.15,
    0.13,
    "painted",
  );

  // The lane round the cluster reaches the wall of the parking deck.
  g.lay(
    [
      [-67.7, -31.2],
      [-67.7, 20.8],
      [-73, 20.8],
      [-73, -31.2],
    ],
    "blocks",
    -0.13,
    undefined,
    6,
  );

  // The far side of the way in: its kerb is painted where the road bends.
  const far = curve(FAR_SIDE, 1);
  g.kerb([...far.filter(([b]) => b < -8)].reverse(), 0.15, 0.13, "painted");
  // It drops where people cross.
  g.kerb([...far.filter(([b]) => b > -9.05 && b < -4.4)].reverse(), 0.15, 0.12);
  g.kerb([...far.filter(([b]) => b > -1.2)].reverse(), 0.15, 0.12);
  g.lay(
    [
      ...far.map(([b, a]): Spot => [b - 0.14, a + 0.1]).slice(1),
      [-12.2, 41.4],
      [-9.8, 40],
      [-9.1, 39.1],
      [-6.6, 38.6],
      [-6.6, 39.2],
      [laneSide(39.2), 39.2],
      [laneSide(35.4), 35.4],
    ],
    "walk",
    0.03,
  );
  g.lay(
    [
      [laneSide(39.2) - 0.56, 39.2],
      [laneSide(56) - 0.56, 56],
      [-6.6, 56],
      [-6.6, 39.2],
    ],
    "slabs",
    0.02,
  );
  g.strip([...SHOULDER], "walk", [0, 0.55], 0.012);
  g.lay(
    curve(
      [
        [-9.6, 40.2],
        [-9.1, 39.2],
        [-7.8, 38.8],
        [-6.9, 39.3],
        [-6.7, 40.6],
        [-6.8, 43.2],
        [-7.6, 43.4],
        [-8.7, 42.4],
        [-9.6, 40.2],
      ],
      0.5,
    ).slice(1),
    "gravel",
    0.044,
  );
  // Bays of reddish blocks before the garage.
  g.lay(
    [
      [-16.6, 41.9],
      [-36, 42.2],
      [-36, 47.4],
      [-16.6, 47.1],
    ],
    "red",
    0.012,
    undefined,
    4,
  );

  // Kerbs of the streets themselves; the road lies on their left.
  g.kerb(LANE, 0.15, 0.012);
  g.kerb(slip, 0.15, 0.012);
  g.kerb(SLIP.slice(14), 0.15, 0.012);
  g.kerb(SHOULDER, 0.15, 0.012);
  g.lay([...STRIP_NEAR, ...STRIP_FAR], "pale", 0, undefined, 4);
  // Yellow lines on both sides of the service lane, whose asphalt lies lower.
  for (const side of [LANE, STRIP_NEAR])
    g.strip(side, "yellow", [-0.34, -0.22], -0.085);
  g.kerb(STRIP_NEAR, 0.18, 0.012);
  g.kerb(STRIP_FAR, 0.18, 0.012);
  plazaMarks(g);
  return g.build();
}

/** An island: kerb all round, painted, and blocks on top. */
function raised(g: GroundSheet, island: Spot[]) {
  const line = curve([...island, island[0]], 0.8).slice(0, -1);
  const sum = line.reduce((v, [b, a], i) => {
    const [d, c] = line[(i + 1) % line.length];
    return v + b * c - d * a;
  }, 0);
  // The road has to lie on the left: clockwise as seen from above.
  if (sum > 0) line.reverse();
  g.kerb(line, 0.15, 0.13, "painted", true);
  g.lay(line, "walk", 0.115);
}

const STEEL = metal("#a9a8a4");
const POST = metal("#5d5f5e");

/** Steel posts cut at a slant, with a ring on the paving. */
function bollard(m: Model, [b, a]: Spot, turn = 0) {
  const y = level(b, a);
  const n = 12;
  m.sheet(
    n,
    1,
    (u, v) => {
      const t = -u * Math.PI * 2;
      const [x, z] = [Math.cos(t) * 0.112, Math.sin(t) * 0.112];
      const cut = 0.47 + (x * Math.cos(turn) + z * Math.sin(turn)) * 0.5;
      return [b + x, y + v * cut, -a + z];
    },
    STEEL,
    [0.7, 0.5],
  );
  m.plate(
    {
      y: 0,
      p: Array.from({ length: n }, (_, i): Point => {
        const t = (i / n) * Math.PI * 2;
        return [b + Math.cos(t) * 0.15, -a + Math.sin(t) * 0.15];
      }),
    },
    POST,
  );
}

/** Slim posts at the way in; a strip of yellow light runs down one side. */
function lightPost(m: Model, [b, a]: Spot, turn = 0) {
  const y = level(b, a);
  m.at(b, y, -a, turn, () => {
    m.box([0, 0, 0], [0.075, 1.08, 0.075], POST);
    m.box([0, 0.42, 0.031], [0.045, 0.6, 0.03], lamp("#ffc93d", 1));
    m.box([0, 0.42, -0.031], [0.045, 0.6, 0.03], lamp("#ffc93d", 1));
    m.box([0, 0, 0], [0.15, 0.012, 0.15], POST);
  });
}

function furniture(m: Model) {
  m.fine = true;
  // At the crossing of the slip road, and on both sides of the way in.
  for (const s of [
    [0.95, -21.75],
    [-0.35, -21.75],
    [-1.5, -22.4],
    [-2.62, -23.5],
  ] as Spot[])
    bollard(m, s, 0.6);
  for (const s of [
    [-3.4, 28],
    [-2.25, 28.1],
    [-4.9, 35.95],
    [-3.5, 35.75],
  ] as Spot[])
    bollard(m, s, 0.6);
  for (const s of [
    [-8.6, 28.5],
    [-12.5, 28.35],
    [-19.8, 28.5],
    [-19.8, 25.5],
    [-9, 36.1],
    [-12.8, 36.4],
    [-14.4, 38.4],
  ] as Spot[])
    lightPost(m, s);
  // Thin posts keep cars off the wall of the parking deck.
  for (let a = -30; a < 20; a += 1.05) {
    const y = level(-68.7, a) - 0.13;
    m.bar(
      [
        [-68.7, y, -a],
        [-68.7, y + 1, -a],
      ],
      0.032,
      paint("#8a6a62"),
      5,
    );
  }
  // Stops of black rubber in the bays before the restaurant.
  for (let i = 0; i < 4; i++) {
    const [b, a] = [-30.4, -2.5 + i * 2.67];
    m.box([b, level(b, a), -a], [0.15, 0.1, 1.7], paint("#1b1b1c"));
  }
  m.fine = false;
}

export function jltPlaza() {
  const m = new Model(90);
  furniture(m);
  const green = plazaGarden(m);
  const signs = plazaSigns(m);
  const group: THREE.Group = m.build();
  group.add(ground(), ...green, ...signs);
  group.rotation.y = PLAZA_TURN;
  return group;
}

export const jltPlazaParts = [
  { name: "Cluster M plaza", at: PLAZA_AT, build: jltPlaza },
];
