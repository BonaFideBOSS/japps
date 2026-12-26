// The Torch and Marina Heights beside Al Shorta Street, behind Marina Gate.
import {
  dome,
  facade,
  grow,
  louvres,
  metal,
  oval,
  paint,
  turned,
  type Vec,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  decked,
  each,
  floors,
  from,
  hoop,
  looks,
  middle,
  on,
  type Strip,
  shop,
  sized,
  swell,
  type Tower,
  veil,
} from "./marina-north-kit";
import { spire } from "./marina-north-princess";

const TORCH: Point[] = [
  [790.5, -1137.6],
  [765.1, -1107.1],
  [795.2, -1082.3],
  [820.6, -1112.9],
];
const TORCH_BASE: Point[] = [
  [796, -1151.9],
  [753.9, -1100.7],
  [792.3, -1069.4],
  [834.4, -1120.6],
];

/** Half a palm leaf in a square: curved ribs that fan out from its stem. */
function palmLeaf(f: Faces, [x, y]: Point, [w, h]: Point, way: number) {
  const at = (u: number, v: number, z: number): Vec => {
    const [a, b] = [way & 1 ? 1 - u : u, way & 2 ? 1 - v : v];
    return [x + a * w, y + b * h, z];
  };
  const flip = way === 1 || way === 2;
  const strip = (p: Point[], thick: number) => {
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nx, ny] = [
        ((a[1] - b[1]) / l) * thick,
        ((b[0] - a[0]) / l) * thick,
      ];
      const q = [
        at(a[0] - nx, a[1] - ny, 0.2),
        at(b[0] - nx, b[1] - ny, 0.2),
        at(b[0] + nx, b[1] + ny, 0.2),
        at(a[0] + nx, a[1] + ny, 0.2),
      ];
      if (flip) q.reverse();
      f.quad(q[0], q[1], q[2], q[3]);
    }
  };
  // The stem bends from one corner to the other; ribs leave it on both sides.
  const stem = (t: number): Point => [t, t ** 1.6];
  strip([0, 0.35, 0.7, 1].map(stem), 0.035);
  for (let i = 1; i < 7; i++) {
    const [a, b] = stem(i / 7.4);
    strip(
      [
        [a, b],
        [a - 0.06, b + (1 - b) * 0.45],
        [a * 0.55, Math.min(1, b + (1 - b) * 0.95)],
      ],
      0.032,
    );
    strip(
      [
        [a, b],
        [a + (1 - a) * 0.5, b * 0.82],
        [Math.min(1, a + (1 - a) * 0.96), b * 0.35],
      ],
      0.032,
    );
  }
  strip(
    [
      [0, 0.02],
      [1, 0.02],
    ],
    0.02,
  );
  strip(
    [
      [0.02, 0],
      [0.02, 1],
    ],
    0.02,
  );
}

