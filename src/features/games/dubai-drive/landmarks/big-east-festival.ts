// Dubai Festival City Mall: the crescent round Festival Bay with its glass
// vault, the bridge over Festival Boulevard and the shops with IKEA behind it.
// After photographs of 2019 to 2023 and the satellite picture of 13 December
// 2026.
import {
  arc,
  type Box,
  barrel,
  box,
  DARK,
  Front,
  hall,
  machines,
  mass,
  PALE,
  PANES,
  type Place,
  place,
  type Rise,
  ROOF,
  SHADE,
  shopGlass,
  solar,
  WHITE,
  words,
} from "./big-east-kit";
import { facade, lamp, louvres, paint, paved, type Vec } from "./coat";
import { swell } from "./emirates-mall-kit";
import type { Point } from "./kit";
import { cutOut, lined, type Way } from "./passage";
import type { Street } from "./street-core";
import { near } from "./street-kit";
import { standingLetters } from "./street-signs";

export const FESTIVAL: Point = [7821, -2742];
export const FESTIVAL_GROUND: Rise = {
  from: [7450, -3050],
  rows: [
    [
      -2.6, -1.7, -1.4, -1.1, -0.8, -0.4, -0.1, 0.1, 0.3, 0.5, 0.6, 0.6, 0.7,
      0.7, 0.7, 0.7, 0.8, 0.8, 0.9, 1, 1.2, 1.3,
    ],
    [
      -2.6, -1.8, -1.5, -1.2, -0.8, -0.5, -0.2, 0.1, 0.3, 0.5, 0.6, 0.7, 0.8,
      0.8, 0.8, 0.9, 0.9, 1, 1.1, 1.2, 1.3, 1.5,
    ],
    [
      -2.6, -1.8, -1.6, -1.3, -0.9, -0.6, -0.2, 0.1, 0.3, 0.5, 0.7, 0.8, 0.9, 1,
      1, 1, 1.1, 1.2, 1.3, 1.4, 1.6, 1.8,
    ],
    [
      -3.4, -2.2, -1.7, -1.4, -1, -0.7, -0.3, 0, 0.3, 0.5, 0.7, 0.9, 1, 1.1,
      1.2, 1.2, 1.3, 1.4, 1.5, 1.7, 1.8, 2,
    ],
    [
      -3.4, -3, -1.8, -1.5, -1.1, -0.8, -0.4, 0, 0.3, 0.6, 0.8, 1, 1.1, 1.3,
      1.4, 1.5, 1.6, 1.7, 1.8, 2, 2.2, 2.4,
    ],
    [
      -3.4, -3.4, -2.6, -2.5, -2.3, -2.1, -0.5, -0.1, 0.3, 0.6, 0.8, 1.1, 1.3,
      1.4, 1.6, 1.7, 1.9, 2, 2.2, 2.3, 2.5, 2.8,
    ],
    [
      -3.4, -3, -2.6, -3.4, -3.4, -3.4, -0.5, -0.1, 0.2, 0.6, 0.9, 1.2, 1.4,
      1.6, 1.8, 2, 2.2, 2.4, 2.5, 2.7, 3, 3.2,
    ],
    [
      -3.4, -3.4, -3.4, -3.4, -3.4, -3.4, -0.6, -0.2, 0.2, 0.6, 1, 1.3, 1.6,
      1.8, 2.1, 2.3, 2.5, 2.7, 2.9, 3.2, 3.4, 3.6,
    ],
    [
      -3.4, -3.4, -3, -3.4, -3.4, -3.4, -1.3, -0.2, 0.2, 0.7, 1, 1.4, 1.7, 2.1,
      2.3, 2.6, 2.9, 3.1, 3.3, 3.6, 3.8, 4.1,
    ],
    [
      -3.4, -3.4, -3, -3, -3.4, -2.8, -1.3, -0.2, 0.2, 0.7, 1.1, 1.5, 1.9, 2.3,
      2.6, 2.9, 3.2, 3.5, 3.7, 4, 4.2, 4.5,
    ],
    [
      -3.4, -3.4, -3.4, -2.6, -1.6, -1.2, -0.7, -0.2, 0.3, 0.7, 1.2, 1.6, 2.1,
      2.4, 2.8, 3.2, 3.5, 3.8, 4.1, 4.4, 4.6, 4.9,
    ],
    [
      -3.4, -3.4, -3.4, -2.6, -1.6, -1.2, -0.7, -0.2, 0.3, 0.8, 1.3, 1.7, 2.2,
      2.6, 3, 3.4, 3.7, 4, 4.4, 4.6, 4.9, 5.2,
    ],
    [
      -3.4, -3.4, -2.2, -1.8, -1.6, -1.2, -0.7, -0.2, 0.3, 0.8, 1.3, 1.8, 2.3,
      2.7, 3.1, 3.5, 3.9, 4.2, 4.6, 5.1, 5.8, 6.3,
    ],
    [
      -3.4, -2.2, -1.8, -1.8, -1.6, -1.2, -0.7, -0.2, 0.3, 0.8, 1.3, 1.8, 2.3,
      2.8, 3.2, 3.6, 4.3, 5.1, 6.1, 7, 7.7, 8.1,
    ],
  ],
};

