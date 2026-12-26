// The glass canopies over the entrances of Silicon Central: a wave of
// triangular panes on a truss, carried by arches standing one behind another.
import { type Finish, facade, lamp, type Model, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { ground, STEEL } from "./silicon-mall-kit";
import type { Knot, Skin } from "./silicon-mall-skin";

/** Metres along the front, metres out from the doors, height. */
type Mark = [number, number, number];

export interface Canopy {
  /** Where the doors are, and the direction out of them. */
  at: Point;
  out: Point;
  front: Mark[];
  back: Mark[];
  /** Arches: metres out, half width, height, and where their middle is. */
  arches: [number, number, number][];
  middle: number;
  /** Depth of the truss in the middle of the front. */
  truss: number;
  /** Shopfronts from the walls to the doors, then the lit hall behind them. */
  shops: Point[][];
  hall?: { from: number; to: number; out: number; high: number };
  columns?: Point[];
}

const curve = (list: Mark[], t: number): Mark => {
  const u = Math.min(Math.max(t, 0), 1) * (list.length - 1);
  const i = Math.min(Math.floor(u), list.length - 2);
  const f = u - i;
  const [a, b, c, d] = [-1, 0, 1, 2].map(
    (k) => list[Math.min(Math.max(i + k, 0), list.length - 1)],
  );
  return [0, 1, 2].map(
    (k) =>
      b[k] +
      (f * (c[k] - a[k])) / 2 +
      f * f * (a[k] - 2.5 * b[k] + 2 * c[k] - d[k] / 2) +
      f * f * f * ((d[k] - a[k]) / 2 + 1.5 * (b[k] - c[k])),
  ) as Mark;
};

const GLAZED = facade("#dcd7ca", "#1d3a44", {
  pane: 1.9,
  storey: 4.55,
  band: 0.05,
  pier: 0.035,
  depth: 0.05,
});
const HALL = facade("#d8cdb6", "#5f7a78", {
  pane: 1.45,
  storey: 4.55,
  band: 0.03,
  pier: 0.05,
  depth: 0.05,
});
const SOFFIT: Finish = paint("#e6ddcb", 0.75);
const RIM = paint("#eceae4", 0.9);
const SPOT = lamp("#fff0d0", 1);

export function canopy(m: Model, glass: Skin, c: Canopy) {
  const [ox, oz] = c.out;
  // Along the front, to the left of somebody coming out.
  const place = ([w, a]: readonly number[]): Point => [
    c.at[0] + w * -oz + a * ox,
    c.at[1] + w * ox + a * oz,
  ];
  const lift = ([w, a, h]: Mark): Vec => {
    const [x, z] = place([w, a]);
    return [x, h, z];
  };
  const roof = (p: number, q: number): Mark => {
    const [f, b] = [curve(c.front, p), curve(c.back, p)];
    const k = q ** 1.25;
    return [
      b[0] + (f[0] - b[0]) * q,
      b[1] + (f[1] - b[1]) * q,
      b[2] + (f[2] - b[2]) * k,
    ];
  };
  const [COLS, ROWS] = [36, 7];
  glass.sheet(
    Array.from({ length: ROWS + 1 }, (_, j) =>
      Array.from({ length: COLS + 1 }, (_, i): Knot => {
        const k = roof(i / COLS, j / ROWS);
        return { at: lift(k), skin: [k[0], k[1], 0.15, 1] };
      }),
    ),
    true,
  );
  const edge = Array.from({ length: COLS + 1 }, (_, i) =>
    curve(c.front, i / COLS),
  );
  m.run(
    edge.map(lift),
    [
      [0.3, -0.3],
      [0.3, 0.3],
      [-0.3, 0.3],
      [-0.3, -0.3],
      [0.3, -0.3],
    ],
    RIM,
  );
  // The truss under the edge, deepest where the wave is highest.
  const deep = (p: number) =>
    c.truss *
    Math.sin(Math.PI * Math.min(Math.max((p - 0.04) / 0.8, 0), 1)) ** 0.7;
  const parts = 24;
  let last: [Vec, Vec] | null = null;
  for (let i = 0; i <= parts; i++) {
    const p = i / parts;
    if (deep(p) < 0.25) continue;
    const top = lift(roof(p, 0.97));
    const low = lift(roof(p, 0.86));
    low[1] = top[1] - deep(p);
    m.bar([top, low], 0.09, STEEL, 3);
    if (last) {
      m.bar([last[1], low], 0.15, STEEL, 4);
      m.bar(i % 2 ? [last[0], low] : [last[1], top], 0.09, STEEL, 3);
    }
    last = [top, low];
  }
  // Arches, with raking struts up to the glass.
  const under = (w: number, a: number) => {
    let best: Mark = [0, 0, 0];
    let least = Number.POSITIVE_INFINITY;
    for (let i = 0; i <= 24; i++)
      for (let j = 0; j <= 8; j++) {
        const k = roof(i / 24, j / 8);
        const d = Math.hypot(k[0] - w, k[1] - a);
        if (d < least) [least, best] = [d, k];
      }
    return best;
  };
  for (const [a, half, high] of c.arches) {
    const point = (t: number): Vec => {
      const w = c.middle + half * t;
      const [x, z] = place([w, a]);
      const base = ground(x, z);
      return [x, base + (high - base) * (1 - Math.abs(t) ** 1.8), z];
    };
    m.bar(
      Array.from({ length: 15 }, (_, i) => {
        const t = i / 7 - 1;
        // Closer together round the top.
        return point(Math.sign(t) * Math.abs(t) ** 1.25);
      }),
      0.27,
      STEEL,
      6,
    );
    m.fine = true;
    for (const t of [-0.5, -0.26, 0.26, 0.5]) {
      const from = point(t);
      const to = under(c.middle + half * t * 1.5, a + 1.5);
      to[2] -= 0.25;
      m.bar([from, lift(to)], 0.09, STEEL, 4);
    }
    m.fine = false;
  }
  m.fine = true;
  for (let i = 3; i < 22; i++)
    for (const q of [0.25, 0.5, 0.75]) {
      const k = roof((i + (q === 0.5 ? 0.5 : 0)) / 26, q);
      k[2] -= 0.45;
      m.box(lift(k), [0.34, 0.14, 0.34], SPOT);
    }
  m.fine = false;
  for (const path of c.shops) {
    const wall = path.map(place);
    const floor = Math.max(...wall.map(([x, z]) => ground(x, z)));
    const at = (y: number) => wall.map(([x, z]): Vec => [x, y, z]);
    for (const [y0, y1, finish] of [[floor - 1.5, floor + 9.1, GLAZED]] as [
      number,
      number,
      Finish,
    ][])
      m.run(
        at(y0),
        [
          [0, 0],
          [0, y1 - y0],
        ],
        finish,
      );
    // The floor above the shops, and the curved ceiling over all of it.
    m.run(
      at(floor + 4.5),
      [
        [0.05, -0.3],
        [0.9, -0.2],
        [0.9, 0.25],
        [0.05, 0.25],
      ],
      SOFFIT,
    );
    m.run(
      at(floor + 8.8),
      [
        [-0.5, 0],
        [1.2, 0.1],
        [1.9, 0.7],
        [2.1, 1.5],
        [1.7, 2.3],
        [-0.5, 2.8],
      ],
      SOFFIT,
    );
  }
  if (c.hall) {
    const { from, to, out, high } = c.hall;
    const [p, q] = [place([from, out]), place([to, out])];
    const floor = Math.max(ground(...p), ground(...q));
    m.run(
      [
        [p[0], floor - 1.5, p[1]],
        [q[0], floor - 1.5, q[1]],
      ],
      [
        [0, 0],
        [0, high + 1.5],
      ],
      HALL,
    );
    for (const w of [from, to]) {
      const [x, z] = place([w, out + 0.4]);
      m.box(
        [x, floor - 1, z],
        [1.3, high + 1, 1.3],
        SOFFIT,
        Math.atan2(ox, oz),
      );
    }
    // The frame round the doors.
    const wide = Math.abs(to - from) * 0.62;
    const middle = (from + to) / 2;
    const dark = paint("#2b2e30", 0.2);
    for (const k of [-0.5, 0, 0.5]) {
      const [x, z] = place([middle + wide * k, out + 0.5]);
      m.box([x, floor - 0.5, z], [0.3, 3.6, 0.9], dark, Math.atan2(ox, oz));
    }
    const [x, z] = place([middle, out + 0.7]);
    m.box([x, floor + 3, z], [wide + 0.4, 0.5, 1.5], dark, Math.atan2(ox, oz));
  }
  for (const [w, a] of c.columns ?? []) {
    const [x, z] = place([w, a]);
    const y = ground(x, z);
    m.bar(
      [
        [x, y - 0.3, z],
        [x, y + 9.4, z],
      ],
      0.55,
      SOFFIT,
      10,
    );
  }
}
