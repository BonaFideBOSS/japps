// Ibn Battuta Mall: six courts in a row behind their car decks, each with the
// front of its country, and the arm over the street to the metro station. Plan
// metres run along the mall to the north-east (x) and away from Sheikh Zayed
// Road (z). After street pictures of 2022 to 2026; the outline is mapped.

import { china, northDeck } from "./big-west-battuta-china";
import { avani, premierInn } from "./big-west-battuta-hotels";
import {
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
  quad,
  type Rise,
  rect,
  ridge,
  roofGlass,
  SLAB,
  sail,
  shopGlass,
  WHITE,
  words,
} from "./big-west-kit";
import {
  type Finish,
  fabric,
  facade,
  metal,
  paint,
  paved,
  stone,
  tile,
  turned,
  type Vec,
  weave,
} from "./coat";
import { sloped } from "./emirates-mall-kit";
import type { Point } from "./kit";
import type { Street } from "./street-core";

// biome-ignore format: a table of heights
export const BATTUTA_RISE: Rise = { from: [-16350, 16300], rows: [
[-0.8,-1.1,-1.3,-1.5,-1.7,-1.9,-2,-2.1,-2.2,-2.3,-2.4,-2.4,-2.3,-2.3,-2.2,-2,-1.7,-1.8,-1.9,-1.8,-1.9,-2,-2.1,-2.3,-1.9,-2.3,-2.5],
[-1,-1.3,-1.5,-1.7,-1.9,-2,-2.2,-2.2,-2.3,-2.3,-2.4,-2.3,-2.2,-2.1,-2.1,-2,-1.9,-1.9,-1.8,-1.8,-1.7,-1.7,-1.8,-2,-1.9,-2.2,-2.5],
[-1.3,-1.5,-1.7,-1.9,-2,-2.1,-2.2,-2.3,-2.3,-2.3,-2.2,-2.2,-2.1,-2,-1.9,-1.8,-1.8,-1.7,-1.6,-1.6,-1.6,-1.6,-1.7,-1.7,-1.8,-1.9,-2.1],
[-1.5,-1.7,-1.9,-2,-2.2,-2.2,-2.3,-2.3,-2.3,-2.2,-2.2,-2.1,-2,-1.9,-1.8,-1.6,-1.5,-1.5,-1.4,-1.3,-1.3,-1.3,-1.4,-1.4,-1.5,-1.6,-1.7],
[-1.7,-1.9,-2.1,-2.2,-2.3,-2.3,-2.3,-2.3,-2.2,-2.2,-2.1,-2,-1.8,-1.7,-1.6,-1.4,-1.3,-1.2,-1.1,-1.1,-1,-1,-1,-1.1,-1.1,-1.9,-2],
[-1.9,-2.1,-2.2,-2.3,-2.3,-2.3,-2.3,-2.3,-2.2,-2.1,-2,-1.8,-1.7,-1.5,-1.4,-1.2,-1.1,-0.9,-0.8,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.8,-0.8],
[-2.1,-2.2,-2.3,-2.4,-2.4,-2.4,-2.3,-2.2,-2.1,-2,-1.8,-1.7,-1.5,-1.3,-1.1,-1,-0.8,-0.7,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4],
[-2.2,-2.3,-2.4,-2.4,-2.4,-2.4,-2.3,-2.2,-2,-1.9,-1.7,-1.5,-1.3,-1.1,-0.9,-0.7,-0.5,-0.4,-0.2,-0.1,0,0,0.1,0.1,0.1,0.1,0.1],
[-2.3,-2.5,-2.5,-2.5,-2.4,-2.4,-2.3,-2.1,-2,-1.8,-1.6,-1.3,-1.1,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.2,0.3,0.4,0.5,0.5,0.5,0.6,0.6],
[-2.4,-2.5,-2.5,-2.5,-2.5,-2.3,-2.2,-2,-1.9,-1.6,-1.4,-1.2,-0.9,-0.7,-0.5,-0.2,0,0.2,0.4,0.5,0.6,0.7,0.8,0.9,1,1,1.1],
[-2.4,-2.5,-2.5,-2.5,-2.4,-2.3,-2.2,-2,-1.8,-1.5,-1.3,-1,-0.7,-0.5,-0.2,0,0.2,0.5,0.7,0.8,1,1.1,1.2,1.3,1.4,1.5,1.5],
[-2.2,-2.3,-2.4,-2.4,-2.3,-2.3,-2.1,-1.9,-1.7,-1.4,-1.1,-0.8,-0.5,-0.3,0,0.3,0.5,0.7,1,1.1,1.3,1.5,1.6,1.7,1.8,1.9,2],
[-1.5,-2,-2.3,-2.3,-2.3,-2.2,-2,-1.8,-1.6,-1.3,-1,-0.7,-0.4,0,0.2,0.5,0.8,1,1.3,1.5,1.7,1.8,2,2.1,2.2,2.3,2.4],
[-1,-1.7,-2.2,-2.2,-2.2,-2.2,-2,-1.7,-1.5,-1.2,-0.8,-0.5,-0.2,0.2,0.5,0.8,1.1,1.4,1.6,1.8,2,2.2,2.3,2.5,2.6,2.7,2.8],
[-1.1,-1.9,-2.1,-1.8,-1.9,-2.1,-1.9,-1.7,-1.4,-1,-0.7,-0.3,0,0.4,0.7,1.1,1.4,1.7,1.9,2.2,2.4,2.6,2.7,2.9,3,3.1,3.2],
[-1.6,-2,-1.8,-1.4,-1.8,-2.1,-1.8,-1.6,-1.2,-0.9,-0.5,-0.1,0.3,0.6,1,1.4,1.7,2,2.3,2.6,2.8,3,3.2,3.3,3.5,3.6,3.7],
[-2.1,-1.9,-1.5,-1.5,-2,-2,-1.7,-1.5,-1.1,-0.7,-0.3,0.1,0.5,0.9,1.3,1.7,2.1,2.4,2.7,3,3.2,3.4,3.6,3.8,3.9,4.1,4.2],
[-1.8,-1.5,-1.3,-1.8,-2.2,-1.9,-1.6,-1.3,-1,-0.6,-0.1,0.3,0.8,1.2,1.6,2.1,2.4,2.8,3.1,3.4,3.7,3.9,4.1,4.3,4.4,4.6,4.7],
[-1.3,-1,-1.2,-1.9,-2,-1.7,-1.4,-1.1,-0.8,-0.3,0.1,0.6,1.1,1.5,2,2.5,2.9,3.3,3.6,3.9,4.2,4.4,4.7,4.8,5,5.1,5.3],
[-0.7,-0.5,-1.4,-1.8,-1.7,-1.5,-1.2,-0.9,-0.5,-0.1,0.4,0.9,1.4,1.9,2.4,2.9,3.3,3.8,4.1,4.5,4.8,5,5.3,5.5,5.6,5.8,5.9],
[0.4,0.1,-1.4,-1.7,-1.5,-1.3,-1,-0.6,-0.2,0.3,0.8,1.3,1.8,2.4,2.9,3.4,3.9,4.3,4.7,5.1,5.4,5.7,5.9,6.2,6.3,6.5,6.7],
[1.5,-0.1,-1.4,-1.4,-1.2,-1,-0.7,-0.3,0.1,0.6,1.2,1.7,2.3,2.8,3.4,3.9,4.5,4.9,5.4,5.8,6.1,6.4,6.7,6.9,7.2,7.4,7.5],
[1.7,-0.6,-1.2,-1.1,-0.9,-0.6,-0.3,0.1,0.6,1.1,1.6,2.2,2.8,3.4,4,4.6,5.1,5.6,6.1,6.5,6.9,7.3,7.6,7.9,8.1,8.3,8.5],
[0.7,-0.7,-0.9,-0.8,-0.5,-0.3,0.1,0.5,1,1.5,2.1,2.7,3.4,4,4.6,5.2,5.8,6.4,6.9,7.4,7.8,8.2,8.6,8.9,9.2,9.4,9.6],
] };

