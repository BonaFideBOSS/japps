// Ground floor of KG Tower below the deck: the supermarket behind steel columns,
// its prints on the curved windows, black stone steps with white lines, and the
// lobby of the flats under a beige canopy. Same frame as the tower, see kg-kit.ts.
import { paint, paved, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import { column } from "./kg-deck";
import { at, count, inset, opening, Skin, slabs } from "./kg-kit";
import type { Point } from "./kit";
import { ROOMS, roomPane } from "./shop-front";
import { bin, pool, type Street } from "./street-kit";
import { board, letters, shape } from "./street-signs";

const path = (list: Point[]) => list.map(([u, v]) => at(u, v));
const GRANITE = paved("#26282b", 1.1, 0.6);
const SLATE = paint("#59616d", 0.35);
const RED = "#e0222b";
const YELLOW = "#f2c21b";
const FLOOR = 0.46;

/** Along the straight front from the round end to the lobby, and inwards. */
const front = (s: number, d: number): Point =>
  at(-0.5 + 0.9185 * s + 0.395 * d, 20.07 + 0.395 * s - 0.9185 * d);
/** Turn of things that look to the street along the straight front. */
const FRONT_TURN = Math.PI - 0.406;

/** Foot of the round end, and the windows that stand back above it. */
const PLINTH = path([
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
]);
const GLASS = inset(PLINTH, 0.35);
const LONG = GLASS.reduce<number[]>((l, p, i) => {
  const q = GLASS[i - 1];
  l.push(i ? l[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1]) : 0);
  return l;
}, []);

/** A place s metres along the windows, `out` before them, and its turn. */
function along(s: number, out = 0): [Point, number] {
  let i = 1;
  while (i < LONG.length - 1 && s > LONG[i]) i++;
  const [a, b] = [GLASS[i - 1], GLASS[i]];
  const l = LONG[i] - LONG[i - 1];
  const t = (s - LONG[i - 1]) / l;
  const [x, z] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return [
    [a[0] + (b[0] - a[0]) * t - z * out, a[1] + (b[1] - a[1]) * t + x * out],
    Math.atan2(-z, x),
  ];
}

/** A flat print on the curved windows: corners as metres along and height. */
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
  f.into(m, paint(hex, 0.45));
}

