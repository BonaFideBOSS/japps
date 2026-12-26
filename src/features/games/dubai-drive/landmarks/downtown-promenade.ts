// Between the towers and the garden of the Burj Khalifa: the park with its dry
// fountain, the head of the canal, and the square round Dubai Opera. Outlines
// as mapped; levels, beds and patterns after pictures of 2026.
import {
  type Finish,
  finned,
  lamp,
  leaf,
  type Model,
  metal,
  paint,
  spray,
  stone,
  type Vec,
} from "./coat";
import { POSTS } from "./downtown-island";
import {
  along,
  BAND,
  BLOOMS,
  band,
  bed,
  beside,
  COOL,
  collar,
  GRANITE,
  glim,
  glow,
  groundAt,
  HEDGE,
  hem,
  inside,
  jet,
  KERB,
  LAWN,
  lantern,
  lay,
  over,
  PALE,
  PLANKS,
  place,
  ROCK,
  railing,
  ring,
  runs,
  SLABS,
  STEEL,
  smooth,
  UPLIT,
  WHITE,
  wall,
  wand,
} from "./downtown-kit";
import type { Point } from "./kit";
import { flags, led, ribs } from "./marina-walk-skin";

// biome-ignore format: a list of places
/** Edge of the garden of the tower, from the playground to the lake. */
export const FENCE: Point[] = [[-195.2, -10.6], [-186.3, -0.8], [-181, 7.9], [-170.3, 31.3], [-166.9, 40.9], [-164.5, 52], [-163.5, 66], [-160.5, 80], [-154, 90], [-146.5, 100], [-137.2, 112], [-129.5, 121.9], [-119.8, 132.8], [-109, 142.6], [-97.9, 151.3]];
// biome-ignore format: a list of places
/** Banks of the canal's head, down to the open lake. */
export const LEFT: Point[] = [[-180.2, 89.2], [-179.3, 101.6], [-176, 116.8], [-170.2, 133.7], [-160.1, 151.3], [-153.6, 158.4], [-140, 169.4], [-128.1, 178.2]];
// biome-ignore format: a list of places
export const RIGHT: Point[] = [[-165, 89.7], [-159.1, 106.6], [-150.8, 121.4], [-136.6, 139.5], [-122.9, 151], [-97.3, 169.1]];
// biome-ignore format: a list of places
/** Fronts of the houses from the stepped fountain to the Opera. */
export const FRONTS: Point[] = [[-262, -74], [-255.9, -65], [-244.9, -47.9], [-239.8, -39.1], [-247, -32.6], [-241, -20.3], [-235.4, -7.8], [-230.3, 5], [-225.8, 18], [-221.9, 31.2], [-218.6, 44.5], [-222, 55.7], [-216.3, 55.9], [-212, 57.7], [-208.6, 61], [-204.8, 71.3], [-202.4, 83.7], [-201.8, 96], [-202.1, 111.4], [-204.3, 119], [-209.6, 124.9], [-216.9, 128]];
// biome-ignore format: a list of places
const OPERA: Point[] = [[-180.1, 167.2], [-191.1, 158], [-209.6, 144.9], [-229.8, 134.4], [-251.3, 126.9], [-273.6, 122.4], [-291.6, 121.8], [-299.9, 137.8], [-305.4, 154.9], [-307.9, 172.7], [-307.9, 181.7], [-291.8, 193.1], [-276.1, 200.1], [-259.5, 204.4], [-242.4, 205.9], [-221.9, 203.8], [-201.9, 198.9], [-180.5, 188.9], [-176, 182.2], [-175.4, 178.1], [-177.5, 170.4]];
// biome-ignore format: a list of places
export const SQUARE: Point[] = [[-316, 118], [-290, 112], [-262, 117], [-240, 124], [-216.9, 128.2], [-204, 121], [-199, 112], [-190.5, 112], [-180, 100], [-179.3, 101.6], [-176, 116.8], [-170.2, 133.7], [-160.1, 151.3], [-153.6, 158.4], [-128.1, 178.2], [-140.3, 180.8], [-137.5, 188.5], [-138.6, 200.4], [-139, 208], [-128.9, 214.1], [-115.4, 215.6], [-124, 232], ...[...POSTS].reverse().slice(1), [-184.8, 243.4], [-195.4, 241.3], [-201.5, 242.8], [-213.9, 251.3], [-228, 246], [-240, 226], [-316, 201]];
// biome-ignore format: a list of places
export const PLAY: Point[] = [[-171, 38.6], [-173.8, 31], [-184, 9.3], [-188.8, 1.3], [-196.5, -6], [-208.4, 17], [-202.2, 41.4]];
// biome-ignore format: a list of places
const WET: Point[] = [[-170, 78.6], [-171.6, 65], [-170.8, 44.6], [-199.4, 47.6], [-194.8, 69], [-192.6, 81.4]];

