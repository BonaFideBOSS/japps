// Ground floor of KG Tower below the deck: the supermarket behind steel columns
// with its boards, prints on the curved windows, black stone steps with white
// lines. Same frame as the tower, see kg-kit.ts; measured on photographs from the
// street, December 2026.
import { type Finish, facade, lamp, paint, paved, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import { column } from "./kg-deck";
import { at, count, inset, polish, Skin, soft } from "./kg-kit";
import type { Point } from "./kit";
import { ROOMS, roomPane } from "./shop-front";
import { pane, pool, type Street } from "./street-kit";
import { board, letters } from "./street-signs";

const path = (list: Point[]) => list.map(([u, v]) => at(u, v));
const GRANITE = paved("#26282b", 1.1, 0.6);
/** Polished black tiles that mirror the street, thin joints between them. */
const TILES = facade("#0a0b0c", "#0e0f11", {
  pane: 0.6,
  storey: 0.48,
  band: 0.012,
  pier: 0.01,
  depth: 0,
});
const BLACK = paint("#1b1c1e", 0.05);
const SLATE = paint("#4d5359", 0.3);
const RED = "#c81e2a";
const YELLOW = "#f2c811";
const WHITE = "#f4f4f2";
const FLOOR = 0.46;

/** Along the straight front from the round end to the lobby, and inwards. */
export const front = (s: number, d: number): Point =>
  at(-0.5 + 0.9185 * s + 0.395 * d, 20.07 + 0.395 * s - 0.9185 * d);
/** Turn of things that look to the street along the straight front. */
export const FRONT_TURN = Math.PI + 0.406;

/** Foot of the round end, and the windows that stand back above it. */
const PLINTH = soft(
  path([
    [-0.51, 18.57],
    [-1.94, 17.36],
    [-2.83, 16.76],
    [-3.67, 15.65],
    [-4.69, 14.01],
    [-5.46, 12.09],
    [-5.86, 11.08],
    [-5.95, 9.5],
    [-6, 7.3],
    [-5.83, 5.73],
    [-5.42, 3.41],
  ]),
  3,
);
const GLASS = inset(PLINTH, 0.35);
/** Beyond the plinth the wall bends on to the corner at the lane. */
export const BEND = path([
  [-5.07, 3.36],
  [-4.95, 2.42],
  [-4.2, 1.35],
  [-2.9, -0.15],
  [-1.1, -2.05],
  [1.5, -3.4],
  [4.5, -4.85],
]);

type Track = (s: number, out?: number) => [Point, number];
/** A place s metres along a line of corners, `out` before it, and its turn. */
function track(line: Point[]): Track & { long: number } {
  const far = [0];
  for (let i = 1; i < line.length; i++)
    far.push(
      far[i - 1] +
        Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]),
    );
  const place = (s: number, out = 0): [Point, number] => {
    let i = 1;
    while (i < far.length - 1 && s > far[i]) i++;
    const [a, b] = [line[i - 1], line[i]];
    const l = far[i] - far[i - 1];
    const t = (s - far[i - 1]) / l;
    const [x, z] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return [
      [a[0] + (b[0] - a[0]) * t - z * out, a[1] + (b[1] - a[1]) * t + x * out],
      Math.atan2(-z, x),
    ];
  };
  return Object.assign(place, { long: far[far.length - 1] });
}
const along = track(GLASS);

/** A flat print on curved windows: corners as metres along and height. */
function print(m: Street, corners: Point[], hex: string, out = 0.02) {
  const f = new Faces();
  const [a, b, c, d] = corners;
  const mix = (p: Point, q: Point, t: number): Point => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
  ];
  const n = 6;
  for (const i of count(0, n - 1)) {
    const [lo, hi] = [i / n, (i + 1) / n];
    const put = ([s, y]: Point): Vec => {
      const [[x, z]] = along(s, out);
      return [x, y, z];
    };
    f.quad(
      put(mix(a, b, lo)),
      put(mix(a, b, hi)),
      put(mix(d, c, hi)),
      put(mix(d, c, lo)),
    );
  }
  f.into(m, paint(hex, 0.4));
}

