// Towers of air traffic control at both airports and Concourse D of Dubai
// International, after photographs; and the solar tower of Noor Energy 1 with
// the mirrors round it, whose field and roads are as mapped.
import * as THREE from "three";
import {
  chrome,
  type Finish,
  facade,
  grow,
  lamp,
  louvres,
  Model,
  metal,
  paint,
  panels,
  paved,
  turned,
  type Vec,
} from "./coat";
import { axes, DARK, floor, joined, mass, rim, strut } from "./difc-kit";
import { knots, name } from "./jlt-kit";
import type { Point } from "./kit";

// ----- control tower of Dubai International Airport ------------------------------

export const DXB_TOWER: Point = [8385, -5931];
export function dxbTower() {
  const m = new Model(900);
  const white = paint("#d9dbd8", 0.3);
  const grey = panels("#a9b0b2", 1.4, 1.4);
  const glass = facade("#2a3438", "#1c3a40", {
    pane: 1.7,
    storey: 4,
    band: 0.04,
    pier: 0.05,
    depth: 0.05,
  });
  const navy = paint("#16296a", 0.35);
  // The flag winds round the shaft from the clear sky of the drum downwards.
  const [low, neck] = [0, 54.1];
  const colours: [string, number][] = [
    ["#0b6a37", 0.3],
    ["#e8e8e4", 0.25],
    ["#c9202c", 0.27],
    ["#16296a", 0.18],
  ];
  let from = 0;
  for (const [hex, wide] of colours) {
    const start = from;
    m.sheet(
      6,
      12,
      (u, v): Vec => {
        const a = -(start + wide * u + v * 0.42) * Math.PI * 2;
        return [Math.cos(a) * 5.6, low + (neck - low) * v, Math.sin(a) * 5.6];
      },
      paint(hex, 0.35),
    );
    from += wide;
  }
  turned(
    m,
    [0, 0, 0],
    [
      [5.6, 54.1],
      [7.9, 59.6],
      [7.9, 68.1],
    ],
    navy,
    28,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [7.9, 68.1],
      [9.6, 69],
      [9.6, 71.2],
      [8.2, 71.5],
    ],
    grey,
    28,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [8.2, 71.5],
      [8.2, 73.4],
    ],
    glass,
    28,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [8.2, 73.4],
      [9.7, 74.2],
      [9.7, 76.4],
      [8, 77.2],
    ],
    grey,
    28,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [8, 77.2],
      [9, 81],
    ],
    glass,
    28,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [9, 81],
      [10, 85],
      [8.6, 85.2],
      [0, 85.4],
    ],
    grey,
    28,
  );
  for (const y of [72.4, 78.2])
    turned(
      m,
      [0, 0, 0],
      [
        [9.8, y],
        [9.8, y + 0.08],
      ],
      metal("#dfe2e1"),
      24,
    );
  // Four arched legs with braces towards the shaft.
  const arch: Point[] = [
    [0, 14.4],
    [15.6, 15.2],
    [31.1, 14.9],
    [46.7, 12.1],
    [60, 9.8],
    [70.5, 8.9],
  ];
  const n = 14;
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + 0.55;
    m.at(0, 0, 0, a, () => {
      const at = (v: number, z: number, out: number): Vec => {
        const y = v * 70.5;
        const r = knots(arch, y) + out;
        return [r, y, z];
      };
      for (const z of [-0.55, 0.55])
        m.sheet(1, n, (u, v) => at(v, z, u * 1.7 - 0.85), white);
      for (const o of [-0.85, 0.85])
        m.sheet(1, n, (u, v) => at(v, u * 1.1 - 0.55, o), white);
      for (const y of [15.6, 31.1, 46.7]) {
        const r = knots(arch, y);
        strut(m, [5.4, y, 0], [r, y, 0], 0.7, white);
        for (const z of [-3.6, 3.6])
          strut(
            m,
            [r, y - 0.8, 0],
            [3.8, Math.max(y - 15, 0.5), z],
            0.6,
            white,
          );
      }
    });
  }
  m.bar(
    [
      [0, 85.4, 0],
      [0, 89, 0],
    ],
    0.2,
    white,
    6,
  );
  for (const s of [0, 2.1, 4.2])
    m.bar(
      [
        [Math.cos(s) * 2, 85.3, Math.sin(s) * 2],
        [0, 88.4, 0],
      ],
      0.09,
      white,
      4,
    );
  const words = [0.55 + 0.78, 0.55 + 0.78 + Math.PI].map((a) =>
    name(
      "DXB",
      9,
      "#f3d22b",
      [[[Math.cos(a) * 8.05, 64.3, Math.sin(a) * 8.05], Math.PI / 2 - a]],
      { bend: (x) => Math.sqrt(8.05 ** 2 - x * x) - 8.05 },
    ),
  );
  return joined(m.build(), ...words);
}

