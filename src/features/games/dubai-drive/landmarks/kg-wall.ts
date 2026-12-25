// The retaining wall of King Salman Street at KG Tower: cross-shaped concrete
// panels with rough ribs, a parapet with a wave cast on it under a pale railing,
// and the stairs up to the bridge. After photographs from the street, December
// 2026.
import * as THREE from "three";
import { metal, paint, type Vec } from "./coat";
import { plan } from "./kg-ground";
import { count, Skin } from "./kg-kit";
import { edge, FROM, height, place, STAIRS } from "./kg-road";
import { fluted } from "./kg-skin";
import { CAST, skin, steps } from "./kg-way";
import type { Point } from "./kit";
import { near, net, rod, type Street } from "./street-kit";

const RIBS = fluted("#d3c7ae");
const JOINT = paint("#4d4538", 0.02);
const ROUGH = paint("#9a8f7d", 0.05);
const SMOOTH = paint("#d6c9b0", 0.1);
const RAIL = paint("#c9bb9f", 0.1);
const STEEL = metal("#6f6a62", 0.05);

/** Panels, and how far their broad middle reaches into the next column. */
const [WIDE, HIGH, LUG, GAP] = [2.03, 1.62, 0.065, 0.012];
const BED = 0.034;

/**
 * Cross-shaped panels along a line, every other column half a panel higher:
 * their joints climb in steps. Dark concrete stands behind the joints. `bends`
 * are the places where the upper edge changes its slope.
 */
function panels(
  m: Street,
  at: (s: number, y: number, back?: number) => Vec,
  [from, to]: Point,
  foot: (s: number) => number,
  top: (s: number) => number,
  shift = 0,
  bends: number[] = [],
) {
  const [ribs, behind] = [new Skin(), new Skin()];
  /** The stretch from p to q in pieces that end where the edge bends. */
  const pieces = (p: number, q: number) => {
    const all = [p, ...bends.filter((s) => s > p + 0.01 && s < q - 0.01), q];
    return all.slice(1).map((s, i): Point => [all[i], s]);
  };
  const columns = Math.ceil((to - from) / WIDE);
  for (const c of count(0, columns - 1)) {
    const a = from + c * WIDE;
    const b = Math.min(a + WIDE, to);
    for (const [p, q] of pieces(a, b))
      behind.quad(
        [
          at(p, foot(p), 0.03),
          at(q, foot(q), 0.03),
          at(q, top(q), 0.03),
          at(p, top(p), 0.03),
        ],
        [0, 0, 1, 0, 1, 1, 0, 1],
      );
    const high = Math.max(...pieces(a, b).flat().map(top));
    const start = shift - HIGH + ((c % 2) * HIGH) / 2;
    for (let y = start; y < high; y += HIGH)
      for (const [lo, hi, lug] of [
        [0, 0.25, -LUG],
        [0.25, 0.75, LUG],
        [0.75, 1, -LUG],
      ]) {
        const [p, q] = [a - lug + GAP, b + lug - GAP];
        const cut = (s: number, v: number) =>
          Math.min(Math.max(v, foot(s)), top(s));
        const [y0, y1] = [y + lo * HIGH + (lo ? 0 : BED), y + hi * HIGH];
        for (const [s, t] of pieces(p, q)) {
          const [k, l, n, o] = [cut(s, y0), cut(t, y0), cut(t, y1), cut(s, y1)];
          if (n - l < 0.02 && o - k < 0.02) continue;
          ribs.quad(
            [at(s, k), at(t, l), at(t, n), at(s, o)],
            [s, k, t, l, t, n, s, o],
          );
        }
      }
  }
  behind.into(m, JOINT);
  ribs.into(m, RIBS);
}

/** Upper edge of the wave on one length of parapet, both from 0 to 1. */
const WAVE: Point[] = [
  [0, 0.4],
  [0.14, 0.25],
  [0.3, 0.18],
  [0.45, 0.25],
  [0.6, 0.47],
  [0.72, 0.72],
  [0.82, 0.82],
  [0.92, 0.77],
  [1, 0.6],
];
const UNIT = 3.1;
const PARAPET = 0.93;

