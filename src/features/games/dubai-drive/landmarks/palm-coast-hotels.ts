// The hotels along the south-western side of the trunk of Palm Jumeirah: Hilton and
// Marriott, the three houses of Fairmont, Seven Palm with NH Collection, the twins
// Andaz and Dukes, and the smaller blocks between them. Outlines are mapped
// (OpenStreetMap, December 2026), looks after street pictures (KartaView, May 2022
// to February 2023). All of them are open and unchanged in December 2026.
import * as THREE from "three";
import {
  type Finish,
  facade,
  grow,
  lamp,
  Model,
  paint,
  tile,
  turned,
  weave,
} from "./coat";
import type { Point } from "./kit";
import {
  boxOn,
  floors,
  gable,
  moved,
  onWalls,
  plant,
  plot,
  ringOf,
  type Site,
  span,
  wound,
} from "./palm-coast-kit";
import { Street } from "./street-kit";
import { letters } from "./street-signs";

const TRUNK: Point = [-12900, 10000];

// ----- Hilton and Marriott: white stone, tall windows, a podium in brown stone -----

const HILTON = ringOf([
  -1.7, 65.3, -53.1, 130.1, -21.7, 153, 4.1, 118.1, 87.5, 186.3, 59.1, 219.5,
  86.9, 240.2, 139, 180.7,
]);
const MARRIOTT = ringOf([
  -146.7, -50.5, -200.8, 14.1, -172.5, 34.9, -145.2, -1.7, -72, 56.3, -102,
  89.4, -72.9, 114.2, -18.3, 55.1,
]);

function stoneHotel(ring: Point[], high: number, words: string) {
  const m = new Street(900);
  const white = "#d9d4c9";
  const stone = paint(white, 0.2);
  const roof = paint("#cfc9bd");
  const rooms = facade(white, "#2d5862", {
    pane: 3.5,
    storey: 3.55,
    band: 0.33,
    pier: 0.32,
    depth: 0.45,
  });
  /** Windows two storeys high beside the lattice of the gables. */
  const tall = facade(white, "#2a5560", {
    pane: 2.2,
    storey: 7.1,
    band: 0.15,
    pier: 0.24,
    depth: 0.4,
  });
  const lattice = weave("#dcd8cd", "#bdb7aa", 1.1, 0.1);
  const brown = facade("#4c423b", "#25343a", {
    pane: 5.4,
    storey: 11,
    band: 0.2,
    pier: 0.34,
    depth: 0.9,
  });
  const dark = tile("#22363f", 0.1);
  const rail = tile("#8fc4c0", 0.05);
  m.solid(ring, 0, high, rooms, roof);
  m.solid(grow(ring, 0.35), high - 0.6, high + 1, stone, roof);
  const line = lamp("#ffe2b4", 0.9);
  /** Gable with a lattice in its middle and a column of windows on either side. */
  const front = (a: Point, b: Point, at: number, w = 13) => {
    const box = boxOn(m, a, b);
    box(at, w, stone, 1.7, 0, high + 2.2);
    box(at, w * 0.34, lattice, 1.85, 12, high - 4.6);
    for (const s of [-1, 1]) {
      box(at + s * w * 0.31, 2.2, tall, 1.85, 12, high - 4.6);
      // Lines of light run up both edges at night.
      box(at + s * (w / 2 - 0.35), 0.16, line, 1.82, 12, high + 1.6);
    }
    box(at + w / 2 + 1.4, 2.4, dark, 0.25, 11, high - 0.7);
  };
  const road: [Point, Point] = [ring[0], ring[7]];
  const { l } = span(...road);
  const gables = [7, 0.27 * l, 0.5 * l, 0.73 * l, l - 7];
  for (const at of gables) front(...road, at);
  // Podium between the gables, with terraces behind glass on top.
  const box = boxOn(m, ...road);
  for (let i = 0; i < 4; i++) {
    const [u0, u1] = [gables[i] + 6.5, gables[i + 1] - 6.5];
    const [at, w] = [(u0 + u1) / 2, u1 - u0];
    box(at, w, brown, 7.5, 0, 11.2);
    box(at, w + 0.3, paint("#574b43", 0.2), 7.9, 11.2, 12);
    m.fine = true;
    box(at, w - 0.6, rail, 7.5, 12, 13.1);
    box(at, w - 0.7, roof, 7.42, 12, 12.02);
    m.fine = false;
  }
  // Drive and flat canopy before the middle.
  box(l / 2, 26, paint("#4c423b", 0.4), 17, 5.6, 6.8);
  for (let i = 1; i < 7; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    const long = span(a, b).l;
    if (long > 60)
      for (const t of [0.18, 0.5, 0.82]) front(b, a, long * (1 - t));
    else if (long > 38) front(b, a, long / 2, 15);
  }
  m.solid(grow(ring, -5.5), high, high + 3.8, rooms, roof);
  plant(m, grow(ring, -4), high + 3.8, 12);
  // The name stands on the last gable, below its edge.
  const { turn } = span(...road);
  const [x, z] = [0, 1].map(
    (k) => road[1][k] + ((road[0][k] - road[1][k]) * 7) / l,
  );
  const [nx, nz] = [Math.sin(turn + Math.PI), Math.cos(turn + Math.PI)];
  letters(
    m,
    words,
    [x + nx * 1.72, high - 2.2, z + nz * 1.72],
    turn + Math.PI,
    {
      high: 1.5,
      wide: 10.4,
      color: "#3b4045",
      font: words === "Hilton" ? "roman" : "sans",
      deep: 0.12,
      light: "back",
    },
  );
  return m;
}

