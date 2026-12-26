// City Centre Mirdif: the mall with its halls above the roof, the western car
// park along Sheikh Mohammed bin Zayed Road, the two eastern ones and the
// garden before the glass entrance on 8th Street. After photographs of 2022 to
// 2026 and the satellite picture of 13 December 2026.
import {
  ASPHALT,
  arches,
  type Box,
  box,
  canopy,
  chance,
  DARK,
  DECK,
  Front,
  type Ground,
  hall,
  lantern,
  Marks,
  machines,
  mast,
  PALE,
  type Place,
  place,
  ROOF,
  SHADE,
  screens,
  shopGlass,
  solar,
  UNIT,
  WHITE,
  words,
} from "./big-east-kit";
import {
  type Finish,
  facade,
  louvres,
  type Model,
  metal,
  paint,
  panels,
  paved,
  type Vec,
  weave,
} from "./coat";
import { swell } from "./emirates-mall-kit";
import type { Point } from "./kit";
import type { Street } from "./street-core";
import { near } from "./street-kit";
import { standingLetters } from "./street-signs";

const AT: Point = [13412, -2102];
const OCHRE = paint("#c99a5b");
const BRICKS = paved("#c8985a", 3.2, 1.6);
const RUST = paved("#bd8049", 3.2, 1.6);
const YELLOW = paint("#d8b75f");
const SAND = paved("#cdb491", 1.4, 0.7);
const WOOD = metal("#4b3a31");
const BLUE = "#2f79b8";
const SLATE = metal("#7587a0", 0.1);
const LOUVRE = louvres("#6d7b8b", 2.6, 0.62);
const POOL_GLASS = facade("#9db1b2", "#23687f", {
  pane: 3,
  storey: 3.1,
  band: 0.035,
  pier: 0.03,
  depth: 0,
});
const SOFFIT = panels("#d7d8d2", 1.6, 1.6);
const ROOMS = facade("#3c332d", "#2a5f73", {
  pane: 1.7,
  storey: 4,
  band: 0.22,
  pier: 0.08,
  depth: 0.15,
});

/** Storeys of the car parks, counted from the ground at the middle. */
const FLOOR = 3.3;
const RACKS = facade("#c99a5b", "#232120", {
  pane: 5.2,
  storey: FLOOR,
  band: 0.42,
  pier: 0.07,
  depth: 0.9,
});
const FRETS = weave("#e2ded3", "#87837b", 1.1);

/** The western car park, from its north-eastern corner against the clock. */
const WEST: Point[] = [
  [-72.1, -361.7],
  [-145.8, -363.7],
  [-151.9, -359.5],
  [-156.9, -332.9],
  [-167.9, -236.6],
  [-182.7, -183.6],
  [-205.5, -92],
  [-193.2, -87.7],
  [-197.4, -73.1],
  [-207.4, -48.8],
  [-212.4, -29.1],
  [-213.3, -19.6],
  [-210.1, 182],
  [-155.2, 282.8],
  [-140.7, 275.3],
  [-132.2, 289.9],
  [-58.6, 311],
  [-57.1, 245.8],
  [-97.8, 243.5],
];
const TOP = 3 * FLOOR;

/** An open car park: racks all round, a parapet, and its uppermost deck. */
function racks(m: Model, ring: Point[], deck: number, foot: number) {
  const top = deck + 1.4;
  const inner = swell(ring, -0.35);
  m.tower(
    [
      { y: foot, p: ring },
      { y: top, p: ring },
    ],
    RACKS,
    null,
  );
  m.tower(
    [
      { y: top, p: ring },
      { y: top + 0.01, p: inner },
      { y: deck, p: inner },
    ],
    OCHRE,
    null,
  );
}

/** Ways into a car park: edge of its outline, metres along it, height over the ground, width. */
type Mouth = [number, number, number, number];
const LIMIT = paint("#e2b53a");
const WAYS_IN: Mouth[] = [
  [3, 87, 0, 6],
  [6, 7.6, 7, 6.6],
  [11, 41.6, 0, 7],
  [11, 74.1, 0, 7],
  [11, 116.5, 0, 7],
  [13, 8.15, 7, 14.6],
];

