// One tower of 52|42 at the southern entrance of the Marina, from its deck up:
// pale frames of different height before one another, blue glass between bands of
// concrete, small balconies in upright rows, long fins of warm stone on the narrow
// sides, a high wall on top. Measured on photographs from the street, December
// 2026; the sides that they do not show repeat the others.
import { facade, metal, paint } from "./coat";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { near, type Street } from "./street-kit";
import { letters } from "./street-signs";

/** Height of a floor below the first setback and above it. */
const [FLOOR, TALL] = [3.45, 3.62];
/** The first floor of the towers, and the roof of the podium below it. */
const DECK = 18;
export const ROOF = 16.2;
/** Length of the broad fronts, and depth of the house. */
const [LONG, DEEP] = [35, 22];

const FRAME = paint("#d5d3c9", 0.14);
const STONE = paint("#d2bb97", 0.12);
const BRIGHT = paint("#eae3d2", 0.14);
const BAND = paint("#bab8b0", 0.1);
const PIER = paint("#9a9488", 0.08);
const DARK = paint("#3a332b", 0.03);
const RAIL = metal("#56636f", 0.05);
const glass = (pane: number, storey: number, band = 0.16, pier = 0.04) =>
  facade("#bab8b0", "#2f5190", {
    pane,
    storey,
    band,
    pier,
    depth: 0.06,
  });
const GLASS = [glass(1.35, FLOOR), glass(1.35, TALL)];
/** What lies behind the balconies: doors in the shade. */
const ROOMS = [FLOOR, TALL].map((storey) =>
  facade("#6d675d", "#27364f", {
    pane: 1.6,
    storey,
    band: 0.16,
    pier: 0.18,
    depth: 0.4,
  }),
);

export interface Heights {
  /** Floors up to the top of the low frame, and from there to the top. */
  low: number;
  high: number;
  sign?: string;
}

/** Height of floor j above the street. */
const level = (low: number) => (j: number) =>
  DECK + FLOOR * Math.min(j, low) + TALL * Math.max(j - low, 0);

