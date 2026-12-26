// What the lake side of the Dubai Mall is made of: its colours, boards in white
// frames, canopies, glass rails, parasols and plants on the terraces.

import { shop } from "./blue-skin";
import {
  facade,
  finned,
  lamp,
  leaf,
  type Model,
  metal,
  paint,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  flat,
  halo,
  type Plane,
  panel,
  pool,
  quads,
  shine,
  slab,
  type Way,
} from "./lake-kit";
import { clipped, flags } from "./marina-walk-skin";

/** Sandstone with a fine woven dent, as on both fronts. */
export const OCHRE = flags("#daa26c", "#b98a58", 0.13, 0.1, 0.1);
/** Smooth stone of the same colour: copings, piers and edges. */
export const EVEN = paint("#daa26c", 0.16);
export const PALE = paint("#e6bb84", 0.22);
/** Light grey metal round every opening, and its canopies. */
export const GREY = metal("#b9bfc3", 0.2);
export const DIM = metal("#8d9498", 0.15);
export const SHADE = paint("#5f676b", 0.2);
/** Pale green-grey panels below the glass rails. */
export const MINT = metal("#b5c7c4", 0.2);
export const RIM = metal("#d3d8da", 0.3);
export const RAIL = finned("#a9bab8", "#87a09d", 1.5, 1.12);
export const BLACK = paint("#45454b", 0.1);
export const WHITE = lamp("#e6e7e8", 0.55);
export const GREEN = clipped("#5d7f36");
export const BUSH = leaf("#5f8038");
const POLE = metal("#6d6a66");
/** Rooms behind glass on the upper floors: dark by day, some lit at night. */
export const PANES = facade("#3b4648", "#2c6f77", {
  pane: 1.6,
  storey: 2.2,
  band: 0.03,
  pier: 0.05,
  depth: 0.05,
});

/** A shop window or room with something in it, from u0 to u1. By day it lies in
 * the shade, so little light must do. */
export const room = (
  m: Model,
  f: Plane,
  [u0, u1, y0, y1]: number[],
  d: number,
  seed: number,
  light = "#ffd9a4",
  glow = 0.34,
) =>
  quads(
    m,
    [f.at(u0, y0, d), f.at(u1, y0, d), f.at(u1, y1, d), f.at(u0, y1, d)],
    [
      [0, 0],
      [u1 - u0, 0],
      [u1 - u0, y1 - y0],
      [0, y1 - y0],
    ],
    shop("#33383a", light, 1.7, y1 - y0, seed, glow),
  );

/** Wall from u0 to u1 with one square opening left out of it. */
export function around(
  m: Model,
  f: Plane,
  [u0, u1, y0, y1]: number[],
  [a, b, c, e]: number[],
  d: number,
  look = OCHRE,
) {
  if (a > u0) panel(m, f, [u0, a, y0, y1], d, look);
  if (b < u1) panel(m, f, [b, u1, y0, y1], d, look);
  if (e < y1) panel(m, f, [a, b, e, y1], d, look);
  if (c > y0) panel(m, f, [a, b, y0, c], d, look);
}

/**
 * Light metal lining of an opening, `w` wide, from its face at `d` back to
 * `deep`. Open at the foot if the opening stands on the ground.
 */
export function lining(
  m: Model,
  f: Plane,
  [u0, u1, y0, y1]: number[],
  w: number,
  d: number,
  deep: number,
  open = true,
) {
  slab(m, f, [u0, u0 + w, y0, y1, deep, d], GREY);
  slab(m, f, [u1 - w, u1, y0, y1, deep, d], GREY);
  slab(m, f, [u0 + w, u1 - w, y1 - w, y1, deep, d], GREY);
  if (!open) slab(m, f, [u0 + w, u1 - w, y0, y0 + w * 0.5, deep, d], GREY);
}

/** Dark board in two thin white frames. */
export function board(
  m: Model,
  f: Plane,
  [u0, u1, y0, y1]: number[],
  d: number,
  look = BLACK,
) {
  panel(m, f, [u0, u1, y0, y1], d, look);
  const ring = (i: number, w: number, z: number) => {
    const [a, b, c, e] = [u0 + i, u1 - i, y0 + i, y1 - i];
    for (const r of [
      [a, a + w, c, e],
      [b - w, b, c, e],
      [a + w, b - w, e - w, e],
      [a + w, b - w, c, c + w],
    ])
      panel(m, f, r, z, WHITE);
  };
  ring(0, 0.11, d + 0.06);
  ring(0.2, 0.05, d + 0.04);
}