function roundEnd(m: Street) {
  const f = new Faces();
  f.band(PLINTH, -0.6, 1.33).into(m, GRANITE);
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
  lid.into(m, paint("#3a3d41", 0.05));
  const wall = (from: number, to: number, look: ReturnType<typeof paint>) =>
    m.sheet(
      Math.max(Math.round((to - from) / 0.9), 1),
      1,
      (u, v) => {
        const [[x, z]] = along(from + (to - from) * u);
        return [x, 1.33 + v * 3.85, z];
      },
      look,
      [to - from, 3.85],
    );
  const end = LONG[LONG.length - 1];
  wall(0, 9.12, paint("#1f2124", 0.12));
  wall(9.12, end, SLATE);
  // Grey shapes on the dark windows, the cheapest price and its tick on slate.
  const grey = "#aeb1b2";
  print(
    m,
    [
      [-0.1, 1.4],
      [1, 1.4],
      [1.68, 1.9],
      [1.66, 3.4],
    ],
    grey,
  );
  print(
    m,
    [
      [3.13, 1.42],
      [4.65, 1.42],
      [3.9, 2],
      [3.13, 2.62],
    ],
    grey,
  );
  print(
    m,
    [
      [6.08, 2.2],
      [8.34, 1.5],
      [8.34, 2.3],
      [6.1, 2.95],
    ],
    grey,
  );
  print(
    m,
    [
      [9.16, 1.42],
      [11.7, 1.4],
      [10.8, 1.7],
      [9.16, 1.95],
    ],
    grey,
  );
  print(
    m,
    [
      [10.7, 1.5],
      [11.45, 1.4],
      [10.2, 3.35],
      [9.2, 3.6],
    ],
    YELLOW,
  );
  print(
    m,
    [
      [10.95, 1.5],
      [11.55, 1.4],
      [14.3, 4.1],
      [13.2, 4.3],
    ],
    YELLOW,
    0.035,
  );
  // The print runs downhill to the right.
  const line = (
    words: string,
    from: number,
    step: number,
    y: number,
    look: object,
  ) =>
    [...words].forEach((c, i) => {
      if (c === " ") return;
      const s = from + i * step;
      const [[x, z], turn] = along(s, 0.03);
      letters(m, c, [x, y - (s - from) * 0.16, z], turn, {
        light: "front",
        ...look,
      });
    });
  line("CHEAPEST", 7.1, 0.63, 4.55, { high: 0.6, color: YELLOW, weight: 800 });
  // Red boxes at the end of the curve, the second one round its corner.
  const box = (at: Vec, turn: number, words: string) =>
    m.at(...at, turn, () => {
      m.box([0, 0, -0.22], [1.44, 1.3, 0.44], paint("#8c1c20", 0.2));
      board(m, [0, 0.65, 0.01], 0, {
        w: 1.4,
        h: 1.26,
        color: RED,
        lit: true,
        rows: [{ words, high: 0.36, color: "#ffffff", weight: 700 }],
      });
      shape(m, "check", [words === "VIVA" ? 0.12 : 0, 0.7, 0.09], 0, {
        size: 0.4,
        color: YELLOW,
      });
    });
  const [[x, z], turn] = along(15.6, 0.45);
  box([x, 3.25, z], turn, "VIVA");
  box([-5.15, 1.4, -2.72], -Math.PI / 2 - 0.39, "ڤيڤا");
  // Beyond the shop the wall runs back to the pier of the tower.
  new Faces()
    .band(
      path([
        [-5.42, 3.41],
        [-4.75, 1.8],
        [-3, -0.6],
        [-1, -2.6],
        [2.4, -4.8],
      ]),
      -0.6,
      5.2,
    )
    .into(m, GRANITE);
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
  slab(-0.1, 25, 0, 9, FLOOR - 0.16);
  slab(-0.1, 25, 0.35, 9.02, FLOOR);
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
  strip(12.4, 1.02, 24.8, 0.12);
  strip(12.4, 4, 24.8, 0.12);
  const frame = (s: number, d: number, w: number, h: number) => {
    for (const e of [-1, 1]) {
      strip(s + (e * (w - 0.1)) / 2, d, 0.1, h);
      strip(s, d + (e * (h - 0.1)) / 2, w - 0.2, 0.1);
    }
  };
  for (const i of count(0, 6)) {
    frame(3.2 + i * 3.45, 2.55, 1.5, 1.3);
    frame(4.85 + i * 3.45, 2.65, 0.75, 0.75);
  }
  m.fine = false;
  // Shop wall behind the columns: a red and a blue sheet, then the door.
  const DEEP = 4.6;
  const [a, b] = [front(16.2, DEEP), front(-0.3, DEEP)];
  /** A field of the wall between two places along the front, left first. */
  const field = (
    s0: number,
    s1: number,
    [y0, y1]: Point,
    hex: string,
    out = 0.01,
  ) => {
    const s = new Skin();
    s.hole(a, b, [16.2 - s0, 16.2 - s1], [y0, y1], 0, [9, 9], out);
    s.into(m, paint(hex, 0.3));
  };
  field(16.2, 10.9, [FLOOR, 4.2], "#1d1f21");
  field(10.9, 7.9, [FLOOR, 4.2], "#2c4aa8");
  field(7.9, 4.9, [FLOOR, 4.2], "#2c4aa8");
  field(4.9, -0.3, [FLOOR, 4.2], "#76797a");
  const put = (s: number, y: number, out = 0.04): Vec => {
    const [x, z] = front(s, DEEP - out);
    return [x, y, z];
  };
  board(m, put(9.45, 1.95), FRONT_TURN, {
    w: 2.75,
    h: 2.75,
    color: RED,
    rim: "#ffffff",
    rows: [{ words: "VIVA", high: 0.72, color: "#ffffff", weight: 700 }],
  });
  // Orange ring on the blue sheet, with a red label over it.
  const ring = (r: number, hex: string, k: number) =>
    shape(m, "disc", put(6.5, 2.2, 0.03 + k * 0.012), FRONT_TURN, {
      size: r * 2,
      color: hex,
    });
  ring(0.95, "#e89a3c", 0);
  ring(0.55, "#2c4aa8", 1);
  m.box(put(5.6, 1.75, 0.05), [0.6, 0.9, 0.03], paint(RED, 0.3), FRONT_TURN);
  const door = (s0: number, s1: number) => {
    const w = (s0 - s1) / 2;
    m.at(...put((s0 + s1) / 2, FLOOR, 0.02), FRONT_TURN, () =>
      roomPane(
        m,
        [
          [-w, 0],
          [w, 0],
          [w, 2.3],
          [-w, 2.3],
        ],
        { room: ROOMS.supermarket, wide: w * 2, high: 2.3 },
      ),
    );
  };
  door(4.6, 3.5);
  door(3.1, 0.7);
  for (const s of [4.62, 3.48, 3.12, 1.9, 0.68])
    m.box(
      put(s, FLOOR, 0.08),
      [0.07, 2.35, 0.07],
      paint("#4a4d4e", 0.1),
      FRONT_TURN,
    );
  m.box(
    put(3.3, FLOOR, 0.35),
    [0.34, 1.7, 0.3],
    paint("#c7262c", 0.2),
    FRONT_TURN,
  );
  board(m, put(2, 3.55), FRONT_TURN, {
    w: 0.95,
    h: 0.95,
    color: RED,
    lit: true,
    rows: [{ words: "VIVA", high: 0.24, color: "#ffffff", weight: 700 }],
  });
  letters(m, "اهلا بكم  WELCOME", put(2, 2.92), FRONT_TURN, {
    high: 0.15,
    color: YELLOW,
    light: "front",
  });
  // End of the walk towards the round windows.
  const [c, d] = [front(-0.15, 0.8), front(-0.15, DEEP + 0.1)];
  m.box(
    [(c[0] + d[0]) / 2, -0.6, (c[1] + d[1]) / 2],
    [Math.hypot(d[0] - c[0], d[1] - c[1]), 5.8, 0.3],
    SLATE,
    Math.atan2(c[1] - d[1], d[0] - c[0]),
  );
  // The band under the brim, before the columns.
  const band = (s0: number, s1: number) => {
    const [p, q] = [front(s1, 0.95), front(s0, 0.95)];
    const f = new Faces();
    f.band([front(s1, 1.3), p, q, front(s0, 1.3)], 4.05, 5.12);
    f.into(m, paint("#5a5f62", 0.2));
  };
  band(-0.3, 13.9);
  const word = (words: string, s: number, color: string, wide: number) => {
    const [x, z] = front(s, 0.94);
    letters(m, words, [x, 4.6, z], FRONT_TURN, {
      high: 0.6,
      wide,
      color,
      weight: 700,
      deep: 0.05,
      light: "front",
    });
  };
  word("FRESHER.", 10.35, "#ffffff", 2.95);
  word("CHEAPER.", 7, YELLOW, 3.35);
  word("BETTER.", 3.75, "#ffffff", 2.8);
  const [x, z] = front(12.85, 0.93);
  board(m, [x, 4.58, z], FRONT_TURN, {
    w: 1.1,
    h: 1.2,
    color: RED,
    rim: "#ffffff",
    lit: true,
    rows: [{ words: "VIVA", high: 0.28, color: "#ffffff", weight: 700 }],
  });
  shape(m, "check", [x, 4.64, z], FRONT_TURN, { size: 0.32, color: YELLOW });
  // Ceiling of the walk, and lamps in it.
  const roof = new Faces();
  roof.slab(
    [front(25, 0.9), front(-0.6, 0.9), front(-0.6, 9), front(25, 9)],
    4.2,
    4.21,
  );
  roof.into(m, paint("#cfcbc2", 0.35));
  for (const s of [3, 8, 13, 18, 22]) {
    const [u, w] = front(s, 2);
    pool(m, [u, FLOOR, w], 9, "#fff0d6", 0.7);
  }
}

