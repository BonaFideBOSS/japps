// Everyday buildings of Dubai Silicon Oasis: the shopping centre of the Cedre
// Villas with its brick portal and arcades (SILICON-065) and the sand-coloured
// community mosque (SILICON-063).
import * as THREE from "three";
import {
  dome,
  type Finish,
  fabric,
  facade,
  finned,
  grow,
  lamp,
  louvres,
  Model,
  metal,
  oval,
  paint,
  paved,
  turned,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import {
  before,
  block,
  DARK,
  Land,
  Lettering,
  outward,
  panel,
  shifted,
  span,
  turnOf,
} from "./silicon-hub-kit";

/** A wall of one thickness with arched openings, upright at z = 0. */
function arches(
  m: Model,
  wide: number,
  high: number,
  thick: number,
  /** Middle, width and height to the top of each opening; flat ones have no arch. */
  openings: [number, number, number, boolean?][],
  finish: Finish,
  crest = 0,
) {
  const s = new THREE.Shape();
  s.moveTo(-wide / 2, 0);
  s.lineTo(wide / 2, 0);
  s.lineTo(wide / 2, high);
  if (crest) s.quadraticCurveTo(0, high + crest * 2, -wide / 2, high);
  else s.lineTo(-wide / 2, high);
  s.closePath();
  for (const [x, w, top, flat] of openings) {
    const hole = new THREE.Path();
    hole.moveTo(x - w / 2, 0.02);
    if (flat) {
      hole.lineTo(x - w / 2, top);
      hole.lineTo(x + w / 2, top);
    } else {
      hole.lineTo(x - w / 2, top - w / 2);
      hole.absarc(x, top - w / 2, w / 2, Math.PI, 0, true);
    }
    hole.lineTo(x + w / 2, 0.02);
    hole.closePath();
    s.holes.push(hole);
  }
  m.add(
    new THREE.ExtrudeGeometry(s, {
      depth: thick,
      bevelEnabled: false,
      curveSegments: 7,
    }).translate(0, 0, -thick),
    finish,
  );
}

/** Black street lamp with a hanging lantern, seen on -060 and -065. */
export function lantern(m: Model, x: number, y: number, z: number, turn = 0) {
  const black = metal("#22282a");
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.34, 0.7, 0.34], black);
    m.bar(
      [
        [0, 0.6, 0],
        [0, 4.4, 0],
        [0.12, 4.9, 0],
        [0.5, 5.15, 0],
        [0.85, 4.9, 0],
      ],
      0.06,
      black,
      5,
    );
    turned(
      m,
      [0.85, 4.25, 0],
      [
        [0.06, 0],
        [0.24, 0.3],
        [0.26, 0.45],
      ],
      lamp("#ffe7bd", 0.9),
      8,
    );
    turned(
      m,
      [0.85, 4.7, 0],
      [
        [0.3, 0],
        [0.18, 0.16],
        [0.04, 0.26],
      ],
      black,
      8,
    );
  });
}

const CREAM = paint("#d6cab0", 0.3);
const ROOF = paint("#cfc5b0");
const BRICK = paved("#c79f74", 0.46, 0.12, 0.35);
const SHOP = finned("#5d4a3c", "#4b5a5a", 1.6, 3.6);

export const CEDRE: Point = [1475, -374];
const CEDRE_LAND = new Land(
  [1440, -470],
  5,
  [
    316, 321, 325, 329, 332, 320, 325, 329, 333, 336, 324, 329, 333, 337, 341,
    327, 332, 337, 341, 344, 331, 336, 340, 344, 347,
  ],
);
const HALL: Point[] = [
  [1555.7, -446.2],
  [1482.2, -445.7],
  [1482.5, -407.2],
  [1460.4, -407.1],
  [1460.9, -335.7],
  [1476.2, -335.8],
  [1476.4, -304.2],
  [1539.2, -304.7],
  [1538.9, -334.5],
  [1564.9, -334.7],
  [1565.1, -304.3],
  [1575.8, -304.4],
  [1575.4, -350.1],
  [1556.4, -350],
];

