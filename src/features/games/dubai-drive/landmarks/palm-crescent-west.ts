// The West Crescent of Palm Jumeirah from W Dubai to the Kingdom of Sheba: W, The
// Alef Residences, Raffles (built as Emerald Palace), Kempinski, TH8 and the three
// houses of Balqis Residence. Outlines are mapped (OpenStreetMap, December 2026);
// shapes and colours after a flight of 2022 or 2023 and dubai360 (2019). Nobody
// rebuilt them since; single windows and ornaments are a sketch.
import {
  type Finish,
  facade,
  grow,
  Model,
  paint,
  rect,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  domed,
  floors,
  gable,
  moved,
  onWalls,
  plant,
  ringOf,
  type Site,
  soffit,
  waves,
} from "./palm-coast-kit";

const { cos, PI, sin } = Math;
const WEST: Point = [-16560, 9000];

// ----- two palaces -----

interface Palace {
  wall: string;
  shell: string;
  long: number;
  deep: number;
  /** Steps of the front: half length and height, from the ends to the middle. */
  steps: Point[];
  /** Radius of the great dome over the middle. */
  crown: number;
  /** Outline at the foot where drives pass below the first floor. */
  foot?: Point[];
  /** Metres from the house to the outer columns of the porch, before the drive. */
  porch: number;
}

/** Square turret with an arched window on every side and an onion dome. */
const turret = (
  m: Model,
  x: number,
  z: number,
  y: number,
  r: number,
  wall: Finish,
  open: Finish,
  shell: Finish,
) => {
  const w = r * 2.3;
  m.box([x, y - 3, z], [w, r * 1.9 + 3, w], wall);
  m.box([x, y + r * 0.3, z], [w + 0.2, r * 1.2, w * 0.42], open);
  m.box([x, y + r * 0.3, z], [w * 0.42, r * 1.2, w + 0.2], open);
  m.box([x, y + r * 1.9, z], [w * 1.16, r * 0.24, w * 1.16], wall);
  domed(m, [x, y + r * 2.14, z], r, r * 0.35, r * 1.25, shell, wall, 0.16, 14);
};

/**
 * A long front in the manner of a European palace that climbs in steps to a great
 * dome over its middle, with a small dome on every step. +z looks at the beach.
 */
function palace(one: Palace) {
  const { wall, shell, long, deep, steps, crown, foot, porch } = one;
  const m = new Model(900);
  const plain = paint(wall, 0.16);
  const cap = paint(shell, 0.14);
  const roof = paint("#cfc3aa");
  const open = paint("#4a4a46");
  const rooms = facade(wall, "#4d5357", {
    pane: 4,
    storey: 3.6,
    band: 0.42,
    pier: 0.46,
    depth: 0.9,
  });
  const arcade = facade(wall, "#46423c", {
    pane: 5.2,
    storey: 5.4,
    band: 0.24,
    pier: 0.3,
    depth: 2,
  });
  m.solid(foot ?? rect(long + 6, deep + 7), 0, 5.4, arcade, roof);
  if (foot) soffit(m, rect(long + 7, deep + 8), 5.4, plain);
  m.solid(rect(long + 7, deep + 8), 5.4, 6.4, plain, roof);
  steps.forEach(([half, high], i) => {
    const d = deep - 1.6 + i * 1.2;
    const low = i ? steps[i - 1][1] : 5.4;
    m.solid(rect(half * 2, d), low - 0.2, high, rooms, roof);
    m.solid(rect(half * 2 + 1.2, d + 1.2), high, high + 1, plain, roof);
    m.fine = true;
    for (const s of [-1, 1])
      for (let x = -half + 2; x < half; x += 8)
        m.box([x, low, (s * d) / 2], [0.9, high - low, 1.1], plain);
    m.fine = false;
    for (const s of [-1, 1])
      for (const e of [-1, 1])
        turret(
          m,
          s * (half - 5),
          e * (d / 2 - 5),
          high + 1,
          3 + i * 0.35,
          plain,
          open,
          cap,
        );
  });
  const top = steps[steps.length - 1][1] + 1;
  m.solid(rect(crown * 3, crown * 2.8), top, top + 7, rooms, roof);
  m.solid(rect(crown * 3.2, crown * 3), top + 7, top + 8, plain, roof);
  domed(m, [0, top + 8, 0], crown, crown * 0.5, crown, cap, plain, 0.06, 28);
  for (const s of [-1, 1])
    for (const e of [-1, 1])
      turret(
        m,
        s * crown * 1.25,
        e * crown * 1.12,
        top + 8,
        crown * 0.3,
        plain,
        open,
        cap,
      );
  // Half-round salon towards the garden and a porch on columns at the road.
  m.solid(
    Array.from({ length: 13 }, (_, i): Point => {
      const a = (i / 12) * PI;
      return [cos(a) * 18, deep / 2 + sin(a) * 17];
    }),
    0,
    16.5,
    arcade,
    roof,
  );
  m.box([0, 7.2, -deep / 2 - 10], [34, 1.6, 18], plain);
  for (let i = 0; i < 6; i++)
    for (const z of [-3, -porch])
      m.box([-15 + i * 6, 0, -deep / 2 + z], [1.1, 7.2, 1.1], plain);
  return m;
}