const SAND = paint("#c3a577", 0.22);
const TRIM = paint("#dccba4", 0.24);
const EGYPT = paved("#cbb488", 1.6, 0.8, 0.3);
const RELIEF = weave("#b99d6c", "#cdb78b", 0.9, 0.1);
const LINK = stone("#a48a66", 0.25);
const CREAM = paint("#d3bd97", 0.28);
const MOSAIC = weave("#6fa0b4", "#e6e0cf", 0.55, 0.2);
const BROWN = tile("#8d5f45", 0.1);
const GARDEN = paint("#c8b596", 0.1);
const TENT = fabric("#8f7a5b", 0.1);
const TEAL_GLASS = facade("#dfe6e4", "#3f7d7c", {
  pane: 1.6,
  storey: 4.55,
  band: 0.05,
  pier: 0.06,
  depth: 0,
});

/** A pylon of the Egypt Court: leaning walls under a flaring cornice. */
function pylon(m: Street, x0: number, x1: number, z0: number, z1: number) {
  const ring = (k: number) => rect(x0 - k, z0 - k, x1 + k, z1 + k);
  m.tower(
    [
      { y: DEEP, p: ring(1.2) },
      { y: 0, p: ring(0.9) },
      { y: 15.6, p: ring(0) },
    ],
    EGYPT,
    null,
  );
  m.tower(
    [
      { y: 15.6, p: ring(0.35) },
      { y: 16, p: ring(0.35) },
      { y: 16.2, p: ring(0) },
      { y: 17.6, p: ring(0.55) },
      { y: 18.3, p: ring(1.5) },
      { y: 18.7, p: ring(1.5) },
    ],
    TRIM,
    TRIM,
  );
  // Rows of carved figures, one storey high each, on the leaning wall.
  const f = new Front(m, [x1, z0], [x0, z0]);
  const out = (y: number) => 0.9 * (1 - y / 15.6) + 0.04;
  for (const [y0, y1] of [
    [5.6, 9.4],
    [11, 13.6],
  ])
    f.quad(
      RELIEF,
      [1.6, y0, out(y0)],
      [f.long - 1.6, y0, out(y0)],
      [f.long - 1.6, y1, out(y1)],
      [1.6, y1, out(y1)],
    );
  f.done();
}

