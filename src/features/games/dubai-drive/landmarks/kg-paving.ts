// What the pavements at KG Tower are laid with: warm bricks along the kerbs with
// darker fields where they were taken up, granite setts round the house, a border
// between both, studded slabs at the crossing, slate before Panoramic. Measured on
// photographs from the street, December 2026.
import {
  BAND,
  BAYS,
  FAR,
  HOUSE,
  KERB,
  LANE,
  NEAR,
  near,
  plan,
  recessed,
  rise,
  WALK,
} from "./kg-ground";
import type { Point } from "./kit";
import { type Laid, type Look, Pavement } from "./street-ground";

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

const BRICK = "#8d746c";
/** Direction of the courses: along the lane behind the house. */
const COURSES = 0.71;

/** What lies between two lines, whichever of them is the left one. */
function band(g: Pavement, a: Point[], b: Point[], laid: Laid, look: Look) {
  const [[x0, z0], [x1, z1]] = a;
  const right = (b[0][0] - x0) * (z0 - z1) + (b[0][1] - z0) * (x1 - x0) > 0;
  g.between(...((right ? [a, b] : [b, a]) as [Point[], Point[]]), laid, look);
}

export function plazaPaving() {
  const g = new Pavement(rise);
  const brick = { up: KERB, hue: BRICK, worn: 0.9, along: COURSES };
  const sett = { up: KERB, worn: 0.9, along: COURSES, hue: "#7f786d" };
  band(g, NEAR.slice(0, LANE.length), LANE, "clay", brick);
  band(g, LANE, HOUSE, "setts", sett);
  g.lay(
    [...NEAR.slice(near(3), near(19) + 1), ...[...BAND].reverse()],
    "clay",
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
    g.strip(line, "border", [-0.16, 0.05], { up: KERB + 0.004, worn: 0.8 });
    g.strip(line, "concrete", [0.05, 0.16], {
      up: KERB + 0.006,
      hue: "#8f8b83",
      worn: 0.8,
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
    g.lay(plan(field), "clay", {
      ...brick,
      up: KERB + 0.003,
      hue: "#5f4442",
      worn: 0.6,
    });
  g.lay(
    plan([
      [-1249.51, 930.01],
      [-1249.28, 929.62],
      [-1248.31, 930.6],
      [-1248.62, 930.75],
    ]),
    "clay",
    { ...brick, up: KERB + 0.005, hue: "#957c75" },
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
      [-1248.4, 932.45],
      [-1251.35, 929.9],
    ],
  ] as Point[][]) {
    const [a, b] = plan([p, q]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [x, z] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    const by = (k: number): Point[] =>
      [a, b].map(([u, w]): Point => [u + x * k, w + z * k]);
    band(g, by(0), by(0.8), "studs", { up: KERB + 0.007, worn: 0.8 });
  }
  // Walk to the stairs and below the wall of the ramp.
  g.lay(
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
    "clay",
    { ...brick, hue: "#8a6e66" },
  );
  // Bays before Panoramic, blocks laid in zigzag, blackened by tyres.
  g.lay([...BAYS, ...BAYS.map(recessed).reverse()], "zigzag", {
    up: 0.02,
    along: 0.3,
    worn: 0.9,
    hue: "#5f5a55",
  });
  return g.build();
}
