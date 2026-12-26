// The south-western arc of the crescent of Palm Jumeirah: Six Senses (opened on 23
// November 2026), Grandeur Residences, Jumeirah Zabeel Saray (renovated in 2026) with
// its Royal Residences, the villas of XXII Carat and One&Only The Palm. Outlines are
// mapped (OpenStreetMap, December 2026) or read off the satellite picture of 13
// December 2026; looks after a flight of 2022 or 2023 and propsearch.ae.
import {
  every,
  facade,
  grow,
  leaf,
  ledges,
  louvres,
  Model,
  oval,
  paint,
  tile,
} from "./coat";
import type { Point } from "./kit";
import {
  domed,
  gable,
  moved,
  onWalls,
  plant,
  plot,
  pool,
  ringOf,
  type Site,
  soffit,
  span,
  tiled,
} from "./palm-coast-kit";

// ----- Six Senses The Palm -----

const SENSES: Point = [-15950, 10610];
export function sixSenses() {
  const m = new Model(900);
  const wall = "#9a8c79";
  const stone = paint("#a4988a", 0.12);
  const flat = paint("#b5ab9c");
  const storey = 3.7;
  const deep = facade(wall, "#43463f", {
    pane: 5.6,
    storey,
    band: 0.34,
    pier: 0.06,
    depth: 2.4,
  });
  const slats = louvres("#7a6550", 0.5, 2.4, 0.2);
  /** Long house of dark balconies between bands of brown stone, 1 to 9 storeys. */
  const house = (
    x: number,
    z: number,
    w: number,
    d: number,
    turn: number,
    n: number,
  ) => {
    const p = plot(x, z, w, d, turn);
    m.solid(p, 0, n * storey, deep, flat);
    ledges(m, () => p, every(storey, n * storey, storey), 1.1, 0.8, stone);
    m.solid(grow(p, -3), n * storey, n * storey + 3.2, deep, flat);
    m.solid(grow(p, -1.6), n * storey + 3.2, n * storey + 3.8, stone, flat);
    onWalls(p, 17, 24, (u, v, a, i) => {
      if (i % 2) m.box([u, 0, v], [3.6, n * storey + 0.6, 1.7], slats, a);
    });
    plant(m, p, n * storey + 3.8, 4, paint("#978d7f"));
  };
  // The drive that climbs to the crescent road passes between the first two.
  house(-80.5, -86.5, 27, 99, 0.06, 8);
  house(-23.4, 23.4, 112, 27, -0.504, 9);
  house(54, 88, 52, 28, -0.504, 8);
  house(124, 131, 52, 28, -0.504, 8);
  // Beach villas in two rows, each with its pool.
  const low = facade("#a99c89", "#3a3f3d", {
    pane: 3.4,
    storey: 3.4,
    band: 0.24,
    pier: 0.2,
    depth: 1.2,
  });
  for (const [a, b, n] of [
    [[-48, -122], [128, 32], 10],
    [[-36, -72], [122, 66], 9],
  ] as [Point, Point, number][]) {
    const { turn } = span(a, b);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      m.at(x, 0, z, turn, () => {
        m.box([0, 0, 2], [13, 6.8, 10], low);
        m.box([0, 6.8, 2], [14, 0.4, 11], stone);
        m.box([-3, 0, -5], [6, 3.4, 5], low);
        pool(m, plot(2.6, -7.4, 6, 3), 0.1);
        m.solid(
          oval(2, 1.4, 8).map(([u, v]): Point => [u + 7.4, v - 6]),
          0,
          2.6,
          leaf("#5f7340"),
          leaf("#6b7f49"),
        );
      });
    }
  }
  pool(
    m,
    oval(24, 9, 24, -0.7, 2.4).map(([u, v]): Point => [u - 28, v - 34]),
    0.15,
  );
  // High ribbed fence along Crescent Road.
  const f = span([-106, 30], [116, 176]);
  m.box(
    [f.x, 0, f.z],
    [f.l, 3.1, 0.22],
    louvres("#6f5c49", 0.28, 3, 0.35),
    f.turn,
  );
  return m;
}

