// Burj Park: the island in the lake below the Burj Khalifa, with its lawn, the
// red paving with pale rings and stripes, the planked deck by the water, the
// grass hill for watching the fountain and the works of art around them.
// Outlines as mapped; heights and patterns after pictures of December 2026.
import {
  type Finish,
  lamp,
  leaf,
  type Model,
  metal,
  paint,
  stone,
  type Vec,
} from "./coat";
import {
  along,
  BLACK,
  BLOOMS,
  band,
  bed,
  beside,
  bollard,
  COOL,
  GRANITE,
  glow,
  groundAt,
  HEDGE,
  hem,
  inside,
  KERB,
  LAWN,
  lantern,
  lay,
  PLANKS,
  place,
  railing,
  ring,
  SETTS,
  SLABS,
  STEEL,
  smooth,
  UPLIT,
  WHITE,
  wall,
} from "./downtown-kit";
import type { Point } from "./kit";
import { flags, led } from "./marina-walk-skin";

/** Shore of the island: the east side by the fountain, then the canal. */
const EAST: Point[] = [
  [-40.3, 214.2],
  [-42.8, 222.9],
  [-44.5, 238.4],
  [-42.9, 245.5],
  [-47.6, 262.1],
  [-36.5, 281.7],
  [-29.2, 290.1],
  [-21.2, 296.2],
  [-13.4, 300.7],
  [-8, 302.5],
  [-8.5, 310.8],
  [-10.7, 318.4],
  [-21.1, 339.3],
  [-24, 354.6],
  [-24, 363.9],
  [-19.9, 377.9],
  [-16.5, 385.2],
  [-11.6, 392],
  [-4.7, 399.5],
  [1.8, 403.9],
  [2.3, 415.8],
  [7, 425.8],
];
const CANAL: Point[] = [
  [-5.1, 425.5],
  [-32.6, 421.1],
  [-58.7, 413.2],
  [-84.4, 401.4],
  [-112, 382.4],
  [-132.3, 362.2],
  [-148.8, 339.5],
  [-155.3, 328.7],
  [-160.6, 317.5],
  [-168.6, 297.1],
  [-172.2, 284.3],
  [-178.1, 251.4],
];
/** Where steel posts part the red paving from the square of the Opera. */
export const POSTS: Point[] = [
  [-177.5, 246.5],
  [-166, 242.5],
  [-153, 238.4],
  [-140, 235],
  [-124, 232],
];
const GRASS: Point[] = [
  [-29.9, 415.8],
  [-24.4, 397.5],
  [-28.3, 397.4],
  [-31.5, 395.2],
  [-33.9, 390.9],
  [-33.8, 386.9],
  [-31.7, 383.8],
  [-28.9, 382.3],
  [-32.3, 368.7],
  [-32.9, 351.5],
  [-33.9, 340.3],
  [-41, 340.7],
  [-45.6, 339],
  [-49.6, 336.4],
  [-52.8, 332.2],
  [-54.4, 324.5],
  [-53.4, 319.4],
  [-50.7, 314.6],
  [-46.1, 311.1],
  [-43.2, 310.2],
  [-46.6, 302.9],
  [-54.5, 290.3],
  [-69.7, 273.7],
  [-72.8, 277.2],
  [-78.8, 280.6],
  [-84.3, 280.9],
  [-89.7, 279.7],
  [-93.6, 276.6],
  [-96.7, 273],
  [-98.7, 268.3],
  [-98.8, 264],
  [-96.2, 256.8],
  [-113.6, 249.4],
  [-115.7, 253.6],
  [-119.5, 257.4],
  [-124.3, 259],
  [-129.9, 258.2],
  [-134, 255.3],
  [-136.8, 250.9],
  [-137.5, 246.8],
  [-136.9, 242.5],
  [-147.8, 241.8],
  [-155.2, 242.7],
  [-153.6, 248],
  [-154.3, 251.6],
  [-158, 254.8],
  [-161.4, 255],
  [-168.3, 252.5],
  [-167.3, 272.3],
  [-165.4, 282.5],
  [-158, 307],
  [-151.7, 321.7],
  [-140.3, 342.1],
  [-127.5, 358.8],
  [-112.9, 374],
  [-92.6, 389.8],
  [-77.5, 399],
  [-57.1, 408.2],
  [-42.7, 413.2],
];
/** Palms along the lawn; sites/downtown.json plants the same ones. */
export const ROW: Point[] = along(
  [
    [-154, 258],
    [-151, 295],
    [-133.5, 330],
    [-110, 359],
    [-68, 390],
  ],
  12.5,
).map(({ at }) => at);
/** Middles of the paved rings, and how far they reach. */
const RINGS: [number, number, number][] = [
  [-125.3, 246, 12.4],
  [-84.3, 266.2, 14.5],
  [-39.5, 325.5, 14.8],
  [-26, 390.3, 9],
];