/** A pointed arch with glass and a frame of tiles in the wall of the arm. */
function ogive(
  f: Front,
  s: number,
  y: number,
  half: number,
  glass: Finish | null,
) {
  const arch = { mid: s, half, sill: y, spring: y + half * 1.6, d: 0.1 };
  if (glass) f.pane(glass, { ...arch, tall: half * 1.35 });
  f.hood(TRIM, { ...arch, tall: half * 1.35 }, 0.35, 0.2);
}

/** The deck before the west courts: open below, sails over the cars on top. */
function westDeck(m: Street) {
  const [x0, z0, x1, z1] = [-236.4, -104.6, -113.6, 42];
  const [floor, top] = [4.7, 6.2];
  hall(m, rect(x0, z0, x1, z1), top, SAND, {
    roof: SLAB,
    lip: top - floor,
    trim: TRIM,
  });
  const open = paint("#23211f", 0.5);
  // Wide openings with light frames, two steel rails across each.
  const wall = (a: Point, b: Point, n: number, from = 3) => {
    const f = new Front(m, a, b);
    const w = (f.long - from * 2) / n;
    for (let i = 0; i < n; i++) {
      const s = from + i * w;
      f.block(TRIM, s + 0.9, s + w - 0.9, 0.2, 4.1, 0.16);
      f.flat(open, s + 1.4, s + w - 1.4, 0.9, 3.6, 0.2);
    }
    f.done();
  };
  wall([x1, z0], [x0, z0], 13);
  wall([x1, 40], [x1, z0], 14);
  wall([x0, z0], [x0, z1], 15);
  deckBays(m, [x0 + 4, z0 + 3, x1 - 4, z1 - 4], floor + 0.03);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++)
      sail(
        m,
        [x0 + 14 + i * 19, z0 + 18 + j * 26],
        floor,
        15,
        13,
        5.2,
        TENT,
        1.5,
      );
}

