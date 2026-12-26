// The two golden horses before the Chinese restaurant of the Dubai Mall: larger
// than life, in the manner of old tomb figures, with dark red saddles.
import { type Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { shade } from "./street-kit";

const GOLD = metal("#d3a045", 0.45);
const DARK = metal("#8a6428", 0.3);
const RED = paint("#6d1f1c", 0.25);
const PLINTH = paint("#1f1f20", 0.25);

/** Rounded body along rings: middle [along, up], half width and half height. */
function limb(
  m: Model,
  rings: [along: number, up: number, wide: number, high: number][],
  look: typeof GOLD,
  across = 0,
  lean = 1,
) {
  const n = rings.length - 1;
  m.sheet(
    12,
    n * 3,
    (u, v) => {
      const s = Math.min(v * n, n - 1e-6);
      const [i, t] = [Math.floor(s), s % 1];
      const k = t * t * (3 - 2 * t);
      const [a, b] = [rings[i], rings[i + 1]];
      const at = (j: number) => a[j] + (b[j] - a[j]) * (j < 2 ? t : k);
      const w = u * Math.PI * 2;
      // The rings stand across the way from one to the next.
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const l = Math.hypot(dx, dy) || 1;
      const h = Math.sin(w) * at(3);
      return [
        across + Math.cos(w) * at(2) * lean,
        at(1) + (dx / l) * h,
        at(0) - (dy / l) * h,
      ];
    },
    look,
  );
}

/** Stands on the ground at `at` and looks to +z after a turn about y. */
export function goldenHorse(m: Model, at: Vec, turn: number, raised: boolean) {
  m.at(...at, turn, () => {
    m.box([0, 0, 0], [1.3, 0.3, 2.5], PLINTH);
    shade(m, [0, 0, 0], 1.3, 2.5, 0, { dark: 0.5 });
    m.at(0, 0.3, 0, 0, () => {
      // Barrel from the rump to the chest.
      limb(
        m,
        [
          [-1.02, 1.62, 0.04, 0.05],
          [-0.92, 1.6, 0.33, 0.38],
          [-0.55, 1.56, 0.43, 0.46],
          [0, 1.5, 0.4, 0.4],
          [0.5, 1.53, 0.42, 0.46],
          [0.82, 1.6, 0.32, 0.38],
          [0.95, 1.62, 0.04, 0.06],
        ],
        GOLD,
      );
      // Arched neck and a short, bent head.
      limb(
        m,
        [
          [0.52, 1.55, 0.28, 0.42],
          [0.78, 1.95, 0.23, 0.36],
          [0.94, 2.32, 0.18, 0.27],
          [1.02, 2.62, 0.15, 0.2],
          [1.04, 2.78, 0.05, 0.05],
        ],
        GOLD,
      );
      limb(
        m,
        [
          [0.9, 2.72, 0.06, 0.06],
          [1.04, 2.62, 0.15, 0.19],
          [1.26, 2.42, 0.13, 0.16],
          [1.42, 2.24, 0.1, 0.11],
          [1.5, 2.14, 0.03, 0.03],
        ],
        GOLD,
      );
      const legs: [number, number, number][] = [
        [-0.24, -0.68, 0],
        [0.24, -0.72, 0],
        [-0.22, 0.64, 0],
        [0.22, 0.68, raised ? 1 : 0],
      ];
      for (const [x, z, up] of legs)
        limb(
          m,
          up
            ? [
                [z, 1.4, 0.17, 0.2],
                [z + 0.38, 1.12, 0.1, 0.12],
                [z + 0.46, 0.98, 0.09, 0.1],
                [z + 0.3, 0.66, 0.06, 0.06],
                [z + 0.36, 0.5, 0.09, 0.1],
              ]
            : [
                [z, 1.4, 0.18, 0.22],
                [z + 0.05, 0.86, 0.1, 0.12],
                [z, 0.62, 0.07, 0.07],
                [z - 0.02, 0.2, 0.065, 0.07],
                [z + 0.05, 0, 0.12, 0.13],
              ],
          GOLD,
          x,
        );
      // Tied tail, ears, brushed mane.
      limb(
        m,
        [
          [-0.84, 1.74, 0.07, 0.08],
          [-1.2, 1.9, 0.1, 0.1],
          [-1.28, 1.6, 0.08, 0.1],
          [-1.22, 1.32, 0.02, 0.02],
        ],
        GOLD,
      );
      for (const s of [-1, 1])
        m.box([s * 0.09, 2.74, 0.98], [0.05, 0.2, 0.08], GOLD, 0, -0.2);
      const mane: Point[] = [
        [0.42, 2.02],
        [0.6, 2.36],
        [0.76, 2.66],
        [0.9, 2.84],
      ];
      for (const [z, y] of mane)
        m.box([0, y - 0.1, z], [0.07, 0.3, 0.26], DARK, 0, 0.55);
      // Saddle cloth and saddle.
      m.sheet(
        10,
        3,
        (u, v) => {
          const a = (u - 0.5) * 3.6;
          const r = 0.475;
          return [
            Math.sin(a) * r * 0.93,
            1.52 + Math.cos(a) * r,
            -0.42 + v * 0.72,
          ];
        },
        RED,
      );
      m.bar(
        [
          [0, 1.98, -0.4],
          [0, 1.92, -0.06],
          [0, 2.02, 0.26],
        ],
        0.13,
        RED,
        8,
      );
      // Harness with round medallions.
      m.fine = true;
      for (const [r, z, y] of [
        [0.5, 0.62, 1.55],
        [0.47, -0.62, 1.58],
      ])
        for (let i = 0; i < 9; i++) {
          const a = -2 + i * 0.5;
          m.bar(
            [
              [Math.sin(a) * r * 0.9, y + Math.cos(a) * r, z],
              [Math.sin(a) * r * 0.98, y + Math.cos(a) * r * 1.08, z],
            ],
            0.055,
            DARK,
            6,
          );
        }
      m.fine = false;
    });
  });
}
