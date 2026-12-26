// Festival Plaza in Jebel Ali: the blue store of IKEA at the roundabout, two
// glass entrances, white mall roofs with raised strips of light, two car decks
// under shades and the red wall of ACE. After photographs of the building and
// of the model in its hall. Plan metres run along Abraj Al Mina Street to the
// north-east (x) and away from it (z).

import {
  DARK,
  DEEP,
  deckBays,
  entrance,
  Front,
  hall,
  type Land,
  machines,
  mast,
  PALE_ROOF,
  type Place,
  place,
  type Rise,
  rect,
  roofGlass,
  SLAB,
  STEEL,
  sail,
  shopGlass,
  WHITE,
  words,
} from "./big-west-kit";
import { facade, grow, louvres, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { cutOut, lined, type Way } from "./passage";
import type { Street } from "./street-core";

const BLUE = facade("#1d4796", "#1a3f86", {
  pane: 1,
  storey: 40,
  band: 0,
  pier: 0.12,
  depth: 0.06,
});
const BLUE_EDGE = paint("#1b428c", 0.2);
const YELLOW = "#f6c800";
const GREY = paint("#b9b9b4", 0.14);
const SLATS = louvres("#a5a7a5", 3, 0.5, 0.12);
const FRAME = paint("#8b8a84", 0.08);
const BAND = facade("#1d4796", "#5b7684", {
  pane: 1.6,
  storey: 1.7,
  band: 0.12,
  pier: 0.08,
  depth: 0.05,
});
const PV = facade("#5b6874", "#16223a", {
  pane: 1.1,
  storey: 2.2,
  band: 0.06,
  pier: 0.06,
  depth: 0,
});

/** The store: a high blue box, a lower one on the street with the big name. */
function ikea(m: Street, land: Land) {
  // biome-ignore format: corners of the mapped outline
  const ring: Point[] = [[-154.2, -78], [-18, -56], [-18, 40], [-138.7, 40], [-138.3, 9.6], [-155.6, 6.8], [-160.6, -72]];
  const top = 15.4;
  m.tower(
    [
      { y: DEEP, p: ring },
      { y: top, p: ring },
    ],
    BLUE,
    null,
  );
  m.tower(
    [
      { y: top - 0.9, p: ring },
      { y: top + 0.02, p: ring },
    ],
    BLUE_EDGE,
    null,
  );
  m.plate({ y: top - 0.9, p: ring }, PALE_ROOF);
  // Higher roof in the middle behind its own parapet.
  const high = rect(-118, -34, -34, 26);
  m.tower(
    [
      { y: top - 1, p: high },
      { y: top + 2.4, p: high },
    ],
    BLUE,
    null,
  );
  m.plate({ y: top + 1.7, p: high }, PALE_ROOF);
  const panels = (
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    y: number,
  ) => {
    for (let z = z0; z < z1; z += 3.4)
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          x0 + (x1 - x0) * u,
          y + 0.3 + v * 0.9,
          z + 2.3 * (1 - v),
        ],
        PV,
        [x1 - x0, 2.3],
      );
  };
  panels(-96, -30, -44, -6, top + 1.7);
  panels(-150, -56, -126, 2, top - 0.9);
  panels(-116, -58, -50, -40, top - 0.9);
  machines(m, [-110, 2, -40, 22], top + 1.7, 5, 0.3);
  // Street side.
  const low: Point[] = [
    [-140, -92.4],
    [-62, -76.6],
    [-62, -62],
    [-140, -76],
  ];
  m.tower(
    [
      { y: DEEP, p: low },
      { y: 9.6, p: low },
    ],
    BLUE,
    null,
  );
  m.plate({ y: 9.5, p: low }, PALE_ROOF);
  const f = new Front(m, [-62, -76.6], [-140, -92.4]);
  words(
    m,
    f,
    "IKEA",
    f.long * 0.46,
    5.4,
    { high: 4.6, bold: 0.1, color: YELLOW, light: "front" },
    0.2,
  );
  f.block(paint("#d8d2c4", 0.8), f.long - 13, f.long - 5, 2.6, 7.6, 0.2);
  f.done();
  const back = new Front(m, [-18, -56], [-154.2, -78]);
  for (const y of [10.4, 12.7]) back.windows(BAND, 8, 40, y, y + 1.6, 0.06);
  back.windows(
    shopGlass("#dfe3e6", "#33444e", 3),
    3,
    22,
    land.y(-24, -60),
    7.4,
    0.08,
  );
  back.done();
  // Escape stairs of galvanised steel at both ends.
  for (const [x, z] of [
    [-143, -88],
    [-58, -72],
  ] as const) {
    for (const [a, b] of [
      [-2.4, -3],
      [2.4, -3],
      [2.4, 3],
      [-2.4, 3],
    ])
      m.box([x + a, DEEP, z + b], [0.24, 18, 0.24], STEEL);
    for (let y = 1.8; y < 13; y += 1.9)
      m.box([x, y, z], [4.8, 0.14, 6], STEEL, 0, 0).box(
        [x, y + 0.1, z],
        [0.12, 1, 6],
        STEEL,
      );
  }
  // Side of the lorries: docks, long strips of windows and the second name.
  const s = new Front(m, [-160.6, -72], [-155.6, 6.8]);
  for (const y of [10.2, 12.5]) s.windows(BAND, 26, 66, y, y + 1.6, 0.06);
  const look = { color: YELLOW, light: "front" } as const;
  words(
    m,
    s,
    "IKEA",
    s.long - 23,
    11.6,
    { ...look, high: 2.6, bold: 0.1 },
    0.12,
  );
  words(m, s, "ايكيا", s.long - 9, 11.6, { ...look, high: 2.6 }, 0.12);
  words(
    m,
    s,
    "Home furnishings",
    s.long - 23,
    9.4,
    { ...look, high: 0.8 },
    0.12,
  );
  for (let i = 0; i < 6; i++)
    s.block(GREY, 8 + i * 7.4, 12 + i * 7.4, 0.9, 5.2, 0.14);
  s.block(GREY, 5, 52, 5.6, 6, 3.4);
  s.done();
  hall(
    m,
    [
      // Its corners to the lane of the lorries keep off that lane.
      [-164.6, -83],
      [-158, -91],
      [-142, -92],
      [-142, -78],
      [-161, -72],
      [-161.3, -60],
      [-164.2, -60],
    ],
    3.4,
    GREY,
    { roof: PALE_ROOF },
  );
}

