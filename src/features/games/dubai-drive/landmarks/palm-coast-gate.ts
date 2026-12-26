// Where the trunk of Palm Jumeirah begins: Palm Beach Towers before the bridge,
// One at Palm and AVA on the left behind it, Azure on the right, the cooling plant
// between the ramps and New Golden Mile. Heights of the towers: Skyscraper Center
// and fam Properties (2026, the towers are finished); shapes after dubai360 (2021),
// street pictures (KartaView, 2022 and 2023) and the satellite of December 2026.
import {
  type Finish,
  facade,
  grow,
  leaf,
  Model,
  oval,
  paint,
  tile,
  turned,
} from "./coat";
import type { Point } from "./kit";
import {
  boxOn,
  floors,
  moved,
  onWalls,
  plant,
  plot,
  pool,
  ringOf,
  type Site,
  soffit,
  tiled,
} from "./palm-coast-kit";
import { Street } from "./street-kit";
import { letters } from "./street-signs";

const TRUNK: Point = [-12900, 10000];

// ----- Palm Beach Towers -----

const PODIUM = ringOf([
  920, 656.4, 791, 546.1, 733.1, 618.4, 952.7, 810.3, 975, 779, 984.3, 757, 981,
  730, 971, 708.6, 948, 684,
]);
/** The same at the ground, where the ways to the decks of cars pass below it. */
const PODIUM_FOOT = ringOf([
  791, 546.1, 733.1, 618.4, 800.1, 677.1, 806.9, 677.3, 806.6, 681.3, 807.6,
  683.8, 813.9, 689.5, 822.1, 694.9, 833.5, 703.6, 844.5, 713.1, 890.9, 756.6,
  952.7, 810.3, 975, 779, 984.3, 757, 981, 730, 976.4, 720.2, 966.4, 714.4,
  960.9, 709.6, 921.6, 672, 927.6, 665.7, 920, 656.4,
]);
const at = (p: Point[], x: number, z: number): Point[] =>
  p.map(([u, v]) => [u + x, v + z]);

export function palmBeachTowers() {
  const m = new Model(1500);
  const high = 50;
  const clad = paint("#a8957f", 0.12);
  const flat = paint("#d6cfc0");
  // Fourteen decks of cars behind big panels, shops and lobbies below.
  const shops = facade("#8f8171", "#2d373e", {
    pane: 6,
    storey: 7,
    band: 0.2,
    pier: 0.16,
    depth: 0.8,
  });
  m.solid(PODIUM_FOOT, 0, 4.8, shops, flat);
  soffit(m, PODIUM, 4.8, clad);
  m.solid(PODIUM, 4.8, 7, shops, flat);
  m.solid(grow(PODIUM, 0.4), 7, high, clad, flat);
  m.solid(grow(PODIUM, 0.9), high, high + 1.3, paint("#c8bba6", 0.2), flat);
  onWalls(PODIUM, 27, 60, (x, z, turn, i) => {
    // Panels a little apart, open decks between some of them.
    m.box(
      [x, 11, z],
      [24.6, 35, 1.9],
      paint(i % 2 ? "#b3a089" : "#a08c76", 0.1),
      turn,
    );
    if (i % 3 === 2)
      m.box(
        [x, 12, z],
        [23, 33, 2.4],
        facade("#8d8071", "#20272c", {
          pane: 23,
          storey: 3.3,
          band: 0.36,
          pier: 0.02,
          depth: 1.4,
        }),
        turn,
      );
  });
  const white = "#e3e0d8";
  const slab = paint(white, 0.2);
  /** A tower from the podium's roof, with a set-back storey for its machines. */
  const tower = (p: Point[], top: number, wall: Finish, head: Finish) => {
    m.solid(p, high, top, wall, flat);
    m.solid(grow(p, 0.5), top, top + 1.2, slab, flat);
    m.solid(grow(p, -4), top + 1.2, top + 8, head, flat);
    plant(m, grow(p, -3), top + 8, 4);
  };
  const [tx, tz] = [950, 728];
  const navy = facade("#33475c", "#1f3650", {
    pane: 2.2,
    storey: 3.75,
    band: 0.08,
    pier: 0.06,
    depth: 0.1,
  });
  // Tower 3: a round white grid with small windows, a drum of dark blue glass on top.
  const round = at(oval(23.5, 23.5, 32), tx, tz);
  tower(
    round,
    262,
    facade(white, "#26374a", {
      pane: 3.05,
      storey: 3.75,
      band: 0.4,
      pier: 0.4,
      depth: 0.4,
    }),
    navy,
  );
  m.solid(grow(round, -2.4), 263.2, 281, navy, flat);
  m.solid(grow(round, -1.6), 281, 282.2, slab, flat);
  // The middle tower: grey-white frames before dark glass.
  tower(
    at(oval(28, 20, 28, -0.69, 5), 865, 662),
    203,
    facade("#d3d2cd", "#36454f", {
      pane: 4.3,
      storey: 3.75,
      band: 0.2,
      pier: 0.14,
      depth: 1.1,
    }),
    navy,
  );
  // The one at the beach: blue glass with a round front under a flat white disc.
  const sea = at(oval(26, 18, 32, -0.69, 2.4), 786, 612);
  tower(
    sea,
    198,
    facade("#9fb4c4", "#3c6b90", {
      pane: 2.7,
      storey: 3.75,
      band: 0.13,
      pier: 0.05,
      depth: 0.15,
    }),
    navy,
  );
  m.solid(grow(sea, 1.6), 206, 207.4, slab, flat);
  // Garden and pools on the deck between them.
  for (const [x, z, a, b] of [
    [830, 640, 9, 4],
    [900, 700, 10, 4.5],
  ])
    pool(m, at(oval(a, b, 18, -0.69), x, z), high + 1.6);
  m.fine = true;
  for (const [x, z] of [
    [812, 622],
    [842, 652],
    [885, 682],
    [908, 716],
    [762, 596],
    [957, 770],
  ])
    m.solid(
      at(oval(6, 3, 10, -0.69), x, z),
      high,
      high + 2.4,
      leaf("#63773f"),
      leaf("#6f8347"),
    );
  m.fine = false;
  return m;
}