// ----- Fairmont The Palm and its residences: tan plaster with arcades -----

// biome-ignore format: a table of coordinates
const FAIRMONT = [
  ringOf([-366.5, -230.5, -455.3, -305.1, -480.4, -275.6, -414.8, -220.4, -446.2, -183.5, -451, -187.5, -464.8, -171.2, -436.8, -147.7]),
  ringOf([-561.2, -418.8, -572.5, -407.1, -597.8, -427.8, -639.2, -377, -572.3, -321.2, -564.2, -310.9, -563.4, -299.4, -558, -308.8, -521.2, -277.1, -464.7, -342.6, -509.3, -380.2, -539.9, -342.6, -586.2, -379.9, -557.8, -416]),
  ringOf([-689.2, -486.4, -752, -409.6, -728.8, -390.8, -713.6, -409.3, -718, -412.8, -688.7, -449, -641.5, -410.9, -643.9, -408, -638.4, -403.3, -617.8, -428.5]),
];
const TAN = "#b39d81";

/** Square turret with battlements that ends a row of arcades. */
const fort = (m: Model, x: number, z: number, y: number, turn: number) => {
  const wall = paint(TAN, 0.2);
  m.box([x, y - 3, z], [9, 10, 9], wall, turn);
  m.box([x, y + 7, z], [10, 0.7, 10], wall, turn);
  m.at(x, y + 7.7, z, turn, () => {
    for (const s of [-1, 1])
      for (let i = -2; i <= 2; i++) {
        m.box([i * 2, 0, s * 4.4], [1.1, 1.2, 0.6], wall);
        m.box([s * 4.4, 0, i * 2], [0.6, 1.2, 1.1], wall);
      }
    m.box([0, 0, 0], [3.4, 3.4, 3.4], wall);
    for (const t of [0, Math.PI / 2]) {
      gable(m, 0, 0, 3.4, t, 3.4, 1.5, wall, 3.4);
      m.box([0, 0.7, 0], [1.3, 1.9, 3.6], paint("#4b443c", 0.3), t);
    }
  });
};

