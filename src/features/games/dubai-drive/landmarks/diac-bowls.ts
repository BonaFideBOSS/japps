// Two sunken seating gardens of the park in Dubai International Academic City:
// a pale kidney-shaped rim with stools, below rings of dark steel; one ring of
// each pair carries fabric. The north-eastern garden mirrors the other one.
import {
  every,
  type Finish,
  fabric,
  grow,
  leaf,
  Model,
  metal,
  paint,
  paved,
  type Vec,
} from "./coat";
import { pipe } from "./diac-kit";
import type { Point } from "./kit";

const STEEL = metal("#4a5057");
const RIM = paint("#cdc8bd", 0.25);
const FACE = paint("#8d959c", 0.15);
/** The sloping face lies in the shade most of the day. */
const DIM = paint("#6d747b", 0.12);
const FLOOR = paved("#b5ab9d", 0.6, 0.3, 0.2);
const CLOTH = fabric("#d6c6aa", 0.4);
const COVER = leaf("#7c7a45");
const STOOL = paint("#f0eeea", 0.35);

/** The south-western garden from its rim to the open side in the north-east. */
const EDGE: Point[] = [
  [-104.2, 123.7],
  [-104.2, 127],
  [-104, 130.6],
  [-103.3, 134.5],
  [-101.7, 138.3],
  [-99.6, 141.8],
  [-97.1, 144.3],
  [-94.6, 146.4],
  [-92.1, 147.8],
  [-89.6, 148.8],
  [-87.1, 149],
  [-84.6, 148.3],
  [-82.6, 146.5],
  [-81.5, 143.9],
  [-81.2, 141.2],
  [-82.1, 138.8],
];
const OPEN: Point[] = [
  [-83, 136.4],
  [-81.4, 131.6],
  [-80.9, 127],
  [-81.7, 123],
  [-85, 117.8],
  [-86, 115.4],
  [-87.4, 112.6],
  [-89.2, 111.4],
  [-91.6, 112.2],
  [-95, 115],
  [-99.4, 116.6],
  [-102, 119.6],
];
const BENCHES: { p: Point[]; h: number }[] = [
  {
    p: [
      [-89.2, 111.4],
      [-87.4, 112.6],
      [-86, 115.4],
      [-85, 117.8],
      [-81.7, 123],
      [-83.9, 125.8],
      [-87, 121.8],
      [-88.8, 118],
      [-90, 114.6],
      [-90.4, 112.4],
    ],
    h: 0.75,
  },
  {
    p: [
      [-100.3, 117],
      [-98.4, 116],
      [-93.6, 122.8],
      [-94.9, 124.9],
    ],
    h: 0.8,
  },
  {
    p: [
      [-90, 134.2],
      [-88.9, 132.7],
      [-83.1, 137.7],
      [-84, 139],
    ],
    h: 0.8,
  },
];
const STOOLS: Point[] = [
  [-99.9, 119.7],
  [-98.9, 121],
  [-97.9, 122.4],
  [-97, 123.6],
  [-101.9, 127.4],
  [-101.9, 129],
  [-101.6, 130.7],
  [-86.8, 122.4],
  [-85.9, 123.6],
  [-84.8, 124.8],
  [-89.4, 136.4],
  [-88.1, 137.3],
  [-86.9, 138.3],
  [-85.9, 139.4],
  [-92.6, 140.4],
  [-90.8, 140.5],
  [-94.6, 131.2],
];
const BEDS: Point[][] = [
  [
    [-98, 131.4],
    [-98.6, 134],
    [-98.4, 137.2],
    [-97.4, 138.1],
    [-96, 136.8],
    [-95, 134.2],
    [-95.4, 132.2],
    [-96.8, 131.4],
  ],
  [
    [-90.8, 123.6],
    [-90.8, 130.2],
    [-89.8, 131.6],
    [-87.8, 130.8],
    [-86, 129.2],
    [-86.2, 127.8],
    [-87.8, 126.8],
    [-89.4, 125.2],
    [-90, 123.5],
  ],
];
interface Ring {
  outer: Point[];
  inner: Point[];
  cloth: boolean;
}
const RINGS: Ring[] = [
  {
    cloth: false,
    outer: [
      [-101.5, 118.7],
      [-99.1, 116.1],
      [-96.4, 114.7],
      [-93.2, 113.9],
      [-90.3, 113.5],
      [-88.2, 114],
      [-87.3, 115.4],
      [-87.5, 117.4],
      [-88.1, 119.6],
      [-89.5, 122.6],
      [-91.3, 125.4],
      [-93, 127.4],
      [-94.8, 128],
      [-96.6, 127.2],
      [-98.4, 125.5],
      [-100.3, 123.5],
      [-101.7, 121],
    ],
    inner: [
      [-98.1, 119.4],
      [-97.2, 118.2],
      [-95.2, 117.2],
      [-93.2, 116.8],
      [-91.7, 117],
      [-91.1, 117.9],
      [-91.3, 119.5],
      [-92, 121.6],
      [-93, 123.3],
      [-94.4, 124],
      [-96, 123.6],
      [-97.3, 122],
      [-98, 120.6],
    ],
  },
  {
    cloth: true,
    outer: [
      [-95, 136.7],
      [-93.7, 134.7],
      [-92, 133.7],
      [-90, 134],
      [-87.7, 136],
      [-85.6, 138.5],
      [-84.3, 141],
      [-84, 142.6],
      [-85, 143.9],
      [-87.7, 145],
      [-90.5, 145.8],
      [-92.8, 146.3],
      [-95.4, 146.2],
      [-97, 145.2],
      [-97.4, 143.4],
      [-97.1, 141.3],
      [-96.3, 139],
    ],
    inner: [
      [-94.4, 141.7],
      [-94, 139.8],
      [-93, 138.2],
      [-91.7, 137.4],
      [-90.4, 137.9],
      [-89, 139.3],
      [-87.8, 140.8],
      [-87.8, 142.1],
      [-88.9, 143.1],
      [-91.2, 143.5],
      [-93.1, 143.3],
      [-94.1, 142.7],
    ],
  },
];
/** Crescent of a sloping concrete face below the rim, towards the lane. */
const SLOPE: Point[] = [
  [-106.6, 139.4],
  [-103.4, 142.6],
  [-100.2, 145.8],
  [-97.2, 148.6],
  [-94.8, 151],
];