/** Covered walk of cream arches on brick piers before a wall from a to b. */
function arcade(
  m: Model,
  a: Point,
  b: Point,
  y: number,
  words: string[],
  l: Lettering,
) {
  const long = span(a, b);
  const n = Math.max(Math.round(long / 4.6), 1);
  const w = long / n;
  const turn = turnOf(outward(a, b));
  panel(m, a, b, y, y + 3.7, SHOP, 0.06);
  block(m, a, b, [0, long], [y + 4.5, y + 4.7], [0, 3], paint("#8d7a62"));
  m.fine = true;
  for (let i = 0; i < n; i++) {
    const [x, z] = before(a, b, (i + 0.5) * w, 3);
    m.at(x, y, z, turn, () => {
      arches(m, w, 4.9, 0.5, [[0, w - 1.2, 3.9]], CREAM, i % 2 ? 0 : 0.7);
      for (const s of [-1, 1])
        m.box([(s * w) / 2, 0, -0.24], [1.24, 2.1, 0.6], BRICK);
    });
    if (words[i])
      l.on(
        a,
        b,
        (i + 0.5) * w,
        y + 4.55,
        words[i],
        0.42,
        "#8a2f4a",
        true,
        3.08,
      );
  }
  m.fine = false;
  const [x, z] = before(a, b, 0, 1.5);
  m.at(x, y, z, turn, () => m.box([0.1, 0, 0], [0.5, 4.8, 3], CREAM));
}

/** Seen on SILICON-065 from the car park in the west. */
export function cedreCentre() {
  const m = new Model(420);
  const words = new Lettering();
  const [cx, cz] = CEDRE;
  const ground = CEDRE_LAND.at(cx, cz);
  m.at(-cx, -ground, -cz, 0, () => {
    const y = CEDRE_LAND.at(1458, -374) + 0.75;
    m.solid(HALL, y - 2.6, y + 7, CREAM, ROOF);
    m.tower(
      [
        { y: y + 6.3, p: grow(HALL, 0.12) },
        { y: y + 6.7, p: grow(HALL, 0.3) },
        { y: y + 7.1, p: grow(HALL, 0.3) },
      ],
      paint("#ddd3bd", 0.3),
      null,
    );
    // Raised halls behind the front, plain cream boxes on -065.
    for (const [x, z, w, d, h] of [
      [1476, -396, 18, 12, 9.4],
      [1476, -350, 18, 14, 9.4],
      [1516, -426, 58, 30, 8.6],
      [1508, -318, 54, 20, 8.8],
      [1524, -376, 48, 40, 8.2],
    ])
      m.box([x, y + 6, z], [w, h - 6, d], CREAM);
    // Round hall under its pale dome.
    const hall: Point = [1474, -374];
    m.solid(
      oval(8.6, 8.6, 28).map(([x, z]): Point => [hall[0] + x, hall[1] + z]),
      y + 6,
      y + 9.2,
      CREAM,
      ROOF,
    );
    turned(
      m,
      [hall[0], y + 9.2, hall[1]],
      dome(7.6, 3.2, 7),
      paint("#e9e2d3", 0.4),
      28,
    );
    // Brick portal: arch, wide doorway, arch.
    const face = 1453.4;
    const [a, b]: Point[] = [
      [face, -382.2],
      [face, -365.8],
    ];
    const l = span(a, b);
    m.at(face, y, -374, -Math.PI / 2, () => {
      arches(
        m,
        l,
        7.2,
        1.1,
        [
          [-5.6, 2.5, 4.9],
          [0, 5.6, 4.5, true],
          [5.6, 2.5, 4.9],
        ],
        BRICK,
      );
      m.box([0, 4.4, 0.12], [7.4, 0.75, 0.5], paint("#efece4", 0.3));
      for (const s of [-1, 1]) {
        for (const x of [3.6, 7.6])
          m.box([s * x, 1.25, 0.02], [1.7, 0.22, 0.5], paint("#8f8a80"));
        // Sides of the portal with one arch each.
        m.at(s * (l / 2 - 0.02), 0, -3.6, (s * Math.PI) / 2, () => {
          arches(m, 7.1, 7.2, 1, [[0, 2.5, 4.9]], BRICK);
        });
      }
      m.box([0, 6.9, -3.6], [l - 0.4, 0.3, 6.9], ROOF);
      m.box([0, 4.75, -3.8], [l - 1.8, 0.12, 5.4], paint("#e8dfc9", 0.5));
      m.box([0, -1.6, -3.4], [l, 1.62, 7.4], paint("#7c766c"));
      for (let i = 1; i < 4; i++)
        m.box(
          [0, -1.4 - 0.17 * i, 0.32 * i],
          [l - 3, 1.4, 0.6],
          paint("#8a847a"),
        );
      m.box([0, 0, -6.9], [l - 2, 4.4, 0.1], SHOP);
    });
    words.on(
      a,
      b,
      l / 2,
      y + 5.95,
      "Cedre Shopping Center",
      0.66,
      "#4c9c2b",
      true,
      0.1,
    );
    arcade(
      m,
      [1460.7, -365.8],
      [1460.9, -335.9],
      y - 0.5,
      ["SUPERMARKET", "OREGANO", "", "PHARMACY", "", "CAFÉ"],
      words,
    );
    arcade(
      m,
      [1460.4, -406.9],
      [1460.6, -382.2],
      y - 0.7,
      ["", "FLOWERS", "", "BANK", ""],
      words,
    );
    arcade(
      m,
      [1476.2, -335.6],
      [1476.4, -304.4],
      y - 0.3,
      ["", "BAKERY", "", "OPTICIAN", "", ""],
      words,
    );
    m.fine = true;
    for (const z of [-402, -386, -362, -344, -326, -310]) {
      const x = z > -336 ? 1470.4 : 1455.4;
      lantern(m, x, CEDRE_LAND.at(x, z), z, Math.PI);
    }
    m.fine = false;
  });
  const group = m.build();
  group.add(shifted(words.build(260), [-cx, -ground, -cz]));
  return group;
}

