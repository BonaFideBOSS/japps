// Paint and covers on the car park of Cluster M: numbered bays, arrows, dashes,
// the crossing at the way in. Places after the photographs.
import { curve, type Ground, type GroundSheet } from "./jlt-plaza-ground";
import { FAR_SIDE, laneSide, type Spot } from "./jlt-plaza-plan";
import type { Point } from "./kit";

/** Strokes of painted digits in a box one wide and one high. */
const SIX: Point[] = [
  [0.88, 0.9],
  [0.6, 1],
  [0.25, 0.86],
  [0.05, 0.5],
  [0.08, 0.16],
  [0.42, 0],
  [0.82, 0.08],
  [0.97, 0.31],
  [0.82, 0.54],
  [0.45, 0.6],
  [0.1, 0.42],
];
const DIGITS: Record<string, Point[][]> = {
  0: [
    Array.from({ length: 13 }, (_, i): Point => {
      const t = (i / 12) * Math.PI * 2;
      return [0.5 + 0.47 * Math.sin(t), 0.5 + 0.5 * Math.cos(t)];
    }),
  ],
  1: [
    [
      [0.22, 0.78],
      [0.58, 1],
      [0.58, 0],
    ],
  ],
  2: [
    [
      [0.04, 0.74],
      [0.14, 0.93],
      [0.45, 1],
      [0.82, 0.93],
      [0.94, 0.72],
      [0.78, 0.48],
      [0.04, 0],
      [1, 0],
    ],
  ],
  3: [
    [
      [0.04, 0.86],
      [0.35, 1],
      [0.78, 0.94],
      [0.92, 0.75],
      [0.74, 0.56],
      [0.4, 0.52],
    ],
    [
      [0.74, 0.5],
      [0.97, 0.32],
      [0.86, 0.08],
      [0.45, 0],
      [0.02, 0.13],
    ],
  ],
  4: [
    [
      [0.98, 0.3],
      [0.02, 0.3],
      [0.7, 1],
      [0.7, 0],
    ],
  ],
  5: [
    [
      [0.92, 1],
      [0.16, 1],
      [0.08, 0.55],
      [0.5, 0.63],
      [0.9, 0.5],
      [0.96, 0.22],
      [0.62, 0],
      [0.02, 0.1],
    ],
  ],
  6: [SIX],
  7: [
    [
      [0, 1],
      [0.98, 1],
      [0.36, 0],
    ],
  ],
  9: [SIX.map(([u, v]): Point => [1 - u, 1 - v])],
};