/** Widths of capitals against their height, to set words round a bend. */
const WIDTHS: Record<string, number> = {
  A: 0.74,
  B: 0.68,
  C: 0.66,
  E: 0.58,
  F: 0.55,
  H: 0.76,
  L: 0.55,
  P: 0.66,
  R: 0.7,
  S: 0.62,
  T: 0.62,
  W: 1.02,
  Y: 0.7,
  ".": 0.34,
  " ": 0.32,
};
/** Capitals one by one along a line, spread evenly from s0 to s1. */
function bent(
  m: Street,
  way: Track,
  words: string,
  [s0, s1]: Point,
  y: number,
  high: number,
  color: string,
  { out = 0.03, lit = false } = {},
) {
  const wide = [...words].map((c) => WIDTHS[c] ?? 0.66);
  const k = (s1 - s0) / wide.reduce((a, b) => a + b);
  let s = s0;
  [...words].forEach((c, i) => {
    const [[x, z], turn] = way(s + (wide[i] * k) / 2, out);
    s += wide[i] * k;
    if (c === " ") return;
    letters(m, c, [x, y, z], turn, {
      high,
      color,
      weight: 800,
      light: lit ? "front" : "none",
      deep: lit ? 0.05 : 0,
    });
  });
}

/** Red square of the shop: V, I, a yellow tick and A, as wide as high. */
export function square(
  m: Street,
  at: Vec,
  turn: number,
  size: number,
  { lit = true, arabic = false, rim = true } = {},
) {
  board(m, at, turn, {
    w: size,
    h: size,
    color: RED,
    rim: rim ? WHITE : undefined,
    lit,
    deep: 0.07,
    rows: arabic
      ? [{ words: "ڤيڤا", high: size * 0.34, color: WHITE, weight: 700 }]
      : [],
  });
  if (!arabic) viva(m, at, turn, size * 0.8, 0.085);
}

/** The name in flat strokes: its second V is a yellow tick that rises. */
export function viva(
  m: Street,
  at: Vec,
  turn: number,
  wide: number,
  out: number,
) {
  const k = wide / 4.36;
  const stroke = (corners: Point[], hex: string, up = 0) =>
    m.sheet(
      1,
      1,
      (u, v) => {
        const [x, y] = corners[v ? (u ? 2 : 3) : u ? 1 : 0];
        return [(x - 2.18) * k, (y - 0.62) * k, out + up];
      },
      paint(hex, 0.45),
    );
  m.at(...at, turn, () => {
    const vee = (x: number, tall: number, hex: string) => {
      stroke(
        [
          [x + 0.52, 0],
          [x + 0.74, 0],
          [x + 0.36, 1.1],
          [x, 1.1],
        ],
        hex,
      );
      stroke(
        [
          [x + 0.52, 0],
          [x + 0.76, 0],
          [x + 1.28 + (tall - 1.1) * 0.5, tall],
          [x + 0.92 + (tall - 1.1) * 0.5, tall],
        ],
        hex,
        0.004,
      );
    };
    vee(0, 1.1, WHITE);
    stroke(
      [
        [1.4, 0],
        [1.72, 0],
        [1.72, 1.1],
        [1.4, 1.1],
      ],
      WHITE,
    );
    vee(1.88, 1.7, YELLOW);
    stroke(
      [
        [2.96, 0],
        [3.32, 0],
        [3.78, 0.96],
        [3.66, 1.1],
      ],
      WHITE,
    );
    stroke(
      [
        [4, 0],
        [4.36, 0],
        [3.8, 1.1],
        [3.62, 1],
      ],
      WHITE,
      0.004,
    );
  });
}

