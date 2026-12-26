// The ground of Nasaq Street, the roundabout and Al Seba Street in Dubai Marina
// up to the fence of Al Rahim Mosque: asphalt, bays of grey blocks, red-brown
// bricks, kerbs and paint, after photographs from the street, December 2026. Its
// edges are in nasaq-plan.ts.
import * as THREE from "three";
import type { Point } from "./kit";
import { count, long, off, walk } from "./nasaq-kit";
import {
  BED,
  BLOCK,
  CORE,
  CORNER,
  COURT,
  DRIVE,
  DRIVES,
  edge,
  entry,
  even,
  FAR,
  MOSQUE,
  NORTH,
  PARK,
  PEARL,
  pearl,
  rightward,
  ring,
  SEBA,
  SIDE,
  SOUTH,
  turned,
  west,
  YARD,
} from "./nasaq-plan";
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

/** Bricks of the pavements: dull rose under dust, wine-red ones before the mosque. */
const BRICK: Look = { worn: 0.55, hue: "#776863" };
const WINE: Look = { worn: 0.55, hue: "#6f5a58" };
const GREY: Look = { worn: 0.8, hue: "#827c74" };
/** The same by Jannah Place, greyer. */
const SOUTH_BRICK: Look = { worn: 0.28, hue: "#7c6c65" };
const EDGE = "#697069";

