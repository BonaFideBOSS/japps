// Nakheel Mall on the trunk of the Palm: its roof is a terrace with sloping green
// wedges round two sunken circles and white shades like palm leaves. The slot of the
// monorail, the glass half domes and the blocks beside the stop belong to
// metro/palm-stops.ts. Outline mapped, roof after S02_00-01-11 (one oblique
// picture, so places on the roof are good to about five metres).
import {
  facade,
  grow,
  leaf,
  Model,
  metal,
  oval,
  paint,
  paved,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { soffit } from "./palm-coast-kit";

/** Origin of the outline in world metres. */
export const NAKHEEL: Point = [-13674, 9175];

const ring = (flat: number[]) =>
  Array.from(
    { length: flat.length / 2 },
    (_, i): Point => [flat[i * 2], flat[i * 2 + 1]],
  );
/** Middle of the monorail; x runs to Atlantis, +z to the north-east here. */
const RAIL = -23;
// Both halves of the mall beside the slot, as x and metres to the north-east.
// biome-ignore format: a table of coordinates
const EAST = ring([-136, -15, -140, 9, -74, 7, -79, 74, -27, 77, -28, 71, -19, 69, -18, 57, -7, 52, 5, 57, 5, 75, 57, 74, 85, 78, 117, 54, 138, 28, 151, -7, 120, -7, 119, -15]);
// biome-ignore format: a table of coordinates
const WEST = ring([-133, -31, 117, -31, 117, -35, 150, -35, 134, -90, 116, -122, 78, -148, 23, -154, -13, -136, -83, -126, -84, -116, -128, -113]);
const HIGH = 24.5;
/** Height of the ways into the car park, which run below the edges of both halves. */
const LOW = 4.8;
// What of the halves stands on the ground beside them.
// biome-ignore format: a table of coordinates
const EAST_FEET = [
  ring([-140, 9, -74, 7, -78.3, 64, -73.3, 63.6, -66.5, 64.1, -59.7, 65.4, -56.6, 66.5, -52.1, 71, -50.8, 75.7, -27, 77, -28, 71, -19, 69, -18, 57, -7, 52, 5, 57, 5.2, 67.8, 7.5, 71.8, 8.1, 74.9, 57, 74, 85, 78, 117, 54, 138, 28, 151, -7, 120, -7, 119, -15, -136, -15]),
  ring([-79, 74, -58.5, 75.2, -60.3, 73.3, -61.7, 72.8, -73.4, 71.3, -75.6, 71.3, -78.9, 72.4]),
];
// biome-ignore format: a table of coordinates
const WEST_FEET = [
  ring([117, -31, 117, -35, 150, -35, 146, -48.1, 142.4, -49.5, 144.2, -54.3, 134, -90, 122.6, -110, 113.8, -117.8, 104.7, -124.4, 103.4, -114.2, 101.5, -109.8, 96, -102, 84.8, -90, 78.4, -96.1, 89.1, -107.8, 93.6, -114, 94.7, -116.2, 95.2, -124.4, 96.6, -128.7, 82.7, -134.8, 68.4, -138.3, 57.3, -139.3, 35.3, -140.2, 12.7, -140.2, -7.4, -138.4, -13, -135.8, -83, -126, -84, -116, -128, -113, -133, -31]),
  ring([78, -148, 23, -154, 10.5, -148.2, 35.5, -148.4, 63.5, -147.1, 75, -145.4, 87, -141.8]),
];

export function nakheelMall() {
  const m = new Model(800);
  const wall = facade("#e9e5dc", "#54666c", {
    pane: 8.2,
    storey: 7,
    band: 0.42,
    pier: 0.24,
    depth: 0.9,
  });
  const white = paint("#dedbd3", 0.2);
  const deck = paved("#bdb7ab", 2.4, 2.4, 0.15);
  const turf = leaf("#7d9445");
  const steel = metal("#e4e7e8", 0.3);
  for (const [half, feet] of [
    [EAST, EAST_FEET],
    [WEST, WEST_FEET],
  ] as const) {
    for (const p of feet) m.solid(p, 0, LOW, wall, deck);
    soffit(m, half, LOW, white);
    m.solid(half, LOW, HIGH, wall, deck);
    m.tower(
      [
        { y: HIGH - 0.6, p: half },
        { y: HIGH - 0.4, p: grow(half, 0.9) },
        { y: HIGH + 1.1, p: grow(half, 0.9) },
        { y: HIGH + 1.12, p: grow(half, 0.2) },
        { y: HIGH, p: grow(half, 0.2) },
      ],
      white,
      null,
    );
  }
  // Wedges of turf that rise from the terrace towards one side.
  const wedge = (p: Point[], low: number, high: number, to: Point) => {
    const far = (q: Point) => q[0] * to[0] + q[1] * to[1];
    const [a, b] = [Math.min(...p.map(far)), Math.max(...p.map(far))];
    const y = (q: Point) =>
      HIGH + low + ((high - low) * (far(q) - a)) / (b - a);
    const o = p.reduce(
      (k, q) => [k[0] + q[0] / p.length, k[1] + q[1] / p.length],
      [0, 0],
    );
    const n = p.length;
    m.sheet(
      n,
      1,
      (u, v): Vec => {
        const q = p[Math.round(u * n) % n];
        return v ? [q[0], y(q), q[1]] : [o[0], y([o[0], o[1]]), o[1]];
      },
      turf,
    );
    m.sheet(
      n,
      1,
      (u, v): Vec => {
        const q = p[Math.round(u * n) % n];
        return [q[0], v ? y(q) + 0.25 : HIGH - 0.2, q[1]];
      },
      white,
    );
  };
  const at = (list: number[]) =>
    ring(list).map(([x, z]): Point => [x, z + RAIL]);
  wedge(at([150, 10, 148, 48, 92, 58, 66, 46, 66, 13]), 3.1, 7, [0.1, 0.99]);
  wedge(at([122, 67, 104, 92, 66, 96, 76, 82, 98, 62]), 1, 5.5, [0.4, 0.9]);
  wedge(
    at([150, -9, 142, -60, 97, -93, 90, -64, 64, -44, 66, -10]),
    3.1,
    8,
    [0.1, -0.99],
  );
  wedge(at([76, -118, 80, -88, 45, -82, 20, -97, 24, -122]), 1, 5.5, [0.2, -1]);
  wedge(at([46, -62, 26, -62, 8, -78, 6, -92, 20, -84]), 0.6, 3.4, [-1, 0]);
  // Sunken circles under a ring of white fascia, dark lines in their paving.
  for (const s of [-1, 1]) {
    const c: Point = [64, RAIL + s * 65];
    const disc = (r: number) =>
      oval(r, r, 32).map(([u, v]): Point => [u + c[0], v + c[1]]);
    m.tower(
      [
        { y: HIGH + 0.05, p: disc(21) },
        { y: HIGH + 4.4, p: disc(21) },
        { y: HIGH + 4.5, p: disc(17.6) },
        { y: HIGH + 3.4, p: disc(17.6) },
        { y: HIGH + 3.3, p: disc(20) },
        { y: HIGH + 0.05, p: disc(20) },
      ],
      white,
      null,
    );
    for (const [r, k] of [
      [15, 0],
      [11, 1],
      [7, 0],
    ])
      m.plate(
        { y: HIGH + 0.14 + (15 - r) * 0.03, p: disc(r) },
        paint(k ? "#d9d3c8" : "#8d877e"),
      );
  }
  // White shades cut like palm leaves, in loose groups on the terrace.
  for (const [x, z, k] of [
    [44, 40, 1],
    [30, 52, 0.8],
    [18, 38, 1],
    [6, 54, 0.9],
    [-14, 40, 1],
    [-30, 58, 0.8],
    [40, -34, 0.9],
    [4, -48, 1],
    [-12, -62, 1],
    [-26, -44, 0.8],
    [-4, -84, 1],
    [-30, -92, 0.9],
    [30, 84, 0.8],
  ]) {
    const y = HIGH;
    m.bar(
      [
        [x, y, z + RAIL],
        [x, y + 6.4 * k, z + RAIL],
      ],
      0.2,
      steel,
      5,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + x;
      const [c, d] = [Math.cos(a), Math.sin(a)];
      m.sheet(
        1,
        3,
        (u, v): Vec => {
          const r = v * 6.2 * k;
          const w = (u - 0.5) * 0.8 * Math.sin(Math.PI * (0.12 + v * 0.86));
          return [
            x + c * r - d * w,
            y + k * (6.4 + 1.5 * Math.sin(v * 2.6)),
            z + RAIL + d * r + c * w,
          ];
        },
        white,
      );
    }
  }

  const g = m.build();
  // Local x points along (-0.771, -0.637), local z to the north-east.
  g.rotation.y = Math.PI - 0.6908;
  return g;
}
