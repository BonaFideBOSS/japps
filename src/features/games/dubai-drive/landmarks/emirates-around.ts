// What stands round the Mall of the Emirates: the pond, the smart bus station
// at the metro and the hotels and offices of Al Barsha across the street.
import type * as THREE from "three";
import { lamp, Model, metal, paint, paved, type Vec } from "./coat";
import { emiratesBasin } from "./emirates-around-basin";
import { PLANS } from "./emirates-around-data";
import {
  alMurad,
  citymax,
  cornerOffices,
  deyaar,
  doubleTree,
  flora,
  hiltonGarden,
  ibis,
  millennium,
  novotel,
} from "./emirates-around-hotels";
import { barshaMosque, paradeStand } from "./emirates-around-places";
import { Faces, panel } from "./jlt-kit";
import { later, type Point } from "./kit";
import { group, type Sign, type Tower, words } from "./marina-north-kit";
import { cutOut, lined, type Way } from "./passage";

/** World position of the origin of all plans, the middle of the mall. */
const MALL: Point = [-7450, 8780];

/** Wall of a ground floor that stands back behind a lane. */
const FOOT_WALL = paved("#8a7e6f", 2, 1.1);

interface Place {
  name: string;
  /** World position. */
  at: Point;
  build: () => THREE.Group;
  /** Stands at heights above the sea instead of on the ground of the map. */
  placed?: boolean;
  /** Metres within which it is worth building. */
  within?: number;
}

const towers = (
  name: string,
  [x, z]: Point,
  list: Tower[],
  /** Lanes under their edges, with the plans of the houses above. */
  lanes: [Way, Point[][]][] = [],
): Place => ({
  name,
  at: [MALL[0] + x, MALL[1] + z],
  build: () =>
    cutOut(
      group([x, z], 420, (m, signs) => {
        const names: Sign[] = [];
        for (const tower of list) tower(m, names);
        for (const [way, plans] of lanes)
          for (const plan of plans) lined(m, plan, way, FOOT_WALL);
        signs.push(...names.map((n) => words(...n)));
      }),
      lanes.map(([way]) => ({
        ...way,
        line: way.line.map(([u, v]): Point => [u - x, v - z]),
      })),
      { whole: true },
    ),
});

/**
 * Smart bus station of May 2026: a shell of grey aluminium, 21 by 7 m, that
 * opens in a white funnel with folded glass towards the bays.
 */