/** Framed openings where streets and flyovers arrive, each with its bar for the headroom. */
function mouths(m: Street, land: Ground, ring: Point[], list: Mouth[]) {
  for (const [e, s, lift, wide] of list) {
    const f = new Front(m, ring[e], ring[(e + 1) % ring.length]);
    const [x, , z] = f.at(s, 0);
    const y = land(x, z) + lift;
    const [a, b] = [s - wide / 2, s + wide / 2];
    f.block(OCHRE, a - 0.45, b + 0.45, y - 0.9, y + 3.9, 0.75);
    f.flat(SHADE, a, b, y + 0.02, y + 3.4, 0.78);
    f.flat(LIMIT, a + 0.2, b - 0.2, y + 3, y + 3.22, 0.82);
    f.done();
  }
}

function westCarPark(m: Street, land: Ground) {
  racks(m, WEST, TOP, -9);
  mouths(m, land, WEST, WAYS_IN);
  // Three slits let light down between the four decks.
  const decks: Point[][] = [
    [
      [-72.5, -361.3],
      [-145.6, -363.3],
      [-151.5, -359.3],
      [-156.5, -332.8],
      [-167.5, -236.5],
      [-173, -217],
      [-173, -209],
      [-78.7, -207],
    ],
    [
      [-79.4, -190],
      [-180.5, -190],
      [-182.3, -183.4],
      [-205, -91.8],
      [-192.8, -87.4],
      [-197, -73],
      [-204, -55],
      [-85.1, -53],
    ],
    [
      [-86.3, -25],
      [-212.5, -26],
      [-212.9, -19.6],
      [-210.5, 131],
      [-92.9, 131],
    ],
    [
      [-93.6, 146],
      [-210.3, 146],
      [-209.7, 181.8],
      [-155, 282.3],
      [-140.6, 274.8],
      [-132, 289.4],
      [-59, 310.4],
      [-57.6, 246.2],
      [-98, 244],
    ],
  ];
  for (const p of decks) m.plate({ y: TOP, p }, DECK);
  m.plate({ y: 0.2, p: WEST }, ASPHALT);
  for (const [z, x0, x1] of [
    [-207.6, -173, -79],
    [-189.6, -181, -79.6],
    [-53.4, -204, -85],
    [-25.4, -212, -86.4],
    [130.8, -210.4, -93],
    [146.2, -210.2, -93.6],
  ])
    m.box([(x0 + x1) / 2, 0.2, z], [x1 - x0, TOP + 1, 0.4], OCHRE);
  // Lids over the lifts and the ways to the mall.
  canopy(m, [-128, -209, -96, -188], TOP, 4.6);
  canopy(m, [-186, -50, -156, -29], TOP, 5.4);
  canopy(m, [-138, -50, -100, -29], TOP, 4.2);
  canopy(m, [-150, 130, -112, 148], TOP, 4.2);
  near(m, () => {
    WEST.slice(1, -2).forEach((from, i) => {
      const f = new Front(m, from, WEST[i + 2]);
      if (f.long > 8) screens(f, [-6.2, TOP + 1.3], i * 7.3 + 1);
      f.done();
    });
    // The large arch of the operator looks at the motorway.
    const f = new Front(m, [-213.3, -19.6], [-210.1, 182]);
    arches(f, 32, 6.4, 1.15, 0.55);
    words(
      m,
      f,
      "سيتي سنتر",
      32,
      4.7,
      {
        high: 1.5,
        color: BLUE,
        deep: 0.1,
        light: "front",
        strong: 0.5,
      },
      0.6,
    );
    f.done();
    for (const [x0, z0, x1, z1] of [
      [-150, -354, -78, -218],
      [-176, -182, -84, -60],
      [-206, -18, -92, 124],
      [-203, 152, -100, 238],
    ] as Box[]) {
      new Marks().field([x0, z0, x1, z1], TOP + 0.02, "z", 5.2).done(m);
      for (let x = x0 + 16; x < x1 - 6; x += 33)
        for (let z = z0 + 14; z < z1; z += 32) mast(m, [x, TOP, z], 6.5, 1.57);
    }
  });
  signTower(m, [-203, -85], -8);
  signTower(m, [-209.4, 104], -8);
  signTower(m, [-152, -353], -6);
}

