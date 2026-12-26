// Al Sheebani Residence on Al Seba Street: waves of white balconies before yellow
// loggias, bowed green glass between them, shops under a cream canopy. Bays measured
// on photographs from the street, December 2026: x runs along each front from its left
// corner, z out of it, y from the pavement.
import { lamp, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { room } from "./seba-prints";
import { type Front, glazing, hung, onWall, type Rect } from "./seba-walls";
import { pane, type Street } from "./street-kit";
import { block, faces, near, rod } from "./street-shapes";
import { letters, shape } from "./street-signs";

type To = (p: Point) => Point;

const PANEL = hung("#cfcdc6", 1.15, 0.52, 0.02);
const PLAIN = paint("#c9c7bf", 0.04);
const YELLOW = paint("#b98f49", 0.05);
const CREAM = paint("#cdbf9f", 0.06);
/** Shops below, storeys above them; the parapet of the roof is the last wave. */
const [FOOT, STOREY, FLOORS] = [4.75, 3.5, 7];
/** Flat edge of the shops below the first floor. */
const EDGE = 5.5;
const ROOF = FOOT + FLOORS * STOREY;

/** Corners: western and eastern end of the street front, end of the eastern side. */
export const HOUSE: [Point, Point, Point] = [
  [-1011.4, 945.6],
  [-985.9, 951.9],
  [-974.6, 919.6],
];

/** A line of points along x with the depth `out` tells for each share of it. */
const wave = (x0: number, x1: number, n: number, out: (t: number) => number) =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const t = i / n;
    return [x0 + (x1 - x0) * t, out(t)];
  });

/** A band of panels that follows such a line, with its lid and its underside. */
function skirt(f: Front, line: Point[], y0: number, y1: number) {
  const { m } = f;
  const n = line.length - 1;
  m.sheet(
    n,
    1,
    (u, v) => {
      const [x, z] = line[Math.round(u * n)];
      return [x, y0 + (y1 - y0) * v, z];
    },
    PANEL,
  );
  // Its two ends, seen from the side.
  for (const [k, s] of [
    [0, 1],
    [n, -1],
  ]) {
    const [x, z] = line[k];
    const quad: Vec[] = [
      [x, y0, 0],
      [x, y0, z],
      [x, y1, z],
      [x, y1, 0],
    ];
    if (z > 0.05) faces(m, s > 0 ? quad : [...quad].reverse(), PLAIN);
  }
  const flat = (y: number, up: boolean) => {
    const list: Vec[] = [];
    for (let i = 1; i <= n; i++) {
      const [[a, p], [b, q]] = [line[i - 1], line[i]];
      const quad: Vec[] = [
        [a, y, p],
        [b, y, q],
        [b, y, 0],
        [a, y, 0],
      ];
      list.push(...(up ? quad : quad.reverse()));
    }
    faces(m, list, up ? PLAIN : YELLOW);
  };
  flat(y0, false);
  flat(y1, true);
}

/** Green glass on the parapet, along the same line. */
function rail(f: Front, line: Point[], y: number, high = 0.42) {
  const { m } = f;
  for (let i = 1; i < line.length; i++) {
    const [[a, p], [b, q]] = [line[i - 1], line[i]];
    pane(
      m,
      [
        [a, y, p - 0.06],
        [b, y, q - 0.06],
        [b, y + high, q - 0.06],
        [a, y + high, p - 0.06],
      ],
      { hex: "#8fbfae", body: 0.42 },
    );
  }
  near(m, () =>
    rod(
      m,
      line.map(([x, z]): Vec => [x, y + high, z - 0.06]),
      0.022,
      paint("#c9ccc6"),
      4,
    ),
  );
}

/** Loggias one above the other behind a wavy parapet. */
function balconies(
  f: Front,
  x0: number,
  x1: number,
  out: (t: number) => number,
  n = 10,
) {
  const line = wave(x0, x1, n, out);
  for (let k = 0; k < FLOORS; k++) {
    const y = FOOT + k * STOREY;
    f.loggia([x0, k ? y + 0.02 : EDGE, x1, y + STOREY - 0.32], YELLOW, {
      deep: 1.7,
      door: k % 2 ? [0.12, 0.62] : [0.3, 0.86],
      bars: [0.5],
      rows: [0.78],
      frame: "#6d5a3c",
      glass: "#33433f",
      floor: "#a59a86",
    });
    f.wall([x0, y + STOREY - 0.34, x1, y + STOREY], YELLOW, [], -0.02);
    // The first floor opens on the roof edge of the shops and has glass alone.
    if (k) {
      skirt(f, line, y - 0.28, y + 0.95);
      rail(f, line, y + 0.95);
    } else
      rail(
        f,
        [
          [x0, 0.24],
          [x1, 0.24],
        ],
        EDGE,
        0.62,
      );
  }
  skirt(f, line, ROOF - 0.28, ROOF + 1.3);
}