const SLOPE_FOOT: Point[] = [
  [-97.4, 151.8],
  [-101.4, 149.4],
  [-105, 145.6],
  [-106.9, 141.6],
];

/** Closed smooth curve with `n` points through a ring of corners. */
function smooth(p: Point[], n: number): Point[] {
  const k = p.length;
  return Array.from({ length: n }, (_, i): Point => {
    const t = (i / n) * k;
    const j = Math.floor(t);
    const f = t - j;
    const [a, b, c, d] = [j - 1, j, j + 1, j + 2].map((q) => p[(q + k) % k]);
    const mix = (u: 0 | 1) =>
      0.5 *
      (2 * b[u] +
        (c[u] - a[u]) * f +
        (2 * a[u] - 5 * b[u] + 4 * c[u] - d[u]) * f * f +
        (3 * b[u] - a[u] - 3 * c[u] + d[u]) * f ** 3);
    return [mix(0), mix(1)];
  });
}
/** The points of a ring at even angles about the middle of `about`. */
function spokes(p: Point[], [x, z]: Point, angles: number[]): Point[] {
  return angles.map((a) => {
    const [u, v] = [Math.cos(a), Math.sin(a)];
    let best: Point = p[0];
    let most = Number.NEGATIVE_INFINITY;
    for (const q of p) {
      const [dx, dz] = [q[0] - x, q[1] - z];
      const match = (dx * u + dz * v) / Math.hypot(dx, dz);
      if (match > most) [best, most] = [q, match];
    }
    return best;
  });
}

const HIGH = 3.3;

