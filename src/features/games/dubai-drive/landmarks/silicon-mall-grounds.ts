// Pavements, terraces, fountain, fences and lights round Silicon Central.
import {
  chrome,
  dome,
  type Finish,
  lamp,
  leaf,
  type Model,
  metal,
  paint,
  paved,
  spray,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  area,
  CONCRETE,
  dense,
  dice,
  GREY,
  ground,
  IRON,
  onGround,
  PALE,
  PINK,
  POST,
  ridge,
  rounded,
  SLATE,
} from "./silicon-mall-kit";

const BRONZE = metal("#4a443e", 0.05);
const LAWN = leaf("#51652c");
const LOW = leaf("#66703a");
const GRASS = leaf("#8f8357");
const RAW = paint("#8b8985", 0.03);
const WHITE = paint("#dedbd3", 0.12);
const HEAD = lamp("#fff2d8", 1);
const RED = paint("#7d2f22");
const BLOCKS = paved("#8f8d87", 0.22, 0.11);

/** The road in front of the mall, middle of the side nearest to it. */
const STREET: Point[] = [
  [8.6, -190.5],
  [55.4, -129.8],
  [71.8, -105.9],
  [84.3, -86.4],
  [98.4, -63.7],
  [111.4, -41.9],
  [132.3, -3.3],
  [147.3, 26],
  [162.9, 58.3],
  [177.6, 91],
  [190.9, 122.2],
];
/** The wall between the pavement and the lane along the mall. */
const WALL: Point[] = [
  [64.7, -89.6],
  [66.5, -87.7],
  [70.3, -82.9],
  [73.8, -77.7],
  [93.2, -46],
  [109.5, -17.4],
];
/** Beside the way out, from the fountain to the pavement. */
const EXIT: Point[] = [
  [22.9, -114.7],
  [43.1, -105.4],
  [60.8, -97.3],
];
const WALL_EAST: Point[] = [
  [112.3, -12.3],
  [131.9, 24.1],
  [142.3, 45],
  [151.5, 64.9],
  [169.6, 107],
  [171.1, 109.4],
];
/** The curved fence round the ramp in front of the east block. */
const RAMP: Point[] = [
  [146.5, 132.3],
  [163.2, 116.6],
  [150.5, 88.7],
  [115.9, 18.2],
  [109.5, 6.4],
  [102.5, 3],
];

// The lay-by of the bus stop: its edge at the road, then the kerb behind it.
// biome-ignore format: outlines
const BAY: Point[] = [[111.9,-33.8],[108.5,-39.3],[105.2,-45],[102,-50.4],[98.8,-55.6],[95.6,-60.8],[92.2,-66.3]];
// biome-ignore format: outlines
const BAY_KERB: Point[] = [[91.8,-65.8],[92.3,-61.4],[94.8,-54.4],[97.6,-49.2],[100.6,-44.4],[103.7,-39.7],[106.8,-36.2],[111.3,-33.3]];

/** A path moved sideways, to its right for positive `d`. */
const beside = (path: Point[], d: number): Point[] =>
  path.map((b, i) => {
    const a = path[Math.max(i - 1, 0)];
    const c = path[Math.min(i + 1, path.length - 1)];
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    return [b[0] - ((c[1] - a[1]) / l) * d, b[1] + ((c[0] - a[0]) / l) * d];
  });

/** Upright slats of dark metal on a low wall. */
function slats(
  m: Model,
  path: Point[],
  foot: number,
  high: number,
  step = 0.42,
) {
  let left = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const turn = -Math.atan2(b[1] - a[1], b[0] - a[0]) + 0.9;
    let u = left;
    for (; u < l; u += step) {
      const x = a[0] + ((b[0] - a[0]) * u) / l;
      const z = a[1] + ((b[1] - a[1]) * u) / l;
      m.blade([x, ground(x, z) + foot, z], 0.09, high, turn, BRONZE);
    }
    left = u - l;
  }
}
/** The top rail of the same fence, which is also seen from afar. */
const strip = (m: Model, path: Point[], foot: number, high: number) =>
  ridge(m, path, 0.05, [foot + high - 0.09, foot + high], BRONZE);

