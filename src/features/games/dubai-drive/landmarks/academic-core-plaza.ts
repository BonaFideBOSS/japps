// The court between the blocks of Dubai International Academic City: striped
// paving, flower towers, round seats, the food court, pergola, car park roofs.
// After photographs by its landscape architect and an aerial picture.
import * as THREE from "three";
import { fillBox, flowerTowers, Growth, sow } from "./academic-core-flowers";
import {
  area,
  band,
  CREAM,
  circle,
  DARK,
  DIM,
  dense,
  dice,
  GLASS,
  ground,
  HEDGE,
  IRON,
  inside,
  KERB,
  LAWN,
  LIGHT,
  MID,
  PALE,
  PLANKS,
  PLANT,
  pieces,
  place,
  ROOF,
  ridge,
  SAND,
  SMOKE,
  STEEL,
  stand,
  TEAL,
  WHITE,
} from "./academic-core-kit";
import {
  dome,
  fabric,
  facade,
  leaf,
  louvres,
  type Model,
  oval,
  paint,
  paved,
  rect,
  stone,
  turned,
} from "./coat";
import type { Point } from "./kit";

/** Everything green between the streets round the blocks. */
const CAMPUS: Point[] = [
  [170, -1405],
  [172, -1466],
  [190, -1470],
  [208, -1490],
  [240, -1512],
  [262, -1532],
  [300, -1550],
  [322, -1522],
  [338, -1500],
  [350, -1470],
  [348, -1440],
  [346, -1426],
  [346, -1416],
  [354, -1407],
  [372, -1386],
  [398, -1366],
  [428, -1354.5],
  [446, -1351.8],
  [554, -1350.6],
  [558, -1345],
  [557, -1262],
  [556, -1235],
  [420, -1234],
  [398, -1232],
  [346, -1213],
  [327, -1207],
  [309, -1218],
  [276, -1251],
  [250.5, -1282],
  [250.5, -1303],
  [241, -1315],
  [225, -1317],
  [180, -1350],
];
/** The paved court. */
const COURT: Point[] = [
  [247, -1412],
  [248, -1449],
  [262, -1456],
  [284, -1473],
  [300, -1472],
  [330, -1464],
  [349, -1461],
  [349, -1452],
  [344, -1425],
  [338, -1402],
  [325, -1390],
  [312, -1388],
  [305, -1380],
  [307, -1366],
  [301, -1361],
  [303, -1350],
  [310, -1337],
  [322, -1331],
  [333, -1327],
  [338, -1318],
  [343, -1312],
  [352, -1306],
  [365, -1303],
  [382, -1303],
  [431, -1297],
  [431, -1306],
  [439, -1312],
  [455, -1315],
  [480, -1315],
  [493, -1311],
  [493, -1299],
  [520, -1298],
  [533, -1291],
  [542, -1284],
  [525, -1266],
  [519, -1272],
  [512, -1283],
  [497, -1289],
  [465, -1290],
  [425, -1291],
  [404, -1286],
  [400, -1275],
  [400, -1262],
  [406, -1248],
  [406, -1232],
  [396, -1231],
  [391, -1245],
  [390, -1262],
  [378, -1279],
  [365, -1284],
  [350, -1291],
  [340, -1299],
  [325, -1310],
  [312, -1318],
  [306, -1326],
  [298, -1345],
  [290, -1358],
  [287, -1366],
  [291, -1372],
  [286, -1385],
  [275, -1390],
  [262, -1398],
];
const FORECOURT: Point[] = [
  [172, -1462],
  [194, -1476],
  [208, -1462],
  [207, -1398],
  [190, -1388],
  [169, -1404],
];
/** Flower towers: bougainvillea on round steel frames. */
const TOWERS: Point[] = [
  [266, -1444],
  [268, -1433],
  [279, -1453],
  [291, -1448],
  [288, -1460],
  [303, -1462],
  [384, -1289],
  [380, -1277],
  [393, -1279],
];
/** Trees of the central court, each in a round bed. */
const BEDS: Point[] = [
  [441, -1297],
  [447, -1299.5],
  [453, -1302],
  [459, -1304],
  [465, -1306],
  [471, -1308],
  [472, -1299.5],
  [466, -1297.5],
  [460, -1296],
  [453, -1295],
  [487, -1303],
  [492, -1296],
  [498, -1293],
  [503, -1296],
  [508, -1291],
  [513, -1294],
  [518, -1290],
  [523, -1288],
  [527, -1284],
  [523, -1281],
  [531, -1282],
  [318, -1322],
  [326, -1318],
  [344, -1303],
  [309, -1330],
  [300, -1356],
  [270, -1411],
  [277, -1398],
];
const RINGS: Point[] = [
  [466, -1311.5],
  [447, -1306],
  [482, -1307],
  [505, -1286.5],
  [335, -1310],
  [257, -1428],
];