function garden(m: Model, put: (p: Point) => Point, flipped: boolean) {
  const all = (p: Point[]) => p.map(put);
  const lift = (p: Point[], y: number) =>
    all(p).map(([x, z]): Vec => [x, y, z]);
  m.plate({ y: 0.09, p: all([...EDGE, ...OPEN]) }, FLOOR);
  // The mirrored rim runs the other way, so its outside stays on the right.
  const order = <T>(p: T[]) => (flipped ? [...p].reverse() : p);
  const wall = (
    path: Point[],
    from: number,
    to: number,
    h: number,
    f: Finish,
  ) =>
    m.run(
      order(lift(path, 0)),
      [
        [to, 0],
        [to, h],
        [from, h],
        [from, 0],
      ],
      f,
    );
  wall(EDGE, -1.7, 0, 0.55, RIM);
  // Steps inside the closed end.
  wall(EDGE.slice(8), -2.4, -1.7, 0.36, FACE);
  wall(EDGE.slice(8), -3.1, -2.4, 0.2, RIM);
  for (const { p, h } of BENCHES) {
    const q = all(p);
    m.solid(q, 0, h - 0.1, FACE, RIM);
    m.solid(grow(q, 0.03), h - 0.1, h, RIM, RIM);
  }
  for (const at of STOOLS) {
    const [x, z] = put(at);
    m.bar(
      [
        [x, 0, z],
        [x, 0.46, z],
      ],
      0.13,
      STOOL,
      7,
      0.24,
    );
    m.box([x, 0.45, z], [0.36, 0.03, 0.36], STOOL);
  }
  for (const p of BEDS) {
    const q = all(p);
    m.tower(
      [
        { y: 0, p: grow(q, 0.08) },
        { y: 0.14, p: grow(q, 0.08) },
      ],
      RIM,
      RIM,
    );
    m.tower(
      [
        { y: 0.1, p: q },
        { y: 0.34, p: grow(q, -0.25) },
      ],
      COVER,
      COVER,
    );
  }

  // Rings of tube on slim posts, held together by spokes.
  for (const { outer, inner, cloth } of RINGS) {
    const [out, into] = [smooth(outer, 40), smooth(inner, 40)];
    for (const [p, r] of [
      [out, 0.12],
      [into, 0.1],
    ] as [Point[], number][])
      pipe(m, lift(p, HIGH), r, STEEL, true);
    const mid: Point = [
      inner.reduce((s, q) => s + q[0], 0) / inner.length,
      inner.reduce((s, q) => s + q[1], 0) / inner.length,
    ];
    const angles = every(0, 6, 1).map((i) => 0.35 + (i * Math.PI * 2) / 7);
    const [a, b] = [spokes(out, mid, angles), spokes(into, mid, angles)];
    a.forEach((p, i) => {
      m.bar(lift([p, b[i]], HIGH), 0.08, STEEL, 5);
      if (i === 6) return;
      const foot: Point = [
        p[0] + (b[i][0] - p[0]) * 0.32,
        p[1] + (b[i][1] - p[1]) * 0.32,
      ];
      const [x, z] = put(foot);
      m.bar(
        [
          [x, 0, z],
          [x, HIGH, z],
        ],
        0.07,
        STEEL,
        6,
      );
    });
    if (!cloth) continue;
    m.sheet(
      40,
      3,
      (u, v) => {
        const [x, z] = put(
          [0, 1].map((k) => {
            const i = Math.round(u * 40) % 40;
            return into[i][k] + (out[i][k] - into[i][k]) * v;
          }) as Point,
        );
        return [x, HIGH + 0.15 - 0.22 * Math.sin(v * Math.PI), z];
      },
      CLOTH,
    );
  }

  // Sloping face with a pale coping.
  const n = SLOPE.length - 1;
  m.sheet(
    12,
    3,
    (u, v) => {
      const i = Math.min(Math.floor(u * n), n - 1);
      const f = u * n - i;
      const x = SLOPE[i][0] + (SLOPE[i + 1][0] - SLOPE[i][0]) * f;
      const z = SLOPE[i][1] + (SLOPE[i + 1][1] - SLOPE[i][1]) * f;
      const wide = 3 * Math.sin(u * Math.PI) ** 0.7;
      const [a, b] = put([x - 0.7 * wide * v, z + 0.7 * wide * v]);
      return [
        a,
        0.05 + 1.35 * Math.sin(u * Math.PI) ** 0.6 * (1 - v) ** 1.3,
        b,
      ];
    },
    DIM,
  );
  const top = every(0, 12, 1).map((i): Vec => {
    const u = i / 12;
    const [x, z] = put([
      SLOPE[0][0] + (SLOPE[n][0] - SLOPE[0][0]) * u,
      SLOPE[0][1] + (SLOPE[n][1] - SLOPE[0][1]) * u,
    ]);
    return [x, 1.4 * Math.sin(u * Math.PI) ** 0.6 - 0.1, z];
  });
  m.run(
    order(top),
    [
      [0.16, 0],
      [0.16, 0.18],
      [-0.16, 0.18],
      [-0.16, 0],
    ],
    RIM,
  );
}

/** The photographs lean a little; the satellite view sets the width. */
const settled = ([x, z]: Point): Point => [-81.3 + (x + 81.2) * 0.92, z + 0.5];
/** The same garden on the other side of the park, mirrored and turned. */
const across = (p: Point): Point => {
  const [x, z] = settled(p);
  const [u, v] = [x + 88.3, z - 142.5];
  const along = -0.236 * u - 0.972 * v;
  const left = -0.972 * u + 0.236 * v;
  return [
    151.7 - 0.86 * along + 0.51 * left,
    -45.4 - 0.51 * along - 0.86 * left,
  ];
};
/** Outlines of both gardens on the ground. */
export const GARDENS = [settled, across].flatMap((put) => [
  [...EDGE, ...OPEN].map(put),
  [...SLOPE, ...SLOPE_FOOT].map(put),
]);

export function diacBowls() {
  const m = new Model(300);
  garden(m, settled, false);
  garden(m, across, true);
  return m.build();
}