/** The gate between the pylons with the name of the mall over its doors. */
function egypt(m: Street, land: Land) {
  pylon(m, -112.6, -89.2, -10.4, -4.4);
  pylon(m, -77.8, -54.4, -10.4, -4.4);
  hall(m, rect(-113, -4.4, -54, 60), 16.2, EGYPT, { trim: TRIM });
  const y = land.y(-83.5, -4);
  const f = new Front(m, [-77.8, -4.4], [-89.2, -4.4]);
  f.block(TRIM, 0, f.long, 9.3, 10.6, 2.6);
  f.flat(RELIEF, 1.6, f.long - 1.6, 10.9, 15, 0.05);
  entrance(f, 0.9, f.long - 0.9, y, 4.4);
  const look = { color: "#c5532e", light: "front", glow: "#ffd9a0" } as const;
  words(m, f, "IBN BATTUTA MALL", f.long / 2, 6.2, { ...look, high: 0.62 });
  words(m, f, "ابن بطوطة مول", f.long / 2, 7.4, { ...look, high: 0.8 });
  f.done();
  // Crenellated wall behind, and the glass pyramid of the court.
  const [cx, cz] = [-40, 96];
  const base = rect(cx - 11, cz - 11, cx + 11, cz + 11);
  m.solid(base, 10, 13.2, EGYPT, WHITE);
  const glass = roofGlass("#dfe6e6", "#8fb6bf", 2.2);
  sloped(
    m,
    base,
    13.2,
    rect(cx - 0.1, cz - 0.1, cx + 0.1, cz + 0.1),
    21,
    glass,
  );
}

/** Andalusia: pyramids of brown tiles over a front with carved windows. */
function andalusia(m: Street, land: Land) {
  // biome-ignore format: corners of the mapped outline
  const ring: Point[] = [[-236.4, 42.3], [-267.3, 42.1], [-291, 27.7], [-348.2, 23.9], [-385.5, 58.7], [-341.2, 105.8], [-236.4, 105.8]];
  hall(m, ring, 9.6, SAND, { trim: TRIM });
  const tower = (x: number, z: number, r: number, y: number, h: number) => {
    const p = rect(x - r, z - r, x + r, z + r);
    m.solid(p, 9, y, SAND, SAND);
    sloped(
      m,
      rect(x - r - 0.8, z - r - 0.8, x + r + 0.8, z + r + 0.8),
      y,
      rect(x - 0.1, z - 0.1, x + 0.1, z + 0.1),
      y + h,
      BROWN,
    );
  };
  tower(-322, 66, 11, 13.4, 8.6);
  tower(-291, 74, 14, 11.6, 9.8);
  tower(-258, 72, 8.5, 12, 6.4);
  // Long tiled roof over the two carved bays that look down the street.
  const f = new Front(m, [-348.2, 23.9], [-385.5, 58.7]);
  f.block(SAND, 6, f.long - 6, DEEP, 10.2, 2.4);
  const [a, b] = [f.at(5, 10.2, 3.1), f.at(f.long - 5, 10.2, 3.1)];
  const [c, d] = [f.at(f.long - 8, 12.6, -2.4), f.at(8, 12.6, -2.4)];
  quad(m, [a, b, c, d], BROWN);
  quad(m, [f.at(5, 10.2, -8), a, d, d], BROWN);
  quad(m, [b, f.at(f.long - 5, 10.2, -8), c, c], BROWN);
  for (const s of [16, f.long - 16]) {
    f.block(TRIM, s - 5.4, s + 5.4, 1, 9.4, 2.65, 2.4);
    f.flat(RELIEF, s - 4.6, s + 4.6, 7.2, 8.9, 2.7);
    for (const k of [-3, 0, 3]) {
      const arch = { mid: s + k, half: 1.05, sill: 2.4, spring: 5, d: 2.72 };
      f.pane(shopGlass("#8c7450", "#2b2a28"), arch);
      f.hood(CREAM, arch, 0.28, 0.12);
    }
  }
  const y = land.y(...(f.at(f.long / 2, 0).filter((_, i) => i !== 1) as Point));
  entrance(f, f.long / 2 - 4.2, f.long / 2 + 4.2, y, 3.6, { d: 2.5 });
  words(
    m,
    f,
    "ANDALUSIA COURT",
    f.long / 2,
    y + 4.7,
    {
      high: 0.5,
      color: "#e9dfc6",
      light: "back",
    },
    2.5,
  );
  f.done();
}