export function plazaMarks(g: GroundSheet) {
  const bar = (
    b0: number,
    a0: number,
    b1: number,
    a1: number,
    wide = 0.1,
    ground: Ground = "white",
    // Over the blocks of the way in, which lie on those of the car park.
    up = a0 > 29.2 ? 0.026 : 0.014,
  ) =>
    g.stroke(
      [
        [b0, a0],
        [b1, a1],
      ],
      wide,
      ground,
      up,
    );
  const box = (
    [b0, b1]: Spot,
    [a0, a1]: Spot,
    ground: Ground,
    up = 0.014,
  ): GroundSheet =>
    g.lay(
      [
        [b0, a0],
        [b1, a0],
        [b1, a1],
        [b0, a1],
      ],
      ground,
      up,
      undefined,
      3,
    );
  /** The number of a bay, read from the lane at `side`: 1 reads towards +b. */
  const bay = (n: number, b: number, a: number, side: 1 | -1) => {
    [...String(n)].forEach((digit, i) => {
      for (const path of DIGITS[digit])
        g.stroke(
          path.map(
            ([u, v]): Spot => [
              b + side * (v - 0.5) * 0.66,
              a - side * (-0.29 + i * 0.33 + u * 0.25),
            ],
          ),
          0.085,
          "white",
        );
    });
  };
  // Bays behind the hedge: 17 beside the walkway, 9 at the far end.
  for (let i = 0; i < 9; i++) {
    const a = -3.83 + i * 2.67;
    if (a < 18) {
      bar(-14.6, a, -20.54, a);
      bar(-20.6, a - 0.55, -20.6, a + 0.55);
    }
    bay(17 - i, -20.36, a - 1.34, 1);
  }
  bar(-14.55, -5.3, -14.55, 17.6);
  bar(-20.6, -6.35, -20.6, -6.0);
  // Bays in front of the restaurant, with stops of black rubber.
  for (let i = 0; i < 4; i++) {
    const a = -1.15 + i * 2.65;
    bar(-24.81, a, -30.9, a);
    bar(-24.75, a - 0.55, -24.75, a + 0.55);
    bay(29 + i, -25, a - 1.33, -1);
  }
  bar(-24.75, -3.9, -24.75, -3.5);
  // The long row on the south side.
  for (let i = 0; i < 15; i++) {
    const b = -21.6 - i * 2.62;
    bar(b, -13.4, b, -18.5);
    bar(b - 0.55, -13.35, b + 0.55, -13.35);
  }
  // Dashes and arrows of the lanes.
  for (let i = 0; i < 3; i++)
    bar(-22.1, 4.4 + i * 5.2, -22.1, 6.6 + i * 5.2, 0.12);
  bar(-22.62, -9.7, -22.36, -8.5);
  for (const b of [-28, -43, -50, -58]) bar(b, -11.9, b - 2, -11.9);
  const arrow = (b: number, a: number, turn: number, size = 0.8) => {
    const up = a > 29.2 ? 0.026 : 0.014;
    const [c, s] = [Math.cos(turn) * size, Math.sin(turn) * size];
    const at = (u: number, v: number): Spot => [
      b + u * c + v * s,
      a + v * c - u * s,
    ];
    g.lay(
      [at(-0.09, -1.5), at(0.09, -1.5), at(0.09, 0.3), at(-0.09, 0.3)],
      "white",
      up,
    );
    g.lay([at(-0.34, 0.3), at(0.34, 0.3), at(0, 1.4)], "white", up);
  };
  const [east, west] = [Math.PI / 2, -Math.PI / 2];
  arrow(-21.95, -0.4, 0, 0.86);
  arrow(-33.3, -13.2, east);
  arrow(-39.5, -11.6, west);
  arrow(-47.3, -13.3, east);
  arrow(-55.4, -13.3, east);
  bar(-36.5, -11.35, -36.5, -10.05, 0.3);
  // An outlined square at the corner of the island.
  g.stroke(
    [
      [-27.75, -9.3],
      [-29.2, -9.35],
      [-28.75, -8.55],
      [-27.35, -8.25],
      [-27.75, -9.3],
    ],
    0.09,
    "white",
  );
  // Bays along the lane that leads to the cluster, and before the garage.
  for (let i = 0; i < 6; i++) bar(-50.6, 3 + i * 2.72, -51.6, 3 + i * 2.72);
  for (let i = 0; i < 8; i++)
    g.stroke(
      [
        [-17 - i * 2.6, 41.95],
        [-17 - i * 2.6, 46.9],
      ],
      0.11,
      "white",
      0.026,
    );
  // The way in: zebra, an arrow for those who enter, yellow edges.
  // Both the crossing and the line to wait at run a little askew.
  for (let i = 0; i < 6; i++) {
    const a = 29.46 + i * 1.035;
    bar(-3.44 - i * 0.18, a, -2.5, a, 0.5);
    g.stroke(
      [
        [-4.83 - i * 0.16, 29.95 + i * 0.94],
        [-4.92 - i * 0.16, 30.5 + i * 0.94],
      ],
      0.31,
      "white",
      0.026,
    );
  }
  arrow(2.9, 31.3, west, 1);
  bar(-1.6, 32.1, 1.1, 32.1);
  bar(-15.5, 29.42, -2.6, 29.42, 0.1, "yellow", 0.036);
  bar(-0.6, 29.42, laneSide(29.6) - 0.1, 29.42, 0.1, "yellow", 0.036);
  g.strip(curve(FAR_SIDE.slice(0, 8), 1), "yellow", [-0.8, -0.7], 0.036);
  // A hump of rubber across the lane, black and yellow by turns.
  for (let i = 0; i < 11; i++) {
    const at = (t: number): Spot => [-20.1 - t * 1.5, 29.5 + t * 4.6];
    g.stroke(
      [at(i / 11), at((i + 1) / 11)],
      0.34,
      i % 2 ? "yellow" : "cover",
      0.045,
    );
  }
  // The slip road: a crossing between bollards, and its lane line.
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.4) / 13;
    g.stroke(
      [
        [0.75 + t * 6.6, -23.1 - t * 13.4],
        [-0.8 + t * 6, -24.6 - t * 12.7],
      ],
      0.5,
      "white",
      -0.076,
    );
  }
  for (const [p, q] of [
    [
      [5.6, -27.9],
      [3.8, -28.9],
    ],
    [
      [-1.95, -31.6],
      [-3.8, -31.95],
    ],
    [
      [-9.6, -32.2],
      [-11.5, -32.2],
    ],
    [
      [-17.3, -32.6],
      [-19.2, -32.7],
    ],
  ] as [Spot, Spot][])
    g.stroke([p, q], 0.12, "white", -0.076);
  // Drains: a grating in its concrete frame, and covers of shafts.
  box([-25.05, -23.65], [-6.45, -5.3], "concrete", 0.012);
  box([-24.95, -24.6], [-6.28, -5.48], "iron", 0.025);
  box([-8.5, -7.85], [29.2, 30], "iron", 0.013);
  for (const [b, a, w, d, up = 0] of [
    [-9, 33.8, 0.75, 0.75],
    [-7.7, 40.1, 0.55, 0.85, 0.046],
    [-45.2, -14.9, 0.7, 0.7],
    [-23.4, 15.2, 0.7, 0.7],
  ]) {
    box(
      [b - w / 2 - 0.14, b + w / 2 + 0.14],
      [a - d / 2 - 0.14, a + d / 2 + 0.14],
      "concrete",
      up + 0.012,
    );
    box([b - w / 2, b + w / 2], [a - d / 2, a + d / 2], "cover", up + 0.025);
  }
  // A round one among the slabs of the plaza.
  g.lay(
    Array.from({ length: 20 }, (_, i): Spot => {
      const t = (i / 20) * Math.PI * 2;
      return [0.92 + 0.36 * Math.cos(t), -1.58 + 0.36 * Math.sin(t)];
    }),
    "cover",
    0.013,
  );
}
