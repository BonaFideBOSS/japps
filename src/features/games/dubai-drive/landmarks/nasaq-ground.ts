// The ground of Nasaq Street, the roundabout and Al Seba Street in Dubai Marina
// up to the fence of Al Rahim Mosque: asphalt, bays of grey blocks, red-brown
// bricks, kerbs and paint, after photographs from the street, December 2026. The
// middle of each street is that of the map, so that the traffic keeps its lanes.
import type { Point } from "./kit";
import { count, long, off, walk } from "./nasaq-kit";
import {
  beside,
  type Laid,
  type Look,
  Pavement,
  smooth,
} from "./street-ground";

/** Heights below the pavement: the street, and the bays along it. */
const ROAD = -0.145;
const BAY = -0.12;

/** Bricks of the pavements in even light, wine-red ones before the mosque. */
const BRICK: Look = { worn: 0.45, hue: "#7e5a4a" };
const WINE: Look = { worn: 0.4, hue: "#74504b" };
const GREY: Look = { worn: 0.8, hue: "#827c74" };
const EDGE = "#7b837d";

const HUB: Point = [-605.1, 948.9];
/** Outer and inner edge of the asphalt round the hub. */
const [_RIM, CORE] = [17.6, 10.6];
const ring = (r: number, from: number, to: number, n = 40): Point[] =>
  count(0, n).map((i): Point => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [HUB[0] + Math.cos(a) * r, HUB[1] + Math.sin(a) * r];
  });

/** A place before the front of Marina Pearl: x along it, z out to the street. */
export const pearl = (x: number, z: number): Point =>
  off([-530, 883.8], [-575.8, 935.6], x + 34.57, z);
/** The same before Marina Park. */
export const park = (x: number, z: number): Point =>
  off([-603.9, 970.8], [-657.8, 1022.1], x + 37.2, z);

const turned = (list: Point[], by: (x: number, z: number) => Point) =>
  list.map(([x, z]) => by(x, z));

/** Edges of the pavements: first the kerb, then where walls and houses stand. */
const PEARL: [Point[], Point[]] = [
  [
    ...turned(
      [
        [-34.6, 10.2],
        [-20, 10.2],
        [-8, 10.2],
        [4, 10.2],
        [12.2, 10.2],
        [14.4, 13.4],
        [20, 13.3],
        [26, 12.9],
        [31, 11.4],
        [34.5, 9.7],
        [39, 7.5],
        [43.5, 5.2],
        [48, 2.6],
      ],
      pearl,
    ),
    [-585.3, 949],
    [-582, 956.5],
    [-578.8, 962.2],
    [-572.5, 969.9],
    [-564.9, 977.7],
  ],
  turned(
    [
      [-34.6, 0],
      [-20, 0],
      [-8, 0],
      [4, 0],
      [14, 0],
      [22, 0],
      [28, 0],
      [33, 0],
      [36.4, 0],
      [36.6, -8],
      [36.8, -16],
      [40, -26],
      [52, -34],
    ],
    pearl,
  ),
];
/** Middle of Nasaq Street from its mouth round the block to the roundabout. */
const NASAQ = smooth(
  [
    [-576.8, 900.3],
    [-605.8, 874.2],
    [-629.5, 852.9],
    [-635, 848.2],
    [-640.5, 846.6],
    [-646, 848.2],
    [-650.4, 853.8],
    [-661.4, 869],
    [-667.8, 877.9],
    [-669.3, 882.6],
    [-668.2, 887.4],
    [-664.3, 891.9],
    [-661.5, 894.4],
    [-632.3, 922.1],
    [-627.6, 926.8],
  ],
  2,
);
/** Its northern half up to the bend, and the rest. */
const half = NASAQ.findIndex(([x]) => x < -649);
const BED: [Point[], Point[]] = [
  [
    ...smooth([
      pearl(-34.6, 20.2),
      pearl(-20, 20.2),
      pearl(-7.2, 20.1),
      pearl(-2.4, 21.2),
      pearl(-0.4, 22.6),
      [-574.4, 894.8],
    ]),
    ...beside(NASAQ.slice(2, half + 1), 3.2),
  ],
  [
    ...smooth([
      pearl(-34.6, 31),
      pearl(-20, 30.4),
      [-560.5, 877],
      [-566, 881],
      [-573.3, 884.5],
      [-581.7, 884.8],
    ]),
    ...beside(NASAQ.slice(7, half + 1), 6.6),
  ],
];
const FAR: [Point[], Point[]] = [
  [
    ...beside(NASAQ.slice(half), 3.2),
    ...smooth([
      [-625.6, 929.6],
      [-623.4, 934.6],
      [-622.6, 941],
    ]),
  ],
  [
    ...beside(NASAQ.slice(half), 6.7),
    ...smooth([
      [-630.4, 933.4],
      [-627.4, 937],
      [-626.4, 941],
    ]),
  ],
];
/** Middle of Al Seba Street from the roundabout to the west. */
const SEBA = smooth([
  [-633.1, 975.3],
  [-640.1, 981.6],
  [-651.8, 992.3],
  [-663.6, 1002.7],
  [-680.5, 1015.8],
  [-692.4, 1024.2],
  [-709.3, 1033.3],
  [-729, 1042.2],
  [-748, 1050],
  [-768, 1057.6],
  [-790, 1065.3],
]);
/** West of the crossing its lanes part round an island: the northern one ... */
const NORTH = smooth([
  [-729, 1042.5],
  [-745, 1047.2],
  [-763.7, 1052.8],
  [-776.6, 1056.9],
  [-789.7, 1060.6],
  [-794.4, 1061.8],
]);
/** ... and the southern one. */
const SOUTH = smooth([
  [-730.4, 1043.2],
  [-741, 1049],
  [-753.9, 1055.6],
  [-774, 1064.5],
  [-794.4, 1073.4],
]);
const west = (list: Point[], from: number, end = -790.4) =>
  list.filter(([x]) => x <= from && x >= end);
