// The restaurant pavilion "Public" at the end of the heart square with the diner
// "SALT" on its top floor, the ramp beside it, and the footbridge that swings
// from the hotel Address Downtown past it to the Dubai Mall.

import { shop } from "./blue-skin";
import { facade, finned, metal, paint, turned, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  curtain,
  flat,
  groundAt,
  type Plane,
  plane,
  quads,
  slab,
  Way,
} from "./lake-kit";
import { LIFT } from "./lake-shore";
import { boards, clipped, flags, mosaic } from "./marina-walk-skin";
import { awning } from "./shop-front";
import { fence, parasol, pool, type Street, terrace } from "./street-kit";
import { letters } from "./street-signs";

const FRAME = metal("#7d9698", 0.2);
const DARK = paint("#2a2b2c", 0.15);
const ORANGE = paint("#d8552c", 0.45);
const GLASS = facade("#6f8688", "#28454c", {
  pane: 1.45,
  storey: 3.1,
  band: 0.05,
  pier: 0.06,
  depth: 0.08,
});
const DECK = flags("#a99a86", "#867a6b", 1.2, 0.6, 0.35);
const BRICK_WALL = flags("#cfc6b2", "#8f8874", 0.4, 0.2, 0.25);
const JAR = mosaic("#e0ac28", "#c98a1a", 0.05, 0.35);

/** Corners: the side to the square, then round against the clock of the map. */
const [A, B, C, D]: Point[] = [
  [451.1, 245.3],
  [445.7, 254.2],
  [478.9, 274.1],
  [484.2, 265.2],
];
const G = 2.45;
const STOREY = 4.1;
/** Floor of the top storey, and of the bridge beside it. */
const TOP = G + STOREY * 2;