const BRICK = flags("#8a6963", "#6f5853", 0.3, 0.15, 0.26);
const CREAM = flags("#bfb29f", "#9d9384", 0.8, 0.5, 0.3);
const CONCRETE = paint("#b5b3ab", 0.24);

const near = (p: Point, line: Point[]) => {
  let best = 1e9;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const [u, v] = [b[0] - a[0], b[1] - a[1]];
    const t = ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v || 1);
    const k = Math.min(Math.max(t, 0), 1);
    best = Math.min(best, Math.hypot(p[0] - a[0] - u * k, p[1] - a[1] - v * k));
  }
  return best;
};

export const LAND: Point[] = [...EAST, ...CANAL, ...POSTS];

/** Paving, lawn, hedges and railings of the island. */
function floor(m: Model) {
  // The hill of grass stands on a part of its own.
  lay(m, [...EAST.slice(2), ...CANAL, ...POSTS, ...LOW], 0.12, BRICK, {
    holes: [],
  });
  lay(m, GRASS, 0.2, LAWN);
  hem(
    m,
    [...GRASS].reverse(),
    [
      [0.1, 0],
      [0.1, 0.24],
      [-0.1, 0.24],
    ],
    KERB,
  );
  // Pale stripes follow the shore from the hill to the bridge.
  const shore = smooth(EAST.slice(4), 4);
  const open = (p: Point) =>
    inside(p, LAND) &&
    !inside(p, GRASS) &&
    RINGS.every(([x, z, r]) => Math.hypot(p[0] - x, p[1] - z) > r) &&
    near(p, LOW) > 2.4;
  for (const [d, w] of [
    [0.4, 0.8],
    [4.4, 0.5],
    [8.6, 0.9],
    [13, 0.5],
    [17.4, 0.9],
    [22, 0.5],
    [26.5, 0.5],
  ]) {
    let run: Point[] = [];
    const end = () => {
      if (run.length > 3) band(m, run, w, 0.2, CREAM);
      run = [];
    };
    const line = beside(shore, d).filter((p) => near(p, shore) > d - 0.6);
    line.forEach((p, i) => {
      const q = line[i - 1];
      if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) > 9) end();
      if (d < 1 || open(p)) run.push(p);
      else end();
    });
    end();
  }
  for (const [x, z, r] of RINGS) {
    lay(m, ring(x, z, r, 36), 0.16, BRICK);
    for (const k of [0.22, 0.47, 0.72, 0.97])
      band(m, ring(x, z, r * k, 32), 0.55, 0.2, CREAM, true);
  }
  // Planks between the first stripes, where the shore swings out.
  const outer = shore.filter(([, z]) => z > 262 && z < 334);
  const inner = beside(outer, 8.2).reverse();
  lay(m, [...outer, ...inner], 0.16, PLANKS, { turn: 1.1 });
  // Grey setts between the red paving and the lawn near the hand.
  lay(
    m,
    [
      [-33.9, 340.3],
      [-32.9, 351.5],
      [-32.3, 368.7],
      [-28.9, 382.3],
      [-27, 381.5],
      [-28.4, 366],
      [-28.6, 352],
      [-28, 338],
    ],
    0.16,
    SETTS,
  );
  // A walk by the canal behind a hedge, with palms among the plants.
  const path = beside(smooth(CANAL, 3), 2.4);
  band(m, path, 3.6, 0.16, SLABS);
  const back = GRASS.slice(GRASS.findIndex(([x]) => x === -168.3)).concat([
    [-31, 415.2],
  ]);
  wall(m, beside(back, -1.3), 1.3, 0.85, HEDGE, { from: 0 });
  bed(m, ring(-73.5, 300.8, 4.3, 14), 1, HEDGE);
}

