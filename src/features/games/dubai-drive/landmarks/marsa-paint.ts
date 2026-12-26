// What is painted and laid on the lanes round the junction of Al Marsa and Al
// Sayorah Street: lines, arrows, words, crossings, the red ground and the rails of
// the tram. Measured on photographs from the street, December 2026.
import type { Point } from "./kit";
import { AREAS, BANDS, ON_ISLES, RED_FIELDS, TRACK } from "./marsa-ground-data";
import { long, part } from "./marsa-line";
import { beside, dense, type Pavement, smooth } from "./street-ground";

/** Asphalt of the map, seen from the top of the paving. */
export const ROAD = -0.185;
/** Course of Al Sayorah Street, along which the paving lies. */
export const SAYORAH = Math.atan2(22.6, 27.1);

/** Feet of the red posts on the line that parts the two lanes past the island. */
export const POSTS: Point[] = [
  [-421.35, 926.4],
  [-422.91, 926.31],
  [-424.51, 926.08],
  [-426.09, 925.74],
  [-427.62, 925.28],
  [-429.12, 924.78],
  [-430.59, 924.21],
  [-432.06, 923.6],
  [-433.47, 922.89],
  [-434.87, 922.14],
  [-436.24, 921.34],
  [-437.59, 920.5],
  [-438.92, 919.63],
  [-440.11, 918.57],
];

/** Stripes of a zebra from a to b, `wide` metres long, across the lanes. */
export function zebra(
  g: Pavement,
  a: Point,
  b: Point,
  wide: number,
  up = ROAD,
) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const n = Math.round(l / 1.15);
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) * l) / n;
    const [x, z] = [a[0] + ux * t, a[1] + uz * t];
    const h = wide / 2;
    g.stroke(
      [
        [x - uz * h, z + ux * h],
        [x + uz * h, z - ux * h],
      ],
      0.55,
      "white",
      "asphalt",
      { up, worn: 0.5 },
    );
  }
}

/** Yellow edge lines, hatching, crossings, crossed boxes and the red field. */
export function roadPaint(g: Pavement) {
  const kerb = dense(AREAS.diamond.kerbs[0], 1.5);
  const l = long(kerb);
  const near = part(kerb, 14, l - 14);
  g.stroke(beside(near, -3.6), 0.15, "yellow", "asphalt", { up: ROAD });
  // White bars between the yellow line and the kerb of the narrow island.
  const [a, b] = [beside(near, -3.75), beside(near, -4.5)];
  const all = long(near);
  for (let d = 1; d < all - 1.5; d += 1.3) {
    const [p, q] = [part(b, d, d + 0.01)[0], part(a, d + 0.6, d + 0.61)[0]];
    if (p && q)
      g.stroke([p, q], 0.33, "white", "asphalt", { up: ROAD, worn: 0.3 });
  }
  // The line under the red posts, and on round the big island.
  g.stroke(POSTS.slice(0, 4), 0.15, "yellow", "asphalt", { up: ROAD });
  bay(g);
  g.stroke(
    [
      [-409.6, 926.2],
      [-412.1, 926.7],
      [-415.4, 927],
      [-418.8, 926.9],
      POSTS[0],
    ],
    0.14,
    "yellow",
    "asphalt",
    { up: ROAD },
  );
  g.stroke(
    [
      [-421.4, 938],
      [-421, 935.2],
      [-421.1, 932.3],
      [-421.6, 930.2],
      [-422.4, 928.7],
      [-423.6, 927.3],
      [-424.8, 926.4],
      POSTS[3],
    ],
    0.14,
    "yellow",
    "asphalt",
    { up: ROAD },
  );
  // Crossings: Al Raiha Street, and from the pavement to the big island.
  zebra(g, [-385.9, 888.2], [-387.9, 895.3], 2.8);
  // Give way at the mouth of the side street.
  for (let k = 0; k < 6; k++)
    g.stroke(
      [
        [-384.6 + k * 0.33, 896.7 - k * 1.03],
        [-384.35 + k * 0.33, 895.9 - k * 1.03],
      ],
      0.3,
      "white",
      "asphalt",
      { up: ROAD, worn: 0.4 },
    );
  turnRight(g, [-395.9, 914.8], [-0.64, 0.77]);
  turnRight(g, [-402.6, 921.8], [-0.83, 0.55]);
  zebra(g, [-412.6, 922.3], [-412.4, 926.9], 2.8);
  zebra(g, [-445.4, 953.9], [-439.6, 953.7], 3);
  for (const ring of RED_FIELDS)
    g.lay(ring, "asphalt", { up: ROAD + 0.022, hue: "#963b3c", worn: 0.8 });
  crossed(g);
  arrow(g);
  // Beyond the kerbs of the lanes the track lies in pale concrete.
  for (const ring of BANDS)
    g.lay(ring, "concrete", { hue: "#aaa8a2", up: 0.004, worn: 0.8 });
  g.lay(
    [
      [-432.6, 937.7],
      [-436.2, 937.5],
      [-436.2, 943],
      [-432.6, 943.1],
    ],
    "asphalt",
    { up: ROAD + 0.006, hue: "#b2b0aa", worn: 0.8 },
  );
  rails(g, TRACK, ROAD + 0.034);
  for (const line of ON_ISLES) rails(g, line, 0.014);
}

