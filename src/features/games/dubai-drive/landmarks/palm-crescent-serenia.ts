// The West Crescent of Palm Jumeirah where it is newest: the four towers of Serenia
// Living (finished in February 2026), Orla and SLS Residences, whose frames stand and
// are being clad, and Como Residences on the trunk, a wave of raw slabs with a slim
// tower growing out of it. State of December 2026: propsearch.ae and the shadows on
// the satellite picture of 13 December; plans are mapped or read off that picture.
import { every, facade, grow, ledges, Model, oval, paint, weave } from "./coat";
import { hammerhead } from "./jlt-corner-crane";
import type { Point } from "./kit";
import { moved, plant, pool, type Site, span, waves } from "./palm-coast-kit";
import { Street } from "./street-kit";
import { letters } from "./street-signs";

const at = (p: Point[], x: number, z: number): Point[] =>
  p.map(([u, v]) => [u + x, v + z]);

// ----- Serenia Living -----

const SERENIA: Point = [-16340, 8040];
/** Middle, half width and depth, turn and height of the four towers. */
const TOWERS: [number, number, number, number, number, number][] = [
  [-1.3, 72.4, 24.6, 14.4, -0.42, 51],
  [-56.3, 35.5, 28.6, 14.6, 1.66, 68],
  [-28.7, -37.3, 24.4, 14.4, 1.67, 62],
  [49.1, -11, 24.4, 14.4, 1.67, 45],
];
export function sereniaLiving() {
  const m = new Model(1100);
  const stone = "#d8d1c4";
  const pale = paint(stone, 0.2);
  const flat = paint("#d2ccbf");
  const storey = 3.5;
  const rooms = facade(stone, "#40535e", {
    pane: 3.1,
    storey,
    band: 0.26,
    pier: 0.05,
    depth: 1.6,
  });
  const lobby = facade("#cfc7b8", "#38474f", {
    pane: 4.4,
    storey: 5.6,
    band: 0.14,
    pier: 0.08,
    depth: 1.4,
  });
  for (const [x, z, a, b, turn, high] of TOWERS) {
    const p = at(oval(a, b, 28, turn, 6), x, z);
    m.solid(grow(p, -1), 0, 5.6, lobby, flat);
    m.solid(p, 5.6, high - 4, rooms, flat);
    ledges(m, () => p, every(5.6, high - 5, storey), 1.3, 0.55, pale);
    // The top storey stands back under a flat roof that reaches far out.
    m.solid(grow(p, -2.6), high - 4, high, lobby, flat);
    m.solid(grow(p, 1.7), high, high + 0.9, pale, flat);
    plant(m, grow(p, -2), high + 0.9, 4);
  }
  pool(m, at(oval(14, 32, 26, -0.38, 2.4), 72, 46), 0.35);
  pool(m, at(oval(5, 9, 16, 0.4), 22, 26), 0.35);
  return m;
}

// ----- Orla and SLS: clad half way, behind white hoardings -----

const HOARD = paint("#e8e8e4", 0.2);
/** Hoarding 3 m high along the edges of a plot, except those in `open`. */
const hoarding = (m: Model, plot: Point[], open: number[] = []) =>
  plot.forEach((a, i) => {
    if (open.includes(i)) return;
    const { l, turn, x, z } = span(a, plot[(i + 1) % plot.length]);
    m.box([x, 0, z], [l, 3, 0.16], HOARD, turn);
  });

