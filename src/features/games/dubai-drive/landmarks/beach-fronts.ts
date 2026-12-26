// Fronts that the houses of The Beach have in common: walls of grey stone and their
// relief, glass with a room behind it, thin roofs, names that shine, the box of slats.
import { graphite, ink, slats } from "./beach-kit";
import { washed } from "./blue-skin";
import { type Finish, paint, type Vec, weave } from "./coat";
import { outward } from "./jbr-kit";
import type { Stage } from "./jbr-stage";
import type { Point } from "./kit";
import { type FrontLook, shopFront } from "./shop-front";
import type { Street } from "./street-kit";
import { type LetterLook, letters } from "./street-signs";

/** Grey stone in large slabs, with a warm light at the foot by night. */
export const stoneWall = (hex = "#a8a197", w = 1.8, h = 0.9) =>
  washed(hex, "#ffdcaa", 0.5, { at: 0.2, foot: true, fall: 5, w, h });

/** The same stone with a fine relief of lozenges. */
export const relief = weave("#a39482", "#94846f", 0.32, 0.3);

export const roofPlate = paint("#8a857c", 0.05);

export const darkRoof = paint("#4f4b48", 0.2);

/** Walls of a house to `top`, its roof, and an edge that stands out a little. */
export function shell(
  s: Stage,
  ring: Point[],
  top: number,
  wall: Finish,
  { edge = graphite as Finish, rim = 0.34, base = 0 } = {},
) {
  const local = outward(ring.map((q) => s.p(q)));
  s.m.solid(local, base, top, wall, roofPlate);
  if (!rim) return;
  const [cx, cz] = [0, 1].map(
    (k) => local.reduce((n, q) => n + q[k], 0) / local.length,
  );
  const wider = local.map(([x, z]): Point => {
    const l = Math.hypot(x - cx, z - cz) || 1;
    return [x + ((x - cx) / l) * 0.24, z + ((z - cz) / l) * 0.24];
  });
  s.m.solid(wider, top - 0.08, top + rim, edge, roofPlate);
}

/** Glass with a room behind it, from x0 to x1 on the wall. */
export const glass = (
  m: Street,
  [x0, x1]: Point,
  high: number,
  look: FrontLook = {},
) =>
  shopFront(m, [(x0 + x1) / 2, 0, 0], 0, x1 - x0, {
    high,
    frame: "#1c1c1d",
    trade: "restaurant",
    ...look,
  });

/** Flat roof on a box of its own: x0, x1, from the wall out to `out`. */
export function roof(
  m: Street,
  [x0, x1]: Point,
  [z0, z1]: Point,
  y: number,
  {
    thick = 0.32,
    look = darkRoof as Finish,
    under = null as Finish | null,
  } = {},
) {
  m.box([(x0 + x1) / 2, y, (z0 + z1) / 2], [x1 - x0, thick, z1 - z0], look);
  if (under)
    m.box(
      [(x0 + x1) / 2, y - 0.03, (z0 + z1) / 2],
      [x1 - x0 - 0.3, 0.02, z1 - z0 - 0.3],
      under,
    );
}

export const lit = (
  m: Street,
  words: string,
  at: Vec,
  high: number,
  look: LetterLook = {},
) =>
  letters(m, words, at, 0, {
    high,
    color: "#f7f4ec",
    light: "front",
    deep: 0.05,
    ...look,
  });

/** Upper floor of brown level slats in a frame of relief stone, 9.5 m high. */
export function louvreBox(
  s: Stage,
  a: Point,
  b: Point,
  {
    from,
    to,
    frame,
    low = 4.6,
    top = 9.4,
  }: { from: number; to: number; frame: Point; low?: number; top?: number },
) {
  const { m } = s;
  s.on(a, b, () => {
    m.box(
      [(from + to) / 2, low - 0.3, -2],
      [to - from, top - low + 0.4, 4],
      ink,
    );
    slats(m, [from + 0.1, to - 0.1], [low, top - 0.2], {
      look: paint("#70412f", 0.35),
      back: null,
      step: 0.34,
      high: 0.2,
      z: 0.55,
      thick: 0.12,
    });
    m.box([(from + to) / 2, low - 0.4, 0.3], [to - from, 0.16, 1], graphite);
    m.box(
      [(from + to) / 2, top, -1.4],
      [to - from + 0.4, 0.26, 4.6],
      paint("#8f867b", 0.25),
    );
    m.box(
      [(frame[0] + frame[1]) / 2, 0, -1.4],
      [frame[1] - frame[0], top + 0.26, 4.4],
      relief,
    );
  });
}