export function pavilion(m: Street) {
  // Fronts with their outside on the right: square, drive, bridge, mall.
  const [square, drive, end, mall] = [
    [A, B],
    [B, C],
    [C, D],
    [D, A],
  ].map(([p, q]) => {
    const f = plane(p, q);
    const out = f.out[0] * (464.9 - p[0]) + f.out[1] * (259.7 - p[1]) < 0;
    return out ? f : plane(q, p);
  });
  /** How far each upper floor stands back from the square. */
  const back = [0.4, 6, 11.5];
  const long = drive.l;
  /** Flips the way along a long side so that it always counts from the square. */
  const from = (f: Plane, u: number) => {
    const [x, , z] = f.at(0, 0);
    const near_ = Math.hypot(x - 448.4, z - 249.7) < 12;
    return near_ ? u : f.l - u;
  };
  const span = (f: Plane, a: number, b: number): Point => {
    const [u, v] = [from(f, a), from(f, b)];
    return [Math.min(u, v), Math.max(u, v)];
  };
  for (let k = 0; k < 3; k++) {
    const y = G + k * STOREY;
    for (const f of [drive, mall]) {
      const [u0, u1] = span(f, back[k], long);
      quads(
        m,
        [
          f.at(u0, y, 0),
          f.at(u1, y, 0),
          f.at(u1, y + STOREY, 0),
          f.at(u0, y + STOREY, 0),
        ],
        [
          [u0, 0],
          [u1, 0],
          [u1, STOREY],
          [u0, STOREY],
        ],
        k ? GLASS : shop("#5c7072", "#ffdcae", 2.4, STOREY, 51, 0.4),
      );
      // Blue-green edge of steel between the floors.
      const [e0, e1] = span(f, -1.6, long + 0.3);
      slab(
        m,
        f,
        [
          e0,
          e1,
          y + STOREY - 0.28,
          y + STOREY + 0.14,
          -0.3,
          k === 1 ? 1.5 : 0.9,
        ],
        FRAME,
      );
    }
    // Front towards the square, behind its terrace.
    const s = square;
    const p = (u: number, h: number, d: number) => s.at(u, h, d - back[k]);
    quads(
      m,
      [p(0, y, 0), p(s.l, y, 0), p(s.l, y + STOREY, 0), p(0, y + STOREY, 0)],
      [
        [0, 0],
        [s.l, 0],
        [s.l, STOREY],
        [0, STOREY],
      ],
      shop("#5c7072", "#ffd49a", 2.6, STOREY, 57 + k, 0.5),
    );
    // The edge towards the drive ends at its lane.
    const [first] = s.at(0, 0, 0);
    const ends = Math.abs(first - B[0]) < 1 ? [0.3, 0.9] : [0.9, 0.3];
    slab(
      m,
      s,
      [
        -ends[0],
        s.l + ends[1],
        y + STOREY - 0.28,
        y + STOREY + 0.14,
        -back[Math.min(k + 1, 2)] - 0.5,
        1.7,
      ],
      FRAME,
    );
    if (k === 2) break;
    const floor = y + STOREY + 0.15;
    flat(
      m,
      [
        s.at(-0.8, floor, 1.6),
        s.at(s.l + 0.8, floor, 1.6),
        s.at(s.l + 0.8, floor, -back[k + 1]),
        s.at(-0.8, floor, -back[k + 1]),
      ],
      DECK,
    );
    const rail = [
      s.at(-0.7, 0, -back[k + 1]),
      s.at(-0.7, 0, 1.5),
      s.at(s.l + 0.7, 0, 1.5),
      s.at(s.l + 0.7, 0, -back[k + 1]),
    ].map(([x, , z]): Point => [x, z]);
    fence(m, rail, floor, { kind: "glass", high: 1.1 });
    const room = [
      s.at(0.4, 0, -back[k + 1] + 0.8),
      s.at(0.4, 0, 0.9),
      s.at(s.l - 0.4, 0, 0.9),
      s.at(s.l - 0.4, 0, -back[k + 1] + 0.8),
    ].map(([x, , z]): Point => [x, z]);
    terrace(m, room, {
      y: floor,
      seed: 61 + k,
      sets: [
        {
          seats: 4,
          chair: { kind: "metal", color: k ? "#d8b23a" : "#3f6f8c" },
          table: { shape: "round" },
        },
      ],
    });
    for (let i = 0; i < 3; i++) {
      const at = s.at(1.9 + i * 3.3, floor, -back[k + 1] * 0.45);
      parasol(m, at, s.turn, { wide: 3, color: "#ece3d2", high: 2.3 });
    }
  }
  // Far end beside the bridge: pierced brick below, a cream wall with the name.
  slab(m, end, [0, end.l, G - 1, TOP, -0.4, 0], BRICK_WALL);
  slab(m, end, [0, end.l, TOP, TOP + STOREY, -0.4, 0], paint("#e6dfcf", 0.4));
  slab(
    m,
    end,
    [-0.3, end.l + 0.3, TOP + STOREY - 0.28, TOP + STOREY + 0.14, -0.4, 1.2],
    FRAME,
  );
  letters(m, "SALT", end.at(end.l / 2, TOP + 2, 0.02), end.turn, {
    high: 1.15,
    font: "slab",
    color: "#f7f5ee",
    side: "#1c1c1c",
    deep: 0.18,
    light: "front",
    weight: 800,
  });
  slab(m, end, [0.6, 2.4, TOP, TOP + 2.5, 0.01, 0.06], DARK);
  m.plate({ y: TOP + STOREY + 0.13, p: [A, B, C, D] }, DECK);
  // Red-orange awning along the drive, boards with upright names above it.
  const [w0, w1] = span(drive, 3, long - 1);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const u = w0 + ((w1 - w0) * (i + 0.5)) / n;
    awning(m, drive.at(u, G + 3.5, 0), drive.turn, {
      wide: (w1 - w0) / n + 0.02,
      // The lane passes close to the wall.
      out: 0.7,
      color: "#d8552c",
    });
  }
  for (const [k, look, words] of [
    [1, ORANGE, "PUBLIC"],
    [2, DARK, "SALT"],
  ] as [number, typeof DARK, string][]) {
    const [b0, b1] = span(drive, back[k] + 1.6, long - 1.6);
    for (let i = 0; i < 7; i++) {
      const u = b0 + ((b1 - b0) * i) / 6;
      const y = G + k * STOREY + 0.35;
      slab(m, drive, [u - 0.42, u + 0.42, y, y + 3.2, 0.02, 0.12], look);
      letters(m, words, drive.at(u, y + 1.6, 0.13), drive.turn, {
        high: 0.52,
        up: 1,
        color: "#fbf8f0",
        light: "front",
        weight: 700,
      });
    }
  }
  // Name in front of the first floor, low over the doors to the square.
  letters(m, "PUBLIC", square.at(square.l / 2, G + 3.25, 1.75), square.turn, {
    high: 1,
    font: "slab",
    color: "#e2472e",
    light: "front",
    deep: 0.12,
    weight: 700,
    free: true,
  });
  // Wave board and pierced screen on the roof, below its upper frame.
  const [s0, s1] = span(drive, long - 13, long - 5);
  slab(
    m,
    drive,
    [s0, s1, TOP + STOREY + 0.14, TOP + STOREY + 3, -1.2, -1],
    WAVES,
  );
  const mid = (s0 + s1) / 2;
  m.bar(
    [
      drive.at(mid, TOP + STOREY + 1.6, -1),
      drive.at(mid, TOP + STOREY + 1.6, -0.94),
    ],
    1.1,
    DARK,
    24,
  );
  // Jars of yellow tiles before the doors.
  m.fine = true;
  for (let i = 0; i < 6; i++) {
    const [x, , z] = square.at(0.9 + i * 1.75, 0, 5.2);
    turned(
      m,
      [x, groundAt(x, z) + LIFT, z],
      [
        [0.34, 0],
        [0.64, 0.5],
        [0.68, 0.92],
        [0.38, 1.35],
        [0.48, 1.5],
        [0.36, 1.48],
      ],
      JAR,
      12,
    );
  }
  m.fine = false;
  for (const u of [2, 8]) pool(m, square.at(u, G, 2), 7, "#ffcf98", 0.6);
}
const WAVES = finned("#e9e6dd", "#3a3d3f", 0.9, 6);