/** White halls of the mall with raised roof lights over its streets. */
function mall(m: Street) {
  // biome-ignore format: corners of the mapped outline
  const ring: Point[] = [[-18, -61], [43.2, -59.7], [92, -70], [92, 2.6], [93.7, 75.5], [25.7, 77], [25.8, 100], [-94.9, 100], [-94.9, 85.5], [-123.8, 86.5], [-122.9, 44.3], [-138.7, 44.2], [-138.7, 40], [-18, 40]];
  const top = 13.4;
  hall(m, ring, top, GREY, { roof: PALE_ROOF, trim: WHITE });
  lined(m, ring, LANES[4], GREY);
  hall(m, rect(30, -44, 90, 72), 16.6, GREY, {
    roof: PALE_ROOF,
    foot: top - 1,
    trim: WHITE,
  });
  hall(m, rect(44, -8, 66, 14), 18.4, GREY, {
    roof: PALE_ROOF,
    foot: 15.6,
    trim: WHITE,
  });
  const glass = roofGlass("#eceae2", "#7e98a4", 2.6);
  const strip = (x0: number, z0: number, x1: number, z1: number) => {
    const y = top - 1;
    m.solid(rect(x0, z0, x1, z1), y, y + 3.4, WHITE, PALE_ROOF);
    const along = x1 - x0 > z1 - z0;
    m.plate(
      {
        y: y + 3.44,
        p: along
          ? rect(x0 + 2, z0 + 3.4, x1 - 2, z1 - 3.4)
          : rect(x0 + 3.4, z0 + 2, x1 - 3.4, z1 - 2),
      },
      glass,
    );
    // Brackets along both edges carry a thin rail.
    const n = Math.round((along ? x1 - x0 : z1 - z0) / 5);
    for (let i = 0; i <= n; i++)
      for (const e of [0, 1])
        if (along)
          m.box(
            [x0 + ((x1 - x0) * i) / n, y + 2.5, e ? z1 + 0.9 : z0 - 0.9],
            [0.3, 0.9, 1.8],
            WHITE,
          );
        else
          m.box(
            [e ? x1 + 0.9 : x0 - 0.9, y + 2.5, z0 + ((z1 - z0) * i) / n],
            [1.8, 0.9, 0.3],
            WHITE,
          );
  };
  strip(-10, -50, 8, 62);
  strip(-112, 62, 18, 80);
  strip(18, -40, 29, 58);
  machines(m, [-130, 46, -14, 60], top - 0.9, 21, 0.4);
  machines(m, [34, 22, 88, 66], 15.7, 23, 0.45);
}

