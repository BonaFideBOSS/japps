// Princess Tower and Emirates Crown, between the northern basin and Al Marsa Street.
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
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  clipped,
  decked,
  each,
  floors,
  from,
  looks,
  middle,
  on,
  type Strip,
  sized,
  swell,
  type Tower,
} from "./marina-north-kit";

export const beacon = (m: Model, [x, z]: Point, y: number) =>
  m.box([x, y, z], [0.8, 0.8, 0.8], lamp("#ff3b2a", 1));

export const spire = (
  m: Model,
  [x, z]: Point,
  y0: number,
  y1: number,
  r: number,
) => {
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
