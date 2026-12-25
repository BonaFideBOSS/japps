// Where each place and each piece of art stands along the banks.
import * as THREE from "three";
import { Model } from "./coat";
import type { Point } from "./kit";
import {
  AFLOAT,
  afloat,
  BUOY,
  berthLights,
  buoy,
  charterDeck,
  KIOSK,
} from "./marina-walk-afloat";
import {
  anchor,
  dolphinArch,
  flowerPots,
  jellyfish,
  marinaSign,
  ribsOfStone,
  roundTrees,
  seaState,
  smartColumn,
} from "./marina-walk-art";
import { northShops } from "./marina-walk-cafes";
import { POCKETS } from "./marina-walk-data";
import {
  blueArches,
  bluePalm,
  climbBoard,
  darkDisplay,
  displayHouse,
  facets,
  goldenGate,
  gullColumn,
  hedgeLetters,
  shellGate,
} from "./marina-walk-gallery";
import {
  cubeTrees,
  GARDEN,
  garden,
  grates,
  LENS,
  lens,
} from "./marina-walk-garden";
import { LEVEL, type Quay } from "./marina-walk-kit";
import {
  bikeDock,
  cabin,
  kiosk,
  lawn,
  lifeRing,
  pots,
  signpost,
  TERRACES,
  terrace,
  waterStation,
} from "./marina-walk-life";
import { gym, PIER, pierWalk, playground } from "./marina-walk-play";
import { FOUNTAIN, fountainSquare, SETTS, seating } from "./marina-walk-plaza";
import { eastShops, shopsOf } from "./marina-walk-shops";
import { dress, mown } from "./marina-walk-skin";

export type Quays = { west: Quay; east: Quay };
type Bank = keyof Quays;

/** Art beside the water: bank, metres along it and inland, and what it is. */
const ART: [Bank, number, number, (m: Model) => void, turn?: number][] = [
  ["east", 1055, 1.7, marinaSign],
  ["east", 1068, 2.3, dolphinArch],
  ["east", 2281, 2.7, anchor],
  ["east", 841, 9.4, ribsOfStone, 0.5],
  ["east", 3630, 2, flowerPots],
  ["east", 1240, 2.5, shellGate],
  ["east", 1236.4, 1.6, climbBoard],
  ["east", 1190, 2.2, blueArches, 1.2],
  ["east", 1071.6, 2, climbBoard],
  ["east", 1049.6, 1.7, climbBoard],
  ["west", 507, 4.4, jellyfish],
  ["east", 1124, 3, kiosk],
  ["east", 2230, 6.6, kiosk],
  ["west", 1235, 6.6, kiosk],
  ["east", 2995, 3.4, (m) => cabin(m, 11)],
];

/** Stands models along the banks; each keeps its own distance of sight. */
function along(
  quays: Quays,
  list: {
    bank: Bank;
    s: number;
    d: number;
    build: (m: Model) => void;
    turn?: number;
    reach?: number;
  }[],
) {
  const group = new THREE.Group();
  for (const { bank, s, d, build, turn = 0, reach = 700 } of list) {
    const f = quays[bank].at(s);
    const l = Math.hypot(...f.left) || 1;
    const m = new Model(reach);
    m.fine = true;
    build(m);
    const made = m.build();
    made.position.set(
      f.x + (f.left[0] / l) * d,
      LEVEL + f.rise[d > 8 ? 2 : 0],
      f.z + (f.left[1] / l) * d,
    );
    // Local z looks at whoever walks past.
    made.rotation.y = Math.atan2(f.left[0], f.left[1]) + turn;
    group.add(made);
  }
  return group;
}

export interface Part {
  name: string;
  /** Metres from the middle of the site. */
  at: Point;
  build: () => THREE.Group;
  /** Metres within which it is worth building. */
  within?: number;
  /** Leaves memory again when the viewer goes. */
  passing?: boolean;
}

/** A group whose children stand where `at` says, seen from there. */
function shifted(group: THREE.Group, at: Point) {
  for (const o of group.children) {
    o.position.x -= at[0];
    o.position.z -= at[1];
  }
  return dress(group);
}