const TOP = 6.3;
/** Upper and lower edge of the terraced side of the hill, from the west. */
const HIGH: Point[] = [
  [-115.4, 215.6],
  [-104.2, 216.6],
  [-100.6, 217.9],
  [-76.6, 229.4],
  [-69.5, 230.2],
  [-66, 232.8],
  [-62.5, 236.4],
  [-58, 238.4],
  [-52.3, 239.5],
];
const LOW: Point[] = [
  [-121, 233.5],
  [-117, 237.4],
  [-104, 243],
  [-87, 250.6],
  [-76, 254],
  [-64, 252.6],
  [-54, 247],
  [-47, 241.5],
];

/** Ways up the hill, from the top to the bottom. */
const STAIRS: [Point, Point][] = [
  [
    [-105.4, 217.5],
    [-117, 239.4],
  ],
  [
    [-96.8, 220.5],
    [-104.2, 244.4],
  ],
  [
    [-78.4, 230],
    [-87, 252],
  ],
];

/** Points at even shares of a line. */
function shares(line: Point[], n: number) {
  const steps = line.map((p, i) =>
    i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0,
  );
  const whole = steps.reduce((a, b) => a + b, 0);
  return Array.from({ length: n + 1 }, (_, k): Point => {
    let left = (whole * k) / n;
    for (let i = 1; i < line.length; i++) {
      if (left <= steps[i] || i === line.length - 1) {
        const t = Math.min(left / steps[i], 1);
        const [a, b] = [line[i - 1], line[i]];
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      }
      left -= steps[i];
    }
    return line[0];
  });
}

/** Steps down from `a` to `b`, between two cheeks. */
function flight(m: Model, a: Vec, b: Vec, w: number, finish: Finish) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const n = Math.round((a[1] - b[1]) / 0.17);
  const [u, v] = [(b[0] - a[0]) / l, (b[2] - a[2]) / l];
  const profile: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const [d, y] = [(l * (n - i)) / n, (b[1] - a[1]) * (1 - i / n)];
    profile.push([d, y]);
    if (i < n) profile.push([d, y + (a[1] - b[1]) / n]);
  }
  // Drawn across the stairs, with the way down on the right.
  m.run(
    [
      [a[0] - v * w * 0.5, a[1], a[2] + u * w * 0.5],
      [a[0] + v * w * 0.5, a[1], a[2] - u * w * 0.5],
    ],
    profile,
    finish,
  );
}