const ORLA: Point = [-16385, 8205];
const ORLA_PLOT: Point[] = [
  [-76, -101],
  [92, -30],
  [43, 99],
  [-128, 34],
];
export function orla() {
  const m = new Street(1000);
  m.solid(
    at(oval(64, 45, 28, -0.4, 3), 0, 0),
    0,
    5.4,
    facade("#d9d6ce", "#30383d", {
      pane: 5,
      storey: 5.4,
      band: 0.18,
      pier: 0.1,
      depth: 1.2,
    }),
    paint("#cfcac0"),
  );
  for (const [x, z, a, b, turn, n] of [
    [-33, -33, 27, 16, 0.55, 14],
    [12, -11, 27, 15.5, -0.5, 14],
    [-18, 16, 24, 15, -0.2, 12],
    [40, 17, 20, 14, 0.4, 10],
  ])
    m.at(0, 0, 0, 0, () =>
      waves(
        m,
        at(oval(a, b, 26, turn, 2.6), x, z),
        n,
        4.2,
        0.8,
        "#2b343a",
        "#8f9494",
      ),
    );
  const green = paint("#7fa38c");
  hammerhead(m, {
    at: [-2, 0, -44],
    high: 82,
    heading: 60,
    jib: 48,
    mast: green,
    arm: HOARD,
  });
  hammerhead(m, {
    at: [22, 0, 38],
    high: 70,
    heading: 200,
    jib: 42,
    mast: green,
    arm: HOARD,
  });
  hoarding(m, ORLA_PLOT, [1]);
  // Name on the hoarding along the road.
  const [a, b] = [ORLA_PLOT[3], ORLA_PLOT[0]];
  const { turn, l } = span(a, b);
  const face = turn + Math.PI;
  for (const t of [0.2, 0.55, 0.88]) {
    const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const n: Point = [Math.sin(face) * 0.1, Math.cos(face) * 0.1];
    letters(m, l > 60 ? "ORLA" : "", [x + n[0], 1.9, z + n[1]], face, {
      high: 0.7,
      space: 0.3,
      color: "#2f3436",
      font: "light",
    });
    letters(
      m,
      "DORCHESTER COLLECTION, DUBAI",
      [x + n[0], 1.05, z + n[1]],
      face,
      {
        high: 0.24,
        space: 0.15,
        color: "#2f3436",
      },
    );
  }
  return m;
}

const SLS: Point = [-16335, 10205];
const SLS_PLOT: Point[] = [
  [-87, -13],
  [61, -98],
  [96, -31],
  [58, 5],
  [27, 28],
  [-46, 69],
];
export function slsResidences() {
  const m = new Model(1000);
  const p = at(oval(50, 23, 32, 0.52, 3), 2, -6);
  waves(m, p, 11, 4, 0.5, "#39434a", "#a7a9a6");
  // Dark net on scaffolding round the lower half.
  m.solid(
    grow(p, 3.2),
    0,
    23,
    weave("#4a4f4d", "#33383a", 2.1),
    paint("#6f726f"),
  );
  m.solid(grow(p, 0.4), 22.9, 23.1, paint("#b7b4ab"), paint("#b7b4ab"));
  const red = paint("#b7493c");
  hammerhead(m, {
    at: [-30, 0, -28],
    high: 66,
    heading: 110,
    jib: 44,
    mast: red,
    arm: HOARD,
  });
  hammerhead(m, {
    at: [44, 0, 22],
    high: 60,
    heading: 300,
    jib: 40,
    mast: red,
    arm: HOARD,
  });
  hoarding(m, SLS_PLOT, [2]);
  return m;
}

// ----- Como Residences on the trunk -----

