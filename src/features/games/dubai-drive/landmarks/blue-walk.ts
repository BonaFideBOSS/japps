// The sea walk of Bluewaters Island: boards along a railing of wire mesh, warm
// paving, terraces with steps and planted walls, kiosks, benches with light
// below them, the landing stage and the square round the wheel. Lines are
// mapped; furniture follows two walks along it at dusk and by night, its exact
// spots are set by rule.
import {
  black,
  corten,
  LANE,
  LIFT,
  line,
  lit,
  Site,
  soot,
  timber,
  WHITE,
} from "./blue-kit";
import { planks, washed } from "./blue-skin";
import { fabric, grow, lamp, leaf, paint, turned, type Vec } from "./coat";
import { PLAN } from "./jbr-kit";
import type { Point } from "./kit";
import { boards, clipped, ribs } from "./marina-walk-skin";

/** Middle of the southern half, and of the square with the wheel. */
const SOUTH: Point = [-1490, 40];
const NORTH: Point = [-1520, -180];
const place = ([x, z]: Point): Point => [x + PLAN[0], z + PLAN[1]];
export const SEA_WALK: {
  name: string;
  at: Point;
  build: () => ReturnType<Site["build"]>;
}[] = [
  { name: "Bluewaters sea walk", at: place(SOUTH), build: southWalk },
  { name: "Bluewaters square", at: place(NORTH), build: northWalk },
];

const T = LANE;
/** Railing behind the rocks, and of the terraces above the walk; north to south. */
const QUAY: Point[] = [
  [-1470.4, -81.4],
  [-1501.6, 191.5],
];
const NOSE: Point[] = [
  [-1505.8, -288.2],
  [-1499, -273.4],
  [-1495.4, -259],
  [-1493.8, -243.1],
  [-1493.7, -228.4],
  [-1496.9, -210.3],
  [-1503.5, -195.3],
  [-1515.6, -176.4],
  [-1502.9, -103],
  [-1470.4, -81.4],
];
const TERRACE: Point[] = [
  [-1479, -68.6],
  [-1483.2, -33],
  [-1486.9, 0],
  [-1490.8, 33],
  [-1499, 107],
];

const cream = planks("#b9ac97", "#a3957f", 0.4, 0.2, {
  turn: 1.457,
  glow: 0.85,
});
const grey = planks("#8b8a8c", "#66666a", 1.2, 0.6, { turn: 0.2, glow: 0.3 });
const wood = planks("#93704d", "#7d6041", 2.4, 0.145, { turn: 1.457, glow: 1 });
const stonework = washed("#b5ada0", "#ffcf8f", 0.35, {
  at: T,
  fall: 1.4,
  w: 3.4,
  h: 3,
});
const hedge = clipped("#55713a");
const flowers = clipped("#4d6a35", "#c0476a");
const steel = paint("#8f9292", 0.5);

/** x of a line that runs southwards, at z. */
const across = (path: Point[], z: number) => {
  let i = 1;
  while (i < path.length - 1 && z > path[i][1]) i++;
  const [a, b] = [path[i - 1], path[i]];
  return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
};
const quay = (z: number) => across(QUAY, z);
const wall = (z: number) => across(TERRACE, z);
/** The walk runs a little west of south. */
const LEAN = 1.457;

function bench(s: Site, [x, z]: Point, long: number, turn = LEAN) {
  const { m } = s;
  const [u, v] = s.p([x, z]);
  m.at(u, 0.08, v, turn, () => {
    m.box([0, 0.14, 0], [long, 0.34, 0.6], ribs("#7d3a26", 0.07, "#2a1410"));
    m.fine = true;
    m.box([0, 0.02, 0], [long - 0.3, 0.1, 0.42], line);
    m.box(
      [long / 2 - 0.3, 0.48, 0],
      [0.5, 0.42, 0.6],
      ribs("#7d3a26", 0.07, "#2a1410"),
    );
    m.fine = false;
  });
}

