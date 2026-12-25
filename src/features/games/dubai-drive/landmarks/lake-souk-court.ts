// Behind Souk Al Bahar and round it: the fields of its quays, the raised water
// court with cascades towards the Palace, and the roofs.
import { type Model, paint, paved, stone, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  flat,
  PALE,
  PANES,
  type Plane,
  pergola,
  plane,
  railing,
  SAND,
  SLABS,
  slab,
  TIMBER,
  TRIM,
  YELLOW,
} from "./lake-kit";
import {
  BACK,
  E,
  FIELD,
  MOSAIC,
  N,
  QUAY,
  ROOF,
  S,
  S2,
  SE,
  SW,
  timberRail,
  W,
} from "./lake-souk-kit";

/** Fields of grey pebbles in frames of mosaic between bands of yellow stone. */
export function paving(m: Model) {
  const legs: [Plane, number, number][] = [
    [plane([227, 200.2], [150.5, 244]), 2, 86],
    [plane([145.4, 250.2], [174, 315]), 2, 68],
    [plane([262, 217.5], [231.5, 200.4]), 1, 32],
  ];
  m.fine = true;
  for (const [f, from, to] of legs) {
    const [d0, d1] = [-4.6, -1.5];
    const y = QUAY + 0.04;
    const quad = (
      u0: number,
      u1: number,
      a: number,
      b: number,
      h: number,
      look: typeof MOSAIC,
    ) =>
      flat(
        m,
        [f.at(u0, h, b), f.at(u1, h, b), f.at(u1, h, a), f.at(u0, h, a)],
        look,
      );
    quad(from, to, d0 - 0.75, d0 - 0.3, y, YELLOW);
    quad(from, to, d1 + 0.3, d1 + 0.75, y, YELLOW);
    const n = Math.round((to - from) / 5.4);
    const step = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const [a, b] = [from + i * step + 0.75, from + (i + 1) * step - 0.75];
      quad(a, b, d0, d1, y, FIELD);
      quad(a - 0.75, a - 0.3, d0 - 0.3, d1 + 0.3, y, YELLOW);
      quad(a, b, d0, d0 + 0.13, y + 0.03, MOSAIC);
      quad(a, b, d1 - 0.13, d1, y + 0.03, MOSAIC);
      quad(a, a + 0.13, d0, d1, y + 0.03, MOSAIC);
      quad(b - 0.13, b, d0, d1, y + 0.03, MOSAIC);
    }
  }
  m.fine = false;
}
/** Raised water court towards Old Town, with cascades at its western end. */
export function canal(m: Model) {
  const top = 6.8;
  const south: Point = [206.7, 337.8];
  m.solid([S, S2, [296, 305], south], -0.5, top, SAND, SLABS);
  for (const pool of [
    [
      [245.9, 304.6],
      [278.6, 291.8],
      [282.2, 301.1],
      [249.5, 313.8],
    ],
    [
      [205.4, 320.5],
      [237.1, 308.4],
      [240.5, 317.2],
      [208.9, 329.8],
    ],
  ] as Point[][])
    m.solid(pool, top - 0.2, top + 0.3, TRIM, tile("#1d5768", 0.25));
  const f = plane(S, south);
  // Steps of the fall: distance from the wall and height, top to bottom.
  const profile: Point[] = [
    [0.1, 5.4],
    [0.75, 5.3],
    [1.15, 4.9],
    [1.25, 3.7],
    [1.95, 3.6],
    [2.35, 3.2],
    [2.45, 1.9],
    [3.15, 1.8],
    [3.6, 1.35],
    [3.7, 0],
  ];
  const fall = (u0: number, u1: number, more: number, look: typeof SAND) => {
    m.sheet(
      1,
      profile.length - 1,
      (u, v) => {
        const [d, y] = profile[Math.round(v * (profile.length - 1))];
        return f.at(u1 + (u0 - u1) * u, y + more, d + more);
      },
      look,
    );
    if (!more) return;
    for (const u of [u0, u1])
      flat(
        m,
        [
          f.at(u, 0, 0),
          ...profile.map(([d, y]) => f.at(u, y + more, d + more)).reverse(),
          f.at(u, 5.6, 0),
        ],
        look,
      );
  };
  for (const from of [0.6, 11]) {
    for (let i = 0; i < 3; i++) {
      fall(from + i * 2.5, from + i * 2.5 + 0.8, 0.22, TRIM);
      fall(from + i * 2.5 + 0.8, from + i * 2.5 + 2.5, 0, PEBBLED);
    }
    fall(from + 7.5, from + 8, 0.22, TRIM);
  }
  // Panel of brown and gold tiles between the two.
  slab(m, f, [8.9, 10.8, 0, top + 0.6, 0, 0.5], paint("#7d564b", 0.4));
  for (let k = 0; k < 5; k++)
    for (const u of [8.9, 9.85, 10.8])
      slab(
        m,
        f,
        [u - 0.22, u + 0.22, 0.6 + k * 1.4, 1.1 + k * 1.4, 0.5, 0.56],
        GILT,
      );
  timberRail(m, [f.at(0, top), f.at(f.l, top)]);
  timberRail(
    m,
    [S2, [296, 305] as Point].map(([x, z]): Vec => [x, top, z]),
  );
  // Little bridge from the terrace of the Palace.
  const b = plane([191.3, 345.8], [185.1, 328.5]);
  slab(m, b, [0, b.l, 1.7, QUAY + 0.02, -2.2, 2.2], paint("#8d8b88", 0.3));
  for (const d of [-2.1, 2.1])
    railing(m, [b.at(0, QUAY, d), b.at(b.l, QUAY, d)], paint("#22282a"));
}
const PEBBLED = stone("#e2d2a6", 0.6);
const GILT = paint("#d99a2b", 0.6);

