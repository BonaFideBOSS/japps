// The ground of Nasaq Street, the roundabout and Al Seba Street in Dubai Marina
// up to the fence of Al Rahim Mosque: asphalt, bays of grey blocks, red-brown
// bricks, kerbs and paint, after photographs from the street, December 2026. Its
// edges are in nasaq-plan.ts.
import type { Point } from "./kit";
import {
  BAY,
  BAYS,
  BRICK,
  EDGE,
  KERB,
  ROAD,
  SOUTH_BRICK,
  tools,
} from "./nasaq-ground-kit";
import { southern } from "./nasaq-ground-south";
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
  PARK,
  PEARL,
  pearl,
  rightward,
  ring,
  SIDE,
  turned,
  YARD,
} from "./nasaq-plan";
import { Pavement, smooth } from "./street-ground";

export function streets(to: (p: Point) => Point, middle: Point) {
  const g = new Pavement((x, z) => walk([x + middle[0], z + middle[1]]));
  const t = tools(g, to);
  const { line, sheet, fill, walkway, paint } = t;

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
  southern(t);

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
    g.kerb(line(piece), KERB);
    g.strip(line(piece), "border", [0.15, 0.5], { up: 0.012, hue: EDGE });
    g.kerb(line([whole[i], whole[j]]), { up: ROAD, high: 0.035 });
    from = j;
  }
  g.kerb(line(whole.slice(from)), KERB);
  g.strip(line(whole.slice(from)), "border", [0.15, 0.5], {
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
    g.kerb(line(list), KERB);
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
    { ...BAYS, up: BAY },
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
      [-34, 19.45],
      [-16, 19.4],
      [-4.7, 19.35],
      [3.6, 18.6],
    ]),
    0.13,
    "yellow",
  );
  for (const i of count(0, 8))
    paint(
      before([
        [-28.5 + i * 3.32, 14.1],
        [-28.3 + i * 3.32, 19.3],
      ]),
      0.17,
      "yellow",
    );
  paint(
    before([
      [11, 18.1],
      [15.4, 17.7],
    ]),
    0.12,
    "yellow",
  );
  // Ten short bars where Nasaq Street gives way, a line down its middle from there.
  for (const i of count(0, 9))
    paint(
      [
        off([-572.4, 896.9], [-578.6, 902.7], i * 0.83 + 0.2),
        off([-572.4, 896.9], [-578.6, 902.7], i * 0.83 + 0.7),
      ],
      0.26,
      "white",
    );
  paint(
    smooth([
      [-572.6, 896.8],
      [-577.6, 895],
      [-582.6, 892.2],
      [-586.5, 889.6],
    ]),
    0.13,
    "yellow",
  );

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
  // Its bars all lie in one direction, and tyres have worn them.
  const field = [...inner, ...[...wedge].reverse()];
  const [ux, uz] = [0.669, 0.743];
  for (const k of count(1, 17)) {
    // The line of this bar, where it enters the wedge and where it leaves it.
    const from: Point = [-629 - k * 0.77, 851 + k * 0.7 - 1.2];
    const cuts: number[] = [];
    field.forEach((p, n) => {
      const q = field[(n + 1) % field.length];
      const side = (r: Point) => (r[0] - from[0]) * uz - (r[1] - from[1]) * ux;
      const [s0, s1] = [side(p), side(q)];
      if (s0 < 0 === s1 < 0) return;
      const t = s0 / (s0 - s1);
      const at: Point = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      cuts.push((at[0] - from[0]) * ux + (at[1] - from[1]) * uz);
    });
    if (cuts.length < 2) continue;
    const [p, q] = [Math.min(...cuts) + 0.16, Math.max(...cuts) - 0.16];
    if (q - p < 0.4) continue;
    g.stroke(
      line([
        [from[0] + ux * p, from[1] + uz * p],
        [from[0] + ux * q, from[1] + uz * q],
      ]),
      0.24,
      "white",
      "asphalt",
      { up: ROAD, worn: 0.9 },
    );
  }
  // Covers of shafts.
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
