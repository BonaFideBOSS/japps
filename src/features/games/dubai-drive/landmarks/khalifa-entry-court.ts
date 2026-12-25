// The motor court of the Burj Khalifa: paving in the stone of the plaza from the
// ring road to the walls of the tower, bollards, hedges in square beds, lamps, a
// roofed stand for the drivers and the folded roof before the western wing.
// Places were read from one aerial view and laid on the outlines of the map.
import { chrome, lamp, metal, stone, type Vec } from "./coat";
import { along, beside, smooth } from "./downtown-kit";
import { RING } from "./khalifa-entry-garden";
import {
  behindKerb,
  bush,
  COVER,
  DARK,
  drape,
  edge,
  FRESH,
  HEDGE,
  KERB,
  type Relief,
  soft,
} from "./khalifa-entry-kit";
import { plazaStone, slabs, turf } from "./khalifa-garden-skin";
import { type Wing, wingAt } from "./khalifa-plan";
import type { Point } from "./kit";
import { curtain, groundAt, quads } from "./lake-kit";
import { tree } from "./street-green";
import { near, pool, type Street } from "./street-kit";

export const COURT_AT: Point = [-84, 18];

/** Middle of the drive that leaves the ring road in the west and south. */
// biome-ignore format: a list of places
const DRIVE: Point[] = [[-138.4, 49.7], [-139.5, 55.1], [-139.9, 60.7], [-139.2, 66.3], [-137.5, 71.8], [-134.9, 76.8], [-131.2, 81.3], [-125.4, 86], [-119.2, 89.9], [-113.3, 92.4], [-109.7, 93.1], [-105.5, 93.7], [-99.6, 93.7], [-93.9, 92.8], [-88.3, 91], [-83, 88.5], [-78.2, 85.2], [-74, 81.2], [-70.4, 76.6], [-68, 72.3], [-66.2, 67.8], [-64.9, 63.1], [-64.1, 58.3], [-63.9, 52.8], [-64.4, 47.4], [-65.6, 42]];
/** Where the paving meets the garden in the north, from west to east. */
// biome-ignore format: a list of places
const GARDEN: Point[] = [[-112.6, -39.4], [-110.6, -35.6], [-108.1, -32.1], [-105.1, -29.1], [-101.8, -26.4], [-98.1, -24.2], [-85.6, -20], [-87.2, -14.5], [-88.2, -9]];
/** Outline of the ground round the point of the western wing. */
// biome-ignore format: a list of places
const BEHIND: Point[] = [[-129.4, -79.8], [-130, -82], [-129.8, -84.3], [-128.9, -86.4], [-127.3, -88.1], [-125.3, -89.1], [-123, -89.3], [-81.5, -82.3], [-76.4, -81.1], [-71.5, -79.4], [-66.9, -77.2], [-62.5, -74.4], [-58.5, -71.2]];
/** Green between the drive and the house with the slanting fins. */
// biome-ignore format: a list of places
const BANK: Point[] = [[-37.7, 89.2], [-46.1, 74.4], [-43.5, 72.4], [-45, 67.5], [-55.2, 63.5], [-56.5, 69.1], [-58.6, 74.4], [-61.5, 79.4], [-65, 83.9], [-69.1, 87.9], [-73.7, 91.3], [-78.8, 93.9], [-84.2, 95.9], [-103.8, 97.8], [-103.8, 101.1], [-84.8, 100.7], [-75.2, 99.4], [-65.7, 97.6], [-56.4, 95.3], [-47.2, 92.6]];
/** Edge of the garden along the northern road, from west to east. */
// biome-ignore format: a list of places
const VERGE: Point[] = [[-131.6, -5.6], [-127.6, -8.1], [-122, -11], [-116, -12.9], [-109.8, -13.8], [-103.5, -13.6], [-97.3, -12.3], [-89.8, -9.8]];
/** Square beds: outline and height of the hedge. */
// biome-ignore format: a list of places
const BEDS: [Point[], number][] = [
  [[[-54.4, 53.6], [-51.4, 55.2], [-49.6, 51.5], [-52.5, 50]], 0.55],
  [[[-51.1, 61.7], [-47.4, 63.2], [-46.9, 60.6], [-49.4, 59.2]], 0.55],
  [[[-61, 51.9], [-58.8, 51.4], [-58.2, 54.2], [-60.4, 54.8]], 0.5],
  [[[-84.9, -18.4], [-82.8, -17.5], [-81.4, -23.3], [-83.7, -24.2]], 0.7],
  [[[-93, -14.2], [-90.8, -13.3], [-89.7, -19.6], [-91.2, -20.9]], 0.4],
];
/** Trees in them: place, height and width. */
// biome-ignore format: a list of places
const TREES: [number, number, number, number][] = [[-52, 52.6, 4.2, 4.4], [-48.9, 61.2, 3.6, 4], [-59.6, 53.1, 4, 4.2], [-91.2, -17, 4.4, 4.6]];
/** Bollards along a line, so many metres apart. */
// biome-ignore format: a list of places
const POSTS: [Point[], number][] = [
  [[[-58.6, 45.3], [-52.5, 50], [-46, 53.1]], 1.9],
  [[[-77.8, -26.1], [-79.6, -20.4], [-80.8, -14], [-81.5, -8]], 0.9],
  [[[-58.8, 36.4], [-59.2, 40], [-59.9, 44]], 0.9],
];
// biome-ignore format: a list of places
const LAMPS: Point[] = [[-137.6, -6.8], [-122.8, -8.6], [-102.8, -13], [-84.6, -9.4], [-61.4, 13], [-59.8, 33], [-147.4, 30], [-137.6, 58.4], [-122.6, 71.6], [-93, 75.6], [-120.8, 81.6], [-84.3, 84], [-117, 97.6], [-87.8, 97.8], [-62.2, 71.4]];