const STONES = flags("#9d978a", "#7b766b", 0.9, 0.6, 0.3);
const CHALK = flags("#cbc5b9", "#aaa598", 1.2, 0.6, 0.36);
const DAMP = flags("#65635d", "#434341", 1.1, 0.7, 0.3);
const SOFT = paint("#a8794f", 0.12);

/** Palms of the promenade; sites/downtown.json plants the same ones. */
export const PALMS: Point[] = [
  ...[
    [
      [-234.8, -43.9],
      [-223.4, -20.7],
    ],
    [
      [-219.4, -1.2],
      [-213, 17.1],
      [-208.4, 35.1],
      [-205.8, 44.6],
    ],
    [
      [-191.2, 90.4],
      [-188.4, 112.3],
      [-184.1, 127.8],
      [-177, 142.3],
    ],
  ].flatMap((line) => along(line as Point[], 8.5, 1).map(({ at }) => at)),
  [-160, 96],
  [-154, 105.5],
  [-147.5, 114.5],
];
/** Middles of the long beds on the square, by the water. */
const BEDS: [Point, Point][] = [
  [
    [-179.5, 146],
    [-172, 157],
  ],
  [
    [-168.5, 160.5],
    [-158.5, 168.5],
  ],
  [
    [-155, 171.2],
    [-144.5, 178.8],
  ],
  [
    [-184, 152],
    [-177, 161],
  ],
];

function floor(m: Model) {
  const head: Point[] = [
    ...FRONTS.slice(0, -3),
    [-199, 112],
    [-190.5, 112],
    [-180, 100],
  ];
  lay(
    m,
    [
      ...head,
      LEFT[0],
      ...RIGHT,
      [-97.9, 151.3],
      ...[...FENCE].reverse(),
      [-204, -28],
    ],
    0.12,
    SLABS,
  );
  // Dark bands run the way people walk.
  // biome-ignore format: a list of places
  const way: Point[] = [[-252, -78], [-237, -41], [-229, -16], [-218, 16], [-208.5, 47], [-201, 66], [-196.5, 90], [-194.5, 112]];
  for (const [d, w] of [
    [-5.4, 0.9],
    [1.2, 0.5],
    [4.4, 1.1],
  ])
    band(m, smooth(beside(way, -d), 4), w, 0.16, BAND);
  const walk = smooth(RIGHT, 4);
  for (const d of [2.6, 5.4, 8.2, 11, 13.8])
    for (const part of runs(beside(walk, -d), (p) =>
      inside(p, [...RIGHT, ...[...FENCE].reverse()]),
    ))
      band(m, part, d === 11 ? 0.9 : 0.5, 0.16, BAND);
  // Planks round the end of the canal.
  lay(
    m,
    [
      [-197, 84.4],
      [-163.4, 82.6],
      [-162.2, 90],
      LEFT[0],
      [-181, 96],
      [-191, 95],
    ].filter((_, i) => i !== 3) as Point[],
    0.2,
    PLANKS,
  );
}