function hill(m: Model) {
  const crown: Point[] = [
    [-140.3, 180.8],
    [-120.7, 187.3],
    [-104.5, 193.3],
    [-46.5, 214.8],
    [-50.2, 225.5],
    [-51.8, 232.6],
    ...[...HIGH].reverse(),
    [-128.9, 214.1],
    [-136.8, 210.6],
    [-139, 208],
    [-138.6, 200.4],
    [-137.5, 188.5],
  ];
  lay(m, crown, 0, LAWN, { level: TOP });
  // Smooth concrete towards the water, with a broad parapet to lean on.
  const sea: Point[] = [
    [-137.4, 181.8],
    [-120.7, 187.3],
    [-104.5, 193.3],
    [-46.5, 214.8],
    [-50.2, 225.5],
    [-51.8, 232.6],
    [-52.3, 239.5],
  ];
  const flat = (y: number) => sea.map(([x, z]): Vec => [x, y, z]);
  m.run(
    flat(TOP),
    [
      [-0.05, 0.75],
      [-0.05, -6.5],
    ],
    CONCRETE,
  );
  m.run(
    flat(TOP),
    [
      [0.9, 0],
      [0.9, 0.75],
      [-0.1, 0.75],
    ],
    CONCRETE,
  );
  // Gate of the store under the hill, on the quay.
  // It looks north over the quay.
  m.at(-126.6, 1.25, 185.2, Math.PI - 0.325, () => {
    m.box([0, 0.2, -0.05], [8.6, 3.2, 0.12], BLACK);
    m.box([0, 3.4, -0.35], [9.4, 0.45, 0.8], CONCRETE);
    m.box([7.4, 0.2, -0.05], [2.6, 2.6, 0.12], metal("#8d9396"));
  });
  // Four terraces of grey stone with grass and hedges on them.
  const n = 24;
  const [up, down] = [shares(HIGH, n), shares(LOW, n)];
  const line = (t: number) =>
    up.map(
      (p, i): Point => [
        p[0] + (down[i][0] - p[0]) * t,
        p[1] + (down[i][1] - p[1]) * t,
      ],
    );
  const levels: [number, number][] = [
    [0.04, TOP],
    [0.3, 5.05],
    [0.56, 3.85],
    [0.8, 2.75],
    [1, 1.5],
  ];
  const lift = (points: Point[], y: number) =>
    points.map(([x, z]): Vec => [x, y, z]);
  levels.slice(0, -1).forEach(([t, y], k) => {
    const [t1, y1] = levels[k + 1];
    const [edge, foot] = [line(t), line(t1)];
    m.run(
      lift(edge, y),
      [
        [0, y1 - y - 0.1],
        [0, 0.12],
        [-0.4, 0.12],
        [-0.4, 0],
      ],
      GRANITE,
    );
    if (k < 3) lay(m, [...edge, ...foot.reverse()], 0, LAWN, { level: y1 });
    // Hedges leave the stairs free.
    let part: Point[] = [];
    const end = () => {
      if (part.length > 1)
        m.run(
          lift(part, y),
          [
            [0.55, 0],
            [0.55, 0.8],
            [-0.55, 0.8],
            [-0.55, 0],
          ],
          k === 1 ? BLOOMS : HEDGE,
        );
      part = [];
    };
    for (const p of beside(shares(edge, 48), -1.1)) {
      if (STAIRS.some((s) => near(p, s) < 3.4)) end();
      else part.push(p);
    }
    end();
  });
  const steps = stone("#c3bbae", 0.26);
  for (const [a, b] of STAIRS) {
    flight(m, [a[0], TOP + 0.05, a[1]], [b[0], 1.65, b[1]], 3.4, steps);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [p, q] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    const turn = Math.atan2(b[0] - a[0], b[1] - a[1]);
    // Dark blocks beside the steps, some with an agave on top.
    for (const s of [-1, 1])
      for (const [t, y] of [
        [0.1, 5.4],
        [0.4, 4.2],
        [0.66, 3.1],
        [0.92, 1.7],
      ]) {
        const at: Point = [
          a[0] + (b[0] - a[0]) * t + p * s * 2.4,
          a[1] + (b[1] - a[1]) * t + q * s * 2.4,
        ];
        m.box([at[0], y - 0.6, at[1]], [1.3, 1.75, 2.2], SLATE, turn);
        m.fine = true;
        if (t < 0.3 || t > 0.8) agave(m, [at[0], y + 1.15, at[1]]);
        m.fine = false;
      }
  }
  m.fine = true;
  m.run(
    HIGH.slice(4).map(([x, z]): Vec => [x, TOP + 0.02, z]),
    [
      [-0.02, 0.06],
      [0.02, 0.06],
    ],
    led("#ffd9a0", 0.3),
  );
  m.fine = false;
}
const SLATE = stone("#5c6062", 0.12);

