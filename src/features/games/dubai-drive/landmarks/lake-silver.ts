// Silver water columns in the small basin beside the bridge, put up in the
// autumn of 2026: trunks of polished collars from which water falls in veils.
import { lamp, type Model, metal, spray, turned, type Vec } from "./coat";
import type { Point } from "./kit";
import { groundAt, placed } from "./lake-kit";

/** Polished steel; chrome would mirror the night and turn black. */
const SILVER = metal("#a9b7c1", 1);
const VEIL = spray("#dfeaf4", 0.95);
const GLOW = lamp("#cfe4ff", 0.85);

/** Place, number of collars, and size. Places are read from night pictures. */
const COLUMNS: [number, number, number, number][] = [
  [327.5, 248.5, 5, 1.5],
  [323.5, 241, 5, 1.4],
  [331, 246.5, 5, 1.3],
  [319, 244.5, 4, 1.25],
  [318.5, 251, 4, 1.05],
];

export const SILVER_AT: Point = [325, 243];

function trunk(
  m: Model,
  [x, z, tiers, k]: [number, number, number, number],
  seed: number,
) {
  const step = 2.25 * k;
  const y0 = groundAt(x, z) - 0.3;
  for (let i = 0; i < tiers; i++) {
    const y = y0 + i * step;
    const r = (0.62 - i * 0.05) * k;
    // Each collar flares into a lip that is drawn up on one side like a petal.
    const lean = seed * 1.9 + i * 2.4;
    m.sheet(
      12,
      5,
      (u, v) => {
        const a = -u * Math.PI * 2;
        const petal = 0.5 + 0.5 * Math.cos(a - lean);
        const wide = r * (0.72 + 0.95 * v ** 2.6 * (0.55 + 0.75 * petal));
        return [
          x + Math.cos(a) * wide,
          y + v * step * (0.92 + 0.22 * petal * v),
          z + Math.sin(a) * wide,
        ];
      },
      SILVER,
    );
    m.bar(
      [
        [x, y + step * 0.86, z],
        [x, y + step * 0.92, z],
      ],
      r * 0.85,
      GLOW,
      10,
    );
    veil(m, [x, y + step * 1.02, z], r * 1.2, 1.15 * k + (tiers - i) * 0.24, i);
  }
  const top = y0 + tiers * step;
  turned(
    m,
    [x, top, z],
    [
      [0.34 * k, 0],
      [0.3 * k, 0.5],
      [0.78 * k, 1.05 * k],
    ],
    SILVER,
    10,
  );
  veil(m, [x, top + 1.05 * k, z], 0.7 * k, 2 * k, 9);
}

/** Dome of water thrown out of a collar: up, over and down in threads. */
function veil(m: Model, [x, y, z]: Vec, r: number, out: number, i: number) {
  const drop = i > 8 ? 5 : 3.2;
  const n = 15;
  for (let k = 0; k < n; k++) {
    const a = ((k + i * 0.4) / n) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    m.sheet(
      1,
      5,
      (u, v) => {
        const wide = r + out * Math.sin(Math.min(v * 1.15, 1) * (Math.PI / 2));
        const h =
          0.75 * Math.sin(Math.min(v * 4, 1) * Math.PI * 0.5) - drop * v ** 2.2;
        const e = (u - 0.5) * (0.05 + v * 0.09);
        return [x + c * wide - s * e, y + h, z + s * wide + c * e];
      },
      VEIL,
      [0.35, drop + 1],
    );
  }
}

export function silverColumns() {
  return placed(SILVER_AT, 600, (m) => {
    COLUMNS.forEach((c, i) => {
      trunk(m, c, i + 1);
    });
  });
}
