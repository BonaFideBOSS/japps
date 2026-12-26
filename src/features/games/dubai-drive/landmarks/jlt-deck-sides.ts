// The outer sides of the decks of Jumeirah Lakes Towers: closed walls, open
// bays of the parking level, the storey below, and where a railing may stand.
import { DECK, type Deck } from "../decks";
import { louvres, type Model, paint } from "./coat";
import { type DeckTop, TOP } from "./deck-paint";
import { balcony, windingStair } from "./jlt-cluster-stairs";
import {
  CONCRETE,
  GLOOM,
  KERB,
  pairs,
  SHADE,
  wall,
  within,
} from "./jlt-deck-kit";
import { barrier } from "./jlt-deck-lamps";
import { type Descent, PLOT } from "./jlt-stair-plan";
import type { Point } from "./kit";

const GRILLE = louvres("#b9b7b0", 1.5, 0.11, 0.05);
/** Large boards on the street walls: only their colours, no words. */
const ADVERTS = ["#25366b", "#e9e6dc", "#b9a03c", "#e9e6dc"].map((hex) =>
  paint(hex, 0.1),
);

/**
 * Concrete frame of the open parking storey along one side. `boards` as at the
 * street front of Cluster M; elsewhere, as photographed at Clusters C, D and J,
 * all bays are open but the first beside the way in and the last.
 */
export function openSide(
  m: Model,
  a: Point,
  b: Point,
  out: Point,
  boards = false,
) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(Math.round(l / 7.6), 1);
  const at = (t: number, d = 0): Point => [
    a[0] + (b[0] - a[0]) * t + out[0] * d,
    a[1] + (b[1] - a[1]) * t + out[1] * d,
  ];
  // Beam and parapet in one, with a drip line between them.
  wall(m, a, b, -1.75, 1.05, 0.3, CONCRETE);
  for (let i = 0; i <= n; i++) {
    const [x, z] = at(i / n);
    m.box(
      [x, -DECK - 1.2, z],
      [0.75, DECK + 0.2, 0.75],
      CONCRETE,
      Math.atan2(a[1] - b[1], b[0] - a[0]),
    );
  }
  m.fine = true;
  if (boards) {
    wall(m, at(0, 0.17), at(1, 0.17), -0.12, 0, 0.06, SHADE);
    wall(m, at(0, 0), at(1, 0), 1.05, 1.13, 0.4, KERB);
  }
  const street = out[1] > 0.9;
  const first = Math.abs(a[0]) < Math.abs(b[0]) ? 0 : n - 1;
  for (let i = 0; i < n; i++) {
    const [p, q] = [at((i + 0.08) / n, -0.05), at((i + 0.92) / n, -0.05)];
    wall(m, p, q, -DECK - 1, -DECK + (boards ? 1.3 : 1), 0.16, CONCRETE);
    const shut = boards
      ? i % 3 === 1
      : street && n > 3 && (i === first || i === n - 1 - first);
    if (!shut) continue;
    wall(m, p, q, -DECK + 0.9, -1.7, 0.24, CONCRETE);
    if (!street) continue;
    const [u, v] = at((i + 0.5) / n, 0.16);
    if (boards)
      m.box([u, -DECK + 1.35, v], [4.6, 1.55, 0.06], ADVERTS[(i * 7 + n) % 4]);
    else if (i !== first) {
      // Louvres of the plant room in three flat fields.
      for (const e of [-1, 0, 1])
        m.box([u + e * 1.75, -DECK + 0.9, v - 0.05], [1.5, 1.7, 0.06], GRILLE);
    }
  }
  m.fine = false;
}

/** Outer side of the ways in beside the ramp of Cluster I. */
export const MOUTH = 16;

/** Front wall whose end at the ramp is open: lanes lead in below the deck. */
export function mouth(m: Model, a: Point, b: Point, out: Point) {
  const s = Math.sign(a[0] + b[0]);
  const first = Math.abs(a[0]) < Math.abs(b[0]);
  const near = first ? a : b;
  const cut: Point = [s * MOUTH, near[1]];
  if (first) openSide(m, cut, b, out);
  else openSide(m, a, cut, out);
  wall(m, near, cut, -1.45, 1.05, 0.3, CONCRETE);
  wall(m, near, cut, 1.05, 1.13, 0.4, KERB);
  m.box([near[0] + s * 0.3, -DECK - 1.2, near[1]], [0.6, DECK, 0.6], CONCRETE);
  m.fine = true;
  // Height limit, a bar on chains and the barrier behind it.
  m.box([s * 11.4, -1.05, near[1] + 0.19], [2.3, 0.75, 0.04], paint("#ece9e1"));
  m.box(
    [s * 11.8, -1.75, near[1] - 0.6],
    [6.6, 0.12, 0.12],
    paint("#d9b23a", 0.1),
  );
  m.at(0, -DECK, 0, 0, () =>
    barrier(m, s * 8.4, near[1] - 2.2, s > 0 ? 0 : Math.PI),
  );
  m.fine = false;
}

