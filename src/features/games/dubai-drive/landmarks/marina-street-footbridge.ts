// The four-way footbridge over King Salman Street and Al Gharbi Street, opened
// in September 2020: two curved arms that touch over the tram, straight ends
// across Al Gharbi Street, a flat blue roof and blue fins on the outside, after
// the RTA's aerial photos (MARINA-154, -181 to -183) and a drive of 2026.
import { lamp, Model, metal, paint, paved, rect, type Vec } from "./coat";
import type { Point } from "./kit";
import { heading, near, STEEL, walk } from "./marina-street-kit";

/** Middle of the junction in metres of the site; x east, z south. */
const MIDDLE: Point = [-391, 163];
export const FOUR_WAY: Point = [-13600 + MIDDLE[0], 13200 + MIDDLE[1]];

// Middle of the deck as mapped, against the clock from the corner by Marina
// Quays. The ground between its four sides lies on the left.
// biome-ignore format: a line of places
const DECK: Point[] = [[-354.5, 173], [-364.2, 173.3], [-369, 173], [-373.7, 171.9], [-378.1, 170.2], [-382.2, 167.9], [-386, 164.9], [-389.4, 161.1], [-392.2, 156.8], [-394.2, 152], [-395.3, 147.1], [-395.5, 141.6], [-395.2, 136.1], [-394.9, 131.6], [-397.2, 127.4], [-428.1, 155.1], [-420.1, 156.8], [-412.3, 157.7], [-407.3, 158.6], [-402.4, 160.3], [-397.8, 162.5], [-393.5, 165.3], [-389.7, 168.6], [-386.5, 172.2], [-383.7, 176.1], [-381.5, 180.3], [-379.8, 184.7], [-376.1, 195.5]];

/** Stairs and escalators: from the deck to the pavement. */
const FLIGHTS: [Point, Point][] = [
  [
    [-396, 128],
    [-378, 115.8],
  ],
  [
    [-427.2, 156.8],
    [-447.8, 175.3],
  ],
  [
    [-356.8, 178.6],
    [-343, 191.2],
  ],
  [
    // Clear of the ramp that climbs beside it.
    [-371.9, 194.1],
    [-360, 207.5],
  ],
];

/** Lifts: place, width, and whether they wear the sand tiles of JBR. */
const LIFTS: [Point, number, boolean][] = [
  [[-405.4, 126.6], 3.3, true],
  [[-425.8, 145.2], 3.3, true],
  [[-350.6, 172.6], 2.7, false],
  [[-377.5, 200.2], 2.7, false],
];

/** Floor above the street, and the roof over it. */
const FLOOR = 7;
const ROOF = 2.95;

const BLUE = paint("#1d5b9e", 0.45);
const TOP = paint("#2379cf", 0.35);
const CREAM = paint("#dcd8cb", 0.4);
const TILES = paved("#d6ccaa", 0.9, 0.9, 0.35);
const PANELS = paved("#c9ccca", 1.3, 1.1, 0.2);
const GROUND = paint("#c9c2b4", 0.2);
const LIGHT = lamp("#f3f1e6", 1);
const PANE = metal("#93a6a8", 0.3);
const SHADE = metal("#33383c");

