// The ground of Al Seba Street: asphalt, bays of herringbone blocks, pavements of red
// bricks between grey borders, the brick island by the porch, polished granite before
// Al Sheebani, sandstone before Al Husn. After photographs, December 2026.
import type * as THREE from "three";
import type { Point } from "./kit";
import {
  at,
  both,
  type Line,
  level,
  NORTH,
  NORTH_BACK,
  NORTH_KERB,
  SOUTH,
  SOUTH_BACK,
  SOUTH_KERB,
  STAR_BACK,
  trace,
  WEST_KERB,
  way,
} from "./seba-lines";
import { lie, MARINA, ROAD, WALK } from "./seba-plan";
import { beside, dense, type Look, Pavement, smooth } from "./street-ground";

/** Blocks of the bays and drives, bricks of the pavements, the row along kerbs. */
const BAY = "#5d5b5c";
const DRIVE = "#5f564d";
const RED = "#6d5c57";
const EDGE = "#6a6d6b";
const KERB = "#918e87";
const FLAT = ROAD + 0.012;

/** Ends of the stretch, from the mosque to the way into the car park. */
const [EAST, WEST] = [0, 398];

/** Kerb along the island by the porch, round its western end. */
export const ISLAND: Point[] = [
  [0, -2.3],
  [2, -1.7],
  [4.5, -0.4],
  [7.5, 1.1],
  [10.5, 1.85],
  [14, 2.05],
  [19, 2.1],
  [21.7, 1.4],
  [21.1, -0.8],
  [18.6, -4.2],
  [18.2, -8.2],
  [16.6, -10.9],
  [12, -10.7],
  [8, -9.9],
  [4, -9.1],
  [0, -8],
].map(([s, n]) => at(s, n));

/** Places of the plan before and beside the porch. */
export const CORNER = {
  /** Eastern end of the pavement before the porch, and the kerb along the ramp. */
  porch: [
    [-808.6, 1054.2],
    [-806.4, 1053.2],
    [-805.7, 1051.6],
    [-805.8, 1048.6],
    [-806.2, 1046],
  ] as Point[],
  /** Ramp down to the garage under Marina Star. */
  ramp: [
    [-806.2, 1046.2],
    [-801.2, 1046.2],
    [-801.8, 1016],
    [-807, 1016],
  ] as Point[],
  /** Foot of the mosque's wall along the lane. */
  wall: [
    [-790, 1051.2],
    [-791.8, 1048.4],
    [-793.6, 1036],
    [-794.4, 1022],
    [-795.4, 1000],
    [-796, 984],
  ] as Point[],
};

