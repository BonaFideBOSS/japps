// Pavements, islands, kerbs and paint round the junction of Al Marsa and Al
// Sayorah Street. They lie a finger above those of the map and hide them; the
// asphalt stays the map's. After photographs from the street, December 2026.
import { grow } from "./coat";
import type { Point } from "./kit";
import { RING_A } from "./marsa-central";
import { RING as DIAMOND } from "./marsa-diamond";
import {
  AREAS,
  BACK,
  BANDS,
  CAR_PARK,
  ON_ISLES,
  RED_FIELDS,
  TRACK,
  YARD,
} from "./marsa-ground-data";
import { lie, long, part } from "./marsa-line";
import { beside, dense, type Laid, Pavement, smooth } from "./street-ground";

/** Asphalt of the map, seen from the top of the paving. */
const ROAD = -0.185;
/** What lies on the paving, and on that. */
const [ON, OVER, TOP] = [0.014, 0.028, 0.042];

const RED = "#6a5d5a";
const BROWN = "#67615f";
const GREY = "#7a7f81";
const STONE = "#474d50";

/** Feet of the red posts on the line that parts the two lanes past the island. */
export const POSTS: Point[] = [
  [-421.5, 929.2],
  [-423.1, 929],
  [-424.7, 928.75],
  [-426.4, 928.4],
  [-427.9, 927.9],
  [-429.5, 927.3],
  [-430.9, 926.7],
  [-432.4, 926],
  [-433.9, 925.3],
  [-435.2, 924.4],
  [-436.5, 923.6],
  [-438, 922.6],
  [-439.3, 921.7],
  [-441.2, 920.4],
];

/** Direction of a street from a to b, as the paving counts it. */
const way = (a: Point, b: Point) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const MARSA = way([-336.2, 830.3], [-371.6, 871]);
const SAYORAH = way([-450.1, 890.1], [-423, 912.7]);

/**
 * Edge of an area: kerb, a row of grey blocks, bricks that follow it. Islands
 * have black and white stones a step high; along the pavements they lie almost
 * level with the bricks, every second one painted white.
 */
function edge(
  g: Pavement,
  kerbs: Point[][],
  hue: string,
  { follow = 2.4, laid = "clay" as Laid, island = false } = {},
) {
  for (const kerb of kerbs) {
    if (long(kerb) < 1) continue;
    const line = dense(kerb, 1.2);
    g.kerb(line, {
      up: ROAD,
      high: 0.2,
      laid: island ? "painted" : "kerb",
      hue: island ? undefined : "#85827c",
      worn: 0.7,
    });
    if (!island)
      for (let d = 0.2; d + 1 < long(line); d += 2)
        g.stroke(
          beside(part(line, d, d + 0.98), 0.075),
          0.145,
          "white",
          "kerb",
          { up: 0.016, worn: 0.6 },
        );
    g.strip(line, "border", [0.15, 0.36], { up: ON, hue: GREY, worn: 0.6 });
    if (follow)
      g.strip(line, laid, [0.36, 0.36 + follow], { up: ON, hue, worn: 0.6 });
  }
}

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

/**
 * Forecourt of Marina Diamond 2: fields of small tiles, sand and pale grey by
 * turns, in bands of granite; squares of three stones where the bands meet.
 */