function parapet(m: Street, line: number[]) {
  const face = (s: number) => edge(s) + 0.42;
  const top = (s: number) => height(s) + 0.12;
  const low = (s: number) => top(s) - PARAPET;
  skin(
    m,
    line,
    (s) => [
      place(s, face(s) + 0.03, low(s)),
      place(s, face(s) + 0.03, top(s)),
      place(s, face(s) - 0.42, top(s)),
      place(s, face(s) - 0.42, top(s) - 0.4),
    ],
    ROUGH,
  );
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    if (top((a + b) / 2) < 0.5) continue;
    const n = WAVE.length - 1;
    const at = (u: number, out: number, up: number) => {
      const s = a + 0.012 + (b - a - 0.024) * u;
      return place(s, face(s) + out, low(s) - 0.02 + up * PARAPET);
    };
    const crest = (u: number) => WAVE[Math.round(u * n)];
    m.sheet(n, 1, (u, v) => at(crest(u)[0], 0.085, v * crest(u)[1]), SMOOTH, [
      UNIT,
      PARAPET,
    ]);
    m.sheet(
      n,
      1,
      (u, v) => at(crest(u)[0], 0.085 - 0.06 * v, crest(u)[1]),
      SMOOTH,
    );
    near(m, () => {
      const [x, y, z] = at(0.82, 0.088, 0.44);
      const [p, , q] = at(0.92, 0, 0);
      const [e, , f] = at(0.72, 0, 0);
      m.at(x, y, z, Math.atan2(p - e, q - f) + Math.PI / 2, () =>
        m.add(new THREE.TorusGeometry(0.22, 0.022, 4, 16), JOINT),
      );
    });
  }
}

/** Three flat rails of pale concrete colour on slabs that thin out upwards. */
function railing(m: Street, line: Vec[]) {
  const flat = ([y, h]: Point) =>
    m.run(
      line.map(([x, v, z]): Vec => [x, v + y, z]),
      [
        [-0.035, 0],
        [0.035, 0],
        [0.035, h],
        [-0.035, h],
        [-0.035, 0],
      ],
      RAIL,
    );
  flat([0.98, 0.12]);
  flat([0.63, 0.09]);
  flat([0.28, 0.09]);
  line.forEach(([x, y, z], i) => {
    const [a, b] = [line[Math.max(i - 1, 0)], line[i + 1] ?? line[i]];
    const slab = (w: number, d: number): Point[] => [
      [-w, -d],
      [-w, d],
      [w, d],
      [w, -d],
    ];
    m.at(x, y - 0.05, z, Math.atan2(a[2] - b[2], b[0] - a[0]), () =>
      m.tower(
        [
          { y: 0, p: slab(0.09, 0.17) },
          { y: 1.17, p: slab(0.05, 0.08) },
        ],
        RAIL,
        RAIL,
      ),
    );
    if (!i) return;
    const p = line[i - 1];
    near(m, () =>
      net(
        m,
        [
          [p[0], p[1] + 0.1, p[2]],
          [x, y + 0.1, z],
          [x, y + 1, z],
          [p[0], p[1] + 1, p[2]],
        ],
        { hex: "#a59d8f" },
      ),
    );
  });
}

function wall(m: Street) {
  // Up from the south-east, left to right as seen from the plaza.
  const face = (s: number) => edge(s) + 0.42;
  panels(
    m,
    (s, y, back = 0) => place(s, face(s) - back, y),
    [FROM, STAIRS + 8],
    () => -0.5,
    (s) => Math.max(height(s) + 0.14 - PARAPET, 0.02),
  );
  const line = steps(FROM, STAIRS + 8, UNIT);
  parapet(m, line);
  railing(
    m,
    steps(FROM, STAIRS + 8, 2.1).map((s) =>
      place(s, face(s) - 0.2, height(s) + 0.12),
    ),
  );
}

/** Foot of the stairs' outer wall, from the bridge towards the plaza's lane. */
const [ORIGIN] = plan([[-1272.9, 912]]);
const ALONG: Point = [0.4339, 0.901];
const beside = (s: number, inwards: number, y: number): Vec => [
  ORIGIN[0] + ALONG[0] * s - ALONG[1] * inwards,
  y,
  ORIGIN[1] + ALONG[1] * s + ALONG[0] * inwards,
];
/** Upper edge of the pale string of the stairs, seen from the lane. */
const STRING: Point[] = [
  [3.85, 5.22],
  [4.88, 5.26],
  [7.61, 3.74],
  [9.49, 3.73],
  [12.26, 1.8],
  [14.18, 1.82],
  [17.1, 0.3],
  [19.3, 0.3],
];
const string = (s: number) => {
  let i = 1;
  while (i < STRING.length - 1 && s > STRING[i][0]) i++;
  const [[a, y0], [b, y1]] = [STRING[i - 1], STRING[i]];
  return y0 + ((y1 - y0) * (s - a)) / (b - a);
};

