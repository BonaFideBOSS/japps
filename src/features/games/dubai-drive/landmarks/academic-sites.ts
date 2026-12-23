// Places round the park of Dubai International Academic City: the sports ground
// and roofs of BITS Pilani, KSK Homes and the shaded car park of Manipal.

import { ground, place, RAD, WHITE } from "./academic-kit";
import {
  every,
  fabric,
  facade,
  grow,
  metal,
  paint,
  paved,
  rect,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

/** The 300 m track of BITS Pilani with its cricket and football field. */
export function sportsGround() {
  const LINE = paint("#dedbd2");
  const TURF = paint("#4b5f33");
  const half = 40;
  /** Outline `r` metres round the two ends of the field. */
  const lap = (t: number, r: number): Point => {
    const round = Math.PI * r;
    const all = 4 * half + 2 * round;
    let s = (((t % 1) + 1) % 1) * all;
    if (s < 2 * half) return [s - half, -r];
    s -= 2 * half;
    if (s < round) return [half + Math.sin(s / r) * r, -Math.cos(s / r) * r];
    s -= round;
    if (s < 2 * half) return [half - s, r];
    s -= 2 * half;
    return [-half - Math.sin(s / r) * r, Math.cos(s / r) * r];
  };
  return place([-479.7, 81.5], 420, (m, level) => {
    m.at(0, 0, 0, 40.3 * RAD, () => {
      m.sheet(
        72,
        5,
        (u, v) => {
          const [x, z] = lap(u, 25.4);
          const [cx, k] = [Math.min(Math.max(x, -half), half), 1 - v];
          return [cx + (x - cx) * k, 0.08, z * k];
        },
        TURF,
      );
      m.sheet(
        96,
        2,
        (u, v) => {
          const [x, z] = lap(u, 25.4 + v * 6.4);
          return [x, 0.1, z];
        },
        paved("#a9664c", 6, 3),
      );
      // The straight for sprints is wider and runs on at both ends.
      m.sheet(
        12,
        1,
        (u, v) => [-47 + u * 94, 0.12, 26.6 + v * 7.8],
        paved("#a35a4e", 6, 3),
      );
      m.sheet(
        10,
        1,
        (u, v) => [-8 + u * 58, 0.09, 34.4 + v * 4.6],
        paved("#a88374", 0.4, 0.2),
      );
      // Cricket pitch, a few degrees off the axis of the field.
      m.at(0, 0, 0, -3.5 * RAD, () => {
        m.sheet(
          4,
          1,
          (u, v) => [-15 + u * 30, 0.11, -1.6 + v * 3.2],
          stone("#b49b74"),
        );
      });
      m.fine = true;
      for (let i = 0; i <= 5; i++)
        m.sheet(
          64,
          1,
          (u, v) => {
            const [x, z] = lap(u, 25.5 + i * 1.22 + v * 0.07);
            return [x, 0.135, z];
          },
          LINE,
        );
      for (let i = 0; i <= 6; i++)
        m.sheet(
          12,
          1,
          (u, v) => [-46 + u * 90, 0.14, 26.8 + i * 1.22 + v * 0.07],
          LINE,
        );
      // Football pitch across the outfield.
      const line = (x: number, z: number, w: number, d: number) =>
        m.sheet(
          Math.ceil(w / 8),
          Math.ceil(d / 8),
          (u, v) => [x + (u - 0.5) * w, 0.1, z + (v - 0.5) * d],
          LINE,
        );
      for (const s of [-1, 1]) {
        line(0, s * 21, 92, 0.1);
        line(s * 46, 0, 0.1, 42);
        line(s * 33, 0, 0.1, 30);
        line(s * 39.5, 15, 13, 0.1);
        line(s * 39.5, -15, 13, 0.1);
      }
      line(0, 0, 0.1, 42);
      m.fine = false;
    });
    const c = [Math.cos(40.3 * RAD), Math.sin(40.3 * RAD)];
    level.fine = true;
    for (const s of [-1, 1]) {
      const [x, z] = [s * 46.2 * c[0], -s * 46.2 * c[1]];
      const y = ground(-479.7 + x, 81.5 + z);
      level.at(x, y, z, 40.3 * RAD, () => {
        const post = 0.06;
        level.bar(
          [
            [0, 0, -3.66],
            [0, 2.44, -3.66],
            [0, 2.44, 3.66],
            [0, 0, 3.66],
          ],
          post,
          WHITE,
        );
      });
    }
  });
}

/** Red hard courts of BITS Pilani with green playing fields on them. */
export function hardCourts() {
  return place([-419.4, -57.1], 320, (m, level) => {
    const LINE = paint("#dedbd2");
    m.at(0, 0, 0, 38.2 * RAD, () => {
      m.sheet(
        10,
        2,
        (u, v) => [-35 + u * 70, 0.1, -6.5 + v * 13],
        paint("#9c4c43"),
      );
      for (const x of [-22, 14])
        m.sheet(
          3,
          1,
          (u, v) => [x - 9 + u * 18, 0.12, -1 + v * 7],
          paint("#5c7a50"),
        );
      m.fine = true;
      for (const x of [-22, 14]) {
        for (const z of [-5, 5])
          m.sheet(3, 1, (u, v) => [x - 11 + u * 22, 0.14, z + v * 0.08], LINE);
        for (const u0 of [-11, 0, 11])
          m.sheet(1, 2, (u, v) => [x + u0 + u * 0.08, 0.14, -5 + v * 10], LINE);
      }
      m.fine = false;
    });
    // Mesh fence.
    level.fine = true;
    const [c, s] = [Math.cos(38.2 * RAD), Math.sin(38.2 * RAD)];
    const spot = (x: number, z: number, y: number): Vec => {
      const [u, v] = [x * c + z * s, z * c - x * s];
      return [u, y + ground(u - 419.4, v - 57.1), v];
    };
    const STEEL = metal("#5f6a62");
    const corners: Point[] = [
      [-35, -6.8],
      [35, -6.8],
      [35, 6.8],
      [-35, 6.8],
    ];
    corners.forEach(([x, z], i) => {
      const [u, v] = corners[(i + 1) % 4];
      const n = Math.round(Math.hypot(u - x, v - z) / 6.9);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const p: Point = [x + (u - x) * t, z + (v - z) * t];
        level.bar([spot(...p, 0), spot(...p, 3)], 0.04, STEEL, 4);
      }
      for (const y of [0.4, 1.7, 3])
        level.bar([spot(x, z, y), spot(u, v, y)], 0.025, STEEL, 4);
    });
  });
}