function busStation() {
  const m = new Model(300);
  const signs: THREE.Object3D[] = [];
  const shell = metal("#a9a8ad");
  const [l, r, back] = [-10.5, 10.5, -3.6];
  /** Front edge of the shell at its foot and at its roof, folded once. */
  const foot: Point[] = [
    [l, 1.6],
    [1.5, 3.7],
    [r, 1.9],
  ];
  const crown: [number, number, number][] = [
    [l - 0.5, 4.3, 2.4],
    [1.5, 5.4, 5],
    [r + 0.5, 5, 2.9],
  ];
  const f = new Faces();
  const v = ([x, z]: Point, y: number): Vec => [x, y, z];
  // Back and sides, then the roof that rises to the fold.
  f.quad(v([r, back], 0), v([l, back], 0), [l, 4, back], [r, 4.4, back]);
  f.quad(v([l, back], 0), v(foot[0], 0), crown[0], [l, 4, back]);
  f.quad(v(foot[2], 0), v([r, back], 0), [r, 4.4, back], crown[2]);
  f.quad([l, 4, back], crown[0], crown[1], [1.5, 4.6, back]);
  f.quad([1.5, 4.6, back], crown[1], crown[2], [r, 4.4, back]);
  f.into(m, shell);
  // Funnel: from the edge of the shell back to the glass.
  const glassAt: Point[] = [
    [l + 1.3, 0.4],
    [1.5, 1.9],
    [r - 1.2, 0.6],
  ];
  const head = [3.05, 3.4, 3.2];
  const w = new Faces();
  for (const i of [0, 1])
    w.quad(
      [glassAt[i][0], head[i], glassAt[i][1]],
      [glassAt[i + 1][0], head[i + 1], glassAt[i + 1][1]],
      crown[i + 1],
      crown[i],
    );
  w.quad(
    v(foot[0], 0),
    v(glassAt[0], 0),
    [glassAt[0][0], head[0], glassAt[0][1]],
    crown[0],
  );
  w.quad(v(glassAt[2], 0), v(foot[2], 0), crown[2], [
    glassAt[2][0],
    head[2],
    glassAt[2][1],
  ]);
  w.into(m, paint("#dcd9dc", 0.35));
  // A white room behind the glass, bright day and night.
  const room = new Faces();
  room.quad(
    [l + 0.6, 0.1, back + 0.5],
    [r - 0.6, 0.1, back + 0.5],
    [r - 0.6, 3.4, back + 0.5],
    [l + 0.6, 3.4, back + 0.5],
  );
  room.into(m, lamp("#74878d", 0.85));
  m.plate(
    {
      y: 0.1,
      p: [
        [l + 0.4, back + 0.4],
        [r - 0.4, back + 0.4],
        ...[...glassAt].reverse(),
      ],
    },
    paved("#c9d0cf", 1.2, 1.2, 0.5),
  );
  m.plate(
    {
      y: 0.05,
      p: [
        [l - 1.2, back - 0.8],
        [r + 1.2, back - 0.8],
        [r + 2, 5],
        [1.5, 7],
        [l - 2, 5],
      ],
    },
    paved("#a4665a", 0.4, 0.2),
  );
  panel(m, l + 3, l + 13, 0.6, 3, back + 0.56, lamp("#17325c", 0.9));
  m.fine = true;
  // Panes, frames and seats.
  const bars = new Faces();
  for (const i of [0, 1]) {
    const [a, b] = [glassAt[i], glassAt[i + 1]];
    const n = i ? 5 : 8;
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      m.box(
        [x, 0.1, z],
        [0.05, head[i] + (head[i + 1] - head[i]) * t - 0.1, 0.09],
        metal("#3a3f43"),
      );
    }
    bars.quad(
      [a[0], 0.1, a[1]],
      [b[0], 0.1, b[1]],
      [b[0], 0.35, b[1]],
      [a[0], 0.35, a[1]],
    );
  }
  bars.into(m, metal("#4a5054"));
  for (const x of [-5.5, -2.6, 0.4])
    m.box([x, 0.1, -1.4], [2.3, 0.75, 0.8], paint("#9a9186"));
  for (const x of [-8, 4.6])
    m.box([x, 0.1, -1.2], [2.6, 0.9, 0.7], paint("#c9c6bf"));
  m.box([7.6, 0.1, -2.4], [1.1, 2.1, 0.8], lamp("#2a59a8", 0.5));
  m.fine = false;
  m.bar(
    [
      [5.5, 4.6, 0],
      [5.5, 9.4, 0],
    ],
    0.05,
    metal("#dadcdd"),
    6,
  );
  m.box([6.6, 8, 0], [2.1, 0.42, 0.03], paint("#1f1f20"));
  m.box([6.6, 8.42, 0], [2.1, 0.42, 0.03], paint("#f0f0ee"));
  m.box([6.6, 8.84, 0], [2.1, 0.42, 0.03], paint("#1c8a45"));
  m.box([5.8, 8, 0.01], [0.5, 1.26, 0.04], paint("#c4262d"));
  signs.push(
    words(
      "Mall of the Emirates Smart Bus Station",
      6.2,
      "#f4f4f4",
      { x: 5.4, z: 1.45, turn: 0.13, w: 8, heading: 0 },
      0,
      2.9,
      0.15,
      160,
    ),
  );
  const all = m.build();
  all.add(...signs);
  return all;
}

function turnedBy(group: THREE.Group, turn: number) {
  group.rotation.y = turn;
  return group;
}