export const art = (quays: Quays): Part[] =>
  ART.map(([bank, s, d, build, turn]) => {
    const { x, z } = quays[bank].at(s);
    const at: Point = [x, z];
    return {
      name: "Art on Marina Walk",
      at,
      within: 1200,
      passing: true,
      build: () => shifted(along(quays, [{ bank, s, d, build, turn }]), at),
    };
  });

export const restaurants = (quays: Quays): Part[] =>
  TERRACES.map((place) => {
    const [bank, s] = place;
    const { x, z } = quays[bank].at(s);
    const at: Point = [x, z];
    return {
      name: "Terrace on Marina Walk",
      at,
      within: 800,
      passing: true,
      build: () => dress(terrace(quays[bank], place, at)),
    };
  });

/** Shops and restaurants by name, each stretch with parts of the street kit. */
export const named = (quays: Quays): Part[] =>
  [...eastShops, ...northShops].map(([mid, build]) => {
    const { x, z } = quays.east.at(mid);
    return {
      name: "Restaurants on Marina Walk",
      at: [x, z],
      within: 700,
      passing: true,
      build: shopsOf(quays.east, mid, build),
    };
  });

const BIKES: [Bank, number, number][] = [
  ["east", 3261, 12.4],
  ["east", 2582, 12.6],
  ["east", 1088, 11.8],
  ["east", 698, 9.6],
  ["east", 3922, 10.8],
];
const SIGNS: [Bank, number, number][] = [
  ["east", 2496, 5.2],
  ["east", 2522, 5.2],
  ["east", 2694, 5.2],
  ["east", 2866, 5.2],
  ["east", 3637, 5.2],
  ["east", 3669, 5.2],
  ["east", 930, 5.2],
  ["east", 1140, 5.2],
  ["east", 1480, 5.2],
  ["east", 1760, 5.2],
  ["east", 2080, 5.2],
  ["east", 4070, 5.2],
  ["west", 900, 5.2],
  ["west", 1420, 5.2],
  ["west", 1980, 5.2],
  ["west", 2620, 5.2],
  ["west", 3160, 5.2],
  ["west", 3560, 5.2],
];

export function fittingsBySign(quays: Quays) {
  const quarter = Math.PI / 2;
  const group = along(quays, [
    ...SIGNS.map(([bank, s, d]) => ({
      bank,
      s,
      d,
      turn: quarter,
      reach: 300,
      build: (m: Model) => {
        m.fine = true;
        signpost(m, [0, 0, 0], 0);
      },
    })),
    ...BIKES.map(([bank, s, d]) => ({
      bank,
      s,
      d,
      reach: 260,
      build: (m: Model) => {
        m.fine = true;
        bikeDock(m, [0, 0, 0], 0);
      },
    })),
  ]);
  for (const bank of ["west", "east"] as const) {
    const quay = quays[bank];
    for (let s = 75; s < quay.length; s += 104) {
      const f = quay.at(s);
      const m = new Model(170);
      m.fine = true;
      lifeRing(m, f, [f.x, f.z]);
      const made = m.build();
      made.position.set(f.x, 0, f.z);
      group.add(made);
    }
  }
  const { east, west } = quays;
  const row = (quay: Quay, from: number, to: number, d: number) => {
    const { x, z } = quay.at((from + to) / 2);
    const m = new Model(320);
    m.fine = true;
    pots(m, quay, from, to, d, [x, z]);
    const made = m.build();
    made.position.set(x, 0, z);
    group.add(made);
  };
  row(east, 3292, 3350, 12);
  row(east, 3440, 3470, 13.5);
  // Lawns of the green beside Al Sayorah Street and on the northern shore.
  for (const [quay, from, to] of [
    [west, 210, 330],
    [west, 540, 590],
    [west, 604, 760],
    [west, 4040, 4110],
    [east, 1898, 1932],
  ] as const) {
    const { x, z } = quay.at((from + to) / 2);
    const m = new Model();
    lawn(m, quay, from, to, [x, z], mown);
    const made = m.build();
    made.position.set(x, 0, z);
    group.add(made);
  }
  return dress(group);
}

