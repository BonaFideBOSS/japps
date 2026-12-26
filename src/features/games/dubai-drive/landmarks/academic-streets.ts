// Pavements, hedges and the roundabout along the streets of Dubai International
// Academic City, after a satellite picture and photographs of 2025 and 2026.

import {
  DARK,
  DUNE,
  GREY,
  HEDGE,
  KERB,
  PALE,
  PAVER,
  place,
  RAD,
  RED,
  RING,
  RUELLIA,
  SLATE,
  SOIL,
  WHITE,
} from "./academic-kit";
import { every, grow, type Model, oval, rect, type Vec } from "./coat";
import type { Point } from "./kit";

/** Part of a flat ring; `from` and `to` are degrees clockwise from east. */
function sector(
  m: Model,
  [r0, r1]: Point,
  y: number,
  [from, to]: Point,
  finish: Parameters<Model["sheet"]>[3],
  [cx, cz]: Point = [0, 0],
) {
  const long = Math.abs(to - from) * RAD * ((r0 + r1) / 2);
  m.sheet(
    Math.max(Math.ceil(long / Math.min(7, r1 * 0.16)), 1),
    1,
    (u, v) => {
      const a = (from + (to - from) * u) * RAD;
      const r = r0 + (r1 - r0) * v;
      return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
    },
    finish,
    [long, r1 - r0],
  );
}

/** Plain concrete kerb of a round street; the road lies `side` of it. */
function kerb(m: Model, r: number, side: -1 | 1, span: Point, c: Point) {
  sector(m, [r, r - side * 0.2], 0.25, span, KERB, c);
  m.sheet(
    Math.ceil((Math.abs(span[1] - span[0]) * RAD * r) / 7),
    1,
    (u, v) => {
      const a = (span[0] + (span[1] - span[0]) * u) * RAD;
      return [c[0] + Math.cos(a) * r, v * 0.25, c[1] + Math.sin(a) * r];
    },
    KERB,
  );
}

/** Clipped hedge `long` by `wide` metres, soft at its upper edge. */
function hedge(
  m: Model,
  [x, y, z]: Vec,
  [long, high, wide]: Vec,
  turn: number,
  finish = HEDGE,
) {
  const p = rect(long, wide, turn).map(([u, v]): Point => [x + u, z + v]);
  m.tower(
    [
      { y, p },
      { y: y + high * 0.8, p: grow(p, 0.05) },
      { y: y + high, p: grow(p, -0.18) },
    ],
    finish,
    finish,
  );
}

/** Rows of grey and white blocks that run in waves across a round pavement. */
function waves(
  m: Model,
  [r0, r1]: Point,
  y: number,
  [from, to]: Point,
  [cx, cz]: Point = [0, 0],
  shades = [SLATE, GREY],
) {
  const step = 0.92 / r0 / RAD;
  const parts = Math.max(Math.round((r1 - r0) / 0.55), 3);
  every(from + step, to - step, step).forEach((a, k) => {
    const wide = (k % 2 ? 0.42 : 0.5) * step;
    m.sheet(
      1,
      parts,
      (u, v) => {
        const r = r0 + (r1 - r0) * v;
        const sway = Math.sin(v * parts * 1.9 + k * 0.4) * 0.17 * step;
        const t = (a + sway + (u - 0.5) * wide) * RAD;
        return [cx + Math.cos(t) * r, y, cz + Math.sin(t) * r];
      },
      shades[k % shades.length],
    );
  });
}

/**
 * The park's side of the ring road: from the kerb inwards a verge with clipped
 * hedges, a red cycle track and a pavement laid in waves.
 */