export const WAHA: Point = [-156.5, 1632.7];
export function wahaMosque() {
  const m = new Model(420);
  const sand = paint("#b48b5a", 0.6);
  const deep = paint("#9c774b", 0.5);
  const lace = weave("#e8e2d3", "#b7ab95", 0.34, 0.5);
  const glass = finned("#4a3a28", "#272b2a", 2.4, 2.9);
  // Front towards the street in the south; x runs along it, z out of it.
  m.at(0, 0, 0, 0.147, () => {
    const [w, d, h] = [19.2, 30.4, 9.8];
    const [fx, fz] = [w / 2, d / 2];
    const ring: Point[] = [
      [-fx, -fz],
      [fx, -fz],
      [fx, fz],
      [-fx, fz],
    ];
    m.solid(ring, -1.5, h, sand, paint("#b8a184"));
    m.tower(
      [
        { y: -1.5, p: grow(ring, 0.18) },
        { y: 1.2, p: grow(ring, 0.18) },
        { y: 1.21, p: ring },
      ],
      paint("#a88f7c"),
      null,
    );
    // Raised corners of the parapet.
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      m.box([sx * (fx - 1.6), h, sz * (fz - 1.6)], [3.4, 0.7, 3.4], sand);
    turned(m, [1, h, -3], dome(4.4, 3.8, 7), paint("#d3b489", 0.6), 24);
    m.bar(
      [
        [1, h + 3.8, -3],
        [1, h + 5.4, -3],
      ],
      0.06,
      DARK,
      5,
      0.02,
    );
    // Tall window bays with white lattice above dark glass on every side.
    const window = (a: Point, b: Point, at: number) => {
      block(m, a, b, [at - 1.7, at + 1.7], [1.2, 7.4], [-0.02, 0.05], deep);
      panel(
        m,
        before(a, b, at - 1.45),
        before(a, b, at + 1.45),
        4,
        7.1,
        lace,
        0.1,
      );
      panel(
        m,
        before(a, b, at - 1.45),
        before(a, b, at + 1.45),
        1.2,
        4,
        glass,
        0.1,
      );
      m.fine = true;
      block(m, a, b, [at - 0.12, at + 0.12], [4.2, 4.5], [0.1, 0.4], DARK);
      m.fine = false;
    };
    const s: [Point, Point] = [
      [-fx, fz],
      [fx, fz],
    ];
    for (const at of [2.6, 11.4, 16.6]) window(...s, at);
    const n: [Point, Point] = [
      [fx, -fz],
      [-fx, -fz],
    ];
    for (const at of [3.4, 15.8]) window(...n, at);
    for (const side of [
      [
        [fx, fz],
        [fx, -fz],
      ],
      [
        [-fx, -fz],
        [-fx, fz],
      ],
    ] as [Point, Point][])
      for (const at of [4.4, 10.8, 19.6, 26]) window(...side, at);
    // Porch in the north.
    m.box([0, -1, -fz - 2], [7, 5.2, 4], paint("#c9b796", 0.4));
    m.box([0, 0, -fz - 4.02], [3, 3, 0.1], paint("#5a3c26"));
    // The minaret stands before the front.
    const at: Vec = [-3.4, 0, fz + 0.6];
    const stage = (
      y0: number,
      y1: number,
      half: number,
      niche: boolean,
      white = 0,
    ) => {
      const p: Point[] = [
        [at[0] - half, at[2] - half],
        [at[0] + half, at[2] - half],
        [at[0] + half, at[2] + half],
        [at[0] - half, at[2] + half],
      ];
      m.solid(p, y0, y1, sand, sand);
      p.forEach((a, i) => {
        const b = p[(i + 1) % 4];
        // Corners run clockwise on the plan, so walls are read backwards.
        const [u, v]: [Point, Point] = [b, a];
        if (niche)
          for (const k of [0.27, 0.73])
            panel(
              m,
              before(u, v, half * 2 * k - half * 0.32),
              before(u, v, half * 2 * k + half * 0.32),
              y0 + 0.7,
              y1 - 0.9,
              deep,
              0.03,
            );
        if (white)
          panel(
            m,
            before(u, v, half * 0.55),
            before(u, v, half * 1.45),
            white,
            white + 1.7,
            lace,
            0.05,
          );
      });
    };
    stage(-1.5, 7, 2.15, true);
    stage(7, 14.4, 2.05, true);
    stage(14.4, 17.6, 2, false, 15.4);
    m.box([at[0], 17.4, at[2]], [4.5, 0.5, 4.5], sand);
    stage(17.9, 24, 1.85, false, 21.6);
    m.box([at[0], 23.9, at[2]], [4.5, 0.8, 4.5], sand);
    // Open storey for the call to prayer.
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        m.box([at[0] + sx * 1.35, 24.7, at[2] + sz * 1.35], [1, 2.4, 1], sand);
    m.box([at[0], 24.7, at[2]], [1.6, 1, 1.6], deep);
    stage(27.1, 30, 1.8, false, 27.8);
    m.box([at[0], 26.9, at[2]], [4, 0.3, 4], sand);
    turned(m, [at[0], 30, at[2]], dome(1.6, 1.9, 6), sand, 16);
    m.bar(
      [
        [at[0], 31.8, at[2]],
        [at[0], 33.8, at[2]],
      ],
      0.07,
      DARK,
      5,
      0.02,
    );
    m.fine = true;
    for (const sx of [-1, 1])
      m.box([at[0] + sx * 2.4, 24.9, at[2] + 1.2], [0.5, 0.35, 0.35], DARK);
    m.fine = false;
    // Two peaked awnings on the yard in the north.
    for (const x of [-4.6, 5.4]) {
      const z = -fz - 14;
      m.sheet(
        16,
        5,
        (u, v) => {
          const t = -u * Math.PI * 2;
          const [c, q] = [Math.cos(t), Math.sin(t)];
          const k = 1 / Math.max(Math.abs(c), Math.abs(q));
          const r = 0.25 + (4.9 * (1 + (k - 1) * v) - 0.25) * v;
          return [x + c * r, 3 + 3.2 * (1 - v) ** 2, z + q * r];
        },
        fabric("#d8cdb6", 0.35),
      );
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          m.bar(
            [
              [x + sx * 4.8, -0.5, z + sz * 4.8],
              [x + sx * 4.8, 3.1, z + sz * 4.8],
            ],
            0.12,
            paint("#d9d6cf"),
            5,
          );
    }
  });
  return m.build();
}

