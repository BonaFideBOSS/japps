// The middle of the East Crescent: Anantara with its red roofs, the huts over the
// water and the two long houses at the road, and the three glass blocks of Serenia
// Residences. Outlines are mapped (OpenStreetMap, December 2026), looks after a
// flight of 2022 or 2023 and dubai360 (2019).
import { type Finish, facade, grow, Model, paint, stone, turned } from "./coat";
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

const RESORT: Point = [-12250, 7500];

// biome-ignore format: a table of coordinates
const NORTH_HOUSE = ringOf([-10.8, -247.4, -54, -230.7, -50.9, -222.7, -58.6, -219.7, -53, -205.1, -22.3, -213.5, -3.6, -207.7, 15.9, -160.8, 8.3, -157.9, 12.8, -146.3, 20.1, -149.1, 35, -110.3, 64.7, -121.7, 21.2, -234.3, 4.5, -240.9]);
// biome-ignore format: a table of coordinates
const SOUTH_HOUSE = ringOf([95.1, 112.6, 104.8, 161.2, 97, 171.9, 68.7, 177.6, 69.1, 186.5, 60.2, 188.3, 62.8, 201.3, 72, 199.5, 73.8, 208.7, 119.3, 199.6, 132.9, 179, 133.1, 163, 121.7, 94.3, 127.4, 93.1, 118.9, 50.9, 96.4, 55.3, 83, 57.9, 91.5, 100.2, 85.1, 101.5, 87.6, 114.1]);
const LOBBY = ringOf([
  23.4, -36, -2.1, -35.2, -1.4, -25.8, 7.4, -26, 10.2, 5.4, 47.3, -2.3, 44.5,
  -34,
]);
// biome-ignore format: a table of coordinates
const HALLS = [ringOf([50.2, -81.5, 56.7, -63.7, 77.3, -71.1, 66.7, -100.1, 55.8, -110.9, 32.7, -102.5]), ringOf([95, 18.3, 74.2, 22.6, 77.2, 36.9, 71.5, 38.1, 74.9, 54.3, 99.8, 49.2])];

/** Villas in the garden: middle, width, depth and turn. */
// biome-ignore format: a table of coordinates
const VILLAS = [
  -139.1,-193,26,15.9,-1.142, -109.3,-196.8,38.4,18,-1.208, -120.3,-151.2,14.3,11.9,.241, -115.4,-135,12.7,11.6,.418, -109.6,-121,13.7,11.7,.247, -102.7,-104.9,13.1,11.1,.381, -94.3,-152.6,23.4,13.7,1.244, -92.8,-76.8,40.1,22,-1.301, -84.7,-127.6,22.5,13.6,-.82, -74.7,-183.2,33.9,9.7,.367, -68.7,-99.5,20.7,14.6,-1.272, -66.9,-162,23.4,13.3,.128, -62.5,-68.5,21.1,14.1,-1.185, -54.8,-137.2,22.6,10.6,-1.292, -51.3,-195.8,16.6,14,.399, -39.4,-51,22.2,11.8,-.361, -36.1,-160.9,23.5,12.6,-1.331, -32.5,-134.7,21,9.6,.653, -9.6,-51.4,26.1,13.3,.103, -8,-162.9,24.1,12.7,-1.213, 3.2,-128.6,21.2,11.4,-1.356, 13.6,-101.7,22.3,10.8,-1.358, 19.3,-73.8,21.3,10.4,-1.406,
  -53.2,51.9,25.7,15.5,-1.381, -48.8,88,14.8,10,.22, -48.6,73.2,11.6,10.9,.518, -44.6,101.1,12.2,10.6,.187, -43.1,116.9,13,10.5,.311, -40.2,133.8,12.5,11.9,.019, -36.4,147.6,13.2,10.1,.311, -27.2,90.1,14.9,12.3,.067, -27.1,167.5,14.2,10.3,.019, -26,183.6,12,11.9,.018, -24.6,222.4,25.4,15.8,-1.444, -22.5,109.2,14.2,11.2,.623, -20.5,29.2,16.1,11.7,.568, -16.2,130.2,15.1,11.6,-.169, -15,-20.3,16.1,14.5,.031, -12.9,53.3,15.5,13,.204, -12.3,151,13.2,11.4,.121, -8,170.1,14,11.7,.354, -7,189.3,13.5,10.7,.097, -3.8,209.1,13.9,12,.482, -3.6,.7,26.8,11.6,.078, -2.1,69.4,16.7,11.9,.64, 1.8,36.3,29.4,12.8,-1.453, 11.6,89.1,14.5,12.1,.733, 15,63.4,26.9,13.5,-.855, 16.3,20.8,11.6,11.3,.014, 18.5,109.1,14.5,12.2,.011, 20.9,135,15.1,11.4,.554, 29.1,151.3,15.8,12.4,.355, 33.7,92.3,25.6,13.7,-1.471, 39.8,127.9,23,14.4,-1.206, 40.4,167.1,14.5,13,.675, 43,24.4,24.6,10.8,-.265, 50.1,178.1,13.6,12.5,.547, 50.9,204.1,13.2,12,-.118, 57.7,50.1,22.4,13.1,-1.293, 63.6,157.2,27.7,16,-.394, 63.9,79,21.9,13.9,1.431, 68.8,113.3,21.9,12.6,-1.043,
];
/** Huts over the water on both sides of their two jetties. */
// biome-ignore format: a table of coordinates
const HUTS = [
  -203.2,-116.9,13.1,12.8,-.89, -215.5,-146.3,14.1,12.5,.18, -202.3,-152.4,12.5,12.1,.22,
  -189.1,-123.1,13.2,12.1,.577, -188.5,-158.7,12.9,11.3,.165, -176.2,-129.6,12.7,12.5,.69, -175.6,-163.4,12.3,12,.16, -163.3,-134.2,12.7,11.9,.68, -163,-167.5,12.4,11.6,.16, -150.5,-139.5,12.6,11.8,.67, -150.2,-172,12.3,11.7,.16,
  -133.5,210.9,13.5,13.3,.857, -130.6,228.6,14.5,13.4,1.048, -116.1,201.2,13.8,13.2,-.08, -110.9,232.3,14.8,13.4,.429, -101.5,198.8,14,13.5,-.052, -96.4,230,14.7,13.9,.37, -87.1,196.6,14,13.6,-.031, -81.9,227.6,14.6,14.1,.407, -72.9,194.2,13.6,13.5,-.05, -67.9,225.1,14,13.2,.35,
];