/** A wall along part of a line of corners, bent with it. */
function wall(
  m: Street,
  way: Track,
  [s0, s1]: Point,
  [y0, y1]: Point,
  look: Finish,
  out = 0,
) {
  m.sheet(
    Math.max(Math.round((s1 - s0) / 0.8), 1),
    1,
    (u, v) => {
      const [[x, z]] = way(s0 + (s1 - s0) * u, out);
      return [x, y0 + (y1 - y0) * v, z];
    },
    look,
    [s1 - s0, y1 - y0],
  );
}

function roundEnd(m: Street) {
  // Polished black tiles bend with the wall, a low clear pane on top.
  const foot = track(PLINTH);
  wall(m, foot, [0, foot.long], [-0.6, 1.33], TILES);
  for (const [a, b] of count(1, PLINTH.length - 1).map((i) => [
    PLINTH[i - 1],
    PLINTH[i],
  ]))
    pane(
      m,
      [
        [a[0], 1.34, a[1] - 0.05],
        [b[0], 1.34, b[1] - 0.05],
        [b[0], 1.66, b[1] - 0.05],
        [a[0], 1.66, a[1] - 0.05],
      ],
      { hex: "#a9c4bf", body: 0.12 },
    );
  const lid = new Faces();
  for (let i = 1; i < PLINTH.length; i++) {
    const [a, b, c, d] = [PLINTH[i - 1], PLINTH[i], GLASS[i], GLASS[i - 1]];
    lid.quad(
      [a[0], 1.33, a[1]],
      [b[0], 1.33, b[1]],
      [c[0], 1.33, c[1]],
      [d[0], 1.33, d[1]],
    );
  }
  lid.into(m, paint("#8d8f8e", 0.1));
  const edge = 6.2;
  wall(m, along, [0, edge], [1.33, 5.2], BLACK);
  for (const s of [0.9, 2.2, 3.5, 4.8, edge - 0.05]) {
    const [a, b] = [along(s - 1.2, 0.02)[0], along(s, 0.02)[0]];
    polish(m, [
      [a[0], 1.35, a[1]],
      [b[0], 1.35, b[1]],
      [b[0], 5.15, b[1]],
      [a[0], 5.15, a[1]],
    ]);
  }
  wall(m, along, [edge, along.long], [1.33, 5.2], SLATE);
  // A row of tubes over the sheet, the words below it and the tick beside them.
  wall(m, along, [edge, 8.35], [4.03, 4.17], lamp("#d6dcdc", 0.8), 0.05);
  wall(m, along, [9.2, 13.55], [4.03, 4.17], lamp("#d6dcdc", 0.8), 0.05);
  bent(m, along, "ALWAYS THE", [6.62, 11.55], 3.54, 0.46, "#a9adae");
  bent(m, along, "CHEAPEST", [6.6, 11.6], 2.79, 0.54, YELLOW);
  print(
    m,
    [
      [9.9, 1.36],
      [10.95, 1.36],
      [10.15, 2.17],
      [9.2, 2.17],
    ],
    YELLOW,
  );
  print(
    m,
    [
      [11.02, 1.36],
      [11.95, 1.36],
      [13.78, 3.42],
      [12.85, 3.42],
    ],
    YELLOW,
    0.032,
  );
  // The wall bends on behind the bins, a red sheet on its first piece.
  const on = track(BEND);
  wall(m, on, [0, 1.1], [-0.6, 5.2], paint("#454e61", 0.15));
  wall(m, on, [1.1, on.long], [-0.6, 5.2], paint("#5c6168", 0.15));
  const [[x, z], turn] = on(0.52, 0.03);
  m.at(x, 1.8, z, turn, () => {
    m.box([0, -0.85, 0], [0.92, 1.7, 0.03], paint(RED, 0.3));
    letters(m, "ڤيڤا", [0, 0.05, 0.02], 0, { high: 0.3, color: "#f0c9c4" });
  });
  // The second board hangs before that wall, under the brim.
  const line = soft(
    path([
      [-6.5, 5.65],
      [-5.95, 4.33],
      [-5.5, 2.2],
      [-4.7, 1],
      [-3.35, -0.55],
      [-1.45, -2.55],
    ]),
    3,
  );
  const over = track(line);
  hang(m, line, [3.62, 5.12]);
  square(m, [...lift(over(0.7, 0.01), 4.35)], over(0.7)[1], 1.38);
  const text = { out: 0.02, lit: true };
  bent(m, over, "FRESHER.", [1.62, 4.6], 4.36, 0.5, WHITE, text);
  bent(m, over, "CHEAPER.", [4.68, 7.7], 4.36, 0.5, YELLOW, text);
  bent(m, over, "BETTER.", [7.78, 10.1], 4.36, 0.5, WHITE, text);
}