/** The hall of the supermarket at the southern end, and plain back halls. */
function southHalls(m: Street) {
  // biome-ignore format: corners of the mapped outline
  const ring: Point[] = [[-236.4, 105.8], [-341.2, 105.8], [-409.5, 172.5], [-338.9, 247], [-331.1, 240.8], [-304.1, 268.7], [-288.5, 256.1], [-227.6, 206.6]];
  hall(m, ring, 9.2, SAND, { trim: TRIM });
  machines(m, [-352, 128, -250, 206], 8.3, 11, 0.42);
  const f = new Front(m, [-341.2, 105.8], [-409.5, 172.5]);
  f.block(TRIM, 28, 62, DEEP, 9.9, 0.7);
  words(
    m,
    f,
    "Carrefour",
    38.5,
    6.2,
    { high: 1.9, color: "#1d57a5", light: "front" },
    0.8,
  );
  words(
    m,
    f,
    "كارفور",
    54.5,
    6.2,
    { high: 2.2, color: "#1d57a5", light: "front" },
    0.8,
  );
  f.done();
  // Tunisia: fortress walls with battlements and a slim tower.
  hall(
    m,
    [
      [-236.4, 42.3],
      [-113, 42.3],
      [-113, 150],
      [-134.1, 159.4],
      [-227.6, 206.6],
      [-236.4, 105.8],
    ],
    10.8,
    SAND,
    { trim: TRIM },
  );
  const merlons = (x0: number, x1: number, z: number, y: number) => {
    for (let x = x0; x < x1; x += 2.6) m.box([x, y, z], [1.4, 0.9, 0.5], TRIM);
  };
  merlons(-235, -114, 42.8, 10.8);
  merlons(-112, -55, -3.6, 16.2);
  const minaret: Point = [-196, 58];
  m.solid(
    rect(minaret[0] - 3, minaret[1] - 3, minaret[0] + 3, minaret[1] + 3),
    9,
    17,
    SAND,
    TRIM,
  );
  m.solid(
    rect(
      minaret[0] - 1.9,
      minaret[1] - 1.9,
      minaret[0] + 1.9,
      minaret[1] + 1.9,
    ),
    17,
    20.4,
    TRIM,
    TRIM,
  );
  turned(
    m,
    [minaret[0], 20.4, minaret[1]],
    [
      [1.8, 0],
      [1.6, 0.9],
      [0.9, 1.6],
      [0.05, 2],
    ],
    CREAM,
    10,
  );
  machines(m, [-228, 60, -120, 100], 9.9, 5, 0.4);
  machines(m, [-226, 132, -124, 150], 9.9, 7, 0.5);
  ridge(m, [-232, 116], [-118, 116], 13, 9.9, 2.6, GLASS);
}
const GLASS = roofGlass();

