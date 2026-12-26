// Small lamps and handrails of the terraces below the Burj Khalifa. A dark post
// stands in every hedge each 2.8 m, as high as a knee, along the uppermost one as
// high as a hip; at night they are rows of white points along the black pools.
import { terraceAt } from "../terraces";
import { lamp, type Model, metal, turned, type Vec } from "./coat";
import { HEDGES } from "./khalifa-garden-ground";
import { Guide } from "./khalifa-garden-lines";
import { PLUMERIAS } from "./khalifa-garden-plants";
import { spark } from "./khalifa-garden-skin";
import type { Point } from "./kit";
import { groundAt } from "./lake-ground";
import { quads } from "./lake-kit";
import { near, pool, type Street } from "./street-kit";

const POST = metal("#2f3a38", 0.05);
const HEAD = lamp("#fff1d6", 1.6);
const STEEL = metal("#8f9496", 0.12);
const WHITE = spark("#fff1d6", 0.5);
const SPOT = spark("#ffe9b8", 0.9);

/** A point of light that is seen from everywhere, however far away. */
function point(m: Model, [x, y, z]: Vec, strong = false) {
  const r = 0.3;
  const at: Point[] = [
    [-r, -r],
    [r, -r],
    [r, r],
    [-r, r],
  ];
  quads(
    m,
    [
      ...at.map(([u, v]): Vec => [x + u, y + v, z]),
      ...at.map(([u, v]): Vec => [x, y + v, z + u]),
      ...at.map(([u, v]): Vec => [x + u, y, z + v]),
    ],
    [...at, ...at, ...at],
    strong ? SPOT : WHITE,
  );
}

/** Where the lamps of the terraces stand, and how high. */
function places(): [x: number, z: number, high: number][] {
  const list: [number, number, number][] = [];
  for (const [name, [side, high]] of Object.entries(ROWS)) {
    const line = new Guide(HEDGES[name as keyof typeof HEDGES]);
    const n = Math.round(line.l / 2.8);
    for (let i = 0; i < n; i++)
      list.push([...line.at(((i + 0.5) / n) * line.l, side), high]);
  }
  const row = new Guide(FLOWERS);
  for (let u = 0.6; u < row.l; u += 2.85) list.push([...row.at(u), 0.62]);
  const edge = new Guide(LAWNS);
  for (let u = 0.6; u < edge.l; u += 2.85) list.push([...edge.at(u), 0.2]);
  return list;
}

/** All of it that shines by night, apart since none of it may throw a shadow. */
export function sparks(m: Model) {
  for (const [x, z, high] of places()) {
    const y = terraceAt(x, z);
    if (y !== null) point(m, [x, y + high - 0.03, z]);
  }
  for (const [x, z] of PLUMERIAS) {
    const y = terraceAt(x, z) ?? groundAt(x, z);
    for (const a of [0.6, 2.9])
      point(
        m,
        [x + Math.sin(a) * 0.55, y + 0.13, z + Math.cos(a) * 0.55],
        true,
      );
  }
}

function light(m: Street, x: number, z: number, high: number) {
  const y = terraceAt(x, z);
  if (y === null) return;
  const top = y + high;
  // From afar only the point of light counts.
  m.blade([x, top - 0.05, z], high > 0.3 ? 0.07 : 0.045, 0.04, x + z, HEAD);
  pool(m, [x, y, z], 4, "#fff0d6", 0.42);
  near(m, () => {
    m.bar(
      [
        [x, y - 0.05, z],
        [x, top - 0.05, z],
      ],
      high > 0.6 ? 0.017 : high > 0.3 ? 0.026 : 0.015,
      POST,
      7,
    );
    turned(
      m,
      [x, top - 0.012, z],
      [
        [0.02, 0],
        [high > 0.3 ? 0.058 : 0.034, 0.004],
        [high > 0.3 ? 0.058 : 0.034, 0.018],
        [0, 0.024],
      ],
      POST,
      10,
    );
  });
}

/** Lamps stand on this side of each hedge, and so high. */
const ROWS: Record<keyof typeof HEDGES, [side: number, high: number]> = {
  X: [0.36, 0.95],
  C: [0.36, 0.56],
  B: [0.36, 0.56],
  D: [0.36, 0.5],
  A2: [-0.36, 0.56],
};
/** Along the flowers beside the second pool. */
// biome-ignore format: a list of places
const FLOWERS: Point[] = [[63.3, 61.8], [59.1, 65.7], [54.8, 69.4], [50.4, 73.1], [45.9, 76.7], [41.3, 80.1], [36.6, 83.4], [31.8, 86.6], [27, 89.6], [22.1, 92.6], [19.6, 94]];
/** Along the upper edge of the lawns, beside the setts. */
// biome-ignore format: a list of places
const LAWNS: Point[] = [[12.4, 73.1], [18.4, 73.1], [24.4, 73.1], [30.4, 73], [36, 72.1], [41.6, 71.4], [47, 70.1], [52, 68.4]];

export function lamps(m: Street) {
  for (const [x, z, high] of places()) light(m, x, z, high);
}

/**
 * A handrail over a flight of steps: from its upper post down to the lower one,
 * bent level at both ends.
 */
function rail(m: Model, from: Point, to: Point, [y0, y1]: Point) {
  const l = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [tx, tz] = [(to[0] - from[0]) / l, (to[1] - from[1]) / l];
  const p = (u: number, y: number): Vec => [
    from[0] + tx * u,
    y,
    from[1] + tz * u,
  ];
  m.bar(
    [p(0, y0 + 0.92), p(0.32, y0 + 0.92), p(l, y1 + 0.92)],
    0.021,
    STEEL,
    7,
  );
  for (const [u, foot, top] of [
    [0.04, y0, y0 + 0.92],
    [l - 0.04, y1, y1 + 0.92],
  ])
    m.bar([p(u, foot - 0.05), p(u, top)], 0.021, STEEL, 7);
}
export function rails(m: Street) {
  near(m, () => {
    // On the steps beside the walk; further south the flight is longer.
    // biome-ignore format: a list of places
    const list: [Point, Point, Point][] = [
      [[12.7, 100.9], [14.5, 100.1], [4.65, 3.86]],
      [[16.1, 109.4], [18.6, 108.4], [4.65, 3.6]],
      [[19.2, 121.6], [22.6, 120.6], [4.65, 3.1]],
      [[20.8, 137], [25.4, 136.2], [4.65, 2.7]],
      [[21.7, 146], [27.2, 145.3], [4.65, 2.3]],
      [[12.4, 94.6], [13.6, 95.6], [4.65, 4.08]],
    ];
    for (const [a, b, y] of list) rail(m, a, b, y);
  });
}