/** Puts a palace on its plot: middle and turn. */
const placed = (p: Palace, turn: number) => () => {
  const g = palace(p).build();
  g.rotation.y = turn;
  return g;
};
const RAFFLES: Palace = {
  wall: "#e7d9bb",
  shell: "#e6dcc4",
  long: 204,
  deep: 44,
  steps: [
    [100, 17],
    [76, 23.5],
    [52, 29],
    [30, 33.5],
  ],
  crown: 10,
  foot: ringOf([
    -105, 25.5, 105, 25.5, 105, -25.5, -79.5, -25.5, -79.5, -23, -105, -21.6,
    -105, 9.4, -93.6, 15.4, -97.6, 22.8, -105, 19,
  ]),
  porch: 12.8,
};
const KEMPINSKI: Palace = {
  wall: "#e3d0a8",
  shell: "#e6d6b4",
  long: 236,
  deep: 42,
  steps: [
    [116, 16.5],
    [86, 23],
    [56, 28.5],
    [29, 32],
  ],
  crown: 9,
  porch: 16.8,
};

// ----- TH8 -----

// biome-ignore format: a table of coordinates
const TH8 = ringOf([-72.3, -190.3, -67.9, -189.7, -75.6, -131.1, -62.8, -134.2, -57.7, -130.2, -61.2, -125.6, -40.6, -112.3, -38.3, -115.9, -30, -110.6, -34.3, -104.1, -40.7, -108.5, -48.2, -97, -31.8, -86.6, -24.7, -97.6, -31.4, -102.2, -27, -109.1, 14.5, -79.1, 28.9, -78.6, 39.9, -71.4, 48.8, -80.1, 1, -113.2, -5.2, -103.7, -13.4, -106.7, -8.2, -114.7, -28, -123.6, -24.7, -128.7, -48.8, -144.3, -53.5, -137, -60.8, -141.7, -59.6, -149.9, -49.6, -148.6, -43.2, -196.8, -38.7, -196.2, -38.1, -200.3, -42.3, -200.8, -38.8, -227.2, -49.8, -228.6, -46.9, -238.7, -39.2, -240.3, -36.8, -232.2, -7.5, -238.1, 65.3, -262.8, 59.8, -281.6, 27.1, -272.1, 24.7, -280.2, 14.4, -277.2, 16.9, -268.5, 4.8, -265, 6.7, -258.3, 1, -256.7, -4.2, -258.6, -7.4, -269.6, 0.2, -271.8, -4.4, -287.3, -22.8, -282, -18.1, -266.3, -9, -266.3, -6.6, -257.9, -16.9, -251.7, -18.6, -257.5, -41.4, -250.9, -39.6, -245.1, -46.5, -243.1, -48.5, -250.2, -58.8, -252.8, -66.5, -198, -71, -198.7]);

