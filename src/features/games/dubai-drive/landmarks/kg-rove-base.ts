// The two floors at the foot of Rove Dubai Marina: dark glass between pairs of
// pilasters, before it white pierced screens standing on white ledges, all under
// one wide flat brim; at its southern end a plain block that comes forward, and
// the long side along the lane. Same frame as the hotel, see kg-rove.ts; after
// photographs of December 2026, from the street and from above.
import { lamp, paint, type Vec } from "./coat";
import { count, Skin } from "./kg-kit";
import type { Point } from "./kit";
import { potted } from "./street-green";
import { pane, type Street } from "./street-kit";

const BAR = paint("#c9c6bf", 0.08);
const LEDGE = paint("#dedcd6", 0.14);
const PILLAR = paint("#a8a49e", 0.06);
const DARK = paint("#25282b", 0.02);
const FLOOR = paint("#75736f", 0.04);
const WALL = paint("#b7b1a7", 0.06);
const JOINT = paint("#7c7872", 0.03);
const BRIM = paint("#a3a09b", 0.07);
const SOFFIT = paint("#8a8782", 0.05);
const ROOF = paint("#a7a39d", 0.04);
const LINE = lamp("#f3efe6", 0.9);

/** Foot and head of the screens, underside and top of the brim. */
const [FOOT, HEAD, UNDER, TOP] = [5.99, 11.46, 12.03, 12.83];
/** From one screen to the next on the long side, and how wide they are. */
const [STEP, WIDE] = [3.728, 2.16];
/** Sides of the small and the large squares the bars enclose, metres. */
const [A, B] = [0.26, 0.777];
/** From the middle of a large square to the corners of the one inside it. */
const HALF = 0.25;

/** The part of a line that lies inside a sheet of that size, if any. */
function inside([x0, y0]: Point, [x1, y1]: Point, wide: number, high: number) {
  let [a, b] = [0, 1];
  for (const [p, d, low, up] of [
    [x0, x1 - x0, 0, wide],
    [y0, y1 - y0, 0, high],
  ]) {
    if (Math.abs(d) < 1e-9) {
      if (p < low || p > up) return null;
      continue;
    }
    const [s, t] = [(low - p) / d, (up - p) / d];
    a = Math.max(a, Math.min(s, t));
    b = Math.min(b, Math.max(s, t));
  }
  const at = (k: number): Point => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  return b - a > 0.02 ? [at(a), at(b)] : null;
}

/**
 * A pierced screen, its lower left corner at [x, y, z]. Upright and level bars
 * enclose large and small squares by turns, straight lines at half a right angle
 * run through the middle of every bar and form a square inside each large one.
 */
function pierced(m: Street, [x, y, z]: Vec, wide: number, high: number) {
  const s = new Skin();
  const bar = (from: Point, to: Point, thick: number, out: number) => {
    const part = inside(from, to, wide, high);
    if (!part) return;
    const [[a, b], [c, d]] = part;
    const l = Math.hypot(c - a, d - b);
    const [u, v] = [((b - d) / l) * thick, ((c - a) / l) * thick];
    const p = (q: number, r: number): Vec => [x + q, y + r, z + out];
    s.quad(
      [p(a - u, b - v), p(c - u, d - v), p(c + u, d + v), p(a + u, b + v)],
      [0, 0, 1, 0, 1, 1, 0, 1],
    );
  };
  const n = Math.ceil(high / B) + 3;
  for (const i of count(-3, Math.ceil(wide / B) + n))
    for (const j of count(-3, n + 3)) {
      const [cx, cy] = [i * B - j * A, high - i * A - j * B];
      const p = (u: number, v: number): Point => [cx + u, cy - v];
      bar(p(-A - B / 2, B / 2), p(B / 2, B / 2), 0.02, 0);
      bar(p(B / 2, -B / 2), p(B / 2, A + B / 2), 0.02, 0.004);
      bar(p(HALF, 0), p(-A - HALF, B), 0.018, 0.012);
      bar(p(0, -HALF), p(B, A + HALF), 0.018, 0.016);
    }
  s.into(m, BAR);
  for (const u of [0, wide])
    m.box([x + u, y - 0.03, z], [0.07, high + 0.06, 0.1], BAR);
  for (const v of [-0.03, high - 0.04])
    m.box([x + wide / 2, y + v, z], [wide, 0.07, 0.1], BAR);
}