// ----- control tower of Al Maktoum International Airport ----------------------------

export const DWC_TOWER: Point = [-11828, 34147];
export function dwcTower() {
  const m = new Model(900);
  const shell = paved("#d3d3cf", 2.6, 3.2, 0.35);
  const glass = facade("#2a3438", "#23424a", {
    pane: 1.6,
    storey: 3.6,
    band: 0.04,
    pier: 0.05,
    depth: 0.05,
  });
  turned(
    m,
    [0, 0, 0],
    [
      [7, 0],
      [6.7, 20],
      [6.6, 70],
    ],
    shell,
    32,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [6.6, 70],
      [8.2, 73.4],
      [8.6, 74.6],
    ],
    paint("#8d9296", 0.3),
    32,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [8, 74.6],
      [8, 77.4],
    ],
    glass,
    32,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [8, 77.4],
      [9.1, 78],
      [9.1, 79.8],
      [7.6, 80.4],
    ],
    metal("#a9afb1"),
    32,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [7.6, 80.4],
      [8.8, 84.4],
    ],
    glass,
    32,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [8.8, 84.4],
      [9.6, 85.2],
      [9.4, 87.4],
      [0, 88],
    ],
    metal("#a9afb1"),
    32,
  );
  m.bar(
    [
      [0, 88, 0],
      [0, 91, 0],
    ],
    0.18,
    metal("#dfe2e1"),
    6,
  );
  // A slot that opens upwards like a V, filled with golden light after dark.
  for (const turn of [0, Math.PI])
    m.at(0, 0, 0, turn, () => {
      for (const s of [-1, 1])
        m.sheet(
          5,
          12,
          (u, v): Vec => {
            const y = 1 + v * 68;
            const c = 0.36 * v ** 1.5 + 0.02;
            const w = 0.13 + 0.06 * v;
            const a = s * (c + (u - 0.5) * 2 * w * (v > 0.3 ? 1 : 0.4 + v * 2));
            return [Math.sin(a) * 6.95, y, Math.cos(a) * 6.95];
          },
          lamp("#e8b04a", 0.85),
        );
    });
  return joined(m.build());
}

// ----- Concourse D ----------------------------------------------------------------------

export const CONCOURSE_D: Point = [7030, -6727];
/** As mapped, but drawn in from 161 to the published 144 m across. */
const PIER: Point[] = (
  [
    [-116.1, -86],
    [-93.9, 8.1],
    [-114.8, 40.6],
    [-62.2, 73.5],
    [-67.3, 82.5],
    [-46.5, 95.4],
    [-41, 86.5],
    [34.8, 132.9],
    [57, 95.9],
    [81.4, 89.9],
    [78, 75.4],
    [130, 62.1],
    [164.4, 83.2],
    [261.8, 143.1],
    [255.1, 153.8],
    [265.7, 160.4],
    [234.8, 212],
    [267.1, 231.6],
    [322.9, 135.7],
    [253.7, 91.3],
    [166.3, 35.2],
    [78.9, -16.1],
    [-11.4, -70.3],
    [-107.6, -128.5],
    [-200.4, -184.7],
    [-272.3, -227.8],
    [-331, -131.6],
    [-298.2, -111.2],
    [-264.3, -164],
    [-255.5, -158.2],
    [-249.5, -167.5],
    [-152.1, -107.6],
  ] as Point[]
).map(([x, z]) => {
  const [c, s] = [0.852, 0.5236];
  const [u, v] = [x * c + z * s, (z * c - x * s) * 0.894];
  return [u * c - v * s, v * c + u * s];
});

