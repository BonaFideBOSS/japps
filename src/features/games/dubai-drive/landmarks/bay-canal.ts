// The canal front of Business Bay: pontoons of the marina below The Lana, the
// moorings with floating houses by 15 Northside, and the water bus stations.
// Heights are metres above the water. Outlines from OpenStreetMap (ODbL).
import * as THREE from "three";
import { spot } from "./bay-kit";
import { facade, lamp, louvres, Model, metal, paint, rect } from "./coat";
import { Faces } from "./jlt-kit";
import { adopt, type Point } from "./kit";

/** World metres of the middle of the site. */
const SITE: Point = [-300, 1250];

type Line = Point[];
/** Middle lines of the floating decks with their widths. */
const DECKS: [number, Line][] = [
  // Marina by The Lana: a walk along the quay with six fingers.
  [
    3.4,
    [
      [1484, -259],
      [1474, -238],
      [1498, -229],
      [1524, -222],
      [1553, -220],
      [1580, -223],
      [1606, -230],
      [1632, -240],
      [1660, -257],
      [1676, -270],
    ],
  ],
  [
    2.6,
    [
      [1482, -260],
      [1501, -286],
      [1532, -322],
    ],
  ],
  [
    2.4,
    [
      [1587, -225],
      [1569, -334],
    ],
  ],
  [
    2.4,
    [
      [1661, -258],
      [1624, -329],
      [1614, -324],
    ],
  ],
  // Moorings along the east bank by 15 Northside.
  [
    3.2,
    [
      [1453, -222],
      [1439, -187],
      [1429, -153],
      [1424, -125],
      [1420, -85],
      [1417, -69],
      [1399, -35],
      [1388, -8],
      [1375, 27],
    ],
  ],
  [
    2.4,
    [
      [1424, -127],
      [1456, -125],
    ],
  ],
  [
    2.6,
    [
      [1384, 4],
      [1413, 17],
    ],
  ],
  // Water bus stations.
  [
    5.5,
    [
      [-1144, 271],
      [-1111, 286],
    ],
  ],
  [
    6,
    [
      [-73, 373],
      [-53, 350],
    ],
  ],
  [
    5.5,
    [
      [1326, -211],
      [1338, -210],
    ],
  ],
];
/** Gangways from the quay down to a deck. */
const RAMPS: [Point, Point][] = [
  [
    [1465, -124],
    [1455, -125],
  ],
  [
    [1420, 20],
    [1411, 16],
  ],
  [
    [1676, -270],
    [1690, -262],
  ],
  [
    [-51.8, 390.4],
    [-66, 372],
  ],
  [
    [1341.7, -236.5],
    [1337.5, -211],
  ],
  [
    [-1128, 262],
    [-1130, 276],
  ],
];
/** Floating houses: place and turn, bows towards the canal. */
const HOUSES: [number, number, number][] = [
  [1455, -196, -1.86],
  [1446, -166, -1.84],
  [1441, -143, -1.76],
  [1440, -104, -1.66],
  [1438, -80, -1.66],
  [1428, -52, -2.02],
  [1415, -24, -2.06],
];
const LEVEL = 0.55;
const QUAY = 2.4;