// ----- Grandeur Residences and Zabeel Saray -----

const SARAY_AT: Point = [-15200, 10900];
const GRANDEUR = [
  ringOf([
    -218, 55, -203.5, 8.7, -181.7, 15.4, -176, -2.7, -194.8, -8.6, -198, -17.7,
    -191.2, -43.3, -217.9, -50.3, -224.5, -25.8, -232.1, -21.4, -260.2, -29.8,
    -264.6, -35.4, -256.5, -60.1, -280.9, -68, -288.6, -44.6, -299.9, -37.8,
    -316.2, -43.2, -323.2, -22.2, -303.9, -15.9, -299.1, -3.5, -307.7, 25.9,
    -286.3, 32.2, -277.4, 2.1, -264.5, -5.6, -240.9, 1.8, -233.3, 17.3, -242.7,
    47.4,
  ]),
  ringOf([
    -192.2, -103.1, -201.7, -106, -210, -78.5, -148.4, -70.6, -143.4, -76.3,
    -137.6, -95.7,
  ]),
];
const CREAM = "#d8c7a2";
export function grandeur() {
  const m = new Model(800);
  const wall = paint(CREAM, 0.14);
  const flat = paint("#cfc0a0");
  const rooms = facade(CREAM, "#4b4a44", {
    pane: 4,
    storey: 3.5,
    band: 0.36,
    pier: 0.26,
    depth: 1.5,
  });
  // Storeys that step back towards the top, each step with a cornice.
  for (const [p, steps] of [
    [
      GRANDEUR[0],
      [
        [0, 17.5, 0],
        [17.5, 24.5, -2.4],
        [24.5, 31.5, -5],
      ],
    ],
    [
      GRANDEUR[1],
      [
        [0, 14, 0],
        [14, 21, -3],
      ],
    ],
  ] as [Point[], number[][]][]) {
    for (const [y0, y1, out] of steps) {
      const q = grow(p, out);
      m.solid(q, y0, y1, rooms, flat);
      m.solid(grow(q, 0.4), y1 - 0.4, y1 + 0.9, wall, flat);
    }
    onWalls(p, 13, 16, (x, z, turn, i) => {
      m.box([x, 0, z], [5, i % 2 ? 15 : 18.6, 2], wall, turn);
      gable(m, x, z, i % 2 ? 15 : 18.6, turn, 5, 2.2, wall, 2);
    });
  }
  return m;
}