const BELLY = metal("#8f979a", 0.15);
const PLANK = boards("#6b3828", 0.15, "#3d211a");
const GRANITE = flags("#c6c4bc", "#a4a29a", 0.9, 0.8, 0.35);
const STEEL = metal("#8d9191", 0.15);
const RAIL = paint("#955f38", 0.3);
const PIER = flags("#bdbdb6", "#a2a29b", 1.4, 2, 0.25);

/** Deck of planks between granite strips on a rounded steel belly. */
export function footbridge(m: Street) {
  const w = new Way([
    [468, 293],
    [478, 283.4],
    [487.4, 275.4],
    [494.6, 266.4],
    [499.4, 256],
    [502.6, 244.6],
    [506, 238],
  ]);
  const y = TOP + 0.02;
  const step = 1.6;
  const line = (d: number) => w.beside(d, 0, w.l, step);
  const n = line(0).length;
  const strip = (
    a: [d: number, h: number],
    b: [d: number, h: number],
    look: typeof BELLY,
  ) => {
    const [p, q] = [line(a[0]), line(b[0])];
    const corners: Vec[] = [];
    const at: Point[] = [];
    for (let i = 1; i < n; i++) {
      const s = (w.l * i) / (n - 1);
      const r = s - w.l / (n - 1);
      corners.push(
        [p[i - 1][0], y + a[1], p[i - 1][1]],
        [p[i][0], y + a[1], p[i][1]],
        [q[i][0], y + b[1], q[i][1]],
        [q[i - 1][0], y + b[1], q[i - 1][1]],
      );
      at.push([r, a[0]], [s, a[0]], [s, b[0]], [r, b[0]]);
    }
    quads(m, corners, at, look);
  };
  strip([1.75, 0], [-1.75, 0], PLANK);
  strip([2.55, 0.012], [1.75, 0.012], GRANITE);
  strip([-1.75, 0.012], [-2.55, 0.012], GRANITE);
  strip([2.55, -0.32], [2.55, 0.02], BELLY);
  strip([-2.55, 0.02], [-2.55, -0.32], BELLY);
  for (const [a, b] of [
    [2.55, 1.5],
    [1.5, 0.01],
    [-0.01, -1.5],
    [-1.5, -2.55],
  ])
    strip(
      [b, -1.15 + 0.83 * (b / 2.55) ** 2],
      [a, -1.15 + 0.83 * (a / 2.55) ** 2],
      BELLY,
    );
  for (const s of [-1, 1]) {
    // Broad steel fins that lean outwards, thin bars, a thick timber rail.
    const place = (u: number, d: number, h: number): Vec => {
      const [x, z] = w.at(u, s * d);
      return [x, y + h, z];
    };
    const top = Array.from({ length: n }, (_, i) =>
      place((w.l * i) / (n - 1), 2.62, 1.16),
    );
    m.bar(top, 0.095, RAIL, 8);
    const count = Math.round(w.l / 2);
    for (let i = 0; i <= count; i++) {
      const u = (w.l * i) / count;
      flat(
        m,
        [
          place(u, 2.18, 0),
          place(u, 2.55, 0),
          place(u, 2.68, 1.1),
          place(u, 2.56, 1.1),
        ],
        STEEL,
      );
      if (i === count) break;
      const corners: Vec[] = [];
      for (let k = 1; k < 12; k++) {
        const v = u + (w.l / count) * (k / 12);
        corners.push(
          place(v - 0.008, 2.46, 0.08),
          place(v + 0.008, 2.46, 0.08),
          place(v + 0.09, 2.6, 1.08),
          place(v + 0.074, 2.6, 1.08),
        );
      }
      m.fine = true;
      quads(
        m,
        corners,
        corners.map((): Point => [0, 0]),
        STEEL,
      );
      if (i % 2) {
        const [x, , z] = place(u + 1, 2.15, 0);
        m.bar(
          [
            [x, y + 0.01, z],
            [x, y + 0.03, z],
          ],
          0.09,
          paint("#f2ead8", 0.9),
          8,
        );
      }
      m.fine = false;
    }
  }
  // Two square columns with four struts each, the first beside the ramp, the second
  // on the pavement behind the roundabout.
  for (const u of [10.7, 43.5]) {
    const [x, z] = w.at(u);
    const t = w.along(u);
    const foot = groundAt(x, z) - 0.4;
    m.box(
      [x, foot, z],
      [1.2, y - 1.2 - foot, 1.2],
      PIER,
      Math.atan2(-t[1], t[0]),
    );
    for (const e of [-1, 1])
      for (const s of [-1, 1]) {
        const [a, b] = [w.at(u + e * 0.5, s * 0.5), w.at(u + e * 5, s * 1.7)];
        m.bar(
          [
            [a[0], y - 3.4, a[1]],
            [b[0], y - 0.95, b[1]],
          ],
          0.13,
          BELLY,
          8,
        );
      }
  }
  // Floor to the door of the diner.
  const door = plane([484.6, 268.2], [489.4, 271.4]);
  slab(m, door, [0, door.l, y - 0.3, y + 0.005, -1.7, 1.7], GRANITE);
  for (const d of [-1.7, 1.7])
    m.bar(
      [door.at(0.2, y + 1.1, d), door.at(door.l - 1.4, y + 1.1, d)],
      0.06,
      RAIL,
      6,
    );
}

