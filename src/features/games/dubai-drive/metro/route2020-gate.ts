// The entrance buildings beside the elevated stations of Route 2020: a glass
// box in steel fins under a golden skin. At each end the skin comes down to
// the ground on one side and hooks over the other, turned by half a turn from
// one end to the next. Measured from photographs of Al Furjan.

import * as THREE from "three";
import {
  finned,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  panels,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";

export const GOLD = panels("#a88b55", 2.6, 1.35, 0, 0.55);
export const SOFFIT = panels("#786141", 2.6, 1.7, 0, 0.75);
export const RIM = metal("#a68a56", 0.5);
export const STEEL = metal("#858c8f", 0.25);
export const PALE = paint("#c9c3b6", 0.2);
const FINS = finned("#535d61", "#121e23", 3, 0.5);
const CLEAR = finned("#6b797d", "#1f3337", 3, 1.65);
const DARK = paint("#1b2225");
const BLADE = paint("#707a7d");
const VENT = louvres("#8d8f8c", 3, 0.2);
const BOARD = paint("#16204a", 0.8);
const LETTERS = lamp("#eef1f6", 1);

/** Smooth curve through [x, y] pairs in rising x, flat beyond both ends. */
export function through(points: Point[]) {
  const n = points.length - 1;
  const slope = (k: number) => {
    const [a, b] = [points[Math.max(k - 1, 0)], points[Math.min(k + 1, n)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  return (x: number) => {
    if (x <= points[0][0]) return points[0][1];
    if (x >= points[n][0]) return points[n][1];
    let i = 1;
    while (points[i][0] < x) i++;
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
    const w = x1 - x0;
    const t = (x - x0) / w;
    const [t2, t3] = [t * t, t * t * t];
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * w * slope(i - 1) +
      (3 * t2 - 2 * t3) * y1 +
      (t3 - t2) * w * slope(i)
    );
  };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number) => Math.min(Math.max(t, 0), 1);

/** Where the sides end and the curve into the roof begins. */
const HEM = 15.9;
/** Metres the golden side leans out past the end of the glass, by height. */
const lean = through([
  [0, 0.1],
  [1.6, 0.9],
  [3.6, 1.7],
  [7.5, 2.4],
  [13.5, 2.9],
  [HEM, 3.4],
]);
/** Where the golden side stops, for a building 42 m long, by height. */
const slant = through([
  [0, -13],
  [0.9, -11.9],
  [3.2, -9.7],
  [6, -7.4],
  [9.5, -4],
  [13, 0.4],
  [14.8, 4],
  [HEM, 9.5],
]);

export interface Gate {
  /** Middle along and to the right of the track, and the turn against it. */
  at: [number, number, number];
  length: number;
  width: number;
  /** Side (+z or -z) on which the skin reaches the ground at the -x end. */
  gold: 1 | -1;
  /** Side that faces the hall. */
  front: 1 | -1;
  /** Ends (+1 or -1) with planters and trees in front of them. */
  yard: number[];
  /** Bicycle stands under canopies. */
  racks?: boolean;
}

/** Everything of one building; y = 0 is the ground, x runs along it. */
export function gate(m: Model, { at, length, width, gold, front }: Gate) {
  const half = length / 2;
  const w = width / 2;
  const k = length / 42;
  const roof = (x: number) => {
    const t = clamp((Math.abs(x) - half * 0.55) / (half * 0.62));
    return 17.5 + 0.95 * t * t * (3 - 2 * t);
  };
  /** Across the building at x: up one side, over the roof, down the other. */
  const ring = (x: number): Point[] => {
    const top = roof(x);
    const t = clamp(x / half / 2 + 0.5);
    const [a, b] = [mix(1.9, 3.7, t), mix(3.7, 1.9, t)];
    const arc = (r: number, s: number) =>
      [0, 0.2, 0.4, 0.6, 0.8, 1].map((q): Point => {
        const e = (q * Math.PI) / 2;
        const h = Math.min(r * 0.9, top - HEM);
        return [s * (w - r + r * Math.cos(e)), top - h + h * Math.sin(e)];
      });
    return [
      [w, HEM],
      ...arc(a, 1),
      [(b - a) / 2, top + 0.05],
      ...arc(b, -1).reverse(),
      [-w, HEM],
    ];
  };
  const rows = ring(0).length - 1;
  /** Reach of the lip beyond the glass on the skin at height y. */
  const lip = (y: number, x: number) =>
    y <= HEM ? lean(y) : mix(3.4, 4.7, clamp((y - HEM) / (roof(x) - HEM)));
  const skin = (u: number, j: number): Vec => {
    let x = (u * 2 - 1) * (half + 4);
    let q = ring(x)[j];
    for (let i = 0; i < 3; i++) {
      x = (u * 2 - 1) * (half + lip(q[1], half));
      q = ring(x)[j];
    }
    return [x, q[1], q[0]];
  };

  m.at(at[0], 0, at[1], at[2], () => {
    // The glass box: clear at street level, close fins above.
    const body = (y0: number, y1: number, inset: number, finish = FINS) => {
      for (const s of [1, -1]) {
        m.sheet(
          1,
          1,
          (u, v) => [
            s * (u - 0.5) * (length - inset * 2),
            mix(y0, y1, v),
            s * (w - inset),
          ],
          finish,
        );
        m.sheet(
          1,
          1,
          (u, v) => [
            s * (half - inset),
            mix(y0, y1, v),
            s * (0.5 - u) * (width - inset * 2),
          ],
          finish,
        );
      }
    };
    body(0.9, 7.2, 0.55, CLEAR);
    body(7.2, 17, 0.5);
    m.sheet(
      28,
      rows,
      (u, v) => {
        const [x, y, z] = skin(u, Math.round(v * rows));
        return [x, y, z * gold];
      },
      GOLD,
      [length + 9, width + 4],
    );
    for (const turn of [1, -1]) {
      // One end of the skin; the other is the same after half a turn.
      const put = ([x, y, z]: Vec): Vec => [x * turn, y, z * turn * gold];
      const edge = (y: number) => -half - lean(y);
      m.sheet(
        9,
        14,
        (u, v) => {
          const y = v * HEM;
          return put([mix(edge(y), slant(y) * k, u), y, w]);
        },
        GOLD,
      );
      // Its inner face and the soffit that opens towards the lip.
      m.sheet(
        2,
        8,
        (u, v) => {
          const y = v * HEM;
          return put([mix(-half + 1.5, edge(y), u), y, w - 0.45]);
        },
        SOFFIT,
      );
      m.sheet(
        4,
        rows,
        (u, v) => {
          const j = Math.round(v * rows);
          const [x, y, z] = skin(0, j);
          const e = Math.sin((u * Math.PI) / 2);
          const low = Math.min(y - 0.35, 16.3);
          return put([
            mix(-half + 0.8, x, u),
            mix(low, y - 0.35, e),
            z * mix(0.9, 0.95, u),
          ]);
        },
        SOFFIT,
        [6, width + 5],
      );
      // The rolled edge: up from the ground, over the roof, round the hook
      // and down the slanting opening on the other side.
      const rim: Vec[] = [];
      for (const y of [0, 1.6, 3.6, 7.5, 12, HEM]) rim.push([edge(y), y, w]);
      for (let j = 1; j < rows; j++) rim.push(skin(0, j));
      for (const x of [half + 3.4, half + 1.6, half - 2, half * 0.72])
        rim.push([-x, HEM, -w]);
      for (const y of [15.4, 14.6, 13, 11, 8.5, 6, 3.5, 1.6, 0.6, 0])
        rim.push([-slant(y) * k, y, -w]);
      m.bar(
        rim.map(([x, y, z]) => put([x, y, z + (z > 0 ? -0.2 : 0.2)])),
        0.27,
        RIM,
        5,
      );
      // The rounded window in the golden side.
      const pane = rounded(
        [
          [-half * 0.86, 14.2],
          [-half * 0.86, 7.3],
          [-half * 0.6, 7.3],
          [-half * 0.36, 12.2],
          [-half * 0.35, 14.2],
        ],
        [1.3, 1.5, 1.7, 1.6, 0.9],
      );
      const away = turn * gold;
      const flat = new THREE.ShapeGeometry(
        new THREE.Shape(
          pane.map(([x, y]) => new THREE.Vector2(x * turn * away, y)),
        ),
      ).translate(0, 0, w + 0.05);
      if (away < 0) flat.rotateY(Math.PI);
      m.add(flat, FINS);
      m.fine = true;
      m.bar(
        [...pane, pane[0]].map(([x, y]) => put([x, y, w + 0.08])),
        0.2,
        RIM,
        5,
      );
      // Doors, a vent above them and steps down to the street.
      const door = -turn * (half - 0.45);
      m.box([door, 0.95, 0], [0.2, 2.5, 4.4], DARK);
      m.box([door - turn * 0.1, 3.45, 0], [0.2, 0.16, 4.8], STEEL);
      m.box([door, 6.1, -turn * gold * 2.6], [0.24, 1, 2.6], VENT);
      for (let i = 0; i < 5; i++)
        m.box(
          [-turn * (half + 2.2 + i * 0.36), -0.4, 0],
          [0.4, 1.15 - i * 0.19, 6.4],
          PALE,
        );
      m.fine = false;
    }
    // Terrace, wider towards the hall, where the main doors are.
    m.box([0, -0.5, front * 1.2], [length + 4.4, 1.42, width + 3.2], PALE);
    const face = front * (w - 0.5);
    const dx = gold * front * half * 0.32;
    m.box([dx, 0.95, face], [4.8, 2.6, 0.24], DARK);
    m.box([dx, 3.65, face + front * 0.35], [5.2, 0.62, 0.3], BOARD);

    m.fine = true;
    for (const s of [-1.5, -0.4, 0.9])
      m.box(
        [dx + s, 3.86, face + front * 0.52],
        [s < 0 ? 0.7 : 1.3, 0.2, 0.03],
        LETTERS,
      );
    for (const s of [-1.2, 0, 1.2])
      m.box([dx + s, 0.95, face + front * 0.14], [0.07, 2.5, 0.05], STEEL);
    // Projecting fins on the four sides, thin plates of steel.
    for (let i = 0; i < 20; i++) {
      const y = 7.3 + i * 0.48;
      for (const s of [1, -1]) {
        plate(m, y, -half - 0.05, half + 0.05, s * (w - 0.5), s * (w - 0.08));
        plate(m, y, s * (half - 0.5), s * (half + 0.12), -w + 0.1, w - 0.1);
      }
    }
    for (const y of [2.55, 4.2, 5.85])
      for (const s of [1, -1]) {
        plate(m, y, -half + 0.4, half - 0.4, s * (w - 0.55), s * (w - 0.3));
        plate(m, y, s * (half - 0.6), s * (half - 0.35), 0.6 - w, w - 0.6);
      }
    // Handrails along the terrace and beside the steps.
    const out = front * (w + 2.6);
    const rail = (a: Vec, b: Vec) => {
      const n = Math.max(Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2));
      for (const h of [0.55, 1.05])
        m.bar(
          [
            [a[0], a[1] + h, a[2]],
            [b[0], b[1] + h, b[2]],
          ],
          0.035,
          STEEL,
          4,
        );
      for (let i = 0; i <= n; i++)
        m.blade(
          [
            mix(a[0], b[0], i / n),
            mix(a[1], b[1], i / n),
            mix(a[2], b[2], i / n),
          ],
          0.07,
          1.05,
          0,
          STEEL,
        );
    };
    const y = 0.92;
    rail([-half - 1.8, y, out], [half + 1.8, y, out]);
    for (const s of [1, -1])
      for (const z of [3.3, -3.3])
        rail([s * (half + 2), y, z], [s * (half + 4.1), 0, z]);
    m.fine = false;
  });
}

/** A horizontal sheet between two corners. */
function plate(
  m: Model,
  y: number,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
) {
  m.sheet(1, 1, (u, v) => [mix(x0, x1, u), y, mix(z0, z1, v)], BLADE);
}

/** Corner points with each corner rounded by its own radius. */
export function rounded(p: Point[], radii: number[], steps = 4): Point[] {
  return p.flatMap((b, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const c = p[(i + 1) % p.length];
    const toward = (q: Point): Point => {
      const l = Math.hypot(q[0] - b[0], q[1] - b[1]);
      const r = Math.min(radii[i] / l, 0.5);
      return [mix(b[0], q[0], r), mix(b[1], q[1], r)];
    };
    const [s, e] = [toward(a), toward(c)];
    return Array.from({ length: steps + 1 }, (_, j): Point => {
      const t = j / steps;
      const v = 1 - t;
      return [
        v * v * s[0] + 2 * v * t * b[0] + t * t * e[0],
        v * v * s[1] + 2 * v * t * b[1] + t * t * e[1],
      ];
    });
  });
}
