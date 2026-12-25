// The two low houses at the foot of the Burj Khalifa: offices behind level
// blades of metal to the right of the tower, seen from the lake, and to its left
// a sickle-shaped house with rows of slanting fins under broad slatted eaves.
import {
  facade,
  finned,
  louvres,
  type Model,
  metal,
  paint,
  paved,
} from "./coat";
import type { Point } from "./kit";
import { between, curtain, groundAt, placedRich } from "./lake-kit";
import { flags } from "./marina-walk-skin";
import { grow } from "./solid";

const GLASS = facade("#6d716f", "#33474f", {
  pane: 1.5,
  storey: 2.6,
  band: 0.05,
  pier: 0.04,
  depth: 0.06,
});
const BLADE = metal("#948b80", 0.12);
const PALE = metal("#cbc4b9", 0.14);
const FINS = finned("#cdc6bb", "#4d5a5e", 0.42, 3.4);
const SLATS = louvres("#c2bbb0", 9, 0.3, 0.2);
const STONE = paint("#5b5149", 0.2);
const ROOF = paved("#a39c91", 1.2, 1.2, 0.15);
const STEPS = flags("#b7a59b", "#8f7f77", 1.4, 0.4, 0.35);

/** Closed line of the plan with a point every few metres. */
function dense(ring: Point[], step = 6): Point[] {
  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = Math.max(
      Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step),
      1,
    );
    return Array.from(
      { length: n },
      (_, k): Point => [
        a[0] + ((b[0] - a[0]) * k) / n,
        a[1] + ((b[1] - a[1]) * k) / n,
      ],
    );
  });
}
/** Wall round the plan whose outside is seen. */
function round(
  m: Model,
  ring: Point[],
  y0: number | ((i: number) => number),
  y1: number | ((i: number) => number),
  look: typeof GLASS,
) {
  curtain(m, [...ring, ring[0]], y0, y1, look);
}
/** Ring-shaped slab between two outlines of the same number of corners. */
function ledge(
  m: Model,
  inner: Point[],
  outer: Point[],
  [y, thick]: Point,
  look: typeof GLASS,
) {
  const [a, b] = [inner, outer].map((r) => [...r, r[0]]);
  between(m, a, b, y + thick, look);
  between(m, a, b, y, look, true);
  round(m, outer, y, y + thick, look);
}

/** Makes the outline run so that its outside lies on the right. */
function facing(ring: Point[]) {
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    area += x * v - u * z;
  });
  return area > 0 ? [...ring].reverse() : ring;
}

/** Seven storeys behind blades; the roof rises to a sharp corner by the lake. */
const BLADES_AT: Point = [73, 6];
export const bladeOffices = () =>
  placedRich(BLADES_AT, 260, (m) => {
    const ring = dense(
      facing([
        [78.1, 24.5],
        [84, 38],
        [83.4, 24],
        [82.3, 16],
        [80.7, 8.2],
        [78.3, 0.5],
        [75.2, -6.9],
        [71.3, -13.9],
        [66.6, -20.5],
        [59.5, 5],
        [66.3, 10.9],
        [72.5, 17.5],
      ]),
    );
    const top = ([, z]: Point) => 33.4 + ((z + 20) / 58) * 6.4;
    const body = grow(ring, -0.9);
    const foot = groundAt(...BLADES_AT) - 0.4;
    round(m, body, foot, (i) => top(body[i % body.length]) - 0.6, GLASS);
    const storey = 5;
    for (let k = 0; k < 7; k++)
      for (let b = 0; b < 5; b++) {
        const y = 4.6 + k * storey + b * 0.82;
        if (y > 33) break;
        m.fine = b % 2 === 1;
        ledge(m, body, ring, [y, 0.12], BLADE);
        m.fine = false;
      }
    // Louvred parapet that climbs with the roof.
    round(m, ring, 33.2, (i) => top(ring[i % ring.length]), SLATS);
    round(
      m,
      [...ring].reverse(),
      33.2,
      (i) => {
        const r = [...ring].reverse();
        return top(r[i % r.length]);
      },
      SLATS,
    );
    m.plate({ y: 33.3, p: body }, ROOF);
    m.bar(
      [
        [72, 33, 4],
        [72, 38.6, 4],
      ],
      4.2,
      PALE,
      20,
    );
  });

/** Five storeys in the shape of a sickle, its hollow side to the tower. */
const SICKLE_AT: Point = [-30, 108];
export const sickleHouse = () =>
  placedRich(SICKLE_AT, 260, (m) => {
    const ring = dense(
      facing([
        [-14.2, 124.1],
        [3.5, 122.2],
        [-2.8, 114.8],
        [-8.8, 106.3],
        [-13.6, 98],
        [-17.5, 89.9],
        [-23.5, 93],
        [-27.5, 80.7],
        [-31.4, 86.6],
        [-29.1, 95.8],
        [-37.1, 99],
        [-49.6, 101.9],
        [-64.7, 105.4],
        [-80.9, 107.2],
        [-66.8, 113.6],
        [-51.4, 118.8],
        [-33.1, 122.7],
      ]),
    );
    const g = groundAt(...SICKLE_AT);
    const body = grow(ring, -0.8);
    const out = grow(ring, 1.6);
    round(m, body, g - 0.4, g + 4.2, STONE);
    for (let k = 0; k < 5; k++) {
      const y = g + 4.2 + k * 4.2;
      ledge(m, body, out, [y, 0.28], PALE);
      if (k === 4) break;
      round(m, body, y + 0.28, y + 4.2, GLASS);
      round(m, grow(ring, 0.35), y + 0.5, y + 3.7, FINS);
    }
    const high = g + 21.3;
    m.plate({ y: high, p: ring }, ROOF);
    // Wide low steps down to the garden on the side of the lake.
    for (let k = 0; k < 8; k++) {
      const wide = 34 + k * 1.4;
      const [x, z] = [-32 + k * 0.05, 125.4 + k * 0.62];
      m.box([x, g - 0.6, z], [wide, 1.9 - k * 0.16, 0.66], STEPS, -0.16);
    }
  });

export const burjOffices: [
  string,
  () => ReturnType<typeof bladeOffices>,
  Point,
][] = [
  ["Offices behind blades at the Burj Khalifa", bladeOffices, BLADES_AT],
  ["Sickle-shaped house at the Burj Khalifa", sickleHouse, SICKLE_AT],
];