/** Height limit over the bridge to the car parks, just before the viaduct. */
function heightLimit() {
  const m = new Model(500);
  const grey = metal("#c3c7c9");
  const half = 6.7;
  const arch = [-1, 1].flatMap((s): Vec[][] => [
    [
      [s * half, -0.6, 0],
      [s * half, 4.6, 0],
      [s * (half - 0.35), 5.5, 0],
      [s * (half - 1.3), 5.95, 0],
      [0, 6, 0],
    ],
  ]);
  for (const leg of arch) m.bar(leg, 0.17, grey, 8);
  m.box([0, 5.15, 0.2], [7.4, 1.5, 0.14], paint("#eef0f0", 0.4));
  m.box([0, 5.25, 0.28], [7.1, 1.3, 0.02], paint("#2a4f9e", 0.4));
  for (const x of [-2.2, 0, 2.2])
    m.box([x, 5.5, 0.31], [1.6, 0.22, 0.02], paint("#f2f4f4", 0.7));
  for (const x of [-2.4, 0, 2.4])
    m.box([x, 5.85, 0.31], [1.2, 0.16, 0.02], paint("#f2f4f4", 0.7));
  return m.build();
}

const BASIN: Point = [215, -290];
/** The bus station looks over the bays to the mall. */
const BUSES: Point = [-126.5, -250.5];

const PLACES: Place[] = [
  {
    name: "Mall of the Emirates Basin",
    at: [MALL[0] + BASIN[0], MALL[1] + BASIN[1]],
    build: () => emiratesBasin(BASIN),
    placed: true,
    within: 5000,
  },
  {
    name: "Mall of the Emirates smart bus station",
    at: [MALL[0] + BUSES[0], MALL[1] + BUSES[1]],
    build: () => turnedBy(busStation(), 0.612),
    within: 1500,
  },
  towers(
    "Hotels on Mall Avenue",
    [-435, 165],
    [novotel, ibis, hiltonGarden],
    [
      [
        {
          line: [
            [-386, 141.6],
            [-478, 214.2],
          ],
          half: 3.05,
          high: 4.55,
        },
        [PLANS.novotel, PLANS.ibis],
      ],
    ],
  ),
  towers(
    "Offices beside Mall Avenue",
    [-400, 95],
    [flora, deyaar, cornerOffices],
  ),
  towers(
    "Millennium Al Barsha",
    [-451, 328],
    [millennium],
    (
      [
        [
          [-446, 396.9],
          [-512.5, 312.9],
        ],
        [
          [-461, 272.4],
          [-395, 357.5],
        ],
      ] as Point[][]
    ).map((line) => [{ line, half: 3.05, high: 5.1 }, [PLANS.millennium]]),
  ),
  towers("DoubleTree Al Barsha", [52, 343], [doubleTree]),
  towers("Citymax at the mall", [345, 280], [citymax]),
  towers("Al Murad Towers", [81, 478], [alMurad]),
  {
    name: "Height limit on the car park bridge",
    at: [MALL[0] - 443.7, MALL[1] - 81.8],
    build: () => {
      const all = turnedBy(heightLimit(), -2.486);
      // The deck lies seven metres above the ground here.
      for (const part of all.children) part.position.y = 7.05;
      return all;
    },
    within: 1500,
  },
  {
    name: "Al Salam Mosque",
    at: [MALL[0] + 502, MALL[1] + 1134],
    build: () => turnedBy(barshaMosque(), -1.306),
  },
  {
    name: "Police academy stand",
    at: [MALL[0] - 724, MALL[1] - 795],
    build: () => turnedBy(paradeStand(), 0.14),
    within: 2500,
  },
];

/** Every place as an empty group that is filled when somebody comes near. */
export const emiratesAround = () =>
  PLACES.map(({ name, at, build, placed, within }): [THREE.Group, ...Point] => {
    const group = later(build);
    group.name = name;
    if (within) group.userData.within = within;
    if (placed) {
      const { raise } = group.userData;
      group.userData.placed = true;
      group.userData.raise = () => {
        group.position.y = 0;
        raise();
      };
    }
    return [group, ...at];
  });