export function concourseD() {
  const m = new Model(900);
  const glass = facade("#aab3b7", "#2c5a70", {
    pane: 3,
    storey: 4.5,
    band: 0.12,
    pier: 0.06,
    depth: 0.2,
  });
  const apron = facade("#b9b6ae", "#3b4448", {
    pane: 9,
    storey: 7,
    band: 0.4,
    pier: 0.3,
    depth: 1.2,
  });
  const roof = panels("#c9cccc", 6, 6);
  mass(m, grow(PIER, -2.5), 0, 7, apron, null);
  mass(m, PIER, 7, 20.5, glass, null);
  floor(m, PIER, 7, DARK);
  rim(m, grow(PIER, 3), grow(PIER, -3), 20.5, 21.8, metal("#d5d8d8"));
  floor(m, grow(PIER, -2.6), 21.4, roof);
  // A long vault of glass and metal over the middle of the pier, 27 m high.
  const f = axes([-4, 2], 31.6);
  const long = 306;
  const vault = (
    u0: number,
    u1: number,
    v0: number,
    wide: number,
    high: number,
    finish: Finish,
  ) => {
    m.sheet(
      10,
      10,
      (u, v): Vec => {
        const a = v * Math.PI;
        const [x, z] = f.at(u0 + (u1 - u0) * u, v0 - Math.cos(a) * wide);
        return [x, 21.4 + Math.sin(a) ** 0.8 * high, z];
      },
      finish,
      [u1 - u0, wide * 2.4],
    );
    for (const u of [u0, u1])
      m.sheet(
        10,
        1,
        (t, v): Vec => {
          const a = t * Math.PI;
          const [x, z] = f.at(u, v0 - Math.cos(a) * wide);
          return [x, 21.4 + v * Math.sin(a) ** 0.8 * high, z];
        },
        glass,
      );
  };
  const skin = panels("#b9bfc1", 4, 3);
  vault(-long, -40, -30, 17, 4.4, skin);
  vault(40, long, -30, 17, 4.4, skin);
  vault(
    -40,
    40,
    -22,
    30,
    5.6,
    facade("#c9cfd0", "#4d8096", {
      pane: 3,
      storey: 3,
      band: 0.08,
      pier: 0.08,
      depth: 0.05,
    }),
  );
  m.fine = true;
  for (let u = -300; u <= 300; u += 12) {
    const [a, b] = [f.at(u, -47.3), f.at(u, -12.7)];
    for (const [x, z] of [a, b])
      m.box(
        [x, 21.4, z],
        [1.2, 1.4, 1.2],
        louvres("#8d9294", 1, 0.3, 0.3),
        f.turn,
      );
  }
  m.fine = false;
  return joined(m.build());
}

// ----- Noor Energy 1 -----------------------------------------------------------------------

