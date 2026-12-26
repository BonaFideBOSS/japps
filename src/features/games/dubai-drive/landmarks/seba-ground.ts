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
const [EAST, WEST] = [0, 404];

/** Kerb along the island by the porch, round its western end. */
export const ISLAND: Point[] = [
  [-1, -4.1],
  [3.2, -3.95],
  [6.5, -3.35],
  [9.5, -2.75],
  [14, -2.75],
  [19, -3.15],
  [21.6, -3.9],
  [22, -5.6],
  [20.6, -8.6],
  [18.4, -10.6],
  [14, -10.6],
  [9, -9],
  [4, -7.4],
  [-1, -6],
].map(([s, n]) => at(s, n));

/** Places of the plan before and beside the porch. */
export const CORNER = {
  /** Eastern end of the pavement before the porch, and the kerb along the ramp. */
  porch: [
    [-805, 1057.6],
    [-802.9, 1056.8],
    [-802, 1055.2],
    [-802, 1052.2],
    [-802.6, 1049.6],
  ] as Point[],
  /** Ramp down to the garage under Marina Star. */
  ramp: [
    [-803.2, 1049.8],
    [-795.3, 1049.8],
    [-796.7, 1020.6],
    [-803.6, 1020.6],
  ] as Point[],
  /** Foot of the mosque's wall along the lane. */
  wall: [
    [-785.2, 1050.2],
    [-785.4, 1045.2],
    [-786.1, 1040.9],
    [-787.2, 1035],
    [-788.4, 1028],
    [-790, 1014],
    [-791.4, 1000],
    [-792, 984],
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
  bays(NORTH, NORTH_KERB, 3.5, 57, true);
  bays(NORTH, WEST_KERB, 118, WEST, true);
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
  walkway(NORTH_KERB, STAR_BACK, 14.5, 57, true, (s) => s > 50);
  walkway(WEST_KERB, NORTH_BACK, 118, WEST, true, () => false);
  walkway(SOUTH_KERB, SOUTH_BACK, 25, WEST, false, (s) => s > 332);

  // ----- by the porch -----
  const slope = (_: number, z: number) => {
    // The blocks climb from the street to the height of the pavements.
    const t = Math.min(Math.max((1057.6 - (z + middle[1])) / 3.2, 0), 1);
    return FLAT + (WALK - FLAT) * t * t * (3 - 2 * t);
  };
  const mouth = [
    ...trace(NORTH_KERB, EAST, 14.5, 3),
    ...CORNER.porch,
    CORNER.ramp[1],
    [-794.3, 1048.6],
    [-795, 1036],
  ] as Point[];
  const lane = 0.02 + Math.PI / 2;
  const front: Point[] = [
    ...mouth,
    [-787, 1036],
    [-786.1, 1040.9],
    [-785.4, 1045.2],
    [-785.2, 1050.2],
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
      [-795, 1036],
      [-793.7, 1036],
      [-796.4, 984],
      [-797.7, 984],
    ],
    "#745653",
  );
  lay(
    [
      [-793.7, 1036],
      [-787, 1036],
      [-788.4, 1028],
      [-790, 1014],
      [-791.4, 1000],
      [-792, 984],
      [-796.4, 984],
    ],
    DRIVE,
  );
  const flush = line(NORTH_KERB, EAST, 14.5, 3);
  g.strip(flush, "concrete", [0, 0.32], { up: FLAT + 0.013, hue: KERB });
  g.kerb([...CORNER.porch].reverse().map(to), {
    up: ROAD,
    high: WALK - ROAD + 0.02,
    hue: KERB,
  });
  // Asphalt of the ramp, falling to the north behind a painted kerb.
  g.lay(CORNER.ramp.map(to), "asphalt", {
    up: (_, z) => WALK + 0.02 - Math.max(1044 - (z + middle[1]), 0) * 0.075,
    along: lane,
  });
  g.kerb(dense([CORNER.ramp[0], CORNER.ramp[3]], 4).map(to).reverse(), {
    up: WALK - 0.1,
    high: 0.26,
    laid: "painted",
  });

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
  g.cover(to(at(4.6, -5.9)), [1.6, 1.2], way(3), WALK, 0.34);

  // ----- drives of Signature -----
  const [mid, dir] = [at(82, 0), way(82)];
  const climb = (over: number) => (x: number, z: number) => {
    const [u, w] = [x + middle[0] - mid[0], z + middle[1] - mid[1]];
    const n = u * -Math.sin(dir) + w * Math.cos(dir);
    const t = Math.min(Math.max((n - 4.2) / 2.6, 0), 1);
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
  // Grey blocks up to the sliding gate, sand-coloured ones towards the porch.
  drive(
    [
      [57, 4],
      [70, 4],
      [82, 3.9],
      [91.6, 3.6],
      [91.2, 10.4],
      [82, 11],
      [74, 12.4],
      [57, 12.4],
      [57.3, 9.5],
      [58.6, 7.2],
    ],
    DRIVE,
  );
  drive(
    [
      [107.6, 3.05],
      [118, 3.05],
      [118, 8.4],
      [117, 10],
      [111.6, 10.2],
      [108, 7],
    ],
    DRIVE,
  );
  // Red bricks round the big cover before the fence.
  drive(
    [
      [63.4, 12.3],
      [62.4, 9.4],
      [66, 6.4],
      [80, 6.2],
      [81, 9],
      [80, 11.1],
      [74, 12.3],
    ],
    "#745a57",
    climb(0.012),
  );
  g.cover(to(at(69.7, 10.1)), [2.1, 1.5], way(70) - 0.12, WALK + 0.004, 0.42);
  g.cover(to(at(65.3, 10.5)), [0.8, 0.6], way(66), WALK + 0.004, 0.08);
  // Painted concrete between the fence and the front of the hotel.
  drive(
    [
      [54, 12.6],
      [64, 12.8],
      [74, 12.6],
      [82, 11.1],
      [83, 20],
      [70, 21],
      [54, 21],
    ],
    "#7b8082",
    WALK - 0.004,
    "concrete",
  );
  // The way in to the lounge is paved like the drive, with a worn yellow line.
  drive(
    [
      [81.8, 10.9],
      [91, 10.4],
      [111.6, 10.3],
      [114.4, 17.2],
      [106, 25],
      [98, 28],
      [83, 20],
    ],
    DRIVE,
    WALK + 0.006,
  );
  const yellow = { up: WALK + 0.012, worn: 0.75 };
  g.stroke(
    [
      [84.6, 11.6],
      [92, 13.6],
      [100, 15.4],
      [106, 16.2],
    ].map(([s, n]) => to(at(s, n))),
    0.12,
    "yellow",
    "zigzag",
    yellow,
  );
  // Rail of the sliding gate between its two piers.
  g.strip([at(82.2, 10.6), at(90.4, 10.5)].map(to), "concrete", [0, 0.07], {
    up: WALK + 0.012,
    hue: "#3b3c3d",
  });
  // Pale pavement along the lounge.
  drive(
    [
      [112.6, 15.6],
      [114.4, 17.2],
      [106, 25],
      [98, 28],
      [97, 26.6],
      [104.6, 23.6],
    ],
    "#a9a69c",
    WALK + 0.02,
    "concrete",
  );
  const small = smooth(
    [
      [92.4, 3.7],
      [100, 3.45],
      [107.4, 3.2],
      [108.2, 6],
      [110.8, 9.6],
      [101, 10],
      [91.4, 10.1],
      [91, 6.6],
      [92.4, 3.7],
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
      ...trace(NORTH_BACK, 206, 266),
      [-1011.5, 945.8],
      [-985.9, 952.1],
      [-976, 950],
      [-972.6, 963],
      [-963.9, 977.4],
    ].map((p) => to(p as Point)),
    "granite",
    {
      up: WALK + 0.004,
      along: way(224),
      from: to(at(216, 10)),
      worn: 0.55,
      hue: "#5f646b",
    },
  );
  // Dark granite between the pavement and the first garden wall of Pearl Marina.
  g.lay(
    [...trace(NORTH_BACK, 282, 292.4), at(292.4, 11), at(282, 11)].map(to),
    "granite",
    { up: WALK + 0.004, along: way(287), hue: "#6d5a55", worn: 0.5 },
  );
  // Sandstone before Al Husn.
  g.lay(
    [
      ...trace(NORTH_BACK, 333, WEST),
      at(404, 17),
      at(368, 17),
      at(336, 14.4),
      at(333, 13.4),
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
  for (let s = 28; s < 402; ) {
    const close = s > 209 && s < 226;
    if (s < 227 || s > 240)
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
  g.stroke(line(NORTH, 0, 18, 2), 0.13, "yellow", "zigzag", {
    up: FLAT + 0.002,
    hue: BAY,
    worn: 0.5,
  });
  for (let s = 1.6; s < 15; s += 0.92) {
    const [a, b] = [level(NORTH, s + 1.7) + 0.1, level(NORTH_KERB, s) - 0.05];
    g.stroke([on(s, b), on(s + 1.7, a)], 0.2, "yellow", "zigzag", {
      up: FLAT,
      hue: BAY,
      worn: 0.65,
    });
  }
  g.lid(on(1.3, 2.9), 0.42, FLAT + 0.012);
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
  bay(NORTH, NORTH_KERB, 24, 50);
  bay(NORTH, WEST_KERB, 153, 185);
  bay(NORTH, WEST_KERB, 212.4, 225);
  bay(NORTH, WEST_KERB, 245, 321);
  bay(NORTH, WEST_KERB, 337.6, 402);
  bay(SOUTH, SOUTH_KERB, 49.8, 119);
  bay(SOUTH, SOUTH_KERB, 122.2, 222);
  bay(SOUTH, SOUTH_KERB, 244, 257);
  bay(SOUTH, SOUTH_KERB, 278.5, 315);
  bay(SOUTH, SOUTH_KERB, 337.3, 376);
  // One bay that is kept free, crossed with yellow.
  {
    const look = { up: FLAT, hue: BAY, worn: 0.5 } as const;
    const [a, b] = [198.6, 207.2];
    const [lo, hi] = [level(NORTH, 203) + 0.12, level(WEST_KERB, 203) - 0.14];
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
  for (const s of [283.7, 377])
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
  const [a, b] = [230, 236.4];
  for (let n = level(SOUTH, 233) + 0.5; n < level(NORTH, 233) - 0.3; n += 1.05)
    g.stroke([on(a, n), on(b, n)], 0.52, "white", "asphalt", {
      up: ROAD,
      worn: 0.35,
    });
  const look = { up: ROAD + 0.013, paint: "yellow", worn: 0.35 } as const;
  for (let n = level(SOUTH, 233) + 0.75; n < level(NORTH, 233) - 0.4; n += 1.5)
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
    [123, 6.6, 1, 0.8],
    [256, 8.6, 0.7, 0.5],
    [295.8, 7.4, 0.9, 0.7],
    [309.1, 7.2, 0.9, 0.6],
    [332.8, 6.7, 2.2, 1.7],
    [349.2, 7.7, 0.7, 0.4],
    [354.4, 8.2, 0.7, 0.4],
    [229.9, -6.7, 0.9, 0.7],
    [290.6, -8.2, 1, 0.8],
  ])
    g.cover(to(at(s, n)), [long, wide], way(s), WALK, 0.12);
  // Round lid in a patch of rough concrete.
  g.lay(
    [
      [207.4, 8.6],
      [209.6, 8.5],
      [209.8, 10],
      [207.6, 10.2],
    ].map(([s, n]) => to(at(s, n))),
    "concrete",
    { up: WALK + 0.008, along: way(208), worn: 0.9, hue: "#7d7a74" },
  );
  g.lid(to(at(208.6, 9.3)), 0.36, WALK + 0.014);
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
        [-794.35, 1048.4],
        [-793.05, 1048.4],
        [-793.7, 1036],
        [-795, 1036],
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
