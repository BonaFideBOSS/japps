// The Palm Jumeirah Monorail: two slim beams with a steel walk between them on
// Y-shaped piers, and its five stops, none of which looks like another.

import {
  every,
  type Finish,
  fabric,
  facade,
  lamp,
  louvres,
  Model,
  metal,
  oval,
  paint,
  panels,
  tile,
  type Vec,
  weave,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import type { MetroStation, Stretch } from "./data";

const { abs, atan2, ceil, cos, hypot, max, min, PI, round, sin } = Math;

const BEAM = paint("#c4b7a2", 0.12);
const PIER = paint("#cdc3b2", 0.14);
const STRIP = paint("#4b4640");
const WORN = paint("#d5cbb9", 0.12);
const GRATING = paint("#5d5a55");
const FRAME = metal("#6d645a");
const TUBE = metal("#a9aeb0", 0.2);
const BEIGE = paint("#bda586", 0.4);
const PALE = paint("#d9d6cd", 0.35);
const WHITE = paint("#e8e7e2", 0.4);
const SILVER = metal("#c9cdce", 0.3);
const DARK = paint("#141718");
const SHADE = paint("#6d655b", 0.2);
const LIGHT = lamp("#ffefd0", 1);
const NAVY = lamp("#1c2f55", 0.6);
const LETTERS = lamp("#f1f3f5", 1);
const teal = (pane: number, storey: number) =>
  facade("#2c3f40", "#4fa9a4", {
    pane,
    storey,
    band: 0.04,
    pier: 0.04,
    depth: 0.08,
  });
const TEAL = teal(2.2, 2.2);

// ----- the line -----

/** Height of a beam and half its width. */
const [DEEP, SLIM] = [1.5, 0.42];
/** From the middle of the line to the middle of each beam. */
const HALF = 1.9;
/** How much deeper the bridges over water are, and up to which ground. */
const [KEEL, WET] = [1.7, 0.9];

/**
 * At three stops the platform lies between the beams. For each its place and
 * heading, then metres along the line with the distance to each beam there,
 * measured on the mapped tracks.
 */
const SPREAD: [number, number, number, Point[]][] = [
  // biome-ignore format: a table
  [-13115.49, 9668.36, 2.45, [[-145, HALF], [-52, 5.2], [36, 5.9], [130, HALF]]],
  // biome-ignore format: a table
  [-13802.28, 9098.79, 2.45, [[-152, HALF], [-66, 6], [18, 6.1], [97, HALF]]],
  // biome-ignore format: a table
  [-15693.72, 7095.96, 2.02, [[-128, HALF], [-61, 6.3], [90, 6]]],
];

/** Where trains change over there is a deck of its own under the beams. */
const SWITCHES = [-172, -126];

function onSwitches(x: number, z: number) {
  const [sx, sz, turn] = SPREAD[2];
  const along = (x - sx) * cos(turn) - (z - sz) * sin(turn);
  return (
    along > SWITCHES[0] && along < SWITCHES[1] && hypot(x - sx, z - sz) < 200
  );
}

/** From the middle of the line to each beam at a place in the world. */
function halfAt(x: number, z: number) {
  for (const [sx, sz, turn, knots] of SPREAD) {
    const [dx, dz] = [x - sx, z - sz];
    const along = dx * cos(turn) - dz * sin(turn);
    if (abs(dx * sin(turn) + dz * cos(turn)) > 30) continue;
    const k = knots.findIndex(([a]) => a > along);
    if (k < 1) continue;
    const [[a, p], [b, q]] = [knots[k - 1], knots[k]];
    const t = (along - a) / (b - a);
    return p + (q - p) * t * t * (3 - 2 * t);
  }
  return HALF;
}

interface Lane {
  /** With half the way between the beams, and whether a walk hangs there. */
  path: { at: Vec; ground: number; half: number; open: boolean }[];
  /** Direction to the right at every point, longer in bends. */
  right: Point[];
  ends: (number[] | undefined)[];
}

/** The line with as many points as its changing width needs. */
function lane({ points, before, after }: Stretch, cx: number, cz: number) {
  const q = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / 7);
    const cut = Array.from({ length: n }, (_, k) =>
      a.map((v, j) => v + ((b[j] - v) * (k + 1)) / n),
    );
    const wide = [a, ...cut].some(
      ([x, z]) => halfAt(x, z) !== HALF || onSwitches(x, z),
    );
    q.push(...(wide ? cut : [b]));
  }
  const normal = (a: number[], b: number[]): Point => {
    const l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
  };
  const right = q.map((b, i): Point => {
    const [a, c] = [q[i - 1] ?? before, q[i + 1] ?? after];
    const n = a ? normal(a, b) : normal(b, c as number[]);
    const o = c ? normal(b, c) : n;
    const k = 1 / max(1 + n[0] * o[0] + n[1] * o[1], 0.6);
    return [(n[0] + o[0]) * k, (n[1] + o[1]) * k];
  });
  return {
    path: q.map(([x, z, y, ground]) => ({
      at: [x - cx, y, z - cz] as Vec,
      ground,
      half: halfAt(x, z),
      open: halfAt(x, z) > 3 || onSwitches(x, z),
    })),
    right,
    ends: [before, after],
  } satisfies Lane;
}

/** One beam's own path: `s` is 1 for the right one and -1 for the left. */
function side({ path, right, ends }: Lane, s: number, cx: number, cz: number) {
  const line = path.map(({ at: [x, y, z], half }, i): Vec => {
    const [rx, rz] = right[i];
    return [x + rx * s * half, y, z + rz * s * half];
  });
  const lead = ends.map((p, i): Vec | undefined => {
    if (!p) return undefined;
    const [rx, rz] = i ? right[right.length - 1] : right[0];
    const h = s * halfAt(p[0], p[1]);
    return [p[0] - cx + rx * h, p[2], p[1] - cz + rz * h];
  });
  return [line, lead] as const;
}

/**
 * The two beams with the grating between them, and the closed box below them
 * on the bridges over water. Takes the same as `trough`.
 */