/** Middle of the bay, round which the crescent runs. */
const BAY: Point = [-177, 50];
const TOP = 14.6;
const BEIGE = paint("#c3b194", 0.2);
const RIDGES = paint("#a48f72", 0.2);
const CREAM = paint("#ded6c6", 0.2);
const RED = paved("#9a5745", 2.4, 0.8);
const STRIPE = paint("#c08a72", 0.2);
const TEAL = facade("#c9d6d5", "#2c6f78", {
  pane: 2.4,
  storey: 3.4,
  band: 0.03,
  pier: 0.03,
  depth: 0,
});
const FERN = louvres("#3f5444", 4, 0.5);
const SCREEN = lamp("#29307e", 0.55);
const IKEA = paint("#1d56a4", 0.25);
const CRIMSON = paint("#97274a", 0.25);
const TERRACE = facade("#d8cfbd", "#2b3a40", {
  pane: 3.4,
  storey: 4.8,
  band: 0.12,
  pier: 0.09,
  depth: 0.5,
});
const RAIL = paint("#9fb7b8");
const CLOTHS = ["#a8322c", "#2f6d5d", "#d8d0be", "#c98c3a", "#3a6fa0"].map(
  (c) => paint(c, 0.15),
);
const GLASS_ROOF = facade("#c4d0d3", "#3d6478", {
  pane: 2.2,
  storey: 2.2,
  band: 0.08,
  pier: 0.08,
  depth: 0,
});

/** The mall from the hotel in the north round the bay to its southern end. */
const RING: Point[] = [
  [-67.2, -37.7],
  [-54.9, -18.1],
  [-49.9, -5.6],
  [-43.7, 20.5],
  [-43.6, 34.5],
  [-40.4, 49.5],
  [-44.8, 80.7],
  [-52.7, 103.1],
  [-65.5, 123.8],
  [-80.4, 141.3],
  [-42.2, 178.5],
  [-24.8, 196.4],
  [13.3, 220.8],
  [63.2, 238.3],
  [73.4, 212.1],
  [94, 210.3],
  [102.3, 219],
  [113.3, 223.8],
  [125.4, 224.1],
  [136.6, 219.8],
  [145.3, 211.5],
  [150.2, 200.5],
  [150.5, 188.6],
  [146.1, 177.4],
  [132.5, 165.8],
  [138.7, 145],
  [152.2, 149.2],
  [163.7, 114.3],
  [146.7, 110.4],
  [148.6, 104],
  [163, 108.2],
  [170.2, 87.7],
  [168, 57.4],
  [154.1, 57.8],
  [151.9, 29],
  [165.1, 27.9],
  [168.6, -4.7],
  [152.6, -54],
  [134.3, -93.7],
  [120.6, -87.9],
  [108.2, -115.3],
  [119.8, -122.1],
  [107.5, -142.6],
  [87.2, -163.5],
  [78.2, -154.5],
  [46.3, -186.5],
  [58.2, -198],
  [14.6, -237.8],
  [4.2, -230],
  [-11.8, -197.6],
  [-38.5, -208.1],
  [-32.7, -229.9],
  [-52.9, -238.4],
  [-61.8, -217.3],
  [-99.2, -208],
  [-114.1, -193.3],
  [-125.7, -196.7],
  [-148.6, -130],
  [-152.2, -80.9],
  [-124.8, -77.5],
  [-88.4, -59.6],
];

