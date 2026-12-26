// Gardens on the northern bank of Marina Walk: the low quay before the fountain
// with its broad steps, boxes and long hedges, and the island of frangipani
// trees between the two lanes.
import { type Finish, type Model, oval, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { type Frame, LEVEL, loft, type Quay, round } from "./marina-walk-kit";
import { SETTS } from "./marina-walk-plaza";
import { clipped, flags } from "./marina-walk-skin";

/** Washed concrete the colour of sand and roses, with a joint every 5 metres. */
const WASHED = flags("#c9ae97", "#a08a78", 5, 5, 0.3);
const LEAVES = clipped("#6a9330");
const COVER = clipped("#4f7030");
const SHRUB = clipped("#46552f", "#6f3b36");
const BOX = flags("#cdb68f", "#a8936f", 0.36, 0.9, 0.3);

/** Where the low quay ends, metres from the water, and the last of its steps. */
const [FLAT, TREAD, STEPS] = [3.3, 0.75, 4];

/** The quay at the water, four broad steps, and setts on the level of the walk. */
export function lowFloor(m: Model, frames: Frame[], o: Point) {
  const up = (f: Frame) => f.rise[1] - f.rise[0];
  const line = (list: Point[]) => (f: Frame) =>
    list.map(([d, k]): Point => [d, up(f) * k]);
  loft(
    m,
    frames,
    o,
    line([
      [0.02, 0],
      [FLAT, 0],
    ]),
    WASHED,
  );
  for (let i = 0; i < STEPS; i++) {
    const d = FLAT + i * TREAD;
    loft(
      m,
      frames,
      o,
      line([
        [d, i / STEPS],
        [d, (i + 1) / STEPS],
        [d + TREAD, (i + 1) / STEPS],
      ]),
      WASHED,
    );
  }
  const end = FLAT + STEPS * TREAD;
  loft(
    m,
    frames,
    o,
    (f) => {
      const d = Math.max(f.room, end + 0.5);
      const y = up(f);
      return [
        [end, y],
        [d, y],
        [d + 0.25, y - 0.12],
        [d + 0.3, y - 1.6],
      ];
    },
    SETTS,
  );
}

/** A clipped hedge along a path; closed it runs all round a bed. */
export function trimmed(
  m: Model,
  path: Point[],
  y: number,
  {
    wide = 0.95,
    high = 0.85,
    closed = false,
    finish = LEAVES,
  }: { wide?: number; high?: number; closed?: boolean; finish?: Finish } = {},
) {
  const line = (closed ? [...path, path[0]] : path).map(
    ([x, z]): Vec => [x, y, z],
  );
  const n = path.length;
  const beside = closed
    ? [n - 1, 1].map((i): Vec => [path[i][0], y, path[i][1]])
    : [];
  m.run(
    line,
    [
      [0, 0],
      [0.04, high * 0.86],
      [-0.08, high],
      [0.08 - wide, high],
      [-0.04 - wide, high * 0.86],
      [-wide, 0],
    ],
    finish,
    beside as [Vec?, Vec?],
  );
  if (closed) return;
  // The ends of an open one are cut off square.
  for (const [a, b] of [
    [path[0], path[1]],
    [path[n - 1], path[n - 2]],
  ]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const side = a === path[0] ? 1 : -1;
    const out = (-wide / 2) * side;
    m.box(
      [a[0] + ux * 0.03 - uz * out, y, a[1] + uz * 0.03 + ux * out],
      [0.06, high * 0.96, wide - 0.06],
      finish,
      Math.atan2(-uz, ux),
    );
  }
}

/** Low plants on the ground of a bed. */
const cover = (m: Model, p: Point[], y: number) =>
  m.solid(p, y, y + 0.24, COVER, COVER);

/** The three beds of the long garden, their hedges outside. */
const BEDS: Point[][] = [
  [
    [827.6, -816.6],
    [837.6, -803.2],
    [840.9, -796.6],
    [840.6, -793.8],
    [848, -793.4],
    [846, -797.6],
    [839.6, -804.9],
    [831.2, -815.3],
    [828.6, -817.7],
  ],
  [
    [839.4, -790.2],
    [838.6, -787],
    [835.4, -777.8],
    [835, -770.5],
    [835.4, -763.6],
    [842.4, -764.6],
    [841.8, -768.4],
    [841.8, -774],
    [847.8, -786],
    [848.2, -790],
  ],
  [
    [835.7, -760.4],
    [836.8, -755.4],
    [838.8, -750.4],
    [842, -744.8],
    [845.8, -740.4],
    [847.3, -739.6],
    [849.1, -748.2],
    [848.2, -753.6],
    [844.6, -760],
  ],
];
/** Middle of the garden, in metres from the middle of the site. */
export const GARDEN: Point = [841, -778];
/** Boxes with trees on the steps: metres along the quay. */
export const TREE_BOXES = [872, 888, 903, 919, 934];
const SEATS = [866, 880, 895.5, 911, 926.5, 941];

/** Shoots of a bed as rounded heaps of leaves. */
function thicket(m: Model, y: number, spots: [number, number, number][]) {
  for (const [x, z, r] of spots)
    round(
      m,
      [x, y, z],
      [
        [r * 0.7, 0],
        [r, r * 0.55],
        [r * 0.92, r * 1.05],
        [r * 0.55, r * 1.38],
        [0.001, r * 1.45],
      ],
      SHRUB,
      9,
    );
}

export function garden(m: Model, quay: Quay) {
  const near = ([x, z]: Point): Point => [x - GARDEN[0], z - GARDEN[1]];
  const y = LEVEL + 0.03;
  for (const [i, bed] of BEDS.entries()) {
    const p = bed.map(near);
    trimmed(m, p, y, { closed: true });
    const inner = p.map(([x, z], k): Point => {
      const q = p[(k + p.length - 1) % p.length];
      const r = p[(k + 1) % p.length];
      const [ux, uz] = [r[0] - q[0], r[1] - q[1]];
      const l = Math.hypot(ux, uz) || 1;
      return [x + (uz / l) * 0.9, z - (ux / l) * 0.9];
    });
    if (i < 2) cover(m, inner, y);
  }
  // Round-leaved shrubs, dark green and red, fill the southern bed.
  thicket(
    m,
    y,
    (
      [
        [838.4, -757.6, 1.15],
        [840.8, -757.9, 1.25],
        [843.4, -757.6, 1.2],
        [839.9, -753.6, 1.2],
        [842.7, -754, 1.3],
        [845.6, -754.2, 1.15],
        [842, -750, 1.25],
        [845, -750, 1.3],
        [847, -748.6, 1.05],
        [844.4, -746.2, 1.2],
        [846.6, -744.4, 1.1],
        [846.2, -742, 0.9],
      ] as [number, number, number][]
    ).map(([x, z, r]) => [...near([x, z]), r] as [number, number, number]),
  );
  // Boxes and blocks of the same concrete stand on the steps.
  const spot = (s: number, d: number) => {
    const f = quay.at(s);
    const l = Math.hypot(...f.left);
    const [x, z] = near([f.x + (f.left[0] / l) * d, f.z + (f.left[1] / l) * d]);
    return { x, z, turn: Math.atan2(-f.left[1], f.left[0]), low: f.rise[0] };
  };
  for (const s of TREE_BOXES) {
    const { x, z, turn, low } = spot(s, 5.1);
    m.box([x, LEVEL + low, z], [2.3, 0.62 - low, 3.2], WASHED, turn);
    m.box([x, LEVEL + 0.5, z], [1.9, 0.22, 2.8], COVER, turn);
  }
  for (const [i, s] of SEATS.entries()) {
    const { x, z, turn, low } = spot(s, 3.95 + (i % 2) * 0.7);
    m.box([x, LEVEL + low, z], [1.1, 0.95, 1.6 + (i % 2) * 0.9], WASHED, turn);
  }
  m.fine = true;
  // Sand-coloured boxes for cables and small grey lights along the hedges.
  for (const [x, z] of [
    [834.6, -809.4],
    [843.4, -801.6],
    [833.9, -774],
    [849.2, -789],
    [843.6, -762],
    [850.2, -748],
  ] as Point[]) {
    const [u, v] = near([x, z]);
    m.box([u, y, v], [0.42, 0.92, 0.42], BOX, 0.5);
  }
  for (const [x, z] of [
    [838.9, -794.9],
    [836.9, -781],
    [845.4, -783.4],
    [843.4, -758.2],
  ] as Point[]) {
    const [u, v] = near([x, z]);
    m.bar(
      [
        [u, y, v],
        [u, y + 0.5, v],
      ],
      0.09,
      paint("#8f9596", 0.3),
      8,
    );
  }
  m.fine = false;
}

/** Hedge in the shape of a lens between the sand lane and the red one. */
export const LENS: Point = [967, 1001];
export function lens(m: Model, quay: Quay, o: Point) {
  const [from, to] = LENS;
  const [n, d0, d1] = [14, 4.7, 8.1];
  const edge = (out: boolean) =>
    Array.from({ length: n + 1 }, (_, i): Point => {
      const t = i / n;
      const f = quay.at(from + (to - from) * t);
      const l = Math.hypot(...f.left);
      const k = Math.sin(Math.PI * (0.06 + 0.88 * t)) ** 0.6;
      const mid = (d0 + d1) / 2;
      const d = mid + ((out ? d0 : d1) - mid) * k;
      return [
        f.x + (f.left[0] / l) * d - o[0],
        f.z + (f.left[1] / l) * d - o[1],
      ];
    });
  // The water lies on the right when one walks towards larger numbers, so the
  // side to the water comes first.
  const ring = [...edge(true), ...edge(false).reverse()];
  const y = LEVEL + 0.02;
  trimmed(m, ring, y, { closed: true, wide: 0.8, high: 0.8 });
  m.solid(
    ring.map(([x, z], i): Point => {
      const [a, b] = [
        ring[(i + ring.length - 1) % ring.length],
        ring[(i + 1) % ring.length],
      ];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [x + ((b[1] - a[1]) / l) * 0.7, z - ((b[0] - a[0]) / l) * 0.7];
    }),
    y,
    y + 0.22,
    COVER,
    COVER,
  );
  m.fine = true;
  for (const [s, d] of [
    [965.6, 6.2],
    [975, 8.7],
    [989, 8.8],
    [1002.6, 6.6],
  ]) {
    const f = quay.at(s);
    const l = Math.hypot(...f.left);
    m.box(
      [f.x + (f.left[0] / l) * d - o[0], y, f.z + (f.left[1] / l) * d - o[1]],
      [0.38, 0.92, 0.38],
      BOX,
      Math.atan2(-f.left[1], f.left[0]),
    );
  }
  m.fine = false;
}

const PLAIN = flags("#d3cab8", "#8f8775", 1.9, 2.2, 0.25);
/**
 * Before Marina Terrace the quay has a smooth pale wall to sit on instead of a
 * railing, and a ledge with low hoops of steel just above the water.
 */
export function ledge(m: Model, quay: Quay, [from, to]: Point, o: Point) {
  const frames = quay.span(from, to);
  loft(
    m,
    frames,
    o,
    [
      [-1.25, -2.1],
      [-1.25, -1.1],
      [-0.02, -1.1],
      [-0.02, 0.44],
      [0.02, 0.48],
      [0.5, 0.48],
      [0.52, 0.44],
      [0.52, 0],
    ],
    PLAIN,
  );
  m.fine = true;
  for (let s = from + 0.95; s < to; s += 1.9) {
    const f = quay.at(s);
    const l = Math.hypot(...f.left);
    const [x, z] = [
      f.x - (f.left[0] / l) * 1.05 - o[0],
      f.z - (f.left[1] / l) * 1.05 - o[1],
    ];
    m.at(x, LEVEL - 1.1, z, Math.atan2(-f.left[0], -f.left[1]), () =>
      m.bar(
        [
          [-0.72, 0, 0],
          [-0.72, 0.5, 0],
          [-0.55, 0.66, 0],
          [0.55, 0.66, 0],
          [0.72, 0.5, 0],
          [0.72, 0, 0],
        ],
        0.035,
        paint("#b4b9bb", 0.2),
        6,
      ),
    );
  }
  m.fine = false;
}

/** Round tubs in the water with trees clipped to cubes on short stems. */
export function cubeTrees(m: Model, spots: Point[]) {
  for (const [x, z] of spots) {
    round(
      m,
      [x, -0.4, z],
      [
        [1, 0],
        [1.12, 1.7],
        [1.12, 1.95],
        [0.9, 1.95],
        [0.9, 1.8],
        [0.001, 1.8],
      ],
      PLAIN,
      16,
    );
    m.bar(
      [
        [x, 1.4, z],
        [x, 2.05, z],
      ],
      0.09,
      paint("#6a5442"),
      6,
    );
    m.box([x, 1.98, z], [1.8, 1.36, 1.8], clipped("#45662c"), 0.35);
  }
}

/** Iron grates of 2.4 metres round palms that stand free in the paving. */
export const GRATES: Point[] = [
  [843, -806],
  [842, -812],
  [851.4, -800.4],
];
export function grates(m: Model, [ox, oz]: Point) {
  for (const [x, z] of GRATES) {
    const at = (r: number) =>
      oval(r, r, 20).map(([u, v]): Point => [u + x - ox, v + z - oz]);
    m.plate({ y: LEVEL + 0.03, p: at(1.2) }, paint("#232425", 0.1));
    m.plate({ y: LEVEL + 0.045, p: at(1.05) }, paint("#4a4038", 0.1));
  }
}