export function sebaGround(middle: Point): THREE.Object3D {
  const g = new Pavement((x, z) => lie(x + middle[0], z + middle[1]));
  const to = ([x, z]: Point): Point => [x - middle[0], z - middle[1]];
  const line = (l: Line, s0: number, s1: number, step?: number) =>
    trace(l, s0, s1, step).map(to);
  /** What lies between two lines of the street, the northern one first. */
  const fill = (
    north: Line,
    south: Line,
    [s0, s1]: Point,
    laid: Parameters<Pavement["between"]>[2],
    look: Look,
  ) => {
    // Walking west the north is on the right hand.
    const [a, b] = both(south, north, s0, s1);
    g.between(a.map(to), b.map(to), laid, look);
  };
  const shift = (l: Line, by: number): Line =>
    l.map(([s, n]) => [s, n + by] as const);

  fill(NORTH, SOUTH, [EAST, WEST], "asphalt", { up: ROAD, worn: 0.6 });

  // ----- bays: blocks between asphalt and kerb -----
  const bays = (
    edge: Line,
    kerb: Line,
    s0: number,
    s1: number,
    north: boolean,
  ) =>
    north
      ? fill(shift(kerb, 0.02), shift(edge, -0.02), [s0, s1], "zigzag", {
          up: FLAT,
          hue: BAY,
          worn: 0.8,
        })
      : fill(shift(edge, 0.02), shift(kerb, -0.02), [s0, s1], "zigzag", {
          up: FLAT,
          hue: BAY,
          worn: 0.8,
        });
  bays(NORTH, NORTH_KERB, 3.5, 67, true);
  bays(NORTH, WEST_KERB, 103, WEST, true);
  bays(SOUTH, SOUTH_KERB, 25, WEST, false);
  // The first bays behind the hatching are laid with red bricks.
  fill(shift(NORTH_KERB, 0.02), shift(NORTH, -0.02), [EAST, 3.5], "zigzag", {
    up: FLAT,
    hue: "#7c504c",
    worn: 0.4,
  });

  // ----- pavements -----
  const bricks = { up: WALK, hue: RED, worn: 0.8 } as const;
  const walkway = (
    kerb: Line,
    back: Line,
    s0: number,
    s1: number,
    north: boolean,
    painted: (s: number) => boolean,
  ) => {
    const side = north ? 1 : -1;
    const row = shift(kerb, side * 0.15);
    const from = shift(kerb, side * 0.37);
    const inner = shift(back, -side * 0.3);
    if (north) fill(inner, from, [s0, s1], "bricks", bricks);
    else fill(from, inner, [s0, s1], "bricks", bricks);
    const strip = (a: Line, b: Line) =>
      north
        ? fill(b, a, [s0, s1], "border", { up: WALK, hue: EDGE })
        : fill(a, b, [s0, s1], "border", { up: WALK, hue: EDGE });
    strip(row, from);
    strip(inner, back);
    // Kerb stones, black and white where the photographs show them so.
    const stops = [
      s0,
      ...kerb.map(([s]) => s).filter((s) => s > s0 && s < s1),
      s1,
    ];
    let first = s0;
    for (let i = 1; i < stops.length; i++) {
      const [a, b] = [stops[i - 1], stops[i]];
      const next = stops[i + 1];
      const same = next && painted((a + b) / 2) === painted((b + next) / 2);
      if (same) continue;
      const path = line(kerb, first, b);
      g.kerb(north ? path : [...path].reverse(), {
        up: ROAD,
        high: WALK - ROAD + 0.005,
        laid: painted((a + b) / 2) ? "painted" : "kerb",
        hue: painted((a + b) / 2) ? undefined : KERB,
        worn: 0.7,
      });
      first = b;
    }
  };
  walkway(NORTH_KERB, STAR_BACK, 17.5, 67, true, (s) => s > 58);
  walkway(WEST_KERB, NORTH_BACK, 103, WEST, true, () => false);
  walkway(SOUTH_KERB, SOUTH_BACK, 25, WEST, false, (s) => s > 326);

  // ----- by the porch -----
  const slope = (_: number, z: number) => {
    // The blocks climb from the street to the height of the pavements.
    const t = Math.min(Math.max((1053.4 - (z + middle[1])) / 3.2, 0), 1);
    return FLAT + (WALK - FLAT) * t * t * (3 - 2 * t);
  };
  const mouth = [
    ...trace(NORTH_KERB, EAST, 17, 3),
    ...CORNER.porch,
    CORNER.ramp[1],
    [-801, 1042],
    [-800.8, 1036],
  ] as Point[];
  const lane = 0.02 + Math.PI / 2;
  const front: Point[] = [
    ...mouth,
    [-793.6, 1036],
    [-791.8, 1048.4],
    [-790, 1051.2],
  ];
  const cells: Point[][] = [front];
  for (const ring of cells)
    g.lay(ring.map(to), "zigzag", {
      up: slope,
      hue: DRIVE,
      along: lane,
      worn: 0.6,
    });
  // The lane to the water: a strip of red bricks beside the railing.
  const lay = (ring: Point[], hue: string) =>
    g.lay(ring.map(to), "zigzag", { up: WALK, hue, along: lane, worn: 0.5 });
  lay(
    [
      [-800.8, 1036],
      [-799, 1036],
      [-801.4, 984],
      [-803.4, 984],
    ],
    "#745653",
  );
  lay(
    [
      [-799, 1036],
      [-793.6, 1036],
      [-794.4, 1022],
      [-795.4, 1000],
      [-796, 984],
      [-801.4, 984],
    ],
    DRIVE,
  );
  const flush = line(NORTH_KERB, EAST, 17.5, 3);
  g.strip(flush, "concrete", [0, 0.32], { up: FLAT + 0.013, hue: KERB });
  g.kerb([...CORNER.porch].reverse().map(to), {
    up: ROAD,
    high: WALK - ROAD + 0.02,
    hue: KERB,
  });
  // Asphalt of the ramp, falling to the north behind a painted kerb.
  g.lay(CORNER.ramp.map(to), "asphalt", {
    up: (_, z) => WALK + 0.02 - Math.max(1041 - (z + middle[1]), 0) * 0.11,
    along: lane,
  });
  g.kerb(
    dense([CORNER.ramp[0], [-807, 1016]], 4)
      .map(to)
      .reverse(),
    { up: WALK - 0.1, high: 0.26, laid: "painted" },
  );

  // ----- the brick island -----
  const rim = smooth([...ISLAND, ISLAND[0]], 1.3)
    .slice(1)
    .map(to);
  g.lay(rim, "zigzag", {
    up: WALK,
    hue: "#7d5550",
    along: way(8),
    worn: 0.5,
  });
  g.kerb([...rim, rim[0]], {
    up: ROAD,
    high: WALK - ROAD + 0.012,
    hue: "#9d9a92",
  });
  g.cover(to(at(5.4, 0.2)), [1.7, 1.3], way(5), WALK, 0.34);

  // ----- drives of Signature -----
  const [mid, dir] = [at(82, 0), way(82)];
  const climb = (over: number) => (x: number, z: number) => {
    const [u, w] = [x + middle[0] - mid[0], z + middle[1] - mid[1]];
    const n = u * -Math.sin(dir) + w * Math.cos(dir);
    const t = Math.min(Math.max((n - 3.4) / 2.6, 0), 1);
    return FLAT + (WALK - FLAT) * t * t * (3 - 2 * t) + over;
  };
  const drive = (
    ring: [number, number][],
    hue: string,
    up: Look["up"] = climb(0),
    laid: "zigzag" | "concrete" = "zigzag",
  ) =>
    g.lay(
      ring.map(([s, n]) => to(at(s, n))),
      laid,
      { up, hue, along: way(82), worn: 0.7 },
    );
  drive(
    [
      [67, 1.9],
      [74, 2.15],
      [80, 2.4],
      [88, 3.1],
      [94.4, 3.4],
      [94.4, 7.9],
      [88, 7.7],
      [80, 7.6],
      [72, 8],
      [67, 8.1],
    ],
    DRIVE,
  );
  drive(
    [
      [101, 3.65],
      [103.1, 3.75],
      [103.1, 8.2],
      [101, 8.1],
    ],
    DRIVE,
  );
  drive(
    [
      [75.6, 3.4],
      [87, 3.6],
      [88.4, 5],
      [88.4, 7.55],
      [75.6, 7.6],
    ],
    "#745a57",
    climb(0.012),
  );
  g.cover(to(at(77.8, 5.6)), [2, 1.6], way(78), WALK + 0.004, 0.3);
  // Painted concrete between the fence and the front of the hotel.
  drive(
    [
      [66, 8.1],
      [72, 7.9],
      [83, 7.6],
      [90, 7.7],
      [101, 8],
      [113, 8.2],
      [113, 12.6],
      [98, 13.4],
      [86, 13.4],
      [73, 13.8],
      [66, 14],
    ],
    "#7b8082",
    WALK - 0.004,
    "concrete",
  );
  // The way in to the lounge is paved like the drive, with a worn yellow line.
  drive(
    [
      [94.6, 7.9],
      [101, 8],
      [109, 8.1],
      [106, 13.2],
      [98, 13.2],
      [95.6, 13.4],
    ],
    DRIVE,
    WALK + 0.006,
  );
  const yellow = { up: WALK + 0.012, worn: 0.75 };
  g.stroke(
    [
      [68, 10.6],
      [78, 10.2],
      [90, 10.1],
      [94, 10.2],
    ].map(([s, n]) => to(at(s, n))),
    0.12,
    "yellow",
    "concrete",
    yellow,
  );
  const small = smooth(
    [
      [94.8, 3.6],
      [100, 3.7],
      [101, 4.2],
      [101.2, 6],
      [101.1, 8],
      [98, 8],
      [94.6, 7.9],
      [94.3, 5.6],
      [94.8, 3.6],
    ].map(([s, n]) => at(s, n)),
    0.8,
  )
    .slice(1)
    .map(to);
  g.lay(small, "zigzag", {
    up: WALK - 0.02,
    hue: RED,
    along: way(98),
    worn: 0.6,
  });
  g.kerb([...small, small[0]].reverse(), {
    up: ROAD,
    high: WALK - ROAD - 0.01,
    hue: KERB,
  });

  // ----- granite before the clinic and Al Sheebani -----
  g.lay(
    [
      ...trace(NORTH_BACK, 203, 262),
      [-1007.6, 947.4],
      [-981, 954.2],
      [-972, 952.6],
      [-966.6, 958.4],
      [-964.4, 980.8],
    ].map((p) => to(p as Point)),
    "granite",
    {
      up: WALK + 0.004,
      along: way(222),
      from: to(at(214, 9)),
      worn: 0.55,
      hue: "#5f646b",
    },
  );
  // Dark granite between the pavement and the first garden wall of Pearl Marina.
  g.lay(
    [...trace(NORTH_BACK, 279, 290), at(290, 9), at(279, 9)].map(to),
    "granite",
    { up: WALK + 0.004, along: way(285), hue: "#6d5a55", worn: 0.5 },
  );
  // Sandstone before Al Husn.
  g.lay(
    [
      ...trace(NORTH_BACK, 327, WEST),
      at(398, 17),
      at(362, 17),
      at(330, 14),
      at(327, 13),
    ].map(to),
    "flags",
    { up: WALK + 0.004, along: way(350), worn: 0.5 },
  );

  gardens(g, to);
  marks(g, to, line);
  covers(g, to);
  const mesh = g.build();
  mesh.name = "ground";
  return mesh;
}

