// The north of the crescent of Palm Jumeirah: Waldorf Astoria, the tan halls at the
// gap, three towers, The Retreat, C Central, Ellington Beach House and Ocean House.
// Outlines are mapped (OpenStreetMap, December 2026); looks after street pictures
// (KartaView, February 2023) and a flight of the same time. Ellington Beach House was
// finished in 2024, Ocean House is a raw frame with its last floors (2026).
import {
  every,
  type Finish,
  facade,
  grow,
  Model,
  paint,
  tile,
  turned,
} from "./coat";
import type { Point } from "./kit";
import {
  floors,
  moved,
  onWalls,
  plant,
  plot,
  ringOf,
  type Site,
  tiled,
  waves,
} from "./palm-coast-kit";

const TERRACOTTA = paint("#b9674a", 0.05);

// ----- Waldorf Astoria -----

const WALDORF_AT: Point = [-12540, 6880];
/** The curved wing; the round house beside it has its middle at 3.5, -11. */
// biome-ignore format: a table of coordinates
const WING = ringOf([31, 17, 39.9, 21.7, 49.7, 7.5, 60.6, 14.8, 68.2, 24.5, 80.9, 37.3, 87.8, 39.7, 96.3, 49.3, 105.1, 63.7, 108, 70.4, 103.8, 81.4, 110.9, 78.5, 117.5, 95.9, 118.9, 107.4, 123.2, 120.5, 95, 122.5, 95.5, 135.2, 75.2, 135.2, 75.1, 124.4, 78.2, 124.4, 77.9, 107.6, 76.3, 97.7, 72.3, 87.6, 60.8, 81, 57, 69.9, 45.2, 55.9, 29.7, 47.5, 16.1, 47.8, 4.2, 43.8, -10, 42.2, -22.6, 32.1, -14, 22]);

export function waldorf() {
  const m = new Model(700);
  const wall = "#f0ede6";
  const rooms = facade(wall, "#3f5260", {
    pane: 5,
    storey: 3.7,
    band: 0.27,
    pier: 0.22,
    depth: 1.7,
  });
  const pale = paint("#f4f2ec", 0.16);
  const look = { rooms, slab: pale, roof: paint("#d9d4ca") };
  const high = 25.9;
  floors(m, WING, 0, high, 3.7, look, 0.5);
  // A cornice with a band of red tiles all along the edge.
  m.solid(grow(WING, 1.1), high + 0.3, high + 1.1, pale, pale);
  tiled(m, grow(WING, -0.4), high + 1.1, 1.7, 0.5, TERRACOTTA, look.roof, 2.6);
  // Corner pavilions a storey higher, with a small lantern on their roofs.
  for (const [x, z, s, turn] of [
    [36, 27, 17, 0.6],
    [102, 74, 15, 0.45],
    [99, 121, 19, 0.05],
    [66, 75, 13, 0.6],
    [-14, 32, 15, -0.7],
  ]) {
    const p = plot(x, z, s, s, turn);
    m.solid(p, high, high + 6.4, rooms, look.roof);
    m.solid(grow(p, 1), high + 6.4, high + 7.2, pale, pale);
    tiled(m, p, high + 7.2, 1.6, 0.46, TERRACOTTA, look.roof);
    m.solid(plot(x, z, 2, 2, turn), high + 9, high + 12.6, pale, pale);
    m.solid(
      plot(x, z, 2.8, 2.8, turn),
      high + 12.6,
      high + 13,
      TERRACOTTA,
      TERRACOTTA,
    );
  }
  // The round house is a ring of rooms with a court open to the sky.
  const [cx, cz, r, inner] = [3.5, -11, 40, 23.5];
  const round = (profile: Point[], finish: Finish) =>
    turned(m, [cx, 0, cz], profile, finish, 48);
  round(
    [
      [r, 0],
      [r, high],
    ],
    rooms,
  );
  round(
    [
      [inner, high],
      [inner, 0],
    ],
    rooms,
  );
  round(
    [
      [r, high],
      [r + 1.4, high + 0.2],
      [r + 1.4, high + 1.1],
      [r + 0.6, high + 1.1],
    ],
    pale,
  );
  round(
    [
      [r + 1.7, high + 1],
      [r - 3.6, high + 3.6],
    ],
    TERRACOTTA,
  );
  round(
    [
      [r - 3.6, high + 3.6],
      [inner + 3, high + 3.6],
    ],
    look.roof,
  );
  round(
    [
      [inner + 3, high + 3.6],
      [inner - 1, high + 1.4],
      [inner, high],
    ],
    TERRACOTTA,
  );
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    m.box(
      [cx + Math.cos(a) * (r + 0.4), 0, cz + Math.sin(a) * (r + 0.4)],
      [1.3, high + 0.4, 1.3],
      pale,
      -a,
    );
  }
  // White porch with round columns at the drive.
  m.solid(plot(118, 26, 30, 20, 0.83), 7.4, 8.8, pale, pale);
  m.solid(plot(118, 26, 32, 22, 0.83), 8.8, 9.6, pale, pale);
  for (const [u, v] of [
    [-13, -8],
    [13, -8],
    [-13, 8],
    [13, 8],
    [0, -8],
    [0, 8],
  ]) {
    const [c, s] = [Math.cos(0.83), Math.sin(0.83)];
    turned(
      m,
      [118 + u * c + v * s, 0, 26 + v * c - u * s],
      [
        [0.95, 0],
        [0.95, 0.6],
        [0.7, 0.7],
        [0.6, 6.6],
        [0.95, 7.1],
        [0.95, 7.4],
      ],
      pale,
      12,
    );
  }
  return m;
}