/** Rust-brown mast with one lamp over the walk, some with a banner. */
function mast(s: Site, [x, z]: Point, banner: string | null, turn = 0) {
  const { m } = s;
  const [u, v] = s.p([x, z]);
  m.at(u, 0, v, turn, () => {
    m.box([0, 0, 0], [0.17, 6.4, 0.17], corten(0.1, 0.1));
    m.box([0.55, 6.26, 0], [1.2, 0.12, 0.14], soot);
    m.box([1, 6.2, 0], [0.46, 0.08, 0.34], lamp("#ffd9a0", 1));
    if (banner) m.box([-0.55, 3.9, 0], [0.85, 2, 0.04], paint(banner, 0.6));
  });
}

/** A stall: timber foot, lit shelves, a black frame and roof. */
function kiosk(s: Site, [x, z]: Point, accent: string, turn = LEAN) {
  const { m } = s;
  const [u, v] = s.p([x, z]);
  m.at(u, 0.08, v, turn, () => {
    m.box([0, 0, 0], [3.4, 1.05, 2.2], ribs("#8a5a36", 0.12, "#3a2415"));
    m.box([0, 1.05, 0], [3.3, 0.06, 2.1], paint("#e8e4da", 0.8));
    m.box([0, 2.55, 0], [3.6, 0.3, 2.5], black);
    m.box([0, 2.5, 0], [3.1, 0.05, 2], lamp("#fff1d6", 1));
    for (const a of [-1.62, 1.62])
      for (const b of [-1.02, 1.02])
        m.box([a, 1.05, b], [0.1, 1.5, 0.1], black);
    m.box([-1.1, 1.1, -0.4], [0.9, 1.4, 0.9], lamp(accent, 0.7));
    m.fine = true;
    m.box([0.6, 1.1, -0.2], [1.4, 0.5, 0.7], lamp("#cfe9f0", 0.5));
    m.box([0, 2.62, 1.27], [2, 0.2, 0.03], lamp("#ffffff", 0.9));
    m.fine = false;
  });
}

function parasol(
  s: Site,
  [x, z]: Point,
  y: number,
  wide: number,
  look: ReturnType<typeof fabric>,
) {
  const { m } = s;
  const [u, v] = s.p([x, z]);
  m.box([u, y, v], [0.08, 2.7, 0.08], timber);
  turned(
    m,
    [u, y + 2.25, v],
    [
      [wide, 0],
      [wide, 0.18],
      [0.05, 0.95],
    ],
    look,
    8,
  );
  // A table with four chairs below it.
  m.fine = true;
  m.box([u, y + 0.7, v], [1.1, 0.06, 1.1], paint("#efece4", 0.6));
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    m.box([u + a * 0.95, y + 0.4, v + b * 0.95], [0.46, 0.06, 0.46], timber);
    m.box(
      [u + a * 1.16, y + 0.4, v + b * 1.16],
      [a ? 0.05 : 0.46, 0.45, b ? 0.05 : 0.46],
      timber,
    );
  }
  m.fine = false;
}

/** Bare metal tree with a light at every twig. */
function glowTree(s: Site, [x, z]: Point, y: number) {
  const { m } = s;
  const [u, v] = s.p([x, z]);
  const rust = paint("#7a4a30", 0.5);
  m.bar(
    [
      [u, y, v],
      [u, y + 2.2, v],
    ],
    0.07,
    rust,
    5,
  );
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9;
    const [c, d] = [Math.cos(a), Math.sin(a)];
    const top: Vec = [u + c * 1.25, y + 3.4 + (i % 3) * 0.35, v + d * 1.25];
    m.bar([[u, y + 1.7 + i * 0.07, v], top], 0.04, rust, 3);
    m.bar(
      [
        [u + c * 0.75, y + 2.75, v + d * 0.75],
        top,
        [top[0] + c * 0.3, top[1] + 0.1, top[2] + d * 0.3],
      ],
      0.035,
      line,
      3,
    );
  }
}