/** Wings round two courts with a glazed gallery between them. */
export function roofs(m: Model) {
  const inset = (f: Plane, u: number, d: number): Point => {
    const p = f.at(u, 0, d);
    return [p[0], p[2]];
  };
  const ne = plane(E, N);
  const nw = plane(N, W);
  const so = plane(S, S2);
  const we = plane(W, SW);
  const deep = 15;
  const grey = paved("#c9b48e", 3, 3, 0.1);
  /** Corners of the lower ends of the house, and the height of their roof. */
  const north: Point[] = [
    inset(ne, 60, -BACK),
    inset(ne, ne.l - BACK, -BACK),
    inset(nw, 13, -BACK),
  ];
  const west: Point[] = [
    inset(nw, 75, -BACK),
    inset(nw, nw.l - BACK, -BACK),
    inset(we, 13, -BACK),
  ];
  const inner: Point[] = [
    inset(ne, 20, -BACK - deep),
    inset(ne, ne.l - 23, -BACK - deep),
    inset(nw, nw.l - 24, -BACK - deep),
    inset(so, 9, -deep),
    inset(so, so.l - 14, -deep),
  ];
  // Each wing between its outer corners and one side of the courts.
  const wings: Point[][] = [
    [inset(ne, 2, -0.4), north[0], north[2], inner[1], inner[0]],
    [north[2], west[0], inner[2], inner[1]],
    [west[0], west[2], inset(we, we.l, 0), inner[3], inner[2]],
    [inset(we, we.l, 0), S, S2, inner[4], inner[3]],
    [S2, SE, E, inset(ne, 2, -0.4), inner[0], inner[4]],
  ];
  for (const ring of wings) m.plate({ y: ROOF, p: ring }, grey);
  inner.forEach((b, i) => {
    const d = inner[(i + 1) % inner.length];
    flat(
      m,
      [
        [b[0], 9, b[1]],
        [d[0], 9, d[1]],
        [d[0], ROOF, d[1]],
        [b[0], ROOF, b[1]],
      ],
      PANES,
    );
  });
  // The lower corners, and the wall that rises behind them.
  for (const [ring, y] of [
    [north, 18.8],
    [west, 19.9],
  ] as [Point[], number][]) {
    m.plate({ y, p: ring }, grey);
    const back = plane(ring[0], ring[2]);
    slab(m, back, [0, back.l, y - 0.4, ROOF + 0.4, -0.25, 0], SAND);
  }
  m.plate({ y: 9.2, p: inner }, paint("#6f7d55", 0.15));
  const mid = (i: number, j: number, t: number): Point => [
    inner[i][0] + (inner[j][0] - inner[i][0]) * t,
    inner[i][1] + (inner[j][1] - inner[i][1]) * t,
  ];
  const g = plane(mid(0, 1, 0.42), mid(4, 3, 0.45));
  slab(m, g, [0, g.l, 9.2, 15, -4.5, 4.5], SAND);
  slab(m, g, [0, g.l, 15, 16.4, -2, 2], PANES);
  // Plant rooms, small domes and dark pergolas on the roofs.
  m.fine = true;
  for (const [f, u, d] of [
    [nw, 24, -14],
    [nw, 60, -13],
    [ne, 20, -14],
    [ne, 48, -14],
    [so, 30, -8],
    [so, 66, -8],
    [we, 40, -13],
  ] as [Plane, number, number][]) {
    slab(m, f, [u - 3.4, u + 3.4, ROOF - 0.1, ROOF + 1.8, d - 2, d + 2], PALE);
    pergola(
      m,
      f,
      [u + 4.5, u + 10, ROOF - 0.1, ROOF + 2.8, d - 2.4, d + 2.4],
      TIMBER,
    );
  }
  m.fine = false;
  for (const i of [0, 3]) {
    const [x, z] = mid(i, 2, 0.12);
    m.bar(
      [
        [x, 9, z],
        [x, 16, z],
      ],
      3.4,
      PALE,
      12,
    );
    m.bar(
      [
        [x, 16, z],
        [x, 17.6, z],
        [x, 18.4, z],
      ],
      3.2,
      PALE,
      12,
      0.6,
    );
  }
}