/** Tower with the name of the mall under a wide lid, as at each approach. */
function signTower(m: Street, [x, z]: Point, foot: number) {
  const [w, top] = [5.8, 13.2];
  m.box([x, foot, z], [w, top - foot, w], OCHRE);
  m.box([x, top, z], [w - 0.5, 4.6, w - 0.5], LOUVRE);
  m.box([x, top + 4.6, z], [w + 3, 0.7, w + 3], SLATE);
  near(m, () => {
    // The arches stand between slats, on all four sides.
    for (let i = 0; i < 4; i++) {
      const t = (i * Math.PI) / 2;
      m.at(x, 0, z, t, () => {
        const f = new Front(m, [-w / 2, w / 2 - 0.25], [w / 2, w / 2 - 0.25]);
        f.flat(DARK, 1.35, w - 1.35, top + 0.3, top + 4.4, 0.04);
        arches(f, w / 2, top + 1.7, 0.42, 0.12);
        f.done();
        // Open storey below: a dark field between the posts.
        f.flat(SHADE, 1, w - 1, 11.6, 13, 0.27);
        f.done();
        words(
          m,
          f,
          i % 2 ? "سيتي سنتر" : "CITY CENTRE",
          w / 2,
          top + 1,
          {
            high: i % 2 ? 0.72 : 0.6,
            wide: 3.1,
            color: "#cfe0ee",
            light: "front",
            strong: 0.7,
          },
          0.06,
        );
      });
    }
  });
}

/** The tall shop at the crossing with its patterned upper walls. */
function northEast(m: Street) {
  const tall: Point[] = [
    [150, -353.5],
    [201, -352.1],
    [212.9, -344.2],
    [211.6, -300],
    [150, -301.5],
  ];
  hall(m, tall, -3, 16.6, BRICKS, { trim: OCHRE });
  hall(
    m,
    [
      [75.7, -355.5],
      [149.9, -353.5],
      [149.9, -301.5],
      [161, -301],
      [156, -212],
      [92, -212],
      [92, -331],
      [75.7, -331.7],
    ],
    -4,
    12.6,
    BRICKS,
    { trim: OCHRE, roof: WHITE },
  );
  lantern(m, [106, -292, 146, -224], 11.8, 15.4, { lights: 0 });
  machines(m, [156, -346, 206, -306], 15.8, 3, 0.6);
  machines(m, [98, -345, 146, -300], 11.8, 5, 0.5);
  near(m, () => {
    const north = new Front(m, [201, -352.1], [150, -353.5]);
    const east = new Front(m, [211.6, -300], [212.9, -344.2]);
    for (const [f, from] of [
      [north, 2.5],
      [east, 1.2],
    ] as [Front, number][]) {
      const n = Math.round((f.long - 4 - from) / 7.6);
      const w = (f.long - 4 - from) / n;
      for (let i = 0; i < n; i++)
        for (const y of [9.6, 12.9])
          f.flat(
            FRETS,
            from + i * w + 0.35,
            from + (i + 1) * w - 0.35,
            y,
            y + 2.9,
            0.12,
          );
      for (let i = 0; i < 16; i++) {
        const s = from + chance(i, 4) * (f.long - 12);
        const y = Math.floor(chance(i, 9) * 5) * 1.6 + 0.2;
        f.flat(RUST, s, s + 3.2 + chance(i, 2) * 6, y, y + 1.58, 0.05);
      }
      f.done();
    }
  });
  signTower(m, [208.6, -347.5], -3);
  near(m, () => {
    const north = new Front(m, [211.5, -350.45], [205.7, -350.45]);
    const boards: [string, string, string][] = [
      ["centrepoint", "#efeae4", "#4d3f63"],
      ["homecentre", "#4a5a22", "#dfe8a6"],
      ["Medical Centre", "#5c4a55", "#f4f1ee"],
      ["H&M", "#efece8", "#c22b2f"],
    ];
    boards.forEach(([text, ground, ink], i) => {
      const y = 11.4 - i * 2.05;
      north.block(paint(ground, 0.5), 0.3, 5.5, y - 0.95, y + 0.95, 0.35);
      words(
        m,
        north,
        text,
        2.9,
        y,
        {
          high: text.length < 5 ? 1.1 : 0.62,
          color: ink,
          font: "round",
          light: "front",
          strong: 0.4,
        },
        0.42,
      );
    });
    const east = new Front(m, [211.55, -344.6], [211.55, -350.4]);
    for (let i = 0; i < 4; i++)
      east.block(DARK, 0.3, 5.5, 10.45 - i * 2.05, 12.35 - i * 2.05, 0.35);
    north.done();
    east.done();
  });
  // Car park along 8th Street, two storeys above the ground.
  const cars: Point[] = [
    [155.1, -131.3],
    [206.3, -129.8],
    [211.6, -299.6],
    [161, -301],
  ];
  racks(m, cars, 2 * FLOOR, -3);
  m.plate({ y: 2 * FLOOR, p: cars }, DECK);
  solar(m, [172, -208, 204, -134], 2 * FLOOR + 3);
  canopy(m, [171.5, -209, 204.5, -133], 2 * FLOOR, 2.8, UNIT, 16);
  near(m, () => {
    const f = new Front(m, cars[1], cars[2]);
    screens(f, [1.2, 2 * FLOOR + 1.2], 31);
    f.done();
    new Marks()
      .field([168, -298, 206, -212], 2 * FLOOR + 0.02, "z", 5.2)
      .done(m);
    for (const z of [-285, -255, -225]) mast(m, [188, 2 * FLOOR, z], 6.5, 1.57);
  });
}

