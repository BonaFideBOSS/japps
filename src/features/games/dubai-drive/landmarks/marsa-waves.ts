// The Waves, tower A, on Al Sayorah Street: a bowed wall of pale panels with a
// ladder of deep openings, hollow blue glass beside it, a fin that runs up into a
// curved sail over the roof, balconies at its western edge. After photographs from
// the street, December 2026; the northern side stands on none of them.
import { facade, metal, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { before, floorsOf, hung, sheet, strips } from "./marsa-kit";
import { near as close, type Street } from "./street-kit";
import { letters } from "./street-signs";

/** Storeys of the ladder, their height, and where it begins. */
const [N, F, FOOT] = [25, 3.33, 13.1];
const TOP = FOOT + N * F;

const PALE = "#cdd2d6";
const panels = hung(PALE, 0.9, 0.84, 1, 0.12);
const dim = hung("#b9bfc4", 0.9, 0.84, 1, 0.08);
const soffit = paint("#7d8184", 0.05);
const dark = paint("#2c3033", 0.03);
const blue = facade("#8fa3ad", "#2b6284", {
  pane: 1.12,
  storey: 1.11,
  band: 0.045,
  pier: 0.045,
  depth: 0.02,
});
const deep = facade("#75898f", "#1d4050", {
  pane: 1.12,
  storey: 1.11,
  band: 0.045,
  pier: 0.045,
  depth: 0.02,
});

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

/** Edge of the sail: low over the blue glass, steep towards the fin. */
const sail = (t: number) => 109.6 + 8 * t + 7.5 * t ** 3;

export function wavesTower(m: Street, near: (p: Point) => Point) {
  const [glassA, wallA, ladderB, fin, stripA, tip] = (
    [
      [-546, 792.7],
      [-538.3, 796.1],
      [-521.3, 799.5],
      [-511.6, 799.9],
      [-504.2, 803.6],
      [-501.9, 805],
    ] as Point[]
  ).map(near);

  // Blue glass left of the bow, from the ground to the roof.
  curtain(m, [glassA, wallA], 0, 99, blue);
  curtain(m, [glassA, wallA], 99, 100.6, panels);
  // The bow: one wall with the ladder cut into its right half.
  const bow = (t: number) => 0.5 + 1.5 * (4 * t * (1 - t)) ** 0.8;
  const all = bowed(wallA, ladderB, 24, bow);
  const wall = all.slice(0, 13);
  const rungs = all.slice(12);
  curtain(m, [wallA, all[0]], 0, sail(0), panels);
  curtain(m, wall, 0, TOP + 4.9, panels);
  curtain(m, rungs, 0, FOOT, panels);
  const [front, glass] = [new Faces(), new Faces()];
  const inner = back(rungs, 2.7);
  const deck = [...rungs, ...[...inner].reverse()];
  for (let i = 0; i < N; i++) {
    const y = FOOT + i * F;
    curtain(m, rungs, y + 1.36, y + F, panels);
  }
  const floors = Array.from({ length: N }, (_, i) => FOOT + i * F);
  floorsOf(
    m,
    deck,
    floors.map((y) => y + 1.36),
    0,
    [soffit, soffit],
  );
  floorsOf(
    m,
    deck,
    floors.map((y) => y - 0.04),
    -0.02,
    [dim, soffit],
  );
  curtain(m, inner, FOOT, TOP + 4.9, dark);
  curtain(m, [inner[0], rungs[0]].reverse(), FOOT, TOP + 4.9, dim);
  m.plate({ y: TOP + 0.02, p: deck }, dim);
  // Hollow blue glass from the ladder to the fin.
  const hollow = bowed(ladderB, fin, 12, (t) => -0.4 - 2.3 * 4 * t * (1 - t));
  curtain(m, hollow, 4.2, (i) => 104 + 10.6 * (i / 12) ** 1.3, deep);
  curtain(m, [rungs[rungs.length - 1], hollow[0]], 0, TOP + 4.9, dim);
  // Below it the entrance lies back in brown stone.
  const door = back(hollow, 3.2);
  curtain(m, door, 0, 4.2, hung("#8d8075", 1.2, 1.4, 1));
  m.plate({ y: 4.2, p: [...hollow, ...[...door].reverse()] }, soffit);
  // The sail over wall, ladder and glass, with a cornice and its back.
  const top = [...all, ...hollow.slice(1)];
  const share = top.map((_, i) => i / (top.length - 1));
  const low = (i: number) =>
    i < all.length
      ? TOP + 4.9
      : 104 + 10.6 * ((i - all.length + 1) / 12) ** 1.3;
  curtain(m, top, low, (i) => sail(share[i]), panels);
  const behind = back(top, 1.1);
  curtain(
    m,
    [...behind].reverse(),
    TOP,
    (i) => sail(share[top.length - 1 - i]),
    dim,
  );
  const rim = back(top, -0.28);
  curtain(
    m,
    rim,
    (i) => sail(share[i]) - 1.1,
    (i) => sail(share[i]) + 0.1,
    paint("#d9dcdd", 0.14),
  );
  for (let i = 0; i + 1 < top.length; i++) {
    const y = [sail(share[i]) + 0.1, sail(share[i + 1]) + 0.1];
    front.quad(
      [rim[i][0], y[0], rim[i][1]],
      [rim[i + 1][0], y[1], rim[i + 1][1]],
      [behind[i + 1][0], y[1], behind[i + 1][1]],
      [behind[i][0], y[0], behind[i][1]],
    );
  }
  front.into(m, paint("#c4c8ca", 0.1), soffit);
  // Steel rim with small lamps before the cornice.
  close(m, () => {
    const out = back(top, -1.9);
    m.bar(
      out.map(([x, z], i): [number, number, number] => [
        x,
        sail(share[i]) - 0.5,
        z,
      ]),
      0.07,
      metal("#c3c8ca", 0.06),
      5,
    );
    out.forEach(([x, z], i) => {
      if (i % 2) return;
      const y = sail(share[i]) - 0.55;
      m.bar(
        [
          [rim[i][0], y, rim[i][1]],
          [x, y, z],
        ],
        0.04,
        metal("#c3c8ca", 0.06),
        4,
      );
      m.box([x, y - 0.22, z], [0.24, 0.2, 0.24], paint("#9ea3a6", 0.06));
    });
  });
  // The fin, up to the point of the sail.
  before(m, hollow[hollow.length - 1], stripA, () => {
    m.box([0.1, 0, -0.9], [0.75, 126, 3.4], panels);
  });
  // Right of it a strip of blue glass in a pale frame, then the corner.
  curtain(m, [fin, stripA], 14.4, 114.8, blue);
  curtain(m, [fin, stripA], 114.8, 116.6, panels);
  curtain(m, [fin, stripA], 0, 14.4, hung("#8d8075", 1.2, 1.4, 1));
  curtain(m, [stripA, tip], 0, 106, panels);
  const north = (
    [
      [-501.9, 805],
      [-503.1, 801.2],
      [-502.1, 799],
      [-507.9, 789.5],
      [-513.5, 785.1],
      [-526.4, 782.8],
      [-540, 782.7],
      [-552, 779.8],
      [-557.6, 782.2],
      [-557, 787.4],
    ] as Point[]
  ).map(near);
  curtain(m, north.slice(0, 5), 0, 104.6, blue);
  curtain(m, north.slice(4), 0, 97, hung(PALE, 1.8, F, 0.5, 0.1));
  strips(front, glass, north.slice(4, 7), floors.slice(0, 24), {
    low: 0.3,
    high: 0.7,
    rail: 1.2,
  });
  front.into(m, panels, soffit);
  glass.into(m, paint("#7fa9b6"));
  westEnd(m, near, floors);
  // Roof behind the sail.
  const ring = (
    [
      [-552, 785],
      [-546, 791],
      [-530, 796],
      [-506, 799],
      [-504, 797],
      [-512, 786],
      [-526, 783.4],
      [-549, 781.6],
    ] as Point[]
  ).map(near);
  m.plate({ y: 96.9, p: ring }, paint("#b9b3a6"));
  m.solid(
    ring.map(([x, z]): Point => mix([x, z], near([-526, 790]), 0.3)),
    96.9,
    104.4,
    dim,
    paint("#b9b3a6"),
  );
  sign(m, all);
  flag(m, rungs);
}

/** Balconies with glass before dark windows, one above the other at the edge. */
function westEnd(m: Street, near: (p: Point) => Point, floors: number[]) {
  const [a, b] = [near([-557, 787.4]), near([-546, 792.7])];
  before(m, a, b, (l) => {
    m.box([l - 0.9, 0, -1.4], [1.8, 96.5, 2.8], panels);
    sheet(m, [0, l - 1.8], [FOOT - F, FOOT + F * 22.6], -1.6, deep);
    m.box([l / 2 - 1, 0, -1.2], [l - 1.8, FOOT - F, 2.4], dim);
    const [f, g] = [new Faces(), new Faces()];
    const path: Point[] = [
      [-1.2, -1.6],
      [-0.9, 0.7],
      [l - 4.2, 1.5],
      [l - 1.9, -1.6],
    ];
    strips(f, g, path, floors.slice(0, 22), {
      low: 0.34,
      high: 0.08,
      rail: 1.12,
    });
    f.into(m, paint("#c2c7ca", 0.1), soffit);
    g.into(m, paint("#86aab4"));
    m.box([l / 2 - 1.2, FOOT + F * 22.4, -1.2], [l - 1, 3.4, 2.6], dim);
  });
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
    letters(m, "THE WAVES", [l / 2 + 0.2, 6.5, 0.5], 0, {
      ...gold,
      high: 0.95,
      wide: 7,
      font: "roman",
    });
    letters(m, "DAMAC", [l / 2 + 0.2, 4.7, 0.5], 0, {
      ...gold,
      high: 0.6,
      wide: 3.9,
      font: "roman",
    });
    m.sheet(
      16,
      1,
      (u, v): [number, number, number] => [
        l / 2 - 3 + u * 6.8,
        7.7 +
          2 * (u - 0.34) ** 2 * 1.7 +
          v * 0.85 * Math.sin(Math.PI * u) ** 0.6,
        0.52,
      ],
      metal("#c9a24c", 0.25),
    );
  });
}

/** The flag as a banner over four storeys of the ladder. */
function flag(m: Street, rungs: Point[]) {
  before(m, rungs[4], rungs[7], (l) => {
    const [x, w, y0, y1] = [l / 2, 2.9, FOOT + 0.3, FOOT + F * 4 + 0.3];
    const cloth = (x0: number, x1: number, a: number, b: number, hex: string) =>
      m.box([(x0 + x1) / 2, a, 0.75], [x1 - x0, b - a, 0.03], paint(hex, 0.25));
    cloth(x - w / 2, x + w / 2, y1 - 3.3, y1, "#c8202f");
    cloth(x - w / 2, x - w / 6, y0, y1 - 3.3, "#17181a");
    cloth(x - w / 6, x + w / 6, y0, y1 - 3.3, "#f1f1ee");
    cloth(x + w / 6, x + w / 2, y0, y1 - 3.3, "#1b6b43");
  });
}
