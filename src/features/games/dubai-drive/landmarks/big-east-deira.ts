// City Centre Deira: terracotta halls under three white tents, the pale new
// wing at the metro station, the hotels Pullman and Aloft and the car park on
// Baniyas Road. After photographs of 2018 to 2024 and the satellite picture of
// 13 December 2026.
import {
  arc,
  arches,
  type Box,
  box,
  DARK,
  DECK,
  Front,
  hall,
  Marks,
  machines,
  mass,
  mast,
  PALE,
  type Place,
  place,
  SHADE,
  screens,
  shopGlass,
  solar,
  UNIT,
  WHITE,
  words,
} from "./big-east-kit";
import {
  fabric,
  facade,
  type Model,
  metal,
  paint,
  paved,
  turned,
} from "./coat";
import { swell } from "./emirates-mall-kit";
import type { Point } from "./kit";
import { cutOut, lined, type Way } from "./passage";
import type { Street } from "./street-core";
import { near } from "./street-kit";

const TERRA = paint("#a5563a", 0.34);
const CORNICE = paint("#e4ddcf", 0.3);
const ROSE = paved("#d2b5a0", 2.4, 1.2);
const GRANITE = paved("#80604f", 1.6, 0.8);
const TAN = paved("#c79a72", 3, 1.5);
const ZINC = metal("#a9adb0", 0.1);
const TENT = fabric("#efece3", 0.5);
const BLUE = "#2f79b8";
const ARCH_GLASS = facade("#d9dcd8", "#54757c", {
  pane: 2,
  storey: 2,
  band: 0.05,
  pier: 0.05,
  depth: 0,
});

/** Halls of the first mall, 15 m high. */
const OLD: Point[] = [
  [21.9, 138.3],
  [-37.3, 216.9],
  [49.8, 274],
  [140.8, 338.1],
  [215.6, 394.6],
  [269.7, 402.1],
  [276.5, 394.8],
  [306.3, 399.5],
  [352, 334],
  [354.3, 315],
  [320.3, 251.2],
  [301.2, 236.1],
  [312, 218.2],
  [258.4, 180.2],
  [200.6, 138.1],
  [176.2, 170.7],
  [81.6, 87.6],
  [73.2, 78.2],
  [69.4, 73.5],
  [51.2, 95.5],
];
/** The wing at Al Ittihad Road with its round corners. */
const NEW: Point[] = [
  [-38.7, -11.5],
  [-52.4, 51.3],
  [-57.3, 70.4],
  [-37.5, 82.4],
  [-49.7, 103.2],
  [-45.7, 116.7],
  [-39.1, 129.1],
  [-28.2, 139.9],
  [-10.3, 146.3],
  [4.5, 125.7],
  [36.2, 83.1],
  [72.9, 32.8],
  [-5.7, -25.6],
  [-22, -22],
];
/**
 * Lanes beside, below and through the houses, half of their width with the kerbs. The
 * ground lies up to 1.3 m above the foot of the model.
 */
const LANES: Way[] = [
  // biome-ignore format: a list of places
  { line: [[266, 178.3], [269.7, 182], [272.7, 184.1], [300, 207.6], [308.1, 214.5], [312, 217.8]], half: 3.55, high: 6 },
  // biome-ignore format: a list of places
  { line: [[262, 178.6], [258.4, 180.2], [255.4, 183.6], [253.9, 186.2], [204, 256], [151.4, 323.9], [134.9, 345.8], [132, 349.6]], half: 3.05, high: 6 },
  // biome-ignore format: a list of places
  { line: [[253.4, 165.1], [244.5, 172.6]], half: 3.05, high: 6 },
  // biome-ignore format: a list of places
  { line: [[91, 357.2], [109, 335]], half: 3.55, high: 6 },
  // biome-ignore format: a list of places
  { line: [[162, 366.5], [165.1, 368.2], [168.2, 370.2], [172.3, 373.9], [175.6, 377.8], [177.7, 383.1], [180.8, 387.9], [186, 391.6], [190.1, 393.4]], half: 3.05, high: 6 },
  // biome-ignore format: a list of places
  { line: [[321.1, 414.8], [336, 415.6], [350.6, 415.8], [365.1, 414.4]], half: 3.05, high: 6 },
];
const [LOW, HIGH] = [15, 17.4];
/** Middle of the round corner towards the metro station. */
const DRUM: Point = [-23, -7];

