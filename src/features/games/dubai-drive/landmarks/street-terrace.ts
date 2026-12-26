// Fills an outline of the plan with tables, chairs and parasols.

import type { Model } from "./coat";
import type { Point } from "./kit";
import { type ParasolLook, parasol } from "./street-parasols";
import {
  type ChairLook,
  chair,
  type SofaLook,
  sofa,
  type TableLook,
  table,
} from "./street-seats";
import { dice, near } from "./street-shapes";

export interface TerraceSet {
  chair?: ChairLook;
  table?: TableLook;
  /** Chairs at the table; with a `sofa` there are two armchairs of its look. */
  seats?: 2 | 4 | 6;
  sofa?: SofaLook;
  /** How often this set is taken, against the others. */
  share?: number;
}

export interface TerraceLook {
  /** Height of its floor. */
  y?: number;
  seed?: number;
  sets?: TerraceSet[];
  parasol?: ParasolLook;
  /** Share of the sets with a parasol. */
  shaded?: number;
  /** Metres to walk between sets of a row, and between rows. */
  gap?: number;
  aisle?: number;
  /** Metres kept free along the edge. */
  margin?: number;
  /** Way the rows run; along the longest side if it is not given. */
  turn?: number;
  /** Outlines inside it where nothing may stand. */
  keep?: Point[][];
}

/** Where a set stands: its middle, its turn, and what it takes up. */
export interface Seat {
  at: Point;
  turn: number;
  w: number;
  d: number;
}

export const within = ([x, z]: Point, ring: Point[]) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[ax, az], [bx, bz]] = [ring[i], ring[j]];
    if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax))
      odd = !odd;
  }
  return odd;
};

/** Metres a set takes along its row and across it, its chairs pulled out. */
function roomFor({
  sofa: lounge,
  table: t = {},
  seats = 2,
}: TerraceSet): Point {
  if (lounge) return [(lounge.long ?? 1.9) + 0.3, 2.9];
  const size = t.size ?? 0.7;
  const long = t.shape === "long";
  if (seats === 2) return [Math.max(size, 0.62), size + 1.3];
  return [long ? (t.long ?? 1.8) : size + 1.3, size + 1.3];
}

/** One table with its chairs, each a little out of place. */
function seatSet(m: Model, set: TerraceSet, seed: number) {
  const roll = (k: number) => dice(seed, k) - 0.5;
  if (set.sofa) {
    const look = set.sofa;
    sofa(m, [roll(1) * 0.1, 0, -0.95], roll(2) * 0.08, look);
    for (const s of [-1, 1])
      sofa(
        m,
        [s * 0.55 + roll(3) * 0.1, 0, 0.95],
        Math.PI + s * 0.12 + roll(4 + s) * 0.2,
        { ...look, long: 0.82, pillows: [] },
      );
    table(m, [0, 0, 0.02], roll(6) * 0.2, {
      high: 0.36,
      size: 0.6,
      shape: "round",
      foot: "drum",
      laid: seed,
      ...set.table,
    });
    return;
  }
  const { chair: look = {}, table: t = {}, seats = 2 } = set;
  const size = t.size ?? 0.7;
  const long = t.shape === "long" ? (t.long ?? 1.8) : size;
  table(m, [0, 0, 0], roll(1) * 0.05, { laid: seed, ...t });
  const deep = look.kind === "tub" ? 0.3 : 0.2;
  const spots: [number, number, number][] = [];
  if (seats === 4 && t.shape !== "long")
    for (let k = 0; k < 4; k++)
      spots.push([0, size / 2 + deep, (k * Math.PI) / 2]);
  else
    for (const side of [0, Math.PI])
      for (let i = 0; i < seats / 2; i++)
        spots.push([
          ((i + 0.5) / (seats / 2) - 0.5) * long * 0.94,
          size / 2 + deep,
          side,
        ]);
  spots.forEach(([x, z, a], i) => {
    const out = z + 0.02 + 0.2 * dice(seed, i * 7 + 11) ** 2;
    const away = dice(seed, i * 7 + 12) < 0.1 ? 0.5 : 0.12;
    const [u, v] = [x + roll(i * 7 + 13) * 0.06, -out];
    chair(
      m,
      [u * Math.cos(a) + v * Math.sin(a), 0, v * Math.cos(a) - u * Math.sin(a)],
      a + roll(i * 7 + 14) * 2 * away,
      look,
    );
  });
}

/**
 * Fills an outline of the plan with tables, chairs and parasols in rows with
 * room to walk. The seed turns, mixes and shifts them; nothing overlaps. Returns
 * where the sets stand.
 */