function deck(m: Model, wide: number, line: Line, boards: Faces, edge: Faces) {
  let run = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d: Point = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const n: Point = [(-d[1] * wide) / 2, (d[0] * wide) / 2];
    // Overlap a little at bends.
    const e = i > 1 ? wide * 0.3 : 0;
    const s: Point = [a[0] - d[0] * e, a[1] - d[1] * e];
    const c: Point[] = [
      [s[0] - n[0], s[1] - n[1]],
      [s[0] + n[0], s[1] + n[1]],
      [b[0] + n[0], b[1] + n[1]],
      [b[0] - n[0], b[1] - n[1]],
    ];
    boards.quad(
      [c[0][0], LEVEL, c[0][1]],
      [c[1][0], LEVEL, c[1][1]],
      [c[2][0], LEVEL, c[2][1]],
      [c[3][0], LEVEL, c[3][1]],
    );
    for (const [p, q] of [
      [c[1], c[2]],
      [c[3], c[0]],
    ])
      edge.quad(
        [p[0], -0.4, p[1]],
        [q[0], -0.4, q[1]],
        [q[0], LEVEL + 0.08, q[1]],
        [p[0], LEVEL + 0.08, p[1]],
      );
    // Steel piles that hold the deck, white caps on top.
    for (let k = 9 - (run % 18); k < l; k += 18) {
      const x = a[0] + d[0] * k + n[0] * 1.15;
      const z = a[1] + d[1] * k + n[1] * 1.15;
      m.bar(
        [
          [x, -1.5, z],
          [x, 2.9, z],
        ],
        0.2,
        metal("#5d6468"),
        8,
      );
      m.bar(
        [
          [x, 2.9, z],
          [x, 3.2, z],
        ],
        0.24,
        paint("#d8d9d6"),
        8,
        0.05,
      );
      const [px, pz] = [
        a[0] + d[0] * (k + 6) - n[0] * 0.75,
        a[1] + d[1] * (k + 6) - n[1] * 0.75,
      ];
      if (k + 6 < l) {
        m.box([px, LEVEL, pz], [0.28, 1, 0.28], paint("#d3d5d3"));
        m.box([px, LEVEL + 1, pz], [0.3, 0.12, 0.3], lamp("#dfeaff", 0.9));
      }
    }
    run += l;
  }
}

function ramp(m: Model, a: Point, b: Point) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Point = [(-(b[1] - a[1]) / l) * 0.9, ((b[0] - a[0]) / l) * 0.9];
  const f = new Faces();
  f.quad(
    [a[0] - n[0], QUAY, a[1] - n[1]],
    [a[0] + n[0], QUAY, a[1] + n[1]],
    [b[0] + n[0], LEVEL + 0.1, b[1] + n[1]],
    [b[0] - n[0], LEVEL + 0.1, b[1] - n[1]],
  );
  f.into(m, paint("#8f8a80"));
  for (const s of [1, -1])
    for (const h of [0.55, 1.1])
      m.bar(
        [
          [a[0] + n[0] * s, QUAY + h, a[1] + n[1] * s],
          [b[0] + n[0] * s, LEVEL + h, b[1] + n[1] * s],
        ],
        0.04,
        metal("#b9bec0"),
        5,
      );
}

/** Two storeys of glass and timber slats under a white roof, on a float. */
function house(m: Model, kind: number) {
  const white = paint("#d3d4d0", 0.16);
  const slats = louvres(kind % 2 ? "#6f4030" : "#8a5538", 0.14, 3, 0);
  const glass = facade("#3a3d3e", "#46616c", {
    pane: 1.9,
    storey: 3.1,
    band: 0.05,
    pier: 0.05,
    depth: 0.12,
  });
  m.solid(rect(9.6, 21), -0.7, 0.7, paint("#a8aaa8"), paint("#a48f74"));
  m.box([0, 0.7, -1], [8, 3.1, 15.4], glass);
  m.box([0, 3.8, -1.4], [9.2, 0.35, 18], white);
  m.box([0, 4.15, -3], [7.2, 2.9, 10.6], glass);
  m.box([0, 7.05, -2.2], [9, 0.3, 14.6], white);
  // Timber screens on one flank below and on the other above.
  for (const [x, y, z, h, d] of [
    [4.15, 0.7, -4.4, 3.1, 8.6],
    [-4.15, 0.7, 1.4, 3.1, 7.4],
    [-3.75, 4.15, -4.6, 2.9, 7.2],
    [3.75, 4.15, -0.6, 2.9, 4.6],
  ])
    m.box([x, y, z], [0.16, h, d], slats);
  for (const x of [-4.3, 4.3])
    for (const z of [4.6, -9.6]) m.box([x, 0.7, z], [0.22, 3.1, 0.22], white);
  m.box([0, 3.72, 6.6], [7, 0.06, 0.2], lamp("#ffd9a0", 0.9));
  m.fine = true;
  for (const [y, z, w] of [
    [0.7, 10.2, 9.2],
    [4.15, 7.3, 8.8],
  ])
    for (const h of [0.5, 1.05])
      m.box([0, y + h, z], [w, 0.05, 0.05], metal("#b5babb"));
  for (const s of [-1, 1])
    for (const h of [0.5, 1.05])
      m.box([s * 4.6, 0.7 + h, 7], [0.05, 0.05, 6.4], metal("#b5babb"));
  m.fine = false;
}

