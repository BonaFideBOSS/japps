// Palm Jumeirah on foot: the red running track of Al Ittihad Park below the
// monorail, and the promenade on the breakwater of the crescent.

import { type Finish, Model, metal, paint, paved, type Vec } from "./coat";
import { heap, rubble } from "./hatta";
import type { Point } from "./kit";

const { atan2, hypot, max, min, round, sin } = Math;

// ----- lines on the map, in world metres -----

// biome-ignore format: a table of coordinates
const NORTH: Point[] = [[-12732.6,6531.5],[-12736.0,6532.4],[-12783.1,6497.2],[-12815.0,6474.8],[-12847.4,6453.1],[-12913.7,6412.0],[-12981.8,6374.0],[-13041.3,6344.7],[-13071.4,6330.9],[-13101.6,6317.3],[-13163.0,6293.0],[-13225.1,6271.1],[-13309.1,6245.4],[-13351.5,6233.7],[-13437.0,6213.3],[-13523.4,6196.9],[-13610.5,6184.5],[-13654.2,6179.9],[-13741.9,6173.7],[-13829.9,6171.6],[-13953.8,6174.5],[-14025.9,6179.4],[-14061.9,6183.0],[-14133.5,6192.6],[-14251.9,6212.3],[-14355.3,6234.7],[-14457.7,6260.7],[-14559.2,6290.5],[-14609.4,6306.6],[-14663.2,6325.3],[-14768.9,6365.5],[-14821.0,6387.4],[-14872.5,6410.6],[-14973.8,6459.6],[-15073.6,6512.0],[-15171.4,6569.2],[-15267.1,6629.1],[-15313.8,6660.7],[-15406.0,6725.9],[-15495.6,6794.5],[-15588.0,6871.2],[-15683.4,6955.6],[-15730.1,6999.0],[-15764.4,7032.4],[-15831.6,7100.6],[-15864.5,7135.4],[-15896.9,7170.6],[-15960.2,7242.4],[-16023.8,7318.8],[-16084.6,7397.2],[-16143.7,7477.4],[-16172.2,7518.1],[-16227.5,7600.9],[-16287.7,7696.8],[-16312.8,7731.1],[-16335.4,7764.3],[-16387.7,7850.0],[-16415.1,7901.6],[-16485.4,8055.4],[-16496.2,8081.7],[-16501.1,8095.1],[-16514.0,8139.6],[-16521.6,8161.4],[-16538.4,8203.4],[-16550.8,8248.5],[-16578.1,8325.8],[-16601.5,8399.4],[-16624.2,8477.3],[-16651.1,8582.8],[-16663.9,8638.2],[-16675.1,8694.0],[-16686.4,8758.4],[-16697.8,8831.5],[-16710.5,8939.9],[-16714.0,8977.0],[-16718.6,9051.4],[-16720.4,9092.6],[-16721.6,9175.2],[-16718.2,9286.3],[-16714.8,9343.4],[-16709.5,9404.2],[-16697.1,9500.5],[-16686.6,9565.4],[-16674.3,9630.0],[-16660.0,9694.2],[-16644.2,9757.8],[-16626.3,9820.9],[-16606.5,9883.3],[-16585.1,9944.9],[-16571.8,9979.0],[-16557.8,10012.8],[-16527.5,10079.4],[-16494.5,10144.7],[-16428.8,10261.1],[-16406.9,10296.8],[-16393.2,10317.7],[-16367.1,10353.6],[-16315.5,10417.2]];
// biome-ignore format: a table of coordinates
const SOUTH: Point[] = [[-16099.6,10651.6],[-15953.3,10756.3],[-15887.2,10800.7],[-15828.9,10835.6],[-15769.0,10868.8],[-15707.6,10898.6],[-15644.9,10925.5],[-15613.0,10937.8],[-15541.3,10963.1],[-15501.4,10975.8],[-15461.3,10987.4],[-15393.2,11004.7],[-15298.5,11024.4],[-15216.1,11037.9],[-15174.7,11043.3],[-15091.6,11052.3],[-15042.3,11055.6],[-14992.9,11057.4],[-14894.2,11057.2],[-14795.5,11053.0],[-14746.3,11049.3],[-14648.1,11038.9],[-14599.2,11032.2],[-14534.7,11021.4],[-14453.6,11005.3],[-14405.4,10994.4],[-14357.6,10982.5],[-14285.5,10962.9]];
// biome-ignore format: a table of coordinates
const LOOP: Point[] = [[-13426.8,9391.7],[-13306.2,9492.9],[-13072.1,9685.8],[-13049.0,9706.4],[-12996.1,9750.6],[-12541.0,10126.3],[-12564.5,10153.7],[-13019.7,9775.0],[-13178.6,9641.1],[-13385.1,9470.4],[-13563.2,9326.0],[-13539.7,9296.1],[-13489.6,9340.0]];
/** Height of the lawn beside the track every 40 m, in decimetres. */
// biome-ignore format: a table of heights
const LAWN = [16,16,16,17,18,19,21,22,23,23,23,23,23,22,22,22,22,22,21,21,21,20,20,19,19,18,18,17,16,16,16,17,17,18,18,19,19,20,20,21,21,21,21,22,22,22,22,23,23,23,23,23,22,20,18,16,16,16,16,16,16,16,16,16,16,16];
/** Metres from the promenade to the open sea, every 100 m. */
// biome-ignore format: a table of distances
const SEA_NORTH = [20,22,22,20,21,20,23,23,22,24,22,25,26,25,27,27,28,26,26,26,28,28,27,27,26,25,26,28,30,30,28,29,30,30,31,32,34,35,34,34,32,29,30,27,27,28,25,28,32,31,32,33,32,31,31,30,28,27,27,28,26,26,25,27,23,24,23,24,23,22,19];
const SEA_SOUTH = [13, 13];