/** Floodlights in pairs on a tall mast; `turn` is where they look. */
function mast(m: Model, [x, z]: Point, turn: number, arm = true) {
  const y = ground(x, z);
  m.bar(
    [
      [x, y, z],
      [x, y + 12, z],
    ],
    0.13,
    POST,
    7,
    0.085,
  );
  m.box([x, y, z], [0.6, 0.45, 0.6], WHITE);
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  for (const k of [-0.62, 0.62]) {
    const [u, v] = [x + c * k, z - s * k];
    m.box([u, y + 11.75, v], [1.05, 0.62, 0.42], IRON, turn, 0.5);
    m.box(
      [u + s * 0.2, y + 11.68, v + c * 0.2],
      [0.9, 0.42, 0.1],
      HEAD,
      turn,
      0.5,
    );
  }
  if (!arm) return;
  m.box([x + s * 0.7, y + 6.1, z + c * 0.7], [0.55, 0.09, 1.3], POST, turn);
  m.box([x + s * 0.9, y + 6.02, z + c * 0.9], [0.4, 0.06, 0.6], HEAD, turn);
}

/** A round white bowl with a clipped bush. */
function bowl(m: Model, [x, z]: Point, y: number, r: number, tall: number) {
  turned(
    m,
    [x, y, z],
    [
      [r * 0.55, 0],
      [r * 0.92, r * 0.32],
      [r, r * 0.72],
      [r * 0.9, r * 1.12],
      [r * 0.72, r * 1.3],
      [r * 0.62, r * 1.2],
    ],
    WHITE,
    12,
  );
  turned(m, [x, y + r * 1.15, z], dome(r * 0.68, tall, 4), LAWN, 8);
}

function bench(m: Model, [x, z]: Point, y: number, turn: number) {
  m.box([x, y + 0.36, z], [2.6, 0.16, 0.62], CONCRETE, turn);
  for (const k of [-0.8, 0.8])
    m.box(
      [x + Math.cos(turn) * k, y, z - Math.sin(turn) * k],
      [0.5, 0.36, 0.5],
      CONCRETE,
      turn,
    );
}

export function grounds(m: Model) {
  pavements(m);
  plaza(m);
  terraces(m);
  forecourts(m);
  fences(m);
  furniture(m);
}

/** Just over the pavements of the map, which end at the kerbs. */
const PAVED = 0.2;
function pavements(m: Model) {
  // Red block paving from the kerb to the walls (SILICON-036, -062).
  const kerb = beside(STREET, 4.3);
  area(
    m,
    [
      [-6, -186],
      ...kerb.slice(0, 2).map(([x, z]): Point => [x - 1, z + 1]),
      [50.5, -119.5],
      [46.8, -116.5],
      [10, -170.5],
      [-3, -176],
    ],
    PAVED,
    PINK,
  );
  // The island between the way in and the way out.
  area(
    m,
    [
      [60.3, -114.7],
      [56.5, -107.5],
      [59.5, -100],
      [74.6, -93.5],
      [68.3, -103.5],
      [61.7, -113],
    ],
    PAVED,
    PINK,
  );
  area(
    m,
    [
      [74.6, -86.5],
      [78.4, -85.2],
      ...kerb.slice(4, 6),
      [118.5, -20],
      [110.4, -16.5],
      ...[...WALL].reverse().slice(0, 4),
    ],
    PAVED,
    PINK,
  );
  area(
    m,
    [
      ...kerb.slice(6, 10),
      [179, 111],
      [172.5, 111.5],
      ...[...WALL_EAST].reverse(),
    ],
    PAVED,
    PINK,
  );
  area(m, [...BAY, ...BAY_KERB], PAVED + 0.02, BLOCKS);
  const [black, white] = [paint("#26282a"), paint("#dddbd4")];
  const kerbs = dense(BAY_KERB, 1);
  for (let i = 1; i < kerbs.length; i++)
    ridge(
      m,
      [kerbs[i - 1], kerbs[i]],
      0.16,
      [0, PAVED + 0.1],
      i % 2 ? black : white,
    );
  // Bands of pale stone across the wide corner (SILICON-023, -031).
  m.fine = true;
  const bands: [Point, Point][] = [
    [
      [15.4, -174.5],
      [4, -168],
    ],
    [
      [27.5, -158.7],
      [20, -154.5],
    ],
    [
      [40.5, -141.8],
      [30, -140],
    ],
  ];
  for (const band of bands)
    m.run(
      onGround(band, PAVED + 0.02),
      [
        [0.22, 0],
        [-0.22, 0],
      ],
      PALE,
    );
  m.fine = false;
}