/** Hoarding and fence, and the kerb before them. */
const MOSQUE: [Point[], Point[]] = [
  [
    ...smooth([
      [-622.6, 941],
      [-622.6, 947],
      [-624.2, 953.6],
      [-628, 960.6],
      [-634, 967],
      [-641, 973.8],
    ]),
    ...beside(west(SEBA, -645, -722), 6.3),
    ...beside(west(NORTH, -738), 4.9),
  ],
  [
    ...smooth([
      [-626.4, 941],
      [-630, 946],
      [-636, 951.6],
      [-642, 959],
      [-646, 965.4],
    ]),
    ...beside(west(SEBA, -648, -722), 12.3),
    ...beside(west(NORTH, -740), 9.4),
  ],
];
const PARK: [Point[], Point[]] = [
  smooth([
    [-569.9, 982.5],
    [-577.5, 974.7],
    [-584, 971.2],
    [-592, 968.6],
    [-601, 966.4],
    [-609, 967.6],
    ...turned(
      [
        [-26, 11.8],
        [-14, 10.4],
        [0, 10],
        [14, 9.8],
        [28, 9.6],
        [37, 9.9],
      ],
      park,
    ),
    [-680.6, 1027],
    [-692, 1034.2],
    [-709, 1042.4],
    [-728, 1050.4],
    [-752, 1060.4],
    [-772, 1069.2],
    [-790.4, 1077.2],
  ]),
  smooth([
    [-563, 990],
    [-572, 982],
    [-582, 977.4],
    [-593, 974.4],
    [-603, 972],
    [-611, 974],
    ...turned(
      [
        [-28, 4.2],
        [-14, 4],
        [0, 4],
        [14, 4],
        [28, 4],
        [37, 1],
      ],
      park,
    ),
    [-672, 1036],
    [-686, 1046],
    [-704, 1054],
    [-726, 1061],
    [-749, 1069.6],
    [-769, 1078.2],
    [-790.4, 1086.6],
  ]),
];
/** The pavement round Westside Marina: the kerb, and the walls of its yard. */
const BLOCK: Point[] = [
  ...beside(NASAQ, -3.2),
  ...smooth([
    [-624.6, 929.4],
    [-619.4, 931.6],
    [-613, 931.6],
    [-605, 930],
    [-597.2, 926],
    [-590, 919.4],
    [-584.4, 912],
    [-580.6, 905.6],
    [-579.2, 902.8],
  ]),
];
/** From the cut corner at the mouth along the street to the gates. */
export const wallNorth = beside(NASAQ.slice(5, half + 2), -5.6);
export const wallWest = beside(NASAQ.slice(half + 1, half + 14), -5.6);
export const wallSouth = beside(NASAQ.slice(half + 13, -3), -5.4);
export const wallEast: Point[] = [
  [-619.6, 921.6],
  [-611.4, 922.4],
  [-603.6, 921.4],
  [-594.4, 917.3],
  [-584.7, 906.3],
  [-584.9, 900.3],
];
/** Plain wall along the bend, opposite. */
export const bedLine = beside(NASAQ.slice(7, half + 1), 6.6);
/** The line of the fence of the mosque. */
export const fenceLine = MOSQUE[1].slice(12);
const YARD: Point[] = [...wallNorth, ...wallWest, ...wallSouth, ...wallEast];