const total = (line: Point[]) => {
  let sum = 0;
  for (let i = 1; i < line.length; i++)
    sum += hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
  return sum;
};

/** Point `s` metres along a line, and the direction to its right. */
function along(line: Point[], s: number): [Point, Point] {
  let left = max(s, 0);
  for (let i = 1; ; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= l || i === line.length - 1) {
      const t = min(left / l, 1);
      return [
        [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
        [(a[1] - b[1]) / l, (b[0] - a[0]) / l],
      ];
    }
    left -= l;
  }
}

/** Value of a table with one entry every `step` metres. */
const read = (table: number[], s: number, step: number) => {
  const i = min(max(s / step, 0), table.length - 1.001);
  const k = Math.floor(i);
  return table[k] + ((table[k + 1] ?? table[k]) - table[k]) * (i - k);
};

export interface Stretch {
  build: () => ReturnType<Model["build"]>;
  at: [number, number];
}

/** Cuts a line into stretches that are built one by one while driving. */
const cut = (
  line: Point[],
  length: number,
  /** Where the origin lies, in metres to the right of the line. */
  aside: number,
  make: (from: number, to: number, at: Point) => Stretch["build"],
) => {
  const all = total(line);
  const n = round(all / length);
  return Array.from({ length: n }, (_, k): Stretch => {
    const [from, to] = [(all * k) / n, (all * (k + 1)) / n];
    const [p, r] = along(line, (from + to) / 2);
    const at: Point = [p[0] + r[0] * aside, p[1] + r[1] * aside];
    return { at, build: make(from, to, at) };
  });
};

// ----- Al Ittihad Park -----

const RUBBER = paint("#944232");
const LINE = paint("#c9c9c4");
const PAVER = paved("#c3a78c", 0.4, 0.2);