export function zabeelSaray() {
  const m = new Model(900);
  const wall = paint(CREAM, 0.22);
  const gold = tile("#b8965a", 0.2);
  const flat = paint("#cdbb97");
  const rooms = facade(CREAM, "#46433c", {
    pane: 4.2,
    storey: 3.8,
    band: 0.32,
    pier: 0.34,
    depth: 1.3,
  });
  const arcade = facade("#d3c199", "#3f3a32", {
    pane: 5.6,
    storey: 7.6,
    band: 0.26,
    pier: 0.28,
    depth: 2.2,
  });
  // Main house: 204 by 56 m along the arc, round a court; the porch looks at the road.
  m.at(-9, 0, 21.2, -0.1455, () => {
    const box = (x: number, z: number, w: number, d: number, high: number) => {
      const p = plot(x, z, w, d);
      m.solid(grow(p, 0.8), 0, 7.6, arcade, flat);
      m.solid(grow(p, 1.1), 7.6, 8.4, wall, flat);
      m.solid(p, 8.4, high, rooms, flat);
      m.solid(grow(p, 0.6), high, high + 1.2, wall, flat);
    };
    box(0, -17, 204, 22, 27.4);
    box(0, 18, 150, 20, 23.6);
    for (const s of [-1, 1]) {
      box(s * 88, 0, 28, 56, 31.2);
      box(s * 44, -16, 18, 26, 31.2);
      domed(m, [s * 88, 32.4, -10], 5.6, 2.6, 5.6, gold, wall, 0.1);
      domed(m, [s * 88, 32.4, 14], 4.2, 2.2, 4.4, gold, wall, 0.1);
      domed(m, [s * 44, 32.4, -16], 4.6, 2.4, 4.8, gold, wall, 0.1);
      for (const x of [66, 24])
        domed(m, [s * x, 28.6, -17], 2.6, 1.6, 2.8, wall, wall, 0.12, 12);
    }
    box(0, -4, 34, 40, 35);
    m.solid(plot(0, -4, 22, 22), 36.2, 41, rooms, flat);
    domed(m, [0, 41, -4], 9.4, 3.4, 9, gold, wall, 0.08, 26);
    for (const x of [-9.6, 9.6])
      for (const z of [-13.6, 5.6])
        domed(m, [x, 41, z], 1.8, 1.4, 2.2, gold, wall, 0.1, 10);
    // Porch with round arches towards Crescent Road.
    box(12, 40, 24, 24, 13);
    for (const x of [4, 12, 20]) gable(m, x, 52.4, 13, 0, 7, 3, wall, 0.8);
    domed(m, [12, 14.2, 40], 6.4, 1.8, 5.6, gold, wall, 0.08);
  });
  onWalls(plot(-9, 21.2, 206, 58, -0.1455), 12.5, 50, (x, z, turn, i) => {
    const high = i % 3 === 1 ? 30.4 : 27.2;
    m.box([x, 0, z], [5.6, high, 1.7], rooms, turn);
    gable(m, x, z, high, turn, 5.6, 2.6, wall, 1.7);
  });
  for (const [x, z, a, b] of [
    [-70, -38, 26, 9],
    [10, -34, 22, 8],
    [70, -22, 20, 8],
  ])
    pool(
      m,
      oval(a, b, 24, -0.15, 2.4).map(([u, v]): Point => [u + x, v + z]),
      0.12,
    );
  return m;
}

// ----- villas under red roofs -----

const RED = tile("#9a4a39", 0.03);
type House = [number, number, number, number, number];
/**
 * Middle, length, depth and turn of the houses, mapped; those that reached into the
 * drives of the map stand back from them.
 */
