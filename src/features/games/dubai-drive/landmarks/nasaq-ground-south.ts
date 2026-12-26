// Al Seba Street from the roundabout to the west: the pavement before Jannah Place
// and the mosque with its gate, bays on both sides, the crossing, the island. Part of
// nasaq-ground.ts, after the same photographs.
import type { Point } from "./kit";
import {
  BAY,
  BAYS,
  BRICK,
  BROWN,
  KERB,
  ROAD,
  type Tools,
  WINE,
} from "./nasaq-ground-kit";
import { count, long, off } from "./nasaq-kit";
import {
  even,
  MOSQUE,
  mosque,
  NORTH,
  PARK,
  rightward,
  SEBA,
  SOUTH,
  west,
} from "./nasaq-plan";
import { beside, smooth } from "./street-ground";

export function southern({
  g,
  to,
  line,
  sheet,
  fill,
  walkway,
  paint,
  dashes,
}: Tools) {
  // Red-brown before the cafe, wine red with a grey strip from the hoarding on.
  const cut = MOSQUE.map((list) =>
    list.reduce((m, [x], i) => (x > -664 ? i : m), 0),
  );
  walkway(
    [MOSQUE[0].slice(0, cut[0] + 1), MOSQUE[1].slice(0, cut[1] + 1)],
    BROWN,
  );
  // Between two service lanes and the hoarding the bricks reach far back, up to a
  // kerb along those lanes.
  const rim = [
    [47, -1.8],
    [43.95, -1.8],
    [43.75, 8.6],
  ].map(([s, o]) => mosque(s, o));
  sheet([...rim, mosque(49, 9.6), mosque(52.6, 9.6)], "across", {
    ...BROWN,
    along: 2.35,
    up: -0.004,
  });
  g.kerb(line(rim), { ...KERB, up: -0.3, high: 0.312 });
  // A pale band crosses the bricks at the end of the terrace.
  g.strip(
    line([mosque(35.3, 5.6), mosque(33.2, 14.4)]),
    "border",
    [-0.18, 0.18],
    {
      up: 0.014,
      hue: "#857b71",
    },
  );
  // Before the gate of the mosque grey blocks run down to the road between two
  // rounded corners; the pavement ends at one of them and begins again at the other.
  const [here, there] = [
    [
      [103.9, 6.3],
      [104.15, 5.1],
      [104.05, 3.8],
      [103.7, 1.9],
      [103.3, 0.1],
      [103, -0.9],
    ],
    [
      [111.9, 4.4],
      [111, 4.3],
      [109.95, 3.9],
      [109.3, 3.3],
      [109, 2.5],
      [108.3, 0.1],
      [107.8, -2.5],
    ],
  ].map((list) => list.map(([s, o]) => mosque(s, o)));
  const parts = MOSQUE.map((list, i) => {
    const [a, b] = [here, there].map((p) => p[i ? p.length - 1 : 0][0]);
    const k = list.findIndex(([x]) => x < a);
    const l = list.findIndex(([x]) => x < b);
    return [list.slice(cut[i], k), list.slice(k, l), list.slice(l)];
  });
  walkway([parts[0][0], parts[1][0]], WINE, 1.7);
  walkway([parts[0][2], parts[1][2]], WINE, 1.7);
  const end = (list: Point[]) => list[list.length - 1];
  const wine = { ...WINE, along: 2.55 };
  sheet([end(parts[0][0]), ...here, end(parts[1][0])], "across", wine);
  sheet([parts[0][2][0], ...there, parts[1][2][0]], "across", {
    ...WINE,
    along: 2.65,
  });
  const mouth = [here[0], ...parts[0][1], there[0]].map(to);
  sheet([here[0], ...parts[0][1], ...there, ...[...here].reverse()], "zigzag", {
    along: 0.95,
    worn: 0.6,
    hue: "#7f7a76",
    up: (x, z) =>
      mouth.some((p) => long(p, [x, z]) < 0.4) ? ROAD + 0.03 : 0.008,
  });
  g.kerb(line([here[0], ...parts[0][1], there[0]]), { up: ROAD, high: 0.03 });
  g.strip(line(here), "border", [-0.02, 0.26], { up: 0.014, hue: "#a59d91" });
  g.kerb(line([...there].reverse()), { ...KERB, up: 0, high: 0.07 });
  walkway(PARK, BRICK);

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
    fill(lane, edge, "zigzag", { ...BAYS, up: BAY });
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
  // Before Jannah Place they begin at the corner of the pavement.
  {
    const kerb = [14.6, 17, 20, 24, 28, 32, 36, 40, 44, 48];
    const lane = kerb.map((s) =>
      mosque(s, 16.4 + Math.min((s - 14.6) / 20, 1)),
    );
    const edge = clip(
      MOSQUE[0],
      [-628.8, 958.6],
      beside(west(SEBA, -645), 6)[0],
    );
    fill(lane, edge, "zigzag", { ...BAYS, up: BAY });
    paint(lane, 0.1, "yellow", BAY + 0.004);
    const [p, q] = [even(lane, 6), even(edge, 6)];
    for (const i of count(0, 6))
      paint(
        [p[i], off(p[i], q[i], long(p[i], q[i]) - 0.1)],
        0.1,
        "white",
        BAY,
        "zigzag",
      );
  }
  bays(west(SEBA, -645, -676.8), 3.2, MOSQUE[0]);
  bays(west(SEBA, -645, -676.8), -3.65, PARK[0]);
  bays(west(SEBA, -682, -689.6), 3.1, MOSQUE[0]);
  bays(west(SEBA, -682.5, -697), -3.65, PARK[0]);
  bays(west(SEBA, -698.6, -724), 3.1, MOSQUE[0]);
  bays(west(SEBA, -699, -724), -3.65, PARK[0]);
  // At the crossing both pavements come out to the lanes; white bars between them.
  for (const [near, far] of [
    [
      [
        [88.2, 9.4],
        [89, 10.6],
        [92.8, 10.3],
        [93.6, 8.8],
      ],
      [
        [93.6, 7.8],
        [88.2, 8.7],
      ],
    ],
    [
      [
        [93.8, 22.4],
        [93, 19.4],
        [89, 19.8],
        [88.4, 23.6],
      ],
      [
        [88.4, 24.3],
        [93.8, 23.4],
      ],
    ],
  ].map((both) => both.map((list) => list.map(([s, o]) => mosque(s, o))))) {
    // A hair above the pavement, whose edge they cover.
    sheet([...near, ...far], "across", { ...WINE, along: 2.5, up: 0.006 });
    g.kerb(line(near), { up: ROAD, high: 0.05 });
    g.kerb(line([...near].reverse()), { up: ROAD, high: 0.05 });
  }
  for (const i of count(0, 7))
    paint(
      [mosque(90.1 - i * 0.07, 11.4 + i), mosque(92.8 - i * 0.07, 11.3 + i)],
      0.5,
      "white",
    );
  // No parking before the gate: oblique white bars behind a yellow line.
  const [kerbside, lane] = [
    MOSQUE[0].filter(([x]) => x < -689.4 && x > -700),
    beside(west(SEBA, -690, -700.5), 3.1),
  ];
  fill(lane, kerbside, "zigzag", { ...BAYS, up: BAY });
  paint(lane, 0.12, "yellow", BAY + 0.004);
  const [low, high] = [even(kerbside, 15), even(lane, 15)];
  for (const i of count(0, 13))
    paint(
      [off(low[i], high[i + 2], 0.12), off(high[i + 2], low[i], 0.16)],
      0.15,
      "white",
      BAY + 0.002,
      "zigzag",
    );
  paint([low[0], high[0]], 0.12, "yellow", BAY + 0.003, "zigzag");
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
    KERB,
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
  for (const [a, b] of [
    [
      [-589.5, 887.1],
      [-590.9, 885.8],
    ],
    [
      [-595.5, 881.9],
      [-596.9, 880.6],
    ],
  ] as Point[][])
    paint([a, b], 0.12, "yellow");
  paint(
    smooth([
      [-602.4, 876],
      [-611.5, 867.6],
      [-620.5, 859],
      [-626.4, 853.4],
      [-628.5, 851.75],
    ]),
    0.13,
    "yellow",
  );
  dashes([
    [-643.7, 905.3],
    [-621.3, 925.1],
  ]);
  dashes([
    mosque(21, 20.6),
    mosque(33, 21.3),
    [-645, 986.2],
    [-663.6, 1002.7],
    [-680.5, 1015.8],
    [-692.4, 1024.2],
    [-709.3, 1033.3],
    [-724, 1040],
  ]);
}