const track =
  (from: number, to: number, [x0, z0]: Point) =>
  () => {
    const m = new Model(260);
    const y0 = read(LAWN, (from + to) / 2, 40) / 10;
    // Corners of the loop stay corners; the long sides need few points.
    const marks = new Set([from, to]);
    for (let s = from; s < to; s += 20) marks.add(s);
    let done = 0;
    for (let i = 1; i < LOOP.length; i++) {
      done += hypot(LOOP[i][0] - LOOP[i - 1][0], LOOP[i][1] - LOOP[i - 1][1]);
      if (done > from && done < to) marks.add(done);
    }
    const list = [...marks].sort((a, b) => a - b);
    const path = list
      .filter((s, i) => !i || s - list[i - 1] > 0.5)
      .map((s): Vec => {
        const [p] = along(LOOP, s);
        return [p[0] - x0, read(LAWN, s, 40) / 10 - y0, p[1] - z0];
      });
    const band = (a: number, b: number, y: number, finish: Finish) =>
      m.run(
        path,
        [
          [b, y],
          [a, y],
        ],
        finish,
      );
    band(-2, 2, 0.15, RUBBER);
    for (const s of [-1, 1]) {
      band(min(s * 2, s * 2.18), max(s * 2, s * 2.18), 0.152, LINE);
      band(min(s * 2.18, s * 2.85), max(s * 2.18, s * 2.85), 0.15, PAVER);
      m.run(
        path,
        s < 0
          ? [
              [-2.85, 0.15],
              [-2.9, -0.1],
            ]
          : [
              [2.9, -0.1],
              [2.85, 0.15],
            ],
        PAVER,
      );
    }
    // Slim white lights beside the track.
    const post = metal("#dfe1e0", 0.2);
    for (let s = from + 14; s < to; s += 28) {
      const [p, r] = along(LOOP, s);
      const [x, z] = [p[0] + r[0] * 3.3 - x0, p[1] + r[1] * 3.3 - z0];
      const y = read(LAWN, s, 40) / 10 - y0;
      m.bar(
        [
          [x, y - 0.2, z],
          [x, y + 3.2, z],
        ],
        0.075,
        post,
        7,
      );
      m.bar(
        [
          [x, y + 3.2, z],
          [x, y + 4, z],
        ],
        0.075,
        paint("#f6efdd", 1),
        7,
      );
    }
    return m.build();
  };

export const ittihadPark = cut(LOOP, 640, 0, track);

// ----- the promenade on the crescent -----

const BOARDS = paved("#80463c", 12, 0.16);
const SEAWALL = paint("#c9bfac");
const SAND = paint("#c4aa8b");
const RELIEF = paint("#a08766");
const RAIL = metal("#d6d1c6", 0.1);
const ROCK = [
  heap("#8c7d6e", "#685d52", 1.15),
  heap("#786b5f", "#9a8b7a", 1.15),
];
/** Height of the walk above the sea; the road lies a little lower. */
const DECK = 1.95;
/** Ground at the origins of all stretches, 30 m inland of the walk. */
const PLAIN = 1.6;

const dice = (i: number, j: number) => {
  const v = sin(i * 91.7 + j * 271.3) * 43758.5453;
  return v - Math.floor(v);
};

/** Where a road from the southern roundabout runs onto the walk, along its line. */
const MOUTH: Point = [1098.4, 1107.3];