interface Side {
  /** Ends of the wall. */
  wall: Point;
  /** Left edge and width of every screen. */
  screens: Point[];
  /** Middles of the pairs of pilasters. */
  pairs: number[];
  /** How far the ledges and screens stand before the wall. */
  out?: number;
}

/** One side: x along the wall, z out of it. */
function side(m: Street, { wall: [a, b], screens, pairs, out = 0.55 }: Side) {
  const [mid, long] = [(a + b) / 2, b - a];
  m.box([mid, -0.3, -0.1], [long, 0.65, 0.22], FLOOR);
  m.box([mid, 0, -0.16], [long, UNDER, 0.2], DARK);
  const glass = (y0: number, y1: number) =>
    pane(
      m,
      [
        [a, y0, 0],
        [b, y0, 0],
        [b, y1, 0],
        [a, y1, 0],
      ],
      { hex: "#2f3a40", body: 0.85 },
    );
  glass(0.35, 5.5);
  glass(5.6, 7.1);
  glass(8.3, 12);
  m.box([mid, 7.1, 0], [long, 1.2, 0.05], FLOOR);
  m.box([mid, 5.5, 0], [long, 0.1, 0.06], FLOOR);
  for (const [x, wide] of screens) {
    pierced(m, [x, FOOT, out], wide, HEAD - FOOT);
    m.box(
      [x + wide / 2, FOOT - 0.16, (out + 0.5) / 2],
      [wide + 0.5, 0.1, out + 0.5],
      LEDGE,
    );
    m.fine = true;
    for (const k of [0, 0.5, 1])
      m.box([x + wide * k, 0.3, 0.03], [0.07, 5.2, 0.08], FLOOR);
    m.fine = false;
  }
  for (const x of pairs) {
    for (const s of [-0.24, 0.24])
      m.box([x + s, -0.1, 0.14], [0.34, UNDER + 0.08, 0.28], PILLAR);
    m.fine = true;
    m.box([x, 6, 0.1], [0.05, 5.3, 0.05], LINE);
    m.fine = false;
  }
}

/** Plan: front, plain block with its west face, and the side along the lane. */
const FRONT = 5.53;
const [BLOCK, FACE, END]: [number, number, Point] = [35.3, 8.8, [42.9, 8.8]];
/** Direction of the lane here, and out of the wall towards it. */
const [ALONG, OUT]: [Point, Point] = [
  [0.4766, -0.8791],
  [0.8791, 0.4766],
];
const LONG = 51.5;
const REAR = -36.5;
const NORTH = -3.55;
const off = ([x, z]: Point, along: number, out: number): Point => [
  x + ALONG[0] * along + OUT[0] * out,
  z + ALONG[1] * along + OUT[1] * out,
];

/** The block at the southern end: plain slabs, open below on its north side. */
function block(m: Street) {
  const s = new Skin();
  const [x0, x1] = [BLOCK, END[0]];
  const [low, high] = [3.5, UNDER];
  // An opening in the west face with a shrub behind it.
  const [left, right, sill, head] = [37.7, 39.3, 2.05, 3.65];
  s.wall([x0, FRONT], [x0, FACE], low, high, []);
  s.wall([x0, FACE], [x1, FACE], head, high, []);
  s.wall([x0, FACE], [x1, FACE], -0.3, sill, []);
  s.wall([x0, FACE], [left, FACE], sill, head, []);
  s.wall([right, FACE], [x1, FACE], sill, head, []);
  s.into(m, WALL);
  // The hollow behind the opening and the way in below the north side.
  const hollow = new Skin();
  hollow.wall([left, FACE - 1.4], [right, FACE - 1.4], sill, head, []);
  hollow.wall([left, FACE], [left, FACE - 1.4], sill, head, []);
  hollow.wall([right, FACE - 1.4], [right, FACE], sill, head, []);
  hollow.wall([x0 + 1.9, FRONT], [x0 + 1.9, FACE], -0.3, low, []);
  hollow.into(m, DARK);
  const [mx, mz] = [(left + right) / 2, FACE - 0.7];
  m.box([mx, sill - 0.1, mz], [right - left, 0.1, 1.4], WALL);
  m.box([mx, head, mz], [right - left, 0.1, 1.4], DARK);
  m.box([x0 + 0.95, low, (FRONT + FACE) / 2], [1.9, 0.1, 3], SOFFIT);
  potted(m, [mx, sill, mz], {
    wide: 0.5,
    high: 0.45,
    color: "#3a3c3d",
    plant: "ball",
  });
  m.fine = true;
  for (const y of [7.7]) {
    m.box([x0 - 0.004, y, (FRONT + FACE) / 2], [0.01, 0.03, 3], JOINT);
    m.box([(x0 + x1) / 2, y, FACE + 0.004], [x1 - x0, 0.03, 0.01], JOINT);
  }
  // A small lamp on an arm beside the opening.
  m.box([right + 0.5, 2.9, FACE + 0.15], [0.05, 0.05, 0.3], PILLAR);
  m.box([right + 0.5, 2.82, FACE + 0.32], [0.3, 0.09, 0.14], LEDGE);
  m.fine = false;
}

