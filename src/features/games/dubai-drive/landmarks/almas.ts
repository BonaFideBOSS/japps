import type * as THREE from "three";
import {
  every,
  type Finish,
  facade,
  grow,
  lamp,
  Model,
  metal,
  paint,
} from "./coat";
import { almasPodium } from "./jlt-almas-podium";
import { almasWalls } from "./jlt-almas-walls";
import { Faces, plank } from "./jlt-kit";
import type { Point } from "./kit";

/** North-east half: flat towards the metro, round towards the lake. */
const EAST: Point[] = [
  [22.1, 13.6],
  [24.2, 5.6],
  [24.6, -2.4],
  [22.6, -10.4],
  [18.6, -16.4],
  [13.1, -20.4],
  [6, -21.9],
];
/** South-west half: a half cylinder that ends flat in the south-east. */
const WEST: Point[] = [
  [0.8, -0.7],
  [-3.3, -0.7],
  [-8.2, 1],
  [-11.6, 5.1],
  [-12.5, 12.4],
  [-10.2, 18.3],
  [-3.3, 25.8],
  [8.8, 35.2],
];

/** Even points on a smooth line through the given ones. */
const smooth = (points: Point[], n: number): Point[] => {
  const p = [points[0], ...points, points[points.length - 1]];
  const line: Point[] = [];
  for (let i = 1; i + 2 < p.length; i++)
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const at = (d: 0 | 1) => {
        const [a, b, c, e] = [p[i - 1][d], p[i][d], p[i + 1][d], p[i + 2][d]];
        return (
          b +
          0.5 *
            t *
            (c -
              a +
              t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a)))
        );
      };
      line.push([at(0), at(1)]);
    }
  line.push(points[points.length - 1]);
  const far = [0];
  for (let i = 1; i < line.length; i++)
    far.push(
      far[i - 1] +
        Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]),
    );
  return Array.from({ length: n + 1 }, (_, k) => {
    const s = (far[far.length - 1] * k) / n;
    let i = 1;
    while (i < far.length - 1 && far[i] < s) i++;
    const t = (s - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return [
      line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t,
      line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t,
    ];
  });
};

/** Metres from storey to storey, measured on the bands. */
const STOREY = 4.2;
const WHITE = paint("#ebe5d8", 0.14);

/** Glass wall along a line whose upper edge may rise like a sail. */
function curtain(
  m: Model,
  line: Point[],
  y0: number,
  top: (t: number) => number,
  look: Finish,
  out = 0,
) {
  const n = line.length - 1;
  const mid = line[Math.round(n / 2)];
  m.sheet(
    n,
    1,
    (u, v) => {
      const [x, z] = line[Math.round(u * n)];
      const l = Math.hypot(mid[0] - 12.5, mid[1] - 7.3) || 1;
      const k = out / l;
      return [
        x + (mid[0] - 12.5) * k,
        y0 + (top(u) - y0) * v,
        z + (mid[1] - 7.3) * k,
      ];
    },
    look,
  );
}

/**
 * One half of the tower: a round wall of mirror glass with a white band at
 * every storey, and a flat end of green glass between two white piers.
 */