/** Sign of dark green metal with a pale plan of the island. */
function plan(s: Site, [x, z]: Point, turn: number) {
  const [u, v] = s.p([x, z]);
  s.m.at(u, 0.05, v, turn, () => {
    s.m.box([0, 0, 0], [1, 2.3, 0.22], paint("#23413a", 0.4));
    s.m.box([0, 0.55, 0.12], [0.74, 1.5, 0.02], lamp("#e8e2d6", 0.35));
  });
}

function southWalk() {
  const s = new Site(SOUTH, 330, LIFT);
  const { m } = s;
  const flat = (list: Point[], y: number, look: typeof cream) =>
    m.solid(s.ring(list), -LIFT - 1.2, y, stonework, look);
  // Down to the garden below the bridges.
  m.sheet(
    1,
    1,
    (u, v): Vec => {
      const [x, z] = s.p([
        -1508.4 - 15.6 * u - 9 * v,
        211.6 - 7.6 * u + 13 * v,
      ]);
      return [x, 0.07 - (LIFT - 0.05) * v, z];
    },
    cream,
    [17, 16],
  );
  flat(
    [
      [-1468.9, -82.4],
      [-1500.2, 191.5],
      [-1508, 212],
      [-1524, 204],
      [-1522, 186],
      [-1514, 104],
      [-1499, 107],
      [-1490.8, 33],
      [-1486.9, 0],
      [-1483.2, -33],
      [-1479, -68.6],
      [-1484, -77],
      [-1475, -79],
    ],
    0.07,
    cream,
  );
  flat([...QUAY, [-1504.8, 191.2], [-1473.6, -81]], 0.1, wood);
  s.fence([
    [-1470.6, 0.1, -81],
    [-1501.8, 0.1, 191],
  ]);
  // Low bronze lamps along the terrace mark the walls at night.
  const stairs: Point[] = [
    [-2.6, 2.6],
    [31.5, 36.5],
    [62.6, 67.4],
  ];
  const ramp: Point = [5, 28];
  for (let z = -31; z < 104; z += 3.4) {
    if (stairs.some(([a, b]) => z > a - 1 && z < b + 0.4)) continue;
    if (z > ramp[0] - 1 && z < ramp[1]) continue;
    s.band(
      [wall(z + 0.9), z + 0.9],
      [wall(z), z],
      0.05,
      T - 0.1,
      paint("#5f5c58", 0.25),
      { out: 0.04 },
    );
  }
  const runs: Point[] = [
    [-66, -4],
    [4.2, 30],
    [37.4, 61],
    [68.6, 103],
  ];
  for (const [a, b] of runs) {
    s.fence(
      [
        [wall(a) - 0.2, T, a],
        [wall(b) - 0.2, T, b],
      ],
      { rail: steel },
    );
    // Planting at the foot of the wall.
    for (let z = a + 2; z + 6 < b; z += 9) {
      if (z + 6 > ramp[0] && z < ramp[1]) continue;
      const deep = 1.5;
      const ring: Point[] = [
        [wall(z) + 0.05, z],
        [wall(z) + deep, z],
        [wall(z + 6) + deep, z + 6],
        [wall(z + 6) + 0.05, z + 6],
      ];
      m.solid(
        s.ring(ring),
        0,
        0.7 + 0.2 * Math.sin(z),
        Math.sin(z * 3) > 0.3 ? flowers : hedge,
        hedge,
      );
    }
  }
  for (const [a, b] of stairs) {
    const mid = (a + b) / 2;
    s.steps(
      [wall(mid), mid],
      -Math.PI / 2 + 0.114,
      b - a,
      [0.05, T + 0.03],
      3,
      stonework,
    );
    for (const z of [a, b])
      s.fence(
        [
          [wall(z), T, z],
          [wall(z) + 3, 0.1, z],
        ],
        { rail: timber, step: 1.5 },
      );
  }
  // A ramp climbs northwards before the terrace.
  const wide = 1.9;
  const at = (z: number, out: number): Point => s.p([wall(z) + out, z]);
  const lift = (z: number) =>
    T - ((T - 0.07) * (z - ramp[0])) / (ramp[1] - ramp[0]);
  m.sheet(
    1,
    1,
    (u, v): Vec => {
      const z = ramp[1] + (ramp[0] - ramp[1]) * v;
      const [x, y] = at(z, wide * (1 - u));
      return [x, lift(z), y];
    },
    cream,
    [wide, 23],
  );
  m.sheet(
    1,
    1,
    (u, v): Vec => {
      const z = ramp[1] + (ramp[0] - ramp[1]) * u;
      const [x, y] = at(z, wide);
      return [x, lift(z) * v, y];
    },
    stonework,
    [23, T],
  );
  s.fence([
    [wall(ramp[0]) + wide, lift(ramp[0]), ramp[0]],
    [wall(ramp[1]) + wide, 0.08, ramp[1]],
  ]);
  // Along the boards: timber bollards, masts, benches and stalls.
  m.fine = true;
  for (let z = -76; z < 186; z += 2.4) {
    if (z % 33 > 24) continue;
    const [x, y] = s.p([quay(z) - 3.5, z]);
    m.box([x, 0.07, y], [0.2, 0.85, 0.2], timber, 0.11);
  }
  m.fine = false;
  let k = 0;
  for (let z = -64; z < 186; z += 24, k++)
    mast(
      s,
      [quay(z) - 3.6, z],
      ["#9c1f3c", null, "#1f4038"][k % 3],
      Math.PI - 0.114,
    );
  for (const z of [-57, -33, 13, 37, 60, 86, 109, 134])
    bench(s, [quay(z) - 3.9, z], 3.4);
  for (const [z, color] of [
    [-46, "#f4c22c"],
    [-11, "#7a2f86"],
    [23, "#efe3cf"],
    [51, "#f0efe9"],
    [76, "#d8362e"],
    [99, "#efe3cf"],
    [146, "#f4c22c"],
  ] as const)
    kiosk(s, [quay(z) - 4.6, z], color);
  plan(s, [wall(-6) + 1.3, -6], 1.2);
  plan(s, [wall(70) + 1.6, 70], 1.2);
  plan(s, [quay(118) - 4.4, 118], 2.6);
  // Parasols on the terraces: pale at Miya and Besar, orange further south.
  const pale = fabric("#e6dfd0", 0.7);
  const orange = fabric("#cf4a26", 0.6);
  for (const [z, look] of [
    [-24, pale],
    [-19, pale],
    [-8, pale],
    [-12.6, pale],
    [7, pale],
    [12, pale],
    [17, pale],
    [40, orange],
    [45, orange],
    [51, pale],
    [56, pale],
    [74, orange],
    [79, orange],
    [84, orange],
    [91, pale],
  ] as const)
    parasol(s, [wall(z) - 2.6, z], T, 1.7, look);
  m.fine = true;
  for (const z of [-28, 3.6, 29, 57, 95]) glowTree(s, [wall(z) - 1.2, z], T);
  m.fine = false;
  domes(s);
  landing(s);
  return s.build(180);
}

