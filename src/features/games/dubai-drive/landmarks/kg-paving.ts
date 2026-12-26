// What the pavements at KG Tower are laid with: warm bricks along the kerbs with
// darker fields where they were taken up, granite setts round the house, a border
// between both, studded slabs at the crossing, slate before Panoramic. Measured on
// photographs from the street, December 2026.
import {
  BAND,
  BAYS,
  BEND,
  bayLift,
  FAR,
  far,
  HOUSE,
  ISLAND,
  ISLE,
  KERB,
  LANE,
  LOT,
  NEAR,
  near,
  plan,
  recessed,
  rise,
  WALK,
} from "./kg-ground";
import type { Point } from "./kit";
import { dense, type Laid, type Look, Pavement } from "./street-ground";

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
  g.between(back(1.97), back(0.42), "bricks", { up: KERB, hue: "#8a5f56" });
  g.between(back(0.44), back(0.17), "border", { up: KERB, hue: "#77787a" });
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

const BRICK = "#8f7168";
/** Direction of the courses: along the lane behind the house. */
const COURSES = 0.71;

/** What lies between two lines, whichever of them is the left one. */
function band(g: Pavement, a: Point[], b: Point[], laid: Laid, look: Look) {
  const [[x0, z0], [x1, z1]] = a;
  const right = (b[0][0] - x0) * (z0 - z1) + (b[0][1] - z0) * (x1 - x0) > 0;
  g.between(...((right ? [a, b] : [b, a]) as [Point[], Point[]]), laid, look);
}

/** Foot of the ramp's wall, from the far end of the lane to the stairs. */
const WALL_FOOT = plan([
  [-1199.2, 996.4],
  [-1211.4, 985.7],
  [-1222.8, 975.9],
  [-1234.2, 966.1],
  [-1245.3, 956.3],
  [-1251, 951],
  [-1253.9, 948],
  [-1256.7, 945],
  [-1261.3, 939.1],
  [-1265.6, 932.8],
  [-1269.1, 927],
  [-1271.2, 915.4],
]);
/** Sand the wind has piled up against that wall. */
export function drift() {
  const foot = dense(WALL_FOOT.slice(0, 8), 2);
  const g = new Pavement((x, z) => {
    const near = Math.min(...foot.map(([a, b]) => Math.hypot(a - x, b - z)));
    return rise(x, z) + 0.24 * Math.max(0, 1 - near / 2.6) ** 1.6;
  });
  const by = (k: number) =>
    foot.map(([x, z]): Point => [x + 0.694 * k, z - 0.72 * k]);
  const look = { up: KERB - 0.02, hue: "#a68f6b", worn: 1 };
  for (const [p, q] of [
    [0, 0.9],
    [0.9, 1.8],
    [1.8, 3],
  ])
    band(g, by(p), by(q), "soil", look);
  return g.build();
}