// ----- One at Palm -----

const ONE: [Point, Point, Point, Point] = [
  [311.7, 328.2],
  [387.9, 391],
  [366.1, 417],
  [290, 354.2],
];
/** Blocks that stand out: metres along the front, width, first storey, storeys, out. */
// biome-ignore format: a table of numbers
const BLOCKS = [
  [6, 13, 3, 6, 2.6], [22, 15, 1, 2, 2], [5, 12, 11, 2, 3.2], [21, 14, 13, 2, 2.8], [44, 16, 9, 2, 2.4],
  [43, 13, 15, 2, 3], [66, 15, 12, 3, 2.6], [88, 22, 2, 7, 2.8], [89, 20, 10, 6, 3.4], [62, 12, 5, 2, 2.2],
];

/**
 * The lobby at the foot of the house, metres along it and across: the drive of the
 * car park runs round it, below both ends of the house.
 */
const LOBBY = ringOf([
  9.9, -4, 11.5, 17.4, 13.6, 24.8, 15.2, 28.2, 19.4, 32.7, 25.1, 35.5, 30.7,
  37.1, 38.5, 37.9, 57.6, 37.9, 75.9, 36.4, 88.9, 36.7, 92, 35.7, 97.6, 31,
  98.9, 26.8, 98.4, 21.1, 96.9, 17.1, 91.4, 9.3, 86.5, 3.7, 78.9, -4,
]);