const promenade =
  (line: Point[], sea: number[], reef: boolean) =>
  (from: number, to: number, [x0, z0]: Point) =>
  () => {
    const m = new Model(260);
    const spot = (s: number, off: number, y: number): Vec => {
      const [p, r] = along(line, s);
      return [p[0] + r[0] * off - x0, y - PLAIN, p[1] + r[1] * off - z0];
    };
    const n = round((to - from) / 14);
    const path = Array.from({ length: n + 1 }, (_, i) =>
      spot(from + ((to - from) * i) / n, 0, DECK),
    );
    m.run(
      path,
      [
        [2.8, 0],
        [-2.8, 0],
      ],
      BOARDS,
    );
    // Low wall towards the sea, with four rails above it.
    m.run(
      path,
      [
        [2.75, 0],
        [2.75, 0.5],
        [3.2, 0.5],
        [3.2, -1.4],
      ].reverse() as Point[],
      SEAWALL,
    );
    // Wall towards the road, lower on the side of the walk, open at the mouth.
    const mouth = reef && from < MOUTH[0] && to > MOUTH[1] ? MOUTH : null;
    const inland = mouth
      ? [
          [from, mouth[0]],
          [mouth[1], to],
        ]
      : [[from, to]];
    for (const [a, b] of inland) {
      const k = max(round((b - a) / 14), 1);
      const wall = Array.from({ length: k + 1 }, (_, i) =>
        spot(a + ((b - a) * i) / k, 0, DECK),
      );
      m.run(
        wall,
        [
          [-2.75, 0],
          [-2.75, 0.6],
          [-3.15, 0.6],
          [-3.15, -1],
        ],
        SAND,
      );
      m.run(
        wall,
        [
          [-2.68, 0.6],
          [-2.68, 0.7],
          [-3.22, 0.7],
          [-3.22, 0.6],
        ],
        SAND,
      );
    }
    m.fine = true;
    for (const y of [0.64, 0.76, 0.88, 1])
      m.run(
        path,
        [
          [3, y],
          [3, y + 0.045],
        ],
        RAIL,
      );
    m.run(
      path,
      [
        [3.05, 1.1],
        [3.05, 1.17],
        [2.93, 1.17],
        [2.93, 1.1],
      ],
      RAIL,
    );
    const turned = (s: number) => {
      const [, r] = along(line, s);
      return atan2(-r[1], r[0]);
    };
    for (let s = from; s < to; s += 9)
      m.box(spot(s, 2.98, DECK), [0.42, 1.2, 0.5], SEAWALL, turned(s));
    for (let s = from + 2.25; s < to; s += 2.25)
      if (round((s - from) / 2.25) % 4)
        m.box(spot(s, 3, DECK + 0.5), [0.05, 0.62, 0.03], RAIL, turned(s));
    // Crossed diagonals in relief along the wall towards the road.
    for (let s = from; s < to - 1.5; s += 1.5) {
      if (mouth && s > mouth[0] - 1.5 && s < mouth[1]) continue;
      for (const [off, y0, y1] of [
        [-2.735, 0.06, 0.56],
        [-3.165, -0.35, 0.56],
      ])
        for (const flip of [0, 1]) {
          const w = 0.05;
          const lean = (k: number, y: number) =>
            spot(s + (flip ? 1.4 - k * 1.3 : 0.1 + k * 1.3), off, DECK + y);
          m.sheet(
            1,
            1,
            (u, v) => lean(u, y0 + (y1 - y0) * u + (v - 0.5) * w * 2),
            RELIEF,
          );
        }
    }
    m.fine = false;
    // Rock armour between the wall and the open sea.
    const cols = round((to - from) / 2.3);
    const rows = reef ? 8 : 12;
    rubble(
      m,
      cols,
      rows,
      (i, j) => {
        const edge = i === 0 || i === cols;
        const s =
          from +
          ((i + (edge ? 0 : dice(i, j) - 0.5) * 0.9) / cols) * (to - from);
        const far = read(sea, s, 100) + (reef ? 4.5 : 2.5);
        const inner = j > 0 && j < rows;
        const v = (j + (inner ? (dice(j, i) - 0.5) * 0.8 : 0)) / rows;
        const off = 3.1 + (far - 3.1) * v;
        // The mapped breakwater under the southern rocks is 2.4 m high.
        const [top, brink] = reef ? [2.42, 0.72] : [1.75, 0.6];
        const fall = max(v - brink, 0) / (1 - brink);
        const lump = j ? dice(i + 3, j + 11) * 0.95 - (reef ? 0 : 0.25) : 0;
        const base = j ? top : DECK - 0.15;
        return spot(s, off, base + lump - fall * (top + 0.7));
      },
      ROCK,
    );
    return m.build();
  };

export const crescentWalk = [
  ...cut(NORTH, 600, -30, promenade(NORTH, SEA_NORTH, false)),
  ...cut(SOUTH, 480, -30, promenade(SOUTH, SEA_SOUTH, true)),
];
