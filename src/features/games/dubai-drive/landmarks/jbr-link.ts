// The footbridge from Jumeirah Beach to Bluewaters Island: a white hull with
// warm boards across it, steel plates that lean outwards, wires and a lit
// handrail, and two round decks with palms over its first piers, after walks
// over it at dusk and by night and pictures from the air. The way and the round
// decks are mapped; the height (about 13 m over the sea at most) is estimated.
import { planks, washed } from "./blue-skin";
import { chrome, lamp, leaf, Model, paint, turned, type Vec } from "./coat";
import { PLAN } from "./jbr-kit";
import type { Point } from "./kit";
import { clipped, dress } from "./marina-walk-skin";

const FOOT: Point = [-1510, 196];
export const LINK: Point = [FOOT[0] + PLAN[0], FOOT[1] + PLAN[1]];
/** Ground at the origin, metres above the sea. */
const GROUND = 1.6;

/** From the island, where the deck of the wharf begins, to the beach. */
const WAY: Point[] = [
  [-1527.8, 186.4],
  [-1521.4, 190.6],
  [-1489.3, 212.9],
  [-1444, 244.8],
  [-1406, 271.6],
  [-1397, 278.4],
  [-1392.2, 284.9],
  [-1389.8, 292.6],
  [-1390, 300.7],
  [-1398.4, 340.1],
  [-1409.1, 388.3],
  [-1416, 416],
  [-1421, 436.6],
];
/** Round decks over two piers: middle and radius. */
const ROUNDS: [number, number, number][] = [
  [-1482.4, 217.7, 8.5],
  [-1419.3, 263.1, 8],
];
const HALF = 3.7;

/** Deck above the ground by metres of the way from the island. */
function level(d: number) {
  const list: Point[] = [
    [0, UP],
    // Level where the round decks lie.
    [45, 9.6],
    [65, 9.6],
    [123, 12.7],
    [143, 12.7],
    [205, 12.6],
    [300, 7],
    [370, 4.3],
  ];
  let i = 1;
  while (i < list.length - 1 && d > list[i][0]) i++;
  const [a, b] = [list[i - 1], list[i]];
  const k = Math.min(Math.max((d - a[0]) / (b[0] - a[0]), 0), 1);
  return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k) - GROUND;
}
/** Level of the deck on the island above the sea. */
const UP = 8.8;

/** A fan palm of the kind that stands on the round decks. */
export function fanPalm(m: Model, [x, y, z]: Vec, high: number, seed: number) {
  const trunk = washed("#7a6248", "#ffc46a", 0.9, {
    at: y,
    foot: true,
    fall: 6,
    w: 0.6,
    h: 0.16,
  });
  m.bar(
    [
      [x, y, z],
      [x + 0.1, y + high * 0.5, z],
      [x + 0.05, y + high, z + 0.05],
    ],
    0.3,
    trunk,
    8,
    0.2,
  );
  const green = leaf("#6f8d4e");
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed;
    const lift = 1.15 - (i / n) * 1.9;
    const long = 1.9 + 0.35 * Math.sin(i * 1.7 + seed);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    // A stalk that opens into a hanging fan.
    m.sheet(
      2,
      3,
      (u, v): Vec => {
        const r = long * v;
        const wide = (u - 0.5) * [0.06, 0.75, 1.25, 0.5][Math.round(v * 3)];
        const rise = lift * r * 0.75 - v * v * (1.5 - lift * 0.4);
        const fold = -Math.abs(u - 0.5) * 0.35 * v;
        return [
          x + c * r - s * wide,
          y + high + rise + fold,
          z + s * r + c * wide,
        ];
      },
      green,
    );
  }
}

