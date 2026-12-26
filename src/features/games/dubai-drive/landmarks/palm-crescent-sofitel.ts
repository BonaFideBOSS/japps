// The north of the East Crescent of Palm Jumeirah, east of Atlantis The Royal:
// Sarai Apartments, the site of The Alba, Sofitel The Palm with the Koru villas and
// the cooling plant of Empower beside Palm Water. Outlines are mapped (OpenStreetMap,
// December 2026), looks after street pictures (KartaView, 26 February 2023). The Alba
// is dug out and closed off by boards, it opens in 2028.
import {
  facade,
  grow,
  leaf,
  Model,
  oval,
  paint,
  tile,
  turned,
  weave,
} from "./coat";
import type { Point } from "./kit";
import {
  boxOn,
  domed,
  floors,
  gable,
  moved,
  onWalls,
  plant,
  pool,
  ringOf,
  type Site,
  span,
  strip,
  tiled,
  wound,
} from "./palm-coast-kit";
import { Street } from "./street-kit";
import { letters } from "./street-signs";

const { cos, PI, sin } = Math;

// ----- Sofitel The Palm and the Koru villas -----

const SOFITEL_AT: Point = [-14240, 6390];
// biome-ignore format: a table of coordinates
const SOFITEL = ringOf([21.8, -73, 50.2, -56.9, 51.4, -59.3, 56.2, -57, 69.8, -87.3, 51.8, -96.1, 50.7, -93.8, 24.4, -109.2, 21.9, -104.1, 6.3, -111.7, 7.3, -113.8, -12, -120.7, -24.1, -96.3, -48.1, -68.1, -45.7, -65.4, -67.6, -49.1, -83.3, -42.2, -84.3, -45.4, -122.5, -36.1, -149.2, -34.5, -149.2, 3.4, -154.7, 3.4, -154.7, 16.9, -151.8, 16.9, -154.6, 53.6, -121.1, 53.8, -121, 47.3, -118.5, 47.3, -120.9, 17.1, -116, 17.1, -118.2, -11.6, -86.3, -14.1, -65.4, -21.7, -63, -16.8, -47.6, -25.2, -33.1, -35.3, -36.6, -39.5, -19.5, -54.5, -21.7, -56.6, -1, -84.1, 9.5, -79, 7.3, -74.5, 19.6, -68.5]);
// biome-ignore format: a table of coordinates
const CLUB = ringOf([-134.5, -90.2, -150.9, -85.3, -153.6, -94.6, -191, -83.4, -176.5, -35.8, -126.9, -50.6, -129, -57.7, -125.1, -58.9, -127.1, -65.4, -131.7, -66.6, -126.5, -68.2, -127.5, -71.5, -118.1, -74.4, -120.1, -81.2, -135.5, -79.1, -136.3, -81.9, -132.3, -83.1]);
// biome-ignore format: a table of coordinates
const KORU: Point[][] = [
  ringOf([118.1, -77.7, 131.3, -105.3, 86.8, -126.5, 73.5, -99]),
  ringOf([191, -112.6, 195.8, -142.7, 147, -150.5, 142.2, -120.3]),
  ringOf([248.4, -62.8, 271.5, -82.9, 238.9, -119.9, 215.8, -99.8]),
];
// biome-ignore format: a table of coordinates
const LODGES: Point[][] = [
  ringOf([85.1, 7, 84.1, 1.5, 91.8, 0.1, 87.9, -21.8, 77.3, -19.9, 76.7, -23.1, 37.5, -12.9, 41.4, 9, 50.1, 7.5, 51.1, 13, 61.7, 13.7]),
  ringOf([170.4, -23.8, 169.7, -29.3, 177.5, -30.3, 174.8, -52.3, 135, -50.9, 135.4, -47.6, 124, -46.3, 126.7, -24.2, 135.4, -25.2, 136.1, -19.7, 146.6, -18.4]),
  ringOf([25.9, -37, 7.8, -41.3, -1, -27.2, 3.8, -24.3, -0.7, -17, 10.8, -9.9, 15.3, -17.1, 20.1, -14.2, 28.1, -28.8]),
  ringOf([205.6, -68.9, 201.1, -68.4, 202.8, -75.3, 187.8, -71.2, 187.5, -74.3, 175.8, -73.2, 177.5, -55.4, 206.3, -61.5]),
  ringOf([231.3, -36.2, 227.1, -34.8, 227.1, -41.9, 213.4, -34.7, 212.5, -37.6, 201.3, -34, 206.8, -17, 233.6, -29.2]),
  ringOf([272.4, -42.2, 268, -42, 269.9, -48.8, 254.7, -45.3, 254.6, -48.4, 242.8, -47.8, 243.8, -30, 272.8, -34.8]),
  ringOf([-95.1, 14.4, -110.2, 19.9, -103.2, 38.9, -82.8, 34.2]),
];
/** Beside Crescent Road East, open where drives lead to the hotel and the villas. */
const ROADSIDE = [
  [-149.6, -118.8, -127.8, -124.4, -121.4, -125.8],
  [-110.2, -128.3, -99, -130.8],
  [
    -88.3, -133.1, -6.7, -151.3, 77, -165.6, 111.2, -170.7, 144.9, -175.3,
    178.6, -179.3, 210, -182.4,
  ],
  [220.4, -183.5, 226.4, -184.1],
  [237.3, -185.2, 254.2, -186.8, 259.7, -187.2],
].map((flat) => ringOf(flat));
const TILES = tile("#8c5a43", 0.03);

