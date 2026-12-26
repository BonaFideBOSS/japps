// The Plaza of Uptown Dubai, opened in February 2026: a lawn before a stage
// under a wave of brown ribs, a canopy of coloured discs and a planted island
// round pools of light.
import * as THREE from "three";
import {
  chrome,
  facade,
  lamp,
  leaf,
  Model,
  metal,
  oval,
  paint,
  panels,
  paved,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { curve, even, floor, ground, PALE } from "./uptown-kit";

const DARK = paved("#77736e", 0.6, 0.3);
const LIGHT = paved("#b5aea2", 0.6, 0.3, 0.12);
const LAWN = leaf("#4c6c2c");
const BED = leaf("#4c6a33");
const WHITE = paint("#dedbd3", 0.25);
const GLOW = lamp("#ffe7c6", 1);
const RIB = paint("#5e4030", 1);

const over = (lift: number) => (x: number, z: number) => ground(x, z) + lift;

/** A band of paler stone `wide` metres broad along a path. */
function band(m: Model, path: Point[], wide: number, lift: number) {
  const side = (d: number) =>
    path.map(([x, z], i): Point => {
      const a = path[Math.max(i - 1, 0)];
      const b = path[Math.min(i + 1, path.length - 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [x - ((b[1] - a[1]) / l) * d, z + ((b[0] - a[0]) / l) * d];
    });
  const [p, q] = [side(-wide / 2), side(wide / 2)];
  m.sheet(
    path.length - 1,
    1,
    (s, t): Vec => {
      const [x, z] = (t ? q : p)[Math.round(s * (path.length - 1))];
      return [x, ground(x, z) + lift, z];
    },
    LIGHT,
  );
}

const LAWN_RING: Point[] = [
  [-131.8, -60.7],
  [-73.4, -47.7],
  [-74.9, -41.2],
  [-82.1, -33.4],
  [-95.1, -28.3],
  [-107.3, -29.8],
  [-117.4, -36.3],
  [-126.8, -44.9],
  [-131.9, -52.8],
];

/** Stage: a shell of ribs that rises from both ends to the middle. */
function stage(m: Model) {
  const [a, b]: Point[] = [
    [-133.5, -70.5],
    [-74.2, -55.2],
  ];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const e = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  /** s along the front, t towards the back, both in metres. */
  const p = (s: number, t: number, y: number): Vec => {
    const [x, z] = [a[0] + e[0] * s + e[1] * t, a[1] + e[1] * s - e[0] * t];
    return [x, ground(x, z) + y, z];
  };
  const rise = (k: number) => {
    const q = Math.min(Math.max(k, 0), 1);
    return 0.5 + 14 * Math.sin(Math.PI * q ** 0.8);
  };
  const deep = (k: number) =>
    1.5 + 19.5 * Math.sqrt(Math.max(1 - (2 * k - 1) ** 2, 0));
  const shell = (k: number, t: number): Vec => {
    const h = rise(k);
    const d = deep(k);
    return p(
      k * long,
      -1 + t * d,
      h *
        (t < 0.35
          ? 1 - t * 0.25
          : 0.9125 * Math.cos(((t - 0.35) / 0.65) * 1.5)),
    );
  };
  m.sheet(
    28,
    5,
    (k, t) => {
      const [x, y, z] = shell(k, t);
      return [x, y - 0.35, z];
    },
    paint("#4b3a2f", 0.12),
  );
  // Ribs run front to back, reach out over the edge and swing like a wave.
  const n = 44;
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const out = 2.6 + Math.sin(k * 11) * 1.1;
    m.bar(
      [-1, 0.05, 0.36, 0.68, 0.98].map((t): Vec => {
        const [x, y, z] = shell(k, Math.max(t, 0));
        const d = t < 0 ? out : 0;
        return [x - e[1] * d, y + 0.3 - d * 0.1, z + e[0] * d];
      }),
      0.52,
      RIB,
      4,
    );
  }
  // A line of light runs along the mouth, just under the ribs.
  m.bar(
    Array.from({ length: 25 }, (_, i): Vec => {
      const [x, y, z] = shell(i / 24, 0);
      return [x - e[1] * 0.5, y - 0.35, z + e[0] * 0.5];
    }),
    0.13,
    GLOW,
    4,
  );
  // White stage with a broad step and a dark wall of screens behind.
  const deck: Point[] = [
    [4, -3.5],
    [long - 4, -3.5],
    [long - 7, 3.5],
    [7, 3.5],
  ].map(([s, t]) => {
    const q = p(s, t, 0);
    return [q[0], q[2]];
  });
  m.solid(deck, -1, 0.75, WHITE, WHITE);
  const wall: Point[] = [
    [9, 4.4],
    [long - 9, 4.4],
  ].map(([s, t]) => {
    const q = p(s, t, 0);
    return [q[0], q[2]];
  });
  m.sheet(
    20,
    1,
    (s, t): Vec => {
      const [x, z] = [
        wall[0][0] + (wall[1][0] - wall[0][0]) * s,
        wall[0][1] + (wall[1][1] - wall[0][1]) * s,
      ];
      const k = (9 + s * (long - 18)) / long;
      return [x, -0.4 + (rise(k) * 0.9 + 0.2) * t, z];
    },
    panels("#3a322d", 2.4, 1.2),
  );
  m.bar([p(6, -3.6, 0.35), p(long - 6, -3.6, 0.35)], 0.09, GLOW, 3);
}

/**
 * Frames of brown timber beside the drop-off, clear of its lanes; they rise
 * and turn as one walks through them.
 */
function gateway(m: Model) {
  const n = 12;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const [x, z] = [-64.5 - t * 11, -177 + t * 5.5];
    const h = 6 + 3.6 * Math.sin(Math.PI * (0.1 + t * 0.62));
    m.at(x, ground(x, z), z, 0.25 + t * 1.15, () => {
      m.box([-4.2, -0.3, 0], [0.5, h - 0.6, 0.36], RIB);
      m.box([4.2, -0.3, 0], [0.5, h + 1.1, 0.36], RIB);
      m.bar(
        [
          [-4.6, h - 0.9, 0],
          [4.6, h + 0.9, 0],
        ],
        0.36,
        RIB,
        4,
      );
    });
  }
}

const CANOPY: Point[] = [
  [-168, -52],
  [-160, -39],
  [-148, -30],
  [-134, -26],
  [-122, -30],
  [-119, -39],
  [-126, -52],
  [-140, -65],
  [-155, -71],
  [-167, -64],
];

/** Roof of coloured discs on white posts over the cafe with its terrace. */
function pavilion(m: Model) {
  const roof = curve(CANOPY, true, 4);
  const [y0, y1] = [8.2, 8.7];
  m.tower(
    [
      { y: y0, p: roof },
      { y: y1, p: roof },
    ],
    WHITE,
    null,
  );
  floor(m, roof, y1, paint("#7f8587", 0.2));
  floor(m, roof, y0, paint("#c9c6bf", 0.35));
  const inside = (x: number, z: number, r: number) => {
    let hit = false;
    let near = 1e9;
    roof.forEach(([ax, az], i) => {
      const [bx, bz] = roof[(i + 1) % roof.length];
      if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az))
        hit = !hit;
      near = Math.min(near, Math.hypot(ax - x, az - z));
    });
    return hit && near > r + 0.15;
  };
  const tones = [
    ["#c8262f", 0.8],
    ["#2f74b8", 0.7],
    ["#7d4f8e", 0.6],
    ["#d98a45", 0.7],
    ["#8f9ea0", 0.25],
    ["#4a9ac9", 0.7],
    ["#a34a66", 0.6],
    ["#5a6c74", 0.2],
  ] as const;
  const done: number[][] = [];
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 2600 && done.length < 92; i++) {
    const r = i < 700 ? 2.6 - (i % 3) * 0.3 : i < 1500 ? 1.7 : 1.05;
    const [x, z] = [-169 + random() * 52, -72 + random() * 47];
    if (!inside(x, z, r)) continue;
    if (done.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + r + 0.12))
      continue;
    done.push([x, z, r]);
    const [hex, glow] = tones[(done.length * 5 + (done.length >> 2)) % 8];
    m.at(x, 0, z, 0, () => {
      m.plate({ y: y1 + 0.1, p: oval(r, r, 14) }, paint("#c9ccca", 0.3));
      m.plate(
        { y: y1 + 0.16, p: oval(r - 0.26, r - 0.26, 14) },
        lamp(hex, glow),
      );
      m.plate(
        { y: y0 - 0.06, p: oval(r - 0.26, r - 0.26, 10) },
        lamp(hex, glow),
      );
    });
  }
  for (const [x, z] of [
    [-163, -53],
    [-155, -41],
    [-142, -33],
    [-125, -35],
    [-156, -65],
    [-143, -60],
    [-131, -50],
    [-148, -48],
  ])
    m.add(
      new THREE.CylinderGeometry(0.26, 0.26, y0 + 0.6, 10).translate(
        x,
        y0 / 2 - 0.3,
        z,
      ),
      WHITE,
    );
  // Blue glass below, a white rim and the terrace on its roof.
  const body = curve(
    [
      [-140.5, -27],
      [-138.5, -20.5],
      [-133, -19.5],
      [-125, -26.5],
      [-119.5, -34],
      [-122, -40],
      [-129, -39],
      [-136.5, -33],
    ],
    true,
    4,
  );
  m.tower(
    [
      { y: -0.8, p: body },
      { y: 3.9, p: body },
    ],
    facade("#5b6a70", "#3f7f96", {
      pane: 1.5,
      storey: 4.55,
      band: 0.03,
      pier: 0.05,
      depth: 0.1,
    }),
    null,
  );
  const rim = body.map(
    ([x, z]): Point => [-130 + (x + 130) * 1.06, -30 + (z + 30) * 1.06],
  );
  m.solid(rim, 3.8, 4.9, WHITE, WHITE);
  floor(m, body, 4.95, lamp("#8c4853", 0.75));
  // White rounds with gardens on their roofs stand further back.
  const round = curve(
    [
      [-167.5, -61.9],
      [-168.3, -59.2],
      [-163.6, -53.4],
      [-155.9, -53.4],
      [-143.5, -64.4],
      [-139.8, -74.1],
      [-144.1, -85.9],
      [-152.4, -90.6],
      [-157.3, -82.1],
      [-156.4, -72.6],
    ],
    true,
    3,
  );
  m.solid(round, -0.8, 3.4, WHITE, BED);
  m.tower(
    [
      { y: 3.4, p: round },
      { y: 3.9, p: round },
    ],
    WHITE,
    null,
  );
}