export function frontage([from, to]: Point) {
  const mid = ((from + to) / 2) * RAD;
  const at: Point = [
    RING[0] + Math.cos(mid) * 208,
    RING[1] + Math.sin(mid) * 208,
  ];
  const c: Point = [RING[0] - at[0], RING[1] - at[1]];
  return place(at, 260, (m) => {
    const span: Point = [from, to];
    sector(m, [210.3, 212.7], 0.225, span, SOIL, c);
    kerb(m, 212.9, 1, span, c);
    sector(m, [207.4, 210.3], 0.235, span, RED, c);
    sector(m, [203.6, 207.4], 0.235, span, PALE, c);
    const spot = (a: number, r: number): Point => [
      c[0] + Math.cos(a * RAD) * r,
      c[1] + Math.sin(a * RAD) * r,
    ];
    const step = 8.2 / 211.5 / RAD;
    every(from + step / 2, to - step / 2, step).forEach((a, k) => {
      const [x, z] = spot(a, 211.5);
      const size: Vec = k % 2 ? [7.4, 0.62, 1.7] : [7.9, 0.5, 2];
      hedge(m, [x, 0.2, z], size, (90 - a) * RAD, k % 2 ? RUELLIA : HEDGE);
    });
    m.fine = true;
    sector(m, [208.8, 208.95], 0.255, span, WHITE, c);
    waves(m, [203.6, 207.4], 0.258, span, c);
    // Arrows on the cycle track, one lane each way.
    every(from + 5, to - 5, 11).forEach((a) => {
      for (const way of [-1, 1])
        for (const lag of [0, 0.5]) {
          const r = 208.87 + way * 0.72;
          const along = (u: number) =>
            a + (way * (1.5 + lag - Math.abs(u - 0.5) * 1.1)) / r / RAD;
          m.sheet(
            2,
            1,
            (u, v) => {
              const [x, z] = spot(
                along(u) - (way * v * 0.22) / r / RAD,
                r + (u - 0.5) * 0.9,
              );
              return [x, 0.258, z];
            },
            WHITE,
          );
        }
    });
  });
}

/**
 * Hedges and planted verge on the outer side of the ring road, `out` metres further
 * out where the road leaves its circle.
 */
export function outerVerge([from, to]: Point, out = 0) {
  const mid = ((from + to) / 2) * RAD;
  const at: Point = [
    RING[0] + Math.cos(mid) * 226,
    RING[1] + Math.sin(mid) * 226,
  ];
  const c: Point = [RING[0] - at[0], RING[1] - at[1]];
  return place(at, 260, (m) => {
    sector(m, [221.3 + out, 223.9 + out], 0.225, [from, to], SOIL, c);
    kerb(m, 221.2 + out, -1, [from, to], c);
    const step = 8.6 / 225 / RAD;
    every(from + step / 2, to - step / 2, step).forEach((a, k) => {
      const [u, v] = [Math.cos(a * RAD), Math.sin(a * RAD)];
      const turn = (90 - a) * RAD;
      hedge(
        m,
        [c[0] + u * (222.7 + out), 0.2, c[1] + v * (222.7 + out)],
        [k % 3 ? 7.8 : 5, 0.5, 1.7],
        turn,
        k % 2 ? DARK : HEDGE,
      );
      hedge(
        m,
        [c[0] + u * 228.4, 0, c[1] + v * 228.4],
        [8.75, 1.5, 2.2],
        turn,
        DARK,
      );
    });
  });
}

/**
 * Planted verge inside the ring road where the pavement has no cycle track, `less`
 * metres narrower where the road cuts its circle short.
 */
export function innerVerge([from, to]: Point, less = 0) {
  const mid = ((from + to) / 2) * RAD;
  const at: Point = [
    RING[0] + Math.cos(mid) * 211,
    RING[1] + Math.sin(mid) * 211,
  ];
  const c: Point = [RING[0] - at[0], RING[1] - at[1]];
  return place(at, 260, (m) => {
    sector(m, [208.6, 212.7 - less], 0.225, [from, to], SOIL, c);
    kerb(m, 212.9 - less, 1, [from, to], c);
    const step = 8.4 / 211 / RAD;
    every(from + step / 2, to - step / 2, step).forEach((a, k) => {
      const [u, v] = [Math.cos(a * RAD), Math.sin(a * RAD)];
      hedge(
        m,
        [c[0] + u * (210.8 - less / 2), 0.2, c[1] + v * (210.8 - less / 2)],
        [k % 3 ? 7.4 : 5, 0.5, 2.4 - less],
        (90 - a) * RAD,
        k % 2 ? DARK : HEDGE,
      );
    });
  });
}

/** The roundabout east of the park and the kerbs of its three streets. */
const ROUND: Point = [385.8, -103.4];
/** Outer kerbs of the streets, from the roundabout outwards, site metres. */
const MOUTHS: Record<string, Point[]> = {
  westNorth: [
    [364, -124],
    [357, -112],
    [349, -105.5],
    [338, -101.8],
    [312, -98.6],
  ],
  westSouth: [
    [370, -82.5],
    [362, -87.5],
    [356, -89.5],
    [349, -90.2],
    [338, -90],
    [300, -83],
  ],
  eastNorth: [
    [398, -127],
    [408, -124],
    [418, -123.4],
    [427, -124.2],
    [480, -134],
  ],
  eastSouth: [
    [404, -83],
    [410, -88.5],
    [418, -94.5],
    [427, -97.5],
    [440, -100],
    [480, -107.5],
  ],
  southWest: [
    [370, -82.5],
    [374, -79.5],
    [377, -75],
    [379, -67],
    [381, -54],
    [383, -40],
  ],
  southEast: [
    [404, -83],
    [402.4, -77],
    [402.6, -66],
    [403.6, -56],
    [405.6, -36],
  ],
};