/** Lanes along the mall and into the shops; the ground there lies above its foot. */
const LANES: Way[] = [
  // biome-ignore format: a list of places
  { line: [[158.7, -49.9], [159.9, -44.7], [161.7, -35.6], [164, -26.7], [165.3, -22.4], [167.1, -19.3], [169.9, -18.1]], half: 3.55, high: 5.8 },
  // It turns round inside of the shops.
  // biome-ignore format: a list of places
  { line: [[435.7, 28.9], [432, 27.9], [428.9, 25.9], [427.8, 24.6], [427, 23.2], [426.2, 20.7], [426.4, 17.5], [427.3, 14.5], [428.9, 13], [430.9, 11.8], [433, 11.3], [435, 11.3], [436.8, 11.7], [438.2, 12.7], [439.3, 13.9], [440.7, 16.4], [441.5, 19.3], [442.7, 22], [445, 24.8], [446.7, 27.1], [448.8, 28.9]], half: 3.55, high: 7.2 },
];

/** Zigzag bands of the shop walls along Crescent Drive. */
function zigzag(f: Front, s0: number, s1: number, y0: number, y1: number) {
  const n = Math.max(Math.round((s1 - s0) / 3.2), 2);
  const w = (s1 - s0) / n;
  const rows = Math.floor((y1 - y0 - 1) / 1.75);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const y = y0 + j * 1.75 + (i % 2);
      const e = y0 + j * 1.75 + 1 - (i % 2);
      f.quad(
        RIDGES,
        [s0 + i * w, y, 0.07],
        [s0 + (i + 1) * w, e, 0.07],
        [s0 + (i + 1) * w, e + 0.85, 0.07],
        [s0 + i * w, y + 0.85, 0.07],
      );
    }
}

/** Shops on two floors with a glass box, or a wall of striped stone. */
function streetFronts(m: Street) {
  near(m, () => {
    for (let i = 24; i < 56; i++) {
      const f = new Front(m, RING[i], RING[i + 1]);
      if (f.long < 13) continue;
      const kind = i % 3;
      if (kind === 2) {
        f.flat(RED, 0.1, f.long - 0.1, -3, 11.4, 0.06);
        for (let y = 0.6; y < 11; y += 1.9)
          f.flat(STRIPE, 0.1, f.long - 0.1, y, y + 0.42, 0.09);
        f.block(DARK, f.long / 2 - 2.4, f.long / 2 + 2.4, -3, 4.6, 0.5);
      } else {
        const side = kind ? 0 : f.long - 9;
        zigzag(f, kind ? 9 : 0.2, kind ? f.long - 0.2 : f.long - 9, 5.2, TOP);
        f.flat(shopGlass(), 0.6, f.long - 0.6, 0, 4.5, 0.07);
        f.block(TEAL, side + 0.2, side + 8.8, 4.4, 11.4, 1.7);
        f.block(PALE, side - 0.2, side + 9.2, 11.4, 11.9, 2);
      }
      f.done();
    }
  });
}

/** Terraces towards the bay: two floors, awnings and a long screen above. */
function terraces(m: Street) {
  const [first, second] = [4.6, 9.4];
  // The screen hangs on both sides of the vault, not along the whole crescent.
  for (const [line, from, to] of [
    [arc(BAY, 134, -79, -16.5, 18), 9, 18],
    [arc(BAY, 134, -2, 43, 14), 0, 8],
  ] as [Point[], number, number][]) {
    const back = line.map(([x, z]): Point => {
      const k = 12 / 133.5;
      return [x + (x - BAY[0]) * k, z + (z - BAY[1]) * k];
    });
    const ring = [...line, ...back.reverse()];
    m.tower(
      [
        { y: -4, p: ring },
        { y: 11.4, p: ring },
      ],
      TERRACE,
      null,
    );
    const lid = swell(ring, 1.9);
    m.tower(
      [
        { y: 11.4, p: lid },
        { y: 12.1, p: lid },
      ],
      CREAM,
      PALE,
    );
    for (let i = from + 1; i <= to; i++) {
      const f = new Front(m, line[i - 1], line[i]);
      f.block(SCREEN, 0, f.long, 12.1, 15.6, -1.2, -1.7);
      f.done();
    }
    near(m, () => {
      for (let i = 1; i < line.length; i++) {
        const f = new Front(m, line[i - 1], line[i]);
        f.block(CREAM, 0, f.long, first, first + 0.7, 1.7);
        f.flat(RAIL, 0, f.long, first + 0.7, first + 1.7, 1.6);
        f.block(CREAM, 0, 0.9, -3, 11.4, 0.7);
        f.quad(
          CLOTHS[i % CLOTHS.length],
          [1.4, 2.9, 2.2],
          [f.long - 0.6, 2.9, 2.2],
          [f.long - 0.6, 3.8, 0.1],
          [1.4, 3.8, 0.1],
        );
        f.flat(CREAM, 1.2, f.long - 0.3, second, second + 0.5, 0.1);
        f.done();
      }
    });
  }
}

