// Parts of the bridge of Souk Al Bahar that repeat: the sandstone balustrade
// with cast rosettes and balls, round pillars on eight-sided seats with bronze
// lanterns, and the red timber vault with its two pergolas.
import {
  lamp,
  type Model,
  metal,
  paint,
  stone,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { flat, quads } from "./lake-kit";

export const SANDSTONE = paint("#cda06a", 0.6);
export const GRANITE = stone("#b9a083", 0.4);
const TIMBER = paint("#a35a30", 0.45);
const BRONZE = metal("#7a573a", 0.3);
const PANE = lamp("#f2dcae", 0.95);

/** Flat ornaments of one panel: places along it and up, in metres. */
function rosette(put: (list: Point[]) => void, c: number, half: number) {
  const mid = 0.62;
  const at = (a: number, r: number): Point => [
    c + Math.cos(a) * r,
    mid + Math.sin(a) * r,
  ];
  const n = 10;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI * 2);
    put([at(a, 0.215), at(b, 0.215), at(b, 0.17), at(a, 0.17)]);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    put([at(a, 0.03), at(a + 0.3, 0.11), at(a, 0.19), at(a - 0.3, 0.11)]);
  }
  // Curved bars run on from the ring to the corners of the panel.
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const p = (k: number): Point => [
        c + s * (0.13 + (half - 0.13) * k),
        mid + t * (0.17 + 0.17 * k ** 0.6),
      ];
      for (let k = 0; k < 2; k++) {
        const [u, v] = [p(k / 2), p((k + 1) / 2)];
        put([
          [u[0], u[1] - 0.022],
          [v[0], v[1] - 0.022],
          [v[0], v[1] + 0.022],
          [u[0], u[1] + 0.022],
        ]);
      }
      put([
        [c + s * 0.21, mid + t * 0.05],
        [c + s * half, mid + t * 0.2],
        [c + s * half, mid + t * 0.25],
        [c + s * 0.2, mid + t * 0.09],
      ]);
    }
}

/** Balustrade along the edge of a deck; `top` is the height of the deck. */
export function balustrade(
  m: Model,
  a: Point,
  b: Point,
  top: (x: number) => number,
) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const turn = Math.atan2(-tz, tx);
  const n = Math.max(Math.round(l / 2.9), 1);
  const p = (s: number, h: number, d = 0): Vec => {
    const x = a[0] + tx * s;
    return [x - tz * d, top(x) + h, a[1] + tz * s + tx * d];
  };
  const beam = (
    s0: number,
    s1: number,
    [y0, y1]: Point,
    half: number,
    look: typeof SANDSTONE,
  ) => {
    // Four sides that follow the slope of the deck.
    const c = (s: number): Vec[] => [
      p(s, y0, -half),
      p(s, y0, half),
      p(s, y1, half),
      p(s, y1, -half),
    ];
    const [u, v] = [c(s0), c(s1)];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quads(
        m,
        [u[i], v[i], v[j], u[j]],
        [
          [s0, 0],
          [s1, 0],
          [s1, half * 2],
          [s0, half * 2],
        ],
        look,
      );
    }
  };
  beam(0, l, [-0.12, 0.16], 0.24, GRANITE);
  for (let i = 0; i <= n; i++) {
    const s = (l * i) / n;
    m.box(p(s, 0.1), [0.42, 1.12, 0.42], SANDSTONE, turn);
    m.box(p(s, 1.2), [0.5, 0.08, 0.5], SANDSTONE, turn);
    turned(
      m,
      p(s, 1.28),
      [
        [0.12, 0],
        [0.1, 0.06],
        [0.17, 0.12],
        [0.2, 0.24],
        [0.17, 0.36],
        [0.09, 0.43],
        [0, 0.45],
      ],
      SANDSTONE,
      10,
    );
    if (i === n) break;
    const [s0, s1] = [s + 0.2, s + l / n - 0.2];
    beam(s0, s1, [1, 1.16], 0.15, SANDSTONE);
    beam(s0, s1, [0.14, 0.26], 0.12, SANDSTONE);
    m.fine = true;
    const k = Math.max(Math.round((s1 - s0) / 0.86), 1);
    const wide = (s1 - s0) / k;
    for (let j = 0; j <= k; j++) {
      const c = s0 + wide * j;
      if (j && j < k) beam(c - 0.05, c + 0.05, [0.26, 1], 0.09, SANDSTONE);
      if (j < k)
        rosette(
          (list) =>
            flat(
              m,
              list.map(([u, v]) => p(u, v)),
              SANDSTONE,
            ),
          c + wide / 2,
          wide / 2 - 0.05,
        );
    }
    m.fine = false;
  }
}

/** Six-sided bronze lantern with cream panes and a crown, 95 cm high. */
export function lantern(m: Model, at: Vec, hung = false) {
  const [x, y, z] = at;
  turned(
    m,
    at,
    [
      [0.13, 0],
      [0.15, 0.05],
      [0.09, 0.1],
      [0.18, 0.18],
    ],
    BRONZE,
    6,
  );
  turned(
    m,
    [x, y + 0.18, z],
    [
      [0.17, 0],
      [0.23, 0.4],
    ],
    PANE,
    6,
  );
  turned(
    m,
    [x, y + 0.58, z],
    [
      [0.28, 0],
      [0.26, 0.07],
      [0.13, 0.2],
      [0.05, 0.26],
      [0.07, 0.31],
      [0, 0.38],
    ],
    BRONZE,
    6,
  );
  if (hung)
    m.bar(
      [
        [x, y + 0.9, z],
        [x, y + 1.7, z],
      ],
      0.012,
      BRONZE,
      3,
    );
}

