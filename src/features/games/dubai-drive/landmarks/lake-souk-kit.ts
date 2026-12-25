// Measures, materials and small parts of Souk Al Bahar that its files share.
import {
  lamp,
  leaf,
  type Model,
  metal,
  paint,
  stone,
  turned,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { flat, GLOW, type Plane, quads } from "./lake-kit";
import type { Street } from "./street-kit";
import { type LetterLook, letters } from "./street-signs";

/** Corners of the house as mapped, the outside on the right of the way round. */
export const [S2, SE, E, N, W, SW, S]: Point[] = [
  [288.2, 283.6],
  [280.6, 261.8],
  [292, 241.6],
  [229.9, 205.9],
  [152.9, 247.9],
  [181.6, 314.8],
  [197.3, 320.6],
];
/** Floors: the quay, the terrace behind the columns, the upper terrace, roof. */
export const QUAY = 2.2;
export const FLOOR = 3.3;
export const DECK = 9.2;
export const ROOF = 21.8;
export const STOREY = 3.15;
/** How far the upper house stands behind the arcades. */
export const BACK = 6;

export const RAILS = paint("#55302f", 0.12);
export const MOSAIC = weave("#e8edf0", "#2f63a8", 0.09, 0.2);
export const STRIPES = weave("#f0f1ee", "#33417a", 0.34, 0.3);
export const CARVED = weave("#dcc292", "#b89a66", 0.3, 0.35);
export const CEILING = paint("#8a6a4c", 0.5);
export const HEDGE = leaf("#5f8a3c");
export const BLOOM = leaf("#c23a68");
export const FIELD = stone("#97897f", 0.35);
/** Rooms after dark: warm everywhere, violet in the tall opening of the portal. */
export const PURPLE = GLOW;
const BRONZE = metal("#6e4c30", 0.3);
const PANE = lamp("#f6d9a0", 1);

/**
 * Balustrade of dark timber: turned balusters under small pointed arches,
 * square posts with flat balls. `points` follow the floor.
 */
export function timberRail(m: Model, points: Vec[], high = 1.1) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (l < 0.2) continue;
    const turn = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
    const n = Math.max(Math.round(l / 2.1), 1);
    const p = (s: number, h: number): Vec => {
      const t = s / l;
      return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t + h,
        a[2] + (b[2] - a[2]) * t,
      ];
    };
    m.bar([p(0, high), p(l, high)], 0.055, RAILS, 5);
    m.bar([p(0, 0.12), p(l, 0.12)], 0.04, RAILS, 4);
    for (let k = 0; k <= n; k++) {
      const s = (l * k) / n;
      if (k < n || i === points.length - 1) {
        m.box(p(s, 0), [0.13, high + 0.1, 0.13], RAILS, turn);
        m.fine = true;
        turned(
          m,
          p(s, high + 0.1),
          [
            [0.05, 0],
            [0.1, 0.06],
            [0.09, 0.13],
            [0, 0.16],
          ],
          RAILS,
          8,
        );
        m.fine = false;
      }
      if (k === n) break;
      m.fine = true;
      const [u0, u1] = [s + 0.07, s + l / n - 0.07];
      const count = Math.round((u1 - u0) / 0.17);
      const step = (u1 - u0) / count;
      const corners: Vec[] = [];
      for (let j = 0; j < count; j++) {
        const c = u0 + (j + 0.5) * step;
        // Slim above and below, thicker in the middle: two crossed kites.
        const w = 0.028;
        corners.push(
          p(c - 0.012, 0.12),
          p(c + 0.012, 0.12),
          p(c + w, 0.5),
          p(c - w, 0.5),
        );
        corners.push(
          p(c - w, 0.5),
          p(c + w, 0.5),
          p(c + 0.012, 0.88),
          p(c - 0.012, 0.88),
        );
        // Heads that lean together to small arches under the rail.
        for (const e of [-1, 1])
          corners.push(
            p(c - 0.012, 0.86),
            p(c + 0.012, 0.86),
            p(c + (e * step) / 2 + 0.012, high - 0.03),
            p(c + (e * step) / 2 - 0.012, high - 0.03),
          );
      }
      quads(
        m,
        corners,
        corners.map((): Point => [0, 0]),
        RAILS,
      );
      m.fine = false;
    }
  }
}

/** Six-sided lantern of the arcades on a chain `drop` metres long. */
export function hexLantern(m: Model, [x, y, z]: Vec, drop: number) {
  turned(
    m,
    [x, y - 0.35, z],
    [
      [0, 0],
      [0.1, 0.08],
      [0.16, 0.16],
    ],
    BRONZE,
    6,
  );
  turned(
    m,
    [x, y - 0.19, z],
    [
      [0.16, 0],
      [0.2, 0.34],
    ],
    PANE,
    6,
  );
  turned(
    m,
    [x, y + 0.15, z],
    [
      [0.23, 0],
      [0.1, 0.16],
      [0.02, 0.28],
    ],
    BRONZE,
    6,
  );
  m.bar(
    [
      [x, y + 0.4, z],
      [x, y + 0.4 + drop, z],
    ],
    0.012,
    BRONZE,
    3,
  );
}

/** Board that fills the head of an arch, half round or pointed, with words. */
export function archBoard(
  m: Street,
  f: Plane,
  [u, y, d]: Vec,
  half: number,
  { words, ground, look }: { words: string; ground: string; look?: LetterLook },
) {
  const n = 10;
  const list = Array.from({ length: n + 1 }, (_, i): Vec => {
    const a = Math.PI * (1 - i / n);
    const h = Math.sin(a) * half * 1.02;
    return f.at(u + Math.cos(a) * half, y + h, d);
  }).reverse();
  flat(m, list, paint(ground, 0.4));
  letters(m, words, f.at(u, y + half * 0.38, d + 0.02), f.turn, {
    high: 0.4,
    color: "#f6f2ea",
    light: "front",
    ...look,
  });
}