/** Persia: the great dome, a cream front with pointed windows, small domes. */
function persia(m: Street, land: Land) {
  // biome-ignore format: corners of the mapped outline
  const ring: Point[] = [[-54, 50.4], [30.9, 55.4], [31.2, 65.7], [90.8, 66.1], [161.4, 67.2], [161.4, 178], [110.2, 207.5], [69.3, 187.6], [49.2, 156.9], [31.3, 151.3], [-113, 150], [-113, 60], [-54, 60]];
  hall(m, ring, 10.6, SAND, { trim: TRIM });
  // The drum and the dome over the coffee house.
  const at: Vec = [124.3, 0, 118.9];
  const drum = Array.from({ length: 16 }, (_, i): Point => {
    const a = ((i + 0.5) / 16) * Math.PI * 2;
    return [at[0] + Math.cos(a) * 17.4, at[2] + Math.sin(a) * 17.4];
  });
  m.solid(drum, 9, 15.4, CREAM, TRIM);
  const dome: Point[] = [
    [16.6, 15.4],
    [16.4, 17.2],
    [15, 20.4],
    [12, 23.6],
    [7.6, 26],
    [3, 27.4],
    [0.05, 28],
  ];
  turned(m, at, dome, tile("#cfc3a6", 0.3), 28);
  for (const d of drum.filter((_, i) => i % 2 === 0)) {
    const a = Math.atan2(d[1] - at[2], d[0] - at[0]);
    m.box(
      [at[0] + Math.cos(a) * 17.2, 10.4, at[2] + Math.sin(a) * 17.2],
      [3, 4, 0.5],
      MOSAIC,
      Math.PI / 2 - a,
    );
  }
  // Front towards the car park: an iwan between two pointed windows each side.
  const f = new Front(m, [90.8, 66.1], [31.2, 65.7]);
  const mid = f.long / 2;
  f.block(CREAM, mid - 9, mid + 9, DEEP, 15.2, 3);
  f.block(MOSAIC, mid - 8, mid + 8, 13, 14.6, 3.05, 2.9);
  const y = land.y(61, 62);
  ogive(f, mid, y + 0.1, 0.1, null);
  const big = { mid, half: 5.2, sill: y, spring: y + 5.6, tall: 5, d: 3.08 };
  f.pane(shopGlass("#8d7a58", "#2f4a58", 2.6), big);
  f.hood(MOSAIC, big, 0.8, 0.2);
  for (const s of [mid - 21, mid - 14.5, mid + 14.5, mid + 21]) {
    const arch = {
      mid: s,
      half: 2.2,
      sill: y + 2.6,
      spring: y + 5.2,
      tall: 2.8,
      d: 0.12,
    };
    f.block(CREAM, s - 3.1, s + 3.1, DEEP, 9.8, 0.1);
    f.pane(shopGlass("#6b5c44", "#33434c", 1.4), arch);
    f.hood(MOSAIC, arch, 0.35, 0.12);
  }
  entrance(f, mid - 4.4, mid + 4.4, y, 3.4, { d: 3.2 });
  words(
    m,
    f,
    "PERSIA COURT",
    mid,
    y + 4.4,
    { high: 0.5, color: "#efe6cc", light: "back" },
    3.35,
  );
  f.done();
  for (const x of [36, 61, 86])
    turned(
      m,
      [x, 10.4, 74],
      [
        [2.6, 0],
        [2.7, 1.4],
        [1.9, 2.9],
        [0.6, 3.9],
        [0.05, 4.8],
      ],
      CREAM,
      12,
    );
  ridge(m, [-104, 116], [-60, 116], 13, 9.7, 2.6, GLASS);
  ridge(m, [-22, 116], [102, 116], 13, 9.7, 2.6, GLASS);
  machines(m, [-50, 58, 28, 100], 9.7, 21, 0.45);
  machines(m, [-108, 130, 26, 148], 9.7, 23, 0.55);
  machines(m, [36, 134, 100, 158], 9.7, 27, 0.5);
}