export const NOOR: Point = [22928, 48651];
/** Edge of the field of mirrors, and the plot of the power block in it. */
const FIELD: Point[] = [
  [-972, 1165],
  [942, 1165],
  [1156, 945],
  [1297, 755],
  [1421, 517],
  [1502, 245],
  [1539, -7],
  [1518, -373],
  [1408, -731],
  [1354, -835],
  [1133, -1139],
  [839, -1385],
  [567, -1520],
  [-564, -1527],
  [-902, -1356],
  [-1117, -1157],
  [-1316, -901],
  [-1437, -646],
  [-1497, -445],
  [-1521, -330],
  [-1522, 255],
  [-1444, 526],
  [-1282, 827],
  [-1059, 1097],
];
const BLOCK: Point[] = [
  [5, 135],
  [-80, 94],
  [-114, 6],
  [-100, -52],
  [-49, -112],
  [14, -116],
  [95, -82],
  [156, -21],
  [164, 109],
  [142, 128],
];
/** Service roads out of the power block. */
const TRACKS: [Point, Point][] = [
  [
    [11, 1183],
    [5, 130],
  ],
  [
    [14, -110],
    [-956, -993],
  ],
  [
    [-956, -993],
    [-1197, -1192],
  ],
  [
    [112, -58],
    [1354, -835],
  ],
];
/** Rise of the desert over the foot of the tower, every 250 m, in metres. */
const RISE = [
  -10.7, -9.5, -9.4, -8.1, -7.7, -6.8, -6.2, -5.9, -5.3, -4.7, -4.7, -1.5, 0.5,
  2, 0.4, -10.7, -9.7, -8.6, -7.6, -7.1, -6.2, -5.4, -5, -3.9, -3.6, -3, -1.6,
  -0.4, -0.8, -0.4, -10.5, -8.9, -7.7, -8, -7, -6.4, -5.3, -4.1, -3.3, -2.6,
  -2.4, -1.7, -1.5, -0.9, 0.5, -10, -8.9, -8.7, -6.3, -5.6, -5.9, -5, -4.1,
  -3.4, -2.8, -2.6, -2.3, -2.2, -1.7, 0.5, -9.9, -9, -7.9, -6.4, -5.8, -4.6,
  -3.8, -2.8, -3.1, -2.5, -2.1, -1.3, -1.7, -0.6, 2.4, -11.3, -9.3, -8.3, -6.7,
  -6, -4.5, -3.5, -2.2, -1.4, -0.5, -0.5, 1.6, 7.9, 6, 10.2, -9.6, -5.7, -7.5,
  -6.7, -4.6, -3.6, -2.1, -1, -0.4, 0.7, 1.7, 3.8, 5.8, 7.2, 14.8, -9.5, -7.6,
  -6.9, -5.6, -4.2, -2.5, -1.4, 0, 0.7, 1.9, 3.2, 6, 6.8, 5.5, 10, -10.7, -9,
  -6.8, -5.5, -4.2, -2.3, -0.9, 0.6, 2.2, 2.1, 4.3, 5.3, 7, 10.3, 15, -10.3,
  -9.3, -7.8, -5.6, -4, -2.8, -1.1, 1.4, 2.6, 4.3, 3.8, 3.5, 11.4, 15, 14.6,
  -10.9, -9.6, -8, -5.7, -3.6, -1.9, -0.3, 1.4, 3, 4, 6.2, 12.3, 15.6, 14.9,
  13.2, -9.9, -8.3, -6.1, -4.6, -3.5, -3, -0.5, 1, 3, 5.8, 14.7, 17.2, 13.5,
  8.9, 9, -9.1, -7.2, -5.1, -3.5, -2, 0, -0.3, 3.7, 8.5, 15.1, 14.2, 12.6, 10.4,
  8.7, 9.1, -7.8, -6.6, -4.8, -3.3, -1.3, 0.4, 4, 8.9, 10.2, 11.8, 11.6, 8.7,
  8.9, 10.4, 9.7, -7.6, -5.6, -3.5, 0.9, 4.6, 11.6, 13.1, 9.9, 9.7, 12.1, 10.8,
  9.8, 11.5, 12.1, 12.7,
];
function rise(x: number, z: number) {
  const [u, v] = [(x + 1750) / 250, (z + 1750) / 250];
  const [i, j] = [Math.min(Math.floor(u), 13), Math.min(Math.floor(v), 13)];
  const [a, b] = [u - i, v - j];
  const h = (p: number, q: number) => RISE[(j + q) * 15 + i + p];
  return (
    (h(0, 0) * (1 - a) + h(1, 0) * a) * (1 - b) +
    (h(0, 1) * (1 - a) + h(1, 1) * a) * b
  );
}
const holds = (ring: Point[], x: number, z: number) => {
  let odd = false;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      odd = !odd;
  });
  return odd;
};
const near = ([a, b]: [Point, Point], x: number, z: number) => {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.min(
    Math.max(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0),
    1,
  );
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
};