const lift = ([[x, z]]: [Point, number], y: number): Vec => [x, y, z];

/** Box of dark sheet along a line, closed at its ends and below. */
function hang(m: Street, line: Point[], [y0, y1]: Point) {
  const back = inset(line, 0.9);
  const dark = paint("#37353a", 0.1);
  const f = new Faces();
  f.band(line, y0, y1);
  f.band([back[0], line[0]], y0, y1);
  f.band([line[line.length - 1], back[back.length - 1]], y0, y1);
  f.into(m, dark);
  const low = new Faces();
  for (let i = 1; i < line.length; i++) {
    const [a, b, c, d] = [line[i - 1], line[i], back[i], back[i - 1]];
    low.quad(
      [d[0], y0, d[1]],
      [c[0], y0, c[1]],
      [b[0], y0, b[1]],
      [a[0], y0, a[1]],
    );
  }
  low.into(m, paint("#24252a", 0.1));
}

/** Depth of the shop's wall behind the columns, and its left end. */
const DEEP = 3.72;
const END = 13.05;

/** Shop wall behind the columns: red sheet, grey one with the tick, doors. */
function shopWall(m: Street) {
  const [a, b] = [front(END, DEEP), front(-0.3, DEEP)];
  /** A field of the wall between two places along the front, left first. */
  const field = (
    [s0, s1]: Point,
    [y0, y1]: Point,
    look: Finish,
    out = 0.01,
  ) => {
    const s = new Skin();
    s.hole(a, b, [END - s0, END - s1], [y0, y1], 0, [9, 9], out);
    s.into(m, look);
  };
  const put = (s: number, y: number, out = 0.04): Vec => {
    const [x, z] = front(s, DEEP - out);
    return [x, y, z];
  };
  const stone = paint("#4b4a48", 0.16);
  field([END, 11.5], [FLOOR, 4.2], stone);
  field([11.5, 7.95], [FLOOR, 4.2], SLATE);
  field([7.95, -0.3], [FLOOR, 4.2], paint("#57534c", 0.2));
  // The red sheet is as wide as high, half of it behind a column.
  // It hangs on a wall a metre further back.
  const [left, right] = [front(16.3, DEEP + 1), front(END - 0.3, DEEP + 1)];
  const recess = new Skin();
  recess.hole(left, right, [0, 3.55], [FLOOR, 4.2], 0, [9, 9], 0);
  recess.into(m, BLACK);
  const deep = (y: number, out: number): Vec => {
    const [x, z] = front(14.45, DEEP + 1 - out);
    return [x, y, z];
  };
  m.box(deep(0.74, 0.02), [2.76, 2.76, 0.03], paint(WHITE, 0.25), FRONT_TURN);
  m.box(deep(0.8, 0.03), [2.64, 2.64, 0.04], paint(RED, 0.3), FRONT_TURN);
  viva(m, deep(2.12, 0.05), FRONT_TURN, 2, 0.04);
  // Words and tick on the grey sheet.
  const look = { weight: 800, light: "front" as const };
  letters(m, "ALWAYS THE", put(9.95, 3.36), FRONT_TURN, {
    ...look,
    high: 0.33,
    wide: 2.75,
    color: "#a3a7a8",
  });
  letters(m, "CHEAPEST", put(9.95, 2.79), FRONT_TURN, {
    ...look,
    high: 0.35,
    wide: 2.75,
    color: YELLOW,
  });
  const tick = (corners: Point[], out: number) =>
    m.sheet(
      1,
      1,
      (u, v) => {
        const [s, y] = corners[v ? (u ? 2 : 3) : u ? 1 : 0];
        return put(s, y, out);
      },
      paint(YELLOW, 0.4),
    );
  tick(
    [
      [10.2, 0.47],
      [9.85, 0.47],
      [10.5, 1.66],
      [11, 1.66],
    ],
    0.035,
  );
  tick(
    [
      [10.2, 0.47],
      [9.75, 0.47],
      [8.5, 2.5],
      [9.02, 2.5],
    ],
    0.045,
  );
  square(m, put(4.93, 3.27), FRONT_TURN, 0.76, { lit: false });
  letters(m, "WELCOME", put(4.9, 2.63), FRONT_TURN, {
    high: 0.13,
    wide: 1.12,
    color: YELLOW,
    light: "front",
  });
  // Doors stand open: the lit shop with its shelves behind them.
  const door = ([s0, s1]: Point, dark = false) => {
    const w = (s0 - s1) / 2;
    // A room counts from its own left foot.
    m.at(...put(s0, FLOOR, 0.02), FRONT_TURN, () =>
      roomPane(
        m,
        [
          [0, 0],
          [w * 2, 0],
          [w * 2, 1.98],
          [0, 1.98],
        ],
        {
          room: dark ? ROOMS.lobby : ROOMS.supermarket,
          wide: w * 2,
          high: 1.98,
        },
      ),
    );
  };
  door([7, 6.05], true);
  door([5.85, 4]);
  for (const s of [7.02, 6.03, 5.87, 4.92, 3.98])
    m.box(
      put(s, FLOOR, 0.06),
      [0.06, 2.02, 0.06],
      paint("#8d8b86", 0.1),
      FRONT_TURN,
    );
  for (const [s, w] of [
    [6.52, 1.05],
    [4.92, 1.95],
  ])
    m.box(
      put(s, FLOOR + 1.98, 0.06),
      [w, 0.06, 0.06],
      paint("#8d8b86", 0.1),
      FRONT_TURN,
    );
  // A yellow banner in the doorway, a red stand and small plates.
  m.box(
    put(4.7, FLOOR, 0.5),
    [0.34, 1.5, 0.05],
    paint(YELLOW, 0.3),
    FRONT_TURN,
  );
  m.box(put(6.15, FLOOR, 0.5), [0.32, 1.35, 0.3], paint(RED, 0.2), FRONT_TURN);
  m.box(put(3.8, 1.4, 0.03), [0.16, 0.36, 0.02], paint(RED, 0.3), FRONT_TURN);
  m.box(
    put(5.98, 2.05, 0.05),
    [0.18, 0.2, 0.02],
    paint(YELLOW, 0.3),
    FRONT_TURN,
  );
  // Dark glass closes the walk towards the round windows.
  const [c, d] = [front(-0.15, 0.6), front(-0.15, DEEP + 0.1)];
  const l = Math.hypot(d[0] - c[0], d[1] - c[1]);
  const turn = Math.atan2(c[1] - d[1], d[0] - c[0]);
  m.box(
    [(c[0] + d[0]) / 2, -0.6, (c[1] + d[1]) / 2],
    [l, 5.8, 0.2],
    paint("#26292d", 0.1),
    turn,
  );
}