/** Dining domes of white ribs on the terrace below the bridge. */
function domes(s: Site) {
  const { m } = s;
  const floor: Point[] = [
    [-1522.6, 160],
    [-1509.4, 160],
    [-1513.4, 201],
    [-1525, 192],
  ];
  m.solid(s.ring(floor), -0.2, 0.22, soot, boards("#7d6f62", 0.15));
  const rib = lamp("#fff0d8", 0.9);
  m.fine = true;
  for (let i = 0; i < 12; i++) {
    const [x, z] = s.p([
      -1520 + (i % 3) * 4.3 - i * 0.17,
      164 + Math.floor(i / 3) * 7.4 + (i % 2) * 1.6,
    ]);
    const r = 1.75;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      m.sheet(
        1,
        5,
        (u, v): Vec => {
          const t = -0.35 + v * 1.75;
          const w = (u - 0.5) * 0.09;
          const d = Math.cos(t) * r;
          return [
            x + Math.cos(a) * d - Math.sin(a) * w,
            1 + Math.sin(t) * r,
            z + Math.sin(a) * d + Math.cos(a) * w,
          ];
        },
        rib,
      );
    }
    turned(
      m,
      [x, 2.62, z],
      [
        [0.5, 0],
        [0.42, 0.18],
        [0, 0.22],
      ],
      paint("#7a1f28", 0.4),
      8,
    );
    turned(
      m,
      [x, 0.22, z],
      [
        [1.6, 0],
        [1.6, 0.45],
        [1.1, 0.45],
        [1.1, 0.2],
      ],
      paint("#ded7c8", 0.5),
      10,
    );
    m.box([x, 0.22, z], [0.7, 0.72, 0.7], paint("#f2efe8", 0.5));
    m.box(
      [x + 2.1, 0.22, z + 1.6],
      [0.7, 0.9, 0.7],
      clipped("#5c7a3a", "#d06a8a"),
    );
  }
  m.fine = false;
}