/** Along the lane: pale wall below, the screens in one long case above it. */
function lane(m: Street) {
  const [x, z] = END;
  m.at(x, 0, z, Math.atan2(OUT[0], OUT[1]), () => {
    const deep = 0.85;
    m.box([LONG / 2, -0.3, -0.15], [LONG, UNDER + 0.3, 0.3], WALL);
    m.box([0.62, 5.7, deep / 2], [0.12, UNDER - 5.7, deep], WALL);
    m.box([0.62, 5.7, deep / 2], [0.13, 0.06, deep + 0.01], JOINT);
    m.box([LONG / 2 + 0.4, 5.62, deep / 2], [LONG - 0.8, 0.1, deep], LEDGE);
    m.box([LONG / 2 + 0.4, 5.7, 0.02], [LONG - 0.8, UNDER - 5.7, 0.04], DARK);
    const n = Math.floor((LONG - 1) / STEP);
    for (const i of count(0, n - 1)) {
      const at = 0.75 + i * STEP;
      pierced(m, [at, 5.75, deep], STEP - 0.16, HEAD - 5.75);
      m.box(
        [at + STEP - 0.08, 5.7, deep - 0.02],
        [0.1, UNDER - 5.7, 0.14],
        PILLAR,
      );
      m.box([at + STEP - 0.08, -0.2, 0.1], [0.5, 5.9, 0.22], WALL);
    }
  });
}

export function roveBase(m: Street) {
  const west = count(0, 8).map((i): Point => [0.69 + i * STEP, WIDE]);
  m.at(0, 0, FRONT, 0, () =>
    side(m, {
      wall: [NORTH, BLOCK],
      screens: [[NORTH - 0.55, 3.22], ...west],
      pairs: count(0, 9).map((i) => -0.09 + i * STEP),
    }),
  );
  m.at(NORTH, 0, 0, -Math.PI / 2, () =>
    side(m, {
      wall: [-6, FRONT],
      screens: [
        [4.4, 1.68],
        [1.27, 2],
        [-2.2, 2],
        [-5.85, 2],
      ],
      pairs: [3.7, 0.32, -3.3],
    }),
  );
  // To the east the same again; no photograph shows it.
  m.at(0, 0, REAR, Math.PI, () =>
    side(m, {
      wall: [-67.4, -NORTH],
      screens: count(0, 17).map((i): Point => [-65 + i * STEP, WIDE]),
      pairs: count(0, 18).map((i) => -65.8 + i * STEP),
    }),
  );
  block(m);
  lane(m);
  const over = 0.9;
  const [sw, se] = [off(END, 0, 1.7), off(END, LONG + 1, 1.7)];
  const ring: Point[] = [
    [NORTH - over, REAR - over],
    [NORTH - over, FRONT + over],
    [BLOCK - over, FRONT + over],
    [BLOCK - over, FACE + over],
    [sw[0], FACE + over],
    [se[0], REAR - over],
  ];
  m.solid(ring, UNDER, TOP, BRIM, ROOF);
  m.plate({ y: UNDER - 0.001, p: ring }, SOFFIT);
  // A pale edge along the top.
  m.fine = true;
  for (const i of count(0, ring.length - 1)) {
    const [p, q] = [ring[i], ring[(i + 1) % ring.length]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    m.box(
      [(p[0] + q[0]) / 2, TOP - 0.02, (p[1] + q[1]) / 2],
      [l + 0.06, 0.06, 0.08],
      LEDGE,
      Math.atan2(p[1] - q[1], q[0] - p[0]),
    );
  }
  m.fine = false;
}