function agave(m: Model, [x, y, z]: Vec) {
  const green = leaf("#6f8a63");
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const [l, h] = [0.35 + (i % 3) * 0.2, 1.15 - (i % 3) * 0.25];
    m.bar(
      [
        [x, y, z],
        [x + Math.cos(a) * l, y + h, z + Math.sin(a) * l],
      ],
      0.07,
      green,
      3,
      0.01,
    );
  }
}

/** Length of the wall of letters. */
const LONG = 52;

/** Curved wall with ribbons of pink letters that climb and fall along it. */
function letters(m: Model) {
  const line = smooth(
    [
      [-140.3, 180.8],
      [-137.3, 189],
      [-137.4, 198],
      [-137.9, 206],
      [-133.5, 212.2],
      [-125, 215],
      [-115, 215.8],
    ],
    3,
  );
  const tall = (k: number) => 7.6 - 0.7 * (k / (line.length - 1));
  const face = line.map(([x, z], k): Vec => [x, tall(k), z]);
  const pale = paint("#c9c8c3", 0.34);
  // It faces the Opera, on the left of its line.
  m.run(
    face,
    [
      [0.5, -6.6],
      [0.5, 0],
      [-0.1, 0],
      [-0.1, -6.6],
    ],
    pale,
  );
  m.run(
    face,
    [
      [0.6, 0],
      [0.6, 0.16],
      [-0.25, 0.16],
      [-0.25, 0],
    ],
    KERB,
  );
  const PINK = paint("#e0186c", 0.3);
  const whole = line.length - 1;
  const spot = (s: number, y: number, out: number): Vec => {
    const k = Math.min(Math.max(s, 0), 0.999) * whole;
    const i = Math.floor(k);
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const t = k - i;
    return [
      a[0] + (b[0] - a[0]) * t - (0.55 + out) * v,
      1.55 + y,
      a[1] + (b[1] - a[1]) * t + (0.55 + out) * u,
    ];
  };
  // Middle of the band of letters: share of the wall, height, thickness.
  const course: [number, number, number][][] = [
    [
      [-0.02, 0.7, 1.1],
      [0.08, 1.8, 1.4],
      [0.15, 4.4, 1],
    ],
    [
      [0.18, 4.9, 0.8],
      [0.3, 4, 1.2],
      [0.42, 1.9, 1.3],
      [0.5, 1.2, 1.1],
      [0.55, 3.2, 0.7],
    ],
    [
      [0.62, 4.1, 0.9],
      [0.72, 5, 1],
      [0.82, 3.8, 0.8],
    ],
    [
      [0.86, 2.6, 0.7],
      [0.93, 1.6, 0.9],
      [1, 0.9, 0.8],
    ],
  ];
  course.forEach((way, c) => {
    const count = [13, 20, 13, 9][c];
    for (let i = 0; i < count; i++) {
      const h = (k: number) => {
        const v =
          Math.sin((c * 31 + i * 7.3 + k * 17.7) * 12.9898) * 43758.5453;
        return v - Math.floor(v);
      };
      const at = (t: number) => {
        const k = Math.min(Math.max(t, 0), 0.999) * (way.length - 1);
        const [a, b] = [way[Math.floor(k)], way[Math.floor(k) + 1]];
        return a.map((v, j) => v + (b[j] - v) * (k % 1));
      };
      const [t0, r, from, sweep] = [
        i / count + h(1) * 0.08,
        0.55 + h(2) * 0.9,
        h(3) * 6.3,
        2.6 + h(4) * 2.4,
      ];
      // A ribbon with a ridge along its middle, bent like the stroke of a pen.
      const path: Vec[] = [];
      for (let k = 0; k <= 7; k++) {
        const a = from + (sweep * k) / 7;
        const [share, y, thick] = at(t0 + (k / 7) * (0.12 + h(5) * 0.16));
        path.push([
          share * LONG + Math.cos(a) * r,
          Math.max(y + Math.sin(a) * thick * (0.5 + h(6) * 0.5), 0.1),
          0.12 + 0.4 * h(7) + 0.25 * Math.sin(a * 1.3),
        ]);
      }
      // Every other ribbon is enough from afar.
      m.fine = i % 2 > 0;
      m.sheet(
        7,
        2,
        (u, v) => {
          const k = Math.round(u * 7);
          const [p, q] = [path[Math.max(k - 1, 0)], path[Math.min(k + 1, 7)]];
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
          const wide = (0.3 - 0.2 * Math.abs(u - 0.45)) * (v - 0.5);
          return spot(
            (path[k][0] - ((q[1] - p[1]) / l) * wide * 2) / LONG,
            path[k][1] + ((q[0] - p[0]) / l) * wide * 2,
            path[k][2] + (v === 0.5 ? 0.16 : 0),
          );
        },
        PINK,
      );
      m.fine = false;
    }
  });
}