/** Beds with a white lit kerb; trees come from the map's own planting. */
function island(m: Model, ring: Point[]) {
  m.solid(ring, -1, 0.35, WHITE, BED);
  const line = [...ring, ring[0]];
  m.bar(
    line.map(([x, z]): Vec => [x, 0.12, z]),
    0.08,
    GLOW,
    3,
  );
}

function pools(m: Model) {
  for (const [path, wide] of [
    [
      [
        [-103, -21],
        [-97.5, -18.8],
        [-93, -13],
        [-90.5, -5.5],
      ],
      4,
    ],
    [
      [
        [-106.5, -15.5],
        [-102.5, -12],
        [-99, -5.5],
        [-93.5, -1.5],
      ],
      3.4,
    ],
  ] as [Point[], number][]) {
    const line = curve(path, false, 5);
    const n = line.length - 1;
    const edge = (d: number) =>
      line.map(([x, z], i): Point => {
        const a = line[Math.max(i - 1, 0)];
        const b = line[Math.min(i + 1, n)];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const w = d * Math.sin((Math.PI * (i + 0.4)) / (n + 0.8)) ** 0.5;
        return [x - ((b[1] - a[1]) / l) * w, z + ((b[0] - a[0]) / l) * w];
      });
    const ring = [...edge(-wide / 2), ...edge(wide / 2).reverse()];
    m.solid(ring, -0.5, 0.62, WHITE, lamp("#4c8d93", 0.75));
    // Benches of light wind along the water.
    m.bar(
      edge(wide / 2 + 0.7).map(([x, z]): Vec => [x, 0.75, z]),
      0.24,
      GLOW,
      5,
    );
  }
}