/** Car park in the south-east with the large arch over its way in. */
function southEast(m: Street) {
  const ring: Point[] = [
    [123.4, 274.6],
    [170, 275.9],
    [175.9, 265.8],
    [177.7, 176.6],
    [194.1, 176.9],
    [197, 88.6],
    [160, 88],
    [148, 88],
    [142, 262],
  ];
  const deck = FLOOR + 1;
  const top = deck + 1.5;
  m.tower(
    [
      { y: -7, p: ring },
      { y: top, p: ring },
    ],
    RUST,
    null,
  );
  const inner = swell(ring, -0.35);
  m.tower(
    [
      { y: top, p: ring },
      { y: top + 0.01, p: inner },
      { y: deck, p: inner },
    ],
    OCHRE,
    null,
  );
  m.plate({ y: deck, p: inner }, DECK);
  solar(m, [166, 88, 194, 154], deck + 3);
  canopy(m, [165.5, 87.5, 194.5, 155], deck, 2.8, UNIT, 16);
  near(m, () => {
    const south = new Front(m, ring[0], ring[1]);
    openings(south, 5, 3, south.long - 2);
    arches(south, 25, 2.4, 1.15, 0.5);
    const look = {
      color: BLUE,
      deep: 0.12,
      light: "front",
      strong: 0.5,
    } as const;
    words(m, south, "سيتي سنتر", 25, 0.9, { ...look, high: 2.1 }, 0.4);
    words(m, south, "مـــردف", 25, -1.4, {
      ...look,
      high: 0.8,
      color: "#77726c",
    });
    south.done();
    for (const [a, b] of [
      [ring[1], ring[2]],
      [ring[2], ring[3]],
      [ring[4], ring[5]],
    ]) {
      const f = new Front(m, a, b);
      openings(f, 5, 1, f.long - 1);
      f.done();
    }
    new Marks().field([146, 160, 176, 262], deck + 0.02, "x", 5.2).done(m);
    for (const z of [182, 214, 246]) mast(m, [161, deck, z], 6.5, 1.57);
  });
}

