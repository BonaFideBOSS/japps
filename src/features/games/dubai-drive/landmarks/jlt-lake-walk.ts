// The promenades between the decks of Jumeirah Lakes Towers and their lakes:
// stone slabs of several sizes up to the arcades, cycle lines, beds with
// clipped hedges and almond trees in rims of dark granite, slatted benches and
// bins. After photographs of Clusters M and J of December 2026.
import { DECK, type Deck, streetBelow } from "../decks";
import { type Model, metal, paint, stone } from "./coat";
import { type DeckTop, TOP } from "./deck-paint";
import { WALKS } from "./jlt-lake-plan";
import { parallel } from "./jlt-shops";
import type { Point } from "./kit";

const YELLOW = paint("#c9a92f");
const GRANITE = stone("#6b7176");
const SOIL = paint("#5a4b3c");
const GRAVEL = paint("#a39c90");
const TIMBER = paint("#4a3d36");
const IRON = metal("#2b2d2f");

const pairs = (flat: readonly number[]) =>
  Array.from(
    { length: flat.length / 2 },
    (_, i): Point => [flat[i * 2], flat[i * 2 + 1]],
  );

/** How high the paving lies over the ground of the map and its quays. */
const LIFT = 0.15;

/** Places every `step` metres along a line, with the direction there. */
function paced(line: Point[], step: number, from = step / 2) {
  const out: { at: Point; along: Point }[] = [];
  let rest = from;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const along: Point = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (; rest < l; rest += step)
      out.push({ at: [a[0] + along[0] * rest, a[1] + along[1] * rest], along });
    rest -= l;
  }
  return out;
}

const inside = (ring: Point[], [x, z]: Point) => {
  let hit = false;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + ring.length - 1) % ring.length];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      hit = !hit;
  });
  return hit;
};

/** Rim of dark granite, flush with the paving, and soil inside it. */
function bed(near: Model, [x, z, turn, long]: readonly number[], y: number) {
  near.at(x, y, z, -turn, () => {
    near.box([0, -0.2, 0], [long + 0.7, 0.215, 2.6], GRANITE);
    near.box([0, -0.2, 0], [long, 0.23, 1.95], SOIL);
  });
}
/** The same round a single tree, filled with pale gravel. */
function square(near: Model, [x, z]: readonly number[], y: number) {
  near.box([x, y - 0.2, z], [2.1, 0.215, 2.1], GRANITE);
  near.box([x, y - 0.2, z], [1.45, 0.23, 1.45], GRAVEL);
}

/** Dark slats in a slight wave on two leaning iron legs. */
function bench(m: Model, [x, z]: Point, turn: number, y: number) {
  m.at(x, y, z, turn, () => {
    for (let i = -3; i <= 3; i++)
      m.box(
        [0, 0.42 + Math.abs(i) * 0.012, i * 0.075],
        [1.9, 0.035, 0.06],
        TIMBER,
      );
    for (const e of [-0.72, 0.72])
      for (const s of [-1, 1])
        m.bar(
          [
            [e, 0, s * 0.3],
            [e, 0.42, s * 0.12],
          ],
          0.03,
          IRON,
          4,
        );
  });
}
function bin(m: Model, [x, z]: Point, turn: number, y: number) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0.06, 0], [0.5, 0.86, 0.5], IRON);
    for (let i = -3; i <= 3; i++)
      for (const s of [-1, 1]) {
        m.box([i * 0.072, 0.08, s * 0.258], [0.045, 0.8, 0.02], TIMBER);
        m.box([s * 0.258, 0.08, i * 0.072], [0.02, 0.8, 0.045], TIMBER);
      }
    m.box([0, 1.02, 0], [0.56, 0.05, 0.56], IRON);
  });
}