/** Closed wall below the parapet of a side, with shallow piers. */
export function closedSide(m: Model, a: Point, b: Point, out: Point) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (t: number, d = 0): Point => [
    a[0] + (b[0] - a[0]) * t + out[0] * d,
    a[1] + (b[1] - a[1]) * t + out[1] * d,
  ];
  // Set back a little from the beam; walls that stand on the edge start above it.
  wall(m, at(0, -0.17), at(1, -0.17), -DECK - 2, -0.1, 0.3, CONCRETE);
  m.fine = true;
  // Joints of the plaster, a finger wide.
  const n = Math.max(Math.round(l / 7), 1);
  for (let i = 1; i < n; i++) {
    const p = at(i / n, -0.012);
    m.box(
      [p[0], -DECK, p[1]],
      [0.025, DECK - 0.8, 0.012],
      SHADE,
      Math.atan2(a[1] - b[1], b[0] - a[0]),
    );
  }
  m.fine = false;
}

/** The parking level under a side that is open below its beam. */
export function openStorey(m: Model, a: Point, b: Point, out: Point) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const at = (t: number, d = 0): Point => [
    a[0] + (b[0] - a[0]) * t + out[0] * d,
    a[1] + (b[1] - a[1]) * t + out[1] * d,
  ];
  const n = Math.max(Math.round(l / 8), 1);
  for (let i = 0; i <= n; i++) {
    const [x, z] = at(i / n, -0.45);
    m.box([x, -DECK - 1, z], [0.6, DECK + 0.4, 0.6], CONCRETE, turn);
    const [u, v] = at(i / n, -0.33);
    m.box([u, -1.25, v], [1.5, 0.65, 0.5], CONCRETE, turn);
  }
  wall(m, at(0, -7.5), at(1, -7.5), -DECK - 1, -0.6, 0.2, GLOOM);
}

/** Stretches of an edge where no wall of a podium stands right on it. */
export function freeOf(
  deck: Deck,
  a: Point,
  b: Point,
  out: Point,
): [Point, Point][] {
  const walls = deck.podiums.map(({ ring }) => pairs(ring));
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(Math.round(l), 1);
  const at = (i: number): Point => [
    a[0] + ((b[0] - a[0]) * i) / n,
    a[1] + ((b[1] - a[1]) * i) / n,
  ];
  const built = (i: number) => {
    const [x, z] = at(i + 0.5);
    return walls.some((ring) =>
      within(ring, x - out[0] * 0.5, z - out[1] * 0.5),
    );
  };
  const free: [Point, Point][] = [];
  let from = -1;
  for (let i = 0; i <= n; i++) {
    const open = i < n && !built(i);
    if (open && from < 0) from = i;
    if (open || from < 0) continue;
    if (i - from > 1) free.push([at(from), at(i)]);
    from = -1;
  }
  return free;
}

/** A line of the rim without the stretch between two places on it. */
export function cut(line: Point[], [p, q]: [Point, Point]): Point[][] {
  const out: Point[][] = [[line[0]]];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const on = ([x, z]: Point) => (x - a[0]) * tx + (z - a[1]) * tz;
    const off = ([x, z]: Point) => Math.abs((x - a[0]) * tz - (z - a[1]) * tx);
    const [s, t] = [on(p), on(q)].sort((u, v) => u - v);
    if (off(p) < 0.4 && off(q) < 0.4 && t > 0.05 && s < l - 0.05) {
      const at = (d: number): Point => [a[0] + tx * d, a[1] + tz * d];
      if (s > 0.1) out[out.length - 1].push(at(s));
      out.push(t < l - 0.1 ? [at(t)] : []);
    }
    out[out.length - 1].push(b);
  }
  return out.filter((part) => part.length > 1);
}

/** One flight of stairs with its balcony, both paved like the deck. */
export function descend(
  m: Model,
  near: Model,
  top: DeckTop,
  { flight, deck }: Descent,
) {
  windingStair(m, flight, near);
  balcony(m, deck, near);
  top.add(deck.ring, () => 0.122, TOP.brick);
}

/** The storey below the car park beside the empty plot of Cluster M. */
export function plotSide(m: Model, top: DeckTop) {
  openStorey(m, [7.5, -53.5], [28.4, -53.5], [0, -1]);
  for (const ring of PLOT) {
    top.add(ring, () => -DECK + 0.05, TOP.under);
    m.plate({ y: -0.62, p: ring }, paint("#7d776d"));
  }
}