/** Two rows of openings: doors for cars below, a band of wide holes above. */
function openings(f: Front, step: number, s0: number, s1: number) {
  const n = Math.max(Math.floor((s1 - s0) / step), 1);
  const w = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const s = s0 + i * w;
    f.flat(SHADE, s + 0.5, s + w - 0.5, -6, -0.5, 0.06);
    if (s > 16 && s < 33 && f.long > 40 && f.long < 50) continue;
    f.flat(SHADE, s + 0.7, s + w - 0.7, 1.3, 4, 0.06);
  }
}

/** The leisure halls in the south: loading docks, games and the wind tunnel. */
function leisure(m: Street) {
  const ring: Point[] = [
    [40, 272],
    [34.2, 341.8],
    [105.1, 363.1],
    [106.2, 318.5],
    [123, 318.3],
    [123.35, 274.4],
  ];
  hall(m, ring, -9, 9.2, BRICKS, { trim: OCHRE });
  hall(m, box([-44, 245.5, 33, 326]), -9, 8.2, BRICKS, { trim: OCHRE });
  m.box([-10, 8, 281], [34, 9.5, 42], WHITE);
  m.box([-10, 17.5, 281], [35, 0.6, 43], UNIT);
  m.box([98, 8, 289], [26, 6.2, 22], WHITE);
  machines(m, [46, 296, 98, 346], 8.4, 11, 0.7);
  near(m, () => {
    const f = new Front(m, [123, 318.3], [123.35, 274.4]);
    f.block(OCHRE, -14, 22, -8, -0.6, 3.6);
    for (let i = 0; i < 7; i++)
      f.flat(UNIT, -12.6 + i * 5, -8.6 + i * 5, -7, -1.8, 3.66);
    f.flat(RUST, 14, 43, 2.6, 7.4, 0.05);
    words(m, f, "ماجيك بلانيت", 12, 5.6, {
      high: 1.1,
      color: "#2c8f9d",
      deep: 0.1,
      light: "front",
      strong: 0.4,
    });
    words(m, f, "Magic planet", 12, 3.7, {
      high: 1.5,
      font: "round",
      color: "#2b3f8f",
      deep: 0.1,
      light: "front",
      strong: 0.4,
    });
    words(m, f, "iFLY  آي فلاي", 31, 4.4, {
      high: 1,
      font: "heavy",
      color: "#c22a2d",
      deep: 0.1,
      light: "front",
      strong: 0.4,
    });
    f.done();
  });
}

/** Stone tower of the restaurants with a slatted lid over its terrace. */
function pavilion(m: Model, x: number, z: number, w: number, turn: number) {
  const [first, sill, top] = [4.4, 11.4, 15.2];
  m.at(x, 0, z, turn, () => {
    const r = w / 2;
    m.box([0, first, 0], [w, sill - first, w], SAND);
    m.box([0, top + 0.5, 0], [w + 3.4, 0.5, w + 3.4], PALE);
    near(m, () => {
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        m.box([a * (r - 0.8), -2, b * (r - 0.8)], [1.7, top + 2.5, 1.7], SAND);
      m.box([0, top + 0.1, 0], [w + 2.4, 0.36, w + 2.4], WOOD);
      for (let i = 0; i < 4; i++)
        m.at(0, 0, 0, (i * Math.PI) / 2, () => {
          const f = new Front(m, [-r, r], [r, r]);
          f.flat(ROOMS, 1.9, w - 1.9, 5.8, 9.8, 0.05);
          f.block(WOOD, 1.7, w - 1.7, 9.8, 10.1, 0.9);
          for (let y = 5.2; y < 6.5; y += 0.32)
            f.flat(WOOD, 1.8, w - 1.8, y, y + 0.12, 0.12);
          for (let y = 11.6; y < 12.7; y += 0.32)
            f.flat(WOOD, 1.7, w - 1.7, y, y + 0.14, -0.3);
          for (let y = 13.1; y < 15; y += 0.44)
            f.flat(WOOD, 0.2, w - 0.2, y, y + 0.24, 0.5);
          f.done();
        });
    });
  });
}