/** Glass house between white frames, posters on both sides, the name on top. */
function gate(m: Street, land: Land, a: Point, b: Point, posters: boolean) {
  const f = new Front(m, a, b);
  const l = f.long;
  const mid = l / 2;
  const p = f.at(mid, 0, 4);
  const y = land.y(p[0], p[2]);
  const teal = facade("#dfe5e4", "#58888a", {
    pane: 2,
    storey: 4.55,
    band: 0.05,
    pier: 0.05,
    depth: 0,
  });
  f.block(WHITE, 0, l, 12.4, 13.8, 1.4);
  f.windows(shopGlass("#c9ccca", "#38505a", 2.4), 1, l - 1, 6.2, 12.4, 0.1);
  f.flat(paint("#2b2d2e", 0.4), 1, l - 1, y - 1, 5.6, 0.08);
  f.block(paint("#a08f70", 0.2), 1, l - 1, 10.2, 12.4, 0.3);
  if (posters)
    for (const s of [0.6, l - 9.6]) {
      f.block(WHITE, s, s + 9, DEEP, 13.8, 0.8);
      f.flat(paint("#5e6a72", 0.5), s + 0.8, s + 8.2, 5.4, 12.6, 0.83);
    }
  const w = 7;
  f.block(teal, mid - w, mid + w, DEEP, 15.6, 5);
  f.block(WHITE, mid - w - 0.5, mid + w + 0.5, 15.6, 16.2, 5.4);
  entrance(f, mid - 4.6, mid + 4.6, y, 3.6, { d: 5.05 });
  f.block(WHITE, mid - 6, mid + 6, 4.6, 5, 8.4, 5);
  const look = { color: "#23375e", light: "back" } as const;
  words(
    m,
    f,
    "Festival Plaza",
    mid,
    13.6,
    { ...look, high: 1.1, font: "roman", italic: true },
    5.1,
  );
  words(m, f, "فستيفال بلازا", mid, 11.2, { ...look, high: 1.3 }, 5.1);
  f.done();
}

/** Open decks between slatted panels, with cars under shades on the roof. */
function decks(
  m: Street,
  ring: Point[],
  sides: [Point, Point, number][],
  top: number,
) {
  hall(m, ring, top, GREY, { roof: SLAB, lip: 1.3, trim: FRAME });
  for (const [a, b, n] of sides) {
    const f = new Front(m, a, b);
    const w = f.long / n;
    for (let i = 0; i < n; i++) {
      const s = i * w;
      if (i % 4 === 1) f.block(GREY, s, s + w, DEEP, top, 0.5);
      else {
        for (let y = 1.2; y < top - 2; y += 3.3)
          f.flat(paint("#242526", 0.5), s, s + w, y + 0.6, y + 2.6, 0.04);
        f.flat(SLATS, s + 0.4, s + w - 0.4, i % 3 ? 7.4 : 0.8, top - 0.4, 0.14);
      }
      f.block(FRAME, s - 0.3, s + 0.3, DEEP, top + 0.3, 0.7);
    }
    f.done();
  }
}

/** Lanes that drive in below the houses, in the metres of the plan. */
const LANES: Way[] = [
  // Below the edge of the northern deck, with two ways into it.
  // biome-ignore format: a list of places
  { line: [[207.2, -73.1], [209, -40.3], [209.5, -36.3], [210.1, -32.2], [210.4, -28.2], [209.9, -24.2], [208.4, -20.9], [206.5, -17.8], [204.6, -14.7], [203.2, -11.5]], half: 3.55, high: 5.2 },
  // biome-ignore format: a list of places
  { line: [[222.9, -14.9], [204.9, -14.8]], half: 3.05, high: 5.2 },
  // biome-ignore format: a list of places
  { line: [[220, -28.7], [216.6, -26.1], [213.1, -24.8], [208.4, -23.9]], half: 3.05, high: 5.2 },
  // Behind the gate of the mall, and into its yard.
  // biome-ignore format: a list of places
  { line: [[-129.8, 44.3], [-129.6, 50.6], [-128.7, 73.2], [-128.5, 80.6], [-129.5, 85.1], [-131, 88.3]], half: 3.05, high: 5.2 },
  // biome-ignore format: a list of places
  { line: [[106.6, -52.8], [96.8, -54], [88.4, -54.8], [83, -54.6], [79, -53.5], [77.2, -50.7], [76.5, -47.7], [75.9, -38.1]], half: 3.55, high: 5 },
  // Into the southern deck, where the ground lies higher.
  // biome-ignore format: a list of places
  { line: [[46.5, 218.7], [22.2, 218.1]], half: 2.8, high: 8.4 },
];