export function palmBeam(
  stretch: Stretch,
  _twin: number,
  cx: number,
  cz: number,
) {
  const m = new Model();
  const way = lane(stretch, cx, cz);
  for (const s of [1, -1]) {
    const [line, lead] = side(way, s, cx, cz);
    m.run(
      line,
      [
        [0, -DEEP],
        [SLIM, -DEEP],
        [SLIM, 0],
        [-SLIM, 0],
        [-SLIM, -DEEP],
        [0, -DEEP],
      ],
      BEAM,
      lead,
    );
  }
  const { path, right } = way;
  const n = path.length - 1;
  for (const [i, k] of [
    [0, 1],
    [n, n - 1],
  ]) {
    if (way.ends[i ? 1 : 0]) continue;
    const [a, b] = [path[i].at, path[k].at];
    const turn = atan2(b[2] - a[2], a[0] - b[0]);
    for (const s of [1, -1]) {
      const h = s * path[i].half;
      m.box(
        [a[0] + right[i][0] * h, a[1] - DEEP, a[2] + right[i][1] * h],
        [0.3, DEEP + 0.4, 2 * SLIM + 0.1],
        PIER,
        turn,
      );
    }
  }
  // The grating ends where the beams part.
  for (let i = 0; i < n; ) {
    let j = i;
    while (j < n && !path[j].open && !path[j + 1].open) j++;
    if (j === i) {
      i++;
      continue;
    }
    const from = i;
    m.sheet(
      j - i,
      1,
      (u, v) => {
        const k = from + round(u * (j - from));
        const { at, half } = path[k];
        const w = (v ? -1 : 1) * (half - SLIM);
        return [at[0] + right[k][0] * w, at[1] - 1, at[2] + right[k][1] * w];
      },
      GRATING,
    );
    i = j;
  }
  // Deep boxes over water.
  let box: Vec[] = [];
  const close = () => {
    if (box.length > 1) {
      const [w, d] = [HALF + SLIM, DEEP + KEEL];
      const hull: Point[] = [
        [0, -d],
        [w - 0.35, -d],
        [w, -DEEP],
      ];
      m.run(box, hull, BEAM);
      m.run(box, hull.map(([u, v]): Point => [-u, v]).reverse(), BEAM);
      for (const [a, b] of [box, [...box].reverse()])
        m.box(
          [a[0], a[1] - d, a[2]],
          [0.3, KEEL, 2 * w - 0.5],
          BEAM,
          atan2(a[2] - b[2], b[0] - a[0]),
        );
    }
    box = [];
  };
  for (let i = 0; i <= n; i++) {
    const [p, q] = [path[i - 1], path[i]];
    if (p && (p.ground - WET) * (q.ground - WET) < 0) {
      const t = (WET - p.ground) / (q.ground - p.ground);
      box.push(p.at.map((v, k) => v + (q.at[k] - v) * t) as Vec);
      if (q.ground > WET) close();
    }
    if (q.ground < WET) box.push(q.at);
  }
  close();
  return m;
}

/** Contact strips and the steel frames below the beams, for close up. */
export function palmWalk(
  stretch: Stretch,
  _twin: number,
  cx: number,
  cz: number,
) {
  const m = new Model();
  const way = lane(stretch, cx, cz);
  for (const s of [1, -1]) {
    const [line, lead] = side(way, s, cx, cz);
    for (const out of [1, -1])
      for (const [lo, hi] of [
        [-0.42, -0.14],
        [-1.3, -1.08],
      ]) {
        const u = out * (SLIM + 0.012);
        const strip: Point[] = [
          [u, out > 0 ? lo : hi],
          [u, out > 0 ? hi : lo],
        ];
        m.run(line, strip, STRIP, lead);
      }
    m.run(
      line,
      [
        [0.16, 0.015],
        [-0.16, 0.015],
      ],
      WORN,
      lead,
    );
  }
  const { path } = way;
  let along = 1.3;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const [dx, dz] = [b.at[0] - a.at[0], b.at[2] - a.at[2]];
    const l = hypot(dx, dz) || 1;
    const turn = atan2(-dz, dx);
    for (; along < l; along += 2.6) {
      const t = along / l;
      const mix = (p: number, q: number) => p + (q - p) * t;
      const half = mix(a.half, b.half);
      const [x, y, z] = [0, 1, 2].map((k) => mix(a.at[k], b.at[k]));
      const under = y - DEEP;
      if (mix(a.ground, b.ground) < WET || (a.open && half < 3)) continue;
      if (half < 3)
        m.box([x, under - 0.36, z], [0.16, 0.22, 2 * half + 1.2], FRAME, turn);
      else
        for (const s of [half, -half])
          m.box(
            [x - (dz / l) * s, under - 0.3, z + (dx / l) * s],
            [0.16, 0.2, 1.7],
            FRAME,
            turn,
          );
    }
    along -= l;
  }
  return m;
}

/** A stack of rounded squares: height, half sizes along and across, offset. */
function loft(
  m: Model,
  x: number,
  z: number,
  turn: number,
  rows: number[][],
  finish: Finish = PIER,
  sides = 8,
) {
  const rings = rows.map(([, a, b]) => oval(a, b, sides, turn, 4));
  m.sheet(
    sides,
    rows.length - 1,
    (u, v) => {
      const k = round(v * (rows.length - 1));
      const [y, , , off] = rows[k];
      const [ox, oz] = rings[k][(sides - round(u * sides)) % sides];
      return [x + ox + sin(turn) * off, y, z + oz + cos(turn) * off];
    },
    finish,
  );
}

/**
 * A smooth Y whose arms end in a thick head under each beam. Beside a platform
 * each beam has a column of its own; in water they stand on square caps.
 */