/** The forecourt lies almost level with the road, so that cars can stop there. */
const fore: Relief = (x, z) => groundAt(x, z) + 0.13 + 0.07 * soft(-10, 15, z);

const SLABS = slabs("#7f7d79", 0.9, 0.45, { bond: 0.5 });
const POLE = metal("#a3a5a4", 0.3);
const SKIN = stone("#c9c2b2", 0.16);
const GLASS = chrome("#2c3134");
const GLOW = lamp("#ffe3b8", 1);

const under = (wing: Wing, list: Point[]) =>
  list.map(([a, w]) => wingAt(wing, a, w));

function ground(m: Street) {
  const road = beside(RING, 3.35, true);
  drape(
    m,
    [
      ...GARDEN,
      ...road.slice(1, 7).reverse(),
      [-62, 47],
      [-61.5, 52.8],
      [-61.7, 58.5],
      [-58.6, 60.4],
      [-55.2, 63.5],
      [-45, 67.5],
      [-43.5, 72.4],
      [-40, 74],
      ...under("south", [
        [70, -8],
        [54, -12],
        [30, -12.5],
        [12, -13],
      ]),
      ...under("west", [
        [12, 13],
        [30, 12.5],
        [54, 12],
        [72, 7],
        [88, 0],
      ]),
    ],
    fore,
    plazaStone,
    { step: 8 },
  );
  // No picture shows the ground behind the wing; it stays plain.
  drape(
    m,
    [
      ...BEHIND,
      ...under("west", [
        [50, -12],
        [72, -7],
        [88, 0],
      ]),
      GARDEN[0],
    ],
    fore,
    SLABS,
    { step: 8 },
  );
  edge(m, GARDEN.slice(5), fore, [0.3, -0.05, 0.14], KERB);
}

/** Hedges, lawn and ground cover along the roads. */
function greens(m: Street) {
  const between: Point[] = [
    ...beside(RING, 3.35, true).slice(18, 26),
    [-66.9, 55.4],
    ...beside(DRIVE, -2.4).slice(2, 23).reverse(),
  ];
  for (const outline of [between, BANK]) {
    bush(m, outline, behindKerb, 0.24, COVER, 4);
    edge(m, outline, groundAt, [0.26, -0.05, 0.24], KERB, true);
  }
  const verge = smooth(VERGE, 3);
  drape(
    m,
    [...verge, ...beside(verge, -1.4).reverse()],
    (x, z) => groundAt(x, z) + 0.16,
    turf,
    { step: 6 },
  );
  edge(m, beside(verge, -2.3), groundAt, [1.8, 0, 1.05], HEDGE);
  edge(m, verge, groundAt, [0.26, -0.05, 0.18], KERB);
  for (const [outline, h] of BEDS) {
    bush(m, outline, fore, h, h > 0.5 ? HEDGE : FRESH);
    edge(m, outline, fore, [0.22, -0.05, 0.16], KERB, true);
  }
  TREES.forEach(([x, z, high, wide], i) => {
    tree(m, [x, fore(x, z), z], "frangipani", { high, wide, seed: i * 7 + 3 });
  });
}