function carDecks(m: Street) {
  const top = 13.8;
  // biome-ignore format: corners of the mapped outline
  const north: Point[] = [[92, -72], [108.7, -75], [187.1, -111.7], [212.7, -111.5], [209, -24], [207.9, 1.9], [92, 2.6]];
  decks(
    m,
    north,
    [
      [[108.7, -75], [92, -72], 2],
      [[187.1, -111.7], [108.7, -75], 10],
      [[212.7, -111.5], [187.1, -111.7], 3],
      [[207.9, 1.9], [212.7, -111.5], 12],
      [[92, 2.6], [207.9, 1.9], 12],
    ],
    top,
  );
  // biome-ignore format: corners of the mapped outline
  const south: Point[] = [[-94.9, 100], [25.8, 100], [25.8, 167.8], [-51.2, 167], [-51.2, 174.5], [0.7, 174.3], [0.8, 192.2], [26.6, 192.1], [27, 235.6], [-90.1, 236.2]];
  decks(
    m,
    south,
    [
      [[-94.9, 100], [-90.1, 236.2], 15],
      [[-90.1, 236.2], [27, 235.6], 13],
      [[27, 235.6], [26.6, 192.1], 5],
    ],
    top - 0.6,
  );
  // The floor above the lanes and spaces on the ground, on columns behind the lane
  // that takes the place of its wall.
  m.plate({ y: 5.4, p: grow(north, -0.4) }, SLAB);
  // biome-ignore format: a list of places
  for (const [x, z] of [[202.3, -78], [202.5, -69.5], [203, -61], [203.5, -52.5], [203.9, -44], [204.1, -35.5]])
    m.box([x, DEEP, z], [0.8, 5.4 - DEEP, 0.8], GREY);
  lined(m, south, LANES[5], GREY);
  const y = top - 1.28;
  deckBays(m, [112, -70, 204, -4], y + 0.02);
  deckBays(m, [-88, 172, 22, 232], y - 0.58);
  for (let x = 104; x < 204; x += 9.5)
    for (const z of [-60, -42, -24, -8])
      if (z > -54 || x > 140)
        sail(m, [x, z], y, 8.6, 5.4, 2.6, undefined, 0.35);
  for (let x = -82; x < 24; x += 9.5)
    for (const z of [180, 198, 214, 228])
      sail(m, [x, z], y - 0.6, 8.6, 5.4, 2.6, undefined, 0.35);
  // Hall of ACE with its red hexagon at the corner, below the edge of the roof.
  hall(m, rect(-46, 104, 25.4, 166), 19.6, GREY, {
    roof: PALE_ROOF,
    foot: top - 2,
  });
  const red = paint("#c5202f", 0.9);
  for (const [a, b] of [
    [
      [-46, 104],
      [-46, 166],
    ],
    [
      [-46, 166],
      [25.4, 166],
    ],
  ] as [Point, Point][]) {
    const f = new Front(m, a, b);
    const at = a[1] === 104 ? f.long - 9 : 9;
    f.quad(
      red,
      [at - 9, 13.6, 0.3],
      [at + 9, 13.6, 0.3],
      [at + 9, 19.2, 0.3],
      [at - 9, 19.2, 0.3],
    );
    words(
      m,
      f,
      a[1] === 104 ? "ACE" : "ايس",
      at,
      16,
      { high: 3, bold: 0.1, color: "#ffffff", light: "front" },
      0.4,
    );
    f.done();
  }
  machines(m, [-40, 110, 20, 160], 18.7, 31, 0.4);
  // White board with the name at the corner towards the roundabout.
  const board = new Front(m, [-94.9, 100], [-90.1, 236.2]);
  board.block(WHITE, 4, 26, 5, 15.8, 1.2);
  words(
    m,
    board,
    "Festival Plaza",
    16,
    8.4,
    { high: 1.5, font: "roman", italic: true, color: "#23375e" },
    1.3,
  );
  words(
    m,
    board,
    "فستيفال بلازا",
    16,
    11.2,
    { high: 1.9, color: "#23375e" },
    1.3,
  );
  board.done();
}