/** A broad front; x runs along it from left to right, z out of it. */
function front(m: Street, { low, high }: Heights, flip: boolean) {
  const y = level(low);
  const across = (a: number, b: number): Point =>
    flip ? [LONG - b, LONG - a] : [a, b];
  const bar = (
    [a, b]: Point,
    [y0, y1]: Point,
    [z0, z1]: Point,
    look = FRAME,
  ) => {
    const [x0, x1] = across(a, b);
    m.box(
      [(x0 + x1) / 2, y0, (z0 + z1) / 2],
      [x1 - x0, y1 - y0, z1 - z0],
      look,
    );
  };
  const field = (
    [a, b]: Point,
    j0: number,
    j1: number,
    z: number,
    look = GLASS,
  ) => {
    const [x0, x1] = across(a, b);
    // The floors change their height at the first setback, and the pattern with them.
    for (const [i, [p, q]] of [
      [j0, Math.min(j1, low)],
      [Math.max(j0, low), j1],
    ].entries()) {
      if (q <= p) continue;
      const [y0, y1] = [y(p) - 0.27, y(q) - 0.27];
      m.sheet(
        1,
        1,
        (u, v) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z],
        look[i],
        [x1 - x0, y1 - y0],
      );
    }
  };
  /** A row of balconies one above the other, open rooms behind them. */
  const row = ([a, b]: Point, j0: number, j1: number, [z0, z1]: Point) => {
    field([a, b], j0, j1, z0 + 0.02, ROOMS);
    const [x0, x1] = across(a, b);
    for (const j of count(j0, j1 - 1)) {
      bar([a, b], [y(j) - 0.27, y(j) + 0.28], [z0, z1], BAND);
      m.sheet(
        1,
        1,
        (u, v) => [x0 + (x1 - x0) * u, y(j) + 0.28 + 0.92 * v, z1 - 0.06],
        RAIL,
      );
    }
    m.fine = true;
    for (const j of count(j0, j1 - 1))
      for (const e of [1, -1])
        m.sheet(
          1,
          1,
          (u, v) => [
            e > 0 ? x1 - 0.05 : x0 + 0.05,
            y(j) + 0.28 + 0.92 * v,
            z1 - 0.06 - (e > 0 ? u : 1 - u) * (z1 - z0 - 0.1),
          ],
          RAIL,
        );
    m.fine = false;
  };
  const top = low + high;
  const [Y1, Y2] = [y(low) + 0.75, y(top)];
  // The low frame with its bay of glass, a balcony to both sides of the bay.
  bar([-1.3, 0.3], [ROOF, Y1], [-1.6, 0]);
  bar([0.3, 18.6], [Y1 - 1.9, Y1], [-1.6, 0]);
  row([0.3, 3.5], 0, low - 1, [-1.7, -0.15]);
  field([3.5, 12.9], 0, low - 1, -0.55);
  bar([7.3, 8.7], [DECK, y(low - 1)], [-0.6, -0.5], PIER);
  bar([3.4, 13], [y(low - 1) - 0.27, y(low - 1) + 0.6], [-1.6, -0.2], BAND);
  row([12.9, 18.6], 0, low - 1, [-1.7, 0.3]);
  // Its right pillar runs on to the top, two more follow with glass between.
  bar([18.6, 20.2], [ROOF, Y2 + 0.6], [-1.6, 0]);
  row([20.2, 24.3], 0, top, [-1.7, -0.25]);
  field([24.3, 25.8], 0, top, -1.3);
  bar([25.8, 27.9], [ROOF, Y2 + 2.5], [-1.6, 0]);
  field([27.9, 30.6], 0, top - 2, -1.25);
  bar([30.6, 32.1], [ROOF, Y2 - 7.4], [-1.6, 0]);
  field([32.1, 34.8], 0, top - 2, -0.7);
  bar([34.8, 37.5], [ROOF, Y2 - 7.4], [-1.6, 0]);
  bar([27.9, 34.8], [y(top - 2) - 0.27, Y2 - 7.4], [-1.6, -0.02]);
  // The upper wall stands a step behind: balconies, a strip of glass, then the
  // high frame round a second bay.
  bar([-3, -0.9], [Y1 - 1, Y2 + 4.7], [-2.6, -1.4]);
  row([-0.9, 3.2], low, top + 1, [-2.6, -1]);
  field([3.2, 4.7], low, top + 1, -2.4);
  bar([4.6, 6.5], [Y1 - 1, Y2 + 3.4], [-2.4, -0.9]);
  bar([6.5, 18.6], [Y2 + 2.2, Y2 + 3.4], [-2.4, -0.9]);
  field([6.5, 15.6], low, top, -1.6);
  bar([6.5, 8.9], [Y1 - 1, Y2], [-1.7, -1.55], PIER);
  bar([14.4, 15.6], [Y1 - 1, Y2], [-1.7, -1.55], PIER);
  bar([6.4, 15.7], [Y2 - 0.27, Y2 + 0.9], [-2.4, -1.2], BAND);
  bar([15.6, 18.6], [Y2 + 0.4, Y2 + 0.9], [-2.4, -1.2], BAND);
  row([15.6, 18.6], low, top, [-2.4, -1]);
  // A ribbon of glass under the last wall.
  const ribbon = across(-0.9, 19.8);
  m.sheet(
    1,
    1,
    (u, v) => [
      ribbon[0] + (ribbon[1] - ribbon[0]) * u,
      Y2 + 3.45 + 1.2 * v,
      -2.35,
    ],
    glass(1.5, FLOOR, 0, 0.03),
    [20.7, 1.2],
  );
  bar([-0.9, 25.8], [Y2 + 4.65, Y2 + 7.4], [-2.6, -1.4]);
  bar([19.8, 25.8], [Y2 + 0.6, Y2 + 4.7], [-2.6, -1.4]);
}

/**
 * A narrow side: slabs of warm stone, dark joints and fins that stand out. None
 * reaches over `lid`, the roof behind it.
 */