/** India: a pale front with domed pavilions on its roof. */
function india(m: Street, land: Land) {
  // biome-ignore format: corners of the mapped outline
  const ring: Point[] = [[161.4, 67.2], [261, 68], [261, 85.5], [282, 84.9], [282, 50], [289.6, 50], [289.8, 9.1], [355.8, 10], [460, 10], [460, -20], [462, 58.6], [462, 146], [389.2, 175.2], [349.9, 188], [293.5, 190.3], [262.7, 184.2], [220.1, 168], [195.3, 168.9], [193.7, 206.3], [161.4, 206.8]];
  hall(m, ring, 10.4, GARDEN, { trim: TRIM });
  const f = new Front(m, [252, 67.9], [200, 67.6]);
  const mid = f.long / 2;
  const y = land.y(226, 64);
  f.block(CREAM, mid - 12, mid + 12, DEEP, 13.4, 2.6);
  f.block(RELIEF, mid - 11, mid + 11, 10.6, 12.4, 2.66, 2.5);
  for (const s of [mid - 8, mid, mid + 8]) {
    const arch = {
      mid: s,
      half: s === mid ? 3.6 : 2.4,
      sill: y,
      spring: y + 4.6,
      d: 2.7,
    };
    f.pane(shopGlass("#cdbb98", "#33434c", 1.6), arch);
    f.hood(TRIM, arch, 0.4, 0.2);
  }
  entrance(f, mid - 3.2, mid + 3.2, y, 3.2, { d: 2.8 });
  words(
    m,
    f,
    "INDIA COURT",
    mid,
    9.7,
    { high: 0.55, color: "#8d6a3c", light: "back" },
    2.7,
  );
  f.done();
  const pavilion = (x: number, z: number, r: number, y0: number) => {
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      m.box([x + a * r * 0.7, y0, z + b * r * 0.7], [0.35, 2.4, 0.35], TRIM);
    m.box([x, y0 + 2.4, z], [r * 2.1, 0.3, r * 2.1], TRIM);
    turned(
      m,
      [x, y0 + 2.7, z],
      [
        [r * 0.8, 0],
        [r * 0.86, r * 0.5],
        [r * 0.6, r * 1.05],
        [r * 0.2, r * 1.4],
        [0.04, r * 1.8],
      ],
      WHITE,
      12,
    );
  };
  pavilion(236.8, 68.6, 1.9, 13.4);
  pavilion(215.4, 68.6, 1.9, 13.4);
  const drum = Array.from({ length: 12 }, (_, i): Point => {
    const a = (i / 12) * Math.PI * 2;
    return [226 + Math.cos(a) * 12, 118 + Math.sin(a) * 12];
  });
  m.solid(drum, 9, 13.6, CREAM, TRIM);
  turned(
    m,
    [226, 13.6, 118],
    [
      [11.4, 0],
      [10.6, 3],
      [7.8, 6],
      [3.6, 8.2],
      [0.05, 9],
    ],
    tile("#ddd3bd", 0.25),
    24,
  );
  ridge(m, [148, 118], [206, 118], 13, 9.5, 2.6, GLASS);
  ridge(m, [246, 118], [430, 104], 13, 9.5, 2.6, GLASS);
  machines(m, [168, 134, 200, 200], 9.5, 31, 0.5);
  machines(m, [264, 126, 440, 150], 9.5, 33, 0.55);
  machines(m, [296, 18, 450, 84], 9.5, 37, 0.36);
}

/** The arm to the metro: shops on columns over the street, a tiled portal. */
function arm(m: Street, _land: Land) {
  const [x0, x1] = [102.4, 152.8];
  const [top, low] = [14.6, 5.2];
  hall(m, rect(x0, -134, x1, 67), top, LINK, { trim: CREAM });
  hall(m, rect(x0, -216, x1, -134), top, LINK, { trim: CREAM, foot: low });
  m.plate({ y: low + 0.01, p: rect(x0, -216, x1, -134).reverse() }, SLAB);
  hall(m, rect(x0, -232.6, x1, -216), top, LINK, { trim: CREAM });
  // Rows of columns stand between the lanes and on the medians, which run a little
  // aslant below the hall; the first bay has a gap in the median for U-turns.
  for (const [a, b] of [
    [-214, -214],
    [-199.8, -199],
    [-186, -186.8],
    [-170.6, -171.6],
    [-156.9, -155.7],
    [-137, -137],
  ])
    for (const x of [x0 + 2, x0 + 17, x1 - 17, x1 - 2]) {
      if (a === -156.9 && x < x0 + 3) continue;
      const z = a + ((b - a) * (x - x0)) / (x1 - x0);
      m.box([x, DEEP, z], [1.1, low - DEEP, 1.1], CREAM);
      m.box([x, low - 0.9, z], [2, 0.9, 2], CREAM);
    }
  // Both sides carry the same portal over the lanes of the street.
  for (const west of [true, false]) {
    const f = west
      ? new Front(m, [x0, -232.6], [x0, 0])
      : new Front(m, [x1, 0], [x1, -232.6]);
    const s = (z: number) => (west ? z + 232.6 : -z);
    const mid = s(-178);
    f.block(CREAM, mid - 7.5, mid + 7.5, low - 0.6, top + 1.4, 1.6);
    f.block(MOSAIC, mid - 6.9, mid + 6.9, top - 0.8, top + 0.9, 1.66, 1.5);
    const big = {
      mid,
      half: 4,
      sill: low + 1.2,
      spring: low + 5,
      tall: 3.4,
      d: 1.7,
    };
    f.pane(TEAL_GLASS, big);
    f.hood(TRIM, big, 0.5, 0.2);
    for (const k of [-15, 15]) {
      f.block(CREAM, mid + k - 5.6, mid + k + 5.6, low + 0.6, top - 0.6, 0.5);
      for (const q of [-2.6, 2.6]) {
        const arch = {
          mid: mid + k + q,
          half: 1.9,
          sill: low + 1.6,
          spring: low + 4.4,
          tall: 2.6,
          d: 0.6,
        };
        f.pane(shopGlass("#5c4a34", "#33434c", 1.3), arch);
        f.hood(MOSAIC, arch, 0.3, 0.12);
      }
    }
    // Blind arches with cream fields along the rest of the arm.
    for (const z of west
      ? [-222, -112, -92, -72]
      : [-222, -112, -92, -70, -48, -26]) {
      const arch = {
        mid: s(z),
        half: 2.6,
        sill: 3,
        spring: 8,
        tall: 3.4,
        d: 0.12,
      };
      f.pane(CREAM, arch);
      f.hood(z === -222 ? RED_FRAME : TRIM, arch, 0.4, 0.14);
    }
    const sign = mid + (west ? 15 : -15);
    f.block(CREAM, sign - 4, sign + 4, top - 3, top + 1, 0.9);
    words(
      m,
      f,
      west ? "HOME BOX" : "هوم بوكس",
      sign,
      top - 1,
      { high: 1.25, color: "#b9282c", light: "front" },
      1,
    );
    f.done();
  }
  // Ribbed dome of pale glass over the portal.
  const at: Vec = [127.6, top + 0.4, -178];
  m.solid(rect(117.6, -188, 137.6, -168), top - 0.5, top + 1.4, CREAM, TRIM);
  turned(
    m,
    at,
    [
      [5.6, 0.9],
      [5.4, 2.4],
      [4.2, 4.4],
      [2.2, 5.9],
      [0.05, 6.7],
    ],
    tile("#c9d9d6", 0.4),
    20,
  );
  // Glass hall with the lifts, on the side of the hotel and behind the pavement.
  const [ax, az] = [84, -136];
  m.solid(rect(ax, az - 9, x0 - 0.1, az + 9), DEEP, 11, TEAL_GLASS, PALE_ROOF);
  machines(m, [x0 + 6, -128, x1 - 6, -20], top - 0.9, 51, 0.4);
  ridge(m, [127.6, -122], [127.6, 40], 9, top - 0.9, 2, GLASS);
}
const RED_FRAME = paint("#9d4a3c", 0.2);