/** White tent on a ring of square windows, with a mast at its peak. */
function tent(m: Model, [x, z]: Point, r: number) {
  const wall = facade("#e4ddcf", "#5d6b70", {
    pane: 3,
    storey: 4.55,
    band: 0.35,
    pier: 0.45,
    depth: 0.2,
  });
  const ring = arc([x, z], r, 0, 345, 23);
  m.tower(
    [
      { y: LOW - 1, p: ring },
      { y: 19.4, p: ring },
    ],
    wall,
    null,
  );
  // The cloth hangs in a curve from the peak to the rim.
  turned(
    m,
    [x, 0, z],
    [
      [r + 1.6, 18.9],
      [r * 0.8, 21.2],
      [r * 0.55, 23.4],
      [r * 0.32, 26.2],
      [r * 0.14, 29.8],
      [r * 0.05, 33],
    ],
    TENT,
    24,
  );
  near(m, () => {
    m.box([x, 30, z], [0.5, 6.5, 0.5], WHITE);
    for (const p of ring.filter((_, i) => i % 4 === 0))
      m.bar(
        [
          [p[0], 19.2, p[1]],
          [x + (p[0] - x) * 1.35, LOW - 0.6, z + (p[1] - z) * 1.35],
        ],
        0.07,
        WHITE,
        4,
      );
  });
}

/** Entrance under a wide round arch, as on both long sides. */
function archway(m: Street, f: Front, s: number, out = 5) {
  const r = 10.6;
  f.block(TERRA, s - 16, s + 16, -1, LOW + 1.4, out);
  f.block(CORNICE, s - 16.4, s + 16.4, LOW + 0.4, LOW + 1.5, out + 0.5);
  const mid = { mid: s, half: r, sill: -1, spring: 3.2 };
  f.pane(ARCH_GLASS, { ...mid, d: out + 0.05, steps: 14 });
  near(m, () => {
    f.hood(CORNICE, { ...mid, d: out, steps: 14 }, 1.5, 0.7);
    // The canopy hangs over the lane before the doors, high enough for coaches.
    f.block(ZINC, s - r + 1, s + r - 1, 5.9, 6.3, out + 3, out);
    f.flat(shopGlass(), s - 6, s + 6, -1, 3.6, out + 0.12);
    arches(f, s, 8.6, 0.5, out + 0.1);
    words(
      m,
      f,
      "CITY CENTRE",
      s,
      7.6,
      {
        high: 1.05,
        color: BLUE,
        light: "front",
        strong: 0.6,
      },
      out + 0.16,
    );
  });
}