function stairs(m: Street) {
  const wide = 2.2;
  const turn = Math.atan2(-ALONG[1], ALONG[0]);
  // The outer wall has the same panels, seen from the lane; the inner one is plain.
  const [a, b] = [STRING[0][0], STRING[6][0]];
  panels(
    m,
    (s, y, back = 0) => beside(a + b - s, back, y),
    [a, b],
    () => -0.4,
    (s) => Math.max(string(a + b - s) - 0.42, 0.01),
    0.4,
    STRING.map(([s]) => a + b - s).reverse(),
  );
  const inner = new Skin();
  for (let i = 1; i < 7; i++) {
    const [[s0, y0], [s1, y1]] = [STRING[i - 1], STRING[i]];
    inner.quad(
      [
        beside(s0, wide, -0.4),
        beside(s1, wide, -0.4),
        beside(s1, wide, Math.max(y1 - 0.4, 0)),
        beside(s0, wide, Math.max(y0 - 0.4, 0)),
      ],
      [0, 0, 1, 0, 1, 1, 0, 1],
    );
  }
  inner.into(m, ROUGH);
  for (const d of [0, wide]) {
    m.run(
      STRING.map(([s, y]) => beside(s, d, y)),
      [
        [-0.14, -0.47],
        [0.14, -0.47],
        [0.14, 0],
        [-0.14, 0],
        [-0.14, -0.47],
      ],
      SMOOTH,
    );
    for (const up of [0.95, 0.52])
      rod(
        m,
        STRING.map(([s, y]) => beside(s, d, y + up)),
        0.026,
        STEEL,
        5,
      );
    near(m, () => {
      for (let i = 1; i < STRING.length; i++) {
        const [[s0, y0], [s1, y1]] = [STRING[i - 1], STRING[i]];
        for (const t of [0.04, 0.96]) {
          const [s, y] = [s0 + (s1 - s0) * t, y0 + (y1 - y0) * t];
          rod(m, [beside(s, d, y), beside(s, d, y + 0.95)], 0.024, STEEL, 5);
        }
      }
    });
  }
  const step = (s0: number, s1: number, y: number) =>
    m.box(
      beside((s0 + s1) / 2, wide / 2, -0.4),
      [Math.abs(s1 - s0) + 0.01, y + 0.4, wide - 0.08],
      paint("#9b9080", 0.05),
      turn,
    );
  step(3.85, 4.88, 5.14);
  step(7.61, 9.49, 3.62);
  step(12.26, 14.18, 1.72);
  for (const [s0, y0, s1, y1] of [
    [4.88, 5.14, 7.61, 3.62],
    [9.49, 3.62, 12.26, 1.72],
    [14.18, 1.72, 17, 0.14],
  ]) {
    const n = 10;
    for (const k of count(0, n - 1))
      step(
        s0 + ((s1 - s0) * k) / n,
        s0 + ((s1 - s0) * (k + 1)) / n,
        y0 + ((y1 - y0) * (k + 1)) / (n + 1),
      );
  }
}

/** Low concrete wall beside the pier, falling to the crossing. */
function guard(m: Street) {
  const line = plan([
    [-1249.6, 941.6],
    [-1252.7, 939.5],
    [-1255.4, 937.8],
    [-1257.4, 936.4],
    [-1259.4, 935],
    [-1261.5, 933.6],
  ]);
  const high = [0.95, 1, 0.97, 0.88, 0.62, 0.2];
  skin(
    m,
    count(0, 5),
    (i) => {
      const [x, z] = line[i];
      const [u, w] = [0.07, 0.1];
      return [
        [x + u, -0.1, z - w],
        [x + u, high[i], z - w],
        [x - u, high[i], z + w],
        [x - u, -0.1, z + w],
      ] as Vec[];
    },
    CAST,
  );
}

export function kgWall(m: Street) {
  wall(m);
  stairs(m);
  guard(m);
}