export function palmPier(
  m: Model,
  [wx, wz, top, foot, turn, right, left]: number[],
  cx: number,
  cz: number,
) {
  const [x, z] = [wx - cx, wz - cz];
  const wet = foot < WET;
  const under = top - DEEP - (wet ? KEEL : 0);
  const half = halfAt(wx, wz);
  if (half > 2.9) {
    for (const s of [half, -half])
      loft(m, x, z, turn, [
        [foot - 0.6, 1, 1, s],
        [under - 1.2, 1, 1, s],
        [under - 0.85, 1.05, 1.4, s],
        [under, 1.05, 1.45, s],
      ]);
    return;
  }
  if (right) {
    // A beam on two columns where a street passes right below.
    const mid = (left - right) / 2;
    m.box(
      [x + sin(turn) * mid, under - 1.7, z + cos(turn) * mid],
      [1.9, 1.7, right + left + 2],
      PIER,
      turn,
    );
    for (const s of [left, -right])
      loft(m, x, z, turn, [
        [foot - 0.6, 0.9, 0.9, s],
        [under - 1.6, 0.9, 0.9, s],
      ]);
    return;
  }
  const fork = under - (wet ? 2.6 : 3.5);
  loft(m, x, z, turn, [
    [foot - 0.6, 0.9, 0.95, 0],
    [fork, 0.9, 0.95, 0],
  ]);
  for (const s of [1, -1])
    loft(m, x, z, turn, [
      [fork - 0.5, 0.88, 0.52, s * 0.42],
      [under - 1, 0.86, 0.64, s * (half - 0.12)],
      [under - 0.75, 0.98, 0.9, s * half],
      [under, 0.98, 0.92, s * half],
    ]);
  if (wet) m.box([x, foot - 1.5, z], [6.6, 3.1, 6.6], PALE, turn);
}

// ----- parts that several stops share -----

const ring = (x0: number, x1: number, z0: number, z1: number): Point[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** A block between two corners; its lid is of the same stuff unless given. */
const block = (
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  [z0, z1]: Point,
  wall: Finish,
  lid = wall,
) => m.solid(ring(x0, x1, z0, z1), y0, y1, wall, lid);

/** Five thin rails on posts, seen up close only. */
function railing(m: Model, line: Vec[], high = 1.1, bars = 5) {
  const was = m.fine;
  m.fine = true;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const turn = atan2(a[2] - b[2], b[0] - a[0]);
    for (let k = 1; k <= bars; k++) {
      const y = (high * k) / bars;
      const up = (p: Vec): Vec => [p[0], p[1] + y, p[2]];
      m.bar([up(a), up(b)], k === bars ? 0.035 : 0.02, TUBE, 3);
    }
    const n = max(round(hypot(b[0] - a[0], b[2] - a[2]) / 2.2), 1);
    for (let k = 0; k <= n; k++)
      m.blade(
        a.map((v, j) => v + ((b[j] - v) * k) / n) as Vec,
        0.07,
        high,
        turn,
        TUBE,
      );
  }
  m.fine = was;
}

/** Strokes of capitals in a square, as pairs of points. */
const GLYPHS: Record<string, number[][]> = {
  T: [
    [0, 1, 1, 1],
    [0.5, 0, 0.5, 1],
  ],
  H: [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0.5, 1, 0.5],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 0, 0.9, 0],
    [0, 0.5, 0.75, 0.5],
    [0, 1, 0.9, 1],
  ],
  P: [
    [0, 0, 0, 1],
    [0, 1, 0.9, 1],
    [0, 0.5, 0.9, 0.5],
    [0.9, 0.5, 0.9, 1],
  ],
  O: [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0, 1, 0],
    [0, 1, 1, 1],
  ],
  I: [[0.5, 0, 0.5, 1]],
  N: [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 1, 1, 0],
  ],
};

/** Plain capitals on a wall that faces +z, centred on x. */
function write(m: Model, text: string, size: number, finish: Finish) {
  const step = size * 0.95;
  [...text].forEach((c, i) => {
    const x = (i - (text.length - 1) / 2) * step - size * 0.3;
    for (const [a, b, d, e] of GLYPHS[c] ?? [])
      m.bar(
        [
          [x + a * size * 0.6, b * size, 0],
          [x + d * size * 0.6, e * size, 0],
        ],
        size * 0.055,
        finish,
        3,
      );
  });
}

/** Two rails of light under a ceiling. */
const lights = (m: Model, x0: number, x1: number, y: number, z: number) => {
  for (const s of [1, -1])
    m.box([(x0 + x1) / 2, y, s * z], [x1 - x0, 0.06, 0.25], LIGHT);
};

// ----- Palm Gateway -----

const MESH = weave("#6b5140", "#2c221b", 0.6);
const STAR = weave("#9c8a74", "#4b4136", 0.45, 0.2);
const STAR_BARS = paint("#a8967f", 0.3);

/**
 * The stop is a storey of the car park; what shows is the block that the beams
 * run into: a picture frame in teal glass, brown mesh and screens with stars.
 */
function gateway(m: Model, rail: number) {
  const [x0, x1, z0, z1] = [-43.4, 43.8, -9.6, 15.4];
  const top = rail + 15.4;
  const [glass, band] = [rail - 6.4, rail + 9];
  const curtain = teal(1.9, 1.95);
  // End wall, and the glass that turns round the corner to the road.
  const bend = 20;
  for (const [low, high, wall] of [
    [-0.6, glass, WHITE],
    [glass, band, curtain],
    [band, top - 1.1, WHITE],
  ] as [number, number, Finish][]) {
    const h = high - low;
    m.box([x1 - 0.25, low, (z0 + z1) / 2], [0.5, h, z1 - z0], wall);
    m.box([(bend + x1) / 2, low, z1 - 0.25], [x1 - bend, h, 0.5], wall);
  }
  m.box([bend / 2 - 4, 4.2, z1 - 0.3], [bend + 8, top - 5.3, 0.6], MESH);
  m.box([bend / 2 - 4, -0.6, z1 - 0.35], [bend + 8, 4.8, 0.5], SHADE);
  block(m, [x0, x1 - 0.5], [20, top - 1.1], [z0, z1 - 0.6], WHITE, PALE);
  block(m, [x0 + 1, x1 - 1.2], [top - 1.1, top], [z0 + 1, z1 - 1.2], DARK);
  // Thin roof with a wide brim and a dark box set back on it.
  block(m, [x0 - 0.8, x1 + 2.6], [top, top + 0.9], [z0 - 0.8, z1 + 2.8], WHITE);
  block(m, [x0 + 2, x1 - 3], [top + 0.9, top + 2.3], [z0 + 1, z1 - 2], SHADE);
  // The frame.
  const [half, lo, hi] = [5.5, rail - 3.7, rail + 5.9];
  const rim = 1.55;
  for (const s of [1, -1])
    m.box([x1 + 0.6, lo, s * (half - rim / 2)], [2, hi - lo, rim], PALE);
  for (const y of [lo, hi - rim])
    m.box([x1 + 0.6, y, 0], [2, rim, 2 * (half - rim)], PALE);
  m.box(
    [x1 + 0.02, lo + rim, 0],
    [0.08, hi - lo - 2 * rim, 2 * (half - rim)],
    DARK,
  );
  // Screens two storeys high along the road.
  const screens = 4;
  const wide = 19;
  for (let k = 0; k < screens; k++) {
    const x = -10 - (k + 0.5) * (wide + 0.8);
    m.box([x, 5, z1 + 0.5], [wide, 16.5, 0.6], STAR);
  }
  m.fine = true;
  for (const s of [2.6, -2.6])
    m.box([x1 + 0.1, hi - rim - 0.6, s], [0.1, 0.12, 1.6], LIGHT);
  for (const s of [1, -1])
    m.box([x1 + 0.1, lo + rim, s * 2.9], [0.12, 6.2, 0.35], SHADE);
  for (let k = 0; k < screens; k++) {
    const x = -10 - (k + 0.5) * (wide + 0.8);
    for (const s of [1, -1])
      m.box([x + (s * wide) / 2, 5, z1 + 0.6], [0.4, 16.5, 0.9], STAR_BARS);
    for (const cx of [-wide / 4, wide / 4])
      for (const cy of [5.5, 13.5]) star(m, x + cx, 5 + cy - 1.4, z1 + 0.86);
  }
  // Steel stairs hang below the beams beside the frame.
  for (let k = 0; k < 14; k++)
    m.box(
      [x1 + 7.6 - k * 0.32, rail - 6.2 + k * 0.32, -3.3],
      [0.34, 0.06, 1.1],
      FRAME,
    );
  for (const z of [-3.9, -2.7])
    m.bar(
      [
        [x1 + 7.8, rail - 6.2, z],
        [x1 + 3.2, rail - 1.8, z],
      ],
      0.09,
      FRAME,
      4,
    );
  m.fine = false;
}