function forecourt(g: Pavement) {
  const [, , c, d] = DIAMOND;
  const l = Math.hypot(d[0] - c[0], d[1] - c[1]);
  const [ux, uz] = [(d[0] - c[0]) / l, (d[1] - c[1]) / l];
  // x along the front from the east corner, z out from it, under the house below 0.
  const at = (x: number, z: number): Point => [
    c[0] + ux * x - uz * z,
    c[1] + uz * x + ux * z,
  ];
  const along = Math.atan2(uz, ux);
  const field = (
    [x0, x1]: Point,
    [z0, z1]: Point,
    laid: Laid,
    hue: string,
    up: number,
    worn = 0.5,
  ) =>
    g.lay([at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)], laid, {
      along,
      from: at(x0, z0),
      hue,
      up,
      worn,
    });
  field([-1, 48.5], [-4.6, 3], "tiles", STONE, ON, 0.95);
  const squares = (x: number, z: number, [n, k]: Point, s: number) => {
    for (let i = 0; i < n * k; i++) {
      const [p, q] = [i % n, Math.floor(i / n)];
      const hue = ["#2c2c2f", "#75574f", "#7f8385"][(p + q * 2) % 3];
      field(
        [x + p * s, x + p * s + s],
        [z + q * s, z + q * s + s],
        "tiles",
        hue,
        TOP,
        0.2,
      );
    }
  };
  for (let i = 0; i < 9; i++) {
    const [a, b] = [0.2 + i * 5.3, 4.6 + i * 5.3];
    const sand = i % 2 === 0;
    // The steps and the slope of the entrance stand in the inner row.
    if (a < 15 || a > 27)
      field([a, b], [-4.4, -1.9], "mosaic", sand ? "#b4b5b0" : "#c0a873", OVER);
    field([a, b], [-1, 2.1], "mosaic", sand ? "#c0a873" : "#b4b5b0", OVER);
    if (!sand) squares((a + b) / 2 - 0.45, 0.25, [3, 2], 0.3);
    squares(b, 2.1, [2, 2], 0.45);
  }
}

/** Polished dark granite before the shops of Central 1 Dubai. */
function shopStrip(g: Pavement) {
  const [e, , w, s, t] = RING_A;
  const out = grow([w, s, t, e], 0);
  const front: Point[] = [
    [w[0] - 3.2, w[1] + 3.8],
    [-438.4, 907.2],
    [-424.6, 917],
    [-408, 915.4],
    [-393.8, 899.6],
  ];
  g.lay([...front, out[3], out[2], out[1], out[0]], "tiles", {
    along: SAYORAH,
    hue: STONE,
    up: ON,
    worn: 1,
  });
}

/** All of it, in the plan of the Marina. */
export function junctionGround() {
  const g = new Pavement(lie);
  const { marsa, central, diamond, island, tip } = AREAS;
  const field = (
    { paved }: { paved: Point[][] },
    laid: Laid,
    along: number,
    hue: string,
  ) => {
    for (const ring of paved) g.lay(ring, laid, { along, hue, worn: 0.6 });
  };
  field(marsa, "clay", MARSA, RED);
  field(central, "clay", SAYORAH, RED);
  field(diamond, "bricks", SAYORAH, BROWN);
  field(island, "clay", MARSA, RED);
  field(tip, "concrete", SAYORAH, "#b9b6ae");
  edge(g, marsa.kerbs, RED);
  edge(g, central.kerbs, RED);
  edge(g, diamond.kerbs, BROWN, { laid: "bricks" });
  edge(g, island.kerbs, RED, { follow: 0, island: true });
  edge(g, tip.kerbs, RED, { follow: 0, island: true });
  for (const ring of [...CAR_PARK, ...YARD, ...BACK])
    g.lay(ring, "asphalt", { up: -0.03, along: SAYORAH, worn: 0.9 });
  bays(g, [-508.5, 942], [-501.5, 924], 6);
  bays(g, [-550.5, 960], [-508, 911], 24);
  bays(g, [-521, 942.5], [-487, 974.6], 18);
  corner(g);
  outletSide(g);
  narrow(g);
  shopStrip(g);
  forecourt(g);
  lawns(g);
  paint(g);
  covers(g);
  return g.build();
}

/** White lines of parking bays, five metres deep, to the right of a line. */
function bays(g: Pavement, a: Point, b: Point, n: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  for (let i = 0; i <= n; i++) {
    const [x, z] = [a[0] + (ux * l * i) / n, a[1] + (uz * l * i) / n];
    g.stroke(
      [
        [x, z],
        [x - uz * 5, z + ux * 5],
      ],
      0.1,
      "white",
      "asphalt",
      {
        up: -0.022,
        worn: 0.6,
      },
    );
  }
}