export function plazaPaving() {
  const g = new Pavement(rise);
  const brick = { up: KERB, hue: BRICK, worn: 0.9, along: COURSES };
  const sett = { up: KERB, worn: 0.9, along: COURSES, hue: "#7f786d" };
  const kerb = NEAR.slice(0, LANE.length);
  const inner = (k: number) =>
    kerb.map(([x, z], i): Point => {
      const [a, b] = LANE[i];
      const l = Math.hypot(a - x, b - z);
      return [x + ((a - x) / l) * k, z + ((b - z) / l) * k];
    });
  band(g, kerb, inner(0.48), "border", { up: KERB, worn: 0.6 });
  band(g, inner(0.48), LANE, "bricks", { ...brick, hue: "#9a7365" });
  band(g, LANE, HOUSE, "setts", { ...sett, hue: "#8c867c" });
  g.lay(
    [...NEAR.slice(near(3), near(19) + 1), ...[...BAND].reverse()],
    "bricks",
    brick,
  );
  g.lay(
    [
      ...BAND,
      ...plan([
        [-1209.4, 911.4],
        [-1211.5, 919],
        [-1220, 930],
        [-1236, 925],
      ]),
      HOUSE[HOUSE.length - 1],
    ],
    "setts",
    sett,
  );
  // A row of grey blocks and a narrow stone part bricks and setts.
  for (const line of [LANE, BAND]) {
    g.strip(line, "border", [-0.2, 0.01], { up: KERB + 0.004, worn: 0.8 });
    g.strip(line, "concrete", [0.01, 0.11], {
      up: KERB + 0.006,
      hue: "#8f8b83",
      worn: 0.8,
    });
    // Beside it two rows of dark red setts.
    g.strip(line, "setts", [0.11, 0.35], {
      up: KERB + 0.004,
      hue: "#6f4a42",
      worn: 0.6,
    });
  }
  // Fields that were taken up and laid again with darker bricks.
  for (const field of [
    [
      [-1248.96, 931.6],
      [-1249.49, 931.07],
      [-1250.57, 930.06],
      [-1250.59, 928.99],
      [-1250.19, 928.46],
      [-1248.89, 929.98],
      [-1248.22, 930.68],
      [-1247.99, 930.89],
      [-1248.05, 931.49],
      [-1248.18, 931.96],
      [-1248.38, 932.36],
      [-1248.72, 932.22],
    ],
    [
      [-1258.44, 922.87],
      [-1259.46, 920.85],
      [-1257.67, 920.79],
      [-1256.13, 922.17],
      [-1255.02, 924.07],
      [-1255.61, 924.81],
    ],
  ] as Point[][])
    g.lay(plan(field), "bricks", {
      ...brick,
      up: KERB + 0.003,
      hue: "#74443c",
      worn: 0.6,
    });
  g.lay(
    plan([
      [-1249.51, 930.01],
      [-1249.28, 929.62],
      [-1248.31, 930.6],
      [-1248.62, 930.75],
    ]),
    "bricks",
    { ...brick, up: KERB + 0.005, hue: "#93776d" },
  );
  // Covers of shafts, the larger one in a frame of concrete.
  const [[fx, fz], [sx, sz], [hx, hz]] = plan([
    [-1252.45, 928.22],
    [-1254.68, 926.75],
    [-1248, 929.05],
  ]);
  const frame: Point[] = [
    [-1.05, -1],
    [1.05, -1],
    [1.05, 1],
    [-1.05, 1],
  ];
  const [c, s] = [Math.cos(COURSES), Math.sin(COURSES)];
  g.lay(
    frame.map(([u, v]): Point => [fx + u * c - v * s, fz + u * s + v * c]),
    "concrete",
    { up: KERB + 0.006, worn: 0.9, hue: "#6f6a62" },
  );
  g.cover([fx, fz], [1.35, 1.3], COURSES, KERB + 0.009);
  g.cover([sx, sz], [0.75, 0.62], COURSES, KERB + 0.008);
  // A tray filled with setts: only its thin rim of steel shows.
  const rim = (w: number, d: number): Point[] =>
    [
      [-w, -d],
      [w, -d],
      [w, d],
      [-w, d],
      [-w, -d],
    ].map(([u, v]): Point => [hx + u * c - v * s, hz + u * s + v * c]);
  g.strip(rim(0.5, 0.48), "concrete", [0, 0.028], {
    up: KERB + 0.004,
    hue: "#3b3835",
  });
  // Studs before the crossing on both sides of the lane.
  for (const [p, q] of [
    [
      [-1255.9, 934.1],
      [-1252.7, 937],
    ],
    [
      [-1248.6, 932.28],
      [-1250.75, 930.42],
    ],
  ] as Point[][]) {
    const [a, b] = plan([p, q]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [x, z] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    const by = (k: number): Point[] =>
      [a, b].map(([u, w]): Point => [u + x * k, w + z * k]);
    band(g, by(0), by(0.65), "studs", { up: KERB + 0.007, worn: 0.8 });
  }
  // Car park and drive of the hotel: dark blocks, asphalt where it meets the street.
  const dense3 = dense([...LOT, LOT[0]], 3).slice(0, -1);
  g.lay(dense3, "zigzag", { up: 0.03, along: 0.29, worn: 0.7, hue: "#58595d" });
  g.lay(
    plan([
      [-1190.6, 911.1],
      [-1183, 912.4],
      [-1183.4, 916.3],
      [-1187.7, 912.9],
      [-1190.3, 915.6],
      [-1190.8, 914.6],
    ]),
    "asphalt",
    { up: 0.04, hue: "#5d5e61" },
  );
  // Before the trough of KG Tower: bricks, a border of grey blocks at the kerb.
  const front = NEAR.slice(near(19));
  g.lay(
    [
      ...front,
      ...plan([
        [-1190.8, 914.6],
        [-1193, 916],
        [-1209.4, 911.4],
      ]),
      BAND[BAND.length - 1],
    ],
    "bricks",
    { ...brick, along: 0.29, hue: "#8f6d63" },
  );
  band(
    g,
    front,
    front.map(([x, z]): Point => [x - 0.29 * 0.42, z + 0.957 * 0.42]),
    "border",
    { up: KERB + 0.004, worn: 0.6 },
  );
  // Walk to the stairs and below the wall of the ramp: bricks as far as the pier
  // of the flyover, from there bare concrete under blown sand.
  g.lay([...FAR.slice(0, BEND + 1), ...WALL_FOOT.slice(7)], "bricks", {
    ...brick,
    hue: "#8d6d63",
  });
  const sand = { up: KERB, hue: "#a68f6b", worn: 1 };
  const ground = [...FAR.slice(BEND), ...dense(WALL_FOOT.slice(0, 8), 3)];
  g.lay(ground, "soil", sand);
  // Bays along the lane, their blocks full of sand.
  const lane = dense(
    plan([
      [-1196.4, 990.7],
      [-1252.3, 936.8],
    ]),
    2.5,
  );
  g.lay([...lane, ...dense(FAR.slice(far(8)), 2.5)], "zigzag", {
    up: 0.016,
    along: 0.82,
    worn: 0.8,
    hue: "#8b8072",
  });
  // Worn slabs of concrete round the island.
  g.strip([...ISLAND, ISLAND[0]], "concrete", [-1.05, 0], {
    up: ISLE + 0.016,
    hue: "#7f7f7e",
    worn: 1,
  });
  // Bays before Panoramic, blocks laid in zigzag, blackened by tyres.
  const lifted = (x: number, z: number) => 0.02 + bayLift(x, z);
  const bay = {
    up: lifted,
    along: 0.3,
    worn: 0.9,
    hue: "#67625d",
  };
  g.between(BAYS.map(recessed), BAYS, "zigzag", bay);
  return g.build();
}
