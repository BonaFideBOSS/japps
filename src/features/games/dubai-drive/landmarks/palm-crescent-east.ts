// The southern half of the East Crescent of Palm Jumeirah: Rixos, The Crescent
// Resort (until 2026 Taj Exotica), Aloft, Muraba, Royal Central, Royal Bay and
// Azizi Mina. Outlines and storeys are mapped (OpenStreetMap, December 2026), shapes
// and colours after a flight of 2022 or 2023.
import { type Finish, facade, grow, Model, paint, tile } from "./coat";
import type { Point } from "./kit";
import {
  floors,
  moved,
  onWalls,
  plant,
  ringOf,
  type Site,
  soffit,
  waves,
} from "./palm-coast-kit";

/** All outlines count from here. */
export const EAST: Point = [-12180, 8280];

// biome-ignore format: a table of coordinates
const RIXOS_HIGH = ringOf([92, -41.5, 61, -49.6, 45.8, -22.9, 39.1, -9.2, 20, 5.8, 10.6, -7.9, -2, 2.7, -18.3, 10.9, -31.5, 19.2, -50.1, 22.3, -62.8, 22.8, -59, 31.2, -58, 41.7, -55.5, 47.9, -54.4, 56.3, -43.3, 54.1, -30.9, 48.7, -19.2, 46.6, -7.2, 39.5, 7, 34.9, 21.8, 23.8, 30.9, 39.5, 53.1, 21.8, 71.5, -7.6]);
// biome-ignore format: a table of coordinates
const RIXOS_NORTH = ringOf([-34.9, 74.9, -98.8, 66.7, -103.6, 91.6, -41.1, 99.8, -30.1, 102.3, -12.1, 109, 14.9, 129.8, 27, 144.1, 33.3, 138.4, 41, 132.7, 42.3, 121.7, 28.7, 105.7, 4.8, 88.1]);
// biome-ignore format: a table of coordinates
const RIXOS_SOUTH = ringOf([18, 145.7, -11.8, 122.5, -23.2, 117.2, -49.6, 111, -57.4, 110.6, -58.8, 132.4, -27.2, 141.5, -2.5, 162.1, 5, 172.6, 13, 200.6, 34.3, 177.6, 23.4, 153.1]);
// biome-ignore format: a table of coordinates
const RIXOS_GATE = ringOf([35.1, 205.8, 23.1, 219.1, 30.6, 225.8, 48, 240.2, 55.2, 246.6, 66.7, 233.9]);
const RIXOS_HALL = ringOf([76.1, 81.8, 64.3, 80.6, 61.4, 110.2, 73.2, 111.3]);

const STONE = "#c9a473";
const sand = {
  rooms: facade(STONE, "#4b4a46", {
    pane: 4.4,
    storey: 3.6,
    band: 0.42,
    pier: 0.07,
    depth: 1.6,
  }),
  slab: paint("#d6b688", 0.1),
  roof: paint("#cdbb9b"),
};
const slate = {
  rooms: facade("#77706a", "#2c343b", {
    pane: 4.4,
    storey: 3.6,
    band: 0.3,
    pier: 0.08,
    depth: 1.5,
  }),
  slab: paint("#8a837a", 0.08),
  roof: paint("#c2b294"),
};
/** Stone bays with single windows that stand before the dark balconies. */
const bays = (m: Model, p: Point[], high: number, step: number) =>
  onWalls(p, step, 14, (x, z, turn, i, _n, k) => {
    const h = high + ((i + k) % 3 === 0 ? 1.8 : (i + k) % 3 === 1 ? 0.6 : -3.2);
    m.box(
      [x, 0, z],
      [7.4, h, 2.6],
      facade(STONE, "#3b3a37", {
        pane: 3.7,
        storey: 3.6,
        band: 0.44,
        pier: 0.42,
        depth: 0.35,
      }),
      turn,
    );
  });