/** Restaurants on two floors, with a walk under the upper one. */
function wing(m: Street, ring: Point[], fronts: number[]) {
  const upper = 11.2;
  hall(m, ring, 4.3, upper, YELLOW, { roof: PALE, lip: 1 });
  const inner = swell(ring, -3.4);
  m.tower(
    [
      { y: -3, p: inner },
      { y: 4.4, p: inner },
    ],
    shopGlass("#6a5b48", "#28363c", 3),
    null,
  );
  m.plate({ y: 4.32, p: ring }, PALE);
  near(m, () => {
    const way = Math.min(...ring.map(([, z]) => z));
    if (way > 0) {
      // Cars drive in below the southern restaurants.
      const f = new Front(m, [201.6, 60.5], [202.9, 51.5]);
      f.block(SHADE, 0, f.long, -4, 3.6, 0.12, -1);
      f.done();
    }
    for (const i of fronts) {
      const f = new Front(m, ring[i], ring[(i + 1) % ring.length]);
      const n = Math.max(Math.round(f.long / 5.6), 1);
      const w = f.long / n;
      for (let k = 0; k <= n; k++)
        f.block(
          YELLOW,
          Math.max(k * w - 0.5, 0),
          Math.min(k * w + 0.5, f.long),
          -3,
          4.4,
          0,
          -1,
        );
      for (let k = 0; k < n; k++) {
        f.flat(ROOMS, k * w + 0.8, (k + 1) * w - 0.8, 5.6, 9, 0.05);
        f.block(WOOD, k * w + 0.6, (k + 1) * w - 0.6, 9, 9.25, 0.8);
        for (let y = 5.3; y < 6.4; y += 0.3)
          f.flat(WOOD, k * w + 0.7, (k + 1) * w - 0.7, y, y + 0.12, 0.12);
      }
      for (let k = 0; k < n; k += 2)
        f.flat(
          WOOD,
          k * w + 0.5,
          (k + 1) * w - 0.5,
          upper + 0.02,
          upper + 0.9,
          -0.1,
        );
      f.done();
    }
  });
}

/** The glass hall over the main entrance and its garden. */
function entrance(m: Street, land: Ground) {
  const [x0, z0, x1, z1]: Box = [143, -41, 186, -2];
  const [top, deep] = [22.6, 1.2];
  // Stone frame round the glass, open to three sides.
  for (const [x, z] of [
    [x1 - 1.3, z0 + 1.3],
    [x1 - 1.3, z1 - 1.3],
    [x0 + 1.3, z0 + 1.3],
    [x0 + 1.3, z1 - 1.3],
  ])
    m.box([x, -2, z], [2.6, top + 2, 2.6], SAND);
  const sides: [Point, Point][] = [
    [
      [x1, z1],
      [x1, z0],
    ],
    [
      [x1, z0],
      [x0, z0],
    ],
    [
      [x0, z1],
      [x1, z1],
    ],
  ];
  for (const [a, b] of sides) {
    const f = new Front(m, a, b);
    f.windows(POOL_GLASS, 2.6, f.long - 2.6, -2, top - 2.6, -deep);
    f.block(SAND, 0, f.long, top - 2.6, top, 0, -deep);
    f.done();
  }
  // The lid leans up towards the street and reaches furthest in the south-east.
  const lid: Vec[] = [
    [x0 - 2, 23, z0 - 5],
    [x1 + 9, 24.2, z0 - 7],
    [x1 + 15, 26.6, z1 + 9],
    [x0 - 2, 24.4, z1 + 7],
  ];
  const under: Vec[] = [
    [x0, 22.6, z0],
    [x1, 22.6, z0],
    [x1, 22.6, z1],
    [x0, 22.6, z1],
  ];
  sheetOf(
    m,
    [lid[0], lid[3], lid[2], lid[1]].map(([x, y, z]): Vec => [x, y + 1, z]),
    WHITE,
  );
  for (let i = 0; i < 4; i++) {
    const [a, b] = [lid[i], lid[(i + 1) % 4]];
    const [c, d] = [under[i], under[(i + 1) % 4]];
    sheetOf(m, [a, b, d, c], SOFFIT);
    sheetOf(m, [[a[0], a[1] + 1, a[2]], [b[0], b[1] + 1, b[2]], b, a], WHITE);
  }
  near(m, () => {
    const f = new Front(m, [x1, z1], [x1, z0]);
    f.block(SAND, 9, 29, 4.6, 5.6, 5, -1);
    f.flat(shopGlass("#54616a", "#1f2d34", 1.7), 10, 28, -1, 4.6, -1);
    f.done();
    const y = land(207, -21);
    standingLetters(m, "MIRDIF", [207, y, -21], Math.PI / 2, {
      high: 3.1,
      deep: 1.2,
      plinth: 0,
      color: "#c5302b",
      side: "#b12a26",
      font: "heavy",
    });
  });
}