/** Backs of the halls: yards with roller doors and ducts along the ring road. */
function backs(m: Street) {
  const door = metal("#a9aaa6", 0.05);
  const f = new Front(m, [-134.1, 159.4], [-227.6, 206.6]);
  const g = new Front(m, [30, 151.3], [-105.4, 149.5]);
  const h = new Front(m, [349.9, 188], [432.2, 157.6]);
  for (const [q, n] of [
    [f, 7],
    [g, 9],
    [h, 6],
  ] as const) {
    const w = q.long / n;
    for (let i = 0; i < n; i++)
      q.block(door, (i + 0.3) * w, (i + 0.3) * w + 4, 0, 4.6, 0.1);
    q.done();
  }
}

/** Tall lamps of the open car parks between the fronts and the street. */
function lamps(m: Street, land: Land) {
  for (const [x, z] of [
    [-40, -60],
    [0, -60],
    [-40, -20],
    [0, -20],
    [20, 20],
    [250, -60],
    [300, -60],
    [250, -10],
    [300, -30],
    [560, -10],
    [590, 10],
    [560, 30],
  ] as Point[])
    mast(m, [x, land.y(x, z), z], 11, Math.PI / 2, 2);
}

const MALL: Point = [-15700, 16900];

export const battuta: Place[] = [
  place("Ibn Battuta Mall", MALL, 38, BATTUTA_RISE, 420, (m, land) => {
    southHalls(m);
    andalusia(m, land);
    westDeck(m);
    egypt(m, land);
    persia(m, land);
    india(m, land);
    northDeck(m);
    china(m, land);
    arm(m, land);
    backs(m);
    lamps(m, land);
  }),
  place(
    "Hotels of Ibn Battuta Mall",
    MALL,
    38,
    BATTUTA_RISE,
    420,
    (m, land) => {
      avani(m, land);
      premierInn(m);
    },
  ),
];