/** Stout pillar with a lantern on a round-about seat of speckled granite. */
export function pillar(m: Model, x: number, y: number, z: number) {
  const ring = (r: number, h0: number, h1: number, look: typeof GRANITE) =>
    m.bar(
      [
        [x, y + h0, z],
        [x, y + h1, z],
      ],
      r,
      look,
      8,
    );
  ring(1.24, -0.4, 0.36, GRANITE);
  ring(1.32, 0.36, 0.46, GRANITE);
  turned(
    m,
    [x, y + 0.46, z],
    [
      [0.78, 0],
      [0.78, 0.12],
      [0.66, 0.2],
      [0.64, 1.34],
      [0.74, 1.42],
      [0.7, 1.5],
      [0.82, 1.64],
      [0.92, 1.72],
      [0.92, 1.84],
      [0.84, 1.86],
      [0, 1.88],
    ],
    SANDSTONE,
    16,
  );
  lantern(m, [x, y + 2.34, z]);
}

/** Half of a pointed arch from its spring (t = 0) to the tip (t = 1). */
export function side(half: number, rise: number, t: number): Point {
  const c = (rise ** 2 - half ** 2) / (2 * half);
  const a = Math.acos(c / (half + c)) * t;
  return [Math.cos(a) * (half + c) - c, Math.sin(a) * (half + c)];
}

/** Pointed vault of crossing timbers, flat pergolas on both sides of it. */
export function vault(m: Model, [from, to]: Point, mid: number, y: number) {
  const half = 2.1;
  const long = to - from;
  const at = (x: number, v: number): Vec => {
    const [z, h] = side(half, 3.4, 1 - Math.abs(v));
    return [x, y + 2.6 + h, mid + Math.sign(v || 1) * z];
  };
  const [steps, bays] = [8, 5];
  const bay = long / bays;
  const line = (f: (v: number) => number, r: number) => {
    let run: Vec[] = [];
    for (let k = 0; k <= steps; k++) {
      const v = (k / steps) * 2 - 1;
      const x = f(v);
      if (x >= from - 0.01 && x <= to + 0.01) run.push(at(x, v));
      else {
        if (run.length > 1) m.bar(run, r, TIMBER, 4);
        run = [];
      }
    }
    if (run.length > 1) m.bar(run, r, TIMBER, 4);
  };
  for (let i = 0; i <= bays; i++) line(() => from + i * bay, 0.13);
  for (let i = -1; i <= bays + 1; i++) {
    line((v) => from + (i + v * 1.4) * bay, 0.08);
    line((v) => from + (i - v * 1.4) * bay, 0.08);
  }
  for (const v of [-1, -0.62, -0.3, 0.001, 0.3, 0.62, 1])
    m.bar([at(from, v), at(to, v)], 0.09, TIMBER, 4);
  for (const s of [-1, 1]) {
    const [a, b] = [mid + half * s, mid + 6.1 * s];
    for (const z of [a, b]) {
      for (const e of [-0.13, 0.13])
        m.box([(from + to) / 2, y + 2.95, z + e], [long, 0.3, 0.1], TIMBER);
      for (let i = 0; i <= 4; i++) {
        const x = from + 0.3 + (i / 4) * (long - 0.6);
        m.box([x, y, z], [0.28, 2.95, 0.28], TIMBER);
        m.box([x, y, z], [0.46, 0.14, 0.46], TIMBER);
        m.box([x, y + 0.14, z], [0.4, 0.86, 0.4], TIMBER);
        m.box([x, y + 1, z], [0.46, 0.08, 0.46], TIMBER);
        m.fine = true;
        // Curved brackets under the beams, along them and across.
        for (const [dx, dz] of [
          [1, 0],
          [-1, 0],
          [0, -Math.sign(z - (a + b) / 2)],
        ]) {
          if (x + dx * 0.6 < from || x + dx * 0.6 > to) continue;
          const c = (k: number): Vec => [
            x + dx * (0.12 + 0.56 * k),
            y + 2.3 + 0.62 * Math.sin((k * Math.PI) / 2),
            z + dz * (0.12 + 0.56 * k),
          ];
          m.bar([c(0), c(0.35), c(0.7), c(1)], 0.06, TIMBER, 4);
        }
        m.fine = false;
      }
    }
    m.fine = true;
    const n = Math.floor(long / 0.42);
    for (let i = 0; i <= n; i++)
      m.box(
        [from + (i / n) * long, y + 3.25, (a + b) / 2],
        [0.09, 0.16, Math.abs(b - a) + 1.1],
        TIMBER,
      );
    m.fine = false;
    for (let i = 0; i < 4; i++)
      lantern(m, [from + ((i + 0.5) / 4) * long, y + 1.98, (a + b) / 2], true);
  }
  for (let i = 0; i < bays; i += 2)
    lantern(m, [from + (i + 0.5) * bay, y + 3.9, mid], true);
}