const MOSS = leaf("#4a5f2a");
const SOIL = stone("#6f5a42");
const TIMBER = louvres("#b87434", 3, 0.09);
const BROWN = paint("#5d4334", 0.08);
const SLATS = louvres("#6a4c3b", 6, 0.24);
const CONCRETE = paint("#e4dfd2", 0.22);
const GRANITE = stone("#5f6264");
const TILES = paint("#9a6a51");

/** Planks of white, grey and dark stone laid in one direction. */
function planks(m: Model, ring: Point[], turn: number, share: number) {
  const next = dice(11);
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [z0, z1] = [Math.min(...zs), Math.max(...zs)];
  const count = ((x1 - x0) * (z1 - z0) * share) / 3.2;
  const spots: number[][] = [[], [], []];
  for (let i = 0; i < count; i++) {
    // Rows of 0.62 m and lengths of 7 m keep planks from lying on one another.
    const p: Point = [x0 + next() * (x1 - x0), z0 + next() * (z1 - z0)];
    const across = Math.round((p[0] * s + p[1] * c) / 0.62) * 0.62;
    const along = Math.round((p[0] * c - p[1] * s) / 7) * 7;
    const long = 3.4 + next() * 3.4;
    const shade = next();
    const corners = [
      [0, 0],
      [0, 0.56],
      [long, 0.56],
      [long, 0],
    ].map(
      ([a, b]): Point => [
        (along + a) * c + (across + b) * s,
        (across + b) * c - (along + a) * s,
      ],
    );
    if (!inside(corners[0], ring) || !inside(corners[2], ring)) continue;
    const list = spots[shade < 0.45 ? 0 : shade < 0.8 ? 1 : 2];
    for (const [x, z] of corners) list.push(x, ground(x, z) + 0.15, z);
  }
  spots.forEach((list, k) => {
    pieces(m, list, [PALE, MID, SMOKE][k]);
  });
}