/** The tan hall west of the hotel, 92 m square, its use unknown, and two low houses. */
export function tanHall() {
  const m = new Model(600);
  const tan = "#a08c74";
  const p = ringOf([-38.9, -57.7, -105.1, -121.2, -161.6, -62.9, -97.6, 1.6]);
  const open = facade(tan, "#3f3a35", {
    pane: 6.4,
    storey: 7,
    band: 0.3,
    pier: 0.42,
    depth: 2.2,
  });
  m.solid(p, 0, 14, open, paint("#cfc3ae"));
  m.solid(grow(p, 0.2), 14, 20.4, paint(tan, 0.05), paint("#cfc3ae"));
  for (const [u, v] of [
    [-24, -6],
    [2, 16],
    [22, -18],
  ])
    m.solid(
      plot(-100.8 + u, -60 + v, 20, 7, 0.76),
      20.4,
      21.6,
      paint(tan),
      tile("#46505a", 0.1),
    );
  const low = {
    rooms: facade("#e7e0d2", "#4a5257", {
      pane: 4,
      storey: 3.8,
      band: 0.4,
      pier: 0.4,
      depth: 0.5,
    }),
    slab: paint("#eee9df", 0.08),
    roof: paint("#d8d1c3"),
  };
  floors(
    m,
    // biome-ignore format: a table of coordinates
    ringOf([-8.1, -116.6, -5.5, -124.4, -15.9, -127.1, -16.6, -138.5, -29.8, -151.1, -42.2, -145.8, -49.9, -138.3, -50.5, -132.7, -64.8, -130.5, -64.8, -124.7, -56, -110.2, -47.3, -104.2, -37, -100.7, -24.5, -102.9, -14.6, -108.1]),
    0,
    7.6,
    3.8,
    low,
    0,
  );
  floors(
    m,
    ringOf([-39.3, -164.5, -53.1, -178.7, -79.2, -157.3, -66, -141.4]),
    0,
    7.6,
    3.8,
    low,
    0,
  );
  return m;
}

// ----- the last kilometre before the gap -----

const NORTH_AT: Point = [-13300, 6400];
const TOWERS: Point[][] = [
  ringOf([112.6, -26.6, 102.7, -4.6, 153.2, 17.8, 163.1, -4.2]),
  ringOf([
    161, 35.1, 162.2, 41.5, 210.8, 64.3, 217.7, 60.4, 212, 4.5, 206.6, 2.8,
  ]),
  ringOf([247.6, 33.9, 236.1, 58.9, 283.4, 80.4, 294.9, 55.3]),
];

/** The stone wall round the last tower ends where a drive passes. */
const LAST_FOOT = ringOf([
  232.1, 60.4, 284.9, 84.4, 293.6, 65, 290.5, 63.6, 295.7, 52.4, 246.1, 29.9,
]);

/** Three cream towers of thirteen storeys with bays of blue glass, on a stone wall. */
export function creamTowers() {
  const m = new Model(800);
  const cream = "#d9d2c4";
  const rooms = facade(cream, "#26303f", {
    pane: 3.3,
    storey: 3.45,
    band: 0.2,
    pier: 0.26,
    depth: 0.7,
  });
  const bay = facade("#8c95a0", "#22304a", {
    pane: 2.1,
    storey: 3.45,
    band: 0.16,
    pier: 0.08,
    depth: 0.1,
  });
  const pale = paint("#e2dccf", 0.12);
  const roof = paint("#cbc3b4");
  for (const [i, p] of TOWERS.entries()) {
    m.solid(
      i < 2 ? grow(p, 3) : LAST_FOOT,
      0,
      5.4,
      facade(cream, "#2c2723", {
        pane: 6,
        storey: 5.4,
        band: 0.24,
        pier: 0.3,
        depth: 1,
      }),
      roof,
    );
    m.solid(p, 5.4, 49, rooms, roof);
    onWalls(p, 13, 12, (x, z, turn, i) => {
      m.box([x, 5.4, z], [6.2, 43.6, 2.8], i % 2 ? rooms : bay, turn);
      m.box([x, 49, z], [6.6, 1.2, 3.2], pale, turn);
    });
    m.solid(grow(p, 0.4), 49, 50.4, pale, roof);
    m.solid(grow(p, -4.6), 50.4, 54, rooms, roof);
    plant(m, grow(p, -4), 54, 4);
  }
  return m;
}