/** Pale tiles round the free pillar at the corner of Marina Diamond 2. */
function corner(g: Pavement) {
  const [, b, c] = DIAMOND;
  const l = Math.hypot(b[0] - c[0], b[1] - c[1]);
  const [ux, uz] = [(b[0] - c[0]) / l, (b[1] - c[1]) / l];
  // x along the side of the house from the corner, z away from it.
  const at = (x: number, z: number): Point => [
    c[0] + ux * x + uz * z,
    c[1] + uz * x - ux * z,
  ];
  const along = Math.atan2(uz, ux);
  const field = (
    [x0, x1]: Point,
    [z0, z1]: Point,
    laid: Laid,
    hue: string,
    up: number,
  ) =>
    g.lay([at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)], laid, {
      along,
      from: at(x0, z0),
      hue,
      up,
      worn: 0.45,
    });
  field([-0.6, 9.6], [-0.4, 3.4], "tiles", STONE, 0.01);
  field([0.4, 4.6], [0, 2.7], "mosaic", "#b9bab5", 0.024);
  field([5.4, 9.2], [0, 2.7], "mosaic", "#b9bab5", 0.024);
  for (let i = 0; i < 6; i++) {
    const [p, q] = [i % 3, Math.floor(i / 3)];
    const hue = ["#2c2c2f", "#75574f", "#7f8385"][(p + q * 2) % 3];
    field(
      [2 + p * 0.4, 2.4 + p * 0.4],
      [0.9 + q * 0.4, 1.3 + q * 0.4],
      "tiles",
      hue,
      0.038,
    );
  }
}

/** Before the outlet: the kerb of the nose where the bays begin, hatched paint. */
function outletSide(g: Pavement) {
  const kerb = dense(AREAS.central.kerbs[0], 0.8);
  const nose = kerb.filter(([x, z]) => Math.hypot(x + 463, z - 894) < 5.5);
  g.kerb(beside(nose, -0.012), {
    up: ROAD,
    high: 0.212,
    laid: "painted",
    worn: 0.7,
  });
  // Between the narrow island and the kerb of the tram the lanes part.
  const [tip, end]: Point[] = [
    [-467.9, 913],
    [-483.4, 898.9],
  ];
  const side = beside(dense(AREAS.tramWest.kerbs[1], 1.5), -0.35);
  const by = side.filter(([x]) => x < -469 && x > -483);
  const paint = { up: ROAD, worn: 0.5 };
  g.stroke([tip, end], 0.15, "yellow", "asphalt", paint);
  for (const [x, z] of by) {
    const t = Math.min(Math.max((tip[0] - x) / (tip[0] - end[0]), 0), 1);
    const to: Point = [
      tip[0] + (end[0] - tip[0]) * t + 0.9,
      tip[1] + (end[1] - tip[1]) * t + 0.8,
    ];
    if (Math.hypot(to[0] - x, to[1] - z) > 0.6)
      g.stroke([[x, z], to], 0.2, "white", "asphalt", paint);
  }
}

/** The narrow island before Marina Diamond 2, under the mesh fence. */
const NARROW: Point[] = [
  [-467.3, 913.4],
  [-458.9, 920.6],
  [-454.2, 925],
  [-449.8, 929.9],
  [-446.9, 933.4],
  [-447.3, 933.9],
  [-449, 931.9],
  [-451.4, 929.4],
  [-456.4, 924.7],
  [-461.3, 920.2],
  [-467.4, 913.9],
];
function narrow(g: Pavement) {
  // A hand broader than on the map, so that the bricks show beside the kerbs.
  const [cx, cz] = [-457, 923.4];
  const ring = NARROW.map(([x, z]): Point => {
    const d = (x - cx) * 0.7 - (z - cz) * 0.71;
    return [x + Math.sign(d) * 0.2, z - Math.sign(d) * 0.2];
  });
  g.lay(ring, "clay", { along: SAYORAH, hue: RED, worn: 0.5, up: 0.004 });
  g.kerb(dense([...ring, ring[0]], 1), {
    up: ROAD,
    high: 0.2,
    laid: "painted",
    worn: 0.6,
  });
}

