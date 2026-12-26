// The Waves, tower A, on Al Sayorah Street: a bowed wall of pale panels with a
// ladder of deep openings, hollow blue glass beside it, a fin that runs up into a
// curved sail over the roof. Heights and places from four photographs from the
// street, December 2026; the northern side stands on none of them. The western wing
// has its own file.
import { facade, metal, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { before, floorsOf, hung, strips } from "./marsa-kit";
import { WING, westWing } from "./marsa-waves-west";
import { near as close, type Street } from "./street-kit";
import { letters } from "./street-signs";

/** Storeys of the ladder, their height, and where it begins. */
const [N, F, FOOT] = [21, 3.51, 14.2];
/** The large opening above the ladder. */
const [WIDE0, WIDE1] = [88.3, 94];
/** Clear height of the openings. */
const OPEN = 1.5;

const PALE = "#cdd2d6";
const panels = hung(PALE, 1.15, F / 4, 1, 0.12);
const dim = hung("#b9bfc4", 1.15, F / 4, 1, 0.08);
const soffit = paint("#7d8184", 0.05);
const dark = paint("#2c3033", 0.03);
/** Mirror glass in a fine pale grid. */
const mirror = (line: string, hex: string) =>
  facade(line, hex, {
    pane: 1.12,
    storey: F / 4,
    band: 0.05,
    pier: 0.04,
    depth: 0.02,
  });
const blue = mirror("#aebfc7", "#417ea3");
const deep = mirror("#8fa2a9", "#214a57");
const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
/** From a to b in n pieces, `out(t)` metres to the right of the straight line. */
function bowed(a: Point, b: Point, n: number, out: (t: number) => number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [rx, rz] = [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
  return Array.from({ length: n + 1 }, (_, i): Point => {
    const [x, z] = mix(a, b, i / n);
    const d = out(i / n);
    return [x + rx * d, z + rz * d];
  });
}
const back = (path: Point[], by: number): Point[] =>
  path.map((p, i): Point => {
    const [a, b] = [
      path[Math.max(i - 1, 0)],
      path[Math.min(i + 1, path.length - 1)],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - ((a[1] - b[1]) / l) * by, p[1] - ((b[0] - a[0]) / l) * by];
  });

/** A curve through points, straight between them. */
const through = (list: Point[]) => (t: number) => {
  const i = Math.max(
    1,
    list.findIndex(([x]) => x >= t),
  );
  const [[a, ya], [b, yb]] = [list[i - 1], list[i]];
  return ya + ((yb - ya) * (t - a)) / (b - a);
};
/** Brim of the sail: 0 at the blue glass, 1 at the end of the ladder, 2 at the fin. */
const sail = through([
  [0, 107.4],
  [0.36, 106.3],
  [0.6, 104.9],
  [0.8, 104.2],
  [1, 105],
  [1.25, 106.3],
  [1.5, 107.8],
  [1.77, 110],
  [2, 112.8],
]);
/** Height of the hollow under the brim. */
const deepBrim = through([
  [0, 2.4],
  [0.42, 2.3],
  [0.78, 1.8],
  [1.09, 2.1],
  [1.59, 3],
  [2, 3.2],
]);

export function wavesTower(m: Street, near: (p: Point) => Point) {
  const [wallA, ladderB, fin, stripA, tip] = (
    [
      WING.wall,
      [-521.3, 799.5],
      [-511.6, 799.9],
      [-504.2, 803.6],
      [-499.4, 805.9],
    ] as Point[]
  ).map(near);
  westWing(m, near, blue);
  // The bow: one wall with the ladder cut into its right half.
  const bow = (t: number) => 0.5 + 1.5 * (4 * t * (1 - t)) ** 0.8;
  const all = bowed(wallA, ladderB, 24, bow);
  const wall = all.slice(0, 13);
  const rungs = all.slice(12);
  curtain(m, [wallA, all[0]], 0, sail(0), panels);
  curtain(m, wall, 0, WIDE1, panels);
  // At its right end the foot of the wall opens towards the entrance.
  const gate = rungs.slice(8);
  curtain(m, rungs.slice(0, 9), 0, FOOT, panels);
  curtain(m, gate, 10.4, FOOT, panels);
  const set = back(gate, 1.3);
  curtain(m, set, 6.1, 10.4, deep);
  curtain(m, [gate[0], set[0]], 0, 10.4, panels);
  m.plate({ y: 10.4, p: [...gate, ...[...set].reverse()] }, soffit);
  const [front, slabs, glass] = [new Faces(), new Faces(), new Faces()];
  const inner = back(rungs, 2.7);
  const deck = [...rungs, ...[...inner].reverse()];
  const floors = Array.from({ length: N }, (_, i) => FOOT + i * F);
  floors.forEach((y, i) => {
    curtain(m, rungs, y + OPEN, i < N - 1 ? y + F : WIDE0, panels);
  });
  floorsOf(m, deck, [...floors.map((y) => y + OPEN), WIDE1], 0, [
    soffit,
    soffit,
  ]);
  floorsOf(
    m,
    deck,
    [...floors, WIDE0].map((y) => y - 0.04),
    -0.02,
    [dim, soffit],
  );
  curtain(m, inner, FOOT, WIDE1, dark);
  curtain(m, [inner[0], rungs[0]].reverse(), FOOT, WIDE1, dim);
  // Hollow blue glass from the ladder to the fin.
  const hollow = bowed(ladderB, fin, 12, (t) => -0.4 - 2.3 * 4 * t * (1 - t));
  curtain(m, hollow, 6.1, 97.8, deep);
  curtain(m, [rungs[rungs.length - 1], hollow[0]], 0, WIDE1, dim);
  // Below it the entrance lies back in brown stone.
  const door = back([...gate, ...hollow.slice(1)], 3.2);
  curtain(m, door, 0, 6.1, hung("#8d8075", 1.2, 1.4, 1));
  m.plate(
    { y: 6.1, p: [...gate, ...hollow.slice(1), ...[...door].reverse()] },
    soffit,
  );
  // The sail over wall, ladder and glass, with a cornice and its back.
  const top = [...all, ...hollow.slice(1)];
  const last = all.length - 1;
  const share = top.map((_, i) => (i <= last ? i / last : 1 + (i - last) / 12));
  const low = (i: number) => (i < all.length ? WIDE1 : 97.8);
  curtain(m, top, low, (i) => sail(share[i]), panels);
  const behind = back(top, 1.1);
  curtain(
    m,
    [...behind].reverse(),
    WIDE1,
    (i) => sail(share[top.length - 1 - i]),
    dim,
  );
  // The brim swings out over the wall: a hollow below, a white lip in front.
  const swing = [0, 0.18, 0.62, 1.7].map((by) => back(top, -by));
  const level = (i: number, k: number) => {
    const y = sail(share[i]);
    const hollowed = deepBrim(share[i]);
    return y - hollowed + ((hollowed - 0.55) * k) / 3;
  };
  const lip = new Faces();
  for (let i = 0; i + 1 < top.length; i++) {
    const at = (k: number, j: number, y: number): [number, number, number] => [
      swing[k][j][0],
      y,
      swing[k][j][1],
    ];
    for (let k = 0; k < 3; k++)
      front.quad(
        at(k, i, level(i, k)),
        at(k, i + 1, level(i + 1, k)),
        at(k + 1, i + 1, level(i + 1, k + 1)),
        at(k + 1, i, level(i, k + 1)),
      );
    const y = [sail(share[i]), sail(share[i + 1])];
    lip.quad(
      at(3, i, y[0] - 0.55),
      at(3, i + 1, y[1] - 0.55),
      at(3, i + 1, y[1]),
      at(3, i, y[0]),
    );
    lip.quad(
      at(3, i, y[0]),
      at(3, i + 1, y[1]),
      [behind[i + 1][0], y[1], behind[i + 1][1]],
      [behind[i][0], y[0], behind[i][1]],
    );
  }
  front.into(m, paint("#c3c5c5", 0.12), soffit);
  lip.into(m, paint("#e3e5e5", 0.16));
  // A thin rail on the brim, small lamps on arms below it.
  close(m, () => {
    const grey = metal("#c3c8ca", 0.06);
    m.bar(
      swing[2].map(([x, z], i): [number, number, number] => [
        x,
        sail(share[i]) + 0.55,
        z,
      ]),
      0.03,
      grey,
      4,
    );
    const out = back(top, -1.25);
    top.forEach(([x, z], i) => {
      if (i % 2) return;
      const y = sail(share[i]);
      m.bar(
        [
          [swing[2][i][0], y - 0.05, swing[2][i][1]],
          [swing[2][i][0], y + 0.55, swing[2][i][1]],
        ],
        0.025,
        grey,
        4,
      );
      const a = y - deepBrim(share[i]) - 0.7;
      m.bar(
        [
          [x, a, z],
          [out[i][0], a - 0.25, out[i][1]],
        ],
        0.045,
        grey,
        4,
      );
      m.box(
        [out[i][0], a - 0.55, out[i][1]],
        [0.3, 0.3, 0.3],
        paint("#8f9497", 0.06),
      );
    });
  });
  // The fin, up to the point of the sail.
  before(m, hollow[hollow.length - 1], stripA, () => {
    m.box([0.1, 0, -0.9], [0.75, 112.8, 3.4], panels);
  });
  // Right of it a strip of blue glass in a pale frame, then the corner.
  const slope = (left: number, right: number) => (i: number) =>
    i ? right : left;
  curtain(m, [fin, stripA], 14.4, slope(97.4, 94), blue);
  curtain(m, [fin, stripA], slope(97.4, 94), slope(98.7, 95.3), panels);
  curtain(m, [fin, stripA], 0, 14.4, hung("#8d8075", 1.2, 1.4, 1));
  curtain(m, [stripA, tip], 0, 85.6, panels);
  const north = (
    [
      [-499.4, 805.9],
      [-500.9, 801.4],
      [-502.1, 799],
      [-507.9, 789.5],
      [-513.5, 785.1],
      [-526.4, 782.8],
      [-540, 782.7],
      [-552, 779.8],
      [-557.6, 782.2],
      WING.north,
    ] as Point[]
  ).map(near);
  curtain(m, north.slice(0, 5), 0, 85.6, blue);
  curtain(m, north.slice(4), 0, 88.6, hung(PALE, 1.8, F, 0.5, 0.1));
  strips(slabs, glass, north.slice(4, 7), floors, {
    low: 0.3,
    high: 0.7,
    rail: 1.2,
  });
  slabs.into(m, panels, soffit);
  glass.into(m, paint("#7fa9b6"));
  // Storeys behind the sail, and the lower roof at the corner.
  const place = (list: Point[]) => list.map(near);
  const flat = paint("#b9b3a6");
  m.plate(
    {
      y: 85.5,
      p: place([
        [-499.6, 805.6],
        [-501.1, 801.4],
        [-502.3, 799],
        [-508, 789.8],
        [-513.5, 785.4],
        [-516, 797],
        [-504.4, 803.3],
      ]),
    },
    flat,
  );
  m.solid(
    place([
      [-541.4, 786.6],
      [-539, 793.6],
      [-530, 796.4],
      [-520, 796],
      [-512, 796.4],
      [-505.6, 801],
      [-506.2, 796],
      [-512.4, 787],
      [-526, 784],
    ]),
    80,
    96.4,
    dim,
    flat,
  );
  sign(m, all);
  flag(m, rungs);
}

/** THE WAVES and DAMAC in gold on the foot of the bow, under a golden wave. */
function sign(m: Street, all: Point[]) {
  before(m, all[9], all[13], (l) => {
    const gold = {
      color: "#c9a24c",
      metal: true,
      deep: 0.08,
      side: "#8a6a2c",
    };
    letters(m, "THE WAVES", [l / 2 + 0.3, 5.3, 0.45], 0, {
      ...gold,
      high: 1.15,
      wide: 7.4,
      font: "roman",
    });
    letters(m, "DAMAC", [l / 2 + 0.4, 3.8, 0.45], 0, {
      ...gold,
      high: 0.72,
      wide: 4.9,
      font: "roman",
    });
    // Thin at the left, broad in the middle, a point that rises at the right.
    m.sheet(
      20,
      1,
      (u, v): [number, number, number] => [
        l / 2 - 3.4 + u * 7.3,
        6.72 +
          0.22 * Math.sin(Math.PI * 1.3 * u) +
          1.45 * u ** 4 +
          v * 0.62 * Math.sin(Math.PI * u ** 0.85) ** 0.7,
        0.47,
      ],
      metal("#c9a24c", 0.25),
    );
  });
}

/** The flag as a banner over four storeys of the ladder. */
function flag(m: Street, rungs: Point[]) {
  before(m, rungs[4], rungs[8], (l) => {
    const [x, w, y0, y1] = [l / 2, 2.9, 12.5, 26.6];
    const cloth = (x0: number, x1: number, a: number, b: number, hex: string) =>
      m.box([(x0 + x1) / 2, a, 0.3], [x1 - x0, b - a, 0.03], paint(hex, 0.25));
    cloth(x - w / 2, x + w / 2, y1 - 3.5, y1, "#c8202f");
    cloth(x - w / 2, x - w / 6, y0, y1 - 3.5, "#17181a");
    cloth(x - w / 6, x + w / 6, y0, y1 - 3.5, "#f1f1ee");
    cloth(x + w / 6, x + w / 2, y0, y1 - 3.5, "#1b6b43");
  });
}