/** Two squares turned against each other, with rays to the edges. */
function star(m: Model, x: number, y: number, z: number) {
  const r = 3.3;
  const p = (deg: number, k = r): Vec => {
    const a = (deg * PI) / 180;
    return [x + cos(a) * k, y + sin(a) * k, z];
  };
  for (const from of [0, 45])
    for (let k = 0; k < 4; k++)
      m.bar([p(from + k * 90), p(from + k * 90 + 90)], 0.13, STAR_BARS, 4);
  for (let k = 0; k < 8; k++)
    m.bar([p(k * 45), p(k * 45, k % 2 ? 5.4 : 4)], 0.13, STAR_BARS, 4);
}

// ----- Al Ittihad Park -----

const SLATS = louvres("#b7a283", 1.8, 0.3);

/**
 * A glass hall at the southern end, over it the end of a long beige body that
 * leans forward, then the platform between the beams under a winged roof.
 */
function ittihad(m: Model, rail: number) {
  const [deck, top] = [rail + 1, rail + 7];
  const edge = rail - DEEP - 0.05;
  const hall = teal(2.15, edge / 3);
  for (const [x, z] of [
    [
      [-66, -44],
      [-4.2, 4.2],
    ],
    [
      [-62.5, -38],
      [-8.7, -4.2],
    ],
  ] as [Point, Point][]) {
    block(m, x, [-0.6, edge - 0.45], z, hall, PALE);
    block(
      m,
      [x[0] - 0.12, x[1] + 0.12],
      [edge - 0.45, edge],
      [z[0] - 0.12, z[1] + (z[1] > 0 ? 0.12 : 0)],
      PALE,
    );
    m.box(
      [(x[0] + x[1]) / 2, -0.3, (z[0] + z[1]) / 2],
      [x[1] - x[0] + 0.2, 0.55, z[1] - z[0] + 0.2],
      PALE,
    );
  }
  // Doors, and the board above them.
  m.box([-66.05, 0, 0.6], [0.2, 2.5, 2], DARK);
  m.box([-66.15, edge - 1.7, 1.9], [0.12, 1, 2.6], NAVY);
  // The leaning body.
  const leaning = (
    y: number,
    x: number,
    z: number,
  ): { y: number; p: Point[] } => ({
    y,
    p: [
      [x, -4],
      [z, 4],
      [-18, 4],
      [-18, -4],
    ],
  });
  const [foot, head] = [
    leaning(rail - 1.6, -55, -48.6),
    leaning(top, -58.4, -51.8),
  ];
  m.tower([foot, head], BEIGE, SILVER);
  const front = (z: number, v: number, off: number): Vec => {
    const t = (z + 4) / 8;
    const at = (p: Point[]) => p[0][0] + (p[1][0] - p[0][0]) * t;
    return [
      at(foot.p) + (at(head.p) - at(foot.p)) * v - off,
      foot.y + (head.y - foot.y) * v,
      z,
    ];
  };
  m.sheet(
    1,
    1,
    (u, v) => front(-3.95 + 7.9 * u, 0.02 + 0.6 * v, 0.08),
    teal(2, 1.9),
  );
  // A thin roof with a bright edge, a little wider than the body.
  m.tower(
    [
      { y: top, p: leaning(0, -59, -52.2).p.map(([x, z]) => [x, z * 1.1]) },
      {
        y: top + 0.35,
        p: leaning(0, -59, -52.2).p.map(([x, z]) => [x, z * 1.1]),
      },
    ],
    SILVER,
    PALE,
  );
  // Platform hall.
  const [from, to] = [-18, 28];
  block(m, [-44, to - 1], [-0.6, rail - 1], [-3.4, 3.4], BEIGE, PALE);
  block(m, [-46, to - 0.1], [rail - 1, deck], [-4.1, 4.1], PALE);
  block(m, [from, to], [deck, rail + 4.5], [-3.8, 3.8], TEAL);
  block(m, [from, to], [rail + 4.5, rail + 6.3], [-3.7, 3.7], SLATS);
  m.box([to + 0.02, rail - 1, 0], [0.2, 5.5, 7.4], TEAL);
  // Wings droop over the trains on both sides.
  const wing = (u: number, v: number, lift: number): Vec => {
    const s = 1 - 2 * v;
    const t = 2 * u - 1;
    const wide = 8.6 - 3.2 * abs(t) ** 5;
    const x = (from + to) / 2 + t * ((to - from) / 2 + 1.6 - 1.4 * s * s);
    return [x, rail + 6.75 - 1.5 * s * s + lift, s * wide];
  };
  m.sheet(12, 8, (u, v) => wing(u, v, 0.2), SILVER);
  m.sheet(12, 8, (u, v) => wing(1 - u, v, 0), PALE);
  for (const u of [0, 1])
    m.bar(
      Array.from({ length: 9 }, (_, i) => wing(u, i / 8, 0.1)),
      0.16,
      SILVER,
      4,
    );
  for (const v of [0, 1])
    m.bar(
      Array.from({ length: 13 }, (_, i) => wing(i / 12, v, 0.1)),
      0.16,
      SILVER,
      4,
    );
  // The long box of light on the ridge.
  block(m, [from - 1, to - 2.5], [rail + 6.5, rail + 7.7], [-2.9, 2.9], SILVER);
  m.box(
    [(from + to) / 2 - 1.5, rail + 7.62, 0],
    [to - from - 4, 0.16, 3.4],
    teal(3, 1.2),
  );
  m.fine = true;
  lights(m, from + 1, to - 3, rail + 5.2, 5);
  // Doors in the glass, white frames, letters.
  m.box([-62.6, 0, -6.3], [0.16, 2.5, 2.1], WHITE);
  for (const z of [-6.8, -5.8])
    m.box([-62.7, 0.12, z], [0.08, 2.2, 0.8], teal(1, 2.4));
  m.box([-66.18, edge - 1.05, 1.9], [0.12, 0.16, 1.9], LETTERS);
  m.box([-66.18, edge - 1.42, 1.9], [0.12, 0.16, 2.2], LETTERS);
  for (const x of every(from + 2.3, to - 3.5, 4.6))
    for (const s of [1, -1]) {
      m.box([x, deck, s * 3.86], [0.3, 3.5, 0.16], PALE);
      m.box([x + 2.3, deck, s * 3.86], [1.8, 2.3, 0.1], DARK);
    }
  // Slats over the edge of the high roof.
  for (let k = 0; k < 6; k++)
    m.bar(
      [
        [-58.8 + k * 0.5, top + 0.95, -3.9],
        [-52.2 + k * 0.5, top + 0.95, 3.9],
      ],
      0.05,
      PALE,
      3,
    );
  for (let k = 0; k <= 4; k++) {
    const x = -58.8 + k * 1.65;
    const z = -3.9 + k * 1.95;
    m.box([x + 1.2, top + 0.35, z], [2.8, 0.55, 0.1], PALE);
  }
  for (const x of every(-44, -20, 6))
    for (const s of [1, -1])
      m.box([x, rail - 1, s * 4.02], [0.06, top - rail + 1, 0.06], SHADE);
  m.fine = false;
}