export const SHEIKHA_ALI: Point = [-353.7, -5.4];
/** White mosque of the free zone with two slanting minarets, opened in 2021. */
export function sheikhaAliMosque() {
  const m = new Model(420);
  const white = paved("#e3ddd0", 1.9, 0.62, 0.6);
  const grey = paint("#6f6b66", 0.4);
  const roof = paint("#cfc9bc");
  const glass = finned("#8c8a85", "#2b3639", 1.1, 2.4);
  // x runs across the plot, z along it; the long front looks east at the offices.
  m.at(0, 0.1, 0, 0.2, () => {
    const slab = (
      x0: number,
      x1: number,
      z0: number,
      z1: number,
      y0: number,
      y1: number,
    ) => {
      const p: Point[] = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ];
      m.solid(p, y0, y1, white, roof);
      // Two grey lines run round below every edge.
      for (const d of [0.55, 1.05])
        m.tower(
          [
            { y: y1 - d - 0.16, p: grow(p, 0.04) },
            { y: y1 - d, p: grow(p, 0.04) },
          ],
          grey,
          null,
        );
    };
    slab(-12.4, 11.2, -24, 24, -1, 5.6);
    slab(2, 13, 2, 17, -1, 6.4);
    slab(-11.4, 8, -9, 20, 5.6, 7.6);
    slab(-9, 3.4, -1, 11.4, 7.6, 9.6);
    // A dome of two shells, one turned open over the other.
    turned(m, [-2.8, 9.6, 5.2], dome(4.7, 4.1, 8), paint("#ece9e2", 0.5), 28);
    m.sheet(
      20,
      6,
      (u, v) => {
        const a = -Math.PI * 0.62 + u * Math.PI * 1.24;
        const b = v * Math.PI * 0.5;
        const r = 5.3;
        return [
          -2.8 + Math.cos(a) * Math.cos(b) * r,
          9.6 + Math.sin(b) * 4.9,
          5.2 + Math.sin(a) * Math.cos(b) * r,
        ];
      },
      paint("#d9d6cf", 0.4),
    );
    m.bar(
      [
        [-2.8, 13.6, 5.2],
        [-2.8, 16, 5.2],
      ],
      0.06,
      DARK,
      5,
      0.02,
    );
    // Doors, windows and slanting grey stones along the front.
    const [a, b]: Point[] = [
      [11.2, 24],
      [11.2, -24],
    ];
    block(m, a, b, [30, 36.4], [0, 3.2], [0, 0.12], paint("#4a2620"));
    for (const r of [28, 37.4, 41, 43.4, 3, 6])
      panel(m, before(a, b, r), before(a, b, r + 1), 1.2, 3.4, glass, 0.08);
    for (let i = 0; i < 6; i++)
      block(
        m,
        a,
        b,
        [39 + i * 1.3, 40 + i * 1.3],
        [0, 1.6 + (i % 3) * 0.3],
        [0, 0.14],
        grey,
      );
    for (let i = 0; i < 9; i++)
      panel(
        m,
        [-12.4, -20 + i * 4.8],
        [-12.4, -18.6 + i * 4.8],
        1,
        3.6,
        glass,
        0.08,
      );
    // Each minaret is a bundle of slanting blades held by a lettered cube.
    for (const [x, z, k] of [
      [6.5, -20, 1],
      [-8, -20, 1],
    ]) {
      for (const [u, v, w, d, h, look] of [
        [0.75, 0.55, 0.95, 1.3, 23.5, grey],
        [0, -0.5, 1.25, 1.3, 20.8, white],
        [-0.95, 0.5, 0.9, 1.2, 18, grey],
      ] as [number, number, number, number, number, Finish][]) {
        const p: Point[] = [
          [x + u - w / 2, z + v - d / 2],
          [x + u + w / 2, z + v - d / 2],
          [x + u + w / 2, z + v + d / 2],
          [x + u - w / 2, z + v + d / 2],
        ];
        m.solid(p, 5, h * k - 2.2, look, look);
        // The top is cut off at a slant.
        const [y0, y1] = [h * k - 2.2, h * k];
        const s = u > 0.5 ? -1 : 1;
        for (const e of [0, 1])
          m.sheet(
            1,
            1,
            (q, t) => [
              x + u + (q - 0.5) * w,
              y0 + t * (y1 - y0) * ((q - 0.5) * s > 0 ? 1 : 0),
              z + v + (e - 0.5) * d,
            ],
            look,
          );
        m.sheet(
          1,
          1,
          (q, t) => [
            x + u + (q - 0.5) * w,
            (q - 0.5) * s > 0 ? y1 : y0,
            z + v + (0.5 - t) * d,
          ],
          look,
        );
        m.box([x + u + (s * w) / 2, y0, z + v], [0.04, y1 - y0, d], look);
      }
      m.box([x, 13.2, z], [3.2, 3.2, 3.2], paint("#e9e5db", 0.5));
      const ink = weave("#33332f", "#e4dfd2", 0.42, 0.3);
      for (const t of [0, 1, 2, 3])
        m.at(x, 13.4, z, (t * Math.PI) / 2, () =>
          m.box([0, 0, 1.6], [2.6, 2.8, 0.06], ink),
        );
      m.bar(
        [
          [x + 0.4, 23.4, z + 0.5],
          [x + 0.4, 26, z + 0.5],
        ],
        0.06,
        DARK,
        5,
        0.02,
      );
    }
  });
  return m.build();
}