/** The plaza and the upper pool are level; the ground falls away below them. */
const LEVEL = -1.1;
function plaza(m: Model) {
  const dark = paint("#26292b", 0.02);
  const water = chrome("#7d8f86");
  const jet = spray("#e6f0f5", 0.35);
  m.solid(
    [
      [5.4, -119.2],
      [13.9, -119.3],
      [-10.6, -148.2],
      [-13.2, -152.4],
      [-21.4, -154.2],
    ],
    LEVEL - 3,
    LEVEL,
    GREY,
    PALE,
  );
  // `u` metres along the pools, `v` metres from the plaza to the street.
  const at = (u: number, v: number): Point => [
    13.9 - 0.6466 * u + 0.763 * v,
    -119.3 - 0.763 * u - 0.6466 * v,
  ];
  // Three pools step down towards the street, black walls between them.
  for (const [k, from, to] of [
    [0, 0.5, 38.5],
    [1, 2.5, 41],
    [2, 6, 43.5],
  ]) {
    const [v0, v1, y] = [k * 3.5, k * 3.5 + 3.5, LEVEL - k * 0.36];
    const ring = rounded(
      [at(from, v0), at(from, v1), at(to, v1), at(to, v0)],
      1.6,
      true,
    );
    m.tower(
      [
        { y: y - 2.6, p: ring },
        { y: y + 0.02, p: ring },
      ],
      dark,
      null,
    );
    m.plate({ y: y - 0.02, p: ring }, water);
    m.run(
      [at(from, v1 - 0.12), at(to, v1 - 0.12)].map(([x, z]): Vec => [x, y, z]),
      [
        [0.12, 0],
        [0.12, 0.06],
        [-0.12, 0.06],
        [-0.12, 0],
      ],
      dark,
    );
    m.fine = true;
    for (let u = from + 1.6; u < to - 1; u += 2.7) {
      const [x, z] = at(u, v0 + 1.7);
      m.blade([x, y, z], 0.07, 1.1, u, jet);
      m.box([x, y - 0.01, z], [0.5, 0.05, 0.5], WHITE, u);
    }
    m.fine = false;
  }
  // Bowls with clipped bushes, benches and light posts along the drop-off.
  m.fine = true;
  for (const u of [3, 11, 20.5, 29.5]) {
    bowl(m, at(u, -6.2), LEVEL, 1.15, 1.7);
    bowl(m, at(u + 2, -5.9), LEVEL, 0.85, 1.3);
  }
  const turn = Math.atan2(0.763, -0.6466) + Math.PI;
  for (const u of [7, 16, 25, 34]) {
    bench(m, at(u, -3.4), LEVEL, turn);
    bench(m, at(u + 1.2, -5.6), LEVEL, turn);
  }
  for (let u = 2; u < 38; u += 5) {
    const [x, z] = at(u, -1.1);
    m.box([x, LEVEL, z], [0.2, 0.85, 0.2], POST);
    m.box([x, LEVEL + 0.85, z], [0.2, 0.14, 0.2], HEAD);
  }
  m.fine = false;
}