export function wharfLink() {
  const m = new Model(520);
  const cuts = [0];
  for (let i = 1; i < WAY.length; i++)
    cuts.push(
      cuts[i - 1] +
        Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1]),
    );
  const long = cuts[cuts.length - 1];
  const at = (d: number): Vec => {
    let i = 1;
    while (i < WAY.length - 1 && d > cuts[i]) i++;
    const k = (d - cuts[i - 1]) / (cuts[i] - cuts[i - 1]);
    const [a, b] = [WAY[i - 1], WAY[i]];
    return [
      a[0] + (b[0] - a[0]) * k - FOOT[0],
      level(d),
      a[1] + (b[1] - a[1]) * k - FOOT[1],
    ];
  };
  const n = Math.round(long / 5.2);
  const line = Array.from({ length: n + 1 }, (_, i) => at((i / n) * long));
  const white = paint("#e9e8e3", 0.6);
  const wood = planks("#93704f", "#6d5540", 2.4, 0.145, { glow: 1 });
  m.run(
    line,
    [
      [HALF, 0.02],
      [-HALF, 0.02],
    ],
    wood,
  );
  // White edges and a shallow hull below.
  m.run(
    line,
    [
      [-HALF, 0.02],
      [-HALF, 0.2],
      [-HALF - 0.55, 0.14],
      [-HALF - 0.6, -0.55],
      [-1.5, -1.75],
      [1.5, -1.75],
      [HALF + 0.6, -0.55],
      [HALF + 0.55, 0.14],
      [HALF, 0.2],
      [HALF, 0.02],
    ],
    white,
  );
  // Yellow lines mark the lane for bicycles and buggies.
  for (const x of [1.1, 3])
    m.run(
      line,
      [
        [x + 0.05, 0.09],
        [x - 0.05, 0.09],
      ],
      paint("#e0a838", 0.5),
    );
  const steel = chrome("#b4b8b8");
  const gold = lamp("#ffc66e", 1);
  /** Whether a place on the edge lies on one of the round decks. */
  const open = ([x, , z]: Vec) =>
    ROUNDS.some(
      ([u, v, r]) => Math.hypot(x + FOOT[0] - u, z + FOOT[1] - v) < r - 0.4,
    );
  const rail = (row: Vec[], out: Point[]) => {
    const inner = row.map(
      ([x, y, z], i): Vec => [
        x - out[i][0] * 0.14,
        y + 1.08,
        z - out[i][1] * 0.14,
      ],
    );
    m.fine = false;
    m.bar(inner, 0.05, steel, 5);
    m.fine = true;
    m.bar(
      inner.map(([x, y, z]): Vec => [x, y - 0.075, z]),
      0.022,
      gold,
      3,
    );
    for (let k = 1; k < 7; k++)
      m.bar(
        row.map(
          ([x, y, z], i): Vec => [
            x + out[i][0] * 0.025 * k,
            y + 0.14 * k,
            z + out[i][1] * 0.025 * k,
          ],
        ),
        0.009,
        steel,
        3,
      );
    m.fine = false;
    // Plates stand across the way, wide at the foot, and lean outwards.
    row.forEach(([x, y, z], i) => {
      for (const t of i ? [0, 0.5] : [0]) {
        const q = row[i - 1] ?? row[0];
        const [ox, oz] = out[i];
        const p: Vec = [
          x + (q[0] - x) * t,
          y + (q[1] - y) * t,
          z + (q[2] - z) * t,
        ];
        m.sheet(
          1,
          1,
          (u, v): Vec => {
            const d = v * 0.3 + (u - 0.25) * (0.3 - 0.08 * v);
            return [p[0] + ox * d, p[1] - 0.1 + v * 1.45, p[2] + oz * d];
          },
          steel,
        );
      }
    });
  };
  for (const s of [-1, 1]) {
    let row: Vec[] = [];
    let out: Point[] = [];
    line.forEach((p, i) => {
      const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, n)]];
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const o: Point = [(-(b[2] - a[2]) / l) * s, ((b[0] - a[0]) / l) * s];
      const q: Vec = [
        p[0] + o[0] * (HALF + 0.1),
        p[1],
        p[2] + o[1] * (HALF + 0.1),
      ];
      if (!open(q)) {
        row.push(q);
        out.push(o);
      }
      if ((open(q) || i === n) && row.length) {
        if (row.length > 1) rail(row, out);
        row = [];
        out = [];
      }
    });
    // A violet line below the edge is what one sees of it from the shore.
    m.run(
      line,
      [
        [s * (HALF + 0.63) + 0.03, -0.5],
        [s * (HALF + 0.63) + 0.03, -0.38],
      ],
      lamp("#5a46ff", 0.9),
    );
  }
  // Round decks: beds with palms on both sides of the way.
  for (const [cx, cz, r] of ROUNDS) {
    const [x, z] = [cx - FOOT[0], cz - FOOT[1]];
    let near = 0;
    line.forEach((p, i) => {
      if (
        Math.hypot(p[0] - x, p[2] - z) <
        Math.hypot(line[near][0] - x, line[near][2] - z)
      )
        near = i;
    });
    const y = line[near][1];
    const [a, b] = [line[near - 1], line[near + 1]];
    const turn = Math.atan2(b[2] - a[2], b[0] - a[0]);
    const spot = (t: number, d: number): Point => [
      x + Math.cos(turn + t) * d,
      z + Math.sin(turn + t) * d,
    ];
    const ring = Array.from({ length: 28 }, (_, i) =>
      spot((i / 28) * Math.PI * 2, r),
    );
    m.tower(
      [
        {
          y: y - 1.9,
          p: ring.map(
            ([u, v]): Point => [x + (u - x) * 0.45, z + (v - z) * 0.45],
          ),
        },
        { y: y - 0.7, p: ring },
        { y: y - 0.03, p: ring },
      ],
      white,
      wood,
    );
    for (const s of [-1, 1]) {
      const span = Math.acos((HALF + 1) / r);
      const bow = Array.from({ length: 11 }, (_, i) => {
        const t = s * (Math.PI / 2) + (i / 5 - 1) * span;
        return spot(t, r - 1.3);
      });
      m.solid(bow, y, y + 0.55, paint("#3a3b3d", 0.2), clipped("#5f7a35"));
      m.solid(
        bow.map(([u, v]): Point => [u + (x - u) * 0.06, v + (z - v) * 0.06]),
        y + 0.5,
        y + 1.15,
        clipped("#66803a", "#d8c24a"),
        clipped("#6f8a40", "#d8c24a"),
      );
      const edge = Array.from({ length: 13 }, (_, i) => {
        const t = s * (Math.PI / 2) + (i / 6 - 1) * (span + 0.12);
        return { at: spot(t, r - 0.15), t };
      });
      rail(
        edge.map(({ at: [u, v] }): Vec => [u, y, v]),
        edge.map(({ t }): Point => [Math.cos(turn + t), Math.sin(turn + t)]),
      );
      for (const [k, h] of [
        [-0.62, 5.2],
        [0.05, 6.4],
        [0.66, 4.6],
      ]) {
        const [u, v] = spot(s * (Math.PI / 2) + k * span, r - 2.4);
        fanPalm(m, [u, y + 0.5, v], h, k * 9 + s);
      }
    }
  }
  // Piers in the water on round fenders.
  for (const d of [54, 129, 196, 258, 320]) {
    const [x, y, z] = at(d);
    m.solid(
      [
        [x - 1.5, z - 0.9],
        [x + 1.5, z - 0.9],
        [x + 1.5, z + 0.9],
        [x - 1.5, z + 0.9],
      ],
      -3,
      y - 1.6,
      white,
      white,
    );
    turned(
      m,
      [x, -2.4, z],
      [
        [3.4, 0],
        [3.4, 1.9],
        [0, 1.9],
      ],
      paint("#3b3a38", 0.2),
      4,
    );
  }
  // Timber steps lead down over the rocks to the boardwalk, which comes from
  // the east.
  const end = line[n];
  m.solid(
    [
      [end[0] - 4.2, end[2] - 1.5],
      [end[0] + 4, end[2] - 0.4],
      [end[0] + 2.6, end[2] + 8.6],
      [end[0] - 5, end[2] + 8],
    ],
    -0.5,
    end[1],
    paint("#5f5a54", 0.2),
    wood,
  );
  m.at(end[0] + 2.9, 0, end[2] + 4.6, Math.PI / 2 + 0.12, () => {
    const steps = Math.round((end[1] - 0.15) / 0.165);
    for (let i = 0; i < steps; i++)
      m.box(
        [0, end[1] - 0.6 - 0.165 * (i + 1), 0.2 + 0.36 * i],
        [4.4, 0.6, 0.4],
        paint("#7b4a35", 0.8),
      );
    const l = steps * 0.36;
    const fall = steps * 0.165;
    for (const s of [-1, 1]) {
      const edge = (y: number): Vec[] => [
        [s * 2.3, end[1] + y, 0],
        [s * 2.3, end[1] - fall + y, l],
      ];
      m.bar(edge(1.05), 0.05, steel, 5);
      m.bar(edge(0.98), 0.025, gold, 3);
      for (let k = 0; k <= 3; k++)
        m.box(
          [s * 2.34, end[1] - (fall * k) / 3 - 0.2, (l * k) / 3],
          [0.05, 1.35, 0.2],
          steel,
        );
    }
  });
  return dress(m.build());
}