/** TH8: a white roof on seven storeys of sea-green glass round a garden. */
export function th8() {
  const m = new Model(700);
  const pale = paint("#efeee9", 0.14);
  const look = {
    rooms: facade("#dfe3df", "#4d6f68", {
      pane: 3.9,
      storey: 3.5,
      band: 0.2,
      pier: 0.09,
      depth: 1.4,
    }),
    slab: pale,
    roof: paint("#e3e0d8"),
  };
  floors(m, TH8, 0, 24.5, 3.5, look, 1);
  m.solid(grow(TH8, 1.6), 25.4, 26.4, pale, look.roof);
  onWalls(TH8, 26, 20, (x, z, turn) =>
    m.box([x, 0, z], [4.6, 26, 1.2], pale, turn),
  );
  plant(m, TH8, 26.4, 16, paint("#cfccc4"));
  return m;
}

// ----- Balqis Residence -----

// biome-ignore format: a table of coordinates
const BALQIS = [
  ringOf([36.8, -350, 31.3, -364.4, 38.5, -360, 43.4, -361.7, 56, -387.1, 45.8, -398.1, 43.8, -394.8, 25.5, -401.7, 23.4, -398.3, 20.4, -400.1, 10.1, -383.3, 18.1, -371.8, 1.6, -342, 23.8, -330.5]),
  ringOf([34.6, -405, 55.7, -404.7, 52.2, -422.7, 54.9, -423.1, 55.9, -445, 50.9, -445.4, 51.4, -448.4, 65.3, -447.8, 66.6, -454.5, 70.3, -453.8, 69.3, -474.2, 60.2, -475.7, 60.9, -480.8, 54.8, -481.9, 63.2, -483.9, 70.4, -502, 67.8, -504.7, 71.7, -504.1, 76.4, -520.8, 67.1, -524.7, 39.1, -528.1, 38.6, -523.8, 35.2, -524.2, 33.7, -495.6, 27.6, -495.2, 18.8, -444.9, 25.6, -439.8, 25, -435.3, 21.7, -435.8, 15.8, -414.9, 35.2, -409.1]),
  ringOf([105.1, -569, 112.4, -577.7, 108.8, -580.6, 111, -583.3, 97.4, -591, 93.3, -586.1, 83.3, -594.3, 72.5, -581.3, 67.4, -566.9, 60.6, -572.4, 51.2, -561, 44.8, -542.1, 53.9, -530.5, 57.3, -534.7, 70.4, -527, 81.4, -538.6, 83.9, -536.6, 103.8, -560.3, 107.6, -567]),
];

/** Twelve storeys of cream bays with round gables, like the towers of a fort. */
export function balqis() {
  const m = new Model(800);
  const cream = "#e2cfa6";
  const plain = paint(cream, 0.14);
  const look = {
    rooms: facade(cream, "#5a5750", {
      pane: 3.8,
      storey: 3.45,
      band: 0.36,
      pier: 0.3,
      depth: 1.2,
    }),
    slab: plain,
    roof: paint("#cdbf9f"),
  };
  for (const p of BALQIS) {
    floors(m, p, 0, 38, 3.45, look, 0);
    onWalls(p, 12, 9, (x, z, turn, i, _n, k) => {
      const high = 38 + ((i * 2 + k) % 3) * 1.7;
      m.box([x, 0, z], [7.2, high, 3.4], look.rooms, turn);
      gable(
        m,
        x + sin(turn) * 1.7,
        z + cos(turn) * 1.7,
        high,
        turn,
        7.2,
        2.6,
        plain,
      );
      gable(
        m,
        x - sin(turn) * 1.4,
        z - cos(turn) * 1.4,
        high,
        turn,
        7.2,
        2.6,
        plain,
      );
    });
    m.solid(grow(p, -5), 38, 43, look.rooms, look.roof);
    plant(m, grow(p, -4), 43, 5, paint("#d0c4a8"));
  }
  return m;
}

// ----- The Alef Residences and W -----