function terraces(m: Model) {
  // Beds between the loop and the pavement, stepped by grey walls.
  const low: Point[] = [
    [48.5, -117],
    [11, -171.8],
    [-4, -178.6],
    [-26, -183.6],
  ];
  const top: Point[] = [
    [38.5, -117.8],
    [9, -157.4],
    [2, -164],
    [-26, -176],
  ];
  const step = (k: number) =>
    low.map(
      ([x, z], i): Point => [x + (top[i][0] - x) * k, z + (top[i][1] - z) * k],
    );
  const [near, middle] = [step(0.1), step(0.45)];
  const bed = (a: Point[], b: Point[], lift: number, f: Finish) =>
    area(m, [...a, ...[...b].reverse()], lift, f);
  bed(near, middle, 0.42, LAWN);
  bed(middle, top, 0.92, LOW);
  ridge(m, near, 0.28, [-0.3, 0.5], RAW);
  ridge(m, middle, 0.28, [0, 1.02], RAW);
  ridge(m, top, 0.3, [-0.2, 1.15], SLATE);
  // Grasses on the second step; the hedge on the first is among the plants.
  ridge(m, step(0.74), 1.3, [0.9, 1.45], GRASS);
  strip(m, top, 1.15, 1.05);
  m.fine = true;
  slats(m, top, 1.15, 1.05);
  // Stone tubs with palms in rows of five (SILICON-023).
  const roll = dice(7);
  const tub = paint("#cbb8a4", 0.06);
  for (const start of [18, 41])
    for (let i = 0; i < 5; i++) {
      const u = start + i * 2.7;
      const [x, z] = [50.4 - 0.5646 * u, -118.3 - 0.825 * u];
      const y = ground(x, z);
      const r = 0.62 + i * 0.09;
      turned(
        m,
        [x, y, z],
        [
          [r * 0.8, 0],
          [r * 1.15, 0.3 + roll() * 0.25],
          [r * 0.85, 0.75 + i * 0.05],
          [0, 0.75],
        ],
        tub,
        6,
      );
      if (i)
        turned(
          m,
          [x, y + 0.7, z],
          dome(r * 0.75, 0.55 + roll() * 0.4, 3),
          LAWN,
          7,
        );
    }
  m.fine = false;
}