function flank(m: Street, { low, high }: Heights, lid = 1e3) {
  const y = level(low);
  const [Y1, Y2] = [y(low) + 0.75, y(low + high)];
  const slab = (
    [a, b]: Point,
    [z0, z1]: Point,
    top: number,
    look = STONE,
    from = ROOF,
  ) => {
    const y1 = Math.min(top, lid);
    m.box(
      [(a + b) / 2, from, (z0 + z1) / 2],
      [b - a, y1 - from, z1 - z0],
      look,
    );
  };
  // Below: three broad slabs, a fin at each end.
  slab([-22.4, -21.4], [-0.6, 1.4], Y1 + 1.2, BRIGHT);
  slab([-21.4, -15.7], [-0.6, 0.35], Y1 + 0.8);
  slab([-15.4, -10.1], [-0.6, 0.35], Y1 + 1.6);
  slab([-9.8, -3.9], [-0.6, 0.35], Y1 + 1.8);
  slab([-3.9, -2.9], [-0.6, 1.5], Y1 + 3.6, BRIGHT);
  slab([-2.3, -1.2], [-1, 0], Y1 + 0.4, BRIGHT);
  for (const x of [-21.4, -15.55, -9.95])
    slab([x - 0.16, x + 0.16], [-0.6, 0.3], Y1 + 0.6, DARK);
  // Above: fins again, each with its own height, grey walls between them.
  slab([-22.4, -20.6], [-0.7, 1], Y2 + 4.2, BRIGHT, Y1);
  slab([-20.6, -18.2], [-0.7, 0], Y2 + 2.2, STONE, Y1);
  slab([-18.2, -15.8], [-0.7, 0.3], Y2 + 2.8, STONE, Y1);
  slab([-15.5, -13.9], [-0.7, 0.3], Y2 + 4, STONE, Y1);
  slab([-13.9, -12.7], [-0.7, 1.9], Y2 + 14.7, BRIGHT, Y1);
  slab([-12.7, -9.4], [-0.7, 0], Y2 + 14.2, STONE, Y1);
  slab([-9.4, -8.4], [-0.9, -0.5], Y2 + 13, DARK, Y1);
  slab([-8.4, -6.6], [-0.7, -0.1], Y2 + 14.2, PIER, Y1);
  slab([-6.6, -5.3], [-0.7, 0.4], Y2 + 15.5, BRIGHT, Y1);
  slab([-5.3, -4.5], [-0.7, 0], Y2 + 3.2, STONE, Y1);
  slab([-4.5, -4.2], [-0.9, -0.2], Y2 + 3, DARK, Y1);
  slab([-4.2, -1.9], [-0.7, 0.4], Y2 + 5.2, BRIGHT, Y1);
}

/** The tower: x runs along its eastern front to the north, z out of it. */
export function pairTower(m: Street, h: Heights) {
  const Y2 = level(h.low)(h.low + h.high);
  const block = (
    [x0, x1]: Point,
    [z0, z1]: Point,
    [y0, y1]: Point,
    look = FRAME,
  ) =>
    m.box(
      [(x0 + x1) / 2, y0, (z0 + z1) / 2],
      [x1 - x0, y1 - y0, z1 - z0],
      look,
    );
  // The body behind the fronts, the high wall and what stands behind it.
  block([-2, 27.9], [2.6 - DEEP, -2.6], [ROOF, Y2 + 4.7]);
  block([27.9, 37], [1.6 - DEEP, -1.6], [ROOF, Y2 - 7.4]);
  block([-2, 19.2], [-9, -5.5], [Y2 + 4.6, Y2 + 15.5]);
  block([19.2, 28], [-9, -5.5], [Y2 + 4.6, Y2 + 12.3]);
  block([-2, 19.2], [-14, -9], [Y2 + 4.6, Y2 + 14], PIER);
  front(m, h, false);
  m.at(LONG, 0, -DEEP, Math.PI, () => front(m, h, true));
  // Seen from the south its left end is the west: z of the front becomes -x.
  m.at(-2.4, 0, 0, -Math.PI / 2, () => flank(m, h));
  m.at(37.1, 0, -DEEP - 1.6, Math.PI / 2, () => flank(m, h, Y2 - 6.6));
  near(m, () => {
    m.box([10, Y2 + 5.1, -1.36], [6, 1.9, 0.1], PIER);
    for (const k of count(0, 7))
      m.box([10, Y2 + 5.25 + k * 0.22, -1.3], [5.8, 0.1, 0.06], DARK);
  });
  if (h.sign)
    letters(m, h.sign, [8.4, Y2 + 12.9, -5.42], 0, {
      high: 4.1,
      wide: 20.2,
      color: "#2b2d30",
      side: "#17181a",
      deep: 0.4,
      font: "light",
      weight: 700,
    });
}