/** Degrees at which a kerb line crosses the circle of radius r. */
function meets(line: Point[], r: number) {
  const q = line.map(([x, z]): Point => [x - ROUND[0], z - ROUND[1]]);
  for (let i = 1; i < q.length; i++) {
    const [a, b] = [Math.hypot(...q[i - 1]), Math.hypot(...q[i])];
    if (a <= r && b >= r) {
      const t = (r - a) / (b - a);
      const x = q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t;
      const z = q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t;
      return Math.atan2(z, x) / RAD;
    }
  }
  return Math.atan2(q[0][1], q[0][0]) / RAD;
}

/** The three stretches of a ring between the streets, a little off the kerbs. */
function stretches(r: number, gap = 0.4): Point[] {
  const g = gap / r / RAD;
  const at = (name: string) => meets(MOUTHS[name], r);
  return [
    [((at("westNorth") - 360) % 360) + g, at("eastNorth") - g],
    [at("eastSouth") + g, at("southEast") - g],
    [at("southWest") + g, at("westSouth") - g],
  ].map(([a, b]): Point => [a, Math.max(a, b)]);
}

export function roundabout() {
  return place(ROUND, 260, (m) => {
    // Hedges wind out of the middle over pale blocks.
    m.plate({ y: 0.26, p: oval(15.7, 15.7, 40) }, PAVER);
    m.plate({ y: 0.3, p: oval(2.1, 2.1, 14) }, PALE);
    for (const start of [185, 15]) {
      const arm = every(0, 1, 1 / 18).map((s): Vec => {
        const a = (start + s * 235) * RAD;
        const r = 4.4 + 10 * Math.max(1 - s, 0) ** 2.6;
        return [Math.cos(a) * r, 0.2, Math.sin(a) * r];
      });
      m.run(
        arm,
        [
          [0.62, 0],
          [0.66, 0.75],
          [0.45, 0.95],
          [-0.45, 0.95],
          [-0.66, 0.75],
          [-0.62, 0],
        ],
        DARK,
      );
    }
    sector(m, [15.2, 15.7], 0.32, [0, 360], KERB);
    const rings: [Point, number, Parameters<Model["sheet"]>[3]][] = [
      [[27.6, 30.6], 0.23, SOIL],
      [[30.6, 35.8], 0.24, PAVER],
      [[35.8, 36.9], 0.23, SOIL],
      [[36.9, 41.2], 0.24, PAVER],
      [[41.2, 42.3], 0.23, SOIL],
      [[42.3, 48.4], 0.24, PALE],
    ];
    for (const [[r0, r1], y, finish] of rings)
      for (const k of [0, 1, 2]) {
        const [a, b] = [stretches(r0)[k], stretches(r1)[k]];
        const long = Math.max(a[1] - a[0], b[1] - b[0]) * RAD * r0;
        if (long < 1) continue;
        m.sheet(
          Math.ceil(long / 5),
          1,
          (u, v) => {
            const r = r0 + (r1 - r0) * v;
            const from = a[0] + (b[0] - a[0]) * v;
            const to = a[1] + (b[1] - a[1]) * v;
            const t = (from + (to - from) * u) * RAD;
            return [Math.cos(t) * r, y, Math.sin(t) * r];
          },
          finish,
          [long, r1 - r0],
        );
      }
    const rows: [number, number, number, typeof HEDGE][] = [
      [29.1, 2.3, 0.7, DARK],
      [36.35, 0.9, 0.6, HEDGE],
      [41.75, 0.9, 0.6, DARK],
    ];
    for (const [r, wide, high, finish] of rows)
      for (const [from, to] of stretches(r, 1.6)) {
        const n = Math.ceil(((to - from) * RAD * r) / 5.5);
        for (let i = 0; i < n; i++) {
          const a = from + ((to - from) * (i + 0.5)) / n;
          const [x, z] = [Math.cos(a * RAD) * r, Math.sin(a * RAD) * r];
          const long = ((to - from) / n) * RAD * (r + wide / 2);
          hedge(m, [x, 0.2, z], [long, high, wide], (90 - a) * RAD, finish);
        }
      }
    m.fine = true;
    for (const [a, b] of stretches(45.4, 1))
      waves(m, [43, 47.8], 0.262, [a, b], [0, 0], [DUNE]);
  });
}