export function oneAtPalm() {
  const m = new Model(900);
  const storey = 3.4;
  const white = "#e6e4dc";
  const pale = paint(white, 0.2);
  const flat = paint("#d5d1c6");
  const look: Finish = facade(white, "#42595a", {
    pane: 1.7,
    storey,
    band: 0.3,
    pier: 0.05,
    depth: 0.5,
  });
  const deep: Finish = facade(white, "#33474a", {
    pane: 1.9,
    storey,
    band: 0.3,
    pier: 0.04,
    depth: 1.5,
  });
  const dark = paint("#4b4a47");
  const L = 98.7;
  const ux: Point = [(ONE[1][0] - ONE[0][0]) / L, (ONE[1][1] - ONE[0][1]) / L];
  /** A place `u` metres along the house and `v` across it. */
  const spot = ([u, v]: Point): Point => [
    ONE[0][0] + ux[0] * u - ux[1] * v,
    ONE[0][1] + ux[1] * u + ux[0] * v,
  ];
  /** Rectangle from u0 to u1 along the house, `out` metres wider on both sides. */
  const part = (u0: number, u1: number, out: number): Point[] =>
    (
      [
        [u0, -out],
        [u1, -out],
        [u1, 33.9 + out],
        [u0, 33.9 + out],
      ] as Point[]
    ).map(spot);
  const top = 18 * storey;
  /** The slab over lobby and drive. */
  const [low, deck] = [4.8, 5.6];
  m.solid(part(0, L, 0), deck, top, look, flat);
  // The head of the house: three blocks of flats with gardens, a gap below each.
  for (const [u0, u1, from, to] of [
    [1, 33, 17, 20],
    [35, 66, 18, 21],
    [68, L + 1, 20, 24],
  ]) {
    m.solid(part(u0 + 3, u1 - 3, -3.5), top, (from + 0.9) * storey, dark, flat);
    for (const u of [u0 + 4, u1 - 4])
      for (const v of [0.6, 32.8]) {
        const [x, z] = [
          ONE[0][0] + ux[0] * u - ux[1] * v,
          ONE[0][1] + ux[1] * u + ux[0] * v,
        ];
        turned(
          m,
          [x, top, z],
          [
            [0.7, 0],
            [0.7, (from + 0.9) * storey - top],
          ],
          pale,
          10,
        );
      }
    m.solid(part(u0, u1, 1.6), (from + 0.9) * storey, to * storey, deep, flat);
    m.solid(
      part(u0 + 0.4, u1 - 0.4, 1.2),
      to * storey,
      to * storey + 0.9,
      pale,
      flat,
    );
    m.fine = true;
    for (let i = 0; i < 9; i++)
      m.solid(
        part(u0 + 1 + i * 3.4, u0 + 3.4 + i * 3.4, 0.4 - (i % 3) * 0.6),
        to * storey + 0.8,
        to * storey + 1.8 + ((i * 7) % 5) * 0.4,
        leaf("#5f7340"),
        leaf("#6a7f48"),
      );
    m.fine = false;
  }
  for (const [u, w, first, n, out] of BLOCKS) {
    const [y0, y1] = [Math.max(first * storey, deck), (first + n) * storey];
    for (const s of [0, 1]) {
      const box = s ? boxOn(m, ONE[2], ONE[3]) : boxOn(m, ONE[0], ONE[1]);
      const x = s ? u : L - u;
      box(Math.min(Math.max(x, w / 2), L - w / 2), w, deep, out, y0, y1 - 0.5);
      // Rail and planting on top of every block.
      box(
        Math.min(Math.max(x, w / 2), L - w / 2),
        w + 0.3,
        pale,
        out + 0.15,
        y1 - 0.5,
        y1 - 0.2,
      );
    }
  }
  // Two gaps through the middle with round columns before dark walls.
  for (const [u, first] of [
    [70, 9],
    [40, 2],
  ])
    for (const s of [0, 1]) {
      const box = s ? boxOn(m, ONE[2], ONE[3]) : boxOn(m, ONE[0], ONE[1]);
      box(
        s ? u : L - u,
        17,
        dark,
        0.12,
        first * storey + 0.4,
        (first + 1.9) * storey,
      );
    }
  m.solid(
    LOBBY.map(spot),
    0,
    low,
    facade(white, "#39474a", {
      pane: 4,
      storey: low,
      band: 0.16,
      pier: 0.08,
      depth: 1.2,
    }),
    flat,
  );
  m.solid(part(-3, L + 3, 4), low, deck, pale, flat);
  soffit(m, part(-3, L + 3, 4), low, pale);
  for (const v of [-3.2, 7, 17, 27, 37.1]) {
    const [x, z] = spot([-2.2, v]);
    turned(
      m,
      [x, 0, z],
      [
        [0.45, 0],
        [0.45, low],
      ],
      pale,
      12,
    );
  }
  return m;
}