export const SIT: Point = [867, 637.6];
/** Black and white tower at the eastern roundabout (SILICON-058, 107 m). */
export function sitTower() {
  const m = new Model(700);
  const striped = facade("#dcdcda", "#10151b", {
    pane: 3.2,
    storey: 3.7,
    band: 0.42,
    pier: 0.01,
    depth: 0.05,
  });
  const blue = facade("#b9c6cf", "#3a6483", {
    pane: 3.2,
    storey: 3.7,
    band: 0.05,
    pier: 0.02,
    depth: 0.04,
  });
  const dark = facade("#c9ccca", "#141a20", {
    pane: 2.4,
    storey: 3.7,
    band: 0.05,
    pier: 0.12,
    depth: 0.1,
  });
  const white = paint("#d9d6cd", 0.45);
  const cap = paint("#b0a595", 0.3);
  const roof = paint("#a9a49a");
  const ring = (x0: number, x1: number, z0: number, z1: number): Point[] => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  m.at(0, 0, 0, 0.5326, () => {
    m.solid(ring(-44, 44, -8, 8), -1.5, 88.5, striped, roof);
    // The ends of the roof curve inwards behind louvres.
    for (const s of [-1, 1]) {
      const steps = [0, 0.35, 0.65, 0.88, 1].map((t) => ({
        y: 88.5 + 11 * Math.sin((t * Math.PI) / 2),
        p: ring(-1, 1, -8 + t * 1.6, 8 - t * 1.6).map(([x, z]): Point => {
          const out = 44 - 9 * t * t;
          return [s * (x * s > 0 ? out : 20), z];
        }),
      }));
      m.tower(steps, louvres("#c7bfae", 4, 0.55, 0.1), cap);
    }
    // Middle with white uprights, drawn in between the two halves.
    m.solid(ring(-9.5, 9.5, 6, 13.4), -1.5, 93, dark, cap);
    for (const s of [-1, 1]) {
      const x = s * 22.2;
      // Lower blue slab in front, striped on its sides.
      m.solid(ring(x - 11.6, x + 11.6, 7, 18.6), -1.5, 74, striped, roof);
      const [a, b]: Point[] = [
        [x - 11.4, 18.7],
        [x + 11.4, 18.7],
      ];
      panel(m, a, b, 5, 73.6, blue, 0.1);
      m.solid(ring(x - 12.4, x + 12.4, 6.4, 19.8), 74, 75, cap, cap);
      m.fine = true;
      for (let i = 0; i < 8; i++)
        block(m, a, b, [i * 3.2, i * 3.2 + 0.3], [70.6, 74], [0.1, 0.5], white);
      m.fine = false;
      block(m, a, b, [-0.4, 0.4], [-1, 74], [0, 0.6], white);
      block(m, a, b, [22.4, 23.2], [-1, 74], [0, 0.6], white);
      // Drum above it under a ring on brackets.
      const round = (r: number): Point[] =>
        oval(r, r, 28).map(([u, v]): Point => [x + s * 2.6 + u, 7.4 + v]);
      m.solid(round(8), 74, 99, striped, roof);
      m.solid(round(9.7), 100.2, 102.4, cap, cap);
      m.solid(round(7.6), 99, 100.2, DARK, DARK);
      m.fine = true;
      for (let i = 0; i < 14; i++) {
        const t = (i / 14) * Math.PI * 2;
        m.bar(
          [
            [x + s * 2.6 + Math.cos(t) * 8, 97.6, 7.4 + Math.sin(t) * 8],
            [x + s * 2.6 + Math.cos(t) * 9.5, 100.2, 7.4 + Math.sin(t) * 9.5],
          ],
          0.16,
          white,
          4,
        );
      }
      m.fine = false;
      // Pale blue strip between drum and middle.
      m.solid(
        ring(s > 0 ? 9.5 : -14.6, s > 0 ? 14.6 : -9.5, 6, 12),
        60,
        95,
        blue,
        cap,
      );
      // Sail of stone, mast with rings and needle.
      const sail = new THREE.Shape();
      sail.moveTo(0, 0);
      sail.lineTo(17, 0);
      sail.quadraticCurveTo(13, 14, 0, 17);
      sail.closePath();
      const g = new THREE.ExtrudeGeometry(sail, {
        depth: 1.4,
        bevelEnabled: false,
        curveSegments: 8,
      });
      if (s < 0) g.rotateY(Math.PI).translate(0, 0, 1.4);
      m.add(g.translate(s * 14, 99, 0), white);
      turned(
        m,
        [s * 13, 95, 1],
        [
          [1.6, 0],
          [1.6, 15.4],
          [3.2, 16],
          [3.2, 16.7],
          [2, 17],
          [3, 17.6],
          [3, 18.3],
          [1.6, 18.8],
          [1.2, 20],
          [0, 20.6],
        ],
        white,
        14,
      );
      m.bar(
        [
          [s * 13, 115, 1],
          [s * 13, 127, 1],
        ],
        0.22,
        metal("#b9bdbf"),
        5,
        0.06,
      );
    }
    m.solid(
      ring(-34, 34, -9.5, 20),
      -1.5,
      4.6,
      finned("#d9d6cd", "#33424a", 4, 4.4),
      cap,
    );
  });
  return m.build();
}