const KERB = flags("#c9c6bc", "#a7a49b", 1.4, 0.5, 0.35);
const LIME = clipped("#7fa03a");
/** Brick ramp between low walls up to the drive of the hotel, a hedge beside it. */
export function ramp(m: Street) {
  // Beside the lane that passes the pavilion, clear of its kerb.
  const w = new Way([
    [448.4, 264.7],
    [461.3, 272.4],
    [474.7, 280.3],
    [486.4, 287.3],
  ]);
  const up = (u: number) => LIFT + 0.6 * Math.min(u / w.l, 1) ** 1.2;
  const h = (p: Point, u: number, more: number) =>
    groundAt(...p) + up(u) + more;
  const row = (d: number) => w.beside(d, 0, w.l, 2);
  const count = row(0).length;
  const at = (i: number) => (w.l * i) / (count - 1);
  const level = (d0: number, d1: number, more: number, look: typeof KERB) => {
    const [a, b] = [row(d0), row(d1)];
    const corners: Vec[] = [];
    const marks: Point[] = [];
    for (let i = 1; i < count; i++) {
      const v = (p: Point[], j: number): Vec => [
        p[j][0],
        h(p[j], at(j), more),
        p[j][1],
      ];
      corners.push(v(b, i - 1), v(b, i), v(a, i), v(a, i - 1));
      marks.push([at(i - 1), d1], [at(i), d1], [at(i), d0], [at(i - 1), d0]);
    }
    quads(m, corners, marks, look, [0, 1, 0]);
  };
  const side = (
    d: number,
    y0: number,
    y1: number,
    look: typeof KERB,
    flip: boolean,
  ) => {
    const p = flip ? [...row(d)].reverse() : row(d);
    const u = (i: number) => at(flip ? count - 1 - i : i);
    curtain(
      m,
      p,
      (i) => h(p[i], u(i), y0),
      (i) => h(p[i], u(i), y1),
      look,
    );
  };
  level(-1.3, 1.3, 0.02, BRICK);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-1.75, -1.3] : [1.3, 1.75];
    level(a, b, 0.45, KERB);
    side(a, -0.6, 0.45, KERB, true);
    side(b, -0.6, 0.45, KERB, false);
  }
  // Hedge on the side away from the lane.
  const [c, d] = [1.8, 3.4];
  level(c, d, 0.95, LIME);
  side(c, -1.2, 0.95, LIME, true);
  side(d, -1.2, 0.95, LIME, false);
}
const BRICK = flags("#8f5f55", "#64504b", 0.3, 0.1, 0.4);
