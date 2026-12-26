// The ground of the corner at KG Tower: asphalt, block paving, the island with
// its gravel bed, the car park and the kerbs, after photographs of December
// 2026. It lies a hand above the ground of the map and hides it; where streets
// lead on, it slopes down to them.
import { paint, paved, turned } from "./coat";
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
/** The island lies level with the asphalt, only its bed has a kerb. */
export const ISLE = 0.03;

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
  [[-1211.9, 973.6], [0.72, 0.694], 14, -0.12],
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
export const NEAR = soft(
  plan([
    [-1191.8, 988.8],
    [-1201.2, 979.8],
    [-1209.1, 972.2],
    [-1218.5, 963.2],
    [-1227.1, 954.8],
    [-1234.3, 947.9],
    [-1240.1, 942.4],
    [-1245.2, 937.5],
    [-1249.3, 933.3],
    [-1254.2, 928.3],
    [-1258, 923.7],
    [-1261.3, 918.6],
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
export const near = (i: number) => (i + 6) * 3;
/** Kerb of the walk before the stairs and the wall of the raised road. */
export const FAR = soft(
  plan([
    [-1268.3, 917.6],
    [-1267.3, 919.6],
    [-1264.9, 923.5],
    [-1262.3, 927],
    [-1259.4, 930],
    [-1256.5, 933.1],
    [-1255.5, 934.4],
    [-1254.4, 936.1],
    [-1253.1, 938],
    [-1252.6, 938.9],
    [-1253, 940],
    [-1252.9, 941],
    [-1251.3, 942.5],
    [-1248.1, 944.9],
    [-1241.9, 950],
    [-1236.6, 954.5],
    [-1229.1, 961.3],
    [-1221.1, 968.7],
    [-1213, 976.2],
    [-1204.9, 983.7],
    [-1195.4, 992.6],
  ]),
  3,
);
export const far = (i: number) => i * 3;
/** From its bend on the kerb stands behind bays for cars. */
export const BEND = far(11);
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
/**
 * Before Panoramic the pavement steps back behind bays for cars; NORTH is the
 * edge of the lane there.
 */
const [STEP] = plan([[-1227.3, 889.6]]);
const BAY = 1.75;
export const recessed = ([x, z]: Point): Point => [
  x + 0.29 * BAY,
  z - 0.957 * BAY,
];
export const BAYS = [STEP, ...NORTH.filter(([x]) => x > STEP[0])];
export const WALK = [
  ...NORTH.filter(([x]) => x < STEP[0]),
  STEP,
  ...BAYS.map(recessed),
];
/** The bays climb towards the pavement, so that its kerb is only a low step. */
export function bayLift(x: number, z: number) {
  let far = 1e9;
  for (let i = 1; i < BAYS.length; i++) {
    const [[ax, az], [bx, bz]] = [BAYS[i - 1], BAYS[i]];
    const l = (bx - ax) ** 2 + (bz - az) ** 2;
    const t = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l;
    const k = Math.min(Math.max(t, 0), 1);
    far = Math.min(
      far,
      Math.hypot(x - ax - (bx - ax) * k, z - az - (bz - az) * k),
    );
  }
  return 0.085 * Math.min(far / BAY, 1);
}
const SOUTH = plan([
  [-1183, 912.4],
  [-1167.6, 916.4],
]);
/** Edge of the grey blocks round the house; red ones lie outside it. */
export const LANE = soft(
  plan([
    [-1189.9, 986.9],
    [-1199.3, 977.8],
    [-1207.2, 970.2],
    [-1216.6, 961.2],
    [-1225.3, 952.9],
    [-1232.5, 946],
    [-1238.2, 940.4],
    [-1243.3, 935.5],
    [-1248, 930.8],
    [-1251.4, 926.4],
  ]),
  3,
);
/** Foot of the house along the lane, opposite the points of `LANE`. */
export const HOUSE = LANE.map(([x, z], i): Point => {
  const deep = i < 21 ? 1.45 : 1;
  return [x + 2.8 * deep, z - 3.2 * deep];
});
export const BAND = soft(
  plan([
    [-1251.4, 926.4],
    [-1252.7, 923.4],
    [-1253.2, 920.6],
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
/** The island, round in the west, its nose towards the junction cut off straight. */
export const ISLAND = [
  ...soft(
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
      [-1258.6, 890.1],
      [-1256.6, 888.8],
    ]),
    3,
  ),
  ...plan([
    [-1254.5, 887.6],
    [-1254.2, 886.8],
  ]),
  ...soft(
    plan([
      [-1256, 886.3],
      [-1258.9, 885.7],
      [-1263, 884.4],
      [-1266.8, 882.3],
      [-1270, 880],
      [-1271.3, 879.3],
    ]),
    3,
  ),
];
const BED = plan([[-1264.7, 889.4]])[0];
/** The car park of KG Tower and the drive to it. */
/** Car park between the hotel and KG Tower, with the way in from the street. */
export const LOT = plan([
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
  {
    up = 0.014,
    look = paint(hex, 0.02),
    lift = (_x: number, _z: number): number => 0,
  } = {},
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
      return [x, rise(x, z) + up + lift(x, z), z];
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
  // Bays before Panoramic, one to every 5.5 m: a short bar at the edge of the lane,
  // and from it a line to the kerb.
  const [px, pz] = plan([[-1198.1, 888]])[0];
  for (const k of count(-3, 5)) {
    const q = 5.5 * k;
    const on = (z: number, along = 0): Point => [
      px + 0.9457 * (q + along) - 0.3251 * z,
      pz + 0.3251 * (q + along) + 0.9457 * z,
    ];
    const over = { up: 0.034, lift: bayLift };
    stroke(m, [on(8.92), on(9.8), on(10.68)], 0.1, WHITE, over);
    stroke(m, [on(10.72, -0.65), on(10.72, 0.65)], 0.11, WHITE, over);
  }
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
  for (let t = -16.6; t < 22; t += 6.1) {
    white([lane(t - 0.6, 4.1), lane(t + 0.6, 4.1)], 0.1);
    white([lane(t, 4.16), lane(t, 6.3)], 0.1);
  }
  // The crossing behind the plaza, its strips along the lane, and the dashes
  // where cars give way.
  for (const i of count(0, 4)) {
    const [x, z] = [-1250.8 - i * 0.79, 932.1 + i * 0.66];
    white(
      [
        [x - 1.13, z - 0.98],
        [x + 1.13, z + 0.98],
      ],
      0.46,
    );
  }
  for (const i of count(0, 4)) {
    const [x, z] = [-1254.2 - i * 0.78, 928.8 + i * 0.57];
    white(
      [
        [x + 0.27, z - 0.2],
        [x - 0.27, z + 0.2],
      ],
      0.27,
    );
  }
  // Bays behind the lane under the flyover.
  const bays = (list: Point[], wide: number) =>
    stroke(m, plan(list), wide, WHITE, { up: 0.034 });
  bays(
    [
      [-1250.7, 938.4],
      [-1240.4, 948.4],
      [-1228.8, 959.5],
      [-1196.4, 990.7],
    ],
    0.13,
  );
  for (const [p, q] of [
    [
      [-1247.7, 941.3],
      [-1249.8, 943.5],
    ],
    [
      [-1243.3, 945.5],
      [-1245, 947.3],
    ],
    [
      [-1238.9, 949.8],
      [-1240.3, 951.3],
    ],
    [
      [-1234.5, 954],
      [-1235.7, 955.3],
    ],
    [
      [-1230.1, 958.2],
      [-1231.2, 959.3],
    ],
    [
      [-1225.7, 962.5],
      [-1226.7, 963.5],
    ],
    [
      [-1221.3, 966.7],
      [-1222.2, 967.6],
    ],
    [
      [-1216.9, 970.9],
      [-1217.6, 971.6],
    ],
    [
      [-1212.5, 975.1],
      [-1213.2, 975.9],
    ],
    [
      [-1208.1, 979.4],
      [-1208.8, 980.1],
    ],
    [
      [-1203.7, 983.6],
      [-1204.4, 984.3],
    ],
    [
      [-1199.3, 987.8],
      [-1200, 988.5],
    ],
  ] as [Point, Point][])
    bays([p, q], 0.11);
  // Arrows, five metres long.
  const arrow = (from: Point, to: Point, bend = false, up = 0.016) => {
    const [a, b] = plan([from, to]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, w] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const p = (t: number, s: number): Point => [
      a[0] + u * t - w * s,
      a[1] + w * t + u * s,
    ];
    const y = rise(...a) + up;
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
  arrow([-1245.7, 940.1], [-1242.2, 943.4]);
  arrow([-1204.2, 916.8], [-1201.4, 915.6], false, 0.055);
  arrow([-1185, 914.3], [-1185.3, 918.3], false, 0.055);
  arrow([-1188.4, 917.9], [-1187.6, 914], false, 0.055);
  arrow([-1189, 924], [-1190.6, 919.6], false, 0.055);
  arrow([-1187.4, 920], [-1186.4, 924.4], false, 0.055);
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
      [-1273, 878.4],
      [-1271, 884.5],
      [-1270.2, 890],
      [-1270.4, 896.6],
      [-1269.3, 901],
      [-1268.1, 903.6],
    ]),
    plan([
      [-1273.6, 876.4],
      [-1270.4, 879.8],
      [-1266, 882.6],
      [-1260.4, 884.9],
      [-1255, 886],
      [-1253.6, 886.9],
    ]),
  ];
  const orange = paint("#b8412c", 0.02);
  const pale = paint("#c9c5bb", 0.03);
  m.fine = true;
  for (const line of lines)
    for (const [x, z] of refine(line, 1.15)) {
      const at: [number, number, number] = [x, rise(x, z), z];
      turned(
        m,
        at,
        [
          [0.105, 0],
          [0.1, 0.02],
          [0.058, 0.042],
          [0.043, 0.3],
          [0.042, 0.74],
          [0.03, 0.755],
          [0, 0.755],
        ],
        orange,
        8,
      );
      for (const y of [0.405, 0.52, 0.635])
        turned(
          m,
          at,
          [
            [0.0445, y],
            [0.0445, y + 0.06],
          ],
          pale,
          8,
        );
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
  s.kerb([...NEAR].reverse())
    .kerb([...FAR])
    // Low worn stones, the bays before them nearly as high.
    .kerb([...WALK].reverse(), "kerb", 0.2);
  // The island: pale slabs, grey blocks and a round bed of gravel.
  s.lay(ISLAND, "blocks", ISLE, 0.6);
  const ring = (r: number) =>
    count(0, 47).map((k): Point => {
      const a = (k / 48) * Math.PI * 2;
      return [BED[0] + Math.cos(a) * r, BED[1] + Math.sin(a) * r];
    });

  marks(m);
  posts(m);
  // Reddish field across the lane.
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
  m.plate({ y: ISLE + 0.07, p: ring(3.95) }, gravel("#7a7067", "#5e554d"));
  // Worn white kerb stones of the round bed, a few of them bare.
  const stones = ring(4.05);
  stones.forEach(([x, z], k) => {
    const a = (k / 48) * Math.PI * 2;
    m.box(
      [x, ISLE - 0.05, z],
      [0.22, 0.17, 0.51],
      paint(k % 7 ? "#c6c2b8" : "#8b8880", 0.04),
      -a,
    );
  });
  return s.build();
}
