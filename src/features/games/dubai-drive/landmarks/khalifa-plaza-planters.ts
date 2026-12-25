// Planters on the plaza before the Burj Khalifa that are benches as well: blocks
// of dark granite, two slabs high, and between and behind them hedges with red
// tips and bougainvillea. Places and order after street views of 2013; the two
// northern ones are estimated.
import type { Model } from "./coat";
import { Guide } from "./khalifa-garden-lines";
import { slabs, soil } from "./khalifa-garden-skin";
import type { Point } from "./kit";
import { clipped } from "./street-green";
import { near, type Street, shade } from "./street-kit";

const PLAZA = 4.87;
const STONE = slabs("#5c5d61", 1.6, 0.6, { joint: 5, gloss: 0.08 });
const GAP = slabs("#1d1c1c", 2, 2, { joint: 1 });

interface Planter {
  /** Middle line; the bench is on its right. */
  line: Point[];
  wide: number;
  /** Benches along it: from and to in metres. */
  seats: Point[];
  /** Blocks across its whole width, in metres along it. */
  blocks: Point[];
  /** Share of bougainvillea in the hedge. */
  bloom?: number;
}

// biome-ignore format: lines and lengths
const PLANTERS: Planter[] = [
  { line: [[18.2, 63.2], [23.6, 58.9], [28.6, 54.4], [33.4, 49.6]], wide: 2.1, seats: [[0.6, 3.4], [6.2, 13.4]], blocks: [[18.7, 20.3]], bloom: 0.1 },
  { line: [[3.6, 59.4], [8.4, 57], [12.6, 54.9], [16.6, 52.4], [20.6, 49.2]], wide: 2.3, seats: [[0.2, 5.6], [10.4, 15.4]], blocks: [[18.6, 19.8]], bloom: 0.05 },
  { line: [[43.4, 37.2], [45.3, 32.4], [47, 26.8]], wide: 1.9, seats: [[3.4, 8]], blocks: [[0, 1.6]], bloom: 0.22 },
  { line: [[36.4, 29.4], [39.2, 23.8], [41.8, 17.6]], wide: 2, seats: [[4, 9.6]], blocks: [[0, 1.4]], bloom: 0.04 },
  { line: [[27.6, 10.6], [31.6, 9]], wide: 2, seats: [[0.4, 3.8]], blocks: [] },
  { line: [[56.6, 4.4], [60.2, -4]], wide: 1.4, seats: [[2.4, 6]], blocks: [] },
];

/** Two slabs on each other with a dark line between them. */
function block(
  m: Model,
  [x, z]: Point,
  turn: number,
  long: number,
  deep: number,
  high = 0.45,
) {
  const half = high / 2;
  m.box([x, PLAZA - 0.03, z], [long, half + 0.02, deep], STONE, turn);
  m.box(
    [x, PLAZA + half - 0.02, z],
    [long - 0.05, 0.05, deep - 0.05],
    GAP,
    turn,
  );
  m.box([x, PLAZA + half + 0.008, z], [long, half, deep], STONE, turn);
}

/** Straight pieces from u0 to u1, none longer than `most` metres. */
function pieces(line: Guide, u0: number, u1: number, d: number, most: number) {
  const n = Math.max(Math.ceil((u1 - u0) / most), 1);
  return Array.from({ length: n }, (_, i) => {
    const [a, b] = [i, i + 1].map((k) => line.at(u0 + ((u1 - u0) * k) / n, d));
    return {
      mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as Point,
      long: Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn: Math.atan2(a[1] - b[1], b[0] - a[0]),
    };
  });
}

export function planters(m: Street) {
  let seed = 40;
  for (const { line, wide, seats, blocks, bloom = 0 } of PLANTERS) {
    const way = new Guide(line);
    // The bench takes the front, the hedge the rest and all of it elsewhere.
    const deep = 0.56;
    const cuts = [0, way.l, ...seats.flat(), ...blocks.flat()]
      .filter((u) => u >= 0 && u <= way.l)
      .sort((a, b) => a - b);
    for (let i = 1; i < cuts.length; i++) {
      const [u0, u1] = [cuts[i - 1], cuts[i]];
      const mid = (u0 + u1) / 2;
      const within = ([a, b]: Point) => mid > a && mid < b;
      if (u1 - u0 < 0.15 || blocks.some(within)) continue;
      const seat = seats.some(within);
      const room = seat ? wide - deep : wide;
      const d = seat ? -deep / 2 : 0;
      for (const { mid: p, long, turn } of pieces(way, u0, u1, d, 2.4)) {
        m.box([p[0], PLAZA - 0.02, p[1]], [long, 0.06, room], soil, turn);
        clipped(m, [p[0], PLAZA, p[1]], turn, {
          long: long + 0.06,
          wide: room - 0.08,
          high: 0.9 + 0.08 * Math.sin(seed * 2.3),
          green: "lime",
          petals: ["magenta", "coral"],
          bloom,
          seed: seed++,
        });
        near(m, () =>
          shade(m, [p[0], PLAZA, p[1]], long, room, turn, { dark: 0.55 }),
        );
      }
    }
    for (const [a, b] of seats)
      for (const { mid, long, turn } of pieces(
        way,
        a,
        b,
        (wide - deep) / 2,
        3.6,
      )) {
        block(m, mid, turn, long + 0.01, deep);
        near(m, () => shade(m, [mid[0], PLAZA, mid[1]], long, deep, turn));
      }
    for (const [a, b] of blocks) {
      const [{ mid, long, turn }] = pieces(way, a, b, 0, 9);
      block(m, mid, turn, long, wide, 0.5);
      near(m, () => shade(m, [mid[0], PLAZA, mid[1]], long, wide, turn));
    }
  }
}