/**
 * Edge of a strip: metres to the right of the line, or some metres beside a street
 * that takes a way of its own, but not past `most` metres from the line.
 */
type Edge = number | [street: Point[], beside: number, most?: number];
/** Strips beside a street, metres to the right of its line. */
type Strip = [
  from: Edge,
  to: Edge,
  finish: Parameters<Model["sheet"]>[3],
  /** Height of a hedge; a paved strip without. */
  high?: number,
  /** Length of a hedge and of the gap behind it. */
  beat?: Point,
];

/** Hedges and bands of pale blocks along a street. */
export function avenue(
  line: Point[],
  strips: Strip[],
  /** Metres along the line at which a footpath crosses the beds. */
  paths: number[] = [],
) {
  const mid = line.reduce(
    ([a, b], [x, z]): Point => [a + x / line.length, b + z / line.length],
    [0, 0],
  );
  return place(mid, 240, (m) => {
    const p = line.map(([x, z]): Point => [x - mid[0], z - mid[1]]);
    const step = p.map((q, i) =>
      i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0,
    );
    const total = step.reduce((a, b) => a + b);
    /** Point `s` metres along the line and `off` to its right. */
    const at = (s: number, off: number): [number, number, number] => {
      let i = 1;
      let left = s;
      while (i < p.length - 1 && left > step[i]) left -= step[i++];
      const [dx, dz] = [
        (p[i][0] - p[i - 1][0]) / step[i],
        (p[i][1] - p[i - 1][1]) / step[i],
      ];
      return [
        p[i - 1][0] + dx * left - dz * off,
        p[i - 1][1] + dz * left + dx * off,
        Math.atan2(-dz, dx),
      ];
    };
    /** How far to the right of the line an edge lies there. */
    const edge = (e: Edge, s: number) => {
      if (typeof e === "number") return e;
      const [street, beside, most = beside < 0 ? 1e3 : -1e3] = e;
      const [x, z] = at(s, 0);
      const [nx, nz] = at(s, 1).map((v, i) => v - [x, z, 0][i]);
      let off = Number.POSITIVE_INFINITY;
      street.slice(1).forEach(([bx, bz], i) => {
        const [ax, az] = street[i];
        const [dx, dz] = [bx - ax, bz - az];
        const [px, pz] = [ax - mid[0] - x, az - mid[1] - z];
        const turn = dx * nz - dz * nx;
        const k = (nx * pz - nz * px) / turn;
        if ((k < 0 && i) || (k > 1 && i < street.length - 2)) return;
        const right = (dx * pz - dz * px) / turn;
        if (Math.abs(right) < Math.abs(off)) off = right;
      });
      return beside < 0
        ? Math.min(off + beside, most)
        : Math.max(off + beside, most);
    };
    for (const [from, to, finish, high, beat = [6, 0]] of strips) {
      const across = (s: number, v: number) =>
        edge(from, s) * (1 - v) + edge(to, s) * v;
      const wide = (s: number) => across(s, 1) - across(s, 0);
      if (!high) {
        const n = Math.ceil(total / 8);
        const bent = [from, to].some((e) => typeof e !== "number");
        // Slabs keep their size where a strip changes its width.
        for (const k of bent ? every(0, n - 1, 1) : [0]) {
          const long = bent ? total / n : total;
          m.sheet(
            bent ? 1 : n,
            1,
            (u, v) => {
              const s = k * long + u * long;
              const [x, z] = at(s, across(s, v));
              return [x, 0.235, z];
            },
            finish,
            [long, wide((k + 0.5) * long)],
          );
        }
        if (finish !== PALE) continue;
        m.fine = true;
        const parts = Math.max(Math.round(wide(total / 2) / 1.2), 2);
        for (const s of every(0.6, total - 0.6, 1.1))
          m.sheet(
            1,
            parts,
            (u, v) => {
              const sway = (Math.round(v * parts) % 2) * 0.35;
              const [x, z] = at(s + sway + (u - 0.5) * 0.5, across(s, v));
              return [x, 0.258, z];
            },
            DUNE,
          );
        m.fine = false;
        continue;
      }
      const n = Math.max(
        Math.round((total + beat[1]) / (beat[0] + beat[1])),
        1,
      );
      const long = (total + beat[1]) / n - beat[1];
      for (let i = 0; i < n; i++) {
        const s = i * (long + beat[1]) + long / 2;
        if (paths.some((q) => Math.abs(q - s) < long / 2 + 1.4)) continue;
        const [x, z, turn] = at(s, across(s, 0.5));
        hedge(m, [x, 0.18, z], [long, high, wide(s)], turn, finish);
      }
    }
  });
}
