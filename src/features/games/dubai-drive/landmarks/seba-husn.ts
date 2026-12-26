// Al Husn Marina: silver panels, corner loggias and balconies that swing in and out
// from floor to floor, round blue windows and a pinkish back part. After photographs
// from the street, December 2026; the far sides follow the two seen ones.
import { facade, metal, paint, tile } from "./coat";
import type { Point } from "./kit";
import { bow, cells, porthole, skirt, tube, wave } from "./seba-balcony";
import { paving } from "./seba-plan";
import { type Front, hung, onWall, type Rect } from "./seba-walls";
import type { Street } from "./street-kit";
import { faces, near } from "./street-shapes";
import { letters, shape } from "./street-signs";

type To = (p: Point) => Point;

const SILVER = hung("#c0c2c6", 1.75, 1.2, 0.03);
const PLAIN = paint("#c0c2c6", 0.04);
const UNDER = paint("#83827f", 0.02);
const PINK = hung("#d8c2ae", 40, 3.6, 0.03);
const BLUE = "#2563b4";
const F = 3.6;
const TOP = 32.3;
/** Foot of the parapet of the lowest open floor. */
const LOW = 12;

/** Straight parapet of a corner loggia with its two steel bars. */
function parapet(f: Front, x0: number, x1: number, y: number, z = 0) {
  f.box([x0, y, x1, y + 1.8], [-0.35, z], SILVER);
  near(f.m, () => {
    for (const v of [2, 2.25])
      tube(
        f,
        [
          [x0, z],
          [x1, z],
        ],
        y + v,
        0.12,
      );
  });
}

/** Towards the street, x from the west. */
function street(f: Front) {
  const { m } = f;
  const w = f.wide;
  // Western pier with a square opening on every floor.
  const pier = Array.from(
    { length: 7 },
    (_, k): Rect => [0.55, 5.5 + F * k, 2.75, 7.2 + F * k],
  );
  f.wall([0, 3.6, 3.2, TOP + 0.4], SILVER, pier, 0.5);
  m.at(0, 0, 0.5, 0, () => {
    for (const r of pier)
      f.loggia(r, SILVER, { deep: 1.1, glass: "#2d3b44", bars: [0.5] });
    porthole(f, 1.65, 30.9, 0.72, { glass: "#3c4f63" });
  });
  faces(
    m,
    [
      [3.2, 3.6, 0.5],
      [3.2, 3.6, 0],
      [3.2, TOP + 0.4, 0],
      [3.2, TOP + 0.4, 0.5],
    ],
    SILVER,
  );
  const small: Rect = [5.2, 6.4, 6.9, 7.9];
  f.wall([3.2, 4.6, 8, TOP], SILVER, [small]);
  f.window(small, SILVER, { deep: 0.4, glass: "#32414c", bars: [0.5] });
  f.wall([0, -0.5, 8, 4.6], SILVER, [[0.4, 0, 3, 3.4]], -1.4);
  f.wall([0.4, 0, 3, 3.4], paint("#3a3a3c"), [], -1.8);
  faces(
    m,
    [
      [0, 3.6, -1.4],
      [8, 3.6, -1.4],
      [8, 3.6, 0.5],
      [0, 3.6, 0.5],
    ],
    UNDER,
  );
  // Behind the balconies: dark glass doors between silver piers.
  cells(f, [8, w], LOW + 1.4, 5, {
    storey: F,
    open: [2.5, 2.2],
    wall: "#a9abae",
    glass: "#2b3840",
    deep: 0.2,
    across: 6,
    z: -2.4,
  });
  f.wall([8, 30, w, TOP], SILVER);
  faces(
    m,
    [
      [8, 30, -2.4],
      [w, 30, -2.4],
      [w, 30, 0],
      [8, 30, 0],
    ],
    UNDER,
  );
  faces(
    m,
    [
      [8, 8, 0],
      [8, 8, -2.4],
      [8, 30, -2.4],
      [8, 30, 0],
    ],
    SILVER,
  );
  for (let k = 0; k < 5; k++) {
    const y = LOW + F * k;
    // Every second floor swings out where the one below swings in.
    const hump = (x: number, c: number, wide: number) =>
      Math.exp(-(((x - c) / wide) ** 2));
    const line = wave(8, w - 3.7, 20, (t) => {
      const x = 8 + (w - 11.7) * t;
      return k % 2
        ? 1.1 * hump(x, 12.6, 2.2) - 1.3 * hump(x, 17.8, 2.3)
        : 1.2 * hump(x, 16, 2.2) -
            1.1 * hump(x, 11, 2) -
            1 * hump(x, 20.2, 1.6);
    });
    skirt(f, line, y, y + 1.35, { front: PLAIN, under: UNDER }, -2.4);
    near(m, () => {
      for (const v of [1.55, 1.8]) tube(f, line, y + v, 0.1);
    });
    parapet(f, w - 3.7, w, y);
    f.box([w - 3.7, y, w, y + 0.3], [-2.4, -0.3], UNDER);
  }
  // Lowest balcony: a round bowl with green letters.
  const [a, b] = [13.6, w - 1.8];
  const bowl = bow(a, b, 1.7, 14, 0.7);
  skirt(f, bowl, 8.3, 9.9, { front: PLAIN, under: UNDER }, -2.4);
  near(m, () => {
    for (const v of [10.1, 10.35]) tube(f, bowl, v, 0.1);
  });
  const out = (x: number) =>
    1.7 * Math.max(Math.sin(((x - a) / (b - a)) * Math.PI), 0) ** 0.7;
  for (const [text, x] of [
    ["الحصن", 20.5],
    ["مارينا", 17.4],
  ] as const)
    letters(
      m,
      text,
      [x, 8.95, out(x) + 0.03],
      -Math.atan2(out(x + 0.9) - out(x - 0.9), 1.8),
      { high: 0.62, color: "#3f8f63", side: "#2f6b4a", deep: 0.12, wide: 2.5 },
    );
  // Ground floor: flush to the small round window, then hollow under the bowl.
  f.wall([8, -0.5, 17, 8.3], SILVER);
  porthole(f, 13, 6.2, 0.62, { glass: "#8d9296" });
  f.window([11.8, 1.2, 13.4, 3.6], SILVER, { deep: 0.02, glass: "#46525a" });
  onWall(m, [17, 0], [w - 1.2, -4.6], (g) => {
    g.wall([0, -0.5, g.wide, 8.3], SILVER);
    porthole(g, g.wide * 0.45, 5.9, 1.08, { glass: "#4f9ccb" });
  });
  f.box([w - 1.9, -0.5, w, 12], [-0.6, 0], SILVER);
  // Steps before the entrance.
  for (let i = 0; i < 4; i++)
    m.box(
      [15.6, -0.1, 0.5 + 0.35 * (3 - i)],
      [4.4, 0.1 + 0.15 * (i + 1), 0.4 + 0.35 * i * 0],
      tile("#8f9399", 0.02),
    );
}