// biome-ignore format: a table of coordinates
const ROYAL: House[] = [[-117.5, -53.9, 40.6, 30.7, -1.51], [-113.1, 68.8, 25.5, 17.7, 1.54], [-106, 8, 23.4, 11.4, 0.06], [-99.7, -12, 19.9, 11.4, -0.68], [-97.9, 28.7, 23.4, 11.4, 0.81], [-92.5, 71.9, 25.5, 17.7, 1.54], [-88.9, -58.9, 25.5, 17.7, -1.52], [-80.9, -21.7, 19.9, 11.5, -1.41], [-76, 37.2, 23.3, 11.5, 1.57], [-70.8, 72.4, 25.5, 17.7, 1.54], [-67.6, -58.6, 25.5, 17.7, -1.52], [-62.1, -20.6, 19.3, 11.5, -1.55], [-58.6, 34.7, 23.3, 11.5, 1.57], [-49.6, 72.1, 25.5, 17.7, 1.54], [-44.3, -55.5, 25.5, 17.7, -1.52], [-44.3, -17.2, 23.3, 11.5, 1.57], [-40, 33, 23.3, 11.5, 1.57], [-28.6, 70.1, 21.9, 17.7, 1.52], [-26.4, -16.6, 23.3, 11.5, 1.57], [-24.7, -54.1, 25.5, 17.7, -1.52], [-17.6, 33.8, 23.3, 11.5, -1.53], [-5.8, 70.5, 22.8, 17.7, 1.55], [-3.7, -16.7, 23.3, 11.5, 1.57], [-2.7, -53.2, 25.5, 17.7, 1.54], [0.5, 33.8, 23.3, 11.5, -1.53], [15.2, -17.1, 23.3, 11.5, 1.46], [17.4, 73.5, 25.5, 17.7, -1.54], [18.9, 36.6, 23.3, 11.5, -1.41], [19.3, -55.1, 25.5, 17.7, 1.54], [32.5, -20.1, 20.1, 11.5, 1.39], [38.1, 33.8, 23.4, 11.5, -1.19], [39.5, 72.2, 22.4, 17.7, -1.52], [41.3, -55.7, 25.5, 17.7, 1.54], [52.7, 16.3, 23.4, 11.4, -0.39], [53.2, -6.2, 23.4, 11.4, 0.37], [60.7, 71.2, 25.5, 17.7, -1.52], [73.8, -53.4, 36.2, 26.4, -1.49], [82.5, 71.4, 22.4, 17.7, -1.52]];
// biome-ignore format: a table of coordinates
const CARAT: House[] = [[-99.1, -30.4, 24.8, 24.2, -1.2], [-88.3, 26.7, 23.9, 21.7, -1.11], [-80.7, 70.7, 24.1, 22.1, 0.07], [-65.1, -38.3, 24.8, 24.2, -1.2], [-59.3, 27.8, 23.9, 21.7, -1.11], [-53.8, 68.7, 24.1, 22.1, 0.08], [-33.2, -45.1, 24.8, 24.2, -1.2], [-31.1, 22.7, 23.9, 21.7, -1.11], [-26.7, 66.5, 24.1, 22.1, 0.09], [-12.8, 3.7, 23.9, 21.7, -1.29], [1.4, 62.4, 24.1, 22.1, 0.2], [7.8, 38.4, 19.5, 10.8, 0.28], [28.5, -59.5, 24.8, 24.2, -1.49], [30.7, -1.2, 24, 21.7, -1.29], [48.1, 50.1, 24.1, 22.1, 0.25], [58.7, -68, 24.8, 24.2, -1.49], [61.3, 1, 23.9, 21.7, -1.51], [75.3, 41.7, 24.1, 22.1, 0.36], [88, -6.8, 23.9, 21.7, -1.51], [91.7, -75.9, 24.8, 24.2, -1.49], [100.7, 32, 24.1, 22.1, 0.37], [112.1, -20.2, 23.9, 21.7, -1.51], [125.8, 22.3, 24.1, 22.1, 0.37], [33.5, 31, 16.3, 10.7, 0.28]];
// biome-ignore format: a table of coordinates
const ONLY: House[] = [[-145.3, -38.3, 19.8, 18.7, -0.04], [-119.7, -28.7, 18.8, 15.8, 0.3], [-98.5, -47.2, 18.8, 15.8, 0.4], [-75, -54.8, 18.8, 15.8, 0.3], [-53.2, 112.3, 16.5, 6.2, -0.98], [-41.1, -73.4, 30.6, 23.1, 0.78], [-41.5, 97.2, 11.6, 7.9, 0.58], [3.4, 77.8, 17.9, 9.5, -0.96], [8.1, -73.5, 35.9, 30.8, 0.72], [10.6, 63.2, 18.3, 14.7, 0.6], [23.5, 79.1, 23.8, 14.7, -0.96], [30.8, 59.9, 15.2, 11.7, 0.63], [39, 41.2, 23.8, 10.9, 0.58], [42.7, 81.1, 13.7, 13.2, 0.65], [53.7, 62.1, 22.2, 14.2, 0.63], [55.3, -71.9, 34.9, 33, -0.96], [58.6, 75.8, 13.8, 11.8, 0.63], [78.7, 10.9, 37.6, 30.6, -1.34], [96.8, -30.8, 36.3, 28.9, -1.31], [113.9, 46.4, 33.8, 31.5, -0.27]];
// biome-ignore format: a table of coordinates
const MANOR = ringOf([-35.1, -10.8, -28.1, -15.5, -41.3, -41.5, -60.2, -31.1, -90.6, -2.4, -87, 9.3, -84.4, 13.2, -71.9, 15.7, -60.6, 32.4, -57.7, 41.6, -43.9, 55.4, -53.8, 65.4, -73.9, 80.5, -63.3, 95.3, -31.1, 75.5, -13.2, 68.1, -5.5, 55, -17.9, 37.2, -28.6, 30.4, -40.2, 16.6, -38.4, 10.9, -47.7, -2.7, -32.6, -7.1]);