// biome-ignore format: outlines
const NORTH: Point[] = [[36,-99.5],[27.5,-104],[15,-104.5],[6,-108.5],[-2.5,-115],[-12,-126],[-28,-146.5],[-38,-152],[-22,-128],[-2,-104],[2,-92],[14,-84],[32,-90]];
// biome-ignore format: outlines
const FRONT: Point[] = [[80.5,-40.5],[88,-30],[94,-26.4],[99,-19.5],[105,-8],[108,-1],[101.5,2.5],[92,6],[74,2],[70,-8],[77,-33]];
/** The wide lane of blocks between that paving and the lane of the map. */
// biome-ignore format: outlines
const SIDE: Point[] = [[83.6,-44.2],[88.8,-42.5],[98.3,-26],[105.4,-13.2],[115.4,5.4],[109.5,5],[108,-1],[105,-8],[99,-19.5],[94,-26.4],[88,-30],[80.5,-40.5]];
// biome-ignore format: outlines
const FOOT: Point[] = [[34,-96],[36.5,-98.5],[48.5,-84],[74.5,-50.5],[83,-36],[80.5,-31.5]];
// biome-ignore format: outlines
const BED: Point[] = [[47.5,-91.8],[55.5,-86.5],[68.5,-72],[76,-58.5],[83.4,-44.4],[79.6,-42.6],[71,-54.5],[57,-73.5]];
// biome-ignore format: outlines
const SOUTH: Point[] = [[146,134],[152.5,140],[138,151],[112.5,169.5],[100.5,170.5],[97,163],[127,143]];
// biome-ignore format: outlines
const GARDEN: Point[] = [[154.5,137.2],[168.5,124.5],[180.5,122.5],[214.5,197],[210.6,213]];
/** Green between the pools and the loop, and at the foot of the north corner. */
// biome-ignore format: outlines
const BANK: Point[] = [[20,-128],[-6,-160],[-14,-161.8],[2.5,-156.5],[10.2,-145.2],[29.2,-121],[42.3,-106.3],[24,-114.4]];
// biome-ignore format: outlines
const CORNER: Point[] = [[-36,-154],[-33.8,-157],[-39,-162.2],[-47,-164],[-55,-162.8],[-60.5,-158],[-53,-156],[-44,-155]];
// biome-ignore format: outlines
const RAMP_WAY: Point[] = [[96,9],[101,3.4],[108.6,6.6],[115,18.6],[149.6,89],[161.6,115.6],[147,131],[142,124],[134,106]];
// biome-ignore format: outlines
const VERGE: Point[] = [[110.4,6.2],[116.8,18.2],[151.4,88.6],[164,116.4],[158,122.5],[163,122],[168.6,116],[163.4,109.4],[154.4,87.8],[136,47],[125.9,26.8],[114.2,5.4]];
// biome-ignore format: outlines
const EDGE: Point[] = [[112.6,-9],[131.6,27],[142.9,51.2],[168.4,109.5],[165.6,102],[151.2,64.8],[141.7,44.2],[121.2,4]];
// biome-ignore format: posts
const BOLLARDS: Point[] = [[98.2,-17],[95.7,-20.8],[92.4,-24],[89.3,-26.3],[86.6,-28.8],[84.4,-32],[100.8,-12.6],[103.2,-8.2]];

function forecourts(m: Model) {
  area(m, NORTH, 0.07, PALE);
  // By the street, before the glass corner of the long block.
  area(m, FRONT, 0.07, GREY);
  area(m, SIDE, 0.06, BLOCKS);
  area(m, BANK, 0.2, LAWN);
  // The ramp under the east block, green between it and the lane.
  area(m, RAMP_WAY, 0.07, GREY);
  area(m, VERGE, 0.16, LOW);
  area(m, EDGE, 0.08, PALE);
  area(m, CORNER, 0.2, LAWN);
  // Path at the foot of the long block, then the bed with palms.
  area(m, FOOT, 0.07, GREY);
  area(m, BED, 0.35, LAWN);
  ridge(
    m,
    rounded(
      [
        [82.6, -43.6],
        [47.3, -92.4],
        [56.4, -86.4],
      ],
      2.2,
    ),
    0.2,
    [-0.2, 0.42],
    CONCRETE,
  );
  ridge(
    m,
    rounded(
      [
        [55.8, -86.6],
        [68.9, -72.2],
        [76.4, -58.6],
        [83.8, -44.2],
      ],
      3,
    ),
    0.24,
    [-0.2, 0.75],
    SLATE,
  );
  // South-east entrance and the garden before it (SILICON-041).
  area(m, SOUTH, 0.07, PALE);
  area(m, GARDEN, 0.1, LAWN);
  // Dark slots across the paving before the doors.
  m.fine = true;
  for (let i = 0; i < 15; i++) {
    const x = 78 + (i % 5) * 5.6 + (i % 3);
    const z = -26 + Math.floor(i / 5) * 9 + (i % 5) * 1.6;
    m.box([x, ground(x, z) + 0.06, z], [0.35, 0.03, 4.4], IRON, -0.45);
  }
  // Stone benches along the path under the wall (SILICON-046).
  for (const k of [0.12, 0.27, 0.62, 0.77, 0.9]) {
    const p: Point = [45.6 + 33 * k, -87.6 + 44 * k];
    bench(m, p, ground(...p), -Math.atan2(0.8, 0.6));
  }
  for (const [x, z] of BOLLARDS)
    m.box([x, ground(x, z), z], [0.22, 1, 0.22], IRON);
  m.fine = false;
}