const STATIONS: { at: Point; long: Point; wide: number }[] = [
  { at: [805.2, -821.7], long: [-13.8, -8.4], wide: 4.4 },
  { at: [580.5, -788.4], long: [5, -27.4], wide: 4 },
  { at: [49.1, 16.1], long: [-15.4, 8], wide: 4 },
  { at: [-463.1, 324], long: [15.2, -4.4], wide: 5.6 },
  { at: [-154, 245.8], long: [-9.9, 2.3], wide: 4.3 },
];
export function stations(quays: Quays) {
  const group = new THREE.Group();
  const edge = [quays.west, quays.east].flatMap((q) => q.span(0, q.length));
  for (const { at, long, wide } of STATIONS) {
    const l = Math.hypot(...long);
    let turn = Math.atan2(long[0] / l, long[1] / l);
    // The boarding side looks away from the nearest quay.
    const near = edge.reduce((a, b) =>
      Math.hypot(a.x - at[0], a.z - at[1]) <
      Math.hypot(b.x - at[0], b.z - at[1])
        ? a
        : b,
    );
    const out = [at[0] - near.x, at[1] - near.z];
    if (Math.cos(turn) * out[0] - Math.sin(turn) * out[1] < 0) turn += Math.PI;
    const m = new Model(260);
    waterStation(m, wide, l);
    const made = m.build();
    made.position.set(at[0], 0, at[1]);
    made.rotation.y = turn;
    group.add(made);
  }
  return dress(group);
}

const PLAYGROUNDS: Point[][] = [
  [
    [-635.1, 741.8],
    [-646.3, 754.7],
    [-652.7, 749.3],
    [-641.5, 736.3],
  ],
  [
    [-319, 220.7],
    [-324.8, 227.3],
    [-317.5, 233.7],
    [-311.7, 227.1],
  ],
  [
    [-227.8, 298],
    [-239, 311],
    [-245.3, 305.6],
    [-234.1, 292.6],
  ],
  [
    [471.4, -491.4],
    [483.9, -504],
    [476.5, -511.2],
    [464, -498.6],
  ],
  [
    [535.3, -430.4],
    [549.1, -445.1],
    [560.9, -434],
    [547, -419.4],
  ],
  [
    [-127, -19],
    [-137.5, -9.5],
    [-145.5, -18.5],
    [-135, -28],
  ],
];
const GYM: Point[] = [
  [-121, -39.5],
  [-107, -60],
  [-103, -57],
  [-102, -45],
  [-105, -30],
];

/** Pieces that stand free: name, place, turn, metres above the walk. */
const GALLERY: [string, number, number, number, (m: Model) => void, number?][] =
  [
    ["Blue palm", 850.4, -789.6, 0.4, bluePalm],
    ["Letters in the hedge", 846.2, -792.2, 2.35, hedgeLetters],
    ["Column with a gull", 856.4, -776.6, 0.7, gullColumn],
    ["Golden gate", 863, -786.4, 0.3, goldenGate, 0.03],
    ["Facets", 824.4, -830.6, 0.5, facets],
    ["Dark display", 814.4, -617.6, 1.5, darkDisplay],
    ["Display house", 827.2, -664.4, -0.78, displayHouse],
    ["Display house", 833.4, -712.6, 0.68, displayHouse],
    ["Display house", 768.4, -905.8, -1.36, displayHouse],
    ["Display house", 681.6, -932.4, 0.35, displayHouse],
  ];

