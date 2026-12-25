// The ground of the corner at KG Tower: asphalt, block paving, the island with
// its gravel bed, the car park and the kerbs, after photographs of 25 December
// 2026. It lies a hand above the ground of the map and hides it; where streets
// lead on, it slopes down to them.
import { paint, paved, turned } from "./coat";
import { type Ground, GroundSheet, refine } from "./jlt-plaza-ground";
import { level } from "./jlt-plaza-plan";
import { count, gravel, soft } from "./kg-kit";
import type { Point } from "./kit";
import { Pavement } from "./street-ground";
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
    [-1236.4, 945],
    [-1243, 939.2],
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
/**
 * Before Panoramic the pavement steps back behind bays for cars; NORTH is the
 * edge of the lane there.
 */
const [STEP] = plan([[-1227.3, 889.6]]);
const BAY = 1.75;
const recessed = ([x, z]: Point): Point => [x + 0.29 * BAY, z - 0.957 * BAY];
const BAYS = [STEP, ...NORTH.filter(([x]) => x > STEP[0])];
const WALK = [
  ...NORTH.filter(([x]) => x < STEP[0]),
  STEP,
  ...BAYS.map(recessed),
];
const SOUTH = plan([
  [-1183, 912.4],
  [-1167.6, 916.4],
]);
/** Edge of the grey blocks round the house; red ones lie outside it. */
const LANE = soft(
  plan([
    [-1234.8, 943.2],
    [-1241.6, 937.2],
    [-1248, 930.8],
    [-1251.4, 926.4],
  ]),
  3,
);
/** Foot of the house along the lane, opposite the points of `LANE`. */
const HOUSE = LANE.map(([x, z]): Point => [x + 2.8, z - 3.2]);
const BAND = soft(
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
const BED = plan([[-1264.7, 889.4]])[0];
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
  // White lines of the bays before Panoramic, a cross line every 5.5 m.
  const by = (k: number) =>
    BAYS.map(([x, z]): Point => [x + 0.29 * k, z - 0.957 * k]);
  stroke(m, by(0.12), 0.12, WHITE, { up: 0.034 });
  const [px, pz] = plan([[-1198.1, 888]])[0];
  for (const k of count(-3, 5)) {
    const q = 5.5 * k;
    const on = (z: number): Point => [
      px + 0.9457 * q - 0.3251 * z,
      pz + 0.3251 * q + 0.9457 * z,
    ];
    stroke(m, [on(8.95), on(10.2)], 0.1, WHITE, { up: 0.034 });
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
  white([lane(-17, 4.1), lane(20.5, 4.1)], 0.1);
  for (let t = -16.6; t < 22; t += 6.1)
    white([lane(t, 4.15), lane(t, 6.3)], 0.1);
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
  const orange = paint("#cf3a22", 0.12);
  const pale = paint("#d3d0c8", 0.12);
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

/** Pavement before Marina First and on to the east, on the other side. */
export function northWalk() {
  const g = new Pavement(rise);
  const along = 0.29;
  const inner = plan([
    [-1212, 887],
    [-1240, 878],
    [-1250, 876],
    [-1262, 872],
    [-1267, 866],
    [-1275, 853],
  ]);
  const split = plan([[-1212, 0]])[0][0];
  const west = WALK.filter(([x]) => x < split);
  const east = WALK.filter(([x]) => x >= split);
  const mid = recessed(plan([[-1212, 894.6]])[0]);
  g.lay([...west, mid, ...inner], "basket", { up: KERB, along, worn: 0.6 });
  const line = [mid, ...east];
  const back = (by: number) =>
    line.map(([x, z]): Point => [x + by * 0.29, z - by * 0.957]);
  g.between(back(1.97), back(0.42), "clay", { up: KERB, hue: "#6f5753" });
  g.between(back(0.42), back(0), "border", { up: KERB });
  g.between(back(2.42), back(1.97), "bricks", { up: KERB, hue: "#85807a" });
  g.between(back(2.7), back(2.42), "border", { up: KERB, hue: "#3f4446" });
  // Before Panoramic: red blocks at the wall next door, slabs of slate in two
  // greys along its shop, which stands a little askew.
  const yard = plan([
    [-1204.9, 892],
    [-1203.88, 889.02],
    [-1199.7, 890.51],
    [-1199.89, 893.72],
  ]);
  const edge = back(2.7);
  const from = edge.findIndex(([x]) => x > yard[0][0]);
  g.between(
    [...back(4.2).slice(0, from), yard[0]],
    [...edge.slice(0, from), yard[0]],
    "slate",
    { up: KERB },
  );
  g.lay(
    [...yard, ...edge.slice(from).filter(([x]) => x < yard[3][0])],
    "basket",
    {
      up: KERB,
      along: 0.096,
      worn: 0.4,
      hue: "#6b4642",
    },
  );
  g.lay(
    [
      ...yard.slice(2),
      ...edge.slice(from).filter(([x]) => x > yard[3][0]),
      ...plan([
        [-1183.85, 895.96],
        [-1193.68, 892.58],
        [-1193.05, 890.73],
        [-1199.62, 890.22],
      ]),
    ],
    "slate",
    { up: KERB, along: 0.096 },
  );
  return g.build();
}

export function kgGround(m: Street) {
  const s = new Sheet();
  // Streets: one piece round the plaza's kerb.
  s.lay(
    [...WEST, ...FAR.slice(1), ...NEAR, ...SOUTH, ...[...NORTH].reverse()],
    "asphalt",
  );
  s.lay(LOT, "blocks", 0.03, 0.3);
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
  s.kerb([...NEAR].reverse())
    .kerb([...FAR])
    .kerb([...WALK]);
  // Bays of grey blocks before Panoramic, with white lines.
  s.lay([...BAYS, ...BAYS.map(recessed).reverse()], "blocks", 0.02, 0.5);
  // The island: pale slabs, grey blocks and a round bed of gravel.
  s.lay(ISLAND, "blocks", ISLE, 0.6);
  s.strip([...ISLAND, ISLAND[0]], "concrete", [0, -1.05], ISLE + 0.014);
  const ring = (r: number) =>
    count(0, 47).map((k): Point => {
      const a = (k / 48) * Math.PI * 2;
      return [BED[0] + Math.cos(a) * r, BED[1] + Math.sin(a) * r];
    });

  marks(m);
  posts(m);
  // Red and grey blocks along the lane, which falls a little to its end.
  const lane = (a: Point[], b: Point[], wide: number, hex: string) =>
    m.sheet(
      LANE.length - 1,
      1,
      (u, v) => {
        const [x, z] = (v ? b : a)[Math.round(u * (LANE.length - 1))];
        return [x, rise(x, z) + KERB, z];
      },
      paved(hex, 0.2, 0.1),
      [23.5, wide],
    );
  lane(NEAR, LANE, 2.4, "#7b665f");
  lane(LANE, HOUSE, 4.3, "#6f6b69");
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
        ]),
        HOUSE[HOUSE.length - 1],
      ],
    },
    paved("#7c7a7b", 0.2, 0.1),
  );
  for (const line of [LANE, BAND])
    stroke(m, line, 0.26, "#8b8781", {
      up: KERB + 0.014,
      look: paint("#8b8781", 0.03),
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