/** Bands of glass and panels, bowed `bow` metres; short white bars mark each floor. */
function glassBay(f: Front, x0: number, x1: number, hex: string, bow: number) {
  const { m } = f;
  const n = bow ? 7 : 1;
  const line = wave(x0, x1, n, (t) => 0.06 + bow * Math.sin(t * Math.PI));
  const long = x1 - x0;
  const sheet = (y0: number, y1: number, finish: typeof PANEL) =>
    m.sheet(
      n,
      1,
      (u, v) => {
        const [x, z] = line[Math.round(u * n)];
        return [x, y0 + (y1 - y0) * v, z];
      },
      finish,
      [long, y1 - y0],
    );
  for (let k = 0; k < FLOORS; k++) {
    const y = FOOT + k * STOREY;
    sheet(
      y + 0.95,
      y + STOREY - 0.28,
      glazing(hex, long / 5, (STOREY - 1.23) / 2, "#8f9c95", 0.035),
    );
    sheet(y - 0.28, y + 0.95, PANEL);
    near(m, () => {
      for (const [a, b] of [
        [0.02, 0.34],
        [0.66, 0.98],
      ])
        m.box(
          [x0 + long * ((a + b) / 2), y + 0.3, 0.12 + bow * 0.55],
          [long * (b - a), 0.1, 0.1],
          paint("#e2e1da", 0.08),
        );
    });
  }
  sheet(ROOF - 0.28, ROOF + 1.5, PANEL);
}

/** The canopy over the way in, a cream shell rolled up at its edge. */
function canopy(f: Front, x0: number, x1: number) {
  const { m } = f;
  const y = 4.05;
  m.sheet(
    8,
    8,
    (u, v) => [
      x0 + (x1 - x0) * u,
      y + 0.98 - Math.cos(v * Math.PI * 0.62 - 0.5) * 0.8 + v * 0.3,
      0.1 + (3 + 0.45 * Math.sin(u * Math.PI)) * Math.sin((v * Math.PI) / 2),
    ],
    CREAM,
  );
  m.plate(
    {
      y: y + 1.05,
      p: [
        [x0, 0],
        [x1, 0],
        [x1, 3],
        [(x0 + x1) / 2, 3.42],
        [x0, 3],
      ],
    },
    PLAIN,
  );
  const cream = {
    font: "bold",
    color: "#ece9df",
    deep: 0.1,
    side: "#b9b19e",
    free: true,
    light: "front",
    strong: 0.35,
  } as const;
  letters(m, "AL SHEEBANI RESIDENCE", [x0 + 4.7, y + 1.72, 2.9], 0, {
    high: 0.55,
    wide: 7.2,
    ...cream,
  });
  letters(m, "RESIDENCE", [x1 + 0.05, y + 1.72, 1.4], Math.PI / 2, {
    high: 0.42,
    wide: 2.2,
    ...cream,
  });
}

/** Ground floor towards the street with its two shops. */
function shops(f: Front) {
  const { m } = f;
  const tiles = hung("#cccbc5", 0.95, 0.62, 0.02);
  const holes: Rect[] = [
    [6.2, 0, 9.6, 3.7],
    [10.6, 0, 13.4, 3.7],
    [13.9, 0, 16.6, 3.7],
    [17, 0, 19.6, 3.6],
    [20, 0, 23.8, 3.6],
  ];
  f.wall([0, -0.4, f.wide, EDGE], tiles, holes);
  f.box([0, EDGE - 0.16, f.wide, EDGE], [0, 0.3], paint("#d2d0c8", 0.05));
  const back = paint("#8f7348", 0.05);
  const floor = paint("#a99a80");
  for (const r of holes.slice(0, 3)) {
    f.reveal(r, 2, CREAM, floor);
    f.wall(r, back, [], -2);
  }
  // Door of the spa with a flower on it.
  m.box([12, 0, -1.9], [1.7, 2.7, 0.1], paint("#1d1a1c", 0.06));
  near(m, () => {
    for (const [x, y, hex] of [
      [11.8, 1.75, "#b23650"],
      [12.2, 1.2, "#c96a82"],
      [11.9, 0.65, "#a32a42"],
    ] as const)
      shape(m, "disc", [x, y, -1.84], 0, { size: 0.75, color: hex });
  });
  // Transformer doors at the western end.
  for (const x of [1.4, 3.3])
    f.box([x, 0.1, x + 1.7, 3], [0, 0.05], paint("#b3b0a4", 0.03));
  room(f, holes[3], "souvenirs", { seed: 5, z: -0.15 });
  room(f, holes[4], "salon", { seed: 6, z: -0.15 });
  const bar = paint("#2a2a2b", 0.03);
  for (const x of [17, 18.3, 19.6, 20, 21.3, 22.6, 23.8])
    m.box([x, 0, -0.08], [0.07, 3.6, 0.08], bar);
  // Smok Vape: a deep box of dull gold.
  f.box([16.9, 3.68, 20.05, 5.46], [0, 0.7], paint("#94886f", 0.12));
  const gold = {
    color: "#ece4d0",
    light: "front",
    strong: 0.5,
    deep: 0.05,
  } as const;
  letters(m, "SMOK VAPE", [18.45, 4.02, 0.7], 0, {
    high: 0.38,
    font: "bold",
    wide: 2.7,
    ...gold,
  });
  letters(m, "سموك", [19.3, 4.72, 0.7], 0, { high: 0.28, ...gold });
  letters(m, "فيب", [17.6, 4.72, 0.7], 0, { high: 0.28, ...gold });
  letters(m, "7", [18.45, 4.92, 0.7], 0, {
    high: 0.66,
    font: "heavy",
    ...gold,
  });
  // The barber: black laths with scissors over it.
  f.box([20.1, 3.82, 25.05, 5.52], [0, 0.42], paint("#17171a", 0.04));
  near(m, () => {
    for (let x = 20.2; x < 25; x += 0.17)
      m.box([x, 3.84, 0.43], [0.07, 1.66, 0.04], paint("#232327", 0.04));
  });
  const c = 22.5;
  for (const s of [-1, 1])
    shape(m, "scissors", [c + s * 0.36, 4.82, 0.46], 0, {
      size: 1.05,
      color: "#dcd9d4",
      roll: s * 0.7,
    });
  letters(m, "BARBERSHOP", [c, 4.86, 0.48], 0, {
    high: 0.24,
    font: "roman",
    color: "#d8486a",
    light: "neon",
    wide: 1.75,
  });
  near(m, () => {
    letters(m, "ALEX LE GARCON GENTS SALON", [21.55, 4.02, 0.47], 0, {
      high: 0.13,
      font: "narrow",
      wide: 2.7,
    });
    letters(m, "صالون أليكس لي جارسون للرجال", [23.85, 4.04, 0.47], 0, {
      high: 0.14,
      wide: 2.1,
    });
  });
  m.box([25.2, 3.5, 0.6], [0.12, 2.1, 0.42], paint("#1c1c20", 0.05));
  for (const s of [1, -1])
    letters(m, "SALON", [25.2 + s * 0.065, 4.55, 0.6], (s * Math.PI) / 2, {
      high: 0.26,
      stack: true,
      light: "front",
    });
  near(m, () => {
    shape(m, "scissors", [24.4, 2.3, 0.03], 0, {
      size: 1.2,
      color: "#6f7577",
      roll: 0.4,
    });
    for (let i = 0; i < 6; i++)
      block(
        m,
        [19.8, 1.9 + i * 0.13, 0.2],
        [0.16, 0.13, 0.16],
        lamp(["#c8283a", "#dcd9d4", "#2f4c9a"][i % 3], 0.4),
      );
  });
}