/** Squares, seating steps, playgrounds and the outdoor gym. */
export function places(quays: Quays): Part[] {
  const stand = (
    name: string,
    at: Point,
    reach: number,
    y: number,
    build: (m: Model) => void,
    within = 700,
  ): Part => ({
    name,
    at,
    within,
    passing: true,
    build: () => {
      const m = new Model(reach);
      build(m);
      const made = m.build();
      made.position.y = y;
      const group = new THREE.Group();
      group.add(made);
      return dress(group);
    },
  });
  const { x, z } = quays.east.at(1331);
  const mid = quays.east.at((LENS[0] + LENS[1]) / 2);
  const island: Point = [mid.x, mid.z];
  return [
    stand(
      "Garden of Marina Walk",
      GARDEN,
      420,
      0,
      (m) => garden(m, quays.east),
      1200,
    ),
    stand("Pontoons with their cabins", AFLOAT, 420, 0, afloat, 1200),
    stand("Charter kiosk of Marina Walk", KIOSK, 420, 0, (m) =>
      m.at(0, 0, 0, Math.PI + 0.12, () => charterDeck(m)),
    ),
    stand("Buoy of Marina Walk", BUOY, 300, 0, buoy),
    stand("Lights of the berths", [-105, 215], 500, 0, (m) =>
      berthLights(m, [0, 0], [35, -45]),
    ),
    stand("Cube trees of Marina Walk", [565, -768], 420, 0, (m) =>
      cubeTrees(
        m,
        [3333, 3346, 3361, 3372, 3380, 3385].map((s): Point => {
          const f = quays.west.at(s);
          const l = Math.hypot(...f.left) / 2.5;
          return [f.x - f.left[0] / l - 565, f.z - f.left[1] / l + 768];
        }),
      ),
    ),
    stand("Hedges of Marina Walk", island, 320, 0, (m) => {
      lens(m, quays.east, island);
      m.fine = true;
      grates(m, island);
      m.fine = false;
    }),
    stand(
      "Fountain of Marina Walk",
      FOUNTAIN,
      260,
      LEVEL,
      fountainSquare,
      1500,
    ),
    ...GALLERY.map(([name, x, z, turn, build, up = 0]) =>
      stand(name, [x, z], 420, LEVEL + up, (m) => {
        m.fine = true;
        m.at(0, 0, 0, turn, () => build(m));
      }),
    ),
    stand("Terrace of Pier 7", PIER, 300, 0, pierWalk, 2000),
    stand(
      "Seating steps on Marina Walk",
      [x, z],
      200,
      0,
      (m) => seating(m, quays.east, [x, z]),
      1200,
    ),
    stand("Round shrubs of Marina Walk", [829, -780], 420, LEVEL - 0.5, (m) =>
      roundTrees(
        m,
        [874, 885, 896, 907, 918, 929].map((s): Point => {
          const f = quays.east.at(s);
          const l = Math.hypot(...f.left) / 2;
          return [f.x - f.left[0] / l - 829, f.z - f.left[1] / l + 780];
        }),
      ),
    ),
    stand("Smart column on Marina Walk", [836.6, -920.4], 420, LEVEL, (m) =>
      m.at(0, 0, 0, 2.2, () => smartColumn(m)),
    ),
    ...PLAYGROUNDS.map((ring) =>
      stand("Playground on Marina Walk", ring[0], 170, 0, (m) =>
        playground(m, ring, ring[0]),
      ),
    ),
    stand("Outdoor gym on Marina Walk", GYM[0], 170, 0, (m) =>
      gym(m, GYM, GYM[0]),
    ),
  ];
}

/** Paving on necks and in bays that lie between two stretches of the walk. */
export const pockets = (): Part[] =>
  POCKETS.map((text) => {
    const v = text.split(" ").map((n) => Number.parseInt(n, 10) / 10);
    const at: Point = [v[0], v[1]];
    const p: Point[] = [];
    for (let i = 0; i < v.length; i += 2)
      p.push([v[i] - at[0], v[i + 1] - at[1]]);
    return {
      name: "Paving of Marina Walk",
      at,
      build: () =>
        dress(new Model().plate({ y: LEVEL - 0.012, p }, SETTS).build()),
    };
  });

/** Dubai Harbour: beside the basin, metres from the middle of the site. */
export const HARBOUR: Point = [188.6, -1665.9];
export function harbour() {
  const m = new Model(900);
  // The ground of the map lies a metre above the sea here.
  m.at(0, 1.02, 0, Math.atan2(0.66, -0.75), () => seaState(m));
  return dress(m.build());
}