/** Covered landing of the water bus: glass box, blue band, thin roof. */
function station(m: Model) {
  const blue = paint("#1f5f9a", 0.3);
  m.box(
    [0, LEVEL, 0],
    [14, 2.9, 3.6],
    facade("#c9ced0", "#5f8896", {
      pane: 1.75,
      storey: 2.9,
      band: 0.06,
      pier: 0.05,
      depth: 0.05,
    }),
  );
  m.box([0, LEVEL + 2.9, 0], [16.4, 0.34, 5.4], paint("#d6d8d7", 0.1));
  m.box([0, LEVEL + 2.62, 1.86], [14.1, 0.28, 0.1], blue);
  m.box([0, LEVEL + 2.62, -1.86], [14.1, 0.28, 0.1], blue);
  m.box([0, LEVEL + 2.86, 2.3], [13, 0.05, 0.2], lamp("#eaf2ff", 0.9));
}

/** The parts of the front that load by themselves: name and middle. */
const PARTS: [string, Point][] = [
  ["Marina at The Lana", [1573, -260]],
  ["Floating houses of Marasi Drive", [1420, -80]],
  ["Marasi water bus station", [-62, 362]],
  ["Business Bay water bus station", [-1129, 276]],
  ["Al Wajeha water bus station", [1334, -215]],
];

function pontoons(part: number) {
  const m = new Model(500);
  const [cx, cz] = PARTS[part][1];
  /** Whether something belongs to this part: it lies nearest to its middle. */
  const own = ([x, z]: Point) => {
    const far = PARTS.map(([, [a, b]]) => Math.hypot(a - x, b - z));
    return far.indexOf(Math.min(...far)) === part;
  };
  m.at(-cx, 0, -cz, 0, () => {
    const [boards, edge] = [new Faces(), new Faces()];
    for (const [wide, line] of DECKS)
      if (own(line[Math.floor(line.length / 2)]))
        deck(m, wide, line, boards, edge);
    boards.into(m, paint("#a39b8e"));
    edge.into(m, paint("#77797a"));
    for (const [a, b] of RAMPS) if (own(b)) ramp(m, a, b);
    if (part === 1)
      HOUSES.forEach(([x, z, turn], i) => {
        m.at(x, 0, z, turn, () => house(m, i));
      });
    for (const [a, b] of [
      [
        [-1144, 271],
        [-1111, 286],
      ],
      [
        [-73, 373],
        [-53, 350],
      ],
      [
        [1319, -211.5],
        [1345, -209.5],
      ],
    ] as [Point, Point][]) {
      if (!own(a)) continue;
      const { n } = spot([a, b], 1);
      m.at(
        (a[0] + b[0]) / 2,
        0,
        (a[1] + b[1]) / 2,
        Math.atan2(n[0], n[1]),
        () => station(m),
      );
    }
  });
  return m.build();
}

/** Everything that floats, placed at the height of the water. */
export function bayCanal(): [THREE.Group, number, number][] {
  return PARTS.map(([name, [x, z]], part) => {
    const group = new THREE.Group();
    group.name = name;
    group.userData.placed = true;
    group.userData.within = 1600;
    group.userData.raise = () => {
      group.position.y = 0;
      adopt(group, pontoons(part));
    };
    return [group, SITE[0] + x, SITE[1] + z];
  });
}