/** Paint: strokes of the lanes, bays, hatching, arrows and the crossing. */
function marks(
  g: Pavement,
  to: (p: Point) => Point,
  line: (l: Line, s0: number, s1: number, step?: number) => Point[],
) {
  const mid = (s: number) => (level(NORTH, s) + level(SOUTH, s)) / 2;
  const on = (s: number, n: number) => to(at(s, n));
  const road = { up: ROAD } as const;
  // Strokes between the two lanes; before the crossing they nearly join.
  for (let s = 32; s < 397; ) {
    const close = s > 203 && s < 220;
    if (s < 221 || s > 234)
      g.stroke(
        [on(s, mid(s)), on(s + 1.85, mid(s + 1.85))],
        0.12,
        "white",
        "asphalt",
        road,
      );
    s += close ? 2.1 : 6.2;
  }
  // The yellow line and the hatching by the porch.
  g.stroke(line(NORTH, 0, 24, 2), 0.13, "yellow", "zigzag", {
    up: FLAT + 0.002,
    hue: BAY,
    worn: 0.5,
  });
  for (let s = 4.4; s < 21; s += 0.92) {
    const [a, b] = [level(NORTH, s + 1.7) + 0.1, level(NORTH_KERB, s) - 0.05];
    g.stroke([on(s, b), on(s + 1.7, a)], 0.2, "yellow", "zigzag", {
      up: FLAT,
      hue: BAY,
      worn: 0.65,
    });
  }
  g.lid(on(4.3, 7.6), 0.42, FLAT + 0.006, "yellow");
  // White T marks of the bays, 6.2 m apart.
  const bay = (edge: Line, kerb: Line, s0: number, s1: number) => {
    const up = FLAT;
    for (let s = s0; s <= s1; s += 6.2) {
      const [a, b] = [level(edge, s), level(kerb, s)];
      const look = { up, hue: BAY, worn: 0.6 } as const;
      g.stroke([on(s, a), on(s, b)], 0.11, "white", "zigzag", look);
      const e = a + Math.sign(b - a) * 0.08;
      g.stroke(
        [on(s - 0.55, e), on(s + 0.55, e)],
        0.11,
        "white",
        "zigzag",
        look,
      );
    }
  };
  bay(NORTH, NORTH_KERB, 28, 66);
  bay(NORTH, WEST_KERB, 153, 187);
  bay(NORTH, WEST_KERB, 208, 220);
  bay(NORTH, WEST_KERB, 238, 316);
  bay(NORTH, WEST_KERB, 332, 396);
  bay(SOUTH, SOUTH_KERB, 50, 217);
  bay(SOUTH, SOUTH_KERB, 239, 250);
  bay(SOUTH, SOUTH_KERB, 276, 310);
  bay(SOUTH, SOUTH_KERB, 331, 369);
  // One bay that is kept free, crossed with yellow.
  {
    const look = { up: FLAT, hue: BAY, worn: 0.5 } as const;
    const [a, b] = [197.4, 204.8];
    const [lo, hi] = [level(NORTH, 200) + 0.12, level(WEST_KERB, 200) - 0.14];
    const stroke = (p: Point, q: Point, wide = 0.2) =>
      g.stroke([to(at(...p)), to(at(...q))], wide, "yellow", "zigzag", look);
    stroke([a, lo], [b, lo]);
    stroke([a, hi], [b, hi]);
    for (let i = 0; i <= 4; i++) {
      const s = a + ((b - a) * i) / 4;
      stroke([s, lo], [s, hi], i % 4 ? 0.13 : 0.2);
    }
  }
  // Arrows to the west on both lanes before the drive of the row of shops.
  for (const s of [281.4, 371])
    for (const e of [-1, 1]) {
      const n = mid(s + 3) + e * 1.42;
      const p = (u: number, v: number) => to(at(s + u, n + v));
      const look = { up: ROAD + 0.013, paint: "white", worn: 0.4 } as const;
      g.lay(
        [p(0, -0.1), p(3.5, -0.14), p(3.5, 0.14), p(0, 0.1)],
        "asphalt",
        look,
      );
      g.lay([p(3.3, -0.5), p(5.6, 0), p(3.3, 0.5)], "asphalt", look);
    }
  // The crossing: white bars on a hump, yellow triangles up both its slopes.
  const [a, b] = [224.4, 229.8];
  for (let n = level(SOUTH, 227) + 0.5; n < level(NORTH, 227) - 0.3; n += 1.05)
    g.stroke([on(a, n), on(b, n)], 0.52, "white", "asphalt", {
      up: ROAD,
      worn: 0.35,
    });
  const look = { up: ROAD + 0.013, paint: "yellow", worn: 0.35 } as const;
  for (let n = level(SOUTH, 227) + 0.75; n < level(NORTH, 227) - 0.4; n += 1.5)
    for (const [s, e] of [
      [a - 0.3, -1],
      [b + 0.3, 1],
    ])
      g.lay(
        [on(s, n - 0.72), on(s, n + 0.72), on(s + e * 2, n)],
        "asphalt",
        look,
      );
}