/** The Torch, 352 m: a white grid that swells, a slimmer shaft of ribbon glass above. */
export const torch: Tower = (m, signs) => {
  const c = middle(TORCH);
  const F = 3.68;
  const { deep, ribbon } = looks(F);
  const white = paint("#d3d5d4", 0.14);
  const grid = facade("#ccd0d0", "#2b5674", {
    pane: 3.1,
    storey: F,
    band: 0.27,
    pier: 0.26,
    depth: 0.6,
  });
  const open = deep("#c4c8c8", "#22292e", 0.32, 3.4, 0.16);
  const foot = 17;
  const step = 218;
  const lower: Strip[] = [
    { w: 0.09, f: open, z: -0.3 },
    { w: 0.035, f: white, z: 0.7 },
    { w: 0.25, f: grid, z: 0.4, bow: 0.8 },
    {
      w: 0.25,
      f: facade("#c4c8c8", "#1d2a33", {
        pane: 3.1,
        storey: F,
        band: 0.3,
        pier: 0.24,
        depth: 1.3,
      }),
      z: 0.6,
      bow: 1.4,
    },
    { w: 0.25, f: grid, z: 0.4, bow: 0.8 },
    { w: 0.035, f: white, z: 0.7 },
    { w: 0.09, f: open, z: -0.3 },
  ];
  body(m, TORCH, foot, step, [lower], white, white, 310);
  m.solid(grow(TORCH, 0.9), step, step + 3, louvres("#9aa0a2", 3, 0.5), white);
  m.solid(grow(TORCH, 1.3), step + 3, step + 4, white, white);
  const slim = sized(TORCH, 0.84);
  const upper: Strip[] = [
    { w: 0.16, f: grid },
    { w: 0.04, f: white, z: 0.9 },
    { w: 0.6, f: ribbon("#aebcc4", "#24557c", 0.26, 2.4), z: 0.3, bow: 3.2 },
    { w: 0.04, f: white, z: 0.9 },
    { w: 0.16, f: grid },
  ];
  for (const [y0, y1] of [
    [step + 4, 264],
    [267.5, 318],
  ])
    body(m, slim, y0, y1, [upper], white, white, 310);
  m.solid(grow(slim, 0.7), 264, 267.5, louvres("#a8a49b", 3, 0.5), white);
  // Horns at the corners and round frames between them close the top.
  const walls = from(slim, 310);
  for (const s of walls)
    on(m, s, () => {
      const f = new Faces();
      const h = s.w / 2;
      for (const x of [-1, 1]) {
        const at = (u: number, y: number, z: number): Vec => [x * u, y, z];
        f.quad(
          at(h - 6, 318, 0.6),
          at(h + 0.6, 318, 0.6),
          at(h + 1.5, 340, 1.5),
          at(h - 5, 327, 0.6),
        );
        f.quad(
          at(h - 6, 318, -1),
          at(h - 5, 327, -1),
          at(h + 1.5, 340, 0.4),
          at(h + 0.6, 318, -1),
        );
      }
      const path = swell(-h * 0.62, h * 0.62, 0.3, 3.2);
      for (const y of [318, 322, 326, 330])
        f.slab([[-h * 0.62, 0], ...path, [h * 0.62, 0]], y, y + 0.7);
      block(f, [-h, h], [318, 320], [0, 0.7]);
      f.into(m, white);
      panel(
        m,
        -h * 0.6,
        h * 0.6,
        318,
        329,
        0.1,
        ribbon("#8f9aa0", "#2d4d63", 0.2),
      );
    });
  m.at(c[0], 0, c[1], 0, () => {
    m.solid(
      oval(11, 11, 24),
      318,
      332,
      ribbon("#c3c9ca", "#38576a", 0.4),
      white,
    );
    turned(m, [0, 332, 0], dome(9.5, 8, 6), paint("#cfd4d3", 0.7), 20);
    for (const y of [334, 336.4, 338.6])
      m.solid(
        oval(9.6 - (y - 332) * 0.55, 9.6 - (y - 332) * 0.55, 20),
        y,
        y + 0.5,
        white,
        white,
      );
    spire(m, [0, 0], 339, 352, 0.5);
  });
  for (const s of from(TORCH, 310))
    decked(
      m,
      s,
      lower,
      [0, 3, 6],
      floors(foot, F, 54, 1),
      0.9,
      white,
      metal("#8ea3a8", 0.05),
    );
  // Parking behind palm leaves cut out of white screens; glass at street level.
  const beige = paint("#cdc0aa", 0.16);
  const shade = paint("#6f6b62", 0.08);
  const ribs = paint("#efece2", 0.25);
  each(m, from(TORCH_BASE, 309), (s, k) => {
    const h = s.w / 2;
    const f = new Faces();
    if (k === 2) {
      panel(m, -h, h, 0, foot, 0, beige);
      return;
    }
    panel(m, -h, h, 5.4, foot, 0, beige);
    panel(m, -h, h, 0, 5.4, -0.8, shop("#6f8a8a", "#1f7f86"));
    const n = Math.round(s.w / 9.4);
    for (let i = 0; i < n; i++) {
      const [x0, x1] = [-h + (i * s.w) / n + 1, -h + ((i + 1) * s.w) / n - 1];
      panel(m, x0, x1, 6.6, foot - 0.8, 0.04, shade);
      hoop(f, [x0 - 0.2, x1 + 0.2], [6.4, foot - 0.6], [0, 0.35], 0.25);
      block(f, [x0 - 1.5, x0 - 0.7], [0, 5.4], [-0.8, 0.1]);
      const [cols, rows] = [3, 4];
      const [w, high] = [(x1 - x0) / cols, (foot - 7.4) / rows];
      const leaves = new Faces();
      for (let c = 0; c < cols; c++)
        for (let r = 0; r < rows; r++)
          palmLeaf(
            leaves,
            [x0 + c * w, 6.6 + r * high],
            [w, high],
            (i * 5 + c * 3 + r * 7 + k) % 4,
          );
      leaves.into(m, ribs);
    }
    block(f, [-h, h], [5.2, 5.9], [-0.8, 0.5]);
    f.into(m, paint("#d9cfbb", 0.2));
    // Four square canvases, each on one white mast, with its corners pulled up.
    const canvas = paint("#ece7db", 0.35);
    if (k === 1 || k === 3)
      for (let i = 0; i < 4; i++) {
        const x = -10.5 + i * 7;
        const corner = (u: number, v: number): Vec => [
          x + u * 2.9,
          4.4 + 0.55 * Math.abs(u * v),
          3.4 + v * 2.9,
        ];
        for (const [a, b] of [
          [0, 1],
          [-1, 0],
        ])
          for (const [c, d] of [
            [0, 1],
            [-1, 0],
          ]) {
            f.quad(corner(a, d), corner(b, d), corner(b, c), corner(a, c));
            f.quad(corner(a, c), corner(b, c), corner(b, d), corner(a, d));
          }
        f.into(m, canvas);
        m.bar(
          [
            [x, 0, 3.4],
            [x, 4.4, 3.4],
          ],
          0.09,
          paint("#e4e4e0", 0.2),
          8,
        );
      }
  });
  m.plate({ y: foot - 0.3, p: TORCH_BASE }, paint("#b9b2a2"));
  signs.push([
    "THE TORCH",
    9,
    "#3b4a55",
    from(TORCH_BASE, 219)[0],
    0,
    15.4,
    0.5,
  ]);
};