/** The floating stage for water buses. */
function landing(s: Site) {
  const { m } = s;
  // Its deck floats half a metre above the sea.
  const y = -1.05 - LIFT;
  const top = boards("#9a958c", 0.14);
  const side = paint("#55534f", 0.15);
  for (const [ring, w] of [
    [
      [
        [-1466.3, 163.5],
        [-1456.4, 73.1],
        [-1450.9, 73.8],
        [-1461.2, 168.6],
      ],
      1,
    ],
    [
      [
        [-1470.2, 199],
        [-1467.3, 199.4],
        [-1463.4, 164],
        [-1466.6, 163.8],
      ],
      0,
    ],
  ] as [Point[], number][]) {
    const p = s.ring(ring);
    m.solid(p, -2.2, y, side, top);
    const [a, b] = w ? [ring[0], ring[1]] : [ring[0], ring[3]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let d = 5; d < l; d += 11) {
      const [u, v] = s.p([
        a[0] + ((b[0] - a[0]) * d) / l + (w ? 5.4 : 3.1),
        a[1] + ((b[1] - a[1]) * d) / l,
      ]);
      m.bar(
        [
          [u, -4, v],
          [u, y + 2.6, v],
        ],
        0.2,
        paint("#2a2c2e", 0.1),
        7,
      );
      turned(
        m,
        [u, y + 2.6, v],
        [
          [0.24, 0],
          [0, 0.4],
        ],
        paint("#e8e8e4", 0.4),
        7,
      );
    }
  }
  // The gangway comes down from a gate at the railing.
  const [a, b] = [s.p([-1489.6, 164]), s.p([-1466, 166.6])];
  const path: Vec[] = [
    [a[0], 0.1, a[1]],
    [a[0] + 4, 0.1, a[1] + 0.45],
    [b[0], y + 0.1, b[1]],
  ];
  m.run(
    path,
    [
      [-1.1, -0.35],
      [1.1, -0.35],
      [1.1, 0],
      [-1.1, 0],
      [-1.1, -0.35],
    ],
    steel,
  );
  for (const e of [-1.05, 1.05])
    m.run(
      path,
      [
        [e, 1],
        [e, 1.06],
      ],
      steel,
    );
  m.fine = true;
  for (const e of [-1.05, 1.05])
    m.run(
      path,
      [
        [e, 0.5],
        [e, 0.53],
      ],
      steel,
    );
  m.fine = false;
  m.box([a[0], 0, a[1]], [0.3, 3, 2.8], paint("#2b4a6a", 0.3));
}