// biome-ignore format: a table of coordinates
const ALEF = [
  ringOf([58.1, 896.5, 80.3, 959.6, 88.4, 962.7, 107.7, 937.1, 86.2, 889.2, 120.3, 813.8, 117.1, 806.3, 59.6, 747.7, 47.6, 717.2, 42.6, 714.6, 24.7, 719.7, 30.6, 749.8, 79, 812.7]),
  ringOf([59.9, 981.1, 72.4, 960.9, 47.3, 891.4, 67.2, 813.6, 5.7, 733.4, -8.4, 721.4, -25.6, 730.2, -28.1, 738.1, 41, 829.8, 25.6, 892.7, 54.4, 977.3]),
];
/** Two winding houses of broad planted terraces, five storeys high. */
export function alef() {
  const m = new Model(700);
  for (const p of ALEF) {
    waves(m, p, 5, 3.8, 0.25, "#3f4448", "#c9c4ba");
    m.solid(grow(p, 0.2), 21.8, 22.2, paint("#d8d2c6"), paint("#cbc4b6"));
  }
  m.fine = true;
  const green = paint("#62763f");
  for (const p of ALEF)
    for (let y = 3.8; y < 19; y += 3.8)
      onWalls(p, 11, 14, (x, z, turn, i) => {
        if ((i + Math.round(y)) % 2)
          m.box([x, y + 0.5, z], [5, 0.75, 3.9], green, turn);
      });
  m.fine = false;
  return m;
}

/** Mapped as well; its white parapets keep off the drives round the house. */
// biome-ignore format: a table of coordinates
const W_WINGS = ringOf([185, 916, 177.8, 898.2, 166.5, 882.4, 162.4, 882.7, 75.5, 1023.5, 84.8, 1045, 88.9, 1060, 91.9, 1077.9, 88.2, 1079.6, 95.9, 1101, 101.4, 1112, 107.3, 1117.2, 115.9, 1136.4, 137, 1138.8, 146.6, 1136.3, 164.2, 1136.3, 172.5, 1131, 177.4, 1118.9, 187.4, 1112.6, 220, 1112.7, 241.4, 1077.3, 238.5, 1072.5, 221.7, 1071.9, 221.7, 1069.1, 201.3, 1071.2, 201.1, 1076.2, 134.8, 1057.9, 126.5, 1039.4]);
/** W Dubai: two wings with dark glass under a folded white roof. */
export function wDubai() {
  const m = new Model(700);
  const pale = paint("#eceae5", 0.2);
  waves(m, W_WINGS, 5, 3.9, 0.35, "#2f373e", "#b8b9b8");
  // The roof is folded up and down along the edge.
  const p = grow(W_WINGS, 2.4);
  const lift = p.map((_, i) => 23.6 + (i % 2 ? 2.2 : 0));
  p.forEach((a, i) => {
    const j = (i + 1) % p.length;
    const b = p[j];
    m.sheet(
      1,
      1,
      (u, v): Vec => [
        a[0] + (b[0] - a[0]) * u,
        lift[i] + (lift[j] - lift[i]) * u - 1.3 * (1 - v),
        a[1] + (b[1] - a[1]) * u,
      ],
      pale,
    );
  });
  m.solid(grow(W_WINGS, -1), 22.4, 24, pale, paint("#dedbd3"));
  plant(m, grow(W_WINGS, -6), 24, 12);
  return m;
}

const site = (name: string, build: () => Model, [x, z]: Point): Site => ({
  name,
  at: [WEST[0] + x, WEST[1] + z],
  build: () => moved(build(), [x, z]),
});
export const westCrescent: Site[] = [
  site("W Dubai - The Palm", wDubai, [130, 1030]),
  site("The Alef Residences", alef, [48, 840]),
  {
    name: "Raffles The Palm Dubai",
    at: [WEST[0] - 47, WEST[1] + 567],
    build: placed(RAFFLES, -1.395 + PI),
  },
  {
    name: "Kempinski Hotel & Residences Palm Jumeirah",
    at: [WEST[0] - 78, WEST[1] + 322],
    build: placed(KEMPINSKI, -1.509 + PI),
  },
  site("TH8 Palm Dubai Beach Resort", th8, [-20, -180]),
  site("Balqis Residence", balqis, [50, -465]),
];