/** White seat in an open ring round a tree. */
function ringSeat(m: Model, at: Point, turn: number) {
  stand(m, at, turn, () => {
    const cut = 0.62;
    const at2 = (u: number, r: number, y: number): [number, number, number] => {
      const a = (cut + u * (2 * Math.PI - cut * 1.4)) as number;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
    const high = (u: number) => 0.45 + 0.5 * Math.sin(u * Math.PI * 2) ** 2;
    m.sheet(20, 1, (u, v) => at2(u, 2.35, v * high(u)), CONCRETE);
    m.sheet(20, 1, (u, v) => at2(u, 2.35 - v * 0.35, high(u)), CONCRETE);
    m.sheet(
      20,
      1,
      (u, v) => at2(u, 2, high(u) - v * (high(u) - 0.45)),
      CONCRETE,
    );
    m.sheet(20, 1, (u, v) => at2(u, 2 - v * 0.55, 0.45), CONCRETE);
    m.sheet(20, 1, (u, v) => at2(u, 1.45, 0.45 - v * 0.45), CONCRETE);
  });
}

/** Stone box of flowers with a timber bench round one corner. */
function planter(m: Model, growth: Growth, at: Point, turn: number) {
  stand(m, at, turn, () => {
    m.box([0, 0, 0], [4.2, 0.85, 2.2], stone("#8b8379"));
    m.box([0, 0.85, 0], [3.9, 0.02, 1.9], SOIL);
    m.box([0.6, 0.4, 1.45], [4.6, 0.1, 0.7], TIMBER);
    m.box([2.6, 0.4, 0], [0.8, 0.1, 3.6], TIMBER);
    for (const x of [-1, 1, 2.4]) m.box([x, 0, 1.45], [0.12, 0.4, 0.5], IRON);
  });
  fillBox(growth, at, turn, 0.85, Math.round(at[0] * 7));
}

/** Three long blocks of white and dark stone thrown together. */
function blocks(m: Model, at: Point, turn: number) {
  stand(m, at, turn, () => {
    m.box([0, 0, 0], [3, 0.45, 0.6], CONCRETE);
    m.box([0.5, 0, 0.62], [2.6, 0.45, 0.6], GRANITE);
    m.box([-0.4, 0, -0.64], [2, 0.5, 0.6], GRANITE);
    m.box([0.9, 0.45, 0.2], [0.8, 0.4, 0.8], CONCRETE);
  });
}

/** The ground: lawns, the court and its planks, beds along the walls. */
export function courtGround() {
  const middle: Point = [340, -1360];
  const growth = new Growth();
  const group = place(middle, 420, (m) => {
    area(m, CAMPUS, 0.05, LAWN, 24);
    area(m, COURT, 0.1, PLANKS, 16, 0.32);
    area(m, FORECOURT, 0.1, LIGHT);
    // Footpaths through the lawns.
    const paths: [Point[], number][] = [
      [
        [
          [332, -1319],
          [374, -1311],
        ],
        1.3,
      ],
      [
        [
          [380, -1346],
          [355, -1303],
        ],
        1.6,
      ],
      [
        [
          [540, -1284],
          [558, -1294],
        ],
        1.3,
      ],
      [
        [
          [435, -1356],
          [435, -1308],
        ],
        2.2,
      ],
      [
        [
          [485.5, -1355],
          [485.5, -1311],
        ],
        2.2,
      ],
      [
        [
          [284, -1474],
          [285, -1492],
          [262, -1524],
        ],
        2,
      ],
      [
        [
          [346, -1214],
          [398, -1240],
        ],
        1.4,
      ],
      [
        [
          [226, -1314],
          [262, -1348],
        ],
        1.3,
      ],
    ];
    for (const [path, half] of paths) {
      band(m, path, [-half, half], 0.12, LIGHT);
      for (const s of [-1, 1])
        band(m, path, [s * half, s * (half + 0.25)], 0.13, KERB);
    }
    // Dark planting along the walls of the blocks and round the lawns.
    for (const bed of HEDGES) ridge(m, bed, 1.6, 0.8, HEDGE, 0.5);
    m.fine = true;
    planks(m, COURT, 0.32, 0.12);
    for (const path of [paths[3][0], paths[4][0]])
      for (const s of [-1, 1]) {
        const [x] = path[0];
        const near = x + s * 2.4;
        const far = x + s * 3.7;
        sow(
          growth,
          [
            [near, -1350],
            [far, -1350],
            [far, -1312],
            [near, -1312],
          ],
          Math.PI / 2,
        );
        const low = x + s * 4.5;
        ridge(
          m,
          [
            [low, -1350],
            [low, -1312],
          ],
          1.5,
          0.42,
          MOSS,
          0.7,
        );
      }
    for (const ring of FLOWERBEDS) {
      const [a, b] = ring;
      area(m, ring, 0.16, SOIL);
      sow(growth, ring, Math.atan2(a[1] - b[1], b[0] - a[0]));
    }
    for (const c of BEDS) {
      area(m, circle(c, 1.35, 12), 0.22, DARK);
      area(m, circle(c, 1.55, 12), 0.17, KERB);
    }
  });
  growth.on(group, middle);
  return group;
}

/** Clipped hedges beside walls, paths and the streets. */
const HEDGES: Point[][] = [
  [
    [246, -1407],
    [272, -1378],
  ],
  [
    [281, -1364],
    [307, -1334],
  ],
  [
    [313, -1312],
    [340, -1284],
  ],
  [
    [362, -1277],
    [387, -1248],
  ],
  [
    [247, -1447],
    [277, -1471],
  ],
  [
    [245.5, -1446],
    [244.5, -1412],
  ],
  [
    [183, -1353],
    [221, -1312],
  ],
  [
    [241, -1291],
    [275, -1251],
    [306, -1219],
  ],
  [
    [408, -1236],
    [440, -1236],
  ],
  [
    [482, -1236],
    [520, -1236],
  ],
  [
    [442, -1350.4],
    [478, -1350],
  ],
  [
    [493, -1349.6],
    [552, -1348.8],
    [555.5, -1344],
    [554, -1264],
  ],
  [
    [384, -1377],
    [402, -1362],
    [426, -1353],
  ],
];
const FLOWERBEDS: Point[][] = [
  [
    [251, -1410],
    [262, -1400],
    [259, -1398],
    [249, -1408],
  ],
  [
    [345, -1310],
    [360, -1305],
    [361, -1307.5],
    [346, -1312.5],
  ],
  [
    [404, -1285],
    [425, -1289.6],
    [425, -1287.6],
    [405, -1283],
  ],
  [
    [440, -1290],
    [455, -1289.6],
    [455, -1287.8],
    [440, -1288],
  ],
  [
    [467, -1289.6],
    [484, -1289],
    [484, -1287],
    [467, -1287.8],
  ],
  [
    [391, -1262],
    [393, -1246],
    [390, -1245],
    [388, -1261],
  ],
];

/** The flower towers, those round the food court and those in the south. */
export const courtTowers = () =>
  flowerTowers([TOWERS.slice(0, 6), TOWERS.slice(6)]);

/** What stands in the court. */
export function courtThings() {
  const middle: Point = [360, -1340];
  const growth = new Growth();
  const group = place(middle, 420, (m) => {
    m.fine = true;
    RINGS.forEach((at, i) => {
      ringSeat(m, at, i * 1.3);
    });
    planter(m, growth, [371, -1300], 0.1);
    planter(m, growth, [374, -1288], 2.8);
    planter(m, growth, [403, -1297], 0.1);
    planter(m, growth, [414, -1293], 3.2);
    planter(m, growth, [258, -1441], 1.4);
    planter(m, growth, [262, -1420], 1.7);
    planter(m, growth, [310, -1468], -0.2);
    planter(m, growth, [323, -1466], -0.2);
    blocks(m, [280, -1445], 0.6);
    blocks(m, [274, -1465], 1.1);
    blocks(m, [394, -1295], 0.2);
    blocks(m, [458, -1300], 0.3);
    blocks(m, [500, -1300], -0.4);
    blocks(m, [296, -1385], 1.2);
    blocks(m, [318, -1328], 0.5);
    for (const at of [
      [434, -1303],
      [490, -1306],
      [512, -1287],
      [350, -1298],
    ] as Point[])
      stand(m, at, at[0], () => m.box([0, 0, 0], [0.7, 0.75, 0.7], GRANITE));
    m.fine = false;
    pergola(m);
    gazebo(m, [401, -1264]);
    sails(m);
    kiosks(m);
  });
  growth.on(group, middle);
  return group;
}

/** Brown slatted roof over the walk from the car park to the court. */
function pergola(m: Model) {
  const [z0, z1] = [-1287, -1247];
  const n = 7;
  const y = (z: number) => ground(460, z);
  m.sheet(
    1,
    8,
    (u, v) => {
      const z = z0 + (z1 - z0) * v;
      return [457 + u * 6, y(z) + 3.35, z];
    },
    SLATS,
    [6, 40],
  );
  for (const x of [457.1, 462.9])
    m.run(
      dense(
        [
          [x, z0],
          [x, z1],
        ],
        8,
      ).map(([a, z]) => [a, y(z) + 3.2, z]),
      [
        [-0.12, 0],
        [0.12, 0],
        [0.12, 0.35],
        [-0.12, 0.35],
        [-0.12, 0],
      ],
      BROWN,
    );
  area(
    m,
    [
      [456.6, z0 - 3],
      [463.4, z0 - 3],
      [463.4, z1 + 14],
      [456.6, z1 + 14],
    ],
    0.14,
    paved("#a9a69d", 0.4, 0.4),
  );
  m.fine = true;
  for (let i = 0; i <= n; i++) {
    const z = z0 + 0.4 + ((z1 - z0 - 0.8) * i) / n;
    for (const x of [457.2, 462.8])
      m.box([x, y(z), z], [0.24, 3.3, 0.24], BROWN);
    m.box([460, y(z) + 3.05, z], [5.8, 0.28, 0.14], BROWN);
  }
  m.fine = false;
}

/** Eight-sided summer house with a red tiled roof. */
function gazebo(m: Model, at: Point) {
  stand(m, at, 0.2, () => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      m.box([Math.cos(a) * 2.7, 0, Math.sin(a) * 2.7], [0.35, 3, 0.35], CREAM);
    }
    turned(
      m,
      [0, 3, 0],
      [
        [3.5, 0],
        [3.4, 0.2],
        [1.7, 1.3],
        [0, 2.1],
      ],
      TILES,
      8,
    );
  });
}