/** Lines of the turning lane past the posts, and the bay behind the bulge. */
function bay(g: Pavement) {
  const white = { up: ROAD, worn: 0.4 };
  g.stroke(
    [...POSTS.slice(3), [-443, 916.9], [-446.3, 914.3], [-452.2, 910.1]],
    0.14,
    "white",
    "asphalt",
    white,
  );
  for (const [a, b] of [
    [
      [-453.7, 909.4],
      [-455, 908.2],
    ],
    [
      [-458.8, 905.2],
      [-460.1, 904.1],
    ],
    [
      [-435.2, 916.9],
      [-436, 916.3],
    ],
    [
      [-436.9, 915.7],
      [-437.8, 915.2],
    ],
    [
      [-438.7, 914.6],
      [-439.5, 914],
    ],
    [
      [-440.4, 913.3],
      [-441.3, 912.8],
    ],
    [
      [-442.2, 912.1],
      [-443, 911.5],
    ],
  ] as [Point, Point][])
    g.stroke([a, b], 0.13, "white", "asphalt", white);
  // Rubber of many tyres on the way into the side street.
  g.strip(
    smooth(
      [
        [-371.6, 888.4],
        [-374.5, 889.6],
        [-375.7, 890.3],
        [-376.9, 890.8],
        [-379.3, 891.8],
        [-383, 892.5],
      ],
      0.7,
    ),
    "asphalt",
    [-0.75, 0.75],
    { up: ROAD + 0.012, hue: "#2f3032", worn: 0.9 },
  );
  // Asphalt where the map has none: in the bay, and at the western tip of the island.
  for (const ring of [
    [
      [-432.5, 918.4],
      [-433.3, 914.6],
      [-436.2, 913],
      [-438.7, 911.2],
      [-440.5, 910.5],
      [-443.2, 910.7],
      [-445.7, 910.2],
      [-446.6, 911.8],
      [-440.6, 916.9],
      [-435.9, 919.7],
    ],
    [
      [-419.1, 927.1],
      [-423.2, 926.4],
      [-424.6, 927.5],
      [-422.7, 933.8],
      [-423.4, 936.8],
      [-424.9, 939.6],
      [-420.4, 940.2],
      [-419.7, 937.6],
      [-419.4, 935.1],
    ],
    // Mouth of the side street before the tip of the pavement.
    [
      [-394.3, 890.2],
      [-391.6, 892.9],
      [-389.7, 894.5],
      [-388, 895.5],
      [-386.2, 896.5],
      [-384.9, 897.3],
      [-384.6, 898],
      [-386.8, 900.8],
      [-390.6, 905.3],
      [-394.5, 909.7],
      [-391.5, 908.4],
      [-379.2, 896.5],
      [-379.2, 892.2],
      [-388.5, 891.3],
    ],
  ] as Point[][])
    g.lay(ring, "asphalt", { up: ROAD - 0.004, along: SAYORAH, worn: 0.9 });
}

/** Rails with the groove beside each, along the middle of a track. */
function rails(g: Pavement, middle: Point[], up: number) {
  const line = dense(middle, 1.5);
  for (const s of [-0.7175, 0.7175]) {
    const steel = { up: up + 0.002, hue: "#77797b", worn: 0.1 };
    g.strip(line, "concrete", [s - 0.035, s + 0.035], steel);
    const inner = s < 0 ? s + 0.035 : s - 0.08;
    const groove = { up, hue: "#1b1b1c", worn: 0.1 };
    g.strip(line, "concrete", [inner, inner + 0.045], groove);
  }
}