function halls(m: Street) {
  hall(m, OLD, -2, LOW, TERRA, { trim: CORNICE });
  tent(m, [80, 212], 20);
  tent(m, [183, 288], 25);
  tent(m, [268, 355], 18);
  for (const [b, top] of [
    [[310, 280, 346, 328], 18.4],
    [[196, 176, 234, 222], 17],
    [[-6, 196, 40, 240], 17],
  ] as [Box, number][])
    hall(m, box(b), LOW - 1, top, PALE, { roof: WHITE, lip: 0.5 });
  solar(m, [236, 192, 292, 246], LOW - 0.6);
  let seed = 12;
  for (const b of [
    [30, 120, 74, 176],
    [92, 124, 168, 188],
    [108, 200, 156, 262],
    [44, 236, 130, 296],
    [214, 236, 262, 322],
    [150, 316, 238, 372],
  ] as Box[])
    machines(m, b, LOW - 0.7, seed++, 0.6);
  // Both long fronts: panels between white cornices, arches over the doors.
  const east = new Front(m, OLD[12], OLD[13]);
  // On this side a lane passes right before the doors.
  archway(m, east, 31, 0.3);
  lined(m, OLD, LANES[0], shopGlass());
  lined(m, OLD, LANES[1]);
  lined(m, OLD, LANES[2]);
  east.done();
  const west = new Front(m, OLD[0], OLD[1]);
  archway(m, west, 48);
  west.done();
  near(m, () => {
    for (const i of [13, 15, 2, 3, 10]) {
      const f = new Front(m, OLD[i], OLD[i + 1]);
      f.block(CORNICE, 0.2, f.long - 0.2, 4.6, 5.1, 0.3);
      for (let s = 6; s < f.long - 6; s += 11.5) {
        f.block(TERRA, s - 0.7, s + 0.7, -1, LOW - 1, 0.5);
        if (i === 13 || i === 15)
          f.flat(shopGlass(), s + 1.6, s + 9, -0.6, 3.9, 0.07);
      }
      f.done();
    }
  });
}

/** Pale stone, granite and zinc; cars park behind the slots below. */
function newWing(m: Street) {
  hall(m, NEW, -2, HIGH, ROSE, { trim: ZINC, roof: WHITE });
  // Drum at the corner towards the metro station with the name of the mall.
  const corner = arc(DRUM, 19, 0, 345, 23);
  m.tower(
    [
      { y: -2, p: corner },
      { y: 17.2, p: corner },
    ],
    GRANITE,
    null,
  );
  m.tower(
    [
      { y: 17.2, p: swell(corner, -0.7) },
      { y: 21, p: swell(corner, -0.7) },
    ],
    ZINC,
    WHITE,
  );
  machines(m, [2, 8, 46, 66], HIGH - 0.7, 31, 0.5);
  machines(m, [-40, 84, 2, 122], HIGH - 0.7, 32, 0.5);
  near(m, () => {
    // The board bends with the drum and looks north-west.
    const board = arc(DRUM, 19.25, 256, 194, 10);
    for (let i = 1; i < board.length; i++) {
      const f = new Front(m, board[i - 1], board[i]);
      f.flat(PALE, 0, f.long, 3.2, 14.6, 0.05);
      f.flat(DARK, 0, f.long, 2.9, 3.2, 0.05);
      f.flat(DARK, 0, f.long, 14.6, 14.9, 0.05);
      f.done();
    }
    const [a, b] = [
      arc(DRUM, 19.4, 233, 0, 1)[0],
      arc(DRUM, 19.4, 217, 0, 1)[0],
    ];
    const f = new Front(m, a, b);
    arches(f, f.long / 2, 7.4, 0.85, 0.5);
    const look = { color: BLUE, light: "front", strong: 0.5 } as const;
    for (const [text, small, at] of [
      ["CITY CENTRE", "DEIRA", 239],
      ["سيتي سنتر", "ديرة", 211],
    ] as [string, string, number][]) {
      const [p, q] = [at + 8, at - 8].map((k) => arc(DRUM, 19.3, k, 0, 1)[0]);
      const g = new Front(m, p, q);
      words(m, g, text, g.long / 2, 5.6, { ...look, high: 1.1 }, 0.35);
      words(m, g, small, g.long / 2, 4.1, { ...look, high: 0.55 }, 0.35);
    }
    f.done();
    // Long north-eastern side: two rows of slots of the car park below shops.
    const side = new Front(m, NEW[11], NEW[12]);
    side.flat(TAN, 0.3, side.long - 0.3, -1, HIGH - 1, 0.05);
    for (const y of [0.4, 3.3])
      for (let s = 3; s < side.long - 9; s += 8.2)
        side.flat(SHADE, s, s + 7.4, y, y + 1.4, 0.1);
    side.block(ZINC, 0, side.long, HIGH - 1.4, HIGH, 0.4);
    side.done();
    const west = new Front(m, NEW[0], NEW[1]);
    west.flat(TAN, 0.3, west.long - 0.3, 2.4, 11, 0.05);
    west.flat(shopGlass(), 1, west.long - 1, -1.4, 2.4, 0.07);
    for (let s = 6; s < west.long - 4; s += 9.4)
      west.flat(BANNERS[Math.round(s / 9.4) % 3], s, s + 2.2, 3.4, 10, 0.1);
    west.block(ZINC, 0, west.long, 11, 11.8, 0.6);
    west.done();
  });
}
const BANNERS = ["#4f9c86", "#8a76ad", "#d4707f"].map((c) => paint(c, 0.2));