// ----- Palm Jumeirah Mall -----

const SCALES = facade("#c6cbcd", "#8d9aa3", {
  pane: 1.7,
  storey: 1.7,
  band: 0.05,
  pier: 0.05,
  depth: 0.04,
});
const NOSE = facade("#c6cbcd", "#6f8597", {
  pane: 1.6,
  storey: 1.15,
  band: 0.06,
  pier: 0.05,
  depth: 0.04,
});
const SEAMS = tile("#c4c8c9", 0.25);
const LOFT = paint("#c9c2b4", 0.4);

/**
 * A slim island on the roof of the mall under one curved roof with round ends.
 * South of it the line passes between two half shells joined by a bridge.
 */
function mall(m: Model, rail: number) {
  const deck = rail + 1;
  const [x0, x1] = [-50, 18];
  const under = rail - 2;
  // Beyond the wall of the mall the platform hangs over the road.
  block(m, [x0, x1], [under, deck], [-4.1, 4.1], LOFT);
  // Bays of doors and windows under a band of teal glass.
  const bays = facade("#b9bcbc", "#5e6f74", {
    pane: 1.75,
    storey: 2.6,
    band: 0.05,
    pier: 0.2,
    depth: 0.15,
  });
  block(m, [x0 + 9, x1 - 1.5], [deck, deck + 2.6], [-3.9, 3.9], bays);
  block(m, [x0 + 9, x1 - 1.5], [deck + 2.6, deck + 4.3], [-3.7, 3.7], TEAL);
  // The southern head: glass between concrete, over it an open loft.
  block(m, [x0, x0 + 9], [deck, deck + 0.7], [-4.1, 4.1], LOFT);
  block(
    m,
    [x0 + 0.1, x0 + 9],
    [deck + 0.7, deck + 2.6],
    [-4, 4],
    teal(2, 0.95),
  );
  block(m, [x0, x0 + 9], [deck + 2.6, deck + 3.5], [-4.2, 4.2], LOFT);
  for (const x of [x0 + 0.8, x0 + 5])
    for (const z of [-3.6, 0, 3.6])
      m.box([x, deck + 3.5, z], [0.45, 2.6 - abs(z) * 0.32, 0.45], LOFT);
  // One roof, curved like a barrel, its ends round like those of a boat.
  const [a, b] = [x0 - 2.6, x1 + 2.4];
  const roof = (u: number, v: number, lift: number): Vec => {
    const s = 1 - 2 * v;
    const t = 2 * u - 1;
    const bow = 1 - min(abs(s) ** 2.6, 1);
    // Rounded over the last eight metres.
    const x = (a + b) / 2 + t * ((b - a) / 2 - 8 * (1 - bow ** 0.45));
    return [x, deck + 4.35 + 1.75 * (1 - s * s) + lift, s * 6.7];
  };
  m.sheet(26, 12, (u, v) => roof(u, v, 0.22), SEAMS);
  m.sheet(16, 12, (u, v) => roof(1 - u, v, 0), PALE);
  for (const u of [0, 1])
    m.bar(
      Array.from({ length: 13 }, (_, i) => roof(u, i / 12, 0.11)),
      0.17,
      SILVER,
      5,
    );
  for (const v of [0, 1]) {
    const s = 1 - 2 * v;
    const reach = (b - a) / 2 - 8;
    m.box([(a + b) / 2, deck + 4.3, s * 6.7], [2 * reach, 0.32, 0.32], SILVER);
  }
  // The blocks of the mall that look down on the line.
  for (const [z0, z1] of [
    [-36, -12.4],
    [16.2, 38],
  ]) {
    const z = (z0 + z1) / 2;
    const w = z1 - z0;
    block(m, [-78, -7], [under - 6, rail + 5], [z0, z1], LOFT);
    block(
      m,
      [-77.8, -7.2],
      [rail + 5, rail + 6.6],
      [z0 + 0.2, z1 - 0.2],
      LOUVRE,
    );
    m.box([-42.5, rail + 6.6, z], [74, 0.7, w + 3], WHITE);
  }
  for (const s of [1, -1]) shell(m, rail, s);
  // The bridge between the shells.
  const [at, y] = [-112, rail + 14];
  m.box([at, y, 0], [3.4, 2, 2 * GAP], PALE);
  for (const s of [1, -1])
    m.box([at, y - 0.35, s * (GAP - 1.3)], [4, 2.6, 2.6], PALE);
  for (const s of [1, -1])
    railing(
      m,
      [
        [at + s * 1.6, y + 2, -GAP + 2.6],
        [at + s * 1.6, y + 2, GAP - 2.6],
      ],
      1.6,
      3,
    );
  m.fine = true;
  for (const x of every(x0 + 11, x1 - 3, 3.5))
    for (const s of [1, -1])
      m.box([x, deck, s * 3.98], [0.28, 2.6, 0.16], PALE);
  lights(m, x0 + 8, x1 - 2, deck + 4.2, 5);
  // Seams of the roof.
  for (const u of every(0.06, 0.94, 0.032))
    m.bar(
      Array.from({ length: 9 }, (_, i) => roof(u, 0.04 + (0.92 * i) / 8, 0.23)),
      0.035,
      SILVER,
      3,
    );
  m.fine = false;
}