function fences(m: Model) {
  // The mural of green and blue waves beside the ramp along the long block.
  const mural = dense(
    [
      [42.4, -90.8],
      [51.1, -78.6],
      [73.8, -48.4],
      [77.8, -42],
    ],
    3.2,
  );
  ridge(m, mural, 0.2, [-0.2, 1.05], paint("#a5c6bd", 0.14));
  strip(m, mural, 1.05, 0.95);
  const ramp = rounded(RAMP, 7);
  // Low walls round the bank, higher beside the way out.
  ridge(
    m,
    rounded(
      [
        [-14.4, -162.3],
        [2.8, -155.8],
        [10.4, -144.2],
        [35, -111.8],
        [37.7, -108.8],
        [43.1, -105.4],
      ],
      3,
    ),
    0.22,
    [-0.2, 0.42],
    CONCRETE,
  );
  for (const [path, foot, high] of [
    [EXIT, 0.6, 0.95],
    [WALL, 0.45, 1],
    [WALL_EAST, 0.45, 1],
    [ramp, 0.4, 1.25],
  ] as [Point[], number, number][]) {
    ridge(m, path, 0.3, [-0.4, foot], SLATE);
    strip(m, path, foot, high);
  }
  // Rendered wall with a railing towards the main roads (SILICON-042).
  const round: Point[][] = [
    [
      [-32.1, -175.6],
      [-45.1, -177.2],
      [-57, -171.7],
      [-122.2, -117],
      [-159.4, -21.5],
      [-161.1, -14],
      [-39.2, 143.6],
    ],
    [
      [-39.2, 143.6],
      [20.1, 99.5],
      [28.6, 110.7],
      [86.2, 183.6],
    ],
  ];
  const render = paint("#8f8f8c", 0.02);
  for (const path of round) {
    ridge(m, path, 0.25, [-0.5, 1.15], render);
    ridge(m, path, 0.06, [2.15, 2.23], BRONZE);
  }
  m.fine = true;
  slats(m, EXIT, 0.6, 0.95);
  slats(m, WALL, 0.45, 1);
  slats(m, WALL_EAST, 0.45, 1);
  slats(m, ramp, 0.4, 1.25);
  slats(m, mural, 1.05, 0.95);
  // Its stripes bend like waves: every slab leans a little more than the last.
  const tones = ["#3f8f6c", "#5aa6a0", "#7bb58a"].map((c) => paint(c, 0.14));
  dense(mural, 0.9).forEach(([x, z], i) => {
    const lean = 0.55 * Math.sin(i * 0.33);
    const [u, v] = [x + 0.8 * 0.11, z - 0.6 * 0.11];
    const y = ground(x, z);
    m.bar(
      [
        [u - 0.6 * lean, y, v - 0.8 * lean],
        [u + 0.6 * lean, y + 1.04, v + 0.8 * lean],
      ],
      0.13,
      tones[i % 3],
      3,
    );
  });
  for (const path of round) {
    slats(m, path, 1.2, 1, 0.9);
    for (const [x, z] of dense(path, 6.2))
      m.box([x, ground(x, z) - 0.4, z], [0.45, 2.75, 0.45], render);
  }
  m.fine = false;
}

// biome-ignore format: masts
const LANE: Point[] = [[95,-29.6],[88.9,-40.4],[82.4,-51],[76,-61.5],[69.5,-72],[62.8,-81.9]];
// biome-ignore format: masts
const LANE_EAST: Point[] = [[114.7,6],[125.6,26.3],[135.6,46.2],[144.7,66],[153.8,86.9]];
// biome-ignore format: masts
const LOOP: Point[] = [[-11.6,-127.2],[-24.8,-143.9],[5.2,-117.3],[-60,-170.6],[30.5,-132.5],[16,-152.5]];
// biome-ignore format: masts
const GATE: Point[] = [[132,152],[118,163],[104,171]];
// biome-ignore format: light columns
const COLUMNS: Point[] = [[50.5,-122.5],[43.5,-132.5],[36.6,-142.4],[66.5,-100.5],[80,-78.5],[88,-65.5]];