export function sofitel() {
  const m = new Model(800);
  const look = {
    rooms: facade("#ddd0b4", "#444a48", {
      pane: 4.2,
      storey: 3.5,
      band: 0.28,
      pier: 0.24,
      depth: 1.7,
    }),
    slab: paint("#e2d8c0", 0.16),
    roof: paint("#cdc2a8"),
  };
  const stone = facade("#a48f73", "#3d4240", {
    pane: 4.2,
    storey: 3.5,
    band: 0.34,
    pier: 0.42,
    depth: 0.8,
  });
  const long = (p: Point[], high: number) => {
    floors(m, p, 0, high, 3.5, look, 0.8);
    m.solid(grow(p, 0.3), 0, 4, stone, look.roof);
    // Gables of natural stone under their own steep hats of tiles.
    onWalls(p, 24, 17, (x, z, turn) => {
      const q = [
        [-4, -4],
        [4, -4],
        [4, 2.2],
        [-4, 2.2],
      ].map(
        ([u, v]): Point => [
          x + u * cos(turn) + v * sin(turn),
          z - u * sin(turn) + v * cos(turn),
        ],
      );
      m.solid(q, 0, high + 1.4, stone, look.roof);
      tiled(m, q, high + 1.4, 1.1, 0.75, TILES, look.slab);
    });
    tiled(m, grow(p, -2.4), high + 0.4, 1.2, 0.5, TILES, look.roof, 2.6);
  };
  long(SOFITEL, 21);
  long(CLUB, 17.5);
  for (const p of KORU) {
    m.solid(p, 0, 10.6, look.rooms, look.roof);
    m.solid(grow(p, 0.4), 10.6, 11.6, look.slab, look.roof);
    m.solid(grow(p, -3), 11.6, 14.6, look.rooms, look.roof);
    tiled(m, grow(p, -3), 14.6, 1.2, 0.5, TILES, look.roof, 2.4);
  }
  for (const p of LODGES) {
    m.solid(p, 0, 7.2, look.rooms, look.roof);
    tiled(m, p, 7.2, 1, 0.55, TILES, look.slab, 2.8);
  }
  for (const [x, z, a, b, turn] of [
    [-20, -22, 13, 6, 0.6],
    [60, -40, 16, 6, 0.4],
    [120, -50, 13, 5, 0.1],
  ])
    pool(
      m,
      oval(a, b, 24, turn, 2.3).map(([u, v]): Point => [u + x, v + z]),
      0.12,
    );
  // Clipped hedge and the cream wall with stone posts at the road.
  const hedge = leaf("#5d7440");
  for (const run of ROADSIDE) {
    m.solid(strip(run, 0, 0.3), 0, 1.7, look.slab, look.slab);
    m.solid(strip(run, 0.75, 1.95), 0, 2.3, hedge, hedge);
  }
  return m;
}

// ----- Sarai Apartments -----