/** Dark steel bollards: along the road, across the drive and before the doors. */
function bollards(m: Street) {
  const lines: [Point[], number][] = [
    [beside(RING, 4.7, true).slice(1, 7), 1.9],
    ...POSTS,
  ];
  near(m, () => {
    for (const [line, gap] of lines)
      for (const { at } of along(smooth(line, 3), gap, 0.3)) {
        const y = fore(...at);
        m.bar(
          [
            [at[0], y - 0.05, at[1]],
            [at[0], y + 0.95, at[1]],
          ],
          0.085,
          DARK,
          8,
        );
        m.box([at[0], y + 0.94, at[1]], [0.1, 0.02, 0.1], POLE);
      }
  });
}

/** Slim posts of six metres with a flat head over the road. */
function lamps(m: Street) {
  for (const [x, z] of LAMPS) {
    const [rx, rz] = [...RING, ...DRIVE].reduce((a, b) =>
      Math.hypot(a[0] - x, a[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? a : b,
    );
    const turn = Math.atan2(-(rz - z), rx - x);
    m.at(x, groundAt(x, z), z, turn, () => {
      m.bar(
        [
          [0, 0, 0],
          [0, 5.9, 0],
        ],
        0.075,
        POLE,
        8,
        0.05,
      );
      m.box([0.3, 5.88, 0], [0.86, 0.07, 0.24], POLE);
      m.box([0.42, 5.86, 0], [0.5, 0.02, 0.18], GLOW);
    });
    pool(m, [x + (rx - x) * 0.25, groundAt(x, z), z + (rz - z) * 0.25], 13);
  }
}

/** Black stand with a flat roof, open towards the road. */
function stand(m: Street) {
  const [x, z] = [-77.6, 69.2];
  m.at(x, groundAt(x, z) + 0.2, z, 0.706, () => {
    m.box([0, -0.1, 0], [7, 0.16, 3.6], SLABS);
    m.box([0, 2.55, 0], [6.8, 0.2, 3.3], DARK);
    m.box([0, 0, 1.42], [6.4, 2.55, 0.1], GLASS);
    for (const s of [-1, 1]) {
      m.box([s * 3.15, 0, 0.35], [0.1, 2.55, 2.1], GLASS);
      m.box([s * 2.6, 0, -1.5], [0.1, 2.55, 0.1], POLE);
    }
    m.box([0, 0.42, 1.05], [5.4, 0.07, 0.5], POLE);
    m.box([0, 2.53, 0.2], [4.6, 0.02, 0.12], GLOW);
  });
  pool(m, [x, groundAt(x, z) + 0.2, z], 8, "#ffe0b0", 0.5);
}

/** Pale folded roof over a dark way down before the western wing. */
function fold(m: Street) {
  const p = (x: number, h: number, z: number): Vec => [x, fore(x, z) + h, z];
  const [a, b, c, d, e] = [
    p(-90.2, 4.2, -40.5),
    p(-93.4, 2.9, -39.8),
    p(-88.4, 3.4, -37.2),
    p(-85.8, 2.9, -37.8),
    p(-90.4, 2.6, -32.6),
  ];
  const facets: Vec[] = [b, e, c, a, e, d, c, c, c, d, a, a];
  const at = facets.map(([x, , z]): Point => [x, z]);
  quads(m, facets, at, SKIN);
  const feet: Point[] = [b, e, d, a].map(([x, , z]) => [x, z]);
  const tops = [b, e, d, a].map((q) => q[1] - 0.03);
  curtain(
    m,
    [...feet, feet[0]],
    (i) => fore(...feet[i % 4]),
    (i) => tops[i % 4],
    DARK,
  );
}

/** The motor court in world metres. */
export function court(m: Street) {
  ground(m);
  greens(m);
  bollards(m);
  lamps(m);
  stand(m);
  fold(m);
}