/** Points spaced evenly along a line, `n` steps in all. */
function even(list: Point[], n: number): Point[] {
  const far = [0];
  for (let i = 1; i < list.length; i++)
    far.push(far[i - 1] + long(list[i - 1], list[i]));
  return count(0, n).map((k): Point => {
    const s = (far[far.length - 1] * k) / n;
    let i = 1;
    while (i < list.length - 1 && far[i] < s) i++;
    return off(list[i - 1], list[i], s - far[i - 1]);
  });
}
/** Whether b lies to the right of somebody who walks along a. */
const rightward = (a: Point[], b: Point[]) => {
  const k = a.length >> 1;
  const [p, q, r] = [a[k - 1], a[k + 1], b[k]];
  return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0;
};

/** All of this ground, for what the map has to leave free. */
export const OUTLINE: Point[] = [
  ...PEARL[1],
  ...PARK[1],
  ...[...MOSQUE[1]].reverse(),
  ...[...FAR[1]].reverse(),
  ...[...BED[1]].reverse(),
];

export function streets(to: (p: Point) => Point, middle: Point) {
  const g = new Pavement((x, z) => walk([x + middle[0], z + middle[1]]));
  const line = (list: Point[]) => list.map(to);
  /** Paving between two lines, whichever of them lies to the right. */
  const fill = (a: Point[], b: Point[], laid: Laid, look: Look, n = 60) => {
    const [p, q] = [even(a, n), even(b, n)];
    if (rightward(p, q)) g.between(line(p), line(q), laid, look);
    else g.between(line(q), line(p), laid, look);
  };
  /** A pavement: bricks, a row of green-grey blocks along the kerb, the kerb. */
  const walkway = (
    [kerb, wall]: [Point[], Point[]],
    look: Look,
    blocks = 0,
  ) => {
    const n = Math.max(Math.round(kerb.length), 40);
    fill(kerb, wall, "clay", look, n);
    let p = even(kerb, n);
    if (!rightward(p, even(wall, n))) p = [...p].reverse();
    g.kerb(line(p), { up: ROAD });
    g.strip(line(p), "border", [0.15, 0.4], { up: 0.012, hue: EDGE });
    if (blocks)
      g.strip(line(p), "zigzag", [0.4, blocks], {
        ...GREY,
        up: 0.012,
        hue: "#8c857b",
      });
  };
  const paint = (
    list: Point[],
    wide: number,
    hex: "white" | "yellow",
    up = ROAD,
    on: Laid = "asphalt",
  ) => g.stroke(line(list), wide, hex, on, { up });
  const dashes = (list: Point[], step = 7.4, size = 2.9) => {
    for (let i = 1; i < list.length; i++) {
      const l = long(list[i - 1], list[i]);
      for (let s = 1; s + size < l; s += step)
        paint(
          [off(list[i - 1], list[i], s), off(list[i - 1], list[i], s + size)],
          0.12,
          "yellow",
        );
    }
  };

  // One sheet of asphalt lies below all of it; its rim ends under the pavements.
  const under = (a: Point[], b: Point[]) =>
    even(a, 40).map((p, i): Point => {
      const q = even(b, 40)[i];
      return [p[0] + (q[0] - p[0]) * 0.35, p[1] + (q[1] - p[1]) * 0.35];
    });
  g.lay(
    line([
      ...under(...PEARL),
      ...under(...PARK),
      ...under(...MOSQUE).reverse(),
      ...under(...FAR).reverse(),
      ...under(...BED).reverse(),
    ]),
    "asphalt",
    { up: ROAD, along: 0.8 },
  );

  walkway(PEARL, BRICK);
  walkway(BED, BRICK);
  walkway(FAR, BRICK);
  // Red-brown before the cafe, wine red with a grey strip from the hoarding on.
  const cut = MOSQUE.map((list) =>
    list.reduce((m, [x], i) => (x > -664 ? i : m), 0),
  );
  walkway(
    [MOSQUE[0].slice(0, cut[0] + 1), MOSQUE[1].slice(0, cut[1] + 1)],
    BRICK,
  );
  walkway([MOSQUE[0].slice(cut[0]), MOSQUE[1].slice(cut[1])], WINE, 1.7);
  walkway(PARK, BRICK);

  // Round Westside Marina: bricks outside its garden wall, blocks in its yard.
  g.lay(line(BLOCK), "clay", {
    ...BRICK,
    along: 0.72,
    holes: [line([...YARD].reverse())],
  });
  g.lay(line(YARD), "zigzag", {
    up: 0.02,
    along: 0.72,
    worn: 0.6,
    hue: "#9c8d7a",
  });
  g.kerb(line(BLOCK), { up: ROAD });
  g.strip(line(BLOCK), "border", [0.15, 0.4], { up: 0.012, hue: EDGE });

  // The hub: bricks in a low kerb, a yellow line round it.
  g.lay(line(ring(CORE - 0.15, 0, 360).slice(1)), "clay", {
    up: 0.005,
    worn: 0.5,
    hue: "#876050",
  });
  g.kerb(line(ring(CORE, 0, 360)), { up: ROAD, high: 0.15 });
  paint(ring(CORE + 0.45, 0, 360, 48), 0.13, "yellow");
  // Islands that part the lanes at its three arms.
  for (const [a, b, c] of [
    [
      [-585.4, 923.6],
      [-597, 933.4],
      [-591.6, 940.6],
    ],
    [
      [-624.2, 931.4],
      [-615.2, 935.4],
      [-619, 941.8],
    ],
    [
      [-626.6, 966.4],
      [-618, 961.6],
      [-622.4, 955.6],
    ],
    [
      [-578.6, 969.8],
      [-592.6, 964.6],
      [-587.4, 957.6],
    ],
  ] as Point[][]) {
    const mid: Point = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
    const soft = smooth([a, b, c, a], 0.8).map(
      (p): Point => [
        p[0] + (mid[0] - p[0]) * 0.14,
        p[1] + (mid[1] - p[1]) * 0.14,
      ],
    );
    const list = rightward(
      soft,
      soft.map(() => mid),
    )
      ? soft
      : [...soft].reverse();
    g.lay(line(list.slice(1)), "clay", { ...BRICK, along: 0.7 });
    g.kerb(line(list), { up: ROAD });
    paint(
      list.map(
        (p): Point => [
          p[0] + (p[0] - mid[0]) * 0.1,
          p[1] + (p[1] - mid[1]) * 0.1,
        ],
      ),
      0.12,
      "yellow",
    );
  }

  // Before Marina Pearl: bays of grey blocks, white lines, a yellow ladder.
  const before = (list: Point[]) => turned(list, pearl);
  fill(
    before([
      [-34.6, 10.2],
      [12.6, 10.2],
    ]),
    before([
      [-34.6, 13.65],
      [14.4, 13.65],
    ]),
    "zigzag",
    { ...GREY, up: BAY },
    12,
  );
  for (const i of count(0, 7))
    paint(
      before([
        [-33 + i * 6, 10.4],
        [-33 + i * 6, 13.6],
      ]),
      0.1,
      "white",
      BAY,
      "zigzag",
    );
  paint(
    before([
      [-34.6, 13.72],
      [-10, 13.72],
      [14.2, 13.75],
    ]),
    0.1,
    "white",
  );
  paint(
    before([
      [-34, 17.15],
      [-16, 17.15],
      [3.2, 17.05],
    ]),
    0.13,
    "yellow",
  );
  for (const i of count(0, 10))
    paint(
      before([
        [-31.3 + i * 2.98, 14.1],
        [-31.2 + i * 2.98, 17],
      ]),
      0.17,
      "yellow",
    );
  for (const x of [9, 16.5])
    paint(
      before([
        [x, 16.9],
        [x + 4.4, 16.7],
      ]),
      0.12,
      "yellow",
    );
  // Broken white line where Nasaq Street gives way.
  for (const i of count(0, 7))
    paint(
      [
        off([-578.6, 903.6], [-571.4, 895.6], i * 1.3 + 0.4),
        off([-578.6, 903.6], [-571.4, 895.6], i * 1.3 + 1.05),
      ],
      0.3,
      "white",
    );

  // Along Al Seba Street to the west: bays on both sides, broken yellow line.
  const clip = (list: Point[], a: Point, b: Point) => {
    const k = (p: Point) =>
      list.reduce((m, q, i) => (long(q, p) < long(list[m], p) ? i : m), 0);
    const [i, j] = [k(a), k(b)].sort((u, v) => u - v);
    return list.slice(i, j + 1);
  };
  // Bays between the lanes and both kerbs; `d` metres right of who walks west.
  const bays = (middle: Point[], d: number, kerb: Point[]) => {
    const lane = beside(middle, d);
    const edge = clip(kerb, lane[0], lane[lane.length - 1]);
    if (edge.length < 3) return;
    fill(lane, edge, "zigzag", { ...GREY, up: BAY });
    paint(beside(middle, d + Math.sign(d) * 0.03), 0.1, "yellow", BAY + 0.004);
    const n = Math.max(Math.round((lane.length * 2.5) / 6), 2);
    const [p, q] = [even(lane, n), even(edge, n)];
    for (const [i, s] of p.entries())
      paint(
        [s, off(s, q[i], long(s, q[i]) - 0.1)],
        0.1,
        "white",
        BAY,
        "zigzag",
      );
  };
  bays(west(SEBA, -645, -697), 3.65, MOSQUE[0]);
  bays(west(SEBA, -645, -697), -3.65, PARK[0]);
  bays(west(SEBA, -708, -724), 3.65, MOSQUE[0]);
  bays(west(SEBA, -708, -724), -3.65, PARK[0]);
  bays(west(NORTH, -740), 2.45, MOSQUE[0]);
  bays(west(SOUTH, -742), -2.45, PARK[0]);
  // The island: red-brown bricks in a kerb, a hatched nose before it.
  const [upper, lower] = [
    beside(west(NORTH, -760), -2.45),
    beside(west(SOUTH, -760), 2.45),
  ];
  const island: Point[] = [[-757, 1053.7], ...upper, ...[...lower].reverse()];
  g.lay(line(island), "clay", { ...BRICK, along: 2.7 });
  const shore = [...upper].reverse().concat([[-757, 1053.7]], lower);
  g.kerb(
    line(
      rightward(
        shore,
        shore.map(() => [-780, 1061]),
      )
        ? shore
        : [...shore].reverse(),
    ),
    { up: ROAD },
  );
  for (const i of count(0, 5))
    paint(
      [
        [-740 - i * 2.8, 1048.1 + i * 0.86],
        [-741.6 - i * 2.8, 1048.9 + i * 1.12],
      ],
      0.35,
      "white",
    );
  dashes(
    [
      [-582.6, 895.1],
      [-605.8, 874.2],
      [-629.5, 852.9],
    ],
    6.4,
    1.9,
  );
  dashes([
    [-661.5, 894.4],
    [-632.3, 922.1],
  ]);
  dashes([
    [-645, 986.2],
    [-663.6, 1002.7],
    [-680.5, 1015.8],
    [-692.4, 1024.2],
    [-709.3, 1033.3],
    [-724, 1040],
  ]);
  // The wedge at the northern bend: two yellow lines and white bars between them.
  const [a, b] = [
    even(
      smooth(
        [
          [-628.5, 854],
          [-634.6, 849.4],
          [-640.4, 847.7],
          [-646.2, 850],
          [-654, 860.6],
        ],
        1,
      ),
      26,
    ),
    even(
      smooth(
        [
          [-628.5, 853.6],
          [-634, 847.4],
          [-640.6, 844.9],
          [-647.4, 847.2],
          [-654.2, 860.2],
        ],
        1,
      ),
      26,
    ),
  ];
  paint(a, 0.14, "yellow");
  paint(b, 0.14, "yellow");
  for (const i of count(4, 21))
    if (i % 2) {
      const l = long(a[i], b[i + 1]);
      if (l > 1)
        paint(
          [off(a[i], b[i + 1], 0.25), off(a[i], b[i + 1], l - 0.25)],
          0.36,
          "white",
        );
    }
  // Zebra crossing at the way to the mosque, and covers of shafts.
  for (const i of count(0, 6))
    paint(
      [
        off([-700.4, 1024.2], [-704.6, 1034.4], i * 1.05 + 0.3, -1.4),
        off([-700.4, 1024.2], [-704.6, 1034.4], i * 1.05 + 0.3, 1.4),
      ],
      0.5,
      "white",
    );
  for (const [p, turn] of [
    [[-590.6, 888.6], 0.72],
    [[-622.4, 933], 0.8],
    [[-676, 1003], 0.7],
    [pearl(19, 9), 2.3],
  ] as [Point, number][])
    g.cover(to(p), [1.5, 1], turn, 0);
  return g.build();
}