const SARAI_AT: Point = [-13850, 6290];
// biome-ignore format: a table of coordinates
const SARAI = ringOf([18.3, -65.6, 21.1, -47.6, 15, -47.6, 15, -53.8, 3.4, -57.7, 3.4, -63.4, -8, -63.4, -12.2, -53.8, -19.8, -53.8, -19, -65.1, -69.3, -68, -69.9, -58.1, -89.9, -59.3, -91.6, -31, -59.1, -29.1, -59.4, -24.9, -65.5, -25.3, -69.5, 44.2, -78.5, 43.7, -78.9, 62, -26.4, 66, -20.2, -27, -19.6, -14.2, -10.4, -14.6, -10.2, -10.5, 3.4, -15.1, 3.6, -10.6, 9.3, -10.9, 9.1, -15.4, 17.9, -15.7, 17.5, -26.3, 27.5, -26.7, 32.7, 44.2, 25, 44.8, 26.4, 64.5, 78, 60.7, 71.3, -29.3, 85.2, -30.3, 85.9, -56.5, 69.9, -58, 69.1, -69.3]);
/** Between Crescent Road East and the drive of the house, open at its two mouths. */
const FENCE = [
  [-101.5, -89, -90, -89.6, -13.1, -91.6],
  [-4.6, -91.8, 11.9, -91.7],
  [20.4, -91.6, 93.9, -90.2],
].map((flat) => ringOf(flat));
export function sarai() {
  const m = new Model(900);
  const sand = "#d2c19f";
  const wall = paint(sand, 0.16);
  const flat = paint("#c9bb9e");
  const rooms = facade(sand, "#5f8494", {
    pane: 3.9,
    storey: 3.55,
    band: 0.42,
    pier: 0.46,
    depth: 0.35,
  });
  const [high, storey] = [31.9, 3.55];
  m.solid(SARAI, 0, high, rooms, flat);
  m.solid(grow(SARAI, 0.4), high, high + 1.2, wall, flat);
  const wood = weave("#a5713f", "#6d4a2c", 0.55, 0.05);
  onWalls(SARAI, 9.5, 12, (x, z, turn, i, _n, k) => {
    // Every other bay ends in a round gable, the ones between carry wooden balconies.
    if ((i + k) % 2) {
      m.box([x, 0, z], [6.2, high + 1.8, 1.8], rooms, turn);
      gable(m, x, z, high + 1.8, turn, 6.2, 2.6, wall, 1.8);
      return;
    }
    const [nx, nz] = [sin(turn), cos(turn)];
    for (let y = storey * 1.5; y < high - 3; y += storey) {
      m.box(
        [x + nx * 0.7, y - 0.3, z + nz * 0.7],
        [4.6, 0.25, 1.6],
        wall,
        turn,
      );
      m.box([x + nx * 0.7, y, z + nz * 0.7], [4.5, 1.15, 1.5], wood, turn);
    }
  });
  // Square towers with openings, one great white dome in the middle.
  for (const [x, z] of [
    [-74, -20],
    [-50, 50],
    [55, 50],
    [78, -44],
    [-2, -40],
  ]) {
    m.box([x, high - 2, z], [8, 10, 8], rooms);
    m.box([x, high + 8, z], [9, 0.8, 9], wall);
    domed(
      m,
      [x, high + 8.8, z],
      2.7,
      1,
      2.6,
      paint("#e9e4d6", 0.2),
      wall,
      0.1,
      14,
    );
  }
  domed(
    m,
    [-2, high + 1, -22],
    7.4,
    3.6,
    7,
    paint("#ece8dd", 0.3),
    wall,
    0.06,
    24,
  );
  plant(m, SARAI, high + 1.2, 9);
  // Fence of upright grey blades that rise and fall like a wave.
  m.fine = true;
  const blade = paint("#8d9193");
  let i = 0;
  for (const run of FENCE)
    run.slice(1).forEach((b, k) => {
      const [x, z] = run[k];
      const { l, turn } = span([x, z], b);
      for (let at = 0; at < l; at += 1.6, i++)
        m.box(
          [x + at * cos(turn), 0, z - at * sin(turn)],
          [0.12, 2.1 + 0.5 * sin(i * 0.22), 0.5],
          blade,
          turn,
        );
    });
  m.fine = false;
  return m;
}

// ----- The Alba, a building site -----