/** Solar panels and tiled towers on the roofs of BITS Pilani. */
export function collegeRoofs() {
  const at: Point = [-335, -45];
  /** Height to the roof, as told to the map in facts/academic-city.json. */
  const HIGH = 17;
  const PANEL = paint("#20262f");
  const WALL = paint("#d2bda2");
  const TILES = paint("#8d5c49");
  const TRIM = paint("#b28468");
  // Westernmost and easternmost x, northernmost z, rows, corners of the house.
  const arrays: [number, number, number, number, Point[]][] = [
    [
      -308.5,
      -279.5,
      -115.5,
      5,
      [
        [-273.5, -114.7],
        [-276.4, -80],
      ],
    ],
    [
      -325,
      -300.5,
      -95.8,
      2,
      [
        [-273.5, -114.7],
        [-276.4, -80],
      ],
    ],
    [
      -326.5,
      -296,
      -75.5,
      4,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      -316,
      -288.5,
      -38.5,
      5,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      -388,
      -367.5,
      -29,
      8,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      -349,
      -321.5,
      -17,
      7,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
  ];
  const towers: [Point, number, Point[]][] = [
    [
      [-288, -90],
      7,
      [
        [-273.5, -114.7],
        [-276.4, -80],
      ],
    ],
    [
      [-291.5, -57],
      9,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      [-356, -58],
      7.4,
      [
        [-334.3, -78.7],
        [-345, -32.4],
      ],
    ],
    [
      [-363, 5],
      8.4,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      [-352.5, 13.5],
      6,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
  ];
  const roof = (corners: Point[]) =>
    HIGH + Math.max(...corners.map((p) => ground(...p)));
  return place(at, 380, (_, level) => {
    const turn = -4.7 * RAD;
    for (const [x0, x1, z0, rows, corners] of arrays) {
      const y = roof(corners);
      for (let k = 0; k < rows; k++) {
        const x = (x0 + x1) / 2 + k * 0.33;
        const slip = (k * 7) % 3 ? 0 : 1.6;
        level.box(
          [x - at[0] + slip, y + 1.3, z0 + k * 4 + 1.6 - at[1]],
          [x1 - x0 - slip * 2, 0.12, 3.1],
          PANEL,
          turn,
          0.17,
        );
      }
    }
    // Letters on the roof over the ring road.
    const base = roof([
      [-280, -76.5],
      [-300, 0],
    ]);
    level.at(
      -284.5 - at[0],
      base + 0.9,
      -33 - at[1],
      Math.PI / 2 + turn,
      () => {
        [..."BITS"].forEach((letter, n) => {
          for (const [u, v, w, h] of CAPITALS[letter])
            level.box(
              [(n * 1.4 - 2.6 + u + w / 2) * 1.7, v * 1.7, 0],
              [w * 1.7, h * 1.7, 0.22],
              paint("#8b8077", 0.6),
            );
        });
      },
    );
    for (const [[x, z], wide, corners] of towers) {
      const y = roof(corners);
      const p = rect(wide, wide, turn).map(
        ([u, v]): Point => [x + u - at[0], z + v - at[1]],
      );
      level.tower(
        [
          { y: y - 0.5, p },
          { y: y + 4.2, p },
        ],
        WALL,
        null,
      );
      level.tower(
        [
          { y: y + 4.2, p: grow(p, 0.15) },
          { y: y + 4.7, p: grow(p, 0.7) },
          { y: y + 4.9, p: grow(p, 0.7) },
          { y: y + 6.3, p: grow(p, -wide * 0.42) },
        ],
        TILES,
        TILES,
      );
      // Blind arches on every side.
      level.fine = true;
      for (let s = 0; s < 4; s++) {
        const a = turn + (s * Math.PI) / 2;
        const reach = wide / 2 + 0.04;
        for (const q of [-0.26, 0, 0.26])
          level.box(
            [
              x - at[0] + Math.sin(a) * reach + Math.cos(a) * q * wide,
              y + 0.9,
              z - at[1] + Math.cos(a) * reach - Math.sin(a) * q * wide,
            ],
            [wide * 0.18, 2.5, 0.08],
            TRIM,
            a,
          );
      }
      level.fine = false;
    }
  });
}

/** Strokes of plain capitals 1 wide and 1.5 high: x, y, width, height. */
const CAPITALS: Record<string, [number, number, number, number][]> = {
  B: [
    [0, 0, 0.24, 1.5],
    [0.24, 0, 0.6, 0.2],
    [0.24, 0.67, 0.6, 0.18],
    [0.24, 1.3, 0.56, 0.2],
    [0.76, 0.14, 0.24, 0.6],
    [0.7, 0.8, 0.24, 0.56],
  ],
  I: [[0.35, 0, 0.28, 1.5]],
  T: [
    [0.36, 0, 0.28, 1.3],
    [0, 1.3, 1, 0.2],
  ],
  S: [
    [0, 0, 0.86, 0.2],
    [0.76, 0.14, 0.24, 0.6],
    [0.14, 0.67, 0.72, 0.18],
    [0, 0.78, 0.24, 0.58],
    [0.14, 1.3, 0.86, 0.2],
  ],
};

/** Gate of BITS Pilani on the street. */
export function collegeGate() {
  const at: Point = [-308, 47.5];
  const CREAM = paint("#d9c9b4", 0.1);
  const TILES = paint("#8d5c49");
  return place(at, 260, (_, level) => {
    const y = ground(...at);
    level.at(0, y, 0, 9.8 * RAD, () => {
      // Two pavilions with tiled roofs and a booth between the lanes.
      for (const [x, wide] of [
        [-11.8, 5.6],
        [-2.6, 2.4],
        [8, 8.4],
      ]) {
        const deep = wide < 3 ? 3 : 4.8;
        for (const u of every(-wide / 2 + 0.3, wide / 2, (wide - 0.6) / 2))
          for (const v of [-deep / 2 + 0.3, deep / 2 - 0.3])
            level.box([x + u, 0, v], [0.55, 3.9, 0.55], CREAM);
        level.box([x, 0, 0], [wide - 1.6, 3.4, deep - 1.4], CREAM);
        level.box([x, 3.9, 0], [wide + 0.4, 0.6, deep + 0.4], CREAM);
        const eaves = rect(wide + 1.6, deep + 1.6).map(
          ([u, v]): Point => [x + u, v],
        );
        level.tower(
          [
            { y: 4.5, p: eaves },
            { y: 4.65, p: eaves },
            { y: 5.9, p: grow(eaves, -Math.min(wide, deep) * 0.42) },
          ],
          TILES,
          TILES,
        );
      }
      level.box([-7, 3.2, 0], [5.4, 0.7, 0.5], CREAM);
      level.box([1.2, 3.2, 0], [5.4, 0.7, 0.5], CREAM);
    });
    // Cream wall behind the hedge of the ring road.
    const wall: Point[] = [
      [-231.4, -42],
      [-234.4, -16],
      [-234.5, 20],
      [-239, 30],
    ];
    level.run(
      wall.map(([x, z]): Vec => [x - at[0], ground(x, z) - 0.3, z - at[1]]),
      [
        [0.14, 0],
        [0.14, 2.5],
        [-0.14, 2.5],
        [-0.14, 0],
      ],
      CREAM,
    );
  });
}

/** One wing of KSK Homes: start and direction of its middle, and its length. */
const WINGS: [Point, number, number][] = [
  [[409, 158], 16.5, 71],
  [[399.5, 180.8], 20.5, 70],
  [[387, 201], 25, 73],
  [[378, 222.2], 28.5, 71],
];

/** Four long wings of student rooms side by side, joined by low halls. */
export function studentHomes() {
  const at: Point = [426, 200];
  const WALL = facade("#ded8cc", "#2f4658", {
    pane: 2.9,
    storey: 3.3,
    band: 0.52,
    pier: 0.62,
    depth: 0.15,
  });
  const GLASS = facade("#e6e3dc", "#2c5a74", {
    pane: 2.2,
    storey: 3.3,
    band: 0.32,
    pier: 0.05,
    depth: 0.12,
  });
  const LOBBY = facade("#b9b4a8", "#2c5a74", {
    pane: 1.6,
    storey: 4.05,
    band: 0.06,
    pier: 0.05,
    depth: 0.1,
  });
  const HALL = facade("#e6e3dc", "#27465a", {
    pane: 4,
    storey: 5.4,
    band: 0.3,
    pier: 0.16,
    depth: 0.2,
  });
  const ROOF = stone("#bdb7aa");
  const PLANT = metal("#a9acab");
  const HIGH = 25.4;
  const DEEP = 6.4;
  return place(at, 420, (m, level) => {
    const local = ([x, z]: Point): Point => [x - at[0], z - at[1]];
    m.sheet(
      14,
      18,
      (u, v) => {
        // The plot between the street and the desert, wider in the south.
        const a: Point = [399 - 43 * v - 6 * v * (1 - v), 130 + 112 * v];
        const b: Point = [491 - 42 * v, 163 + 117 * v];
        const [x, z] = local([
          a[0] + (b[0] - a[0]) * u,
          a[1] + (b[1] - a[1]) * u,
        ]);
        return [x, 0.03, z];
      },
      paved("#a8a49a", 0.6, 0.3),
    );
    WINGS.forEach(([start, slope, long], k) => {
      const [x, z] = local(start);
      const y = Math.min(
        ground(...start),
        ground(start[0] + long * 0.9, start[1] + long * Math.sin(slope * RAD)),
      );
      level.at(x, y, z, -slope * RAD, () => {
        // Two halves, the second set back by three metres.
        const step = long * 0.52;
        const body: Point[] = [
          [0, -DEEP],
          [step, -DEEP],
          [step, -DEEP - 2.6],
          [long, -DEEP - 2.6],
          [long, DEEP - 2.6],
          [step, DEEP - 2.6],
          [step, DEEP],
          [0, DEEP],
        ];
        // Walls start at another corner in each wing, so other windows are lit.
        const from = (ring: Point[], n: number) => [
          ...ring.slice(n % ring.length),
          ...ring.slice(0, n % ring.length),
        ];
        level.solid(from(body, k * 3), -1.5, HIGH, WALL, ROOF);
        level.tower(
          [
            { y: HIGH - 0.02, p: grow(body, 0.12) },
            { y: HIGH + 1.1, p: grow(body, 0.12) },
            { y: HIGH + 1.1, p: grow(body, -0.2) },
            { y: HIGH, p: grow(body, -0.2) },
          ],
          paint("#e4e0d6"),
          null,
        );
        // Blue glass wraps the end towards the street, parted by a white band.
        const nose: Point[] = [
          [-1.4, -DEEP + 1.2],
          [5.2, -DEEP - 0.35],
          [5.2, DEEP + 0.35],
          [-1.4, DEEP - 1.2],
        ];
        level.tower(
          [
            { y: -1.5, p: nose },
            { y: 6.6, p: nose },
          ],
          LOBBY,
          null,
        );
        level.tower(
          [
            { y: 6.6, p: grow(nose, 0.1) },
            { y: 8.6, p: grow(nose, 0.1) },
          ],
          paint("#e4e0d6"),
          ROOF,
        );
        level.solid(from(nose, k), 8.6, HIGH + 0.5, GLASS, ROOF);
        for (const px of every(12, long - 8, 13))
          level.box(
            [px, HIGH, px > step ? -3.4 : -0.8],
            [5.5, 1.7, 3.4],
            PLANT,
          );
        level.box([step - 3, HIGH, 1.5], [5, 3.4, 4.5], paint("#d9d4c8"));
        // Orange, white and grey panels between the windows of the north side.
        const n = Math.floor((long - 8) / 1.45);
        for (let i = 0; i < n; i++)
          for (let f = 1; f < 7; f++) {
            const h = Math.sin(i * 12.9898 + f * 78.233 + k * 4.1) * 43758.5453;
            const roll = h - Math.floor(h);
            if (roll > 0.72 || i % 2 === 0) continue;
            const px = 6.4 + i * 1.45;
            const pz = (px > step ? -DEEP - 2.6 : -DEEP) - 0.05;
            const high = roll < 0.4 ? 3.2 : 1.9;
            level.sheet(
              1,
              1,
              (u, v) => [px + u * 1.1, f * 3.3 + 0.2 + v * high, pz],
              paint(roll < 0.55 ? "#cf7230" : "#a3a19b"),
            );
          }
      });
      if (k === 3) return;
      // Low hall between two wings.
      const [next, , far] = WINGS[k + 1];
      const [t, a] = [0.56, slope * RAD];
      const p: Point = [
        start[0] + Math.cos(a) * long * t,
        start[1] + Math.sin(a) * long * t,
      ];
      const b = WINGS[k + 1][1] * RAD;
      const q: Point = [
        next[0] + Math.cos(b) * far * t,
        next[1] + Math.sin(b) * far * t,
      ];
      const [mx, mz] = local([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
      level.at(mx, ground(mx + at[0], mz + at[1]), mz, -(a + b) / 2, () => {
        level.solid(rect(17, 14), -1, 5.6, HALL, stone("#c9bfa9"));
      });
    });
    // Pool on the terrace between the second and the third wing.
    m.at(462.5 - at[0], 0, 221 - at[1], -24 * RAD, () => {
      m.sheet(
        2,
        2,
        (u, v) => [-8 + u * 16, 0.12, -7 + v * 14],
        paved("#b7a994", 0.8, 0.8),
      );
      m.sheet(2, 1, (u, v) => [-5.8 + u * 11.6, 0.15, -3.6 + v * 7.2], WHITE);
      m.sheet(
        2,
        1,
        (u, v) => [-5.4 + u * 10.8, 0.18, -3.2 + v * 6.4],
        paint("#2f8fc0", 0.4),
      );
    });
  });
}

/** Rows of white shade roofs over the car park of Manipal. */
export function shadedParking() {
  const at: Point = [258, -188];
  const rows: [Point, Point, number][] = [
    [[262.9, -217.7], [289.2, -184.8], 10],
    [[251.6, -206.4], [279.8, -172.6], 10],
    [[239.4, -195.2], [267.6, -160.4], 10],
    [[228.1, -182.9], [257.2, -148.2], 10],
    [[217.8, -169.8], [246.9, -136], 10],
    [[210.2, -181.1], [260, -231.8], 5.6],
  ];
  return place(at, 300, (m, level) => {
    const ROOF = fabric("#e7e3da", 0.1);
    const POST = metal("#d8d5cc");
    for (const [a, b, wide] of rows) {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
      const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const y = ground(x, z);
      const n = Math.round(long / 5.4);
      level.at(x - at[0], y, z - at[1], turn, () => {
        level.sheet(
          n * 2,
          2,
          (u, v) => [
            (u - 0.5) * long,
            2.75 +
              0.35 * Math.sin(v * Math.PI) -
              0.12 * (Math.round(u * n * 2) % 2),
            (v - 0.5) * wide,
          ],
          ROOF,
        );
        level.fine = true;
        for (let i = 0; i <= n; i++) {
          const px = (i / n - 0.5) * long;
          level.bar(
            [
              [px, -0.3, 0],
              [px, 2.9, 0],
            ],
            0.08,
            POST,
            5,
          );
          level.bar(
            [
              [px, 2.68, -wide / 2],
              [px, 2.98, 0],
              [px, 2.68, wide / 2],
            ],
            0.05,
            POST,
            4,
          );
        }
        level.fine = false;
      });
    }
    void m;
  });
}