const LOUVRE = louvres("#4a4642", 2.4, 0.35);
/** From the middle of the line to the flat side of each shell. */
const GAP = 9.6;

/** Half a dome of silver glass behind an upright band, cut flat to the line. */
function shell(m: Model, rail: number, s: number) {
  const [at, long, deep, high] = [-112, 17, 21, 28];
  const [foot, band] = [rail - 3, 5];
  /** Outline of the band: `a` runs from one foot over the top to the other. */
  const arch = (a: number): Point => [
    -Math.sign(cos(a)) * abs(cos(a)) ** 0.8 * long,
    high * max(sin(a), 0),
  ];
  const edge = (u: number, z: number): Vec => {
    const [x, y] = arch((s > 0 ? u : 1 - u) * PI);
    return [at + x, foot + y, s * (GAP + z)];
  };
  m.sheet(18, 1, (u, v) => edge(u, band * (1 - v)), NOSE, [74, band]);
  m.sheet(
    14,
    1,
    (u, v) => {
      const [x, y, z] = edge(1 - u, 0);
      return [x, foot + (y - foot) * v, z];
    },
    NOSE,
  );
  const dome = (round: number, lift: number, off = 0): Vec => {
    const k = cos((lift * PI) / 2) ** 0.8;
    const a = (s > 0 ? round : 1 - round) * PI;
    return [
      at - cos(a) * (long * k + off),
      foot + (high + off) * sin((lift * PI) / 2),
      s * (GAP + band + sin(a) * ((deep - band) * k + off)),
    ];
  };
  m.sheet(14, 8, dome, SCALES, [52, 32]);
  m.bar(
    Array.from({ length: 19 }, (_, i) => edge(i / 18, 0)),
    0.28,
    SILVER,
    4,
  );
  // Seams that cross at a slant.
  m.fine = true;
  for (const lean of [1, -1])
    for (let k = -5; k < 14; k++) {
      const line: Vec[] = [];
      for (let i = 0; i <= 8; i++) {
        const round = lean > 0 ? k / 12 + i * 0.055 : 1 - k / 12 - i * 0.055;
        if (round >= 0 && round <= 1)
          line.push(dome(round, (i / 8) * 0.96, 0.06));
      }
      if (line.length > 1) m.bar(line, 0.05, SILVER, 3);
    }
  m.fine = false;
}

// ----- The Pointe -----

const RUST = paint("#64504a", 0.35);
const SAIL = fabric("#e7e0d1", 0.4);
const TERRAZZO = paint("#dcdad4", 0.3);

/**
 * An open deck on the roofs beside the line, level with the trains, under big
 * frames of brown steel with sails. It closed in July 2023; what stands there
 * now was not seen.
 */