const ALBA: Point = [-13604, 6310];
/** Boards on the border of the mapped plot, open where its two drives come in. */
const BOARDS = [
  [117.2, 116.1, 153.6, -70.5, 72.9, -85.8],
  [61.4, -87.6, 0.9, -96.1],
  [
    -7.9, -97.4, -11.6, -97.9, -71.1, -104.1, -81.1, -101.2, -89, -96.6, -97.3,
    -94.4, -107.9, -97.2, -116.8, -103.3, -128.4, -107.4, -136, -107.8, -134,
    -39.7, -127, 84,
  ],
].map((flat) => ringOf(flat));
export function alba() {
  const m = new Model(700);
  const board = paint("#dfe0dc", 0.18);
  for (const run of BOARDS)
    m.solid(strip(run, -0.08, 0.08), 0, 3, board, board);
  // Foundations and the first walls inside the pit, beside the ways through it.
  const raw = paint("#9d988d");
  for (const [x, z, w, d, high] of [
    [-78, -20, 62, 32, 1.1],
    [4, -26, 70, 40, 1.4],
    [88, 6, 54, 26, 1.1],
    [-60, 26, 74, 30, 0.8],
    [50, 34, 90, 30, 0.8],
  ]) {
    m.box([x, 0, z], [w, high, d], raw, -0.08);
    m.box([x - w * 0.2, high, z], [7, 5.4, 6], raw, -0.08);
  }
  return m;
}

// ----- cooling plant and Palm Water -----

// biome-ignore format: a table of coordinates
const COOL = ringOf([-219.9, -93.2, -271.2, -78.1, -247.7, 0.7, -196.4, -14.4]);
// biome-ignore format: a table of coordinates
const WATER = ringOf([-255.5, 103.7, -253.9, 109.6, -248.5, 108.1, -250.2, 102.2, -186.1, 84.2, -184.7, 89, -178.9, 87.4, -180.3, 82.6, -171.7, 80.2, -195.1, -2.2, -202.8, -0.1, -204.2, -4.8, -210.3, -3.1, -209, 1.6, -272.9, 19.6, -274.4, 14.5, -280.4, 16.2, -279, 21.3, -287.3, 23.6, -263.9, 106.1]);
export function coolingHouse() {
  const m = new Street(700);
  const pink = "#bd9484";
  const wall = paint(pink, 0.1);
  const cream = paint("#e4d9c2", 0.14);
  const roof = paint("#c7b8a4");
  const blank = [
    { p: COOL, high: 21 },
    { p: WATER, high: 13 },
  ];
  for (const { p, high } of blank) {
    m.solid(p, 0, high, wall, roof);
    m.solid(grow(p, 0.7), high - 1.1, high, cream, roof);
    m.solid(grow(p, 0.3), high, high + 0.9, cream, roof);
    m.solid(grow(p, 0.35), 0, 1.6, paint("#a37a6b", 0.1), wall);
    // Tall pointed arches of cream stone round dark lattices.
    onWalls(p, 6.4, 12, (x, z, turn) => {
      const top = high * 0.66;
      m.box([x, 1.6, z], [3.6, top - 1.6, 0.7], cream, turn);
      m.box(
        [x, 1.6, z],
        [2.6, top - 2.4, 0.86],
        weave("#4d4641", "#2c2a28", 0.5),
        turn,
      );
      gable(m, x, z, top, turn, 3.6, 2.5, cream, 0.7);
      gable(m, x, z, top - 0.9, turn, 2.5, 2.1, paint("#3a3633"), 0.88);
    });
    plant(m, p, high + 0.9, 12);
  }
  // The name below the cornice, on the wall towards the road.
  const ring = wound(COOL);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const { l, turn, x, z } = span(a, b);
    if (l < 50 || l > 60) return;
    boxOn(m, a, b)(l / 2, 15, cream, 0.4, 16.2, 18.9);
    const face = turn + PI;
    letters(
      m,
      "EMPOWER",
      [x + sin(face) * 0.42, 17.5, z + cos(face) * 0.42],
      face,
      {
        high: 1.3,
        color: "#2f3335",
        deep: 0.08,
        space: 0.08,
      },
    );
  });
  // Round water tank behind it.
  turned(
    m,
    [-150, 0, 38],
    [
      [9, 0],
      [9, 8],
      [8.6, 8.4],
      [0.05, 9.6],
    ],
    cream,
    24,
  );
  return m;
}

const near = (
  name: string,
  [ox, oz]: Point,
  build: () => Model,
  [x, z]: Point,
): Site => ({
  name,
  at: [ox + x, oz + z],
  build: () => moved(build(), [x, z]),
});
export const atlanticCrescent: Site[] = [
  near("Sofitel The Palm", SOFITEL_AT, sofitel, [30, -40]),
  near("Cooling plant on the crescent", SOFITEL_AT, coolingHouse, [-230, 10]),
  near("Sarai Apartments", SARAI_AT, sarai, [0, 0]),
  near("The Alba, building site", ALBA, alba, [0, 0]),
];