const RETREAT = ringOf([
  -48.3, -2.9, -56.9, 42.2, -28.2, 51.5, -25.5, 40.1, 12, 50.9, 6.2, 62.1, 34.8,
  71.3, 49.9, 28.7,
]);
// biome-ignore format: a table of coordinates
const C_CENTRAL = ringOf([-63.6, -8.5, -75.2, -12.2, -81.5, -5.5, -94.7, -9.1, -92.8, -16.2, -103.2, -17.7, -111.7, 13.3, -100.4, 18.2, -98.5, 11.2, -84.3, 12.5, -84.5, 21.8, -72.4, 23.5, -68.8, 5.2]);

/** The Retreat Palm Dubai and C Central Resort: white and grey, nine storeys. */
export function whiteHotels() {
  const m = new Model(700);
  const look = {
    rooms: facade("#e4e5e4", "#465664", {
      pane: 3.8,
      storey: 3.5,
      band: 0.34,
      pier: 0.2,
      depth: 1.2,
    }),
    slab: paint("#f0f0ed", 0.12),
    roof: paint("#d2cfc7"),
  };
  floors(m, RETREAT, 0, 28, 3.5, look, 0.8);
  onWalls(RETREAT, 22, 20, (x, z, turn) =>
    m.box([x, 0, z], [5.4, 29.2, 1.2], paint("#8f979d", 0.08), turn),
  );
  m.solid(grow(RETREAT, -5), 28, 31.4, look.rooms, look.roof);
  plant(m, grow(RETREAT, -5), 31.4, 9);
  floors(m, C_CENTRAL, 0, 31.5, 3.5, look, 0.8);
  plant(m, C_CENTRAL, 31.5, 7);
  return m;
}

// biome-ignore format: a table of coordinates
const ELLINGTON = ringOf([-162.3, -16.1, -140, 19.3, -130.3, 20.5, -127, 2.4, -133.4, -11.3, -112.2, -107.5, -102.1, -115.5, -98.1, -138.1, -106.4, -139.2, -140.9, -116.4, -144.1, -101.8, -139.1, -96, -152.4, -32.7, -159.4, -29]);
/** Plot of Ocean House beside it, twelve metres clear of its road. */
const OCEAN = ringOf([-86.2, -104, -46.2, -92, -60.2, -42, -100.2, -54]);

export function ellington() {
  const m = new Model(700);
  // Slabs of pale sand that swing along the bent house, planted edges on every floor.
  waves(m, ELLINGTON, 9, 3.6, 0.5, "#54483d", "#b9ab98");
  m.fine = true;
  const green = paint("#5e7440");
  for (const y of every(3.6, 32, 7.2))
    onWalls(ELLINGTON, 9, 14, (x, z, turn, i) => {
      if (i % 2) m.box([x, y + 0.5, z], [4.6, 0.8, 3.5], green, turn);
    });
  m.fine = false;
  // Ocean House: slabs and columns, the lower half glazed, a hoist at one side.
  const raw = paint("#a9a49b");
  const glass = facade("#cfc9bd", "#3f4c57", {
    pane: 4,
    storey: 3.7,
    band: 0.2,
    pier: 0.12,
    depth: 1.2,
  });
  m.solid(grow(OCEAN, -1), 0, 18.5, glass, raw);
  for (let i = 5; i <= 10; i++)
    m.solid(OCEAN, i * 3.7 - 0.3, i * 3.7, raw, raw);
  onWalls(grow(OCEAN, -1.4), 7, 10, (x, z, turn) =>
    m.box([x, 18.5, z], [0.8, 18.5, 0.8], raw, turn),
  );
  m.solid(plot(-73.2, -73, 9, 8, -0.29), 18.5, 41, raw, raw);
  return m;
}

/** Tan block with deep openings at the very end, and the open frame beside it. */
export function endBlocks() {
  const m = new Model(500);
  const tan = facade("#bcae94", "#4c4338", {
    pane: 5,
    storey: 5.6,
    band: 0.34,
    pier: 0.36,
    depth: 1.6,
  });
  const roof = paint("#d3cab8");
  m.solid(
    ringOf([483.6, 173.6, 444.6, 144.8, 406.2, 199, 447, 226.7]),
    0,
    11.2,
    tan,
    roof,
  );
  m.solid(
    ringOf([389.5, 251.1, 430.9, 273.4, 442.9, 249.9, 403.4, 226.3]),
    0,
    6,
    tan,
    roof,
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
export const northCrescent: Site[] = [
  near("Waldorf Astoria Dubai Palm Jumeirah", WALDORF_AT, waldorf, [45, 25]),
  near("Tan hall on the crescent", WALDORF_AT, tanHall, [-80, -80]),
  near("Towers on the East Crescent", NORTH_AT, creamTowers, [200, 28]),
  near("The Retreat and C Central Resort", NORTH_AT, whiteHotels, [-30, 20]),
  near(
    "Ellington Beach House and Ocean House",
    NORTH_AT,
    ellington,
    [-110, -60],
  ),
  near(
    "Halls at the end of the East Crescent",
    NORTH_AT,
    endBlocks,
    [430, 205],
  ),
];
