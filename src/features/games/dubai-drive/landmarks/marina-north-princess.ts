// Princess Tower, Emirates Crown, the Marriott Harbour, The Torch and Marina
// Heights, between the northern basin and Al Marsa Street.
import {
  dome,
  facade,
  grow,
  lamp,
  louvres,
  type Model,
  metal,
  oval,
  paint,
  turned,
  type Vec,
  weave,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  clipped,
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

const beacon = (m: Model, [x, z]: Point, y: number) =>
  m.box([x, y, z], [0.8, 0.8, 0.8], lamp("#ff3b2a", 1));

const spire = (m: Model, [x, z]: Point, y0: number, y1: number, r: number) => {
  m.bar(
    [
      [x, y0, z],
      [x, y1, z],
    ],
    r,
    metal("#d5d9da"),
    8,
    r * 0.2,
  );
  beacon(m, [x, z], y1 - 0.6);
};

const PRINCESS: Point[] = [
  [728.3, -1213.9],
  [699.7, -1186.1],
  [726.1, -1159.2],
  [754.7, -1187.1],
];

/** Princess Tower, 414 m: bowed balconies between stone corners, a drum and a dome. */
export const princess: Tower = (m) => {
  const c = middle(PRINCESS);
  const F = 3.45;
  const { punch, deep, glass } = looks(F);
  const stone = paint("#c3beb2", 0.14);
  const dark = paint("#a39e93", 0.1);
  const window = punch("#c3beb2", "#34526b", 2.7, 0.55, 0.42);
  const stripe = glass("#2d5272", "#9aa3a5", 1.4, 0.12);
  const open = deep("#b9b5aa", "#2b3135", 0.34, 5, 0.04);
  const face: Strip[] = [
    { w: 0.15, f: window },
    { w: 0.05, f: stripe, z: -0.5 },
    { w: 0.05, f: stone, z: 0.4 },
    { w: 0.5, f: open, z: 0.2, bow: 2.6 },
    { w: 0.05, f: stone, z: 0.4 },
    { w: 0.05, f: stripe, z: -0.5 },
    { w: 0.15, f: window },
  ];
  const base = facade("#b8b3a7", "#3f4c54", {
    pane: 3.6,
    storey: 4.55,
    band: 0.36,
    pier: 0.34,
    depth: 0.8,
  });
  m.solid(grow(PRINCESS, 1.2), 0, 13.6, base, stone);
  for (const y of [4.2, 8.8, 13.2])
    m.solid(grow(PRINCESS, 1.6), y, y + 0.7, stone, stone);
  // The shaft is broken by plant floors with deep shade.
  for (const [y0, y1] of [
    [13.6, 128],
    [131.5, 213],
    [216.5, 296],
  ])
    body(m, PRINCESS, y0, y1, [face], stone, null, 316);
  for (const y of [128, 213]) {
    m.solid(grow(PRINCESS, -0.6), y, y + 3.5, louvres("#5b5a54", 3, 0.5), dark);
    m.solid(grow(PRINCESS, 0.5), y - 0.6, y + 0.2, stone, stone);
  }
  m.solid(grow(PRINCESS, 1), 296, 298.4, stone, stone);
  m.solid(grow(PRINCESS, 0.4), 298.4, 301.5, stone, stone);
  // Narrower storeys above, between pairs of piers under round arches.
  const neck = clipped(sized(PRINCESS, 0.86), 6);
  const tall = glass("#35607f", "#b5b3aa", 1.6, 0.16);
  m.solid(neck, 301.5, 356, window, stone);
  each(m, from(sized(PRINCESS, 0.86), 316), () => {
    const path = swell(-6.4, 6.4, 0, 2.2);
    const f = new Faces();
    m.sheet(
      8,
      1,
      (u, v): Vec => {
        const [x, z] = path[Math.round(u * 8)];
        return [x, 301.5 + v * 47, z];
      },
      tall,
      [14.4, 47],
    );
    f.slab([[-6.4, 0], ...path, [6.4, 0]], 348.5, 350, true);
    for (const x of [-10.5, -8, 8, 10.5])
      block(f, [x - 0.7, x + 0.7], [301.5, 351], [0, 1.1]);
    for (const x of [-9.25, 9.25])
      block(f, [x - 2, x + 2], [351, 353.4], [0, 1.4]);
    f.into(m, stone);
  });
  m.solid(grow(neck, 0.9), 355.5, 358, stone, stone);
  // Two round tiers with rims of brackets carry the dome.
  m.at(c[0], 0, c[1], 0, () => {
    const pane = glass("#3a5a6e", "#b9b8b0", 1.9, 0.2);
    for (const [r, y0, y1] of [
      [17.4, 358, 366.5],
      [15.2, 370, 380.5],
    ]) {
      m.solid(oval(r, r, 32), y0, y1, pane, stone);
      turned(
        m,
        [0, y1, 0],
        [
          [r, -1.6],
          [r + 2.4, 0.6],
          [r + 2.6, 1.5],
          [r + 2.2, 2.4],
          [r - 1.5, 2.8],
        ],
        stone,
        32,
      );
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        m.box(
          [Math.cos(a) * (r + 0.4), y0, Math.sin(a) * (r + 0.4)],
          [1, y1 - y0, 0.8],
          stone,
          -a,
        );
      }
      turned(
        m,
        [0, y1 + 0.5, 0],
        [
          [r + 2.55, 0],
          [r + 2.6, 0.5],
        ],
        lamp("#8f6dff", y0 > 365 ? 0.5 : 0.9),
        32,
      );
    }
    turned(m, [0, 382.8, 0], dome(13, 11, 8), paint("#9aa39d", 0.9), 32);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      m.bar(
        dome(13.2, 11.2, 5).map(
          ([r, y]): Vec => [Math.cos(a) * r, 382.8 + y, Math.sin(a) * r],
        ),
        0.3,
        stone,
        4,
      );
    }
    turned(
      m,
      [0, 393.4, 0],
      [
        [2.6, 0],
        [2.6, 1.8],
        [3.1, 2],
        [1, 4.4],
      ],
      stone,
      12,
    );
    spire(m, [0, 0], 397, 414, 0.65);
  });
  for (const s of from(PRINCESS, 316))
    decked(
      m,
      s,
      face,
      [3],
      floors(13.6, F, 82, 1).filter(
        (y) => (y < 126 || y > 134) && (y < 211 || y > 219),
      ),
      0.5,
      stone,
      null,
    );
};

