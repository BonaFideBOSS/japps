// Foot of Millennium Place on Al Marsa Street: a forecourt with flagpoles between the
// glass of the bakery and a low white house, on whose roof stands a terrace in
// timber behind a printed board. After photographs from the street, December 2026.
import { fabric, facade, lamp, metal, paint, paved, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { clipped } from "./marsa-front";
import { before, hung, sheet } from "./marsa-kit";
import { EAST } from "./marsa-millennium";
import { near as close, type Street } from "./street-kit";
import { letters, picture } from "./street-signs";

/** Corners of the low house: at the street, then away from it. */
const FAR: Point = [-288.4, 766.4];
const BACK: Point = [-314.6, 743.6];

/** Width of the forecourt, set-back of the white wall, its height, top of the print. */
const [GAP, BACKED, WALL, PRINT] = [12.9, -0.82, 5.05, 6.75];
/** How far the forecourt reaches under the portal of the tower. */
const DEEP = 20;
const white = hung("#e1e3e4", 1.6, 1.24, 0.97, 0.1);
const timber = paint("#a8602c", 0.12);
const beam = paint("#6b3a22", 0.08);
const ink = paint("#17181a", 0.03);

/** Shapes on the printed board: middle, half width and height, lean, colour. */
type Blot = [number, number, number, number, number, string];
const FOOD: Blot[] = [
  [0.7, 0.75, 0.6, 0.5, 0.2, "#3f1f14"],
  [2, 0.95, 0.55, 0.42, 0.5, "#b2592d"],
  [2.45, 1.25, 0.32, 0.26, 0, "#8e2626"],
  [2.6, 0.85, 0.24, 0.2, 0.3, "#e6dccf"],
  [3.4, 0.6, 0.6, 0.48, -0.3, "#d9cbbb"],
  [3.5, 1.15, 0.5, 0.36, 0.2, "#8c4420"],
  [4.4, 0.85, 0.46, 0.62, 0.3, "#a34d22"],
  [4.42, 0.95, 0.24, 0.42, 0.2, "#ece3d6"],
  [5.35, 0.3, 0.55, 0.24, 0.15, "#e2c91d"],
  [5.95, 0.95, 0.46, 0.62, -0.2, "#d3d1da"],
  [5.75, 1.15, 0.15, 0.1, 0.2, "#17131a"],
  [6.12, 1.12, 0.15, 0.1, -0.1, "#17131a"],
  [6, 0.62, 0.16, 0.08, 0, "#a83a6c"],
];
const FLOWER: Blot[] = [
  [0.7, 1.2, 0.5, 0.3, 0.4, "#2c1a20"],
  [1.9, 0.62, 0.6, 0.42, 0.5, "#c23384"],
  [2.35, 0.85, 0.42, 0.34, -0.4, "#d8509c"],
  [1.6, 0.3, 0.4, 0.24, 0.2, "#96245f"],
];

/** Printed board: food on a dark ground, a face in white and yellow. */
function board(m: Street, l: number, flower = false) {
  m.box([l / 2, WALL, 0], [l, PRINT - WALL, 0.12], paint("#24130f", 0.12));
  const list = flower ? FLOWER : FOOD;
  const wide = flower ? 3 : 6.9;
  for (let from = 0; from + wide <= l + 0.3; from += wide)
    list.forEach(([x, y, w, h, lean, hue], k) => {
      const [c, s] = [Math.cos(lean), Math.sin(lean)];
      const rim = Array.from({ length: 12 }, (_, i): Vec => {
        const a = (i / 12) * Math.PI * 2;
        const [u, v] = [Math.cos(a) * w, Math.sin(a) * h];
        const up = Math.min(Math.max(y + u * s + v * c, 0.04), 1.66);
        return [from + x + u * c - v * s, WALL + up, 0.07 + k * 0.004];
      });
      const f = new Faces();
      for (let i = 1; i + 2 < 12; i += 2)
        f.quad(rim[0], rim[i], rim[i + 1], rim[i + 2]);
      f.into(m, paint(hue, 0.3));
    });
}

/** Fence of the terrace with posts and beams over it. */
function terrace(m: Street, l: number, screen: number) {
  m.box([l / 2, PRINT, -0.25], [l, 0.12, 0.3], beam);
  // Boards on edge, a dark screen at the left end.
  const slats = new Faces();
  for (let y = PRINT + 0.14; y < PRINT + 1.05; y += 0.15)
    slats.band(
      [
        [screen, -0.12],
        [l, -0.12],
      ],
      y,
      y + 0.125,
    );
  slats.into(m, timber);
  if (screen)
    m.box(
      [screen / 2 + 0.25, PRINT + 0.1, -0.12],
      [screen - 0.5, 1.45, 0.06],
      paint("#5c5d62", 0.05),
    );
  const n = Math.max(2, Math.round(l / 3.1));
  for (let i = 0; i <= n; i++)
    m.box([0.1 + (i * (l - 0.2)) / n, PRINT, -0.25], [0.16, 2.3, 0.16], timber);
  for (const [y, z] of [
    [PRINT + 2.05, -0.12],
    [PRINT + 2.25, -0.5],
    [PRINT + 1.62, -0.25],
  ])
    m.box([l / 2, y, z], [l, 0.16, 0.12], beam);
}

/** Green sign of the assembly point: four arrows to the middle. */
function assembly(m: Street) {
  m.box([0, -0.36, 0.01], [0.42, 0.5, 0.02], paint("#1f8f43", 0.2));
  const pale = paint("#f2f5f0", 0.25);
  close(m, () => {
    for (const [x, y] of [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      const c = 0;
      m.bar(
        [
          [x * 0.15, c + y * 0.15, 0.03],
          [x * 0.05, c + y * 0.05, 0.03],
        ],
        0.012,
        pale,
        4,
      );
      m.box(
        [x * 0.075, c + y * 0.045 - 0.008, 0.03],
        [0.06, 0.016, 0.01],
        pale,
      );
      m.box([x * 0.045, c + y * 0.075 - 0.03, 0.03], [0.016, 0.06, 0.01], pale);
    }
    for (const [x, h] of [
      [-0.04, 0.09],
      [0.04, 0.09],
      [0, 0.11],
    ])
      m.box([x, -0.05, 0.026], [0.028, h, 0.008], pale);
  });
  letters(m, "نقطة التجمع", [0, -0.21, 0.025], 0, {
    color: "#f2f5f0",
    high: 0.055,
    wide: 0.32,
  });
  letters(m, "Assembly point", [0, -0.3, 0.025], 0, {
    color: "#f2f5f0",
    high: 0.04,
    wide: 0.32,
  });
}

/** Flags on cream poles beside the white house. */
function flags(m: Street, turn: number) {
  const pole = paint("#dccfa6", 0.08);
  for (const [x, cloth] of [
    [8.6, "emirates"],
    [9.2, "white"],
    [9.8, "emirates"],
    [10.4, "white"],
  ] as const) {
    m.bar(
      [
        [x, 0, -1],
        [x, 7.6, -1],
      ],
      0.034,
      pole,
      8,
      0.026,
    );
    m.box([x, 0, -1], [0.26, 0.05, 0.26], pole);
    m.flag([x, 6.05, -1], 2.1, 1.4, cloth, 0.2, turn);
  }
}

/** The front on the street; x counts from the end of the bakery's glass. */
function street(m: Street, l: number, turn: number) {
  const z = BACKED;
  // Forecourt: polished slabs, dark glass at its back, the door beside it.
  m.box(
    [GAP / 2, -0.18, -DEEP / 2],
    [GAP, 0.2, DEEP],
    paved("#a3a6a4", 1.2, 0.6),
  );
  sheet(
    m,
    [0, GAP],
    [0.02, WALL],
    -DEEP + 0.05,
    facade("#26282b", "#33414a", {
      pane: 1.6,
      storey: 2.6,
      band: 0.03,
      pier: 0.05,
      depth: 0.04,
    }),
  );
  m.at(0.12, 0, -12.6, Math.PI / 2, () => {
    m.box([0, 0, 0.02], [5.2, 3, 0.08], paint("#1b1c1e"));
    m.box([0, 0.06, 0.05], [4.9, 2.8, 0.06], metal("#4d5c64", 0.1));
    for (const x of [-1.2, 0, 1.2])
      m.box([x, 0.06, 0.1], [0.06, 2.8, 0.04], metal("#c9ccce", 0.05));
    m.box([0, 3, 0.8], [6, 0.24, 1.7], ink);
    m.box([0, 2.98, 0.8], [5, 0.04, 1], lamp("#ffe6bd", 0.9));
  });
  flags(m, turn);
  // The white wall in panels, with a niche and doors cut into it.
  const holes: [number, number, number][] = [
    [14.2, 16.6, 2.5],
    [20.9, 22, 2.3],
    [22.6, 23.7, 2.3],
  ];
  let x = GAP;
  for (const [a, b, h] of [...holes, [l, l, 0] as [number, number, number]]) {
    if (a > x) m.box([(x + a) / 2, 0, z - 0.4], [a - x, WALL, 0.8], white);
    if (b > a) m.box([(a + b) / 2, h, z - 0.4], [b - a, WALL - h, 0.8], white);
    x = b;
  }
  // A seat in the niche, dark leaves in the doors.
  m.box([15.4, 0, z - 0.5], [2.4, 0.45, 0.5], white);
  for (const [a, b, h] of holes.slice(1))
    m.box([(a + b) / 2, 0, z - 0.7], [b - a, h, 0.08], paint("#2a2d31", 0.08));
  // Black plates that stand out from the wall; what they show cannot be read.
  for (const at of [13.05, 13.8, 14.6])
    m.box([at, 3.12, z + 0.14], [0.1, 1.3, 0.26], ink);
  for (let i = 0; i < 7; i++)
    m.box([13.4 + i * 0.17, 2.9, z + 0.05], [0.11, 0.22, 0.1], ink);
  m.box([16.95, 2.65, z + 0.1], [0.7, 0.75, 0.2], ink);
  m.box([23.4, 3.2, z + 0.12], [0.62, 1.05, 0.22], ink);
  m.at(23.4, 3.72, z + 0.25, 0, () =>
    picture(m, [0, 0, 0], 0, {
      w: 0.5,
      h: 0.85,
      seed: 5,
      colors: ["#101113", "#6d2f3a"],
      glow: 0.3,
    }),
  );
  // Flood lamp on the ground at the pillar.
  close(m, () => {
    m.box([13.6, 0, z + 0.22], [0.42, 0.06, 0.2], ink);
    m.box([13.6, 0.05, z + 0.2], [0.36, 0.1, 0.14], paint("#2b2d30"), 0, -0.5);
  });
  m.at(GAP - 0.005, 1.64, z - 0.48, -Math.PI / 2, () => assembly(m));
  m.at(0, 0, z + 0.02, 0, () => {
    m.at(GAP, 0, 0, 0, () => {
      board(m, l - GAP);
      terrace(m, l - GAP, 0);
    });
  });
  m.at(GAP, 0, z - 3, -Math.PI / 2, () => board(m, 3, true));
}

/** The end towards Yacht Bay Tower: a wide opening under the print. */
function end(m: Street, l: number) {
  const open: Point = [1, 14.6];
  const high = 3.85;
  const deep = 1.2;
  for (const [a, b] of [
    [0, open[0]],
    [open[1], l],
  ])
    m.box([(a + b) / 2, 0, -deep / 2], [b - a, WALL, deep], white);
  m.box(
    [(open[0] + open[1]) / 2, high, -deep / 2],
    [open[1] - open[0], WALL - high, deep],
    white,
  );
  sheet(
    m,
    open,
    [0, high],
    -deep + 0.02,
    facade("#1e2022", "#2c3942", {
      pane: 2.3,
      storey: high,
      band: 0.02,
      pier: 0.04,
      depth: 0.04,
    }),
  );
  m.box([5.4, 0, 0.1], [0.5, high, 0.4], paint("#e6e6e3", 0.1));
  board(m, l);
  terrace(m, l, 3);
  // Closed parasol, cooling machines and the plastered wall of the yard.
  m.bar(
    [
      [4.6, 0, 3.4],
      [4.6, 4.2, 3.4],
    ],
    0.035,
    metal("#c8cacb"),
    6,
  );
  m.bar(
    [
      [4.6, 1.1, 3.4],
      [4.6, 4.1, 3.4],
    ],
    0.34,
    fabric("#eceae4"),
    8,
    0.06,
  );
  for (const x of [1.4, 2.7])
    m.box([x, 0, 2.6], [1.05, 1.9, 0.9], metal("#d9dbda"));
  m.box([8.4, 0, 4.4], [13, 1.5, 0.2], paint("#c2b9a8", 0.05));
  clipped(
    m,
    [
      [4.4, 3.8],
      [8.6, 3.8],
    ],
    0.5,
    { wide: 0.8, high: 1.2, hue: "#5d7a35" },
  );
}

export function millenniumFoot(m: Street, near: (p: Point) => Point) {
  const [e, f, b] = [EAST, FAR, BACK].map(near);
  const u: Point = [f[0] - e[0], f[1] - e[1]];
  const l = Math.hypot(...u);
  const [ux, uz] = [u[0] / l, u[1] / l];
  // Outwards, to the street.
  const [ox, oz] = [-uz, ux];
  const at = (x: number, z: number): Point => [
    e[0] + ux * x + ox * z,
    e[1] + uz * x + oz * z,
  ];
  const depth = Math.hypot(b[0] - f[0], b[1] - f[1]);
  const [s, d] = [BACKED - 0.8, -depth];
  m.solid(
    [
      at(GAP, s),
      at(l - 1.2, s),
      at(l - 1.2, d),
      at(0.1, d),
      at(0.1, -DEEP),
      at(GAP, -DEEP),
    ],
    -0.2,
    PRINT - 0.3,
    white,
    paved("#8a6a4c", 1.4, 0.14),
  );
  const turn = Math.atan2(-uz, ux);
  before(m, e, f, (w) => street(m, w, turn));
  before(m, at(l, BACKED), b, (w) => end(m, w));
  // Pergola on the terrace, awnings under it.
  m.at(e[0], 0, e[1], turn, () => {
    for (const z of [-4, -8, -12, -16]) {
      m.box([18.8, PRINT + 2.1, z], [11.4, 0.16, 0.14], beam);
      for (const x of [13.3, 18.8, 24.2])
        m.box([x, PRINT - 0.3, z], [0.16, 2.5, 0.16], timber);
    }
    for (let x = 13.6; x <= 24.4; x += 1.35)
      m.box([x, PRINT + 2.26, -10], [0.08, 0.12, 13], beam);
  });
}