/** Hotel over a rose-coloured foot, with a dark crown and balconies. */
function pullman(m: Street) {
  const cream = facade("#dccfbd", "#33414b", {
    pane: 3.3,
    storey: 3.5,
    band: 0.42,
    pier: 0.5,
    depth: 0.2,
  });
  const foot: Point[] = [
    [328, 408.6],
    [343.1, 415.6],
    [422.4, 306.1],
    [331, 237.5],
    [320.3, 251.2],
    [394.9, 315.3],
  ];
  hall(m, foot, -2, 18, ROSE_WALL, { roof: PALE });
  lined(m, foot, LANES[5], ROSE_WALL);
  const slab: Point[] = [
    [346, 393],
    [354.5, 397.5],
    [418.5, 308],
    [330.5, 241.5],
    [324.5, 249.8],
    [399, 309.5],
  ];
  m.tower(
    [
      { y: 17, p: slab },
      { y: 44, p: slab },
    ],
    cream,
    null,
  );
  m.tower(
    [
      { y: 44, p: slab },
      { y: 44.2, p: swell(slab, 1.1) },
      { y: 45, p: swell(slab, 1.1) },
      { y: 45.2, p: swell(slab, -0.6) },
      { y: 51, p: swell(slab, -0.6) },
    ],
    CROWN,
    UNIT,
  );
  // Lower block at the southern corner with a terrace on its roof.
  const low: Point[] = [
    [326, 408],
    [341, 415],
    [352, 400],
    [337.5, 391],
  ];
  m.tower(
    [
      { y: 10, p: low },
      { y: 33, p: low },
    ],
    cream,
    PALE,
  );
  m.tower(
    [
      { y: 33, p: swell(low, 0.8) },
      { y: 36, p: swell(low, 0.8) },
    ],
    CROWN,
    null,
  );
  near(m, () => {
    const creek = new Front(m, foot[1], foot[2]);
    const street = new Front(m, foot[2], foot[3]);
    for (const f of [creek, street]) {
      for (const [a, b] of [
        [6, f.long * 0.52],
        [f.long * 0.62, f.long - 5],
      ]) {
        f.block(ROSE_WALL, a, b, -1, 15.6, 2.2);
        for (const y of [3.4, 7, 10.6])
          f.flat(SHADE, a + 5, b - 3, y, y + 1, 2.26);
      }
      // Tall portal with a round head between both halves.
      const mid = f.long * 0.57;
      f.block(CROWN, mid - 3.4, mid + 3.4, -1, 51.3, 1.6, -4);
      f.hood(CROWN, { mid, half: 1.9, sill: 50, spring: 51.2, d: 1.4 }, 0.8);
      f.flat(shopGlass("#4a4e52"), mid - 2, mid + 2, 0, 46, 1.68);
      f.done();
    }
    for (const [a, b, name] of [
      [slab[1], slab[2], "pullman CITY CENTRE RESIDENCES"],
      [slab[2], slab[3], "pullman"],
    ] as [Point, Point, string][]) {
      const f = new Front(m, a, b);
      for (let s = 9; s < f.long - 6; s += 13.2)
        for (let y = 18; y < 43; y += 3.5)
          f.block(CROWN, s, s + 5, y, y + 1.1, 1.3);
      words(
        m,
        f,
        name,
        f.long * 0.3,
        48,
        {
          high: 1.5,
          color: "#f3efe6",
          font: "round",
          light: "front",
        },
        -0.45,
      );
      words(
        m,
        f,
        "بولمان سيتي سنتر",
        f.long * 0.78,
        48,
        {
          high: 1.4,
          color: "#f3efe6",
          light: "front",
        },
        -0.45,
      );
      f.done();
    }
  });
}
const ROSE_WALL = paved("#c9a08c", 3, 1.5);
const CROWN = metal("#4a4b50", 0.05);