const CROWN: Point[] = [
  [703.5, -1115.6],
  [729, -1144.5],
  [697.3, -1172.1],
  [671.8, -1143.1],
];

/** Emirates Crown, 296 m: white slabs all round, a strip of teal glass up each front. */
export const emiratesCrown: Tower = (m) => {
  const c = middle(CROWN);
  const F = 4.05;
  const top = 263;
  const { glass, deep } = looks(F);
  const white = paint("#dfe0d8", 0.14);
  const teal = glass("#1f5a78", "#8aa3aa", 1.7, 0.07);
  const open = deep("#d4d6cd", "#26343a", 0.26, 6.4, 0.1);
  const face: Strip[] = [
    { w: 0.29, f: open },
    { w: 0.06, f: white, z: 1.1 },
    { w: 0.3, f: teal, z: 0.7 },
    { w: 0.06, f: white, z: 1.1 },
    { w: 0.29, f: open },
  ];
  // A dark colonnade with parking behind it, open to the drive in front.
  m.solid(
    grow(CROWN, 1.4),
    0,
    17,
    facade("#4d5152", "#23292c", {
      pane: 4.2,
      storey: 4.25,
      band: 0.22,
      pier: 0.2,
      depth: 1.5,
    }),
    white,
  );
  m.solid(grow(CROWN, 1.8), 16.6, 18.2, white, white);
  body(m, CROWN, 18, top, [face], white, white, 311);
  for (const s of from(CROWN, 311)) {
    decked(
      m,
      s,
      face,
      [0, 4],
      floors(18, F, 60, 1),
      1.7,
      white,
      metal("#a9bcb9", 0.05),
    );
    on(m, s, () => {
      const f = new Faces();
      // White bands tie the glass strip to its piers every fifth floor.
      for (const y of floors(18, F * 5, 12, 1))
        block(f, [-s.w * 0.15, s.w * 0.15], [y - 0.5, y + 0.4], [0.7, 0.95]);
      block(f, [-s.w * 0.21, s.w * 0.21], [top - 4, top + 3.5], [0, 1.5]);
      // Corners curl up like horns.
      for (const x of [-1, 1]) {
        const e = (x * s.w) / 2;
        f.quad(
          [e - x * 6, top, 1.8],
          [e + x * 1.8, top, 1.8],
          [e + x * 2.6, top + 7, 2.6],
          [e - x * 6, top + 2, 1.8],
        );
      }
      block(
        f,
        [-s.w / 2 - 1.7, s.w / 2 + 1.7],
        [top - 0.4, top + 1.6],
        [0, 1.8],
      );
      f.into(m, white);
    });
  }
  // Four ribbed gables rise to a small lantern.
  const roof = sized(CROWN, 0.94);
  m.tower(
    [
      { y: top + 1.6, p: roof },
      { y: top + 8, p: sized(CROWN, 0.72) },
      { y: top + 15, p: sized(CROWN, 0.4) },
      { y: top + 20, p: sized(CROWN, 0.16) },
    ],
    weave("#e3e4dc", "#7f8d90", 2.4, 0.9),
    white,
  );
  for (let k = 0; k < 4; k++)
    m.bar(
      [
        [0.96, top + 1.6],
        [0.72, top + 8.6],
        [0.4, top + 15.6],
        [0.14, top + 21],
      ].map(([s, y]): Vec => {
        const [x, z] = sized(CROWN, s)[k];
        return [x, y, z];
      }),
      0.55,
      paint("#eceee6", 0.9),
      6,
    );
  m.at(c[0], 0, c[1], 0, () => {
    turned(
      m,
      [0, top + 20, 0],
      [
        [3.4, 0],
        [3.4, 2.4],
        [4, 2.6],
        [2.6, 4.4],
        [0.6, 6],
      ],
      paint("#eceee6", 1),
      12,
    );
    spire(m, [0, 0], top + 25, 296, 0.5);
  });
};