/** Ribbons of polished steel on a round dark plinth in the water. */
function sculpture(m: Model) {
  const [x, z] = [-86.6, -20.5];
  const steel = chrome("#e4e6e6");
  m.at(x, ground(x, z), z, 0, () => {
    m.solid(
      oval(4.1, 4.1, 28),
      0,
      0.5,
      paint("#dfd9ce", 0.5),
      paint("#2c3133"),
    );
    m.solid(oval(2.9, 2.9, 24), 0.5, 1.1, paint("#2f3335"), paint("#23282a"));
    for (let k = 0; k < 6; k++) {
      const turn = (k / 6) * Math.PI * 2;
      const line = Array.from({ length: 15 }, (_, i): Vec => {
        const t = i / 14;
        const r = 1.7 * Math.sin(Math.PI * (0.12 + t * 0.86)) + 0.25;
        const q = turn + t * (4.4 + k * 0.35);
        return [
          Math.cos(q) * r,
          1 + t * (6.2 + (k % 3) * 1.1),
          Math.sin(q) * r,
        ];
      });
      m.bar(line, 0.2, steel, 5, 0.07);
    }
  });
}

export function uptownPlaza() {
  const m = new Model(900);
  const base: Point[] = [
    [-152, -96],
    [-162, -80],
    [-168.5, -60],
    [-169, -46],
    [-168.5, -15],
    [-165.5, 9],
    [-161.5, 24],
    [-131, 26.5],
    [-117.5, 31.8],
    [-95, 32],
    [-82, 32],
    [-70, 20],
    [-46, -72],
    [-47, -84],
    [-62, -92],
    [-82, -84],
    [-104, -91],
    [-126, -90],
    [-138, -98],
  ];
  floor(m, base, over(0.1), DARK);
  // Pale ways: round the lawn, along the podium and through the plaza.
  const ringway = curve([...LAWN_RING.slice(1), LAWN_RING[0]], false, 5);
  const middle: Point = [-103, -47];
  const wider = (k: number) =>
    ringway.map(
      ([x, z]): Point => [
        middle[0] + (x - middle[0]) * k,
        middle[1] + (z - middle[1]) * k,
      ],
    );
  band(m, wider(1.2), 3.4, 0.14);
  band(
    m,
    curve([
      [-62, -78],
      [-73, -52],
      [-79, -28],
      [-83, -8],
      [-90, 22],
    ]),
    3.2,
    0.16,
  );
  band(
    m,
    curve([
      [-84, 30],
      [-108, 21],
      [-124, 8],
      [-128, -8],
      [-116, -20],
      [-96, -25],
      [-80, -27],
    ]),
    2.6,
    0.18,
  );
  band(
    m,
    curve([
      [-164, -20],
      [-150, -10],
      [-136, -7],
      [-128, -8],
    ]),
    2.6,
    0.2,
  );
  band(
    m,
    curve([
      [-133, 25],
      [-141, 8],
      [-150, -10],
      [-158, -26],
      [-162, -44],
    ]),
    1.4,
    0.22,
  );
  const lawn = [LAWN_RING[0], ...curve(LAWN_RING.slice(1), false, 4)];
  floor(m, lawn, over(0.24), LAWN);
  const closed = even([...lawn, lawn[0]], 3);
  m.bar(
    closed.map(([x, z]): Vec => [x, ground(x, z) + 0.16, z]),
    0.2,
    PALE,
    4,
  );
  // Gardens and a way through them lie between the stage and the car park.
  const way = curve([
    [-52, -88],
    [-64, -100],
    [-82, -106],
    [-88, -114],
  ]);
  band(m, way, 6, 0.12);
  band(
    m,
    curve([
      [-150, -97],
      [-132, -104],
      [-110, -104],
      [-92, -108],
    ]),
    4,
    0.12,
  );
  for (const bed of [
    [
      [-128, -93],
      [-106, -94],
      [-84, -88],
      [-66, -95],
      [-82, -102],
      [-108, -101],
    ],
    [
      [-146, -103],
      [-130, -107],
      [-112, -107],
      [-106, -111],
      [-116, -113],
      [-134, -109],
    ],
    [
      [-46, -94],
      [-28, -97],
      [-4, -92],
      [6, -98],
      [-20, -106],
      [-48, -106],
      [-60, -100],
    ],
  ] as Point[][])
    floor(m, curve(bed, true, 4), over(0.16), BED);
  stage(m);
  gateway(m);
  pavilion(m);
  island(
    m,
    curve(
      [
        [-112, -15],
        [-117.5, -10],
        [-116, -3],
        [-112.5, 4],
        [-106, 11],
        [-98.6, 13.6],
        [-91.5, 10.5],
        [-87.2, 4],
        [-86.5, -2],
        [-93, -0.5],
        [-100, -5],
        [-104, -13],
      ],
      true,
      3,
    ),
  );
  island(
    m,
    curve(
      [
        [-169, -40],
        [-164, -31.5],
        [-153.5, -28.8],
        [-156, -35],
        [-161, -43],
        [-167.5, -55],
        [-169, -50],
      ],
      true,
      3,
    ),
  );
  pools(m);
  sculpture(m);
  // Loose seats like pebbles beside the podium and the lawn.
  m.fine = true;
  const seats = ["#4a4f86", "#d07a5b", "#8a6fae"].map((c) => metal(c));
  for (const [x, z, dx, dz] of [
    [-96, -26, 2.3, -0.3],
    [-78, -10, -0.4, 2.2],
  ])
    for (let i = 0; i < 6; i++)
      m.add(
        new THREE.SphereGeometry(0.95, 10, 6)
          .scale(1.15, 0.42, 0.9)
          .translate(x + dx * i, 0.25, z + dz * i),
        seats[i % 3],
      );
  m.fine = false;
  return m.build();
}