/** White arm with three raised fingers on a plinth of marble. */
function salute(m: Model, [x, z]: Point) {
  const marble = paint("#e6dbc7", 0.42);
  const y = groundAt(x, z) + 0.1;
  bed(m, ring(x, z, 9.4, 8, Math.PI / 8), 1.05, BLOOMS);
  lay(m, ring(x, z, 7.9, 8, Math.PI / 8), 0.2, WHITE);
  for (const [r, h] of [
    [6.2, 0.25],
    [5.4, 0.5],
    [4.6, 0.75],
  ])
    m.solid(ring(x, z, r, 8, Math.PI / 8), y, y + h, WHITE, WHITE);
  m.box([x, y + 0.75, z], [3.7, 2.2, 3.7], WHITE, 0.6);
  const base = y + 2.95;
  m.box([x, base, z], [2.8, 0.35, 2.8], marble, 0.6);
  // The sleeve narrows to the cuff, the hand opens above it.
  const slice = (h: number, a: number, b: number) => ({
    y: base + h,
    p: ring(0, 0, 1, 12).map(
      ([u, v]): Point => [x + u * a + v * 0.12 * a, z + v * b],
    ),
  });
  m.tower(
    [
      slice(0.35, 1.3, 1.15),
      slice(2, 1.12, 0.95),
      slice(4.4, 0.94, 0.8),
      slice(6.1, 0.84, 0.74),
    ],
    marble,
    marble,
  );
  m.tower(
    [
      slice(5.9, 0.6, 0.55),
      slice(6.6, 0.52, 0.46),
      slice(7.1, 0.78, 0.5),
      slice(8, 0.86, 0.46),
      slice(8.35, 0.6, 0.4),
    ],
    marble,
    marble,
  );
  const f = (from: Vec, to: Vec, r: number) =>
    m.bar(
      [
        from,
        [
          (from[0] + to[0]) / 2,
          (from[1] + to[1]) / 2 + 0.05,
          (from[2] + to[2]) / 2,
        ],
        to,
      ],
      r,
      marble,
      7,
      r * 0.8,
    );
  f([x - 0.5, base + 7.9, z], [x - 1.15, base + 9.55, z - 0.1], 0.23);
  f([x - 0.05, base + 8.1, z], [x + 0.05, base + 10, z], 0.23);
  f([x + 0.6, base + 7.5, z], [x + 1.45, base + 8.8, z + 0.15], 0.22);
  for (const [u, h] of [
    [-0.55, 7.7],
    [-0.2, 7.4],
    [0.2, 7.45],
  ])
    m.bar(
      [
        [x + u, base + h, z + 0.35],
        [x + u + 0.3, base + h - 0.1, z + 0.62],
      ],
      0.24,
      marble,
      6,
    );
}