/** Lawns of low succulents: two in the big island, one beside the track. */
function lawns(g: Pavement) {
  for (const ring of [
    [
      [-419.4, 932.4],
      [-417.5, 932.1],
      [-415.6, 932.3],
      [-414.9, 933.2],
      [-417, 937.4],
      [-419, 939.8],
      [-420.6, 938.6],
      [-419.8, 935],
    ],
    [
      [-412.4, 931.7],
      [-411.4, 931.4],
      [-411.6, 932.2],
      [-416.4, 938.2],
      [-416.6, 937],
      [-413.7, 933.4],
    ],
    [
      [-438.7, 943.9],
      [-434.6, 945],
      [-429.6, 943.8],
      [-424.4, 941],
      [-422, 942.6],
      [-437.6, 961.2],
      [-438.2, 957],
      [-438.2, 950],
    ],
    [
      [-444.2, 925.1],
      [-439.2, 928.4],
      [-435.9, 930.2],
      [-432.2, 932.1],
      [-433.4, 932.9],
      [-438.6, 930.7],
      [-443.2, 926.6],
    ],
  ] as Point[][])
    g.lay(smooth([...ring, ring[0]], 0.7).slice(1), "succulents", {
      up: OVER,
      worn: 0.7,
    });
}

/** Shaft covers in frames of concrete. */
function covers(g: Pavement) {
  g.cover([-429, 916.6], [1.9, 1.5], SAYORAH, ON, 0.22);
  g.cover([-411.6, 914.6], [1.2, 1.2], SAYORAH, ON, 0.16);
  g.cover([-378.2, 884.4], [1.8, 1.4], MARSA, ON, 0.2);
  g.lid([-432.6, 917.6], 0.42, ON);
  g.lid([-462.6, 921.8], 0.42, ON);
}

/** Yellow edge lines, hatching, crossings, crossed boxes and the red field. */
function paint(g: Pavement) {
  const kerb = dense(AREAS.diamond.kerbs[0], 1.5);
  const l = long(kerb);
  const near = part(kerb, 14, l - 14);
  g.stroke(beside(near, -4.1), 0.15, "yellow", "asphalt", { up: ROAD });
  // White bars between the yellow line and the kerb of the narrow island.
  const [a, b] = [beside(near, -4.25), beside(near, -5.3)];
  const all = long(near);
  for (let d = 1; d < all - 1; d += 1.05) {
    const [p, q] = [part(a, d, d + 0.01)[0], part(b, d + 0.5, d + 0.51)[0]];
    if (p && q) g.stroke([p, q], 0.15, "white", "asphalt", { up: ROAD });
  }
  // The line under the red posts, and on round the big island.
  g.stroke(POSTS.slice(0, 4), 0.15, "yellow", "asphalt", { up: ROAD });
  bay(g);
  g.stroke(
    [
      [-410, 929.5],
      [-412.5, 929.95],
      [-415.8, 930.1],
      [-419.2, 929.8],
      POSTS[0],
    ],
    0.14,
    "yellow",
    "asphalt",
    { up: ROAD },
  );
  g.stroke(
    [
      [-423.2, 937.6],
      [-422.9, 934],
      [-423.3, 931.7],
      [-424, 930.4],
      [-424.8, 929.4],
      POSTS[3],
    ],
    0.14,
    "yellow",
    "asphalt",
    { up: ROAD },
  );
  // Crossings: Al Raiha Street, and from the pavement to the big island.
  zebra(g, [-386.6, 887.9], [-389.2, 892.6], 2.6);
  // Give way at the mouth of the side street.
  for (let k = 0; k < 7; k++)
    g.stroke(
      [
        [-382.3 + k * 0.33, 895.8 - k * 1.07],
        [-382.05 + k * 0.33, 895 - k * 1.07],
      ],
      0.3,
      "white",
      "asphalt",
      { up: ROAD, worn: 0.4 },
    );
  turnRight(g, [-393.9, 913.7], [-0.64, 0.77]);
  turnRight(g, [-402.6, 921.8], [-0.83, 0.55]);
  zebra(g, [-412.8, 925.5], [-412.8, 930.1], 2.8);
  zebra(g, [-445.4, 953.9], [-439.6, 953.7], 3);
  for (const ring of RED_FIELDS)
    g.lay(ring, "asphalt", { up: ROAD + 0.022, hue: "#8e3b3f", worn: 0.8 });
  crossed(g);
  arrow(g);
  for (const ring of BANDS)
    g.lay(ring, "asphalt", { hue: "#8e3b3f", worn: 0.8 });
  rails(g, TRACK, ROAD + 0.034);
  for (const line of ON_ISLES) rails(g, line, 0.014);
}