/** The board over the columns: name, three words and the name in Arabic. */
function longBoard(m: Street) {
  const [a, b] = [front(13.75, -0.38), front(-0.35, 0.2)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  m.at(a[0], 0, a[1], turn, () => {
    const dark = paint("#262629", 0.12);
    m.box([l / 2, 3.9, -0.55], [l, 1.28, 1.1], dark);
    m.box([l - 0.12, 3.9, -0.02], [0.2, 1.3, 0.1], paint("#cfcabd", 0.2));
    square(m, [0.95, 4.47, 0.01], 0, 1.1);
    square(m, [12.95, 4.5, 0.01], 0, 1.12, { arabic: true });
    const word = (words: string, x0: number, x1: number, color: string) =>
      letters(m, words, [(x0 + x1) / 2, 4.47, 0.012], 0, {
        high: 0.56,
        wide: x1 - x0,
        color,
        weight: 800,
        deep: 0.06,
        light: "front",
      });
    word("FRESHER.", 1.95, 5.25, WHITE);
    word("CHEAPER.", 5.32, 8.95, YELLOW);
    word("BETTER.", 9.03, 12.05, WHITE);
  });
}

function entrance(m: Street) {
  // Two steps of black stone before the shop and the lobby.
  const slab = (s0: number, s1: number, d0: number, d1: number, y: number) =>
    m.solid(
      [front(s0, d0), front(s1, d0), front(s1, d1), front(s0, d1)],
      -0.6,
      y,
      GRANITE,
      GRANITE,
    );
  slab(-0.1, 25, -0.45, 9, FLOOR - 0.16);
  slab(-0.1, 25, -0.1, 9.02, FLOOR);
  // White lines in the floor: a border and a row of frames of two sizes.
  const line = paint("#d9d7d0", 0.2);
  const strip = (s: number, d: number, w: number, h: number) =>
    m.plate(
      {
        y: FLOOR + 0.013,
        p: [
          front(s - w / 2, d - h / 2),
          front(s + w / 2, d - h / 2),
          front(s + w / 2, d + h / 2),
          front(s - w / 2, d + h / 2),
        ],
      },
      line,
    );
  m.fine = true;
  strip(12.4, 0.62, 24.8, 0.12);
  strip(12.4, 3.4, 24.8, 0.12);
  const frame = (s: number, d: number, w: number, h: number) => {
    for (const e of [-1, 1]) {
      strip(s + (e * (w - 0.1)) / 2, d, 0.1, h);
      strip(s, d + (e * (h - 0.1)) / 2, w - 0.2, 0.1);
    }
  };
  for (const i of count(0, 6)) {
    frame(3.2 + i * 3.45, 2, 1.5, 1.3);
    frame(4.85 + i * 3.45, 2.1, 0.75, 0.75);
  }
  m.fine = false;
  // Ceiling of the walk, and lamps in it.
  const roof = new Faces();
  roof.slab(
    [front(13.9, 0.75), front(-0.2, 0.75), front(-0.2, 9), front(13.9, 9)],
    4.2,
    4.21,
  );
  roof.into(m, paint("#55534f", 0.25));
  for (const s of [3, 8, 13]) {
    const [u, w] = front(s, 2);
    pool(m, [u, FLOOR, w], 9, "#fff0d6", 0.7);
  }
}

/** Where the round columns stand, and the height of their feet. */
const COLUMNS: [number, number, number][] = [
  [-6.43, 8.44, 1.02],
  [-5.51, 11.45, 1.02],
  [-2.77, 17.28, 1.02],
  [-0.32, 19.69, FLOOR],
  [3.15, 21.07, FLOOR],
  [6.72, 22.76, FLOOR],
  [10.12, 24.46, FLOOR],
];

export function kgShop(m: Street) {
  roundEnd(m);
  entrance(m);
  shopWall(m);
  longBoard(m);
  for (const [u, v, foot] of COLUMNS) column(m, u, v, foot);
  // Black blocks under the columns of the round end.
  for (const [u, v, turn] of [
    [-6.45, 8.44, 1.55],
    [-5.6, 11.5, 1.2],
    [-2.9, 17.4, 0.7],
  ])
    m.box([u, -0.6, -v], [1, 1.62, 0.95], GRANITE, -turn);
}