/** The thinnest rod: two crossed strips. */
function spoke(m: Model, a: Vec, b: Vec, finish: Finish) {
  const w = 0.014;
  for (const [u, v, t] of [
    [w, 0, 0],
    [0, w, 0],
    [0, 0, w],
  ].slice(Math.abs(b[1] - a[1]) > 0.7 ? 0 : 1, 2))
    m.sheet(
      1,
      1,
      (i, j) => [
        a[0] + (b[0] - a[0]) * i + u * (j * 2 - 1),
        a[1] + (b[1] - a[1]) * i + v * (j * 2 - 1),
        a[2] + (b[2] - a[2]) * i + t * (j * 2 - 1),
      ],
      finish,
    );
}

/** Globe of thin rods with lights at their ends, on a leaning stalk. */
function dandelion(m: Model, [x, z]: Point, h: number, r: number, lean: Point) {
  const y = groundAt(x, z);
  const top: Vec = [x + lean[0], y + h, z + lean[1]];
  m.bar(
    [[x, y, z], [x + lean[0] * 0.35, y + h * 0.5, z + lean[1] * 0.35], top],
    0.08,
    STEEL,
    6,
    0.05,
  );
  m.box([top[0], top[1] - 0.12, top[2]], [0.24, 0.24, 0.24], COOL);
  const rod = metal("#c7cacb", 0.5);
  const n = 42;
  const bulb = lamp("#f4f2ea", 1);
  for (let i = 0; i < n; i++) {
    const v = 1 - (2 * (i + 0.5)) / n;
    const a = i * 2.39996;
    const s = Math.sqrt(1 - v * v);
    const d: Vec = [Math.cos(a) * s, v, Math.sin(a) * s];
    const e: Vec = [top[0] + d[0] * r, top[1] + d[1] * r, top[2] + d[2] * r];
    // Half of the rods are enough from afar.
    m.fine = i % 2 > 0;
    m.blade(e, 0.09, 0.09, a, bulb);
    spoke(m, top, e, rod);
    m.fine = false;
  }
}

/** Half a disc on its edge with steps up its slope, under a bent rail. */
function moonStair(m: Model, [x, z]: Point, turn: number) {
  m.at(x, groundAt(x, z) + 0.12, z, turn, () => {
    const dark = metal("#23262d");
    const n = 16;
    const edge = (t: number): [number, number] => {
      const a = -0.35 + t * 2.1;
      return [
        -2.9 + 3.6 * (1 - Math.cos(a)) * 0.9 + t * 1.6,
        3.6 * Math.sin(Math.max(a, 0)) * 0.95,
      ];
    };
    for (const s of [-0.75, 0.75])
      m.sheet(
        n,
        1,
        (u, v) => {
          const [p, q] = edge(u);
          return [
            p + v * (0.9 + 0.5 * Math.sin(u * 3.1)),
            q + (v ? -0.7 * Math.sin(u * 3.1) : 0),
            s,
          ];
        },
        dark,
      );
    m.sheet(
      n,
      1,
      (u, v) => {
        const [p, q] = edge(u);
        return [p, q, (v - 0.5) * 1.6];
      },
      metal("#aab0b6"),
    );
    for (let i = 1; i < 9; i++) {
      const [p, q] = edge(i / 9);
      m.box([p + 0.25, q, 0], [0.5, 0.2, 1.2], metal("#9aa0a6"));
    }
    for (const s of [-0.8, 0.8])
      m.bar(
        Array.from({ length: 9 }, (_, i): Vec => {
          const [p, q] = edge(i / 8);
          return [p - 0.1, q + 1.05, s];
        }),
        0.045,
        STEEL,
        5,
      );
    m.bar(
      [
        [2.6, 0, 1],
        [2.9, 2.4, 1],
        [2.2, 4.2, 0.8],
      ],
      0.06,
      STEEL,
      5,
    );
    m.bar(
      [
        [2.6, 0, -1],
        [2.9, 2.4, -1],
        [2.2, 4.2, -0.8],
      ],
      0.06,
      STEEL,
      5,
    );
  });
}