/** Mirrors in rings round the tower, four side by side to every face. */
function mirrors() {
  const position: number[] = [];
  const normal: number[] = [];
  const sun = new THREE.Vector3(0.25, 0.72, 0.62).normalize();
  const to = new THREE.Vector3();
  const [side, up] = [new THREE.Vector3(), new THREE.Vector3()];
  for (let r = 142, k = 0; r < 1700; k++) {
    const count = Math.floor((r * Math.PI * 2) / 26);
    for (let i = 0; i < count; i++) {
      const a = ((i + (k % 2) * 0.5) / count) * Math.PI * 2;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      if (Math.abs(r - 355) < 9 || !holds(FIELD, x, z) || holds(BLOCK, x, z))
        continue;
      if (TRACKS.some((t) => near(t, x, z) < 15)) continue;
      const y = rise(x, z) + 2.7;
      // Every mirror halves the angle between the sun and the receiver.
      const n = to
        .set(-x, 240 - y, -z)
        .normalize()
        .add(sun)
        .normalize();
      side.set(-Math.sin(a), 0, Math.cos(a));
      side.addScaledVector(n, -side.dot(n)).normalize();
      up.crossVectors(side, n).normalize();
      const p = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([s, t]) => [
        x + side.x * s * 10.9 + up.x * t * 2.1,
        y + side.y * s * 10.9 + up.y * t * 2.1,
        z + side.z * s * 10.9 + up.z * t * 2.1,
      ]);
      for (const q of [0, 1, 2, 0, 2, 3]) {
        position.push(...p[q]);
        normal.push(n.x, n.y, n.z);
      }
    }
    r += 13.5 + r * 0.0072;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  return g;
}

export function noorEnergy() {
  const m = new Model(2500);
  const concrete = paved("#9b9a96", 3, 4.2, 0.15);
  const shield = panels("#efefec", 2, 2);
  turned(
    m,
    [0, 0, 0],
    [
      [15.5, 0],
      [14.6, 20],
      [12.4, 52],
      [10.9, 88],
      [10.4, 188],
    ],
    concrete,
    32,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [10.4, 188],
      [10.7, 188.5],
      [10.7, 227],
      [9, 228],
    ],
    shield,
    32,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [8.8, 228],
      [8.8, 251],
    ],
    facade("#f6f3ea", "#ffffff", {
      pane: 1.1,
      storey: 23,
      band: 0.02,
      pier: 0.1,
      depth: 0.02,
    }),
    32,
  );
  turned(
    m,
    [0, 0, 0],
    [
      [9, 251],
      [9.8, 251.6],
      [9.8, 258],
      [7, 258.6],
      [7, 261],
      [0, 261.4],
    ],
    shield,
    32,
  );
  m.bar(
    [
      [3, 261, 0],
      [3, 263.1, 0],
    ],
    0.2,
    DARK,
    6,
  );
  // Annex at the foot, air-cooled condenser on legs, pipe racks.
  m.box([-13, 0, 14], [10, 34, 9], metal("#8f9496"), 0.78);
  m.box([-60, 15, -3], [55, 13, 72], louvres("#6e6a66", 6, 1.6, 0.2));
  for (const x of [-84, -60, -36])
    for (const z of [-34, -12, 10, 30])
      m.box([x, 0, z], [1.6, 15, 1.6], metal("#7d8284"));
  m.box([40, 0, 4], [46, 16, 30], metal("#8b8f90"));
  m.fine = true;
  for (let i = 0; i < 9; i++)
    m.box(
      [18 + i * 5.4, 16, -8 + ((i * 7) % 20)],
      [3.4, 4 + ((i * 5) % 7), 3.4],
      metal("#a3a7a6"),
    );
  for (const z of [22, 27])
    strut(m, [18, 9, z], [100, 9, z], 1, metal("#b9bcba"));
  m.fine = false;
  m.add(mirrors(), chrome("#c9d6e2"));
  // Kerb and floor of the power block.
  floor(m, BLOCK, (x, z) => rise(x, z) + 0.3, paint("#b09a7c"));
  return joined(m.build());
}