/** Lines of the turning lane past the posts, and the bay behind the bulge. */
function bay(g: Pavement) {
  const white = { up: ROAD, worn: 0.4 };
  g.stroke(
    [...POSTS.slice(3), [-443, 918.9], [-446.2, 916.1], [-452, 911.1]],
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
      [-435.2, 919.2],
      [-436, 918.6],
    ],
    [
      [-436.9, 917.95],
      [-437.7, 917.35],
    ],
    [
      [-438.6, 916.7],
      [-439.4, 916.1],
    ],
    [
      [-440.3, 915.4],
      [-441.1, 914.8],
    ],
    [
      [-442, 914.1],
      [-442.8, 913.5],
    ],
  ] as [Point, Point][])
    g.stroke([a, b], 0.13, "white", "asphalt", white);
  // Asphalt where the map has none: in the bay, and at the western tip of the island.
  for (const ring of [
    [
      [-432.6, 920.8],
      [-433.2, 917],
      [-436, 915.2],
      [-438.5, 913.3],
      [-440.2, 912.6],
      [-442.9, 912.7],
      [-445.4, 912.1],
      [-446.4, 913.6],
      [-440.6, 919],
      [-436, 922],
    ],
    [
      [-419.5, 930],
      [-423.6, 929.2],
      [-425, 930.2],
      [-423.4, 936.6],
      [-424.2, 939.6],
      [-420.6, 938],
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
function turnRight(g: Pavement, p: Point, [dx, dz]: Point) {
  const [rx, rz] = [-dz, dx];
  // s along the lane, t to the right of who drives.
  const at = (s: number, t: number): Point => [
    p[0] + dx * s + rx * t,
    p[1] + dz * s + rz * t,
  ];
  const look = { up: ROAD + 0.004, paint: "white" as const, worn: 0.45 };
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

/** Arrow ahead and to the left on the lane before Marina Diamond 2. */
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
  // s along the lane, t to the left of who drives.
  const at = (s: number, t: number): Point => [
    p[0] + ux * s + uz * t,
    p[1] + uz * s - ux * t,
  ];
  const paint = { up: ROAD + 0.04, paint: "white" as const, worn: 0.4 };
  g.lay(
    [at(0, -0.09), at(3.4, -0.09), at(3.4, 0.09), at(0, 0.09)],
    "asphalt",
    paint,
  );
  g.lay([at(3.4, -0.45), at(5, 0), at(3.4, 0.45)], "asphalt", paint);
  g.lay(
    [
      at(1.5, 0.09),
      at(2.3, 0.75),
      at(1.9, 0.95),
      at(3.3, 1.45),
      at(3, 0.35),
      at(2.6, 0.6),
      at(2, 0.09),
    ],
    "asphalt",
    paint,
  );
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

/** Crossed boxes on the lanes before the track; the word stands before them. */
function crossed(g: Pavement) {
  const edgeOf = part(AREAS.marsa.kerbs[1], 84, 117.4);
  const [p, q] = [edgeOf[0], edgeOf[edgeOf.length - 1]];
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const [ux, uz] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  // s metres before the corner of the pavement, t metres into the street.
  const at = (s: number, t: number): Point => [
    q[0] + ux * s + uz * t,
    q[1] + uz * s - ux * t,
  ];
  const look = { up: ROAD, worn: 0.5 };
  // An edge line beside the pavement, a crossed box on both lanes behind it.
  g.stroke([at(-24, 0.95), at(16.5, 0.95)], 0.14, "white", "asphalt", look);
  for (const t of [3, 6.4]) {
    word(g, (x, y) => at(8.6 + y * 2.6, t + 1.15 - x * 2.3), look);
    g.stroke(
      [at(15, t - 1.1), at(18.6, t + 1.1)],
      0.22,
      "white",
      "asphalt",
      look,
    );
    g.stroke(
      [at(15, t + 1.1), at(18.6, t - 1.1)],
      0.22,
      "white",
      "asphalt",
      look,
    );
  }
}