/** Five tan sails in a half ring over the steps by the car park. */
function sails(m: Model) {
  const c: Point = [460.5, -1228];
  const TAN = fabric("#dcbc92", 0.35);
  const spot = (a: number, r: number): Point => [
    c[0] + Math.cos(a) * r,
    c[1] + Math.sin(a) * r,
  ];
  for (let i = 0; i < 5; i++) {
    const a0 = -Math.PI + 0.16 + i * 0.565;
    const a1 = a0 + 0.52;
    m.sheet(
      4,
      3,
      (u, v) => {
        const [x, z] = spot(a0 + (a1 - a0) * u, 9.5 + v * 7.5);
        const sag = 0.7 * Math.sin(u * Math.PI);
        return [x, ground(460, -1236) + 3.2 + v * 1.4 - sag * (0.4 + v), z];
      },
      TAN,
    );
    m.fine = true;
    for (const [a, r] of [
      [a0, 17.2],
      [a1, 9.4],
    ]) {
      const [x, z] = spot(a, r);
      const y = ground(460, -1236);
      m.bar(
        [
          [x, y, z],
          [x, y + (r > 12 ? 4.8 : 3.3), z],
        ],
        0.09,
        STEEL,
        5,
      );
    }
    m.fine = false;
  }
  const arc = Array.from({ length: 15 }, (_, i) =>
    spot(-Math.PI + 0.05 + (i / 14) * (Math.PI - 0.1), 19),
  );
  ridge(m, arc, 0.45, 0.9, CREAM);
  area(
    m,
    [...arc, ...arc.map((_, i) => spot(-0.05 - (i / 14) * 3.04, 1))],
    0.08,
    SAND,
  );
  for (const [a, b] of [
    [419, 442],
    [479, 498],
  ])
    area(
      m,
      [
        [a, -1232],
        [b, -1232],
        [b, -1226.5],
        [a, -1226.5],
      ],
      0.14,
      LIGHT,
    );
}