/** Jets that spring out of the paving. */
function dry(m: Model) {
  lay(m, WET, 0.16, DAMP, { turn: 0.09 });
  hem(
    m,
    [...WET].reverse(),
    [
      [0.7, 0],
      [0.7, 0.02],
      [0, 0.02],
    ],
    BAND,
    0.17,
  );
  const [ax, az] = [0.127, 0.992];
  const jets: [string, number][] = [
    ["#fff0ea", 1.1],
    ["#e2fbfb", 0.8],
  ];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 8; j++) {
      const [u, v] = [-11 + i * 4.4, -13.5 + j * 3.9];
      const x = -182.6 + v * -ax * -1 + u * az;
      const z = 62.6 + v * az - u * ax;
      if (!inside([x, z], WET)) continue;
      const [hex, tall] = jets[(i + j) % 2];
      const h = tall * (0.8 + ((i * 7 + j * 5) % 5) * 0.12);
      jet(m, [x, groundAt(x, z) + 0.13, z], 0.45, h, i + j, spray(hex, 1));
    }
  // Low white walls to sit on, lit from below.
  for (const line of [
    [
      [-203.6, 46],
      [-199.4, 66],
      [-197, 82],
    ],
    [
      [-201, 43.4],
      [-171.5, 41],
    ],
  ] as Point[][]) {
    wall(m, line, 0.7, 0.5, WHITE);
    m.fine = true;
    m.run(
      over(beside(line, -0.37), 0.1),
      [
        [0, 0.12],
        [0, 0],
      ],
      led("#ffdca8", 0.2),
    );
    m.fine = false;
  }
}

/** Lawn with a slide for children, frames to climb and a slatted roof. */
function games(m: Model) {
  lay(m, PLAY, 0.2, LAWN);
  hem(
    m,
    PLAY,
    [
      [0.2, 0],
      [0.2, 0.42],
      [-0.25, 0.42],
      [-0.25, 0],
    ],
    WHITE,
  );
  const blue = paint("#2466b0", 0.35);
  const yellow = paint("#eeb422", 0.3);
  for (const [x, z, r] of [
    [-179.6, 28.5, 3.4],
    [-188.4, 7.4, 2.8],
  ]) {
    const y = groundAt(x, z) + 0.16;
    m.sheet(
      16,
      5,
      (u, v) => {
        const a = -u * Math.PI * 2;
        const k = Math.cos((v * Math.PI) / 2) + 0.02;
        return [
          x + Math.cos(a) * r * k,
          y + 1.9 * Math.sin((v * Math.PI) / 2),
          z + Math.sin(a) * r * k,
        ];
      },
      blue,
    );
    m.run(
      [
        [x + 0.4, y + 1.9, z],
        [x + r * 0.8, y + 0.9, z + 0.8],
        [x + r * 1.35, y + 0.15, z + 1.6],
      ],
      [
        [0.45, 0.35],
        [0.4, 0],
        [-0.4, 0],
        [-0.45, 0.35],
      ].reverse() as Point[],
      yellow,
    );
  }
  // Roof of white slats on two trees of steel.
  m.at(-199.5, groundAt(-199.5, -14) + 0.1, -14, 0.52, () => {
    for (const s of [-4, 4])
      m.bar(
        [
          [s, 0, 0],
          [s, 3.6, 0],
        ],
        0.16,
        STEEL,
        8,
      );
    m.box([0, 3.7, 0], [17, 0.3, 8.4], WHITE);
    m.box(
      [0, 3.62, 0],
      [16.4, 0.08, 7.8],
      finned("#e9e6df", "#8d8a83", 9, 0.4),
    );
    for (const s of [-1, 1]) m.box([0, 3.6, s * 2.4], [14, 0.05, 0.16], COOL);
  });
  lay(
    m,
    [
      [-228.6, -44],
      [-217.6, -49.6],
      [-208, -31.5],
      [-216.5, -26.5],
      [-222.5, -28.4],
    ],
    0.16,
    SOFT,
  );
  const orange = paint("#d8431f", 0.25);
  m.fine = true;
  m.at(-218.5, groundAt(-218.5, -38) + 0.13, -38, -0.52, () => {
    for (const [x, z, h, w] of [
      [-3, -4, 2.7, 2.4],
      [-3, 0, 2.5, 2.4],
      [2.4, -2.5, 2.8, 1.8],
      [2.4, 2.5, 2.2, 1.8],
      [-2, 5, 1.1, 1.6],
    ]) {
      for (const s of [-1, 1])
        m.bar(
          [
            [x + (s * w) / 2, 0, z],
            [x + (s * w) / 2, h, z],
          ],
          0.075,
          orange,
          6,
        );
      for (const k of [1, 0.72])
        m.bar(
          [
            [x - w / 2, h * k, z],
            [x + w / 2, h * k, z],
          ],
          0.03,
          STEEL,
          5,
        );
    }
  });
  m.fine = false;
}

