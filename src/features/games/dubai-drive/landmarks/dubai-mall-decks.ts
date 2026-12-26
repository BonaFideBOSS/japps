// West end of the Dubai Mall on the lake: six decks of restaurants that sweep
// round a glass bow and through a hollow. The lower two run on below a glass box
// in a white frame, which stands over shops with a high ceiling.

import { chance } from "./big-east-kit";
import {
  fabric,
  facade,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import {
  EVEN,
  greens,
  OCHRE,
  PANES,
  RAIL,
  RIM,
  SHADE,
  shade,
} from "./dubai-mall-parts";
import type { Point } from "./kit";
import {
  between,
  curtain,
  flat,
  panel,
  placedRich,
  plane,
  pool,
  quads,
  shine,
  slab,
  Way,
} from "./lake-kit";
import { ribs } from "./marina-walk-skin";
import type { Street } from "./street-kit";
import { type LetterLook, letters } from "./street-signs";

/** Glass front as mapped: round the bow, through the hollow, along the box. */
const FRONT = new Way([
  [98, 35],
  [103, 42],
  [109, 48],
  [117, 52],
  [126, 54],
  [138, 54],
  [146, 51],
  [154, 44],
  [160, 36],
  [165, 27],
  [170, 22],
  [176, 19.6],
  [182, 19],
  [189.3, 20.4],
  [196, 24.9],
  [201, 29.4],
  [206.1, 33.7],
  [213.1, 38.2],
  [221.9, 42.2],
  [228.3, 44.6],
]);
/** Where the box begins and ends along it. */
const [BOX0, BOX1] = [118.6, FRONT.l - 0.6];

/** Height of the first deck, from one to the next, and how far each stands out. */
const [FIRST, STEP] = [8.1, 5.85];
const REACH = [7.4, 7, 6.4, 5.7, 4.8, 3.6];
const ENDS = [BOX1 - 2.5, BOX1 - 12, 112, 111, 110, 108];
const FOOT = 0.8;

const CROWN = louvres("#dba372", 3, 0.5);
const DARK = ribs("#6d6f70", 0.5, "#4d4f50");
const FRAME = metal("#d5dadd", 0.16);
const AWNING = fabric("#dccbb0", 0.3);
const CREAM = fabric("#efe8da", 0.3);
const DECK = paint("#8d8378", 0.3);
/** Blue-green glass; at night a room here and there is lit behind it. */
const TEAL = facade("#33474c", "#2b7682", {
  pane: 1.7,
  storey: 2.92,
  band: 0.03,
  pier: 0.045,
  depth: 0.05,
});

/** White line of light along an edge, seen from the lake. */
function line(m: Model, path: Point[], y: number, h = 0.1, glow = 1) {
  const corners: Vec[] = [];
  for (let i = 1; i < path.length; i++) {
    const [p, q] = [path[i - 1], path[i]];
    corners.push(
      [p[0], y, p[1]],
      [q[0], y, q[1]],
      [q[0], y + h, q[1]],
      [p[0], y + h, p[1]],
    );
  }
  shine(m, corners, "#fff6e4", glow);
}

/** How far deck `k` stands out at `u`: round at the west, drawn in at the end. */
function reach(k: number, u: number) {
  const end = ENDS[k];
  const start = Math.min(u / 8, 1);
  const stop = Math.min(Math.max((end - u) / (k < 2 ? 9 : 22), 0) + 0.3, 1);
  const wide =
    k === 0
      ? REACH[0] + 2 * Math.min(Math.max((u - BOX0) / 14, 0), 1)
      : REACH[k];
  return (
    0.4 + (wide - 0.4) * Math.sin((start * Math.PI) / 2) ** 0.5 * stop ** 0.6
  );
}

/** Six decks of light metal, their dark undersides, glass and rails. */
function decks(m: Street) {
  const w = FRONT;
  REACH.forEach((_, k) => {
    const y = FIRST + k * STEP;
    const under = k ? y - STEP + 0.6 : FOOT;
    const end = ENDS[k];
    const edge = (e: number) => w.beside((u) => reach(k, u) + e, 0, end);
    curtain(m, w.beside(0.2, 0, end), under, y, TEAL, under);
    between(m, w.beside(-1.4, 0, end), edge(0), y + 0.6, k < 5 ? DECK : RIM);
    between(m, w.beside(-1.4, 0, end), edge(-0.35), y, SHADE, true);
    // The edge leans back below: two bands of light metal.
    const [top, low] = [edge(0), edge(-0.35)];
    const lip: Vec[] = [];
    for (let i = 1; i < top.length; i++)
      lip.push(
        [low[i - 1][0], y, low[i - 1][1]],
        [low[i][0], y, low[i][1]],
        [top[i][0], y + 0.24, top[i][1]],
        [top[i - 1][0], y + 0.24, top[i - 1][1]],
      );
    quads(
      m,
      lip,
      lip.map(([x, , z]): Point => [x, z]),
      RIM,
    );
    curtain(m, top, y + 0.24, y + 0.6, RIM);
    const tip: Point[] = [w.at(end, reach(k, end)), w.at(end, 0.2)];
    curtain(m, tip, y, y + 0.6, RIM);
    line(m, edge(-0.12), y + 0.06, 0.19);
    if (k < 5) {
      curtain(m, edge(-0.3), y + 0.6, y + 1.7, RAIL, y + 1.6);
      curtain(
        m,
        tip.map(([x, z]): Point => [x, z]),
        y + 0.6,
        y + 1.7,
        RAIL,
        y + 1.6,
      );
    }
    // Lamps throw warm pools on the ceiling beside the glass.
    m.fine = true;
    for (let u = 5 + (k % 2) * 2; u < end - 4; u += 5.2) {
      const [x, z] = w.at(u, 1.5 + reach(k, u) * 0.25);
      pool(m, [x, y, z], 1.5, "#ffd9a8", k ? 0.65 : 0.5);
    }
    m.fine = false;
    // Warm sheen of all those lamps for the view from across the water.
    const corners: Vec[] = [];
    const a = w.beside(0.3, 0, end, 5);
    const b = w.beside((u) => reach(k, u) * 0.85, 0, end, 5);
    for (let i = 1; i < a.length; i++)
      corners.push(
        [a[i - 1][0], y - 0.03, a[i - 1][1]],
        [a[i][0], y - 0.03, a[i][1]],
        [b[i][0], y - 0.03, b[i][1]],
        [b[i - 1][0], y - 0.03, b[i - 1][1]],
      );
    shine(m, corners, "#f0c08c", 0.2, [0, -1, 0]);
  });
  const y2 = FIRST + STEP + 0.6;
  // Awnings that slant out at the bow, parasols and shrubs on the lower decks.
  for (let i = 0; i < 9; i++) {
    const f = w.face(16 + i * 3.3, 19 + i * 3.3, 0.5);
    flat(
      m,
      [
        f.at(0, y2 + 2.5, 5),
        f.at(f.l, y2 + 2.5, 5),
        f.at(f.l, y2 + 3.8, 2),
        f.at(0, y2 + 3.8, 2),
      ],
      AWNING,
    );
  }
  for (const [u0, u1, d, y, n] of [
    [18, 40, 4.6, FIRST + 0.6, 5],
    [70, 90, 4.4, FIRST + 0.6, 5],
    [62, 88, 4, FIRST + STEP + 0.6, 5],
    [30, 50, 3.8, FIRST + STEP * 3 + 0.6, 4],
  ])
    for (let i = 0; i < n; i++) {
      const u = u0 + ((i + 0.5) / n) * (u1 - u0);
      const [x, z] = w.at(u, d);
      shade(m, [x, y, z], 1.5, u, CREAM);
    }
  greens(m, w, [64, 118], 5.9, FIRST + 0.6, 1.9, 1.5);
  greens(m, w, [20, 60], 6.2, FIRST + 0.6, 4.4);
  greens(m, w, [120, 152], 7.6, FIRST + 0.6, 2.6, 0.9);
  greens(m, w, [14, 106], 5.6, FIRST + STEP + 0.6, 3.4);
  greens(m, w, [20, 104], 5, FIRST + STEP * 2 + 0.6, 4.6, 0.8);
  // Round columns under the first deck.
  for (let u = 8; u < ENDS[0] - 2; u += 7.6) {
    const [x, z] = w.at(u, reach(0, u) * 0.62);
    m.bar(
      [
        [x, FOOT, z],
        [x, FIRST, z],
      ],
      u > BOX0 ? 0.42 : 0.3,
      RIM,
      10,
    );
  }
  crown(m);
  // Ribbed dark wall that rises over the hollow and comes down beside the box.
  const top = FIRST + STEP * 5 + 0.6;
  const from = 58;
  const rise = (i: number) => top + 3.9 + i * 0.07;
  const to = BOX0 - 0.4;
  curtain(m, w.beside(0.6, from, to, 2), top, rise, DARK);
  between(
    m,
    w.beside(-9, from, to, 4),
    w.beside(0.6, from, to, 4),
    top + 3.6,
    SHADE,
  );
  curtain(
    m,
    w.beside((u) => 0.6 + Math.max(u - 104, 0) * 0.24, 104, to, 2),
    FIRST + STEP * 2 + 5,
    top + 0.2,
    DARK,
  );
  for (let y = FIRST + STEP * 2; y < top; y += STEP)
    curtain(
      m,
      w.beside(0.35, 104, to, 2),
      y - STEP + 0.6,
      y + 0.6,
      TEAL,
      y - STEP,
    );
}

/** Round tower of ochre panels with small upright windows on the bow. */
function crown(m: Model) {
  const y0 = FIRST + STEP * 5 + 0.6;
  const y1 = y0 + 6.8;
  const [cx, cz, r] = [126, 25, 24];
  const ring = Array.from({ length: 41 }, (_, i): Point => {
    const a = -(i / 40) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  });
  curtain(m, ring, y0, y1, CROWN);
  m.plate({ y: y1 - 0.5, p: ring.slice(0, -1) }, SHADE);
  for (let i = 0; i < 15; i++) {
    const a = 0.02 + (i / 14) * 3.1;
    const [x, z] = [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
    m.box([x, y0 + 2, z], [1, 3.1, 0.24], PANES, Math.PI / 2 - a);
  }
}

/** Glass box in a white frame, 41 m wide, with a sports shop in it. */
function box(m: Street) {
  const w = FRONT;
  const [y0, y1] = [17.3, 34.2];
  const out = 2.6;
  const [a, b] = [BOX0 + 2.4, BOX1 - 2.2];
  const [g0, g1] = [y0 + 2.7, y1 - 3];
  const f = (d: number, u0 = BOX0, u1 = BOX1) => w.beside(d, u0, u1, 1.7);
  curtain(m, f(out), y0, g0, FRAME);
  curtain(m, f(out), g1, y1, FRAME);
  curtain(m, f(out, BOX0, a), g0, g1, FRAME);
  curtain(m, f(out, b, BOX1), g0, g1, FRAME);
  between(m, f(-3), f(out), y1, RIM);
  between(m, f(-3), f(out), y0, SHADE, true);
  between(m, f(out - 1, a, b), f(out, a, b), g0, FRAME);
  between(m, f(out - 1, a, b), f(out, a, b), g1, FRAME, true);
  curtain(m, [w.at(BOX0, -3), w.at(BOX0, out)], y0, y1, FRAME);
  curtain(m, [w.at(BOX1, out), w.at(BOX1, -3)], y0, y1, FRAME);
  // Two floors: by night the upper one shines yellow, the lower one white.
  const mid = g0 + (g1 - g0) * 0.6;
  const grid = facade("#c4cccd", "#39707a", {
    pane: 1.65,
    storey: 3.1,
    band: 0.02,
    pier: 0.03,
    depth: 0.03,
  });
  curtain(m, f(out - 1, a, b), g0, g1, grid, g0);
  curtain(m, f(out - 0.94, a, b), mid - 0.3, mid + 0.3, RIM);
  const sign = (a + b) / 2 - 1;
  rooms(m, w, [a, b], out - 0.96, [mid + 0.4, g1], "#ffd98a", 0.26);
  // The glass round the tick stays dark, so that it stands out.
  rooms(m, w, [a, b], out - 0.96, [g0, mid - 0.4], "#e8f0ff", 0.13, [
    sign - 6,
    sign + 6,
  ]);
  tick(m, w, sign, (g0 + mid) / 2 + 0.9, out - 0.6);
  // Wall of ochre below it, behind the two decks.
  curtain(m, f(0.25, BOX0, BOX1), FIRST + STEP, y0, OCHRE);
  // Bright slot where the decks end against the dark wall.
  const s = w.face(BOX0 - 2.6, BOX0 - 0.2, 3.5);
  slab(m, s, [0, s.l, 15.4, 24, -0.1, 0.02], lamp("#f4f5f2", 0.35));
  // The corner beyond: two floors of glass with plain ochre over them.
  const corner: Point[] = [
    [228.3, 44.6],
    [236.4, 46.6],
    [247.4, 31.7],
  ];
  for (let i = 1; i < 3; i++) {
    const c = plane(corner[i - 1], corner[i]);
    const h = FIRST + STEP;
    curtain(m, [corner[i - 1], corner[i]], FOOT, h, TEAL, 1.2);
    panel(m, c, [0, c.l, h, 36], 0, OCHRE);
    slab(m, c, [0, c.l, 36, 36.4, -0.8, 0.12], EVEN);
    if (i === 2) {
      slab(m, c, [6.4, 7.9, 19.4, 34.8, 0.02, 0.12], RIM);
      panel(m, c, [6.7, 7.6, 19.8, 34.2], 0.14, PANES);
    }
  }
}
/** Lit panes behind the glass, each of its own brightness and some of them dark. */
function rooms(
  m: Model,
  w: Way,
  [u0, u1]: Point,
  d: number,
  [y0, y1]: Point,
  hex: string,
  glow: number,
  dim?: Point,
) {
  const [wide, high] = [3.3, 3.1];
  const [n, rows] = [(u1 - u0) / wide, (y1 - y0) / high].map(Math.round);
  const [du, dy] = [(u1 - u0) / n, (y1 - y0) / rows];
  for (let k = 0; k < n; k++)
    for (let r = 0; r < rows; r++) {
      const u = u0 + k * du;
      const luck = chance(k * 3.7 + y0, r * 9.1);
      if (luck < 0.14) continue;
      const near = dim && u + du > dim[0] && u < dim[1];
      const field = sheet(w, [u + 0.12, u + du - 0.12], d, [
        y0 + r * dy + 0.14,
        y0 + (r + 1) * dy - 0.3,
      ]);
      shine(m, field, hex, glow * (0.35 + 0.65 * luck) * (near ? 0.25 : 1));
    }
}

/** Upright field that follows the line from u0 to u1. */
function sheet(w: Way, [u0, u1]: Point, d: number, [y0, y1]: Point) {
  const path = w.beside(d, u0, u1, 1.7);
  const corners: Vec[] = [];
  for (let i = 1; i < path.length; i++) {
    const [p, q] = [path[i - 1], path[i]];
    corners.push(
      [p[0], y0, p[1]],
      [q[0], y0, q[1]],
      [q[0], y1, q[1]],
      [p[0], y1, p[1]],
    );
  }
  return corners;
}

/** A plain tick, seven metres long, white and lit. */
function tick(m: Model, w: Way, u: number, y: number, d: number) {
  const at = (s: number, h: number): Vec => {
    const [x, z] = w.at(u + s, d);
    return [x, y + h, z];
  };
  const shape: [Point, Point][] = [
    [
      [-3.1, -0.2],
      [-3.1, -0.2],
    ],
    [
      [-2.6, -1.25],
      [-2.2, -0.35],
    ],
    [
      [-1.6, -1.5],
      [-1.4, -0.62],
    ],
    [
      [0, -0.95],
      [0, -0.2],
    ],
    [
      [2, 0.1],
      [2, 0.55],
    ],
    [
      [4, 1.35],
      [4, 1.42],
    ],
  ];
  const corners = shape.slice(1).flatMap(([low, high], i) => {
    const [l0, h0] = shape[i];
    return [at(...l0), at(...low), at(...high), at(...h0)];
  });
  quads(
    m,
    corners,
    corners.map(([x, h]): Point => [x, h]),
    lamp("#f6f8fa", 1),
  );
}

/** Names over the glass: words, floor, place along the front, look. */
const WHITE: LetterLook = { high: 0.62, color: "#f7f8f6", light: "front" };
const NAMES: [string, number, number, LetterLook?][] = [
  ["blume", 5, 32, { font: "round" }],
  ["DOORS", 5, 75.6, { font: "serif" }],
  ["DOORS", 5, 93.9, { font: "serif" }],
  ["HuQQA", 4, 22],
  ["HuQQA", 4, 48],
  ["LOGMA", 4, 75.4, { weight: 700 }],
  ["GRAN CAFFÈ", 4, 94.4, { font: "serif" }],
  ["OPSO", 3, 30, { space: 0.2 }],
  ["NOVIKOV", 3, 64, { font: "deco", space: 0.15 }],
  ["L'ETO", 3, 96, { font: "serif", space: 0.1 }],
  ["Somewhere", 2, 73.6, { font: "script" }],
  ["BABEL", 2, 34, { font: "deco" }],
  ["TROVE", 1, 24, { font: "deco" }],
  ["la maison ani", 1, 52, { font: "hand", high: 0.7 }],
  ["GIA", 1, 77.1, { font: "serif" }],
  ["BURBERRY", 1, 96.3, { high: 0.7, weight: 700 }],
  ["VERSACE", 1, 131, { color: "#e9c877", high: 0.6, weight: 700 }],
  ["VERSACE", 1, 143.5, { color: "#e9c877", high: 0.6, weight: 700 }],
  ["BALENCIAGA", 1, 155, { high: 0.72, weight: 700 }],
  ["DIN TAI FUNG 鼎泰豐", 0, 38, { high: 0.8 }],
  ["KATA", 0, 58, { font: "serif", high: 0.7, space: 0.15 }],
  ["HURRICANE'S GRILL", 0, 90.3, { font: "serif", high: 0.6 }],
  ["VAPIANO", 0, 100.7, { high: 0.55, space: 0.1 }],
  ["KFC", 0, 137, { high: 0.95, weight: 900, italic: true }],
  ["Pizza Hut", 0, 153, { high: 0.95, font: "hand", weight: 800 }],
];

function names(m: Street) {
  const w = FRONT;
  for (const [words, floor, u, look] of NAMES) {
    const f = w.face(u - 1.5, u + 1.5, 0.32);
    const y = floor ? FIRST + (floor - 1) * STEP + 0.6 + 3.7 : 5.5;
    letters(m, words, f.at(f.l / 2, y, 0.04), f.turn, { ...WHITE, ...look });
  }
  // The owner's name on the dark wall, a metre below its upper edge.
  const f = w.face(70.4, 83.4, 1.7);
  letters(m, "EMAAR", f.at(f.l / 2, FIRST + STEP * 5 + 2.4, 0), f.turn, {
    high: 2.9,
    wide: 12.2,
    font: "roman",
    color: "#e9e2c4",
    light: "front",
    deep: 0.16,
  });
}

export const DECKS_AT: Point = [170, 40];
export const mallDecks = () =>
  placedRich(DECKS_AT, 130, (m) => {
    decks(m);
    box(m);
    names(m);
  });