export function rixos() {
  const m = new Model(700);
  floors(m, RIXOS_HIGH, 0, 32.4, 3.6, slate);
  bays(m, RIXOS_HIGH, 32.4, 20);
  floors(m, RIXOS_NORTH, 0, 27, 3.6, slate);
  bays(m, RIXOS_NORTH, 27, 24);
  floors(m, RIXOS_SOUTH, 0, 25.2, 3.6, sand, 1.2);
  floors(m, RIXOS_GATE, 0, 18, 3.6, sand, 1);
  floors(m, RIXOS_HALL, 0, 7.4, 3.7, sand, 0);
  for (const [p, y, n] of [
    [RIXOS_HIGH, 32.4, 16],
    [RIXOS_NORTH, 27, 12],
    [RIXOS_SOUTH, 25.2, 10],
    [RIXOS_GATE, 18, 6],
  ] as [Point[], number, number][])
    plant(m, p, y, n, paint("#d3c4a6"));
  // Flat canopies over the set-back top floors.
  for (const p of [RIXOS_HIGH, RIXOS_NORTH]) {
    const y = p === RIXOS_HIGH ? 32.4 : 27;
    m.solid(grow(p, -5.6), y, y + 3.2, slate.rooms, sand.roof);
    m.solid(grow(p, -4.4), y + 3.2, y + 3.7, sand.slab, sand.roof);
  }
  return m;
}

// ----- The Crescent Resort -----

const white = {
  rooms: facade("#eceae4", "#45535c", {
    pane: 4.2,
    storey: 3.7,
    band: 0.34,
    pier: 0.24,
    depth: 1.3,
  }),
  slab: paint("#f1efe9", 0.12),
  roof: paint("#dcd8cf"),
};
/** Beach wings, blocks at the road and the low halls between them, beside the drives. */
// biome-ignore format: a table of coordinates
const RESORT: [number[], number][] = [
  [[-55.4, -269.2, 19.8, -251.8, 23.9, -227.7, -61.4, -246], 26],
  [[8.8, -128.4, -62.9, -119.6, -60.4, -100.1, 11.4, -108.4], 26],
  [[24.9, -287, 39.7, -284.9, 51.9, -274.7, 50.7, -249.2, 24, -238, 12, -253.7, 16.2, -273.1, 23.9, -272.4], 26],
  [[50.7, -249.2, 75.1, -246, 72.1, -214, 46, -214, 46, -240], 22],
  [[16, -150, 43, -150, 43.3, -108.4, 29.2, -101.9, 11.9, -96, 8.8, -128], 26],
  [[43, -144, 71.9, -144, 75, -114.1, 43.3, -108.4], 22],
  [[2.1, -218, 24, -238, 46, -214, 46, -150, 5.4, -150], 14.8],
  [[46, -214, 76.8, -213.6, 76.5, -196.6, 93.3, -196.7, 93, -186.6, 91.6, -171.5, 75.6, -171.3, 71.9, -144, 46, -150], 9.5],
];

/** The fifth part on the ground: the way into the car park runs below its floors. */
const RAMP_FOOT = ringOf([
  8.8, -128, 11.9, -96, 29, -101.9, 34, -104.3, 31.5, -110.2, 30, -115.3, 29,
  -121.1, 28.6, -127.3, 39.4, -127.9, 40.4, -117.8, 43.5, -109.2, 43, -150, 16,
  -150,
]);