function arcades(ring: Point[], high: number, top: boolean) {
  const m = new Model(900);
  const wall = paint(TAN, 0.14);
  const flat = paint("#bfad93");
  const windows = facade(TAN, "#2f6a68", {
    pane: 3.7,
    storey: 3.8,
    band: 0.42,
    pier: 0.46,
    depth: 0.4,
  });
  const loggia = facade(TAN, "#3c342d", {
    pane: 3.5,
    storey: 3.8,
    band: 0.24,
    pier: 0.2,
    depth: 1.9,
  });
  m.solid(
    grow(ring, 2.4),
    0,
    8.4,
    facade(TAN, "#4a4138", {
      pane: 5,
      storey: 8.4,
      band: 0.26,
      pier: 0.34,
      depth: 1.8,
    }),
    flat,
  );
  m.solid(grow(ring, 2.8), 8.4, 9.3, wall, flat);
  m.solid(ring, 9.3, high, windows, flat);
  m.solid(grow(ring, 0.5), high, high + 1.1, wall, flat);
  onWalls(ring, 11.5, 14, (x, z, turn, i, n, k) => {
    // Three loggias side by side under round arches, a storey higher or lower.
    const h = high + ((i + k) % 3 === 0 ? 3.8 : (i + k) % 3 === 1 ? 0 : -3.8);
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    m.box([x, 0, z], [7.6, h, 3.8], loggia, turn);
    m.box([x, h, z], [8, 2.6, 4], wall, turn);
    for (const u of [-1.75, 1.75])
      gable(
        m,
        x + u * c + 2.02 * s,
        z - u * s + 2.02 * c,
        h - 0.7,
        turn,
        2.7,
        1.5,
        paint("#574b40", 0.35),
        0.06,
      );
    m.fine = true;
    if (i % 2 === 0 && n > 1) {
      // Pergola of dark wood on the terrace above.
      const wood = paint("#57413a");
      for (const e of [-2.6, 2.6])
        m.box([x + e * c, h + 2.6, z - e * s], [0.3, 2.6, 0.3], wood, turn);
      m.box([x, h + 5.2, z], [7, 0.22, 4.2], wood, turn);
    }
    m.fine = false;
  });
  m.solid(grow(ring, -5), high, high + 4.4, windows, flat);
  plant(m, grow(ring, -4), high + 4.4, 7, paint("#b7a68e"));
  const p = wound(ring);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const { l, turn, x, z } = span(a, b);
    if (l > 70 && (top || i % 2 === 0)) {
      const [nx, nz] = [Math.sin(turn + Math.PI), Math.cos(turn + Math.PI)];
      fort(m, x - nx * 4, z - nz * 4, high + 4, turn);
    }
  });
  return m;
}

export function fairmont() {
  return arcades(FAIRMONT[1], 56, true);
}

// ----- Seven Palm with NH Collection -----

const SEVEN = ringOf([
  -762.4, -502.6, -718.9, -553.3, -734.6, -565.7, -775, -519.5, -782.4, -528.9,
  -808.4, -547.2, -779.8, -599.4, -795.9, -610.5, -830.8, -553.9, -856.3,
  -560.3, -869.5, -536, -827.5, -526.6, -817, -521.6, -795.6, -503.3, -770.1,
  -466.9, -746.9, -480.2,
]);