/** Walls of the garden: two steps of stone with green hanging over them. */
/** Width of the bank behind the fence: it ends before the drive of the tower. */
const BANK: Point[] = [
  [-11, 12],
  [-0.8, 7.4],
  [7.9, 7.4],
  [31, 16.5],
  [41, 19],
];
function bank(z: number) {
  const i = BANK.findIndex(([at]) => at >= z);
  if (i < 1) return BANK[i ? BANK.length - 1 : 0][1];
  const [[a, p], [b, q]] = [BANK[i - 1], BANK[i]];
  return p + ((q - p) * (z - a)) / (b - a);
}

function terrace(m: Model) {
  const line = smooth(FENCE, 3);
  const high = (z: number) =>
    z < 40
      ? 0.9 + (Math.max(z, 0) / 40) * 1.1
      : z < 60
        ? 2 + (z - 40) * 0.12
        : z < 112
          ? 4.4
          : 0;
  const west = line.filter(([, z]) => z < 113 && (z < 101 || z > 108.5));
  const hang = leaf("#4d7a2c");
  const parts = runs(line, ([, z]) => z < 101.5);
  for (const part of parts) {
    const back = beside(part, -1.7);
    const top = (p: Point, more = 0): Vec => [
      p[0],
      groundAt(...p) + high(p[1]) + more,
      p[1],
    ];
    // A low wall in front, the tall one behind a strip of hedge.
    wall(m, part, 0.4, 0.95, ROCK, { top: PALE });
    wall(m, beside(part, -0.85), 0.9, 1.35, HEDGE, { from: 0.6 });
    m.run(
      back.map((p) => top(p)),
      [
        [0.3, 0],
        [-0.1, 0],
        [-0.1, -5],
      ]
        .map(([a, b]): Point => [-a + 0.1, b])
        .reverse(),
      ROCK,
    );
    m.sheet(
      back.length - 1,
      1,
      (u, v) => {
        const p = back[Math.round(u * (back.length - 1))];
        const y = groundAt(...p);
        return [p[0], y + (v ? high(p[1]) : 0.6), p[1]];
      },
      ROCK,
    );
    m.sheet(
      back.length - 1,
      1,
      (u, v) => {
        const p = back[Math.round(u * (back.length - 1))];
        const h = high(p[1]);
        const sway =
          0.5 + 0.4 * Math.sin(p[1] * 0.7) + 0.2 * Math.sin(p[1] * 1.9);
        return [
          p[0] - 0.3 - 0.12 * (1 - v),
          groundAt(...p) + h + 0.25 - (1 - v) * h * 0.42 * Math.max(sway, 0.12),
          p[1],
        ];
      },
      hang,
    );
    // Behind it the garden falls back to the drive, which comes closer in the north.
    const wide = beside(part, -19);
    const far = part.map(([x, z], i): Point => {
      const k = bank(z) / 19;
      return [x + (wide[i][0] - x) * k, z + (wide[i][1] - z) * k];
    });
    m.sheet(
      back.length - 1,
      4,
      (u, v) => {
        const i = Math.round(u * (back.length - 1));
        const [p, q] = [back[i], far[i]];
        const [x, z] = [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v];
        return [
          x,
          groundAt(x, z) +
            high(p[1]) * (0.5 + 0.5 * Math.cos(v * Math.PI)) +
            0.05,
          z,
        ];
      },
      LAWN,
    );
    // Rows of clipped hedges climb the bank.
    for (const d of [5.4, 9.4])
      for (const stretch of runs(part, ([, z]) => bank(z) > d + 1.3))
        m.run(
          beside(stretch, -d).map((p, i): Vec => {
            const z = stretch[i][1];
            const fall = Math.cos(((d - 1.7) / (bank(z) - 1.7)) * Math.PI);
            return [p[0], groundAt(...p) + high(z) * (0.5 + 0.5 * fall), p[1]];
          }),
          [
            [0.6, -0.6],
            [0.6, 0.8],
            [-0.6, 0.8],
            [-0.6, -0.6],
          ],
          d < 6 ? HEDGE : BLOOMS,
        );
  }
  if (!west.length) return;
  // Round bastion beside the stairs, and the stairs up into the garden.
  const [cx, cz] = [-150.4, 101.6];
  const y = groundAt(cx, cz);
  m.solid(ring(cx, cz, 3.4, 18), y - 0.2, y + 4.9, ROCK, HEDGE);
  const n = 26;
  const steps = stone("#bcb6aa", 0.24);
  const g = groundAt(-137.7, 104.4);
  m.run(
    [
      [-141.5, g, 106.6],
      [-138.4, g, 109.8],
    ],
    Array.from({ length: n * 2 }, (_, i): Point => {
      const [k, up] = [Math.floor(i / 2), i % 2];
      return [-(k * 0.34), (k + up) * 0.165];
    }),
    steps,
  );
  for (const [x, z] of [
    [-142, 106],
    [-137.8, 110.4],
  ])
    m.sheet(
      1,
      1,
      (u, v) => [x + u * 6.4, g - 0.2 + v * (1.1 + u * 4.3), z - u * 6.1],
      ROCK,
    );
  // STILTS: trees cut to a long box above the fence.
  const rest = runs(line, ([, z]) => z > 111)[0] ?? [];
  m.run(
    over(beside(rest, -2.6), 2.1),
    [
      [1.3, 0],
      [1.3, 3.6],
      [-1.3, 3.6],
      [-1.3, 0],
      [1.3, 0],
    ],
    HEDGE,
  );
  // Steel slats and a hedge from here to the lake.
  m.run(
    over(rest, 0.15),
    [
      [0.03, 0],
      [0.03, 1.95],
      [-0.03, 1.95],
      [-0.03, 0],
    ],
    ribs("#8b9084", 0.16, "#40443c"),
  );
  wall(m, beside(rest, 0.75), 0.9, 0.5, HEDGE, { from: 0 });
}