/** Things to sit on, light and lean on along the shore. */
function fittings(m: Model) {
  const east = smooth(EAST.slice(1), 3);
  railing(m, beside(east, 0.35));
  railing(m, beside(smooth(CANAL, 2), 0.35));
  const quay: Point[] = [
    [-128, 178.6],
    [-99.2, 193.2],
    [-83.5, 199.5],
    [-41, 214.4],
  ];
  railing(m, beside(quay, 0.35));
  const lights = along(beside(smooth(EAST.slice(4, 15), 4), 1.1), 17, 6);
  for (const { at, turn } of lights) lantern(m, at, turn);
  // Strings of bulbs from lamp to lamp.
  for (let i = 1; i < lights.length; i++) {
    const [a, b] = [lights[i - 1].at, lights[i].at];
    const y = [groundAt(...a) + 4.9, groundAt(...b) + 4.9];
    m.run(
      Array.from({ length: 7 }, (_, k): Vec => {
        const t = k / 6;
        return [
          a[0] + (b[0] - a[0]) * t,
          y[0] + (y[1] - y[0]) * t - 3 * t * (1 - t),
          a[1] + (b[1] - a[1]) * t,
        ];
      }),
      [
        [0, 0],
        [0, 0.07],
      ],
      led("#ffe2b0", 0.8),
    );
  }
  m.fine = true;
  const seats = beside(
    smooth(EAST.slice(4), 6).filter(([, z]) => z > 272 && z < 322),
    9.6,
  );
  for (const {
    at: [x, z],
    turn,
  } of along(seats, 2.6))
    m.box([x, groundAt(x, z) + 0.1, z], [0.6, 0.5, 0.6], BLACK, turn);
  for (const { at } of along(POSTS, 2.1, 5)) bollard(m, at, 1.05, 0.16);
  const bin = metal("#4a1f1d");
  for (const [x, z] of [
    [-57.8, 246],
    [-21.3, 334.4],
    [-38.9, 412.3],
    [-15, 305],
  ] as Point[])
    m.bar(
      [
        [x, groundAt(x, z) + 0.1, z],
        [x, groundAt(x, z) + 1.05, z],
      ],
      0.3,
      bin,
      10,
      0.34,
    );
  for (const p of ROW) glow(m, p, UPLIT, 1.1);
  m.fine = false;
}

export const burjPark = () =>
  place(PARK, 420, (m) => {
    floor(m);
    fittings(m);
  });
export const burjParkHill = () =>
  place(HILL, 420, (m) => {
    // Quay between the hill and the water.
    lay(
      m,
      [
        [-140.3, 180.8],
        [-128.1, 178.2],
        [-99.2, 192.9],
        [-83.5, 199.2],
        [-40.3, 214.2],
        [-42.8, 222.9],
        [-44.5, 238.4],
        [-47, 241.5],
        [-52.3, 239.5],
        [-50, 225.5],
        [-46.5, 214.8],
        [-104.5, 193.3],
        [-120.7, 187.3],
      ],
      0.12,
      SLABS,
    );
    hill(m);
    letters(m);
  });
export const burjParkArt = () =>
  place(ART, 420, (m) => {
    salute(m, [-49.5, 367]);
    dandelion(m, [-33.5, 292.9], 6.9, 1.15, [-0.9, 0.3]);
    dandelion(m, [-30.6, 296.4], 7.7, 1.25, [0.9, 0.2]);
    dandelion(m, [-28.4, 292], 5.6, 1.2, [-0.3, -0.4]);
    dandelion(m, [-17.5, 312.5], 6.4, 1.1, [0.5, 0.4]);
    dandelion(m, [-15, 316], 5.4, 1, [-0.4, 0.6]);
    moonStair(m, [-24, 303.5], 0.5);
  });
/** Where these three stand. */
export const PARK: Point = [-100, 310];
export const HILL: Point = [-100, 215];
export const ART: Point = [-40, 320];