const RED = paint("#963a2a", 0.05);
const EDGE = paint("#8a5a40", 0.08);
const SAND = "#dcbd90";
const house = {
  rooms: facade(SAND, "#4a4440", {
    pane: 4.6,
    storey: 3.5,
    band: 0.3,
    pier: 0.24,
    depth: 1.7,
  }),
  slab: paint("#e6cfa8", 0.1),
  roof: paint("#cdb897"),
};
const hut = facade("#d8b98c", "#4a3a30", {
  pane: 3.2,
  storey: 3.6,
  band: 0.3,
  pier: 0.34,
  depth: 0.5,
});

/** Hut with steep red tiles and a small second roof on the ridge. */
function villa(
  m: Model,
  [x, z, w, d, turn]: number[],
  y: number,
  high: number,
  wall: Finish = hut,
) {
  const p = plot(x, z, w - 2.2, d - 2.2, turn);
  m.solid(p, y, y + high, wall, EDGE);
  tiled(m, p, y + high, 1.5, 0.62, RED, EDGE, 3.4);
  m.solid(
    plot(x, z, Math.max(w * 0.42, 3), Math.max(d * 0.3, 2.4), turn),
    y + high + 2.6,
    y + high + 4,
    wall,
    EDGE,
  );
  tiled(
    m,
    plot(x, z, Math.max(w * 0.42, 3), Math.max(d * 0.3, 2.4), turn),
    y + high + 4,
    0.9,
    0.7,
    RED,
    EDGE,
  );
}

const rows = (flat: number[]) =>
  Array.from({ length: flat.length / 5 }, (_, i) =>
    flat.slice(i * 5, i * 5 + 5),
  );

function longHouse(p: Point[]) {
  const m = new Model(700);
  const high = 31.5;
  floors(m, p, 0, high, 3.5, house, 0.9);
  // Broad piers from the ground to the eaves.
  onWalls(p, 13, 12, (x, z, turn) =>
    m.box([x, 0, z], [2.4, high, 2.2], house.slab, turn),
  );
  tiled(m, p, high + 0.4, 1.8, 0.5, RED, house.roof, 3);
  plant(m, grow(p, -4), high + 3.4, 7, paint("#d8c8aa"));
  return m;
}