const HEIGHTS: Point[] = [
  [902.3, -1055.1],
  [879, -1042.3],
  [866.1, -1019.8],
  [885.5, -999.7],
  [908, -1015.1],
  [918.4, -1040.3],
];
const HEIGHTS_BASE: Point[] = [
  [897.5, -1070.7],
  [851.5, -1016.9],
  [888.4, -988.2],
  [926.4, -1029.1],
  [924.4, -1043.9],
];

/** Marina Heights, 208 m: tan stone with loggias, and a grey brim round the roof. */
export const marinaHeights: Tower = (m) => {
  const F = 3.52;
  const { glass, deep, punch } = looks(F);
  const tan = paint("#c4ae8c", 0.16);
  const teal = glass("#2d7088", "#9a8a6c", 1.5, 0.12);
  const open = deep("#c0a680", "#33332d", 0.34, 3.6, 0.2);
  const small = punch("#c4ae8c", "#33607a", 3, 0.6, 0.3);
  const broad: Strip[] = [
    { w: 0.12, f: tan },
    { w: 0.13, f: open, z: -0.4 },
    { w: 0.05, f: tan, z: 0.2 },
    { w: 0.12, f: teal, z: -0.1 },
    { w: 0.05, f: tan, z: 0.2 },
    { w: 0.2, f: open, z: -0.4 },
    { w: 0.05, f: tan, z: 0.2 },
    { w: 0.06, f: teal, z: -0.1 },
    { w: 0.22, f: tan },
  ];
  const front: Strip[] = [
    { w: 0.06, f: tan },
    { w: 0.16, f: teal, z: 0.1 },
    { w: 0.05, f: tan, z: 0.3 },
    { w: 0.46, f: open, z: -0.4 },
    { w: 0.05, f: tan, z: 0.3 },
    { w: 0.16, f: teal, z: 0.1 },
    { w: 0.06, f: tan },
  ];
  const high: Strip[] = [
    { w: 0.08, f: tan },
    { w: 0.24, f: teal, z: 0.1 },
    { w: 0.36, f: small },
    { w: 0.24, f: teal, z: 0.1 },
    { w: 0.08, f: tan },
  ];
  const foot = 21;
  const top = 198;
  // Two faceted sides look north-west and south-east, flat fronts the other ways.
  const pair = [broad, broad.slice().reverse()];
  body(m, HEIGHTS, foot, 124, [...pair, front, ...pair, front], tan, tan, 331);
  m.solid(grow(HEIGHTS, 0.3), 124, 126, louvres("#8d7a5c", 3, 0.5), tan);
  body(m, HEIGHTS, 126, 186, [...pair, high, ...pair, high], tan, tan, 331);
  m.solid(grow(HEIGHTS, -0.5), 186, top, louvres("#a08d6d", 4, 0.75, 0.2), tan);
  for (const y of [186, 190, 194])
    m.solid(grow(HEIGHTS, 0.2), y, y + 0.9, tan, tan);
  // The brim leans out and up, on ribs.
  const [low, wide] = [grow(HEIGHTS, -0.2), grow(HEIGHTS, 4.2)];
  const grey = metal("#80868a", 0.5);
  const n = HEIGHTS.length;
  veil(m, (y) => (y < top + 1 ? low : wide), [top, top + 3.8], [0, n], grey);
  m.tower(
    [
      { y: top + 3.8, p: wide },
      { y: top + 4.6, p: grow(wide, 0.05) },
    ],
    paint("#c9cdcf", 0.6),
    null,
  );
  m.tower(
    [
      { y: top + 4.6, p: wide },
      { y: top + 1.2, p: grow(HEIGHTS, -3) },
    ],
    grey,
    paint("#94989a"),
  );
  for (const [i, [x, z]] of wide.entries())
    m.bar(
      [
        [low[i][0], top - 1.5, low[i][1]],
        [x, top + 3.9, z],
      ],
      0.3,
      grey,
      5,
    );
  // Podium: parking behind slats, three floors of flats and shops to the walk.
  const slats = louvres("#8b9a86", 4, 0.62, 0.1);
  const wall = paint("#d9d2c0", 0.16);
  each(m, from(HEIGHTS_BASE, 311), (s, k) => {
    const h = s.w / 2;
    const f = new Faces();
    panel(m, -h, h, 0, foot, 0, wall);
    panel(m, -h + 1.5, h - 1.5, 0, 4.6, 0.05, shop("#5e6a63", "#4c6a68"));
    if (k === 1 || k === 2) {
      // Boxes of flats with loggias in white frames.
      const count = Math.max(2, Math.round(s.w / 12));
      for (let i = 0; i < count; i++) {
        const [x0, x1] = [
          -h + (i * s.w) / count + 0.7,
          -h + ((i + 1) * s.w) / count - 0.7,
        ];
        panel(
          m,
          x0,
          x1,
          6,
          19,
          0.06,
          deep("#cfc6b2", "#2f3b3c", 0.24, 4, 0.08),
        );
        hoop(
          f,
          [x0 - 0.3, x1 + 0.3],
          [5.6, 19.4],
          [0, 1.5 + (i % 2) * 1.2],
          0.55,
        );
        m.fine = true;
        for (const y of [9.5, 13, 16.4])
          block(f, [x0, x1], [y - 0.25, y + 0.1], [0, 1.2]);
        m.fine = false;
      }
    } else
      for (const y of [6.2, 9.8, 13.4, 17])
        panel(m, -h * (k ? 0.9 : 0.35), h * 0.9, y, y + 2.4, 0.06, slats);
    block(f, [-h, h], [4.6, 5.4], [0, k === 1 || k === 2 ? 2.6 : 0.6]);
    f.into(m, paint("#e4dece", 0.2));
  });
  m.plate({ y: foot, p: HEIGHTS_BASE }, paint("#b8b1a0"));
};