export function sheebani(m: Street, to: To) {
  const [a, b, c] = HOUSE;
  const y = paving(-988, 954);
  const pier = (f: Front, x: number, w = 0.6) =>
    f.box([x, FOOT - 0.3, x + w, ROOF + 1.1], [-0.4, 0.32], PANEL);
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      shops(f);
      // The western stack swings out towards the corner.
      balconies(
        f,
        0.5,
        9.5,
        (t) => 0.2 + 1.5 * Math.cos(t * Math.PI * 0.5) ** 1.5,
      );
      glassBay(f, 10.1, 16.5, "#6f8f83", 0.85);
      balconies(
        f,
        17.1,
        26.8,
        (t) =>
          t < 0.7
            ? 0.25 + 1.5 * Math.sin((t / 0.7) * Math.PI * 0.5) ** 2
            : 1.75 - Math.max(t - 0.88, 0) * 12,
        12,
      );
      for (const x of [-0.1, 9.5, 16.5, 26.8]) pier(f, x);
      canopy(f, 5.8, 16.6);
    },
    y,
  );
  onWall(
    m,
    to(b),
    to(c),
    (f) => {
      const w = f.wide;
      f.wall([0, -0.4, w, EDGE], hung("#cccbc5", 0.95, 0.62, 0.02));
      glassBay(f, 0.5, 7.5, "#4a8794", 0);
      const swing = (t: number) => 0.25 + 1.15 * Math.sin(t * Math.PI) ** 0.8;
      balconies(f, 8.1, 15, swing, 8);
      balconies(f, 15.8, 19.4, swing, 6);
      balconies(f, 20.1, 27.6, swing, 8);
      glassBay(f, 28.2, 32.2, "#4a8794", 0);
      balconies(f, 32.7, w - 0.1, (t) => 0.3 + t * 1.2, 4);
      for (const x of [0, 7.5, 15, 19.4, 27.6, 32.2]) pier(f, x, 0.55);
    },
    y,
  );
  // The body behind the loggias, with plain sides to the water.
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Point = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  const e = Math.hypot(c[0] - b[0], c[1] - b[1]);
  const k: Point = [(c[1] - b[1]) / e, -(c[0] - b[0]) / e];
  const deep = 1.76;
  const ring = [
    [a[0] + n[0] * deep, a[1] + n[1] * deep],
    [b[0] + (n[0] + k[0]) * deep, b[1] + (n[1] + k[1]) * deep],
    [c[0] + k[0] * deep, c[1] + k[1] * deep],
    [c[0] - 24, c[1] - 6.4],
  ].map((p) => to(p as Point));
  m.solid(ring, y - 0.5, y + ROOF + 0.2, PANEL, paint("#a5a298"));
}