export function crescentResort() {
  const m = new Model(700);
  const dark = tile("#3d4247", 0.02);
  for (const [i, [flat, high]] of RESORT.entries()) {
    const p = ringOf(flat);
    if (i === 4) {
      m.solid(RAMP_FOOT, 0, 4.6, white.rooms, white.roof);
      soffit(m, p, 4.6, white.slab);
      m.solid(p, 4.6, 7.4, white.rooms, white.roof);
    }
    floors(m, p, i === 4 ? 7.4 : 0, high, 3.7, white, high > 20 ? 0.9 : 0);
    if (high > 20) {
      // Collectors lie in dark sheets over the wings, blank gables stand above.
      m.solid(grow(p, -2.2), high, high + 1.5, white.slab, dark);
      onWalls(p, 60, 17, (x, z, turn, _i, _n, k) => {
        if (k % 2) m.box([x, 0, z], [6.4, high + 2.4, 1], white.slab, turn);
      });
    }
  }
  // Glass over the lobby and the drive before it.
  m.solid(
    ringOf([50, -205, 73, -205, 73, -160, 50, -160]),
    9.5,
    11.4,
    facade("#dcd9d1", "#2f3a42", {
      pane: 2.2,
      storey: 2,
      band: 0.1,
      pier: 0.1,
    }),
    tile("#39444c", 0.25),
  );
  m.box([102, 4.6, -184], [18, 0.7, 25], white.slab);
  for (const [x, z] of [
    [109, -194],
    [109, -174],
  ])
    m.box([x, 0, z], [0.8, 4.6, 0.8], white.slab);
  return m;
}

// ----- Aloft and Muraba at the road -----

// biome-ignore format: a table of coordinates
const ALOFT = ringOf([79, -358.8, 58.8, -358.1, 59.6, -336.3, 36.5, -335.4, 37.1, -320, 80.4, -321.6]);
// biome-ignore format: a table of coordinates
const MURABA = ringOf([64.9, -371.4, 64.6, -378, 74.4, -378.4, 74.1, -386.1, 85.7, -386.6, 84.9, -405.5, 73, -405, 72.8, -410.7, 61, -410.2, 60.7, -417.8, 33, -416.7, 33.3, -410.2, 28.9, -410, 29.2, -403.1, 42, -403.6, 42.3, -397.7, 58, -398.4, 58.4, -388.9, 43.2, -388.2, 43.5, -382.9, 30.6, -382.7, 31.1, -376.1, 35.5, -376.3, 35.6, -372.9, 44.3, -373.5, 44.5, -370.6]);

/** White bands that run to and fro over dark glass like a snake. */
function snake(
  m: Model,
  [ax, az]: Point,
  [bx, bz]: Point,
  high: number,
  finish: Finish,
) {
  const l = Math.hypot(bx - ax, bz - az);
  const [ux, uz] = [(bx - ax) / l, (bz - az) / l];
  const turn = -Math.atan2(uz, ux);
  const bar = (u: number, y: number, w: number, h: number) =>
    m.box(
      [ax + ux * u - uz * -0.25, y, az + uz * u + ux * -0.25],
      [w, h, 0.9],
      finish,
      turn,
    );
  // The frame, then one or two snakes beside each other.
  for (const u of [0.6, l - 0.6]) bar(u, 4, 1.2, high - 4);
  bar(l / 2, 4, l, 1);
  bar(l / 2, high - 0.8, l, 1.4);
  const cols = Math.max(Math.round(l / 20), 1);
  const wide = (l - 2) / cols;
  for (let c = 0; c < cols; c++) {
    const u0 = 1 + c * wide;
    const n = 9;
    const rise = (high - 6) / n;
    for (let i = 1; i < n; i++) {
      const y = 4.5 + i * rise;
      const left = (i + c) % 2 === 0;
      bar(u0 + wide * (left ? 0.42 : 0.58), y, wide * 0.78, 0.8);
      if (i < n - 1) bar(u0 + wide * (left ? 0.81 : 0.19), y, 0.8, rise);
    }
  }
}

export function aloft() {
  const m = new Model(700);
  const glass = facade("#39424d", "#1c2735", {
    pane: 3.1,
    storey: 3.4,
    band: 0.12,
    pier: 0.06,
    depth: 0.1,
  });
  const frame = paint("#eef0ef", 0.14);
  const roof = paint("#a59a8b");
  const high = 41;
  m.solid(ALOFT, 0, high, glass, roof);
  const ring = ALOFT;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 12) snake(m, b, a, high, frame);
  });
  m.solid(grow(ALOFT, 0.5), high, high + 0.8, frame, roof);
  m.solid(grow(ALOFT, -4), high + 0.8, high + 4, glass, roof);
  plant(m, ALOFT, high + 4, 5);
  return m;
}