export function fourWayBridge() {
  const m = new Model(480);
  const ring = DECK.map(([x, z]): Vec => [x - MIDDLE[0], FLOOR, z - MIDDLE[1]]);
  const loop = [...ring, ring[0]];
  const joint = [ring[ring.length - 1], ring[1]];
  /** A strip along the whole deck; metres count outwards from its middle. */
  const strip = (profile: Point[], finish: Parameters<Model["run"]>[2]) =>
    m.run(loop, profile, finish, joint);

  // Box girder with a rounded belly, and the floor on it.
  strip(
    [
      [-0.9, -1.35],
      [0.9, -1.35],
      [2.05, -1],
      [2.7, -0.35],
      [2.74, 0.12],
      [2.5, 0.12],
    ],
    CREAM,
  );
  strip(
    [
      [-2.5, 0.12],
      [-2.74, 0.12],
      [-2.7, -0.35],
      [-2.05, -1],
      [-0.9, -1.35],
    ],
    CREAM,
  );
  strip(
    [
      [2.5, 0.1],
      [-2.5, 0.1],
    ],
    GROUND,
  );
  // Flat roof over the inner part of the walk, lit from below.
  strip(
    [
      [-1.8, ROOF],
      [1.5, ROOF],
      [1.5, ROOF + 0.28],
      [-1.8, ROOF + 0.28],
      [-1.8, ROOF],
    ],
    TOP,
  );
  strip(
    [
      [-0.25, ROOF - 0.03],
      [0.05, ROOF - 0.03],
    ],
    LIGHT,
  );
  // Towards the middle: a dark sloping shade, and glass between slim posts.
  strip(
    [
      [-2.75, ROOF - 0.55],
      [-1.8, ROOF + 0.05],
      [-1.8, ROOF + 0.1],
      [-2.75, ROOF - 0.5],
    ],
    SHADE,
  );
  strip(
    [
      [-2.6, 1.15],
      [-2.6, 0.12],
    ],
    PANE,
  );
  near(m, () => {
    for (const [[x, y, z], turn] of walk(loop, 1.5, 0.7))
      m.blade(
        [x - Math.sin(turn) * 2.62, y, z - Math.cos(turn) * 2.62],
        0.07,
        ROOF - 0.45,
        turn,
        SHADE,
      );
  });
  // Rails behind the fins.
  for (const y of [0.45, 0.8, 1.15])
    strip(
      [
        [2.52, y],
        [2.58, y],
        [2.58, y + 0.06],
        [2.52, y + 0.06],
        [2.52, y],
      ],
      STEEL,
    );

  // Fins: an arm out of the roof and a blade down past the edge of the deck.
  const fin = ([x, y, z]: Vec, turn: number, long = 0, low = -0.55) => {
    const out = (u: number, h: number): Vec => [
      x + Math.sin(turn) * u,
      y + h,
      z + Math.cos(turn) * u,
    ];
    m.box(
      out(2.2 + long / 2, ROOF + 0.02),
      [0.07, 0.28, 1.55 + long],
      BLUE,
      turn,
    );
    m.box(out(2.84 + long, low), [0.07, ROOF + 0.3 - low, 0.3], BLUE, turn);
  };
  // Near a corner the arms of both sides would meet: they stay clear of it.
  const corners = [0, 14, 15, 27].map((i) => ring[i]);
  for (const [p, turn] of walk(loop, 1.05, 0.5)) {
    const c = Math.min(
      ...corners.map((q) => Math.hypot(q[0] - p[0], q[2] - p[2])),
    );
    if (c > 1.6) fin(p, turn, 0.5 * Math.max(1 - c / 9, 0));
  }
  // The arms touch over the tram.
  m.box([4, FLOOR - 0.6, 3.6], [4.6, 0.72, 3.4], GROUND, -Math.PI / 4);

  for (const [from, to] of FLIGHTS) {
    const [a, b] = [from, to].map(
      ([x, z]): Point => [x - MIDDLE[0], z - MIDDLE[1]],
    );
    const turn = heading(a, b);
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    m.at(a[0], 0, a[1], turn, () => flight(m, long));
  }

  for (const [[x, z], w, sandy] of LIFTS) {
    const finish = sandy ? TILES : PANELS;
    const top = FLOOR + ROOF + (sandy ? 1.5 : 0.9);
    const turn = heading([-398, 127], [-428, 155]);
    m.at(x - MIDDLE[0], 0, z - MIDDLE[1], turn, () => {
      m.solid(rect(w, w), -0.5, top, finish, CREAM);
      // Doors on the pavement and on the deck.
      for (const y of [0.1, FLOOR + 0.1])
        for (const s of [1, -1])
          m.box([0, y, (s * w) / 2], [1.5, 2.3, 0.08], SHADE);
    });
  }

  // Round columns under the corners.
  const columns: Point[] = [
    [-357.5, 174.2],
    [-396, 131],
    [-424.6, 154],
    [-378.4, 193.7],
    [-394.6, 139],
    // On the island between the slip road and the junction.
    [-412.4, 157.7],
  ];
  for (const [x, z] of columns)
    m.bar(
      [
        [x - MIDDLE[0], -0.5, z - MIDDLE[1]],
        [x - MIDDLE[0], FLOOR - 1.2, z - MIDDLE[1]],
      ],
      0.62,
      CREAM,
      14,
    );
  return m.build();
}

/** Stairs beside an escalator, down along x, with blue frames over the top. */
function flight(m: Model, long: number) {
  const level = 1.6;
  const run = long - level;
  const y = (x: number) => FLOOR * (1 - Math.max(x - level, 0) / run);
  const slope = (z0: number, z1: number, up: number, finish = GROUND) =>
    m.sheet(
      2,
      1,
      (u, v): Vec => {
        const x = [0, level, long][Math.round(u * 2)];
        return [x, y(x) + up, z0 + (z1 - z0) * v];
      },
      finish,
    );
  // Stringers and soffit of pale concrete.
  slope(-2.2, 2.2, -0.45, CREAM);
  slope(-2.2, 0.55, 0.06);
  for (const z of [-2.2, 0.55, 2.2])
    m.sheet(
      2,
      1,
      (u, v): Vec => {
        const x = [0, level, long][Math.round(u * 2)];
        return [x, Math.max(y(x) - 0.45 + v * 0.75, -0.4), z];
      },
      CREAM,
    );
  // The escalator: a dark belt between two glass balustrades.
  slope(0.75, 2, 0.12, SHADE);
  for (const z of [0.7, 2.05])
    m.bar(
      [
        [0, FLOOR + 1.05, z],
        [level, FLOOR + 1.05, z],
        [long, 1.05, z],
      ],
      0.06,
      SHADE,
      4,
    );
  m.bar(
    [
      [0, FLOOR + 1.1, -2.1],
      [level, FLOOR + 1.1, -2.1],
      [long, 1.1, -2.1],
    ],
    0.045,
    STEEL,
    4,
  );
  // Slim columns below the flight.
  for (const x of [level + 1, long * 0.52])
    m.bar(
      [
        [x, -0.5, 0],
        [x, y(x) - 0.4, 0],
      ],
      0.3,
      CREAM,
      8,
    );
  near(m, () => {
    const n = 40;
    for (let i = 0; i < n; i++) {
      const x = level + (run * (i + 0.5)) / n;
      m.box(
        [x, y(x) - 0.06, -0.83],
        [run / n + 0.02, FLOOR / n + 0.06, 2.6],
        GROUND,
      );
    }
    for (let x = 0.4; x < long; x += 0.9)
      m.blade([x, y(x), -2.1], 0.04, 1.1, 0, STEEL);
  });
  // Frames of the roof run on over the upper half, each a little lower.
  const frames = Math.round((long * 0.55) / 1.05);
  for (let i = 0; i < frames; i++) {
    const x = 0.6 + i * 1.05;
    const top = y(x) + ROOF + 0.25 + 0.5 * Math.sin((i / frames) * Math.PI);
    const wide = 5.3;
    m.box([x, top, 0], [0.07, 0.28, wide], BLUE);
    for (const s of [1, -1])
      m.box(
        [x, y(x) - 0.5, (s * wide) / 2],
        [0.07, top - y(x) + 0.78, 0.3],
        BLUE,
      );
  }
}