/**
 * AVA at Palm Jumeirah, topped out in April 2026: blue-green glass between thin
 * white slabs on an oval that widens at its foot like a skirt; the top is cut off
 * aslant and still open (propsearch.ae and the satellite, December 2026).
 */
export function ava() {
  const m = new Model(1200);
  const storey = 4.4;
  const plan = (y: number) => {
    const wide = 1 + 0.42 * Math.max(1 - y / 26, 0) ** 2;
    return at(oval(23 * wide, 11.5 * wide, 28, -0.2, 2.4), 448, 397);
  };
  const glass = facade("#5f7f86", "#35626b", {
    pane: 2.4,
    storey,
    band: 0.06,
    pier: 0.05,
    depth: 0.12,
  });
  const pale = paint("#e9e8e2", 0.12);
  const raw = paint("#a5a29a");
  const n = 22;
  const levels = Array.from({ length: n + 1 }, (_, i) => i * storey);
  m.tower(
    levels.map((y) => ({ y, p: plan(y) })),
    glass,
    raw,
  );
  for (let i = 1; i <= n; i++) {
    const y = i * storey;
    // The edges of the slabs swing a little from floor to floor.
    m.solid(
      grow(plan(y), 1 + 0.45 * Math.sin(i * 0.9)),
      y - 0.22,
      y + 0.1,
      pale,
      pale,
    );
  }
  // Open frame of the crown, higher at one end.
  const top = n * storey;
  const crown = plan(top);
  crown.forEach(([x, z], i) => {
    if (i % 2) return;
    const high = 5.5 + (4.5 * (x - 448)) / 23;
    m.box([x, top, z], [0.7, high, 0.7], pale);
  });
  m.solid(grow(crown, -4.5), top, top + 9, raw, raw);
  // Hoarding round the foot, behind the pavement of the road.
  onWalls(at(oval(43, 23.2, 12, -0.2, 3), 446, 397.8), 9, 5, (x, z, turn) =>
    m.box([x, 0, z], [9.2, 2.6, 0.14], paint("#2b3a3f"), turn),
  );
  return m;
}

// ----- Azure Residences -----

const AZURE = ringOf([
  665.2, -45.3, 600.2, -45.5, 600.1, -25.6, 616.1, -25.6, 615.9, 59.8, 633.4,
  59.8, 633.6, -13.7, 640.4, -13.7, 640.4, -25.2, 665.2, -25.1,
]);
export function azure() {
  const m = new Street(900);
  const white = "#e9e8e3";
  const pale = paint(white, 0.18);
  const flat = paint("#d6d3ca");
  const blue = tile("#3b3a66", 0.03);
  const wall = facade(white, "#2b3338", {
    pane: 4.6,
    storey: 3.35,
    band: 0.52,
    pier: 0.62,
    depth: 0.25,
  });
  const open = facade(white, "#33545f", {
    pane: 5.6,
    storey: 3.35,
    band: 0.24,
    pier: 0.05,
    depth: 1.8,
  });
  const high = 36.9;
  floors(m, AZURE, 0, high, 3.35, { rooms: open, slab: pale, roof: flat }, 0.9);
  /** Head of a wing: blank walls with small windows under a hipped blue hat. */
  const head = (x: number, z: number, w: number, d: number, top: number) => {
    const p = plot(x, z, w, d);
    m.solid(p, 0, top, wall, flat);
    m.solid(grow(p, 0.25), top, top + 0.8, pale, flat);
    m.solid(grow(p, -1.4), top + 0.8, top + 2.6, paint("#3a3d42"), flat);
    tiled(m, p, top + 2.6, 1.5, 0.34, blue, pale);
  };
  head(607, -35.5, 15.5, 21.6, high + 0.8);
  head(626, -30, 18, 26, high + 6.4);
  head(657, -35.2, 17, 21.4, high + 1.4);
  head(624.6, 54, 18.8, 13, high + 0.8);
  for (const [x, z, turn] of [
    [657, -46.02, Math.PI],
    [598.6, 0, 0],
  ])
    if (turn)
      letters(m, "AZURE Residences", [x, high - 1.8, z], turn, {
        high: 1,
        color: "#3b3a66",
        deep: 0.1,
        light: "back",
        wide: 12,
      });
  pool(m, plot(645, 18, 9, 34), 0.5);
  return m;
}

