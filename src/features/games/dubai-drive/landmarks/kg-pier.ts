// Columns of the bridges by the southern entrance of the Marina: pale concrete
// that opens upwards, with ribs on its broad sides which run together to a V and
// go down as one bundle. After photographs from the street, December 2026.
import { paint, type Vec } from "./coat";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { near, type Street } from "./street-kit";

export const CONCRETE = paint("#cdc0a6", 0.12);
export const SHADE = paint("#b3a68d", 0.12);
/** Grooves show only by their shade. */
const GROOVE = paint("#a69a81", 0.08);

export interface Pier {
  /** Height, and how far it reaches to both sides there, from the foot up. */
  shape: [number, number, number][];
  /** Metres along the road. */
  deep: number;
  /** Where the ribs stand on top: the innermost, and from one to the next. */
  ribs: Point;
  /** How far the middle of the ribs lies beside the axis. */
  aside?: number;
  /** A small V in place of the bundle: the part of the height that it takes. */
  vee?: number;
  /** Height of a darker collar between the column and the girder. */
  collar?: number;
}

/** A column at a place of the plan; `turn` lays its width along local x. */
export function pier(
  m: Street,
  [x, z]: Point,
  turn: number,
  { shape, deep, ribs: [first, step], aside = 0, vee, collar }: Pier,
) {
  const n = shape.length - 1;
  const row = (v: number) => shape[Math.round(v * n)];
  const d = deep / 2;
  m.at(x, 0, z, turn, () => {
    for (const side of [1, -1]) {
      m.sheet(
        1,
        n,
        (u, v) => {
          const [y, l, r] = row(v);
          return [side > 0 ? l + (r - l) * u : r + (l - r) * u, y, d * side];
        },
        CONCRETE,
      );
      m.sheet(
        1,
        n,
        (u, v) => {
          const [y, l, r] = row(v);
          return [side > 0 ? r : l, y, (0.5 - u) * deep * side];
        },
        CONCRETE,
      );
    }
    if (collar) {
      const [y, l, r] = shape[n];
      const block = (h: number, tall: number, by: number, hex: string) =>
        m.box(
          [(l + r) / 2, h, 0],
          [r - l - by, tall, deep - by],
          paint(hex, 0.12),
        );
      block(y, 0.16, -0.06, "#c3b596");
      block(y + 0.16, collar - 0.16, 0.24, "#8d7c5e");
    }
    // A groove down the narrow sides.
    m.fine = true;
    for (const side of [1, -1])
      m.sheet(
        1,
        n,
        (u, v): Vec => {
          const [y, l, r] = row(v);
          return [
            (side > 0 ? r : l) + 0.012 * side,
            y,
            (0.56 - u * 0.12) * side - 0.08 * deep * side,
          ];
        },
        GROOVE,
      );
    m.fine = false;
    near(m, () => {
      const [low, top] = [shape[1][0], shape[n][0] - 0.12];
      if (vee) {
        const h = (shape[n][0] - Math.max(low, 0)) * (vee / 0.62);
        for (const side of [1, -1])
          for (const e of [-1, 1])
            for (const k of count(0, 2))
              m.sheet(
                1,
                1,
                (u, v): Vec => [
                  aside +
                    e * (0.03 + (first + k * step) * v) +
                    (u - 0.5) * 0.08 * side,
                  top - 0.14 - h * (1 - k * 0.13) * (1 - v),
                  (d + 0.015) * side,
                ],
                GROOVE,
              );
        return;
      }
      const open = (y: number) => Math.max((y - low) / (top - low), 0) ** 1.7;
      for (const side of [1, -1]) {
        const groove = (at: (t: number) => Point, rows: number) =>
          m.sheet(
            1,
            rows,
            (u, v): Vec => {
              const [q, y] = at(v);
              return [q + (u - 0.5) * 0.09 * side, y, (d + 0.015) * side];
            },
            GROOVE,
          );
        for (const e of [-1, 1])
          for (const k of count(0, 3))
            groove((t) => {
              const y = 0.4 + (top - 0.4) * t;
              const foot = 0.12 + k * 0.2;
              return [
                aside + e * (foot + (first + k * step - foot) * open(y)),
                y,
              ];
            }, 9);
        // An outlined triangle on its point between them.
        const w = first * 0.55;
        const h = Math.min(1.5, (top - low) * 0.3);
        for (const e of [-1, 1])
          groove((t) => [aside + e * w * t, top - 0.25 - h * (1 - t)], 1);
        m.sheet(
          1,
          1,
          (u, v): Vec => [
            aside + (u - 0.5) * 2 * w * side,
            top - 0.3 + v * 0.09,
            (d + 0.016) * side,
          ],
          GROOVE,
        );
      }
    });
  });
}