const COMO: Point = [-13005, 9519];
const COMO_PLOT: Point[] = [
  [-101, -42],
  [56, 90],
  [66, 90],
  [99, 48],
  [100, 39],
  [-51, -85],
  [-67, -89],
];
export function comoResidences() {
  const m = new Street(1200);
  const raw = paint("#aaa69c");
  const dark = facade("#8f8b82", "#3a3a38", {
    pane: 5.5,
    storey: 3.75,
    band: 0.08,
    pier: 0.12,
    depth: 2.6,
  });
  const edge = paint("#a33c33");
  // Twelve storeys of slabs whose rims swing in and out like waves.
  for (let i = 1; i <= 12; i++) {
    const y = i * 3.75;
    const ring = oval(54, 20, 44, -0.692, 2.8).map(([u, v], k): Point => {
      const swing = 1 + 0.035 * Math.sin(k * 0.86 + i * 0.55);
      return [u * swing + 42, v * swing + 36];
    });
    if (i < 12) m.solid(grow(ring, -2.2), y - 3.4, y - 0.35, dark, raw);
    m.solid(ring, y - 0.35, y, raw, raw);
    if (i > 9) {
      m.fine = true;
      m.tower(
        [
          { y, p: ring },
          { y: y + 1.1, p: ring },
        ],
        edge,
        null,
      );
      m.fine = false;
    }
  }
  // The slim tower: a core with slabs round it, bare at the top.
  const core = at(oval(8, 6, 16, -0.692, 6), 16, 8);
  m.solid(core, 41, 139, raw, raw);
  const slab = at(oval(17, 11, 28, -0.692, 3), 16, 8);
  for (let y = 48.6; y < 131; y += 3.7) {
    m.solid(slab, y - 0.3, y, raw, raw);
    if (y < 120) m.solid(grow(slab, -1.6), y, y + 3.4, dark, raw);
  }
  m.solid(grow(slab, 0.6), 121, 131, weave("#c65b42", "#8d8a83", 2.4), raw);
  const red = paint("#b7493c");
  hammerhead(m, {
    at: [2, 0, 22],
    high: 158,
    heading: 80,
    jib: 52,
    mast: HOARD,
    arm: HOARD,
  });
  hammerhead(m, {
    at: [74, 0, 40],
    high: 74,
    heading: 250,
    jib: 46,
    mast: red,
    arm: HOARD,
  });
  // Teal boards round the plot, with the name towards the road.
  const teal = paint("#1f5560", 0.25);
  COMO_PLOT.forEach((a, i) => {
    const b = COMO_PLOT[(i + 1) % COMO_PLOT.length];
    const { l, turn, x, z } = span(a, b);
    m.box([x, 0, z], [l, 3.6, 0.16], teal, turn);
    if (l < 100) return;
    // Outwards is away from the middle of the plot.
    const [nx, nz] = [Math.sin(turn), Math.cos(turn)];
    const s = nx * x + nz * z > 0 ? 1 : -1;
    for (const t of [0.15, 0.4, 0.65, 0.9])
      letters(
        m,
        t === 0.4 || t === 0.9
          ? "LUXURY LIVING IN THE HEART OF PALM JUMEIRAH"
          : "COMO RESIDENCES",
        [
          a[0] + (b[0] - a[0]) * t + nx * s * 0.1,
          2,
          a[1] + (b[1] - a[1]) * t + nz * s * 0.1,
        ],
        s > 0 ? turn : turn + Math.PI,
        {
          high: t === 0.4 || t === 0.9 ? 0.34 : 0.8,
          color: "#eef2f0",
          space: 0.12,
          font: "light",
        },
      );
  });
  return m;
}

/** New villas on the plot between Six Senses and Grandeur: white, nobody named them. */
const VILLAS: Point = [-15640, 10790];
export function crescentVillas() {
  const m = new Model(700);
  const white = facade("#dedad1", "#47545b", {
    pane: 3.6,
    storey: 3.5,
    band: 0.3,
    pier: 0.34,
    depth: 0.7,
  });
  const pale = paint("#e6e2d9", 0.12);
  const flat = paint("#dcd7cc");
  // Rows from the beach to the road: first and last villa, how many.
  const rows: [Point, Point, number][] = [
    [[-94, -118], [175, -8], 13],
    [[-140, -50], [108, 42], 12],
    [[-152, -6], [70, 94], 11],
    [[-140, 18], [82, 124], 11],
  ];
  rows.forEach(([a, b, n], r) => {
    const { turn } = span(a, b);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      m.at(x, 0, z, turn, () => {
        const k = (i + r) % 3;
        m.solid(
          [
            [-6.5, -9],
            [6.5, -9],
            [6.5, 9],
            [-6.5, 9],
          ],
          0,
          7.4,
          white,
          flat,
        );
        m.box([k - 1, 7.4, 1 - k * 2], [8.6, 3.4, 9], white);
        m.box([k - 1, 10.8, 1 - k * 2], [9.4, 0.35, 9.8], pale);
        m.box([0, 7.4, -8.8], [13.2, 1, 0.3], pale);
        m.box([-3.4, 0, r % 2 ? 10.6 : -10.6], [5.6, 3.3, 3.4], pale);
      });
    }
  });
  return m;
}

const site = (name: string, [x, z]: Point, build: () => Model): Site => ({
  name,
  at: [x, z],
  build: () => moved(build(), [0, 0]),
});
export const newestCrescent: Site[] = [
  site("Serenia Living", SERENIA, sereniaLiving),
  site("Orla, Dorchester Collection", ORLA, orla),
  site("SLS Residences The Palm", SLS, slsResidences),
  site("Villas on the West Crescent", VILLAS, crescentVillas),
  site("Como Residences", COMO, comoResidences),
];