// ----- cooling plant and New Golden Mile -----

const PLANT = ringOf([410.7, 273.5, 433.1, 265, 422.7, 237.9, 402.8, 246.5]);
export function coolingPlant() {
  const m = new Model(600);
  const salmon = "#b7947c";
  const wall = paint(salmon, 0.12);
  m.solid(PLANT, 0, 17.6, wall, paint("#c4b3a0"));
  onWalls(PLANT, 2.9, 12, (x, z, turn, i) => {
    // Three rows of slim windows, every fourth place stays empty.
    if (i % 4 === 3) return;
    for (const y of [3.2, 8.4, 12.6])
      m.box(
        [x, y, z],
        [1, y > 12 ? 1.6 : 2.9, 0.24],
        paint("#4d4440", 0.35),
        turn,
      );
  });
  m.solid(grow(PLANT, 0.4), 17.6, 18.5, wall, paint("#c4b3a0"));
  m.solid(grow(PLANT, 0.3), 6.6, 7, wall, wall);
  plant(m, PLANT, 18.5, 6);
  return m;
}

const NEW_MILE = ringOf([
  -700.9, -650.4, -710.2, -639.1, -677.3, -612, -667.9, -623.4, -661.1, -617.9,
  -652, -628.8, -658.4, -634.1, -651.3, -642.6, -684.3, -669.8, -693.5, -658.7,
  -696.7, -661.3, -703.8, -652.8,
]);
/** Its shops beside the drive that cuts their corner, below the first floor. */
const MILE_FOOT = ringOf([
  -712.5, -638.9, -709.1, -636.1, -707.3, -636.7, -704.3, -636.8, -701.4,
  -635.9, -698.6, -634.2, -683.4, -620.6, -681.3, -617.8, -680.6, -615.3,
  -680.7, -612.7, -677.1, -609.7, -667.7, -621.2, -660.9, -615.7, -649.7, -629,
  -656.1, -634.3, -649, -642.8, -684.5, -672, -693.7, -660.9, -696.9, -663.5,
  -706.1, -652.6, -703.1, -650.2,
]);
export function newGoldenMile() {
  const m = new Model(700);
  const look = {
    rooms: facade("#d3c6ae", "#434a4b", {
      pane: 4,
      storey: 3.45,
      band: 0.34,
      pier: 0.3,
      depth: 1,
    }),
    slab: paint("#dcd0ba", 0.12),
    roof: paint("#c9bda6"),
  };
  soffit(m, grow(NEW_MILE, 1.6), 5.1, look.slab);
  m.solid(grow(NEW_MILE, 1.6), 5.1, 5.2, look.slab, look.roof);
  m.solid(
    MILE_FOOT,
    0,
    5.1,
    facade("#8d7a64", "#39403f", {
      pane: 5,
      storey: 5.2,
      band: 0.22,
      pier: 0.18,
      depth: 1,
    }),
    look.roof,
  );
  floors(m, NEW_MILE, 5.2, 38, 3.45, look, 0.7);
  m.solid(grow(NEW_MILE, -4), 38, 41.4, look.rooms, look.roof);
  plant(m, NEW_MILE, 41.4, 5);
  return m;
}

const near = (name: string, build: () => Model, [x, z]: Point): Site => ({
  name,
  at: [TRUNK[0] + x, TRUNK[1] + z],
  build: () => moved(build(), [x, z]),
});
export const palmGate: Site[] = [
  near("Palm Beach Towers", palmBeachTowers, [862, 675]),
  near("One at Palm", oneAtPalm, [339, 373]),
  near("AVA at Palm Jumeirah", ava, [432, 389]),
  near("Azure Residences", azure, [630, -8]),
  near("Cooling plant at the gate of the Palm", coolingPlant, [417, 256]),
  near("New Golden Mile", newGoldenMile, [-681, -641]),
];