/** White domed kiosks and umbrellas on the terrace of the food court. */
function kiosks(m: Model) {
  for (const at of [
    [274, -1404],
    [279, -1442],
    [303, -1450],
  ] as Point[])
    stand(m, at, 0, () => {
      m.solid(
        oval(2.4, 2.4, 10),
        0,
        2.6,
        facade("#e8e4da", GLASS, {
          pane: 1.5,
          storey: 2.6,
          band: 0.36,
          pier: 0.14,
          depth: 0.05,
        }),
        WHITE,
      );
      turned(
        m,
        [0, 2.6, 0],
        [
          [3, 0],
          [3, 0.25],
          ...dome(2.5, 1.3, 4).map(([r, y]): Point => [r, y + 0.25]),
        ],
        WHITE,
        12,
      );
    });
  m.fine = true;
  const next = dice(5);
  for (let i = 0; i < 16; i++) {
    const a = 1.75 + (i / 16) * 2.75;
    const r = 27 + next() * 6;
    const at: Point = [296 + Math.cos(a) * r, -1422 + Math.sin(a) * r];
    stand(m, at, a, () => {
      m.bar(
        [
          [0, 0, 0],
          [0, 2.7, 0],
        ],
        0.04,
        STEEL,
        4,
      );
      m.add(
        new THREE.ConeGeometry(1.7, 0.6, 4).translate(0, 2.7, 0),
        fabric(i % 3 ? "#eee8da" : "#7d2f3c", 0.1),
      );
      m.box([0, 0, 0], [0.9, 0.72, 0.9], PLANT);
      for (const s of [-1, 1])
        m.box([s * 0.95, 0, 0], [0.45, 0.45, 0.45], BROWN);
    });
  }
  m.fine = false;
}