const HARBOUR: Point[] = [
  [648.7, -1079.7],
  [676.2, -1106],
  [648.6, -1134.5],
  [621.1, -1108.3],
];

/** Marriott Harbour, 254 m: rose stone shoulders part before a round tower of blue glass. */
export const marriottHarbour: Tower = (m, signs) => {
  const c = middle(HARBOUR);
  const F = 3.55;
  const { punch, glass, deep } = looks(F);
  const rose = paint("#d0b19c", 0.16);
  const window = punch("#d0b19c", "#3b566e", 2.9, 0.52, 0.5);
  const blue = glass("#1f4a7c", "#6d86a0", 1.6, 0.09);
  const bays = deep("#d2b6a3", "#2f3a42", 0.36, 4.4, 0.12);
  const face: Strip[] = [
    { w: 0.19, f: window },
    { w: 0.09, f: bays, z: -0.5 },
    { w: 0.08, f: blue, z: 0.3 },
    { w: 0.28, f: blue, z: 0.2, bow: 3.4 },
    { w: 0.08, f: blue, z: 0.3 },
    { w: 0.09, f: bays, z: -0.5 },
    { w: 0.19, f: window },
  ];
  const foot = 38;
  const top = 184;
  // Stone base with a deep arch towards the sea and the basin.
  body(
    m,
    HARBOUR,
    0,
    foot,
    [
      [
        { w: 0.3, f: window },
        { w: 0.4, f: rose, z: 0.8 },
        { w: 0.3, f: window },
      ],
      [
        { w: 0.28, f: window },
        { w: 0.44, f: bays, z: -0.4 },
        { w: 0.28, f: window },
      ],
    ],
    rose,
    rose,
    316,
  );
  body(m, HARBOUR, foot, top, [face], rose, rose, 316);
  // Low wing of the hotel, red stone with a row of tall windows.
  m.solid(
    grow(HARBOUR, 7),
    0,
    9.5,
    facade("#a5694f", "#3a4247", {
      pane: 4.6,
      storey: 4.55,
      band: 0.34,
      pier: 0.34,
      depth: 0.7,
    }),
    paint("#b98d74"),
  );
  const walls = from(HARBOUR, 316);
  each(m, walls, (s, k) => {
    const f = new Faces();
    if (k % 2 === 0) {
      // The niche: a dark back, a half dome and steps in the reveal.
      const r = 7;
      const y = 21;
      const arch = (rr: number, out: number) =>
        Array.from({ length: 13 }, (_, i): Vec => {
          const a = (i / 12) * Math.PI;
          return [Math.cos(a) * rr, y + Math.sin(a) * rr, out];
        });
      const [outer, inner] = [arch(r, 0.86), arch(r - 1.4, 0.95)];
      const shade = new Faces();
      for (let i = 0; i < 12; i++) {
        f.quad(outer[i], outer[i + 1], inner[i + 1], inner[i]);
        shade.quad([0, y, 0.88], inner[i], inner[i + 1], inner[i + 1]);
      }
      shade.quad(
        [-r + 1.4, 9, 0.88],
        [r - 1.4, 9, 0.88],
        [r - 1.4, y, 0.88],
        [-r + 1.4, y, 0.88],
      );
      shade.into(m, paint("#8a6552", 0.9));
      for (const x of [-1, 1])
        block(f, x > 0 ? [r - 1.4, r] : [-r, -r + 1.4], [9, y], [0.8, 1.3]);
      panel(m, -2.4, 2.4, 9, 17.5, 0.95, shop("#6d4c3c", "#8c7a5c"));
      f.into(m, paint("#d8bca8", 0.4));
    }
    // Ledges of stone between the shoulders and the round glass.
    for (const y of floors(foot, F * 3, 15, 1)) {
      if (y > top - 2) continue;
      f.slab(
        [
          [-s.w * 0.14, 0],
          ...swell(-s.w * 0.14, s.w * 0.14, 0.4, 3.4),
          [s.w * 0.14, 0],
        ],
        y - 0.35,
        y + 0.35,
        true,
      );
      for (const x of [-1, 1])
        block(
          f,
          x > 0 ? [s.w * 0.14, s.w * 0.31] : [-s.w * 0.31, -s.w * 0.14],
          [y + 3, y + 3.7],
          [0, 1],
        );
    }
    f.into(m, rose);
  });
  signs.push(["Marriott", 12, "#b3202c", walls[0], 0, 33, 1.3]);
  signs.push(["Marriott", 12, "#b3202c", walls[2], 0, 33, 1.3]);
  signs.push(["Marriott", 9, "#ff4a4a", walls[0], 0, 168, 4.2]);
  // The shoulders step back floor by floor and free the drum.
  const turn = walls[0].turn;
  m.at(c[0], 0, c[1], turn, () => {
    const half = walls[0].w / 2;
    const rise = F * 2;
    for (let i = 0; i < 4; i++) {
      const y0 = top + i * rise;
      const inner = 8.8 + i * 0.95;
      const w = half - inner;
      for (const [u, v] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]) {
        const at: Vec = [u * (inner + w / 2), y0, v * (inner + w / 2)];
        m.box(at, [w, rise, w], window);
        m.box([at[0], y0 + rise - 0.5, at[2]], [w + 0.7, 0.5, w + 0.7], rose);
      }
    }
    const R = 15.8;
    m.solid(oval(R, R, 36), top - 2, 232, blue, rose);
    for (const y of [top + 9, top + 18.5, top + 27])
      m.solid(
        oval(R + 0.25, R + 0.25, 36),
        y,
        y + 0.7,
        paint("#b9c1c6", 0.2),
        rose,
      );
    turned(
      m,
      [0, 231.5, 0],
      [
        [R + 1.2, 0],
        [R + 1.2, 1.4],
        [R - 0.5, 1.8],
      ],
      paint("#91a2ae", 0.3),
      36,
    );
    turned(
      m,
      [0, 233, 0],
      dome(R - 1, 12, 8),
      glass("#2c5f86", "#7f97a8", 2.2, 0.14),
      28,
    );
    turned(
      m,
      [0, 244.6, 0],
      [
        [2.6, 0],
        [2.6, 1.2],
        [0.8, 2.6],
      ],
      metal("#8fa3ad"),
      12,
    );
    spire(m, [0, 0], 246, 253.8, 0.35);
  });
};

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
  // Parking behind leaves cut into white stone; glass and awnings at street level.
  const beige = paint("#cdc0aa", 0.16);
  const leaves = weave("#e6e2d6", "#55564f", 2.6, 0.5);
  each(m, from(TORCH_BASE, 309), (s, k) => {
    const h = s.w / 2;
    const f = new Faces();
    if (k === 2) {
      panel(m, -h, h, 0, foot, 0, beige);
      return;
    }
    panel(m, -h, h, 5.4, foot, 0, beige);
    panel(m, -h, h, 0, 5.4, -0.8, shop("#8d8a80", "#2e6f72"));
    const n = Math.round(s.w / 11);
    for (let i = 0; i < n; i++) {
      const [x0, x1] = [
        -h + (i * s.w) / n + 1.3,
        -h + ((i + 1) * s.w) / n - 1.3,
      ];
      panel(m, x0, x1, 6.8, foot - 1, 0.12, leaves);
      hoop(f, [x0 - 0.2, x1 + 0.2], [6.6, foot - 0.8], [0, 0.35], 0.25);
      block(f, [x0 - 1.7, x0 - 0.9], [0, 5.4], [-0.8, 0.1]);
      // Canvas on masts over the terraces.
      if (i % 2 === 0) {
        const y = 4.1;
        m.sheet(
          4,
          1,
          (u, v): Vec => [
            x0 + (x1 - x0) * u,
            y + 0.7 * (1 - Math.abs(u * 2 - 1)) + 0.4 * v,
            5 - v * 5,
          ],
          paint("#ded8c9", 0.3),
        );
        m.box([(x0 + x1) / 2, 0, 3], [0.14, y + 0.4, 0.14], metal("#c9cccc"));
      }
    }
    block(f, [-h, h], [5.2, 5.9], [-0.8, 0.5]);
    f.into(m, paint("#d9cfbb", 0.2));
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
export const marinaHeights: Tower = (m, signs) => {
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
  signs.push([
    "MARINA HEIGHTS",
    13,
    "#4a4f50",
    from(HEIGHTS_BASE, 218)[0],
    8,
    20.2,
    0.4,
  ]);
};