export function terrace(
  m: Model,
  ring: Point[],
  look: TerraceLook = {},
): Seat[] {
  const {
    y = 0,
    seed = 1,
    sets = [{ seats: 2 }, { seats: 4 }],
    gap = 0.7,
    aisle = 0.95,
  } = look;
  const { margin = 0.35, keep = [], shaded = 0.5 } = look;
  const sides = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    return {
      l: Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: Math.atan2(a[1] - b[1], b[0] - a[0]),
    };
  });
  const turn = look.turn ?? sides.reduce((p, q) => (q.l > p.l ? q : p)).t;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const local = ring.map(([x, z]): Point => [x * c - z * s, x * s + z * c]);
  const world = (u: number, v: number): Point => [u * c + v * s, v * c - u * s];
  const [us, vs] = [local.map((p) => p[0]), local.map((p) => p[1])];
  const [u1, v0, v1] = [Math.max(...us), Math.min(...vs), Math.max(...vs)];
  const all = sets.reduce((sum, q) => sum + (q.share ?? 1), 0);
  const pick = (k: number) => {
    let left = dice(seed, k) * all;
    for (const one of sets) {
      left -= one.share ?? 1;
      if (left <= 0) return one;
    }
    return sets[0];
  };
  /** Whether a rectangle lies inside, with some points along its rim. */
  const free = (u: number, v: number, w: number, d: number) => {
    const [a, b] = [w / 2 + margin, d / 2 + margin];
    for (const p of [-1, -0.5, 0, 0.5, 1])
      for (const q of [-1, -0.5, 0, 0.5, 1]) {
        const spot = world(u + p * a, v + q * b);
        if (!within(spot, ring) || keep.some((k) => within(spot, k)))
          return false;
      }
    return true;
  };
  const seats: Seat[] = [];
  const posts: Point[] = [];
  let k = seed * 100;
  const deepest = Math.max(
    ...sets.map((q) => Math.min(...roomFor(q), 99)),
    1.9,
  );
  for (let v = v0 + margin; v + 1.6 < v1; ) {
    let deep = deepest;
    let u = Math.min(...us) + margin + dice(seed, k++) * 0.5;
    while (u < u1) {
      const set = pick(k++);
      let [w, d] = roomFor(set);
      // Turned by a quarter now and then, where the row is deep enough.
      const across = dice(seed, k++) < 0.4 && w <= deepest + 0.05;
      if (across) [w, d] = [d, w];
      const mid = v + Math.max(d, deepest) / 2;
      if (!free(u + w / 2, mid, w, d)) {
        u += 0.3;
        continue;
      }
      const at = world(
        u + w / 2 + (dice(seed, k++) - 0.5) * 0.1,
        mid + (dice(seed, k++) - 0.5) * 0.14,
      );
      const flip = dice(seed, k++) < 0.5 ? Math.PI : 0;
      const own =
        turn +
        flip +
        (across ? Math.PI / 2 : 0) +
        (dice(seed, k++) - 0.5) * 0.1;
      near(m, () => m.at(at[0], y, at[1], own, () => seatSet(m, set, k)));
      seats.push({ at, turn: own, w: across ? d : w, d: across ? w : d });
      if (look.parasol && dice(seed, k++) < shaded) {
        const { wide = 3, closed, stand } = look.parasol;
        // Beside the table, in the gap; an arm reaches over it from behind.
        const spot = world(
          u + w / 2 + (stand === "arm" ? 0 : w / 2 + gap * 0.45),
          stand === "arm" ? mid : mid - d / 2 + 0.1,
        );
        const room = closed ? 1.2 : wide * 1.02;
        const clear = posts.every((p) => {
          const [dx, dz] = [p[0] - spot[0], p[1] - spot[1]];
          return (
            Math.max(Math.abs(dx * c - dz * s), Math.abs(dx * s + dz * c)) >
            room
          );
        });
        if (clear && within(spot, ring) && !keep.some((q) => within(spot, q))) {
          posts.push(spot);
          parasol(
            m,
            [spot[0], y, spot[1]],
            turn + (closed ? dice(seed, k++) * 3 : 0),
            look.parasol,
          );
        }
      }
      deep = Math.max(deep, d);
      // Every third gap or so is a way through.
      u += w + gap + (dice(seed, k++) < 0.3 ? 0.6 : 0) + dice(seed, k++) * 0.25;
    }
    v += deep + aisle;
  }
  return seats;
}