/** The round food court and the low wing beside it. */
export function foodCourt() {
  return place([300, -1422], 700, (m) => {
    const y = ground(300, -1422);
    const ARCADE = facade("#d8cbb3", GLASS, {
      pane: 4.4,
      storey: 5,
      band: 0.12,
      pier: 0.3,
      depth: 0.5,
    });
    const UPPER = facade("#e9e3d6", GLASS, {
      pane: 4.4,
      storey: 4,
      band: 0.5,
      pier: 0.55,
      depth: 0.2,
    });
    const drum = (p: Point[], high: number) => {
      m.tower(
        [
          { y, p },
          { y: y + 5, p },
        ],
        ARCADE,
        null,
      );
      m.tower(
        [
          { y: y + 5, p },
          { y: y + high, p },
        ],
        UPPER,
        null,
      );
      m.tower(
        [
          { y: y + 4.7, p: p.map(out(0.35)) },
          { y: y + 5.2, p: p.map(out(0.35)) },
        ],
        TEAL,
        null,
      );
      m.tower(
        [
          { y: y + high, p },
          { y: y + high + 1.1, p },
        ],
        WHITE,
        null,
      );
      m.plate({ y: y + high, p }, ROOF);
    };
    const mid: Point = [303, -1422];
    const out =
      (d: number) =>
      ([x, z]: Point): Point => {
        const l = Math.hypot(x - mid[0], z - mid[1]) || 1;
        return [x + ((x - mid[0]) / l) * d, z + ((z - mid[1]) / l) * d];
      };
    drum(circle([298, -1422], 22.5, 36), 8);
    // The outer half ring, open to the south-west.
    const ring: Point[] = [];
    for (let i = 0; i <= 18; i++) {
      const a = -1.08 + (i / 18) * 2.22;
      ring.push([307 + Math.cos(a) * 37, -1425 + Math.sin(a) * 34.5]);
    }
    drum([[312, -1430], ...ring, [312, -1414]], 7.4);
    turned(
      m,
      [299.5, y + 8, -1422.5],
      [
        [7.6, 0],
        [7.6, 1.6],
        ...dome(7.4, 4.6, 7).map(([r, h]): Point => [r, h + 1.6]),
      ],
      WHITE,
      26,
    );
    m.fine = true;
    const next = dice(3);
    for (let i = 0; i < 26; i++) {
      const a = -1 + next() * 2;
      const r = 12 + next() * 20;
      const at: Point = [310 + Math.cos(a) * r, -1424 + Math.sin(a) * r * 0.9];
      m.box(
        [at[0], y + 7.4, at[1]],
        [2 + next() * 4, 1 + next() * 1.6, 1.6 + next() * 2],
        i % 3 ? PLANT : DIM,
        a,
      );
    }
    m.fine = false;
    // Shops of the low wing towards the ring road.
    for (const [at, size, high] of [
      [[347, -1398], [38, 9], 8.4],
      [[372, -1388], [17, 19], 5],
    ] as [Point, Point, number][])
      stand(m, at, 0.72, () => {
        const p = rect(size[0], size[1]);
        m.tower(
          [
            { y: 0, p },
            { y: high, p },
          ],
          facade("#e4dccb", GLASS, {
            pane: 4.2,
            storey: 4.2,
            band: 0.3,
            pier: 0.4,
          }),
          ROOF,
        );
        m.tower(
          [
            { y: high, p },
            { y: high + 0.9, p },
          ],
          WHITE,
          null,
        );
      });
  });
}