function pointe(m: Model, rail: number) {
  // The mapped buildings on both sides are ten metres high.
  const deck = max(rail + 1.05, 10.2);
  const [x0, x1] = [-34, 10.4];
  const [rows, beam, apex] = [[-27, 3], deck + 5.9, deck + 15];
  for (const s of [1, -1]) {
    const z = (a: number, b: number): Point => (s > 0 ? [a, b] : [-b, -a]);
    block(m, [x0, x1], [deck - 0.5, deck], z(3.55, 9.4), PALE, TERRAZZO);
    for (const [a, b] of [
      [-30, -21],
      [-3.4, 7],
    ])
      block(m, [a, b], [deck - 0.4, deck - 0.01], z(9.4, 27), PALE, TERRAZZO);
    // Platform doors: panes in grey steel under a deep head.
    m.box([-12, deck, s * 3.75], [38, 2.3, 0.16], PLATFORM);
    m.box([-12, deck + 2.3, s * 3.75], [38.4, 0.75, 0.4], SILVER);
    for (const x of rows) {
      m.box([x, deck - 1, s * 27.4], [1.7, apex - deck + 1.6, 1.7], RUST);
      m.box([x, beam - 0.35, s * 22], [0.8, 0.7, 31], RUST);
      for (const [a, b] of [
        [16, 27],
        [38, 27.8],
      ])
        m.bar(
          [
            [x, beam, s * a],
            [x, apex, s * b],
          ],
          0.42,
          RUST,
          4,
        );
      m.bar(
        [
          [x, deck, s * 8.2],
          [x, beam, s * 14.6],
        ],
        0.45,
        RUST,
        4,
      );
      // Cloth stretched in the triangle, its edges drawn inwards.
      const out = x < -10 ? -0.5 : 0.5;
      m.sheet(
        8,
        5,
        (u, v) => {
          const t = v * 0.93;
          const pull = 0.35 * sin(t * PI);
          const w = 9.4 * (1 - t) * (1 - pull * 0.5) + 0.35;
          return [
            x + out,
            beam +
              0.5 +
              (apex - beam - 1) * t +
              0.5 * (2 * u - 1) ** 2 * (1 - t),
            s * 27.4 + (out > 0 ? 1 : -1) * w * (1 - 2 * u),
          ];
        },
        SAIL,
      );
    }
    for (const a of [6.8, 16, 27.4, 37.6])
      m.box([-12, beam - 0.3, s * a], [a > 30 ? 31 : 39, 0.6, 0.6], RUST);
    for (const x of [-17, -7])
      m.box([x, beam - 0.25, s * 17], [0.4, 0.5, 20], RUST);
    // Sails hang in the grid, high and low at opposite corners.
    for (const [a, b] of [
      [7.2, 15.6],
      [16.4, 26.4],
    ])
      for (let k = 0; k < 3; k++)
        m.sheet(
          4,
          4,
          (u, v) => {
            const [p, q] = [2 * u - 1, 2 * v - 1];
            const draw = 1 - 0.14 * (1 - q * q);
            const pull = 1 - 0.14 * (1 - p * p);
            return [
              -22 + k * 10 + p * 4.7 * draw,
              beam - 0.6 + 0.55 * p * q,
              s * ((a + b) / 2) - q * ((b - a) / 2) * pull,
            ];
          },
          SAIL,
        );
    m.fine = true;
    for (const x of every(-30, 6, 3.6))
      m.box([x, deck, s * 3.66], [0.16, 2.3, 0.14], SILVER);
    for (const x of [-24, -6])
      m.box([x, deck + 2.42, s * 4], [5.4, 0.5, 0.08], NAVY);
    const y = deck;
    railing(m, [
      [x0, y, s * 3.8],
      [x0, y, s * 9.3],
      [-30, y, s * 9.3],
      [-30, y, s * 26.8],
    ]);
    railing(m, [
      [-21, y, s * 26.8],
      [-21, y, s * 9.3],
      [-3.4, y, s * 9.3],
      [-3.4, y, s * 26.8],
    ]);
    railing(m, [
      [7, y, s * 26.8],
      [7, y, s * 9.3],
      [x1, y, s * 9.3],
      [x1, y, s * 3.8],
    ]);
    // The name reads from the land on the left and from the sea on the left.
    m.at(
      rows[s < 0 ? 0 : 1] + (s < 0 ? -1 : 1),
      beam + 2.2,
      s * 27.4,
      s < 0 ? -PI / 2 : PI / 2,
      () => write(m, "THE POINTE", 1.25, INK),
    );
    m.fine = false;
  }
}

const INK = paint("#33405e");
const PLATFORM = facade("#a7a9a8", "#4c5a60", {
  pane: 1.8,
  storey: 2.4,
  band: 0.06,
  pier: 0.12,
  depth: 0.1,
});

// ----- Atlantis Aquaventure -----

const CREAM = paint("#cdbfa8", 0.4);
const LEAF = panels("#c5cacc", 2.2, 1.1, 0, 0.3);
const TENT = fabric("#e2d0b0", 0.4);
const GREEN = paint("#2f7a63", 0.2);

/**
 * Two storeys of glass between the beams under a roof like a long leaf, with a
 * glass tower at the landward end; before it the deck where trains change over.
 */
function aquaventure(m: Model, rail: number) {
  const deck = rail + 1;
  const [x0, x1] = [-46, 11];
  const sill = rail - 2.7;
  // Ground hall, wider than the beams: stone below, glass above.
  block(m, [x0 + 7, x1], [-0.6, 3], [-8.4, 8.4], CREAM);
  block(m, [x0 + 7, x1], [3, sill], [-8.5, 8.5], teal(2.4, 1.5));
  block(m, [x0 + 6.4, x1 + 0.7], [sill, sill + 0.6], [-9.2, 9.2], PALE);
  block(m, [x0 + 7, x1], [sill + 0.6, deck], [-4.3, 4.3], SHADE);
  // Upper hall between the trains.
  const hall = teal(2.1, 1.7);
  block(m, [x0 + 7, x1 - 1], [deck, rail + 5.3], [-4.1, 4.1], hall);
  for (const s of [1, -1])
    m.box([-17, deck - 0.3, s * 4.35], [x1 - x0 - 9, 0.3, 0.8], PALE);
  // The tower: all storeys behind one flat wall of glass.
  block(m, [x0, x0 + 8.5], [-0.6, rail + 4.6], [-4.7, 4.7], teal(1.55, 1.5));
  block(m, [x0 - 0.3, x0 + 8.6], [rail + 4.6, rail + 5], [-5, 5], WHITE);
  for (const x of [x0 + 0.6, x0 + 8])
    for (const s of [1, -1])
      m.box([x, rail + 5, s * 4.9], [0.6, 3.2, 0.6], PALE);
  m.box([x0 + 5, rail + 5, 0], [3, 1.9, 5], SHADE);
  // The leaf: pointed ends, long sides that curve down over the trains.
  const [a, b] = [-51, 19];
  const top = (t: number, s: number): Vec => {
    const wide = 10.3 * max(1 - abs(t) ** 2.6, 0) ** 0.9 + 0.12;
    const fall = 2.7 * (wide / 10.4) * s * s;
    return [
      (a + b) / 2 + (t * (b - a)) / 2,
      rail + 8.1 - fall + 0.5 * abs(t) ** 3,
      s * wide,
    ];
  };
  const leafy = (u: number, v: number, lift: number): Vec => {
    const [x, y, z] = top(2 * u - 1, 1 - 2 * v);
    return [x, y + lift * (1 - (1 - 2 * v) ** 4 * 0.75), z];
  };
  m.sheet(24, 8, (u, v) => leafy(u, v, 0.55), LEAF);
  m.sheet(24, 8, (u, v) => leafy(1 - u, v, 0), PALE);
  for (const v of [0, 1])
    m.sheet(24, 1, (u, h) => leafy(v ? 1 - u : u, v, h * 0.55), SILVER);
  // Roof lights sunk into the ridge, and the hatch at the landward end.
  const ridge = rail + 8.5;
  m.box([-14, ridge, 0], [44, 0.26, 2], teal(2.4, 1));
  for (const s of [1, -1])
    m.box([-14, ridge - 0.1, s * 1.2], [46, 0.5, 0.35], SILVER);
  const lid = (g: number, y: number) => ({
    y,
    p: ring(-45.5 + g, -40 - g, -2.6 + g, 2.6 - g),
  });
  m.tower(
    [lid(0, ridge - 0.6), lid(0, ridge + 0.6), lid(0.8, ridge + 1.4)],
    PALE,
    PALE,
  );
  // Entrance towards the hotel under a slanting canopy of glass.
  m.box([-26, 0, -8.55], [17, 3, 0.4], teal(1.7, 3));
  m.box([-26, 3.1, -9.9], [18, 0.14, 3], SILVER, 0, 0.2);
  for (const x of [-37.4, -30.6, -23.8]) tent(m, x, -13.7);

  m.fine = true;
  m.box([-26, 3.5, -8.8], [4.2, 0.8, 0.12], DARK);
  m.box([-26, 3.95, -8.9], [3.2, 0.16, 0.04], LETTERS);
  m.box([-26, 3.68, -8.9], [3.6, 0.14, 0.04], LETTERS);
  lights(m, x0 + 9, x1 - 2, rail + 5.2, 5.6);
  for (const x of every(x0 + 9, x1 - 2, 4.2))
    for (const s of [1, -1]) {
      m.box([x, deck, s * 4.16], [0.22, 4.2, 0.14], PALE);
      m.box([x + 2.1, deck, s * 4.16], [1.7, 2.3, 0.08], DARK);
    }
  railing(
    m,
    [
      [x0 + 8.5, rail + 5, -4.8],
      [x0, rail + 5, -4.8],
      [x0, rail + 5, 4.8],
      [x0 + 8.5, rail + 5, 4.8],
    ],
    1.3,
    7,
  );
  for (const s of [1, -1])
    m.box([x0 - 0.08, 0, s * 1.6], [0.12, rail + 4.5, 0.22], WHITE);
  m.fine = false;
  switches(m, rail);
}