const sheetOf = (m: Model, p: Vec[], finish: Finish) =>
  m.sheet(
    1,
    1,
    (u, v) => {
      const at = (i: number) =>
        (p[0][i] * (1 - u) + p[1][i] * u) * (1 - v) +
        (p[3][i] * (1 - u) + p[2][i] * u) * v;
      return [at(0), at(1), at(2)];
    },
    finish,
    [30, 12],
  );

/** The shops between the car parks and the halls that rise above their roof. */
function mall(m: Street) {
  const ring: Point[] = [
    [-67.5, -335.4],
    [92, -331.3],
    [92, -212],
    [157, -212],
    [155.1, -116],
    [160, -116],
    [160, -58],
    [142, -44],
    [142, 2],
    [160, 32],
    [148, 88],
    [142, 272],
    [40, 272],
    [40, 245.4],
    [-87.5, 244],
  ];
  hall(m, ring, -8, 12.4, BRICKS, { trim: OCHRE, roof: ROOF });
  // The galleria from the glass hall to the west, and the hall it crosses.
  lantern(m, [92, -39, 141.6, -4], 11.5, 18.6, { lights: 3, size: 5 });
  lantern(m, [8, -46, 92, 34], 11.5, 20.8, { lights: 3, size: 7 });
  lantern(m, [-40, -39, 8, -4], 11.5, 18.6, { lights: 3, size: 5 });
  // Streets of the mall that run round it.
  for (const [b, top] of [
    [[-66, -198, 156, -181], 15.8],
    [[-84, 137, 142, 157], 15.8],
    [[-40, -181, -27, -39], 14.8],
    [[-40, -4, -27, 137], 14.8],
    [[118, -181, 131, -39], 14.8],
    [[118, 0, 131, 137], 14.8],
  ] as [Box, number][])
    lantern(m, b, 11.5, top, { lights: 1, size: 5 });
  // Large shops with roofs of their own.
  for (const [b, top] of [
    [[-46, -328, 62, -290], 14.2],
    [[-76, 176, -32, 232], 14.6],
    [[4, 186, 70, 240], 14.4],
    [[76, 180, 138, 268], 14.6],
    [[24, -112, 84, -62], 15.2],
  ] as [Box, number][])
    hall(m, box(b), 11, top, PALE, { roof: WHITE, lip: 0.5 });
  solar(m, [-46, -284, 60, -230], 11.8);
  let seed = 1;
  for (const b of [
    [66, -328, 90, -216],
    [-20, -226, 90, -202],
    [-22, -176, 112, -118],
    [-22, 40, 112, 132],
    [-62, -176, -44, 130],
    [134, -176, 154, -62],
    [-26, 162, 74, 184],
    [-16, 192, 2, 240],
  ] as Box[])
    machines(m, b, 11.6, seed++, 0.42);
  // Bridges over the slit to the western car park.
  for (const z of [-199, -40, 138]) m.box([-80, 4.2, z], [22, 5, 12], PALE);
}

function build(m: Street, land: Ground) {
  mall(m);
  westCarPark(m, land);
  northEast(m);
  southEast(m);
  leisure(m);
  entrance(m, land);
  wing(
    m,
    [
      [155.1, -115.8],
      [203, -114.6],
      [204, -66],
      [186, -56],
      [172, -44],
      [160, -44],
    ],
    [1, 2, 3],
  );
  wing(
    m,
    [
      [160, 6],
      [174, 8],
      [186, 24],
      [204, 34],
      [198, 88],
      [148, 88],
    ],
    [1, 2, 3],
  );
  pavilion(m, 200, -68, 10.5, 0);
  pavilion(m, 183, -56, 8, 0.4);
  pavilion(m, 200, 34, 10.5, 0);
  pavilion(m, 180, 19, 8, -0.6);
}

