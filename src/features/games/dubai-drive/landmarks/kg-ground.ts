// The ground of the corner at KG Tower: asphalt, block paving, the island with
// its gravel bed, the car park and the kerbs, after photographs of 25 December
// 2026. It lies a hand above the ground of the map and hides it; where streets
// lead on, it slopes down to them.
import { paint, paved } from "./coat";
import { type Ground, GroundSheet, refine } from "./jlt-plaza-ground";
import { level } from "./jlt-plaza-plan";
import { count, gravel, soft } from "./kg-kit";
import type { Point } from "./kit";
import type { Street } from "./street-kit";

/** Middle of the plaza in the world, and in the plan that places count in. */
export const CORNER: Point = [-14856, 14100];
const PLAN: Point = [-1256, 900];
/** Places in the plan of the marina (sites/marina-streets.json), as x and z. */
export const plan = (list: Point[]) =>
  list.map(([x, z]): Point => [x - PLAN[0], z - PLAN[1]]);
/** Top of kerbs and paving above the asphalt. */
export const KERB = 0.14;

const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(Math.max((v - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};
/**
 * Where streets lead on: a place at the end, the way out, metres of slope, and
 * the height of the street there.
 */
const ENDS: [Point, Point, number, number][] = [
  [[-1289, 857], [-0.6, -0.8], 11, -0.44],
  [[-1237, 944], [0.755, 0.657], 12, -0.12],
  [[-1166, 911], [0.957, 0.29], 13, -0.29],
];
/** Height of the ground, 0 on the asphalt of the corner. */
export function rise(x: number, z: number) {
  let y = 0;
  for (const [[px, pz], [ux, uz], long, low] of ENDS) {
    const [dx, dz] = [x + PLAN[0] - px, z + PLAN[1] - pz];
    if (Math.abs(dx * uz - dz * ux) < 17)
      y += low * smooth(0, long, dx * ux + dz * uz + long);
  }
  return y;
}

/** The plaza's kerb from the lane behind it round to the bays and the drive. */
const NEAR = soft(
  plan([
    [-1236.4, 944.8],
    [-1243, 939],
    [-1250, 932.9],
    [-1257, 926.8],
    [-1259.8, 923.3],
    [-1262.3, 918.5],
    [-1263.2, 914],
    [-1262.7, 909],
    [-1261, 904.5],
    [-1258, 900],
    [-1254, 896.2],
    [-1249.5, 893.8],
    [-1244, 893],
    [-1239, 893.3],
    [-1235, 894.6],
    [-1232.3, 895.9],
    [-1230.6, 897.6],
    [-1229.2, 899.3],
    [-1227, 900.3],
    [-1222, 901.7],
    [-1214.4, 903.9],
    [-1200, 908.3],
    [-1190.6, 911.1],
  ]),
  3,
);
/** Its point `i` of the list above. */
const near = (i: number) => i * 3;
/** Kerb of the walk before the stairs and the wall of the raised road. */
const FAR = soft(
  plan([
    [-1268.3, 917.6],
    [-1267.3, 919.6],
    [-1264.9, 923.5],
    [-1262.3, 927],
    [-1259.4, 930],
    [-1256.3, 933],
    [-1252.5, 936.5],
    [-1247, 941.3],
    [-1241, 946.5],
    [-1238.8, 948.4],
  ]),
  3,
);
/** Asphalt along the crash barrier above the building pit. */
const WEST = soft(
  plan([
    [-1293.4, 860.3],
    [-1286.5, 867.5],
    [-1281.5, 875.5],
    [-1279.3, 880],
    [-1277.8, 886],
    [-1276.3, 891],
    [-1274.8, 896],
    [-1273.3, 900.5],
    [-1271.8, 906],
    [-1270.3, 911.5],
    [-1268.3, 917.6],
  ]),
  2,
);
/** The other side, below the buildings, and Al Seba Street. */
const NORTH = soft(
  plan([
    [-1283.6, 853],
    [-1278, 860.4],
    [-1273.4, 867],
    [-1271, 871],
    [-1269, 873.5],
    [-1266, 876],
    [-1262.5, 878.7],
    [-1259, 880.2],
    [-1250, 882.3],
    [-1240, 884.8],
    [-1230, 888],
    [-1220, 891.6],
    [-1213.5, 894.1],
    [-1200, 898.3],
    [-1185, 902.9],
    [-1164.6, 909],
  ]),
  2,
);
const SOUTH = plan([
  [-1183, 912.4],
  [-1167.6, 916.4],
]);
/** Edge of the grey blocks round the house; red ones lie outside it. */
const BAND = soft(
  plan([
    [-1251.5, 924.2],
    [-1252.2, 922.5],
    [-1252.9, 920.2],
    [-1253.1, 918.1],
    [-1253.2, 916.1],
    [-1252.8, 914.1],
    [-1252.3, 912.5],
    [-1251.5, 910.6],
    [-1249.6, 907.8],
    [-1248.4, 906.4],
    [-1245.4, 904.4],
    [-1243.2, 903],
    [-1240.9, 901.9],
    [-1238.4, 901.3],
    [-1235.7, 901.2],
    [-1232.7, 901.6],
    [-1229.1, 902.5],
    [-1225.9, 903.7],
    [-1220, 905.6],
  ]),
  2,
);
const ISLAND = soft(
  plan([
    [-1272, 880.3],
    [-1271.2, 884],
    [-1270.4, 888],
    [-1269.8, 892],
    [-1268.9, 897],
    [-1268.4, 900.6],
    [-1267.8, 901.3],
    [-1267, 901],
    [-1266.4, 899.7],
    [-1264, 895.7],
    [-1261.3, 892.5],
    [-1258, 889.6],
    [-1255.4, 888],
    [-1254.8, 887.3],
    [-1255.1, 886.6],
    [-1258.9, 886],
    [-1263, 884.4],
    [-1266.8, 882.3],
    [-1270, 880],
    [-1271.3, 879.3],
    [-1272, 880.3],
  ]),
  3,
).slice(1);
const BED = plan([[-1266.05, 889.7]])[0];
/** The car park of KG Tower and the drive to it. */
const LOT = plan([
  [-1190.6, 911.1],
  [-1183, 912.4],
  [-1183.4, 918.6],
  [-1186.5, 929],
  [-1190.5, 943.5],
  [-1195.3, 947.3],
  [-1213.9, 931.2],
  [-1211.5, 919],
  [-1209.4, 911.4],
  [-1193, 916],
  [-1190.8, 914.6],
]);

/** Metres that keep the shades of the sheet clear of the lamps of its home. */
const AWAY = 700;

/** Pieces of ground in one mesh, laid out in x and z. */
class Sheet {
  private sheet = new GroundSheet();
  private turn = (line: Point[]) => line.map(([x, z]): Point => [x, -z - AWAY]);
  /** A surface `up` metres above the asphalt, its pattern turned by `way`. */
  lay(ring: Point[], ground: Ground, up = 0, way?: number) {
    this.sheet.lay(this.turn(ring), ground, up, way, 5);
    return this;
  }
  /** A kerb along a line, the asphalt on its left. */
  kerb(line: Point[], ground: Ground = "kerb", wide = 0.15, round = false) {
    this.sheet.kerb(this.turn(line), wide, KERB + 0.01, ground, round);
    return this;
  }
  strip(line: Point[], ground: Ground, out: [number, number], up = 0) {
    this.sheet.strip(this.turn(line), ground, out, up);
    return this;
  }
  build() {
    const mesh = this.sheet.build();
    const p = mesh.geometry.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i)];
      p.setXYZ(i, x, p.getY(i) - level(x, -z) + rise(x, z - AWAY), z - AWAY);
    }
    return mesh;
  }
}