function half(
  m: Model,
  round: Point[],
  flat: [Point, Point],
  {
    y0,
    glass,
    low,
    high,
    piers,
    inner,
  }: {
    y0: number;
    glass: string;
    /** Upper edge of the sail at its two ends. */
    low: number;
    high: number;
    /** Widths of the piers left and right of the flat end, from outside. */
    piers: [number, number];
    /** The straight wall towards the other half, along the sail. */
    inner: [Point, Point];
  },
) {
  const sail = (t: number) => low + (high - low) * t;
  const mirror = facade("#7f93ab", glass, {
    pane: 3.1,
    storey: STOREY,
    band: 0.02,
    pier: 0.03,
    depth: 0.05,
  });
  curtain(m, round, y0, sail, mirror);
  // Two white strips with a dark line between them at every storey. Every
  // second pair ends in a step some metres before the pier.
  const n = round.length - 1;
  const ring = grow(round, 0.32);
  const strips = new Faces();
  const last = Math.round(n * 0.8);
  const from = Math.ceil(y0 / STOREY) * STOREY;
  every(from, high - 1, STOREY).forEach((y, k) => {
    // Under the slant of the sail the bands end where glass ends.
    let first = 0;
    while (first < n && sail(first / n) < y + 1.6) first++;
    const whole = ring.slice(first);
    if (whole.length < 2) return;
    const part =
      k % 2 ? ring.slice(first, Math.max(last + 1, first + 2)) : whole;
    strips.slab(whole, y, y + 1.02, true);
    strips.slab(part, y + 1.12, y + 2.05, true);
  });
  strips.into(m, WHITE, paint("#9b968b"));
  // Slanted roof behind the sail, down to the inner wall.
  const [i0, i1] = inner;
  const inside = (u: number): Point => [
    i0[0] + (i1[0] - i0[0]) * u,
    i0[1] + (i1[1] - i0[1]) * u,
  ];
  m.sheet(
    n,
    1,
    (u, v) => {
      const [x, z] = round[Math.round(u * n)];
      const [p, q] = inside(u);
      return [x + (p - x) * v, sail(u) - 1.6, z + (q - z) * v];
    },
    paint("#a9aba8"),
  );
  m.sheet(
    6,
    1,
    (u, v) => {
      const [x, z] = inside(1 - u);
      return [x, y0 + (sail(1 - u) - 1.6 - y0) * v, z];
    },
    paint("#c3c5c0", 0.05),
  );
  // White edge of the sail.
  m.sheet(
    n,
    1,
    (u, v) => {
      const [x, z] = ring[Math.round(u * n)];
      return [x, sail(u) - 1.4 + v * 1.9, z];
    },
    WHITE,
  );
  // Flat end.
  const [a, b] = flat;
  const wide = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  m.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, -turn, () => {
    const [l, r] = [-wide / 2, wide / 2];
    const [x0, x1] = [l + piers[0], r - piers[1]];
    const green = facade("#5e8c82", "#2a8f7c", {
      pane: (x1 - x0) / 9,
      storey: STOREY / 2,
      band: 0.05,
      pier: 0.05,
      depth: 0.05,
    });
    const roof = (x: number) => high + 4 + ((x - l) / wide) * 14;
    m.sheet(
      1,
      1,
      (u, v) => {
        const x = x0 + (x1 - x0) * u;
        return [x, y0 + (roof(x) - y0) * v, -0.5];
      },
      green,
      [x1 - x0, high - y0],
    );
    const f = new Faces();
    plank(
      f,
      [
        [l, y0 - 24],
        [x0, y0 - 24],
        [x0, roof(x0)],
        [l, high],
      ],
      -1.6,
      0.35,
    );
    plank(
      f,
      [
        [x1, y0 - 24],
        [r, y0 - 24],
        [r, roof(r)],
        [x1, roof(x1)],
      ],
      -1.6,
      0.35,
    );
    plank(
      f,
      [
        [x0, roof(x0) - 0.9],
        [x1, roof(x1) - 0.9],
        [x1, roof(x1)],
        [x0, roof(x0)],
      ],
      -1.2,
      0,
    );
    f.into(m, WHITE);
    // A plain storey for machines breaks the glass twice.
    for (const y of [100.8, 184.8])
      m.sheet(
        1,
        1,
        (u, v) => [x0 + (x1 - x0) * u, y + v * STOREY, -0.42],
        facade("#3e6a62", "#17423c", {
          pane: 2,
          storey: 0.6,
          band: 0.5,
          pier: 0.02,
          depth: 0.1,
        }),
        [x1 - x0, STOREY],
      );
    m.fine = true;
    const lines = new Faces();
    for (const y of every(y0 + STOREY, high, STOREY))
      lines.quad(
        [x0, y, -0.36],
        [x1, y, -0.36],
        [x1, y + 0.16, -0.36],
        [x0, y + 0.16, -0.36],
      );
    lines.into(m, metal("#9fb7af"));
    m.fine = false;
  });
}

/**
 * Almas Tower, 360 m, on its own island in the lakes of JLT: two halves like
 * lenses set off against each other, each with one flat end of green glass
 * between white piers, a white blade that runs out into the mast, and round
 * the foot a podium of glass prows and stone. After photographs of December
 * 2026; places from the map, heights measured on the pictures.
 */
export function almasTower() {
  const m = new Model(900);
  const back = smooth(EAST, 30);
  const front = smooth(WEST.slice(1), 34);
  half(m, front, [WEST[7], EAST[0]], {
    y0: 8,
    glass: "#4a7dc0",
    low: 212,
    high: 296,
    piers: [4.7, 5.6],
    inner: [WEST[0], EAST[0]],
  });
  half(m, back, [EAST[6], [-5.3, -7]], {
    y0: 34,
    glass: "#2c8d80",
    low: 224,
    high: 304,
    piers: [4.4, 4.4],
    inner: [EAST[0], [-5.3, -7]],
  });
  // Tall columns carry the round side of the north-eastern half.
  for (const k of [1, 7, 13, 19, 25]) {
    const [x, z] = grow(back, -1.1)[k];
    m.bar(
      [
        [x, 4, z],
        [x, 34.6, z],
      ],
      1.05,
      WHITE,
      12,
    );
  }
  // The blade: a slim spear before the flat end that runs out into the mast.
  const [a, b] = [WEST[7], EAST[0]];
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  m.at(a[0], 0, a[1], -turn, () => {
    const f = new Faces();
    const x = 7.2;
    plank(
      f,
      [
        [x, 268],
        [x + 3.1, 308],
        [x + 1.3, 338],
        [x - 2.7, 304],
      ],
      -0.7,
      2.1,
    );
    plank(
      f,
      [
        [x - 1.5, 314],
        [x + 2.6, 316],
        [x + 0.9, 359.4],
        [x + 0.4, 360],
      ],
      -0.3,
      1.6,
    );
    f.into(m, WHITE);
    m.box([x + 0.65, 359.8, 0.6], [0.6, 0.6, 0.6], lamp("#ff3b2a", 1));
  });
  const group = m.build();
  for (const part of [almasPodium(), almasWalls()])
    group.add(...([...part.children] as THREE.Object3D[]));
  return group;
}