/** Towards the gym: loggias, portholes, the blade, then the pinkish part. */
function side(f: Front, words: boolean) {
  const { m } = f;
  const w = f.wide;
  const holes = Array.from(
    { length: 5 },
    (_, k): Rect => [0, LOW + 1.8 + F * k, 1.85, LOW + F * (k + 1)],
  );
  f.wall([0, 4, 6.3, TOP], SILVER, holes);
  for (const r of holes) {
    f.reveal([r[0], r[1], r[2], r[3]], 2.2, UNDER);
    near(m, () => {
      for (const v of [0.2, 0.45])
        tube(
          f,
          [
            [r[0], 0],
            [r[2], 0],
          ],
          r[1] + v,
          0.12,
        );
    });
  }
  for (let k = 0; k < 5; k++)
    porthole(f, 4, 11.6 + F * k, 1.1, { glass: BLUE });
  // The back part with small and wide windows, its roof in steps.
  const at = (x: number, half: number, high: number, foot: number) =>
    Array.from(
      { length: 6 },
      (_, k): Rect => [
        x - half,
        foot + 3.68 * k,
        x + half,
        foot + high + 3.68 * k,
      ],
    );
  const little = at(10.4, 0.4, 0.75, 12.35);
  const wide = at(13.7, 0.9, 1, 12.1);
  const last = at(22.2, 0.9, 1, 9.5).slice(0, 5);
  const loggia: Rect[] = [3, 4].map(
    (k): Rect => [16.8, 12 + 3.68 * k, 18.4, 13.9 + 3.68 * k],
  );
  const holes2 = [...little, ...wide];
  f.wall([6.3, 4, 16.4, 36.6], PINK, holes2);
  f.wall([16.4, 4, 18.6, 32.6], PINK, loggia);
  // Behind it the side steps back under a storey of blue glass.
  onWall(m, [18.6, 0], [18.6, -5], (g) => g.wall([0, 4, 5, 32.6], PINK));
  m.at(0, 0, -5, 0, () => {
    f.wall([18.6, 4, w, 28], PINK, last);
    f.wall(
      [18.6, 28, w, 34],
      facade("#2a6cb4", "#1f74c4", {
        pane: 1.5,
        storey: 1.5,
        band: 0.04,
        pier: 0.04,
      }),
    );
    for (const r of last)
      f.window(r, PINK, { deep: 0.16, glass: "#2d5fa6", frame: "#e9e9e6" });
  });
  for (const r of [...little, ...wide])
    f.window(r, PINK, {
      deep: 0.16,
      glass: "#2d5fa6",
      frame: "#e9e9e6",
      bars: r[2] - r[0] > 1 ? [0.62] : [0.5],
    });
  for (const r of loggia)
    f.loggia(r, PINK, { deep: 1.2, glass: "#3b4c5a", bars: [0.5] });
  near(m, () => {
    m.box([6.3, 4, 0.06], [0.07, 28, 0.07], paint("#b07a4a"));
  });
  if (!words) return;
  blade(f);
}