/** `near` takes what stands on the paving and may vanish early. */
export function lakeWalk(near: Model, top: DeckTop, deck: Deck) {
  const plan = WALKS[deck.name];
  if (!plan) return;
  const height = (x: number, z: number) =>
    -DECK + streetBelow(deck, x, z) + LIFT;
  const outlines = plan.walk.map((rings) => rings.map(pairs));
  for (const [ring, ...holes] of outlines)
    top.add(ring, height, TOP.slabs, holes);
  const free = (p: Point) =>
    outlines.some(
      ([ring, ...holes]) => inside(ring, p) && !holes.some((h) => inside(h, p)),
    ) && deck.stairs.every(([x, z]) => Math.hypot(p[0] - x, p[1] - z) > 6.5);
  const step = (
    { at, along }: { at: Point; along: Point },
    d: number,
  ): Point => [at[0] + along[1] * d, at[1] - along[0] * d];
  const was = near.fine;
  near.fine = true;
  plan.beds.forEach((own, i) => {
    const [x, z, turn, long] = own;
    bed(near, own, height(x, z));
    // A bench stands before every other bed, a bin at its end.
    const at = (s: number, d: number): Point => [
      x + Math.cos(turn) * s - Math.sin(turn) * d,
      z + Math.sin(turn) * s + Math.cos(turn) * d,
    ];
    const seat = [at(1.5, 2), at(1.5, -2)].find(free);
    if (seat && i % 2 && deck.name !== "M")
      bench(near, seat, -turn, height(...seat));
    const spot = at(long / 2 + 0.9, 1.1);
    if (free(spot) && i % 3 === 0) bin(near, spot, -turn, height(...spot));
  });
  for (const own of plan.squares) square(near, own, height(own[0], own[1]));
  near.fine = was;
  /** Cluster M: the cycle way crosses the bridge and leaves the front free. */
  const lined = (p: Point) =>
    free(p) && (deck.name !== "M" || (p[0] > 47 && p[1] > -57));
  for (const flat of plan.quay) {
    const line = pairs(flat);
    // Whichever way the line runs, the paving lies on one side of it.
    const middle = paced(line, 6);
    const side =
      middle.filter((q) => free(step(q, 2.5))).length >=
      middle.filter((q) => free(step(q, -2.5))).length
        ? 1
        : -1;
    near.fine = true;
    // Two yellow lines of the cycle way with dashes between them.
    for (const [d, w] of [
      [1.3, 0.09],
      [3.25, 0.09],
    ])
      ribbon(near, parallel(line, -side * d), w, height, lined);
    for (const q of paced(line, 4.4)) {
      const p = step(q, side * 2.28);
      if (!lined(p)) continue;
      near.box(
        [p[0], height(...p) - 0.02, p[1]],
        [1.4, 0.033, 0.08],
        YELLOW,
        Math.atan2(-q.along[1], q.along[0]),
      );
    }
    let k = deck.name.charCodeAt(0);
    for (const q of paced(line, 23, 9)) {
      const p = step(q, side * 4.7);
      const turn = Math.atan2(-q.along[1], q.along[0]);
      const clear = [...plan.beds, ...plan.squares].every(
        ([x, z]) => Math.hypot(p[0] - x, p[1] - z) > 8,
      );
      if (k++ % 2 || !clear || !free(p)) continue;
      bin(near, p, turn, height(...p));
    }
    near.fine = was;
  }
}

/** Painted line along a path, left out where there is no paving below. */
function ribbon(
  m: Model,
  line: Point[],
  wide: number,
  height: (x: number, z: number) => number,
  free: (p: Point) => boolean,
) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.4) continue;
    const n = Math.max(Math.round(l / 5), 1);
    const at = (t: number): Point => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
    ];
    for (let k = 0; k < n; k++) {
      const [p, q] = [at(k / n), at((k + 1) / n)];
      if (!free(p) || !free(q)) continue;
      const [x, z] = at((k + 0.5) / n);
      m.box(
        [x, height(x, z) - 0.02, z],
        [l / n + 0.02, 0.032, wide],
        YELLOW,
        Math.atan2(a[1] - b[1], b[0] - a[0]),
      );
    }
  }
}