/** Covers of shafts in the pavements, each in its frame. */
function covers(g: Pavement, to: (p: Point) => Point) {
  for (const [s, n, long, wide] of [
    [48, 7, 1.1, 0.8],
    [62, 6.6, 0.9, 0.7],
    [118, 6.4, 1, 0.8],
    [246, 8.4, 0.7, 0.5],
    [293, 6.1, 0.9, 0.7],
    [302.4, 6.4, 0.9, 0.6],
    [326.6, 6.6, 2.2, 1.7],
    [342, 7.4, 0.7, 0.4],
    [347.4, 7.9, 0.7, 0.4],
    [226, -7, 0.9, 0.7],
    [288, -8.4, 1, 0.8],
  ])
    g.cover(to(at(s, n)), [long, wide], way(s), WALK, 0.12);
  // Round lid in a patch of rough concrete.
  g.lay(
    [
      [203.7, 6.9],
      [205.9, 6.8],
      [206.1, 8.3],
      [203.9, 8.5],
    ].map(([s, n]) => to(at(s, n))),
    "concrete",
    { up: WALK + 0.008, along: way(205), worn: 0.9, hue: "#7d7a74" },
  );
  g.lid(to(at(204.8, 7.6)), 0.36, WALK + 0.014);
}

export { beside, MARINA };