/** The hall of glass on the axis of the bay with its wide arch of ribs. */
function vault(m: Street) {
  const turn = -8.7;
  const rad = (turn * Math.PI) / 180;
  const [ux, uz] = [Math.cos(rad), Math.sin(rad)];
  /** `r` metres from the middle of the bay, `d` to the right of the axis. */
  const at = (r: number, d: number): Point => [
    BAY[0] + ux * r - uz * d,
    BAY[1] + uz * r + ux * d,
  ];
  barrel(
    m,
    [128, 160, 192, 224, 256, 276].map((r) => at(r, 0)),
    29,
    9.5,
    16,
    PANES,
    10,
  );
  // Three arches, each wider than the one behind it, joined by dark slats.
  const arch = (r: number, a: number, b: number) => (t: number) => {
    const [x, z] = at(r, -Math.cos(t * Math.PI) * a);
    return [x, Math.sin(t * Math.PI) ** 0.86 * b - 3, z] as Vec;
  };
  const rims = [
    arch(128, 14.6, 28.5),
    arch(125.5, 17.4, 30.4),
    arch(121, 19.6, 32),
  ];
  rims.forEach((rim, i) => {
    const next = rims[i + 1];
    if (next)
      m.sheet(
        20,
        1,
        (u, v) => {
          const [p, q] = [rim(u), next(u)];
          return p.map((c, k) => c + (q[k] - c) * v) as Vec;
        },
        i ? FERN : TEAL,
        [70, 4],
      );
    near(m, () =>
      m.bar(
        Array.from({ length: 21 }, (_, k) => rim(k / 20)),
        0.55,
        WHITE,
        4,
      ),
    );
  });
  m.sheet(
    16,
    1,
    (u, v) => {
      const [x, y, z] = rims[0](u);
      return [x, -3 + (y + 3) * v, z];
    },
    TEAL,
  );
  near(m, () => {
    const door = new Front(m, at(127.4, -14.4), at(127.4, 14.4));
    door.block(CREAM, 7, 21.8, 2.4, 3.2, 3);
    door.flat(shopGlass(), 8, 20.8, -3, 2.4, 0.3);
    door.done();
    const [x, z] = at(118, 3);
    standingLetters(m, "IMAGINE", [x, -1.05, z], -Math.PI / 2 - rad, {
      high: 2.2,
      deep: 0.6,
      font: "sans",
      light: "front",
    });
  });
}

function mall(m: Street) {
  hall(m, RING, -5, TOP, BEIGE, { trim: CREAM, roof: ROOF });
  lined(m, RING, LANES[0], shopGlass());
  // The outer street of shops under glass and the inner one under white vaults.
  barrel(m, arc(BAY, 286, -59, -15, 14), 13, TOP - 0.4, 3.6, GLASS_ROOF);
  barrel(m, arc(BAY, 286, -3, 21, 8), 13, TOP - 0.4, 3.6, GLASS_ROOF);
  barrel(m, arc(BAY, 202, -56, -17, 10), 11, TOP - 0.4, 3.4, WHITE);
  barrel(m, arc(BAY, 206, 0, 27, 7), 11, TOP - 0.4, 3.4, WHITE);
  // Round tower with slats beside the northern entrance.
  const drum = (r: number) => arc([-85, -219], r, 0, 345, 23);
  m.tower(
    [
      { y: -3, p: drum(15.5) },
      { y: 13, p: drum(16.5) },
      { y: 17, p: drum(20) },
    ],
    louvres("#5b5148", 3, 0.7),
    PALE,
  );
  // Drum of the games hall in the south.
  mass(m, arc([119.7, 193.6], 30, 0, 348, 29), -4, 17.4, CREAM, WHITE);
  for (const [b, top] of [
    [[-140, -180, -112, -120], 17],
    [[28, -190, 62, -170], 17.6],
    [[116, 40, 148, 92], 17.6],
    [[-20, 150, 44, 200], 17.2],
  ] as [Box, number][])
    hall(m, box(b), TOP - 1, top, PALE, { roof: WHITE, lip: 0.5 });
  let seed = 40;
  for (const b of [
    [-108, -178, -40, -98],
    [-36, -160, 24, -110],
    [40, -112, 74, -46],
    [92, -84, 128, -10],
    [-24, 58, 12, 140],
    [44, 48, 90, 196],
    [116, 98, 140, 158],
    [-62, -96, -28, -60],
  ] as Box[])
    machines(m, b, TOP - 0.8, seed++, 0.62);
}