function furniture(m: Model) {
  m.fine = true;
  // Towards the mall from the lane along it.
  const along = Math.atan2(-0.85, 0.53);
  for (const p of LANE) mast(m, p, along);
  for (const p of LANE_EAST) mast(m, p, along, false);
  for (const p of LOOP) mast(m, p, 2.4);
  for (const p of GATE) mast(m, p, 2.2);
  for (const [x, z] of COLUMNS) {
    const y = ground(x, z);
    m.box([x, y, z], [0.34, 3.2, 0.34], WHITE, 0.6);
    m.box([x, y + 3.2, z], [0.34, 1, 0.34], HEAD, 0.6);
  }
  // Its open side looks at the lay-by, its back stands before the wall.
  shelter(m, 96.4, -45.1, along + Math.PI);
  // Two slim signs at the ways in and out, and the dark pylon at the corner.
  for (const [x, z] of [
    [53.2, -91.2],
    [51.9, -105.5],
  ]) {
    const y = ground(x, z);
    m.box([x, y, z], [1.1, 4.2, 0.5], WHITE, 0.5);
    m.box([x, y + 4.2, z], [1.1, 0.9, 0.5], IRON, 0.5);
  }
  m.fine = false;
  m.box(
    [-43, ground(-43, -180.4), -180.4],
    [3.4, 14, 1.1],
    paint("#4a3a34", 0.05),
    0.35,
  );
}

/** The bus shelter with its white curved roof (SILICON-062). */
function shelter(m: Model, x: number, z: number, turn: number) {
  const roof = paint("#e9e6dc", 0.35);
  const steel = metal("#6f757a");
  /** Depth and height along the curve, from the back wall to the front. */
  const bend = (v: number): [number, number] => {
    const a = (v * 0.72 - 0.06) * Math.PI;
    return [1.35 - Math.cos(a) * 1.7, 0.7 + Math.sin(a) * 2];
  };
  m.at(x, ground(x, z) + PAVED, z, turn, () => {
    m.sheet(
      1,
      8,
      (u, v) => {
        const [d, y] = bend(v);
        return [-2.9 + u * 5.8, y, d - 1.4];
      },
      roof,
    );
    for (const w of [-2.9, -0.95, 0.95, 2.9])
      m.bar(
        Array.from({ length: 8 }, (_, i): Vec => {
          const [d, y] = bend(i / 7);
          return [w, y - 0.05, d - 1.4];
        }),
        0.05,
        steel,
        4,
      );
    m.box([0, 0.25, -1.5], [5.4, 1.75, 0.06], paint("#c9bfa6", 0.1));
    for (const w of [-2.6, 2.6]) m.box([w, 0, -1.4], [0.12, 2.3, 0.12], steel);
    m.box([0, 0.42, -0.9], [3.4, 0.07, 0.45], RED);
    m.box([0, 0.55, -1.15], [3.4, 0.5, 0.06], RED);
    for (const w of [-1.3, 1.3]) m.box([w, 0, -0.9], [0.08, 0.42, 0.4], steel);
    m.bar(
      [
        [-4.2, 0, -0.6],
        [-4.2, 1, -0.6],
      ],
      0.26,
      RED,
      10,
    );
    m.bar(
      [
        [-5.4, 0, 0.9],
        [-5.4, 3.1, 0.9],
      ],
      0.06,
      paint("#2b3f9a"),
      6,
    );
    m.box([-5.05, 2.1, 0.9], [0.62, 0.95, 0.05], paint("#eef0f0", 0.2));
  });
}
