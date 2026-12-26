import type { Point } from "./kit";
import { RING_A } from "./marsa-central";
import { RING as DIAMOND } from "./marsa-diamond";
import { AREAS, BACK, CAR_PARK, YARD } from "./marsa-ground-data";
import { lie, long, part } from "./marsa-line";
import { ROAD, roadPaint, SAYORAH } from "./marsa-paint";
import { beside, dense, type Laid, Pavement, smooth } from "./street-ground";

/** What lies on the paving, and on that. */
const [ON, OVER, TOP] = [0.014, 0.028, 0.042];

const RED = "#473d40";
/** The plum bricks are one tone nearly everywhere: little wear in their pattern. */
const EVEN = 0.16;
const BROWN = "#67615f";
const GREY = "#7a7f81";
const STONE = "#474d50";

/** Direction of a street from a to b, as the paving counts it. */
const way = (a: Point, b: Point) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const MARSA = way([-336.2, 830.3], [-371.6, 871]);

/**
 * Edge of an area: kerb, a row of grey blocks, bricks that follow it. Islands
 * have black and white stones a step high; along the pavements they lie almost
 * level with the bricks, every second one painted white.
 */
function edge(
  g: Pavement,
  kerbs: Point[][],
  hue: string,
  {
    follow = 2.4,
    laid = "plum" as Laid,
    island = false,
    painted = false,
    /** A row of grey blocks between kerb and bricks. */
    blocks = true,
  } = {},
) {
  for (const kerb of kerbs) {
    if (long(kerb) < 1) continue;
    const line = dense(kerb, 1.2);
    g.kerb(line, {
      up: ROAD,
      high: 0.2,
      laid: painted || island ? "painted" : "kerb",
      hue: painted || island ? undefined : "#85827c",
      worn: 0.7,
    });
    if (!painted && !island)
      for (let d = 0.2; d + 1 < long(line); d += 2)
        g.stroke(
          beside(part(line, d, d + 0.98), 0.075),
          0.145,
          "white",
          "kerb",
          { up: 0.016, worn: 0.6 },
        );
    const from = blocks ? 0.36 : 0.15;
    if (blocks)
      g.strip(line, "border", [0.15, 0.36], { up: ON, hue: GREY, worn: 0.6 });
    if (follow)
      g.strip(line, laid, [from, from + follow], {
        up: ON,
        hue,
        worn: laid === "plum" ? EVEN : 0.6,
      });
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
  const [, , w, s] = RING_A;
  g.lay([[-452.2, 892.6], [-425.1, 915.2], s, w], "tiles", {
    along: SAYORAH,
    hue: "#4d4a48",
    up: ON,
    worn: 0.3,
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
    for (const ring of paved)
      g.lay(ring, laid, { along, hue, worn: laid === "plum" ? EVEN : 0.6 });
  };
  field(marsa, "plum", MARSA, RED);
  field(central, "plum", SAYORAH, RED);
  field(diamond, "bricks", SAYORAH, BROWN);
  field(island, "plum", MARSA, RED);
  field(tip, "concrete", SAYORAH, "#a09e97");
  edge(g, marsa.kerbs, RED, { blocks: false });
  // White along the lane; black and white from the tip on along the side street.
  const round = central.kerbs[0];
  const turn = round.reduce(
    (best, [x, z], i) =>
      Math.hypot(x + 384.8, z - 897.5) <
      Math.hypot(round[best][0] + 384.8, round[best][1] - 897.5)
        ? i
        : best,
    0,
  );
  const [first, rest] = [round.slice(0, turn + 1), round.slice(turn)];
  // Kerbs run with the paving on their right: of the two the side street's is that
  // which lies further north.
  const north = (line: Point[]) =>
    line.reduce((sum, [, z]) => sum + z, 0) / line.length;
  const [side, lane] =
    north(first) < north(rest) ? [first, rest] : [rest, first];
  edge(g, [side], RED, { painted: true });
  edge(g, [lane, ...central.kerbs.slice(1)], RED);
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
  roadPaint(g);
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
    [-467.5, 912.8],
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
  [-466.93, 912.32],
  [-463.14, 915.59],
  [-458.65, 919.57],
  [-454.27, 923.67],
  [-451.5, 926.58],
  [-449.52, 928.88],
  [-448.27, 930.49],
  [-447.31, 931.82],
  [-447.69, 932.26],
  [-448.61, 930.88],
  [-449.94, 929.36],
  [-452.04, 927.21],
  [-454.96, 924.47],
  [-459.45, 920.49],
  [-463.94, 916.5],
  [-467.6, 913.09],
];
function narrow(g: Pavement) {
  // A hand broader than on the map, so that the bricks show beside the kerbs.
  const [cx, cz] = [-457, 922.2];
  const ring = NARROW.map(([x, z]): Point => {
    const d = (x - cx) * 0.7 - (z - cz) * 0.71;
    return [x + Math.sign(d) * 0.2, z - Math.sign(d) * 0.2];
  });
  g.lay(ring, "plum", { along: SAYORAH, hue: RED, worn: EVEN, up: 0.004 });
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
      [-418.7, 929.2],
      [-416.9, 929],
      [-415, 929.2],
      [-414.3, 930.2],
      [-415.9, 934.6],
      [-417.4, 937.2],
      [-418.3, 936.6],
      [-418.5, 933],
      [-418.7, 930.6],
    ],
    [
      [-411.9, 928.5],
      [-410.9, 928.1],
      [-411.1, 928.9],
      [-415.6, 935.1],
      [-415.9, 933.9],
      [-413.1, 930.2],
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
      [-438.8, 926.6],
      [-435.9, 928.2],
      [-432.6, 929.8],
      [-430.5, 930.7],
      [-429.1, 931.5],
      [-429.9, 932.4],
      [-431.6, 931.3],
      [-433.5, 930.4],
      [-435.7, 929],
      [-438, 927.4],
    ],
  ] as Point[][])
    g.lay(smooth([...ring, ring[0]], 0.7).slice(1), "succulents", {
      hue: "#3d4527",
      up: OVER,
      worn: 0.7,
    });
}

/** Shaft covers in frames of concrete. */
function covers(g: Pavement) {
  // A steel grid in a frame of dirty concrete.
  const [c, s] = [Math.cos(SAYORAH), Math.sin(SAYORAH)];
  const grid = (a: number, b: number): Point[] =>
    [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].map(([p, q]): Point => [-429.1 + p * c - q * s, 914.1 + p * s + q * c]);
  const look = { along: SAYORAH, from: [-429.1, 914.1] as Point };
  g.lay(grid(1, 0.8), "concrete", { ...look, up: ON + 0.013, hue: "#5d6062" });
  g.lay(grid(0.78, 0.58), "cover", { ...look, up: ON + 0.026, hue: "#3f4142" });
  g.lid([-432.7, 915.2], 0.42, ON);
  g.lid([-462.6, 921.8], 0.42, ON);
}