/** Residents' lobby: beige canopy on black pillars, dark glass behind. */
function lobby(m: Street) {
  const beige = slabs("#d8cfbd", 0, 0.2);
  const plate = (d: number) => [
    front(14.9 + d, -2.3 + d),
    front(26.7 - d, -2.3 + d),
    front(26.7 - d, 0.6),
    front(14.9 + d, 0.6),
  ];
  m.tower(
    [
      { y: 4.2, p: plate(0.75) },
      { y: 4.62, p: plate(0) },
    ],
    paint("#d9d2c4", 0.25),
    paint("#e2d9c6"),
  );
  m.plate({ y: 4.2, p: plate(0.75) }, paint("#d9d2c4", 0.3));
  const wall = new Skin();
  wall.sides(
    [front(26.3, -1.5), front(16.4, -1.5), front(16.4, 2)],
    4.62,
    5.75,
  );
  wall.into(m, beige);
  for (const [s, d] of [
    [17.4, -0.9],
    [25.15, -1.3],
    [17.4, 2],
    [25.15, 2.4],
  ]) {
    const [x, z] = front(s, d);
    m.box([x, -0.6, z], [1.15, 4.86, 1.15], GRANITE, 0.406);
  }
  const s = new Skin();
  s.hole(
    front(26, 5.4),
    front(16.2, 5.4),
    [0, 9.8],
    [FLOOR, 4.2],
    1,
    [1.4, 3.74],
  );
  s.into(m, opening(1.4, 3.74, "#4c5450", 0.1));
}

export function kgShop(m: Street) {
  roundEnd(m);
  entrance(m);
  lobby(m);
  for (const [u, v, foot] of [
    [-6.43, 8.44, 1.02],
    [-5.51, 11.45, 1.02],
    [-2.77, 17.28, 1.02],
    [-0.32, 19.69, FLOOR],
    [3.15, 21.07, FLOOR],
    [6.72, 22.76, FLOOR],
    [10.12, 24.46, FLOOR],
  ])
    column(m, u, v, foot);
  // Black blocks under the columns of the round end.
  for (const [u, v, turn] of [
    [-6.45, 8.44, 1.55],
    [-5.6, 11.5, 1.2],
    [-2.9, 17.4, 0.7],
  ])
    m.box([u, -0.6, -v], [1, 1.62, 0.95], GRANITE, -turn);
  for (const [u, v] of [
    [-2.8, -1.35],
    [-1.55, -2.65],
  ])
    bin(m, [u, 0, -v], -2.3, { kind: "wheels", color: "#b3262a" });
}