/** Flat canopy with a line of light along its edge and a lit underside. */
export function canopy(
  m: Model,
  f: Plane,
  [u0, u1, y, d0, d1]: number[],
  thick = 0.22,
) {
  slab(m, f, [u0, u1, y, y + thick, d0, d1], GREY);
  const [a, b] = [y + 0.04, y + 0.12];
  shine(
    m,
    [
      f.at(u0, a, d1 + 0.02),
      f.at(u1, a, d1 + 0.02),
      f.at(u1, b, d1 + 0.02),
      f.at(u0, b, d1 + 0.02),
    ],
    "#fff1cf",
    1,
  );
  // Its underside takes the light of the shop below it.
  shine(
    m,
    [
      f.at(u0, y - 0.015, d0),
      f.at(u1, y - 0.015, d0),
      f.at(u1, y - 0.015, d1),
      f.at(u0, y - 0.015, d1),
    ],
    "#ffd79a",
    0.12,
    [0, -1, 0],
  );
}

/** Glass rail with its upper bar, along a flat piece of front. */
export function rail(
  m: Model,
  f: Plane,
  [u0, u1]: Point,
  y: number,
  d: number,
) {
  const h = 1.1;
  quads(
    m,
    [f.at(u0, y, d), f.at(u1, y, d), f.at(u1, y + h, d), f.at(u0, y + h, d)],
    // The bar of that finish lies at zero, so the pattern hangs from the top.
    [
      [0, 0.1 - h],
      [u1 - u0, 0.1 - h],
      [u1 - u0, 0.1],
      [0, 0.1],
    ],
    RAIL,
  );
}

/** Square parasol on one post, cheap enough for whole terraces of them. */
export function shade(
  m: Model,
  [x, y, z]: Vec,
  r: number,
  turn: number,
  look: Parameters<typeof turned>[3],
) {
  m.at(x, y, z, turn, () => {
    const [low, tip] = [2.35, 2.95];
    for (const a of [0, 1, 2, 3]) {
      const [c, s] = [Math.cos((a * Math.PI) / 2), Math.sin((a * Math.PI) / 2)];
      const p = (u: number, v: number, h: number): Vec => [
        u * c + v * s,
        h,
        v * c - u * s,
      ];
      const [q, t, o] = [p(-r, r, low), p(r, r, low), p(0, 0, tip)];
      flat(m, [q, t, o], look);
      flat(m, [p(-r, r, low - 0.16), p(r, r, low - 0.16), t, q], look);
    }
    const was = m.fine;
    m.fine = true;
    m.box([0, 0, 0], [0.07, tip, 0.07], POLE);
    m.fine = was;
  });
}

/** Loose shrub in a trough: a few blunt cones of leaves. */
export function shrub(
  m: Model,
  [x, y, z]: Vec,
  r: number,
  h: number,
  look = BUSH,
) {
  turned(
    m,
    [x, y, z],
    [
      [r * 0.55, 0],
      [r, h * 0.38],
      [r * 0.72, h * 0.78],
      [0.04, h],
    ],
    look,
    6,
  );
}

/** Troughs with plants of changing height behind a rail. */
export function greens(
  m: Model,
  w: Way,
  [u0, u1]: Point,
  d: number,
  y: number,
  step: number,
  size = 1,
) {
  const was = m.fine;
  m.fine = true;
  for (let u = u0 + step / 2, k = 0; u < u1; u += step, k++) {
    const [x, z] = w.at(u, d);
    const s = size * (0.75 + 0.5 * Math.abs(Math.sin(k * 2.4 + u)));
    shrub(m, [x, y, z], 0.62 * s, 1.15 * s, k % 3 ? BUSH : GREEN);
  }
  m.fine = was;
}

/** Golden cones that climb the grooves of a ribbed wall from its foot. */
export function cones(
  m: Model,
  f: Plane,
  spots: number[],
  [y, high]: Point,
  half: number,
  d: number,
) {
  for (const [k, glow] of [
    [1, 0.16],
    [0.62, 0.34],
    [0.3, 0.95],
  ]) {
    const corners = spots.flatMap((u) => [
      f.at(u - half, y, d + k * -0.006),
      f.at(u + half, y, d + k * -0.006),
      f.at(u + half * 0.55, y + high * k, d + k * -0.006),
      f.at(u - half * 0.55, y + high * k, d + k * -0.006),
    ]);
    shine(m, corners, "#ffb63c", glow, [f.out[0], 0, f.out[1]]);
  }
}

export { halo, pool };