/** The two-storey shops at the north of the central court. */
export function shops() {
  return place([461, -1330], 500, (m) => {
    stand(m, [461, -1330], 0.02, () => {
      const ARCH = facade("#d8cbb3", GLASS, {
        pane: 4.6,
        storey: 4.4,
        band: 0.1,
        pier: 0.34,
        depth: 0.6,
      });
      const TOP = facade("#e9e3d6", GLASS, {
        pane: 4.6,
        storey: 4,
        band: 0.42,
        pier: 0.5,
      });
      const low = rect(37, 15).map(([x, z]): Point => [x, z + 8]);
      m.solid(low, 0, 5.2, ARCH, TILES);
      m.tower(
        [
          { y: 4.3, p: low },
          {
            y: 4.8,
            p: low.map(([x, z]) => [x * 1.01, z + (z > 8 ? 0.2 : -0.2)]),
          },
        ],
        TEAL,
        TEAL,
      );
      const top = rect(26, 17).map(([x, z]): Point => [x, z - 4]);
      m.solid(top, 0, 9, TOP, ROOF);
      m.tower(
        [
          { y: 9, p: top },
          { y: 10, p: top },
        ],
        WHITE,
        null,
      );
      m.box([0, 9, -4], [12, 2.2, 6], PLANT);
      // Sloping red tiles over the middle and the railing of the terrace.
      m.sheet(
        1,
        1,
        (u, v) => [(u - 0.5) * 22, 7.6 + v * 1.7, 7 - v * 2.6],
        TILES,
      );
      m.box([-8, 5.3, 15.6], [8.6, 0.9, 0.12], WHITE);
      m.box([8, 5.3, 15.6], [8.6, 0.9, 0.12], WHITE);
      m.fine = true;
      for (const x of [-12, -6, 0, 6, 12])
        m.box([x, 0, 17.2], [1, 4.3, 3.2], CREAM);
      m.box([0, 4.3, 17], [28, 0.5, 3.6], CREAM);
      m.box([-4, 3.3, 18.7], [5.5, 0.9, 0.1], paint("#d2492a", 0.9));
      m.fine = false;
      // Trellis on the street side.
      for (let i = 0; i < 9; i++)
        m.box([-13 + i * 3.4, 3.6, -17], [0.3, 0.4, 9], CREAM);
      for (const x of [-13, 0, 14]) m.box([x, 0, -21], [0.6, 3.6, 0.6], CREAM);
    });
  });
}