/** Arrow to the right: a shaft along the lane from `p`, a bend, its head. */
function turnRight(g: Pavement, p: Point, [dx, dz]: Point, up = ROAD + 0.004) {
  const [rx, rz] = [-dz, dx];
  // s along the lane, t to the right of who drives.
  const at = (s: number, t: number): Point => [
    p[0] + dx * s + rx * t,
    p[1] + dz * s + rz * t,
  ];
  const look = { up, paint: "white" as const, worn: 0.45 };
  g.lay(
    [at(0, -0.09), at(4.1, -0.09), at(4.1, 0.09), at(0, 0.09)],
    "asphalt",
    look,
  );
  g.lay(
    [at(3.75, 0.08), at(4.1, 0.08), at(4.1, 0.62), at(3.75, 0.62)],
    "asphalt",
    look,
  );
  g.lay([at(3.4, 0.6), at(4.45, 0.6), at(3.92, 1.6)], "asphalt", look);
}

/** Fresh asphalt and a turning arrow on the lane before Marina Diamond 2. */
function arrow(g: Pavement) {
  const kerb = part(dense(AREAS.diamond.kerbs[0], 1), 52.5, 69);
  const lane = (from: number, to: number) => {
    const [a, b] = [beside(kerb, -from), beside(kerb, -to)];
    return [...a, ...b.reverse()];
  };
  g.lay(lane(0.25, 3.9), "asphalt", { up: ROAD + 0.026, worn: 0.6 });
  const mid = beside(kerb, -2.1);
  const [p, q] = [part(mid, 1.6, 1.62)[0], part(mid, 6.6, 6.62)[0]];
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const [ux, uz] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  turnRight(g, p, [ux, uz], ROAD + 0.04);
}

/** Strokes of the word TRAM in a field of one by one, read from below. */
const TRAM: Point[][] = [
  [
    [0, 0.95],
    [0.2, 0.95],
  ],
  [
    [0.1, 0],
    [0.1, 0.9],
  ],
  [
    [0.3, 0],
    [0.3, 1],
  ],
  [
    [0.3, 0.96],
    [0.42, 0.93],
    [0.45, 0.75],
    [0.42, 0.56],
    [0.3, 0.53],
  ],
  [
    [0.36, 0.53],
    [0.46, 0],
  ],
  [
    [0.52, 0],
    [0.62, 1],
    [0.72, 0],
  ],
  [
    [0.56, 0.3],
    [0.68, 0.3],
  ],
  [
    [0.79, 0],
    [0.8, 1],
    [0.895, 0.3],
    [0.99, 1],
    [1, 0],
  ],
];
function word(
  g: Pavement,
  at: (x: number, y: number) => Point,
  look: { up: number; worn: number },
) {
  for (const line of TRAM)
    g.stroke(
      dense(
        line.map(([x, y]) => at(x, y)),
        0.6,
      ),
      0.13,
      "white",
      "asphalt",
      look,
    );
}

/** Al Marsa Street before the track: metres along it, and into it from the pavement. */
const onMarsa = (s: number, t: number): Point => [
  -380.6 - 0.624 * s + 0.781 * (t - 4),
  900.3 + 0.781 * s + 0.624 * (t - 4),
];

/**
 * Three lanes before the track: solid lines, the word TRAM and a crossed box on the
 * two that go on, arrows, the stop line and the pale crossing for walkers.
 */
function crossed(g: Pavement) {
  const at = onMarsa;
  const look = { up: ROAD, worn: 0.5 };
  for (const t of [3.6, 7.2])
    g.stroke([at(-22, t), at(35, t)], 0.15, "white", "asphalt", look);
  for (const t of [5.4, 9]) {
    word(g, (x, y) => at(-10.2 + y * 2.8, t + 1.2 - x * 2.4), look);
    for (const [from, to] of [
      [1, -1],
      [-1, 1],
    ])
      g.stroke(
        [at(-5.6, t + from * 1.15), at(1.2, t + to * 1.15)],
        0.24,
        "white",
        "asphalt",
        look,
      );
    // Straight on.
    const paint = { up: ROAD + 0.004, paint: "white" as const, worn: 0.45 };
    g.lay(
      [
        at(17, t - 0.09),
        at(20.4, t - 0.09),
        at(20.4, t + 0.09),
        at(17, t + 0.09),
      ],
      "asphalt",
      paint,
    );
    g.lay(
      [at(20.4, t - 0.42), at(22, t), at(20.4, t + 0.42)],
      "asphalt",
      paint,
    );
  }
  g.stroke([at(35.6, 3.4), at(35.6, 10.5)], 0.3, "white", "asphalt", look);
  g.lay([at(36.6, 0.5), at(40, 0.5), at(40, 10.5), at(36.6, 10.5)], "asphalt", {
    up: ROAD + 0.006,
    hue: "#aaa8a3",
    worn: 0.8,
  });
}