/** A tent roof on four green poles. */
function tent(m: Model, x: number, z: number) {
  const r = 3.3;
  m.sheet(
    16,
    4,
    (u, v) => {
      const a = -u * 2 * PI;
      // Square at the hem, drawn up to a small ring.
      const box = 1 / max(abs(cos(a)), abs(sin(a)));
      const k = r * (box * (1 - v) + v) * (1 - v) ** 1.5 + 0.25;
      return [
        x + cos(a) * k,
        3.2 + 2.6 * v + 0.25 * (box - 1) * (1 - v),
        z + sin(a) * k,
      ];
    },
    TENT,
  );
  for (const [sx, sz] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    m.bar(
      [
        [x + sx * r * 0.92, -0.3, z + sz * r * 0.92],
        [x + sx * r * 0.92, 3.4, z + sz * r * 0.92],
      ],
      0.11,
      GREEN,
      5,
    );
  m.bar(
    [
      [x, 5.7, z],
      [x, 6.7, z],
    ],
    0.16,
    SHADE,
    5,
    0.04,
  );
}

/** The wide deck on which pieces of beam slide aside for trains to cross. */
function switches(m: Model, rail: number) {
  const [[x0, x1], z0, z1] = [SWITCHES, -9.2, 5.8];
  const mid = (z0 + z1) / 2;
  const deck = rail - 2.5;
  block(m, [x0, x1], [deck - 1.1, deck], [z0, z1], PALE, CREAM);
  for (const x of [-165, -149, -133]) {
    m.box([x, deck - 2.2, mid], [1.6, 1.2, 13], PALE);
    for (const z of [z0 + 3, z1 - 3])
      loft(m, x, z, 0, [
        [-0.6, 0.8, 0.8, 0],
        [deck - 2, 0.8, 0.8, 0],
      ]);
  }
  // Carriages below the beams, rails that they slide on.
  const lane = (x: number, s: number) =>
    s * halfNear(x) - 1.7 + 0.0137 * (x + 126);
  for (const x of every(x0 + 3, x1 - 2, 4.4)) {
    m.box([x, deck, mid], [0.5, 0.16, 12], STRIP);
    for (const s of [1, -1])
      m.box([x, deck + 0.1, lane(x, s)], [1.7, 0.95, 1.5], WHITE);
  }
  for (const x of [-168, -164.6, -161.2])
    m.box([x, deck, z0 + 1.1], [2.2, 1.9, 0.9], PALE);
  m.fine = true;
  for (const z of [z0 + 0.15, z1 - 0.15])
    railing(m, [
      [x0, deck, z],
      [x1, deck, z],
    ]);
  for (const x of every(x0 + 3, x1 - 2, 4.4))
    for (const s of [1, -1])
      for (const e of [1, -1])
        m.box(
          [x, deck + 0.1, lane(x, s) + e * 1],
          [0.5, 0.6, 0.7],
          PALE,
          0,
          e * 0.3,
        );
  // Signals on a frame of rusty steel.
  const post = (z: number) => [x0 + 5, deck, z] as Vec;
  for (const z of [z1 - 1.8, z1 - 0.7])
    m.bar([post(z), [x0 + 5, deck + 4.6, z]], 0.07, RUST, 4);
  for (const y of [2.4, 4.6])
    m.box([x0 + 5, deck + y, z1 - 1.25], [0.12, 0.12, 1.2], RUST);
  m.box([x0 + 4.8, deck + 2.8, z1 - 0.7], [0.3, 1.6, 0.5], SHADE);
  for (const [k, light] of [DARK, DARK, lamp("#e0331f", 1)].entries())
    m.box(
      [x0 + 4.62, deck + 4 - k * 0.45, z1 - 0.7],
      [0.06, 0.28, 0.28],
      light,
    );
  m.fine = false;
}

/** Distance between the beams on the deck of the switches. */
const halfNear = (x: number) => {
  const [, , , knots] = SPREAD[2];
  const [[a, p], [b, q]] = knots;
  const t = min(max((x - a) / (b - a), 0), 1);
  return p + (q - p) * t * t * (3 - 2 * t);
};

const STOPS: Record<number, (m: Model, rail: number) => void> = {
  1: gateway,
  2: ittihad,
  3: mall,
  4: pointe,
  5: aquaventure,
};

/** One of the five stops, in its place. */
export function palmStop(site: MetroStation) {
  const [x, z, y, ground, turn] = site.at;
  const m = new Model(520);
  (STOPS[site.code] ?? ittihad)(m, y - ground);
  const group = m.build();
  for (const o of group.children) o.position.y = ground;
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group;
}