export function streets(to: (p: Point) => Point, middle: Point) {
  const g = new Pavement((x, z) => walk([x + middle[0], z + middle[1]]));
  const line = (list: Point[]) => list.map(to);
  /**
   * A large flat piece in triangles of at most 13 m: the terrain below it is not
   * level, and one that spans the whole street would cover its paint.
   */
  const sheet = (
    ring: Point[],
    laid: Laid,
    look: Look & { along?: number; holes?: Point[][] },
  ) => {
    const { holes = [], ...rest } = look;
    const all = [ring, ...holes].map(line);
    const [outer, ...inner] = all.map((r) =>
      r.map(([x, z]) => new THREE.Vector2(x, z)),
    );
    const spots = all.flat();
    const put = (a: Point, b: Point, c: Point) => {
      const sides = [long(a, b), long(b, c), long(c, a)];
      const most = Math.max(...sides);
      if (most <= 13) {
        g.lay([a, b, c], laid, rest);
        return;
      }
      const half = (p: Point, q: Point): Point => [
        (p[0] + q[0]) / 2,
        (p[1] + q[1]) / 2,
      ];
      const k = sides.indexOf(most);
      const [p, q, r] = k === 0 ? [a, b, c] : k === 1 ? [b, c, a] : [c, a, b];
      const m = half(p, q);
      put(p, m, r);
      put(m, q, r);
    };
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(outer, inner))
      put(spots[i], spots[j], spots[k]);
  };
  /** Paving between two lines, whichever of them lies to the right. */
  const fill = (a: Point[], b: Point[], laid: Laid, look: Look, n = 34) => {
    const [p, q] = [even(a, n), even(b, n)];
    if (rightward(p, q)) g.between(line(p), line(q), laid, look);
    else g.between(line(q), line(p), laid, look);
  };
  /** A pavement: bricks, a row of green-grey blocks along the kerb, the kerb. */
  const walkway = (
    [kerb, wall]: [Point[], Point[]],
    look: Look,
    blocks = 0,
    laid: Laid | null = "across",
    rim: Point = [0.15, 0.4],
  ) => {
    const n = Math.max(Math.round(kerb.length * 0.75), 30);
    if (laid) fill(kerb, wall, laid, look, n);
    let p = even(kerb, n);
    if (!rightward(p, even(wall, n))) p = [...p].reverse();
    g.kerb(line(p), { up: ROAD });
    g.strip(line(p), "border", rim, { up: 0.012, hue: EDGE });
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
  sheet(
    [
      ...under(...PEARL),
      ...under(...PARK),
      ...under(...MOSQUE).reverse(),
      ...under(...FAR).reverse(),
      ...under(...CORNER).reverse(),
      ...under(...SIDE).reverse(),
      ...under(...BED).reverse(),
    ],
    "asphalt",
    { up: ROAD, along: 0.8 },
  );
  // The drive through the gate house, and the court with its grey blocks.
  sheet(DRIVE, "asphalt", { up: ROAD - 0.004, along: 2.4 });
  sheet(COURT, "zigzag", {
    up: BAY,
    along: 0.9,
    worn: 0.6,
    hue: "#8b8781",
  });

  walkway(PEARL, BRICK);
  // Round the bend before Orra Marina the courses lie across each of both legs, and
  // turn where one leg ends; before the shop they follow the kerb.
  walkway(BED, BRICK, 0, null);
  const [edge0, wall0] = BED;
  const past = (list: Point[], x: number) => list.findIndex((p) => p[0] < x);
  const [i0, i1] = [past(edge0, -570), past(edge0, -621.5)];
  const [j0, j1] = [past(wall0, -570), past(wall0, -620.5)];
  fill(edge0.slice(0, i0 + 1), wall0.slice(0, j0 + 1), "across", BRICK);
  for (const [i, k, j, l, along] of [
    [i0, i1 + 1, j0, j1 + 1, 0.75],
    [i1, edge0.length, j1, wall0.length, 2.3],
  ])
    sheet([...edge0.slice(i, k), ...wall0.slice(j, l).reverse()], "across", {
      ...BRICK,
      along,
    });
  // Before Jannah Place the courses run along the street, all in one direction.
  for (const both of [FAR, CORNER]) {
    walkway(both, SOUTH_BRICK, 0, null, [0.15, 0.62]);
    sheet([...both[0], ...[...both[1]].reverse()], "clay", {
      ...SOUTH_BRICK,
      along: 0.759,
    });
  }
  walkway(SIDE, BRICK);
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

  // Round Westside Marina: bricks outside its garden wall, blocks in its yard. Both
  // drives cut into them: a flat kerb, a ramp of concrete, the way to the gate.
  const cuts = DRIVES.map((both) => both.map(edge));
  const bricks = BLOCK.flatMap((p): Point[] => {
    for (const [i, [a, b]] of cuts.entries()) {
      const [from, end] = DRIVES[i];
      if (long(p, a) < 0.05) return [p, entry(from + 0.5, 0.3)];
      if (long(p, b) < 0.05) return [entry(end - 0.5, 0.3), p];
    }
    return [p];
  });
  sheet(bricks, "across", {
    ...BRICK,
    along: 0.75,
    holes: [[...YARD].reverse()],
  });
  sheet(YARD, "zigzag", {
    up: 0.02,
    along: 0.72,
    worn: 0.6,
    hue: "#9c8d7a",
  });
  const whole = [...BLOCK, BLOCK[0]];
  let from = 0;
  for (const [a, b] of cuts) {
    const [i, j] = [a, b].map((q) => whole.findIndex((p) => long(p, q) < 0.05));
    const piece = whole.slice(from, i + 1);
    g.kerb(line(piece), { up: ROAD });
    g.strip(line(piece), "border", [0.15, 0.4], { up: 0.012, hue: EDGE });
    g.kerb(line([whole[i], whole[j]]), { up: ROAD, high: 0.035 });
    from = j;
  }
  g.kerb(line(whole.slice(from)), { up: ROAD });
  g.strip(line(whole.slice(from)), "border", [0.15, 0.4], {
    up: 0.012,
    hue: EDGE,
  });
  for (const [a, b] of DRIVES) {
    const slope = (list: Point[], up: number[]) => {
      const spots = list.map(to);
      return (x: number, z: number) => {
        const k = spots.reduce(
          (m, p, i) => (long(p, [x, z]) < long(spots[m], [x, z]) ? i : m),
          0,
        );
        return up[k];
      };
    };
    const ramp = [
      entry(a, 1.75),
      entry(b, 1.75),
      entry(b - 0.35, 0.9),
      entry(a + 0.35, 0.9),
    ];
    const look = { along: 0.72, worn: 0.7, hue: "#8f8a80" };
    g.lay(line(ramp), "concrete", {
      ...look,
      up: slope(ramp, [ROAD + 0.036, ROAD + 0.036, 0.004, 0.004]),
    });
    g.lay(
      line([
        entry(a + 0.35, 0.9),
        entry(b - 0.35, 0.9),
        entry(b - 0.5, 0.3),
        entry(b - 0.6, -0.4),
        entry(a + 0.6, -0.4),
        entry(a + 0.5, 0.3),
      ]),
      "concrete",
      { ...look, up: slope([entry(a, 0.9), entry(a, -0.4)], [0.004, 0.024]) },
    );
  }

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
      [-618.6, 931],
      [-614.4, 934.2],
      [-618, 936.6],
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
      [-583.4, 893.1],
      [-597.2, 880.9],
      [-610.8, 867.9],
      [-626.4, 853.6],
    ],
    6.4,
    1.9,
  );
  dashes([
    [-643.7, 905.3],
    [-621.3, 925.1],
  ]);
  dashes([
    [-645, 986.2],
    [-663.6, 1002.7],
    [-680.5, 1015.8],
    [-692.4, 1024.2],
    [-709.3, 1033.3],
    [-724, 1040],
  ]);
  // The wedge at the northern bend: two yellow lines and white bars between them,
  // which meet in one line down the middle of the western side.
  const outer = smooth(
    [
      [-628.5, 851.7],
      [-631, 849.6],
      [-633.3, 848.4],
      [-635.3, 848.2],
      [-637.4, 848.9],
      [-639.2, 850],
      [-640.9, 851.8],
      [-642.3, 853.9],
      [-645.6, 858],
      [-650.4, 864],
      [-656.4, 871],
      [-659.6, 875],
      [-661.6, 877.7],
      [-662.6, 880.4],
      [-662.6, 882.8],
      [-662.2, 885.2],
      [-660.8, 888.3],
      [-659.1, 891.5],
      [-657.5, 893.6],
      [-655.1, 895.6],
      [-650.0, 900.1],
      [-646.7, 902.9],
    ],
    1,
  );
  // A second line inside the western corner.
  paint(
    smooth(
      [
        [-657.4, 872.3],
        [-659.6, 875.6],
        [-660.9, 878],
        [-661.6, 880.3],
        [-661.6, 882.7],
        [-661.1, 885],
        [-659.7, 888.4],
        [-657.7, 892.2],
        [-657.3, 893.4],
      ],
      1,
    ),
    0.13,
    "yellow",
  );
  // Broken lines where the lanes from the court of Stella Maris give way.
  for (const [a, b, n] of [
    [[-665.2, 878], [-664.7, 891.6], 9],
    [[-667, 882.6], [-666.6, 890.8], 5],
  ] as [Point, Point, number][])
    for (const i of count(0, n - 1)) {
      const l = long(a, b) / n;
      paint([off(a, b, i * l + 0.2), off(a, b, i * l + 1.05)], 0.24, "white");
    }
  const inner = smooth(
    [
      [-628.5, 851.8],
      [-631.3, 850.4],
      [-633.6, 849.8],
      [-635.6, 849.9],
      [-637.6, 850.5],
      [-639.8, 851.6],
      [-641.4, 852.7],
      [-642.3, 853.9],
    ],
    1,
  );
  paint(outer, 0.13, "yellow");
  paint(inner, 0.13, "yellow");
  const wedge = outer.slice(
    0,
    outer.findIndex(([x]) => x < -642.2),
  );
  const [a, b] = [even(inner, 16), even(wedge, 16)];
  for (const i of count(1, 14)) {
    const [p, q] = [a[i], b[i + 1]];
    const l = long(p, q);
    if (l > 0.5) paint([off(p, q, 0.14), off(p, q, l - 0.14)], 0.22, "white");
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
    [[-624.0, 929.9], 0.77],
    [[-627.2, 927.0], 0.77],
    [[-631.0, 923.8], 0.77],
    [[-676, 1003], 0.7],
    [pearl(19, 9), 2.3],
  ] as [Point, number][])
    g.cover(to(p), [1.5, 1], turn, 0);
  return g.build();
}