export function muraba() {
  const m = new Model(700);
  const glass = facade("#3b4149", "#20262e", {
    pane: 2.6,
    storey: 3.5,
    band: 0.1,
    pier: 0.08,
    depth: 0.2,
  });
  const pale = paint("#e9e4d8", 0.12);
  m.solid(MURABA, 0, 34.7, glass, paint("#bdb6a8"));
  onWalls(MURABA, 8.5, 9, (x, z, turn) => {
    m.box([x, 0, z], [3.3, 35.6, 1.1], pale, turn);
  });
  m.solid(grow(MURABA, 0.4), 34.7, 35.8, pale, paint("#bdb6a8"));
  plant(m, MURABA, 35.8, 7);
  return m;
}

// ----- white houses at the beach -----

// biome-ignore format: a table of coordinates
const CENTRAL = ringOf([-33.3, -415.2, -70.6, -413.1, -71.4, -401.5, -65.8, -401.8, -64.8, -383, -71, -382.6, -70.5, -373.9, -68.4, -368.9, -25.6, -371.1, -26.6, -387.7, -29.8, -387.5, -30.6, -400.6, -27.4, -400.8, -28.2, -413.9]);
// biome-ignore format: a table of coordinates
const ROYAL_BAY = ringOf([-22.8, -324.2, -23.3, -347.3, -27.2, -353.3, -37.8, -352.9, -44.9, -347.6, -57.8, -348, -64.7, -349.6, -70.6, -346.8, -74.2, -341.5, -74.5, -335.5, -72, -325.3, -67.1, -319.3, -62.2, -319.1, -56.4, -321.9, -49.7, -320.5, -42.3, -321.6, -33.7, -318.1, -30.3, -318.4]);
// The drive turns in a bay of its wave.
// biome-ignore format: a table of coordinates
const MINA = ringOf([3.7, -546.4, 0.9, -546.9, -61.8, -536.2, -69.4, -533.1, -73.7, -528.1, -70.4, -520.2, -65.5, -515.8, -42.6, -516.9, -32.1, -510.4, -28.3, -509.9, -23.7, -512, -20.2, -517.6, -16.1, -514.2, -12.2, -517.1, -8.3, -518.5, -1.7, -518.4, 2.2, -517, 5.5, -514.6, 8.8, -509.7, 58.9, -515.1, 64.5, -516.6, 68.1, -521.6, 64.3, -529.2, 59.3, -534.3, 26.4, -531.2, 20.9, -533.2]);

export function crescentFlats() {
  const m = new Model(700);
  waves(m, MINA, 9, 3.5, 0.9);
  waves(m, ROYAL_BAY, 9, 3.5, 0.35);
  // Royal Central: white frames, four storeys to a bay, over blue glass.
  const blue = {
    rooms: facade("#e6e8e8", "#29415c", {
      pane: 5.2,
      storey: 3.5,
      band: 0.16,
      pier: 0.14,
      depth: 1.3,
    }),
    slab: paint("#f0f0ec", 0.12),
    roof: paint("#d5d2c9"),
  };
  floors(m, CENTRAL, 0, 31.5, 3.5, blue, 0.5);
  onWalls(CENTRAL, 11, 10, (x, z, turn) => {
    m.box([x, 0, z], [1.7, 32.8, 1.9], blue.slab, turn);
  });
  plant(m, CENTRAL, 31.5, 8);
  return m;
}

/** Every model counts from its own middle, so that it is fetched when it is near. */
const site = (name: string, build: () => Model, [x, z]: Point): Site => ({
  name,
  at: [EAST[0] + x, EAST[1] + z],
  build: () => moved(build(), [x, z]),
});
export const eastCrescent: Site[] = [
  site("Rixos The Palm Dubai", rixos, [0, 90]),
  site("The Crescent Resort The Palm", crescentResort, [15, -190]),
  site("Aloft Palm Jumeirah", aloft, [60, -340]),
  site("Muraba Residences", muraba, [58, -394]),
  site("Azizi Mina, Royal Bay and Royal Central", crescentFlats, [-30, -430]),
];