/** White panel with the name of the gym, one letter under the other. */
function blade(f: Front) {
  const { m } = f;
  f.box([0.1, 7.7, 1.75, 13.4], [0, 0.14], paint("#e3e2de", 0.12));
  f.box([0.1, 12.55, 1.75, 13.4], [0.14, 0.18], paint("#5b6168", 0.05));
  const orange = { color: "#d9713a", side: "#b0552a", deep: 0.1 } as const;
  letters(m, "24/7", [0.93, 12.97, 0.185], 0, {
    high: 0.5,
    font: "bold",
    color: "#eef0f0",
    wide: 1.3,
  });
  letters(m, "THE MARINA", [0.93, 12.3, 0.145], 0, {
    ...orange,
    high: 0.17,
    font: "bold",
    wide: 1.4,
    deep: 0.03,
  });
  for (const [i, c] of ["G", "Y", "M"].entries())
    letters(m, c, [0.93, 11.35 - i * 1.4, 0.145], 0, {
      ...orange,
      high: 0.92,
      font: "slab",
      light: "front",
      strong: 0.25,
      wide: i === 2 ? 1.35 : 1.05,
    });
  shape(m, "disc", [3.1, 5.4, 0.02], 0, { size: 0.01, color: "#c0c2c6" });
}

export function husn(m: Street, to: To) {
  // Corners of the front part south-west and south-east, then back.
  const a: Point = [-1137.1, 904.1];
  const b: Point = [-1112.1, 911.4];
  const c: Point = [-1102.5, 878.8];
  const d: Point = [-1127.5, 871.5];
  const base = paving(-1118, 900);
  onWall(m, to(a), to(b), street, base);
  onWall(m, to(b), to(c), (f) => side(f, true), base);
  onWall(
    m,
    to(c),
    to(d),
    (f) => {
      f.wall([0, -0.5, f.wide, 6], PINK);
      cells(f, [0, f.wide], 7, 7, {
        storey: F,
        open: [1.8, 1.1],
        wall: "#d8c2ae",
        glass: "#35587f",
        deep: 0.16,
        across: 5,
      });
      f.wall([0, 31, f.wide, 32.6], PINK);
    },
    base,
  );
  onWall(
    m,
    to(d),
    to(a),
    (f) => {
      f.wall([0, 4, f.wide - 6.3, 32.6], PINK);
      for (const x of [6, 13, 20])
        cells(f, [x, x + 3], 9, 6, {
          storey: F,
          open: [1.8, 1.1],
          wall: "#d8c2ae",
          glass: "#35587f",
          deep: 0.16,
          z: 0.02,
        });
      f.wall([f.wide - 6.3, 4, f.wide, TOP], SILVER);
      for (let k = 0; k < 5; k++)
        porthole(f, f.wide - 4, 11.6 + F * k, 1.1, { glass: BLUE });
      f.wall([0, -0.5, f.wide, 4], SILVER, [], -0.2);
    },
    base,
  );
  // Roofs, the raised part and the block of blue glass behind it.
  const along = (p: Point, q: Point, t: number): Point => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
  ];
  const [t0, t1] = [6.3 / 34, 16.4 / 34];
  const roof = paint("#a9a59c");
  m.plate(
    {
      y: base + TOP - 0.9,
      p: [a, b, along(b, c, t0), along(a, d, t0)].map(to),
    },
    roof,
  );
  m.plate(
    { y: base + 31.6, p: [along(a, d, t1), along(b, c, t1), c, d].map(to) },
    roof,
  );
  const [p, q] = [along(b, c, (t0 + t1) / 2), along(a, d, (t0 + t1) / 2)];
  const turn = Math.atan2(-7.3, 25);
  const mid: Point = [p[0] * 0.8 + q[0] * 0.2, p[1] * 0.8 + q[1] * 0.2];
  const [x, z] = to(mid);
  m.at(x, base, z, turn, () => {
    const pink = paint("#d8c2ae", 0.03);
    // The front of the raised part looks over the lower roof.
    m.box([-0.1, TOP - 1, 0], [10.2, 5.2, 10.05], pink);
    m.box(
      [-4.6, 28, -13],
      [15, 6.2, 9],
      facade("#2a6cb4", "#1f74c4", {
        pane: 1.5,
        storey: 1.7,
        band: 0.04,
        pier: 0.04,
      }),
    );
    m.box([-4.6, 34.2, -13], [15.6, 0.7, 9.6], metal("#9fb0b3", 0.05));
  });
}