function furniture(m: Model) {
  railing(m, beside(smooth(LEFT, 3), 0.35));
  railing(m, beside(smooth(RIGHT, 3), -0.35));
  railing(m, [
    [-180.2, 88.9],
    [-165, 89.4],
  ]);
  for (const p of PALMS) {
    collar(m, p, 0.3, 1.15);
    glow(m, p, UPLIT);
  }
  // biome-ignore format: a list of places
  for (const p of [[-228, -34], [-222, -6], [-215.5, 12], [-210, 31], [-204, 57], [-198.5, 76], [-196, 101], [-187, 142], [-206.8, 8], [-199, -2], [-168, 60], [-165.5, 74]] as Point[]) wand(m, p);
  for (const [p, turn] of [
    [[-155, 113.5], 0.9],
    [[-144.5, 124.5], 0.8],
    [[-131.5, 136], 0.75],
    [[-117, 147.5], 0.7],
  ] as [Point, number][])
    lantern(m, p, turn);
  m.fine = true;
  // White stones to sit on, and tubs along the shops.
  // biome-ignore format: a list of places
  for (const [x, z, a] of [[-191, 98.6, 0.3], [-187.4, 99.6, 0.1], [-184, 101, 0.5], [-190, 104, -0.2], [-186.5, 123, 1]])
    m.at(x, groundAt(x, z) + 0.1, z, a, () =>
      m.sheet(12, 6, (u, v) => {
        const [t, h] = [-u * Math.PI * 2, (v - 0.35) * Math.PI * 0.74];
        return [0.9 * Math.cos(t) * Math.cos(h), 0.26 + 0.4 * Math.sin(h), 0.5 * Math.sin(t) * Math.cos(h)];
      }, WHITE),
    );
  for (const {
    at: [x, z],
  } of along(
    beside(
      [
        [-206.5, 64],
        [-201, 80],
        [-199.6, 96],
        [-199.8, 111],
      ],
      0,
    ),
    5,
  )) {
    const y = groundAt(x, z) + 0.1;
    m.bar(
      [
        [x, y, z],
        [x, y + 0.9, z],
      ],
      0.42,
      WHITE,
      10,
      0.62,
    );
    m.bar(
      [
        [x, y + 0.9, z],
        [x, y + 1.5, z],
      ],
      0.06,
      metal("#5b4a38"),
      5,
    );
    m.sheet(
      8,
      4,
      (u, v) => {
        const [t, h] = [-u * Math.PI * 2, (v - 0.4) * Math.PI * 0.8];
        return [
          x + 0.75 * Math.cos(t) * Math.cos(h),
          y + 1.9 + 0.6 * Math.sin(h),
          z + 0.75 * Math.sin(t) * Math.cos(h),
        ];
      },
      leaf("#7d8a5e"),
    );
  }
  for (const p of along(
    beside(
      smooth(FENCE, 2).filter(([, z]) => z < 96),
      0.9,
    ),
    7,
  ))
    glim(m, p.at);
  m.fine = false;
}