export function anantara() {
  const m = new Model(520);
  for (const v of rows(VILLAS)) villa(m, v, 0, v[2] > 19 ? 7.2 : 4.2);
  // Lobby and halls: broad roofs in two tiers.
  for (const [p, high] of [
    [LOBBY, 8.4],
    [HALLS[0], 6.6],
    [HALLS[1], 6.6],
  ] as [Point[], number][]) {
    m.solid(p, 0, high, hut, EDGE);
    tiled(m, p, high, 2.4, 0.55, RED, EDGE, 4.4);
    const upper = grow(p, -7);
    m.solid(upper, high + 3.6, high + 6, hut, EDGE);
    tiled(m, upper, high + 6, 1.6, 0.6, RED, EDGE);
  }
  // The spa lies under a round roof with a court in its middle.
  turned(
    m,
    [-27, 0, -92.5],
    [
      [23, 0],
      [23, 4.4],
    ],
    hut,
    28,
  );
  turned(
    m,
    [-27, 4.4, -92.5],
    [
      [25.4, -0.4],
      [25.4, 0],
      [16, 4.6],
      [11.5, 2.4],
      [11.5, 1.4],
    ],
    RED,
    28,
  );
  return m;
}

export function anantaraHuts() {
  const m = new Model(520);
  const deck = stone("#a3835f", 0.1);
  for (const v of rows(HUTS)) {
    const [x, z, w, d, turn] = v;
    m.box([x, 0.9, z], [w + 1.6, 0.35, d + 1.6], deck, turn);
    for (const [u, t] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const [a, b] = [(u * w) / 2.3, (t * d) / 2.3];
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      m.box([x + a * c + b * s, -5, z + b * c - a * s], [0.5, 6, 0.5], deck);
    }
    villa(m, v, 1.25, 3.4);
  }
  // Jetties between the two rows, with a landing at the end.
  for (const line of [
    [
      [-132, -157],
      [-203, -138],
    ],
    [
      [-46, 206],
      [-150, 221],
    ],
  ] as Point[][]) {
    const [a, b] = line;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    m.box(
      [(a[0] + b[0]) / 2, 0.95, (a[1] + b[1]) / 2],
      [l, 0.32, 2.6],
      deck,
      turn,
    );
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      m.box(
        [a[0] + (b[0] - a[0]) * t, -5, a[1] + (b[1] - a[1]) * t],
        [0.35, 6, 2.2],
        deck,
        turn,
      );
    }
  }
  return m;
}

// ----- Serenia Residences, clear of the drives between its houses -----

// biome-ignore format: a table of coordinates
const SERENIA = [
  ringOf([-96.9, -336.4, -100, -336.6, -121.8, -325.8, -123.2, -328.3, -165.8, -308.4, -162.9, -302.2, -156.9, -298.5, -158.9, -285.7, -118.6, -301, -92.8, -311.3, -95.7, -318.3, -93.2, -321.4, -96.2, -326, -97.7, -331]),
  ringOf([-38.9, -364.4, -42.4, -363.3, -57.8, -357.3, -60.6, -353.5, -54, -339.2, -57, -335, -57.3, -330, -58.2, -327, -44.1, -292.1, -35.3, -280.6, -18.6, -287.9, -32, -315.2, -27.1, -317.6, -31.9, -326.2, -22.5, -329, -34.3, -359.5]),
  ringOf([-145.5, -221.6, -86.2, -249.5, -83.7, -254.8, -79.5, -258.9, -84, -270.8, -92.9, -270.5, -95.7, -275.9, -115.9, -266.2, -120.7, -263.1, -157.3, -243.1, -149.9, -230.6]),
];

export function serenia() {
  const m = new Model(700);
  for (const p of SERENIA) waves(m, p, 9, 3.55, 0.45, "#35516d", "#b9c4cc");
  return m;
}

const site = (name: string, build: () => Model, [x, z]: Point): Site => ({
  name,
  at: [RESORT[0] + x, RESORT[1] + z],
  build: () => moved(build(), [x, z]),
});
export const anantaraSites: Site[] = [
  site("Anantara Residences North", () => longHouse(NORTH_HOUSE), [5, -185]),
  site("Anantara Residences South", () => longHouse(SOUTH_HOUSE), [105, 135]),
  site("Anantara The Palm Dubai Resort", anantara, [-20, 10]),
  site("Anantara over-water villas", anantaraHuts, [-120, 30]),
  site("Serenia Residences", serenia, [-95, -300]),
];