/** Three-sided mast at the roundabout with the boards of the big stores. */
function pylon(m: Street, land: Land, x: number, z: number) {
  const y = land.y(x, z);
  const r = 3.1;
  const top = 34;
  const corner = (r_: number, i: number): Point => {
    const a = (i / 3) * Math.PI * 2 + 0.35;
    return [x + Math.cos(a) * r_, z + Math.sin(a) * r_];
  };
  for (let i = 0; i < 3; i++) {
    const [p, q] = [corner(r, i), corner(r, i + 1)];
    m.bar(
      [
        [p[0], y - 1, p[1]],
        [p[0], y + top, p[1]],
      ],
      0.42,
      STEEL,
      8,
    );
    for (let h = 4; h < top - 10; h += 4.4)
      m.bar(
        [
          [p[0], y + h, p[1]],
          [q[0], y + h, q[1]],
        ],
        0.2,
        STEEL,
        5,
      );
  }
  const ring = [0, 1, 2].map((i) => corner(8.4, i));
  // biome-ignore format: one board a line
  const boards: [number, number, string, string, string][] = [
    [23.4, 26.7, "#c5202f", "ACE", "#ffffff"],
    [27, 30.2, "#1d4796", "IKEA", YELLOW],
    [30.5, 33.6, "#f0b71d", "FESTIVAL PLAZA", "#1c2340"],
  ];
  for (const [y0, y1, back, text, color] of boards) {
    m.solid(ring, y + y0, y + y1, paint(back, 0.8), DARK);
    for (let i = 0; i < 3; i++) {
      const [p, q] = [corner(8.4, i), corner(8.4, i + 1)];
      let f = new Front(m, p, q);
      const probe = f.at(f.long / 2, 0, 3);
      if (Math.hypot(probe[0] - x, probe[2] - z) < 4.4) f = new Front(m, q, p);
      words(
        m,
        f,
        text,
        f.long / 2,
        y + (y0 + y1) / 2,
        {
          high: text.length > 5 ? 1.25 : 2.1,
          bold: 0.1,
          color,
          light: "front",
        },
        0.1,
      );
      f.done();
    }
  }
}

// biome-ignore format: a table of heights
const FESTIVAL_RISE: Rise = { from: [-17150, 18250], rows: [
[-3.7,-3.4,-3.3,-3,-2.7,-2.3,-1.9,-1.5,-0.9,-0.4,0.3,1],
[-3.6,-3.4,-3.1,-2.8,-2.5,-2.1,-1.6,-1.1,-0.5,0.1,0.8,1.5],
[-3.5,-3.2,-3,-2.6,-2.2,-1.8,-1.3,-0.8,-0.1,0.5,1.2,2],
[-3.3,-3.1,-2.8,-2.4,-2,-1.5,-1,-0.4,0.3,1,1.7,2.5],
[-3.2,-2.9,-2.6,-2.2,-1.7,-1.2,-0.7,0,0.7,1.4,2.2,3],
[-3.1,-2.8,-2.4,-2,-1.5,-0.9,-0.3,0.4,1.1,1.9,2.7,3.5],
[-3,-2.6,-2.2,-1.8,-1.2,-0.7,0,0.7,1.5,2.3,3.1,4],
[-2.8,-2.5,-2.1,-1.6,-1,-0.4,0.3,1,1.8,2.7,3.5,4.4],
[-2.7,-2.4,-1.9,-1.4,-0.8,-0.2,0.6,1.3,2.1,3,3.8,4.7],
[-2.7,-2.3,-1.8,-1.2,-0.6,0,0.8,1.6,2.4,3.2,4.1,5],
[-2.6,-2.2,-1.7,-1.1,-0.5,0.2,1,1.7,2.6,3.4,4.3,5.2],
[-2.6,-2.1,-1.6,-1.1,-0.4,0.3,1.1,1.9,2.7,3.5,4.4,5.2],
[-2.5,-2.1,-1.6,-1,-0.3,0.4,1.1,1.9,2.8,3.6,4.4,5.2],
] };

const BEARING = 38;
const plaza = place(
  "Festival Plaza",
  [-16862, 18577],
  BEARING,
  FESTIVAL_RISE,
  420,
  (m, land) => {
    ikea(m, land);
    mall(m);
    gate(m, land, [43, -60.6], [-10, -62], true);
    gate(m, land, [-138.7, 46], [-124.6, 86.5], false);
    carDecks(m);
    pylon(m, land, -176, -74);
    // Lamps on the medians and pavements of the streets round the mall.
    for (const [x, z] of [
      [-60, -102.3],
      [0, -86],
      [60, -83],
      [-176, 0],
      [-150.5, 60],
    ] as Point[])
      mast(m, [x, land.y(x, z), z], 10, 0, 1);
  },
);

export const festival: Place[] = [
  {
    ...plaza,
    build: () => {
      const turn = ((90 - BEARING) * Math.PI) / 180;
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      return cutOut(
        plaza.build(),
        LANES.map((way) => ({
          ...way,
          line: way.line.map(([x, z]): Point => [x * c + z * s, z * c - x * s]),
        })),
        { whole: true },
      );
    },
  },
];