/** A line of paint on the street, `wide` metres, over an open path. */
function stroke(
  m: Street,
  line: Point[],
  wide: number,
  hex: string,
  { up = 0.014, look = paint(hex, 0.02) } = {},
) {
  const path = refine(line, 4);
  const side = (k: number, s: number): Point => {
    const [a, b] = [path[Math.max(k - 1, 0)], path[k + 1] ?? path[k]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [
      path[k][0] + ((b[1] - a[1]) / l) * s,
      path[k][1] - ((b[0] - a[0]) / l) * s,
    ];
  };
  m.sheet(
    path.length - 1,
    1,
    (u, v) => {
      const [x, z] = side(Math.round(u * (path.length - 1)), wide * (0.5 - v));
      return [x, rise(x, z) + up, z];
    },
    look,
  );
}

const YELLOW = "#c8a24a";
const WHITE = "#cfd0cc";

function marks(m: Street) {
  const yellow: Point[][] = [
    plan([
      [-1284.6, 860.4],
      [-1281.5, 865],
      [-1276, 873],
      [-1273.5, 878.5],
      [-1272.6, 884.5],
      [-1271.3, 890],
      [-1270.4, 895.5],
      [-1269.2, 901],
      [-1267.6, 906.3],
    ]),
    plan([
      [-1283.6, 860.8],
      [-1280.2, 865.3],
      [-1275.5, 872.7],
      [-1271, 878.2],
      [-1266, 881.6],
      [-1260, 884],
      [-1253, 885.9],
      [-1249, 886.9],
    ]),
    plan([
      [-1249.5, 887],
      [-1254, 888.4],
      [-1259, 891],
      [-1263, 895],
      [-1265.7, 900],
      [-1267.2, 906.3],
    ]),
    plan([
      [-1286.2, 866],
      [-1282, 873],
      [-1279, 879.4],
      [-1277, 886],
      [-1276, 890],
    ]),
  ];
  yellow.push(
    plan([
      [-1279, 860.4],
      [-1273.9, 867.2],
      [-1270.4, 872],
    ]),
  );
  for (const line of yellow) stroke(m, soft(line, 3), 0.18, YELLOW);
  const white = (list: Point[], wide = 0.12) =>
    stroke(m, plan(list), wide, WHITE);
  white([
    [-1249.5, 886.9],
    [-1238, 889.8],
    [-1228, 893],
  ]);
  white(
    [
      [-1272.6, 906.3],
      [-1268.3, 904.8],
    ],
    0.3,
  );
  // Lanes and parking bays of Al Seba Street.
  const e: Point = [0.957, 0.29];
  const lane = (t: number, n: number): Point => [
    -1212.5 + e[0] * t - e[1] * n,
    897.5 + e[1] * t + e[0] * n,
  ];
  for (let t = -18; t < 34; t += 6.2) white([lane(t, 0), lane(t + 2, 0)]);
  white([lane(-17, 4.1), lane(20.5, 4.1)], 0.1);
  for (let t = -16.6; t < 22; t += 6.1)
    white([lane(t, 4.15), lane(t, 6.3)], 0.1);
  // The crossing behind the plaza, its strips along the lane.
  for (const i of count(0, 5)) {
    const [x, z] = [-1258.5 + i * 0.85 * 0.52, 928.9 + i * 0.85 * 0.62 - 1.6];
    white(
      [
        [x - 1, z - 0.9],
        [x + 1, z + 0.9],
      ],
      0.42,
    );
  }
  // Arrows, five metres long.
  const arrow = (from: Point, to: Point, bend = false) => {
    const [a, b] = plan([from, to]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, w] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const p = (t: number, s: number): Point => [
      a[0] + u * t - w * s,
      a[1] + w * t + u * s,
    ];
    const y = rise(...a) + 0.016;
    const look = paint(WHITE, 0.02);
    m.plate(
      { y, p: [p(0, -0.09), p(l - 1.9, -0.09), p(l - 1.9, 0.09), p(0, 0.09)] },
      look,
    );
    m.plate({ y, p: [p(l - 1.9, -0.42), p(l, 0), p(l - 1.9, 0.42)] }, look);
    if (bend)
      m.plate(
        { y, p: [p(l - 3.1, 0.09), p(l - 2.6, 1.1), p(l - 3.4, 0.5)] },
        look,
      );
  };
  arrow([-1263.9, 902.7], [-1265.3, 907.5]);
  arrow([-1264.6, 919.5], [-1262.1, 923.7]);
  arrow([-1272.7, 898.4], [-1271.4, 903.6]);
  arrow([-1222.4, 897.2], [-1227.4, 895.6], true);
  arrow([-1204.2, 916.8], [-1201.4, 915.6]);
  arrow([-1189, 924], [-1190.6, 919.6]);
  arrow([-1187.4, 920], [-1186.4, 924.4]);
  // The car park: number 105, lanes in short strokes.
  for (const digit of [
    [
      [-0.42, 0],
      [-0.42, 0.6],
    ],
    [
      [-0.16, 0],
      [-0.16, 0.6],
      [0.16, 0.6],
      [0.16, 0],
      [-0.16, 0],
    ],
    [
      [0.65, 0.6],
      [0.36, 0.6],
      [0.36, 0.34],
      [0.65, 0.34],
      [0.65, 0],
      [0.36, 0],
    ],
  ])
    white(
      digit.map(([r, u]): Point => [-1206.5 - u, 913.6 - r]),
      0.1,
    );
  for (const i of count(0, 5))
    white(
      [
        lane(8.4 + i * 1.75, 17.3 + i * 0.05),
        lane(9.3 + i * 1.75, 17.3 + i * 0.05),
      ],
      0.1,
    );
  for (const i of count(0, 5))
    white(
      [
        lane(27.5 - i * 0.62, 17.2 + i * 1.35),
        lane(27.2 - i * 0.62, 17.9 + i * 1.35),
      ],
      0.1,
    );
}

/** Orange posts that bend, along the yellow lines round the island. */
function posts(m: Street) {
  const lines = [
    plan([
      [-1281.9, 864.4],
      [-1276.2, 872.8],
      [-1273.8, 878.4],
      [-1272.9, 884.5],
      [-1271.6, 890],
      [-1270.7, 895.5],
      [-1269.4, 901.4],
      [-1268.2, 905.6],
    ]),
    plan([
      [-1273.6, 876.4],
      [-1270.4, 879.8],
      [-1266, 882.6],
      [-1260.4, 884.9],
      [-1255.6, 886],
    ]),
  ];
  const orange = paint("#d8492c", 0.12);
  const pale = paint("#e9e6df", 0.1);
  m.fine = true;
  for (const line of lines)
    for (const [x, z] of refine(line, 1.15)) {
      const y = rise(x, z);
      m.box([x, y, z], [0.2, 0.05, 0.2], paint("#3a3634", 0.02));
      m.box([x, y + 0.05, z], [0.075, 0.7, 0.075], orange, 0.6);
      for (const h of [0.42, 0.58])
        m.box([x, y + h, z], [0.08, 0.07, 0.08], pale, 0.6);
    }
  m.fine = false;
}

export function kgGround(m: Street) {
  const s = new Sheet();
  // Streets: one piece round the plaza's kerb.
  s.lay(
    [...WEST, ...FAR.slice(1), ...NEAR, ...SOUTH, ...[...NORTH].reverse()],
    "asphalt",
  );
  s.lay(LOT, "blocks", 0.03, 0.3);
  // The strip between the lane and the back of the house.
  s.lay(
    [
      NEAR[near(2)],
      ...NEAR.slice(0, near(2)).reverse(),
      ...plan([
        [-1230, 945.8],
        [-1236, 936.8],
        [-1246.4, 927.8],
      ]),
    ],
    "entry",
    KERB,
    0.4,
  );
  s.lay(
    [
      ...NEAR.slice(near(19)),
      ...plan([
        [-1190.8, 914.6],
        [-1193, 916],
        [-1209.4, 911.4],
      ]),
      BAND[BAND.length - 1],
    ],
    "blocks",
    KERB,
    0.3,
  );
  // The walk to the stairs and below the wall.
  s.lay(
    [
      ...FAR,
      ...plan([
        [-1240.9, 951.5],
        [-1246.7, 954.8],
        [-1251, 950.8],
        [-1256.4, 945],
        [-1261.3, 938.9],
        [-1265.7, 932.5],
        [-1269, 927],
        [-1271.2, 915.4],
      ]),
    ],
    "red",
    KERB,
    0.7,
  );
  s.lay(
    [
      ...NORTH,
      ...plan([
        [-1162.4, 901.6],
        [-1185, 895.4],
        [-1200, 890.8],
        [-1213.5, 886.6],
        [-1240, 878],
        [-1250, 876],
        [-1262, 872],
        [-1267, 866],
        [-1275, 853],
      ]),
    ],
    "walk",
    KERB,
    0.3,
  );
  s.kerb([...NEAR].reverse())
    .kerb([...FAR])
    .kerb([...NORTH]);
  // The island: pale slabs, grey blocks and a round bed of gravel.
  s.lay(ISLAND, "blocks", KERB, 0.6);
  s.strip([...ISLAND, ISLAND[0]], "concrete", [-0.12, -1.02], KERB + 0.014);
  s.kerb([...ISLAND].reverse(), "kerb", 0.2, true);
  const ring = (r: number) =>
    count(0, 47).map((k): Point => {
      const a = (k / 48) * Math.PI * 2;
      return [BED[0] + Math.cos(a) * r, BED[1] + Math.sin(a) * r];
    });

  marks(m);
  posts(m);
  // Reddish blocks along the plaza's kerb, grey ones round the house.
  m.plate(
    {
      y: KERB,
      p: [...NEAR.slice(near(3), near(19) + 1), ...[...BAND].reverse()],
    },
    paved("#7f7370", 0.2, 0.1),
  );
  m.plate(
    {
      y: KERB,
      p: [
        ...BAND,
        ...plan([
          [-1209.4, 911.4],
          [-1211.5, 919],
          [-1220, 930],
          [-1236, 925],
          [-1246.4, 927.8],
        ]),
        ...NEAR.slice(near(2), near(3) + 1),
      ],
    },
    paved("#7c7a7b", 0.2, 0.1),
  );
  stroke(m, BAND, 0.3, "#57565a", {
    up: KERB + 0.014,
    look: paved("#57565a", 0.3, 0.3),
  });
  // Reddish field across the lane, two long blocks of pale stone on it.
  m.plate(
    {
      y: KERB + 0.014,
      p: plan([
        [-1269.8, 872.4],
        [-1266, 875.8],
        [-1262.7, 878.2],
        [-1261.2, 873],
        [-1262.5, 869.5],
        [-1269.5, 868.2],
      ]),
    },
    paved("#7f7370", 0.2, 0.1),
  );
  for (const [x, z, wide] of [
    [-1268.7, 869.6, 0.95],
    [-1265.7, 870.7, 0.75],
  ]) {
    const [[u, w]] = plan([[x, z]]);
    m.box([u, KERB, w], [wide, 0.72, 2.6], paint("#d5ccb2", 0.05), -0.16);
  }
  m.plate({ y: KERB + 0.05, p: ring(3.95) }, gravel("#746f69", "#5b5650"));
  // Kerb stones of the round bed, every third one dark.
  const stones = ring(4.05);
  stones.forEach(([x, z], k) => {
    const a = (k / 48) * Math.PI * 2;
    m.box(
      [x, KERB - 0.05, z],
      [0.3, 0.19, 0.5],
      paint(k % 3 ? "#b7b4ac" : "#626262", 0.04),
      -a,
    );
  });
  const slab = plan([
    [-1267, 888.2],
    [-1264.9, 888.4],
    [-1264.7, 890.6],
    [-1267.2, 890.9],
  ]);
  m.plate(
    { y: KERB + 0.085, p: soft([...slab, slab[0]], 4) },
    paved("#75706a", 2.4, 2.4),
  );
  return s.build();
}