/** Paving round the Opera: pale slabs crossed by dark and white sweeps. */
function square(m: Model) {
  lay(m, SQUARE, 0.12, STONES, { holes: [beside(OPERA, -9, true)], turn: 0.2 });
  const round = (d: number) => {
    const line = smooth(beside(OPERA, d, true), 3, true);
    return [...line, line[0]];
  };
  const free = (p: Point) =>
    inside(p, SQUARE) &&
    BEDS.every(
      ([a, b]) =>
        Math.hypot(p[0] - (a[0] + b[0]) / 2, p[1] - (a[1] + b[1]) / 2) > 7,
    );
  for (const [d, w, finish, up] of [
    [4, 0.9, BAND, 0.16],
    [9.5, 2.2, CHALK, 0.16],
    [17, 1.1, BAND, 0.16],
    [23, 5, CHALK, 0.16],
    [32, 1.2, BAND, 0.16],
    [41, 3, CHALK, 0.16],
  ] as [number, number, Finish, number][])
    for (const part of runs(round(d), free)) band(m, part, w, up, finish);
  for (const [a, b] of BEDS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const corner = (s: number, t: number): Point => [
      a[0] + u * s - v * t,
      a[1] + v * s + u * t,
    ];
    bed(
      m,
      [corner(0, -1.3), corner(l, -1.3), corner(l, 1.3), corner(0, 1.3)],
      0.75,
      BLOOMS,
    );
    for (const s of [2.2, l - 2.2]) glow(m, corner(s, 0), UPLIT);
    m.fine = true;
    const [x, z] = corner(l / 2, -2.4);
    m.box(
      [x, groundAt(x, z) + 0.1, z],
      [3.6, 0.5, 0.75],
      GRANITE,
      Math.atan2(-v, u),
    );
    m.fine = false;
  }
  // Hedge that ends the red letters' wall, and pots with small trees.
  bed(
    m,
    [
      [-150, 180.5],
      [-142.6, 183.5],
      [-141.6, 189.5],
      [-144.6, 190],
      [-151, 184.5],
    ],
    0.8,
    BLOOMS,
  );
  bed(
    m,
    [
      [-126, 226],
      [-117.5, 218],
      [-114.5, 219],
      [-121.5, 229.5],
    ],
    0.7,
    BLOOMS,
  );
  for (const {
    at: [x, z],
    turn,
  } of along(round(6.4), 9.5)) {
    m.fine = true;
    m.at(x, groundAt(x, z) + 0.1, z, turn, () => {
      m.box([0, 0, 0], [1.2, 0.85, 1.2], KERB);
      m.box([0, 0.85, 0], [1.05, 0.15, 1.05], HEDGE);
    });
    m.fine = false;
  }
  for (const p of [
    [-150, 196],
    [-157, 226],
    [-186, 226],
    [-214, 228],
  ] as Point[])
    wand(m, p, 7);
  m.fine = true;
  for (const {
    at: [x, z],
  } of along(round(12.6), 11))
    m.box([x, groundAt(x, z) + 0.12, z], [0.3, 0.03, 0.3], lamp("#ffe0b0", 1));
  m.fine = false;
}

export const lakesidePark = () =>
  place(STRIP, 420, (m) => {
    floor(m);
    dry(m);
    games(m);
    terrace(m);
    furniture(m);
  });
export const operaSquare = () => place(STAGE, 420, square);
export const STRIP: Point = [-190, 60];
export const STAGE: Point = [-170, 205];