/** Slab of blue glass between the car park and Baniyas Road. */
function aloft(m: Street) {
  const ring: Point[] = [
    [96.2, 335],
    [87.7, 346.6],
    [125.6, 374.2],
    [180, 392.5],
    [184.5, 389],
    [188.8, 381.1],
    [134.1, 362.6],
  ];
  for (const i of [3, 4]) lined(m, ring, LANES[i]);
  const teal = facade("#b9cfd1", "#2a7d8f", {
    pane: 1.9,
    storey: 3.6,
    band: 0.16,
    pier: 0.04,
    depth: 0,
  });
  m.tower(
    [
      { y: 5, p: ring },
      { y: 48, p: ring },
    ],
    teal,
    null,
  );
  m.tower(
    [
      { y: 48, p: swell(ring, 0.7) },
      { y: 52, p: swell(ring, 0.7) },
    ],
    facade("#8fa3a8", "#2b525e", {
      pane: 1.2,
      storey: 4,
      band: 0.1,
      pier: 0.3,
      depth: 0,
    }),
    UNIT,
  );
  m.tower(
    [
      { y: -2, p: swell(ring, -0.6) },
      { y: 5, p: swell(ring, -0.6) },
    ],
    shopGlass("#8d8a84"),
    null,
  );
  near(m, () => {
    const f = new Front(m, ring[1], ring[2]);
    words(
      m,
      f,
      "aloft",
      f.long / 2,
      50,
      {
        high: 2.2,
        font: "round",
        color: "#f2f2ee",
        light: "front",
      },
      0.8,
    );
  });
}

function carPark(m: Street) {
  const ring: Point[] = [
    [68.5, 351.6],
    [94.8, 322.8],
    [19.4, 269.4],
    [-43.8, 223.2],
    [-62.1, 246.9],
    [-76.4, 271.9],
    [-54.9, 289.8],
    [-6.3, 311.4],
  ];
  const deck = 12.4;
  mass(
    m,
    ring,
    -2,
    deck + 1.2,
    facade("#cbb39d", "#242220", {
      pane: 6,
      storey: 3.1,
      band: 0.4,
      pier: 0.06,
      depth: 0.9,
    }),
    DECK,
    { edge: 1.2, trim: CORNICE },
  );
  near(m, () => {
    new Marks().field([-34, 250, 68, 320], deck + 0.02, "x", 5.2).done(m);
    for (const [x, z] of [
      [-40, 262],
      [-6, 284],
      [30, 306],
      [62, 326],
    ])
      mast(m, [x, deck, z], 6, 0.6);
    const f = new Front(m, ring[7], ring[0]);
    screens(f, [2.8, 12.4], 77, TERRA, {
      share: 0.3,
      wide: 6,
      high: 3.1,
      out: 0.2,
    });
    f.done();
  });
}

const centre = place(
  "City Centre Deira",
  [5700, -6300],
  {
    from: [5550, -6400],
    rows: [
      [-0.2, -0.2, -0.2, -0.1, 0, 0.1, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.3],
      [-0.2, -0.2, -0.2, 0, 0.2, 0.4, 0.5, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6],
    ],
  },
  (m) => {
    halls(m);
    newWing(m);
    pullman(m);
    aloft(m);
    carPark(m);
  },
);
export const deira: Place = {
  ...centre,
  build: () => cutOut(centre.build(), LANES),
};
export const deiraParts: Place[] = [deira];