function northWalk() {
  const s = new Site(NORTH, 330, LIFT);
  const { m } = s;
  // Grey stone round the wheel, boards along the water.
  const rim: Point[] = Array.from({ length: 15 }, (_, i) => {
    const a = 0.72 + (i / 14) * 4.9;
    return [-1591 + Math.cos(a) * 99, -237 + Math.sin(a) * 99];
  });
  const land: Point[] = [
    [-1478, -76.5],
    [-1468.9, -82.4],
    [-1501.4, -102.1],
    [-1514.1, -176.1],
    [-1502.1, -194.6],
    [-1495.4, -209.8],
    [-1492.2, -228.3],
    [-1492.3, -243.2],
    [-1493.9, -259.3],
    [-1497.5, -273.9],
    [-1504.4, -288.8],
    ...rim.reverse().filter(([x]) => x > -1656),
    [-1556, -131],
    [-1545.3, -134.2],
    [-1533.4, -139],
    [-1521, -146.6],
    [-1513, -128],
    [-1507.5, -98],
    [-1494, -88],
    [-1484, -77],
  ];
  m.solid(s.ring(land), -LIFT - 1.2, 0.05, stonework, grey);
  const inner: Point[] = NOSE.map(([x, z], i) => {
    const [a, b] = [
      NOSE[Math.max(i - 1, 0)],
      NOSE[Math.min(i + 1, NOSE.length - 1)],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [x - ((b[1] - a[1]) / l) * 2.9, z + ((b[0] - a[0]) / l) * 2.9];
  });
  m.plate({ y: 0.09, p: s.ring([...NOSE, ...inner.reverse()]) }, wood);
  s.fence(NOSE.map(([x, z]): Vec => [x - 0.2, 0.08, z]));
  // Broad steps to the terraces of the restaurants.
  const flight = (a: Point, b: Point) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(-(a[1] - b[1]) / l, -(b[0] - a[0]) / l);
    s.steps(
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      turn,
      l,
      [0.05, T + 0.03],
      3.6,
      stonework,
    );
  };
  flight([-1493.6, -88], [-1484, -77.4]);
  flight([-1484, -76.6], [-1479.2, -68.8]);
  flight([-1519.6, -143], [-1514, -124.6]);
  s.fence(
    [
      [-1507.7, T, -98.4],
      [-1513.2, T, -123],
    ],
    { rail: steel },
  );
  s.fence(
    [
      [-1494.6, T, -88.6],
      [-1507, T, -97.6],
    ],
    { rail: steel },
  );
  // A bed with agaves and the wall with its dark stripes.
  const bed: Point[] = [
    [-1507.2, -98.6],
    [-1505, -99],
    [-1510.4, -123],
    [-1512.8, -122.6],
  ];
  m.solid(s.ring(bed), 0, 0.42, stonework, clipped("#5f7b4a"));
  const hill: Point[] = [
    [-1494, -88.4],
    [-1493, -91.4],
    [-1505, -100],
    [-1507.4, -98],
  ];
  m.solid(s.ring(hill), 0, 1.7, hedge, hedge);
  m.fine = true;
  for (let i = 0; i < 16; i++) {
    const [x, z] = s.p([-1506.4 - i * 0.33, -100 - i * 1.42]);
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9 + i;
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          x + Math.cos(a) * v * 0.7 - Math.sin(a) * (u - 0.5) * 0.12 * (1 - v),
          0.4 + v * 0.75,
          z + Math.sin(a) * v * 0.7 + Math.cos(a) * (u - 0.5) * 0.12 * (1 - v),
        ],
        leaf("#6f8f62"),
      );
    }
  }
  // White stone seats in an arc before the wheel.
  for (let i = 0; i < 15; i++) {
    const a = 0.98 + i * 0.075;
    const [x, z] = s.p([-1592 + Math.cos(a) * 82, -237 + Math.sin(a) * 82]);
    m.box(
      [x, 0.05, z],
      [1.1, 0.5, 0.55],
      paint("#e6e4df", 0.5),
      -a + Math.PI / 2,
    );
  }
  m.fine = false;
  bench(s, [-1549, -145], 4, 0.3);
  bench(s, [-1476, -84], 3.4, 0.55);
  bench(s, [-1486, -89.4], 3.4, 0.55);
  let k = 0;
  for (const [x, z] of [
    [-1482, -86.4],
    [-1504.6, -112],
    [-1509, -138],
    [-1513, -166],
    [-1506, -196],
    [-1496.6, -222],
    [-1496.4, -250],
    [-1501, -276],
  ] as Point[])
    mast(s, [x - 0.6, z], ["#9c1f3c", "#1f4038", null][k++ % 3], Math.PI);
  // Tall rusty poles stand in a loose row at the water.
  for (const [x, z, h] of [
    [-1500, -201, 13],
    [-1497.6, -206, 11],
    [-1495.2, -219, 14],
    [-1494.8, -226, 11.5],
    [-1494.8, -240, 13.5],
    [-1496, -254, 12],
    [-1499, -268, 14],
  ] as const) {
    const [u, v] = s.p([x - 2.4, z]);
    m.box([u, 0, v], [0.24, h, 0.24], corten(0.1, 0.4), 0.3);
    m.fine = true;
    for (let y = h * 0.5; y < h; y += 1.2)
      m.box([u, y, v], [0.5, 0.14, 0.32], soot, 0.3);
    m.fine = false;
  }
  for (const [x, z, color, turn] of [
    [-1516.4, -146, "#b9d8ff", 1.75],
    [-1518.4, -156, "#f4c22c", 1.75],
    [-1502.6, -214, "#f0efe9", 1.9],
  ] as const)
    kiosk(s, [x, z], color, turn);
  plan(s, [-1512, -150], 1.5);
  const [x, z] = s.p([-1553, -148]);
  m.box([x, 0, z], [0.9, 3.1, 0.24], paint("#4a2a1e", 0.4), 0.2);
  pavilion(s);
  return s.build(200);
}