/** The porch of the manor, its end over the drive. */
const PORCH = ringOf([-60.6, 32.4, -74.8, 43.1, -68.6, 52, -57.7, 41.6]);

/** Two or three storeys under a hipped roof, a lower wing and a terrace beside them. */
function villas(list: House[], wall: string, high: number) {
  const m = new Model(700);
  const plain = paint(wall, 0.1);
  const flat = paint("#cdc2ad");
  const rooms = facade(wall, "#454a4a", {
    pane: 3.4,
    storey: high / 3 > 3 ? high / 3 : 3.3,
    band: 0.34,
    pier: 0.36,
    depth: 0.7,
  });
  list.forEach(([x, z, w, d, turn], i) => {
    m.at(x, 0, z, turn, () => {
      const s = i % 2 ? 1 : -1;
      const main = plot(s * w * 0.1, 0, w * 0.78, d * 0.96);
      m.solid(main, 0, high, rooms, flat);
      tiled(m, main, high, 0.9, 0.42, RED, plain);
      const wing = plot(-s * w * 0.36, d * 0.06, w * 0.27, d * 0.7);
      m.solid(wing, 0, high * 0.66, rooms, flat);
      tiled(m, wing, high * 0.66, 0.7, 0.42, RED, plain);
    });
  });
  return m;
}
/** XXII Carat, whose gate house has its two halves on both sides of the drive. */
function caratVillas() {
  const m = villas(CARAT, "#d8c3b0", 10.4);
  const plain = paint("#d8c3b0", 0.1);
  m.at(19.5, 0, 31.1, 0.28, () => {
    m.box([0.9, 4.7, 3.8], [11, 1.9, 8.4], plain);
    m.box([0.9, 6.6, 3.8], [11, 0.3, 9], paint("#cdc2ad"));
  });
  return m;
}
export function oneAndOnly() {
  const m = villas(ONLY, "#d6c6ab", 9.6);
  const flat = paint("#cbb798");
  const look = facade("#dccbab", "#4a4640", {
    pane: 4.4,
    storey: 4.2,
    band: 0.3,
    pier: 0.3,
    depth: 1.5,
  });
  m.solid(MANOR, 0, 12.6, look, flat);
  m.solid(grow(MANOR, 0.5), 12.6, 13.6, paint("#dccbab", 0.2), flat);
  onWalls(MANOR, 13, 14, (x, z, turn) => {
    const p = plot(x, z, 8.4, 5, turn);
    m.solid(p, 0, 14.4, look, flat);
    tiled(m, p, 14.4, 0.8, 0.4, RED, flat);
  });
  // The porch reaches over the drive, on columns beside its lanes.
  const cream = paint("#dccbab", 0.2);
  m.solid(PORCH, 4.8, 6.2, cream, flat);
  soffit(m, PORCH, 4.8, cream);
  for (const [x, z] of [
    [-66, 36.9],
    [-61, 44.2],
    [-74.4, 43.6],
  ])
    m.box([x, 0, z], [0.6, 4.8, 0.6], cream, -0.65);
  pool(m, plot(-13, 2, 38, 14, 0.6), 0.15);
  return m;
}

const site = (name: string, [x, z]: Point, build: () => Model): Site => ({
  name,
  at: [x, z],
  build: () => moved(build(), [0, 0]),
});
export const southCrescent: Site[] = [
  site("Six Senses The Palm, Dubai", SENSES, sixSenses),
  {
    name: "Grandeur Residences",
    at: [SARAY_AT[0] - 250, SARAY_AT[1] - 15],
    build: () => moved(grandeur(), [-250, -15]),
  },
  site("Jumeirah Zabeel Saray", SARAY_AT, zabeelSaray),
  site("Royal Residences at Zabeel Saray", [-14960, 10920], () =>
    villas(ROYAL, "#d9c9a6", 8.8),
  ),
  site("XXII Carat", [-14500, 10880], caratVillas),
  site("One&Only The Palm", [-14220, 10820], oneAndOnly),
];