/** Gardens behind the walls and forecourts of the towers across the southern lane. */
function gardens(g: Pavement, to: (p: Point) => Point) {
  const up = WALK + 0.03;
  const lay = (ring: Point[], kind: "turf" | "slant", hue?: string) =>
    g.lay(ring.map(to), kind, { up, along: 0.02, worn: 0.6, hue });
  lay(
    [
      ...trace(SOUTH_BACK, 26, 141, 6).map(([x, z]): Point => [x, z + 0.5]),
      [-934.6, 1080],
      [-937.4, 1103.6],
      [-900.8, 1099.8],
      [-877, 1095],
      [-845.9, 1085.3],
      [-820.6, 1077.6],
    ],
    "turf",
    "#5c6338",
  );
  for (const ring of [
    [
      [-873.6, 1102.8],
      [-861, 1099.3],
      [-848.7, 1096.6],
      [-848.2, 1124],
      [-874, 1124],
    ],
    [
      [-840.1, 1093.4],
      [-827, 1089.3],
      [-814.6, 1085.9],
      [-811.2, 1088.4],
      [-803.4, 1098],
      [-800, 1106],
      [-798.6, 1124],
      [-839.4, 1124],
    ],
    [
      [-802.6, 1089.4],
      [-791.4, 1083.9],
      [-787, 1087],
      [-786.6, 1112],
      [-793.2, 1112],
      [-795, 1102],
      [-798, 1095],
    ],
    [
      [-899.6, 1111.4],
      [-883.6, 1108.8],
      [-882.6, 1147],
      [-902.6, 1147],
    ],
  ] as Point[][])
    lay(ring, "slant", "#8f8a82");
  // Red bricks along the southern lane, on the side of the garden wall.
  g.lay(
    (
      [
        [-812.6, 1078.3],
        [-825, 1080.2],
        [-844, 1086],
        [-861, 1091.2],
        [-877, 1096],
        [-877, 1098.7],
        [-861, 1093.8],
        [-844, 1088.5],
        [-825, 1082.8],
        [-813, 1079.3],
      ] as Point[]
    ).map(to),
    "bricks",
    { up, along: 2.85, worn: 0.8, hue: RED },
  );
  // And beside the walkway of the lane to the water.
  g.lay(
    (
      [
        [-799.3, 1046],
        [-798.1, 1046],
        [-799.4, 1000],
        [-800.6, 1000],
      ] as Point[]
    ).map(to),
    "bricks",
    { up: FLAT + 0.012, along: Math.PI / 2, worn: 0.8, hue: "#74524c" },
  );
  // Strips between the lanes of the car park at the western end.
  for (const ring of [
    [
      [-1128.6, 931.4],
      [-1123.1, 932.2],
      [-1084.1, 942.8],
      [-1081.7, 946.3],
      [-1087, 945],
      [-1117.3, 937.4],
      [-1127.7, 934.6],
    ],
    [
      [-1131.6, 945.2],
      [-1122.2, 946.4],
      [-1120.2, 948.4],
      [-1123.8, 960],
      [-1123.2, 966.3],
      [-1129, 971],
      [-1131, 978],
      [-1139.6, 981.6],
      [-1137.6, 966.5],
    ],
  ] as Point[][])
    lay(ring, "slant", "#99948a");
}