/** The white house with petals where guests of the wheel are looked after. */
function pavilion(s: Site) {
  const { m } = s;
  const [x, z] = s.p([-1521, -224]);
  const shell = washed("#f0eef0", "#a06cff", 1.3, {
    at: 0.2,
    foot: true,
    fall: 9,
    w: 9,
    h: 9,
  });
  m.at(x, 0, z, -0.5, () => {
    m.solid(
      grow(
        [
          [-8, -3],
          [8, -3],
          [8, 3],
          [-8, 3],
        ],
        0,
      ),
      0,
      2.9,
      lit(WHITE, 2.8, 0.9),
      shell,
    );
    m.box([0, 0.9, 3.04], [9, 1.4, 0.1], lamp("#fff2dc", 0.8));
    for (const c of [-3.6, 5]) {
      m.bar(
        [
          [c, 0, 3.6],
          [c, 2.6, 3.6],
        ],
        0.5,
        shell,
        8,
        0.3,
      );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        m.sheet(
          2,
          3,
          (u, v): Vec => {
            const r = 0.3 + 4.4 * v;
            const w =
              (u - 0.5) * (0.5 + 3.6 * Math.sin(Math.min(v * 1.9, 2.4)));
            return [
              c + Math.cos(a) * r - Math.sin(a) * w,
              2.5 + 3.4 * v ** 0.6 - Math.abs(u - 0.5) * 0.9 * v,
              3.6 + Math.sin(a) * r + Math.cos(a) * w,
            ];
          },
          shell,
        );
      }
    }
  });
  s.names.push({
    text: "GUEST SERVICE",
    at: [x - 1, 3.4, z + 3.4, -0.5],
    high: 0.5,
    color: "#ffffff",
  });
}