/** Slanted screens of white slats between the balconies, a triangle each. */
function screens(
  m: Model,
  ring: Point[],
  y0: number,
  y1: number,
  storey: number,
) {
  const at: number[] = [];
  onWalls(ring, 3.6, 16, (x, z, turn) => {
    const [nx, nz] = [Math.sin(turn), Math.cos(turn)];
    for (let y = y0; y < y1 - 1; y += storey) {
      const a = [x - nx * 0.1, y + 0.15, z - nz * 0.1];
      const b = [x + nx * 1.35, y + 0.15, z + nz * 1.35];
      const c = [x - nx * 0.1, y + storey - 0.3, z - nz * 0.1];
      at.push(...a, ...b, ...c, ...a, ...c, ...b);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.computeVertexNormals();
  m.add(g, paint("#c9cbc8", 0.1));
}

export function sevenPalm() {
  const m = new Model(900);
  const pale = paint("#e2e3df", 0.16);
  const look = {
    rooms: facade("#dfe1de", "#1f4c52", {
      pane: 3.6,
      storey: 3.55,
      band: 0.16,
      pier: 0.05,
      depth: 1.4,
    }),
    slab: pale,
    roof: paint("#cfd0cc"),
  };
  const glass = facade("#3d4a55", "#163a5a", {
    pane: 1.7,
    storey: 3.55,
    band: 0.08,
    pier: 0.06,
    depth: 0.1,
  });
  m.solid(SEVEN, 0, 8, glass, look.roof);
  floors(m, SEVEN, 8, 50.6, 3.55, look, 1.2);
  screens(m, grow(SEVEN, 0.1), 22.2, 47, 3.55);
  // Grey piers and shafts of blue glass at the heads of the two wings.
  onWalls(SEVEN, 60, 15, (x, z, turn, _i, _n, k) => {
    if (k % 3 === 0)
      m.box([x, 0, z], [4.2, 52.4, 2.8], paint("#6b7076", 0.1), turn);
    if (k % 3 === 1) m.box([x, 0, z], [6.4, 51.4, 2.6], glass, turn);
  });
  m.solid(grow(SEVEN, -4.6), 50.6, 54.6, glass, look.roof);
  m.solid(grow(SEVEN, -3.4), 54.6, 55.3, pale, look.roof);
  plant(m, SEVEN, 55.3, 8);
  return m;
}

// ----- Andaz and Dukes -----

const TWINS = [
  ringOf([
    -586.1, -951, -574.7, -964.9, -578.6, -968.1, -594.4, -972.3, -630.2,
    -929.3, -623.3, -917.3, -617.9, -912.7, -606.9, -925.6, -594.1, -914.8,
    -605.3, -901.6, -600.4, -897.5, -592.9, -896.2, -556.6, -938.2, -556.7,
    -948.7, -560.8, -952, -571.5, -939.1,
  ]),
  ringOf([
    -914.3, -566.6, -910.5, -563.2, -898.4, -576.5, -884.3, -563.9, -895.7,
    -551.5, -891.8, -548, -877.7, -546.5, -841.4, -588.5, -847.3, -598.5,
    -852.2, -602.8, -863.6, -589.7, -876.3, -600.7, -865.1, -613.5, -870.4,
    -618.1, -883.4, -623.2, -920.8, -581.6,
  ]),
];
export function twin(ring: Point[], words: string) {
  const m = new Street(900);
  const white = "#d6d2c8";
  const [high, storey] = [66, 3.85];
  const grid = facade(white, "#272d34", {
    pane: 3.3,
    storey,
    band: 0.34,
    pier: 0.26,
    depth: 0.7,
  });
  const dark = facade("#8b8c8b", "#20262d", {
    pane: 5.4,
    storey,
    band: 0.28,
    pier: 0.08,
    depth: 1.7,
  });
  const band = facade(white, "#232b36", {
    pane: 2.1,
    storey,
    band: 0.34,
    pier: 0.05,
    depth: 0.15,
  });
  const pale = paint("#dedad0", 0.16);
  const maroon = paint("#54302b", 0.08);
  const roof = paint("#c6c2b8");
  m.solid(ring, 0, high, grid, roof);
  m.solid(grow(ring, 0.4), high - 0.4, high + 1, pale, roof);
  onWalls(ring, 40, 14, (x, z, turn, _i, _n, k) => {
    const { l } = span(ring[0], ring[1]);
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const long = Math.max(l, 14);
    // Dark balconies in the middle, a maroon strip on each side of them.
    m.box([x, 7, z], [11, high - 10, 0.9], dark, turn);
    for (const e of [-1, 1])
      m.box(
        [x + e * 7 * c, 4, z - e * 7 * s],
        [2.6, high + 3, 1.7],
        maroon,
        turn,
      );
    if (k === 0 || long > 60) m.box([x, high, z], [9, 4, 6], grid, turn);
  });
  // Round bays of white bands and dark glass at the blunt corners.
  const p = wound(ring);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const { l, x, z } = span(a, b);
    if (l < 7 || l > 13) return;
    turned(
      m,
      [x, 0, z],
      [
        [4.6, 0],
        [4.6, high + 1.5],
      ],
      band,
      16,
    );
    turned(
      m,
      [x, high + 1.5, z],
      [
        [5, 0],
        [5, 0.9],
        [0.05, 0.95],
      ],
      pale,
      16,
    );
  });
  m.solid(grow(ring, -6), high, high + 7.7, band, roof);
  m.solid(grow(ring, -5), high + 7.7, high + 8.6, pale, roof);
  plant(m, grow(ring, -5), high + 8.6, 4);
  if (words)
    onWalls(ring, 60, 40, (x, z, turn) => {
      const n: Point = [Math.sin(turn), Math.cos(turn)];
      m.box(
        [x + n[0] * 0.5, high - 5, z + n[1] * 0.5],
        [12, 4.4, 2.2],
        pale,
        turn,
      );
      letters(m, words, [x + n[0] * 1.62, high - 2.8, z + n[1] * 1.62], turn, {
        high: 1.7,
        space: 0.25,
        color: "#2c2f33",
        font: "light",
        deep: 0.1,
        light: "back",
      });
    });
  return m;
}

// ----- the smaller blocks before the bridge over the park -----

const AZURO = [
  ringOf([-143, -77.3, -205.4, -132.4, -246.3, -84.6, -179.3, -30.3]),
  ringOf([-198.1, -7.3, -219.7, -24.7, -244.5, 5.7, -222.8, 23.2]),
  ringOf([-230.4, -30.4, -257.3, -53.5, -280.9, -26.2, -253.9, -3.2]),
];
const TUMBI = ringOf([
  -220.4, -144.3, -256.7, -171.7, -295.4, -125, -261.2, -96.5,
]);
const DECK = [
  ringOf([-269.7, -166.9, -294.2, -186, -310.5, -165.3, -285.9, -146.2]),
  ringOf([-344.6, -132.3, -375.7, -96.9, -352.2, -76.4, -321, -111.9]),
];
const ADAGIO = ringOf([
  -357.6, -181.7, -340.5, -170, -320.8, -202, -340.7, -218.5, -366.9, -200.8,
  -364.2, -194, -348.9, -200.3, -346.6, -198.5,
]);
const RADISSON = ringOf([
  -434.8, -136.3, -392.8, -102.4, -344, -159.6, -385.3, -194.4,
]);

/** Boxes of balconies that stand out on every second floor, column by column. */
const drawers = (
  m: Model,
  ring: Point[],
  [y0, y1, storey]: [number, number, number],
  [step, w, tall, deep]: [number, number, number, number],
  finish: Finish,
  floor: Finish,
) =>
  onWalls(ring, step, 12, (x, z, turn, i) => {
    const [nx, nz] = [Math.sin(turn), Math.cos(turn)];
    for (let y = y0 + (i % 2) * storey; y < y1 - 2; y += storey * 2) {
      const at = deep / 2;
      m.box([x + nx * at, y, z + nz * at], [w, tall, deep], finish, turn);
      m.box(
        [x + nx * at, y - 0.3, z + nz * at],
        [w + 0.2, 0.3, deep + 0.1],
        floor,
        turn,
      );
    }
  });

export function smallHotels() {
  const m = new Model(800);
  const pale = paint("#dedcd5", 0.14);
  const roof = paint("#c9c5bb");
  // Flats in brown panels and cream frames.
  const brown = facade("#594740", "#2b2f33", {
    pane: 4.2,
    storey: 3.45,
    band: 0.3,
    pier: 0.4,
    depth: 1.2,
  });
  const frame = facade("#cdbd98", "#2f353a", {
    pane: 4.4,
    storey: 3.45,
    band: 0.24,
    pier: 0.16,
    depth: 1.5,
  });
  for (const p of AZURO) {
    m.solid(p, 0, 31.4, brown, roof);
    onWalls(p, 15, 14, (x, z, turn) =>
      m.box([x, 0, z], [8.8, 33, 1.8], frame, turn),
    );
    m.solid(grow(p, 0.3), 31.4, 32.4, pale, roof);
    m.solid(grow(p, -4), 32.4, 35.6, frame, roof);
    plant(m, p, 35.6, 5);
  }
  // Tumbi: white panels, balconies in boxes of perforated sheet.
  const white = facade("#dbd8d1", "#23282c", {
    pane: 4.6,
    storey: 3.5,
    band: 0.34,
    pier: 0.6,
    depth: 0.25,
  });
  m.solid(TUMBI, 0, 33, white, roof);
  drawers(
    m,
    TUMBI,
    [4.2, 33, 3.5],
    [4.6, 3, 1.5, 1.5],
    paint("#e6e4de", 0.1),
    pale,
  );
  m.solid(grow(TUMBI, 0.2), 33, 34.2, pale, roof);
  m.solid(
    grow(TUMBI, -5),
    34.2,
    37.6,
    facade("#3b4146", "#27343d", {
      pane: 2.4,
      storey: 3.4,
      band: 0.1,
      pier: 0.06,
    }),
    roof,
  );
  // Dark glass between white slabs that swing in and out.
  const glass = facade("#4c5459", "#27343c", {
    pane: 2.4,
    storey: 3.45,
    band: 0.1,
    pier: 0.05,
    depth: 0.2,
  });
  for (const p of DECK) {
    m.solid(p, 0, 34.5, glass, roof);
    for (let i = 1; i <= 10; i++) {
      const out = i % 2 ? 1.9 : 0.9;
      m.solid(grow(p, out), i * 3.45 - 0.35, i * 3.45, pale, pale);
    }
    m.solid(grow(p, -3), 34.5, 38, glass, roof);
    m.solid(grow(p, -2), 38, 38.5, pale, roof);
    plant(m, p, 38.5, 4);
  }
  // Adagio: tan plaster, shafts of blue glass and blue balconies out of step.
  const shafts = facade("#c4ab8b", "#3f7fa6", {
    pane: 5.1,
    storey: 3.45,
    band: 0.1,
    pier: 0.5,
    depth: 0.3,
  });
  m.solid(ADAGIO, 0, 41.4, shafts, roof);
  drawers(
    m,
    ADAGIO,
    [4, 41, 3.45],
    [5.1, 3.6, 1.15, 1.6],
    tile("#33627c", 0.05),
    paint("#3b4348"),
  );
  m.solid(grow(ADAGIO, 0.3), 41.4, 42.5, paint("#c4ab8b", 0.12), roof);
  plant(m, ADAGIO, 42.5, 4);
  // Radisson: pale grey slabs, a ribbon of windows between them.
  const ribbon = facade("#c3c4c1", "#44545c", {
    pane: 4,
    storey: 3.45,
    band: 0.26,
    pier: 0.3,
    depth: 0.5,
  });
  m.solid(
    RADISSON,
    0,
    9.6,
    facade("#b9b6ae", "#2d383f", {
      pane: 5,
      storey: 4.8,
      band: 0.2,
      pier: 0.12,
      depth: 0.6,
    }),
    roof,
  );
  const tower = plot(-397, -154, 60, 21, 0.865);
  const wing = plot(-378, -131, 21, 44, 0.865);
  for (const p of [tower, wing]) {
    m.solid(p, 9.6, 44.8, ribbon, roof);
    m.solid(grow(p, 0.3), 44.8, 46, pale, roof);
    plant(m, p, 46, 5);
  }
  return m;
}

const near = (name: string, build: () => Model, [x, z]: Point): Site => ({
  name,
  at: [TRUNK[0] + x, TRUNK[1] + z],
  build: () => moved(build(), [x, z]),
});
export const palmHotels: Site[] = [
  near(
    "Hilton Dubai Palm Jumeirah",
    () => stoneHotel(HILTON, 58, "Hilton"),
    [43, 150],
  ),
  near(
    "Marriott Resort Palm Jumeirah",
    () => stoneHotel(MARRIOTT, 55, "MARRIOTT"),
    [-104, 27],
  ),
  near("Hotels at Al Ittihad Park", smallHotels, [-300, -110]),
  near(
    "Fairmont Residences South",
    () => arcades(FAIRMONT[0], 45, false),
    [-425, -230],
  ),
  near("Fairmont The Palm", fairmont, [-552, -347]),
  near(
    "Fairmont Residences North",
    () => arcades(FAIRMONT[2], 45, false),
    [-686, -438],
  ),
  near("Seven Palm and NH Collection", sevenPalm, [-792, -536]),
  near("Andaz Dubai The Palm", () => twin(TWINS[0], "ANDAZ"), [-593, -935]),
  near("Dukes The Palm", () => twin(TWINS[1], ""), [-882, -584]),
];