export const mirdif: Place = place(
  "City Centre Mirdif",
  AT,
  {
    from: [13150, -2550],
    rows: [
      [
        -4.1, -3.7, -3.3, -3, -2.6, -2.3, -2.1, -1.8, -1.6, -1.3, -1, -0.7,
        -0.4,
      ],
      [
        -3.6, -3.2, -2.8, -2.4, -2.1, -1.8, -1.5, -1.3, -1.1, -0.9, -0.7, -0.5,
        -0.3,
      ],
      [
        -3.2, -2.8, -2.3, -1.9, -1.6, -1.3, -1.1, -0.9, -0.7, -0.6, -0.5, -0.3,
        -0.2,
      ],
      [
        -2.9, -2.4, -1.9, -1.5, -1.1, -0.8, -0.6, -0.5, -0.4, -0.3, -0.3, -0.2,
        -0.2,
      ],
      [
        -2.6, -2.1, -1.5, -1.1, -0.7, -0.4, -0.2, -0.1, -0.1, -0.1, -0.1, -0.2,
        -0.2,
      ],
      [
        -2.5, -1.8, -1.3, -0.8, -0.4, -0.1, 0.1, 0.2, 0.1, 0.1, -0.1, -0.2,
        -0.3,
      ],
      [-2.4, -1.7, -1.1, -0.6, -0.1, 0.2, 0.3, 0.3, 0.3, 0.1, -0.1, -0.3, -0.4],
      [-2.4, -1.7, -1.1, -0.5, -0.1, 0.2, 0.4, 0.4, 0.3, 0.1, -0.2, -0.4, -0.6],
      [-2.5, -1.8, -1.2, -0.6, -0.1, 0.2, 0.3, 0.3, 0.2, 0, -0.3, -0.6, -0.9],
      [-2.8, -2.1, -1.4, -0.8, -0.3, 0, 0.1, 0.1, 0, -0.3, -0.6, -0.9, -1.2],
      [
        -3.2, -2.4, -1.8, -1.2, -0.7, -0.4, -0.3, -0.3, -0.4, -0.6, -0.9, -1.2,
        -1.5,
      ],
      [
        -3.6, -2.9, -2.3, -1.7, -1.2, -0.9, -0.8, -0.8, -0.9, -1.1, -1.3, -1.6,
        -1.9,
      ],
      [
        -4.2, -3.5, -2.9, -2.3, -1.9, -1.6, -1.4, -1.4, -1.4, -1.6, -1.8, -2.1,
        -2.3,
      ],
      [
        -4.8, -4.2, -3.6, -3.1, -2.6, -2.3, -2.1, -2, -2.1, -2.2, -2.3, -2.5,
        -2.6,
      ],
      [
        -5.4, -4.9, -4.3, -3.8, -3.4, -3.1, -2.9, -2.8, -2.7, -2.8, -2.9, -2.9,
        -3,
      ],
      [
        -6, -5.5, -5, -4.6, -4.2, -3.9, -3.6, -3.5, -3.4, -3.4, -3.4, -3.4,
        -3.4,
      ],
      [
        -6.6, -6.2, -5.7, -5.3, -4.9, -4.6, -4.3, -4.1, -4, -3.9, -3.8, -3.7,
        -3.6,
      ],
      [-7.2, -6.8, -6.4, -6, -5.6, -5.3, -5, -4.7, -4.5, -4.4, -4.2, -4, -3.9],
      [
        -7.7, -7.3, -6.9, -6.5, -6.2, -5.8, -5.5, -5.2, -5, -4.7, -4.5, -4.2,
        -4,
      ],
    ],
  },
  build,
);
export const mirdifParts: Place[] = [mirdif];