/** Fan-shaped garden beside block 12: tan ground cut by dark hedges. */
export function fan() {
  return place([326, -1482], 380, (m) => {
    const c: Point = [320, -1478];
    const rim: Point[] = [];
    for (let i = 0; i <= 14; i++) {
      const a = -0.92 + (i / 14) * 1.5;
      rim.push([c[0] + Math.cos(a) * 25, c[1] + Math.sin(a) * 25]);
    }
    area(
      m,
      [[306, -1478], [328, -1500], ...rim, [330, -1466], [308, -1470]],
      0.13,
      SAND,
    );
    area(m, circle([328, -1476], 7, 16), 0.17, LAWN);
    ridge(m, rim, 1.4, 0.9, HEDGE, 0.4);
    for (const [a, b] of [
      [
        [322, -1494],
        [332, -1482],
      ],
      [
        [330, -1500],
        [333, -1486],
      ],
      [
        [332, -1482],
        [343, -1489],
      ],
      [
        [312, -1482],
        [316, -1472],
      ],
      [
        [314, -1484],
        [321, -1475],
      ],
      [
        [316, -1472],
        [323, -1476],
      ],
    ] as [Point, Point][])
      ridge(m, [a, b], 0.9, 0.6, DARK, 0.3);
  });
}

const GRAVEL = paint("#d9d5c9");
const GREEN: Point[] = [
  [173, -1467],
  [160, -1466],
  [148, -1450],
  [147, -1418],
  [153, -1400],
  [170, -1402],
];

/** Walls with the name of the district, flags and lawns before block 10. */
export function forecourt() {
  return place([180, -1432], 420, (m) => {
    const WALL = paved("#d9c7a2", 0.7, 0.22, 0.45);
    const turn = -Math.PI / 2 + 0.09;
    // Lawns and white gravel between the walls and the junction.
    area(m, GREEN, 0.07, LAWN);
    band(
      m,
      [
        [150, -1434],
        [162, -1432],
        [176, -1431],
      ],
      [-2.4, 2.4],
      0.12,
      GRAVEL,
    );
    band(
      m,
      [
        [156, -1402],
        [152, -1420],
        [152, -1444],
        [158, -1462],
      ],
      [-1.2, 1.2],
      0.14,
      GRAVEL,
    );
    for (const [at, long] of [
      [[173, -1451], 20],
      [[169.5, -1415], 26],
    ] as [Point, number][])
      stand(m, at, turn, () => m.box([0, 0, 0], [long, 3, 0.7], WALL));
    ridge(
      m,
      [
        [170.5, -1462],
        [169, -1441],
      ],
      1.8,
      0.9,
      HEDGE,
      0.4,
    );
    ridge(
      m,
      [
        [166.5, -1428],
        [164.5, -1402],
      ],
      1.8,
      0.9,
      HEDGE,
      0.4,
    );
    m.fine = true;
    for (let i = 0; i < 14; i++) {
      const z = i < 7 ? -1463 + i * 3 : -1423 + (i - 7) * 3;
      const at: Point = [178 - (z + 1432) * 0.05, z];
      stand(m, at, turn, () => {
        m.bar(
          [
            [0, 0, 0],
            [0, 9.5, 0],
          ],
          0.05,
          STEEL,
          5,
        );
        m.sheet(
          4,
          1,
          (u, v) => [u * 1.9, 7.9 + v * 1.2, Math.sin(u * 5 + i) * 0.22 * u],
          fabric(["#e8e6df", "#31536b", "#a5403a"][i % 3], 0.1),
        );
      });
    }
    // Low pergolas with vines left and right of the way in.
    for (const z of [-1447, -1415])
      stand(m, [192, z], turn, () => {
        m.box([0, 2.9, 0], [13, 0.4, 5], BROWN);
        for (const x of [-6, -3, 0, 3, 6])
          for (const e of [-2, 2]) m.box([x, 0, e], [0.4, 2.9, 0.4], BROWN);
      });
    m.fine = false;
  });
}