/** Shops bridged over the boulevard, with a covered drive below them. */
function bridge(m: Street) {
  const ring: Point[] = [
    [152.6, -54],
    [168.6, -4.7],
    [239.8, -12],
    [303, -38],
    [294.9, -86],
    [227.4, -75.1],
    [212, -84],
  ];
  m.plate({ y: 6.05, p: ring }, SHADE);
  mass(m, ring, 6.05, 15.4, BEIGE, PALE, { trim: STRIPE });
  machines(m, [176, -66, 288, -20], 14.5, 71, 0.35);
  near(m, () => {
    // Columns stand on the pavements beside the lanes below.
    for (const [x, z] of [
      [170, -48],
      [178.9, -12.9],
      [199.9, -58],
      [207.7, -22],
      [231, -64],
      [236, -20],
      [260.1, -72],
      [268, -34],
      [290, -74],
      [294, -46],
    ])
      m.box([x, -1, z], [1.6, 7.1, 1.6], CREAM);
    for (let i = 0; i < ring.length; i++) {
      const f = new Front(m, ring[i], ring[(i + 1) % ring.length]);
      f.flat(DARK, 0.3, f.long - 0.3, 6.2, 9.4, 0.06);
      f.done();
    }
  });
}

/** The blue store and the large shops south of it. */
function eastShops(m: Street) {
  const ikea: Point[] = [
    [334.3, -217.8],
    [304.7, -208.2],
    [314.6, -177.9],
    [270.1, -162.1],
    [296.9, -89.4],
    [441.8, -145.3],
    [416.3, -226.6],
    [343.1, -197],
  ];
  mass(m, ikea, -2, 16.4, IKEA, ROOF);
  const shops: Point[] = [
    [415.9, -135.3],
    [296.9, -89.4],
    [303.2, -72.8],
    [308.5, -52.5],
    [322.5, 33.9],
    [388.2, 22.6],
    [391.5, 46.8],
    [431.2, 40.7],
    [428.6, 24.1],
    [479.5, 16.6],
    [473.8, -15.2],
    [499.7, -19.1],
    [525.8, -60.6],
    [494.2, -87.8],
    [480.7, -105.8],
    [431.5, -99.1],
  ];
  mass(m, shops, -2, 15.6, BEIGE, ROOF, { trim: CREAM });
  lined(m, shops, LANES[1], BEIGE);
  // Fields of solar panels cover the roof, north of them lies a strip of glass.
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++)
      if (i < 5 || j < 3)
        solar(
          m,
          [330 + i * 26, -78 + j * 25, 352 + i * 26, -57 + j * 25],
          14.9,
          4.2,
        );
  mass(
    m,
    [
      [320, -88],
      [412, -122],
      [424, -96],
      [330, -78.6],
    ],
    14,
    17,
    PALE,
    GLASS_ROOF,
    { edge: 0.2 },
  );
  machines(m, [350, -186, 420, -150], 15.6, 81, 0.6);
  m.box([298, -2, -214], [26, 16.6, 26], WHITE, 0.35);
  near(m, () => {
    const look = {
      font: "heavy",
      color: "#f6cf1c",
      deep: 0.15,
      light: "front",
      high: 5.4,
      strong: 0.5,
    } as const;
    words(m, new Front(m, ikea[3], ikea[4]), "IKEA", 38, 12.3, look);
    words(m, new Front(m, ikea[6], ikea[7]), "IKEA", 40, 12.3, look);
    const wall = new Front(m, shops[3], shops[4]);
    wall.flat(CRIMSON, 0.3, 62, -2, 9.8, 0.06);
    wall.flat(shopGlass(), 24, 42, -1, 4.6, 0.12);
    wall.done();
    const south = new Front(m, shops[4], shops[5]);
    south.flat(shopGlass(), 4, south.long - 4, 1, 5.6, 0.08);
    zigzag(south, 1, south.long - 1, 7, 15);
    south.done();
  });
}

const crescent = place(
  "Dubai Festival City Mall",
  FESTIVAL,
  FESTIVAL_GROUND,
  (m) => {
    mall(m);
    terraces(m);
    vault(m);
    streetFronts(m);
    bridge(m);
    eastShops(m);
  },
);

export const festivalMall: Place = {
  ...crescent,
  build: () => cutOut(crescent.build(), LANES),
};
