// Houses of a tile: finds the style, the garden and the neighbours of each one.
import { decodeLines, type Packed } from "../format";
import { hash, ringArea } from "../mesh";
import type { Solid } from "../solids";
import { type House, massing } from "./massing";
import type { Around } from "./plot";
import {
  type Block,
  blockAt,
  type Hall,
  hallAt,
  ROW,
  type Style,
  styleAt,
} from "./style";

/** Every outline of a tile, unpacked once. */
export interface Outlines {
  /** Corner points x, z of all rings. */
  xy: Float32Array;
  /** First point, first ring and number of rings of every building. */
  point: Int32Array;
  ring: Int32Array;
  count: Int32Array;
  /** Middle of the outer ring. */
  x: Float32Array;
  z: Float32Array;
  /** Kinds of houses and of blocks by their row in the tile. */
  styles: (Style | null)[];
  blocks: (Block | null)[];
  halls: (Hall | null)[];
  /** Height of another building than `k` at this place, 0 for none. */
  other: (k: number, x: number, z: number) => number;
  /** Could another building than `k` reach into this rectangle? Quick to ask. */
  beside: (
    k: number,
    x0: number,
    x1: number,
    z0: number,
    z1: number,
  ) => boolean;
}

/** Is a place inside the ring of `n` points that starts at point `from`? */
function holds(p: Float32Array, from: number, n: number, x: number, z: number) {
  let hit = false;
  for (let i = from, j = from + n - 1; i < from + n; j = i++) {
    const [zi, zj] = [p[i * 2 + 1], p[j * 2 + 1]];
    if (
      zi > z !== zj > z &&
      x < ((p[j * 2] - p[i * 2]) * (z - zi)) / (zj - zi) + p[i * 2]
    )
      hit = !hit;
  }
  return hit;
}

const known = new WeakMap<Packed, Outlines>();
const CELL = 24;

export function outlines(data: Packed): Outlines {
  const old = known.get(data);
  if (old) return old;
  const { b_n, b_rings, b_z, b_s, b_f, hs } = data.arrays;
  const kinds = Array.from({ length: (hs?.length ?? 0) / ROW }, (_, k) => k);
  const styles = kinds.map((k) => (hs[k * ROW] < 2 ? styleAt(hs, k) : null));
  const blocks = kinds.map((k) => (hs[k * ROW] === 2 ? blockAt(hs, k) : null));
  const halls = kinds.map((k) => (hs[k * ROW] === 3 ? hallAt(hs, k) : null));
  const xy = decodeLines(data.arrays.b_xy, b_n, 0.1);
  const n = b_rings.length;
  const [point, ring, count] = [
    new Int32Array(n),
    new Int32Array(n),
    new Int32Array(n),
  ];
  const [x, z] = [new Float32Array(n), new Float32Array(n)];
  const cells = new Map<number, number[]>();
  const bounds = new Float32Array(n * 4);
  let [r, p] = [0, 0];
  for (let k = 0; k < n; k++) {
    [point[k], ring[k], count[k]] = [p, r, b_n[r]];
    let [x0, x1, z0, z1] = [1e9, -1e9, 1e9, -1e9];
    for (let i = p; i < p + b_n[r]; i++) {
      const [u, v] = [xy[i * 2], xy[i * 2 + 1]];
      x[k] += u / b_n[r];
      z[k] += v / b_n[r];
      [x0, x1] = [Math.min(x0, u), Math.max(x1, u)];
      [z0, z1] = [Math.min(z0, v), Math.max(z1, v)];
    }
    bounds.set([x0, x1, z0, z1], k * 4);
    for (let j = 0; j < b_rings[k]; j++) p += b_n[r++];
    // Low walls, floating roofs and roofs over cars do not hide a house wall.
    if (b_z[k * 2 + 1] < 24 || b_z[k * 2] > 5) continue;
    if (b_s[k] === 0 && styles[b_f[k * 2 + 1] - 1]?.hut === "car roof")
      continue;
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
      for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
        const key = i * 4096 + j;
        const list = cells.get(key);
        if (list) list.push(k);
        else cells.set(key, [k]);
      }
  }
  const all: Outlines = {
    xy,
    point,
    ring,
    count,
    x,
    z,
    styles,
    blocks,
    halls,
    other: (k, u, v) => {
      const list = cells.get(
        Math.floor(u / CELL) * 4096 + Math.floor(v / CELL),
      );
      let tall = 0;
      for (const q of list ?? [])
        if (
          q !== k &&
          b_z[q * 2 + 1] > tall &&
          u > bounds[q * 4] &&
          u < bounds[q * 4 + 1] &&
          v > bounds[q * 4 + 2] &&
          v < bounds[q * 4 + 3] &&
          holds(xy, point[q], count[q], u, v)
        )
          tall = b_z[q * 2 + 1];
      return tall / 10;
    },
    beside: (k, x0, x1, z0, z1) => {
      for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
        for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++)
          for (const q of cells.get(i * 4096 + j) ?? [])
            if (
              q !== k &&
              x0 < bounds[q * 4 + 1] &&
              x1 > bounds[q * 4] &&
              z0 < bounds[q * 4 + 3] &&
              z1 > bounds[q * 4 + 2]
            )
              return true;
      return false;
    },
  };
  known.set(data, all);
  return all;
}

const built = new WeakMap<Solid, House>();

/** The parts of a house, worked out once for each reading of the tile. */
export function houseOf(data: Packed, s: Solid): House | null {
  if (!s.home) return null;
  const { style, row } = s.home;
  let house = built.get(s);
  if (house) return house;
  const p = s.outline;
  // Equal outlines in an estate get equal houses; private ones all differ.
  let seed = s.seed;
  if (style.series) {
    let round = 0;
    const n = p.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      round += Math.hypot(p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]);
    }
    seed = Math.floor(
      hash(
        Math.round(Math.abs(ringArea(p, 0, n)) / 5),
        Math.round(round / 2.5) + row,
      ) * 255,
    );
  }
  const { other, beside } = outlines(data);
  let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 2) {
    x0 = Math.min(x0, p[i]);
    x1 = Math.max(x1, p[i]);
    z0 = Math.min(z0, p[i + 1]);
    z1 = Math.max(z1, p[i + 1]);
  }
  // Bays and raised middles step out by less than a metre.
  const alone = !beside(s.index, x0 - 1.5, x1 + 1.5, z0 - 1.5, z1 + 1.5);
  house = massing(
    p,
    s.height,
    style,
    s.street,
    seed,
    alone ? undefined : (x, z) => other(s.index, x, z),
    s.yard[0] || undefined,
  );
  built.set(s, house);
  return house;
}

/** What a garden may run into, for homes/plot.ts. */
export function aroundOf(
  data: Packed,
  s: Solid,
  road: (x: number, z: number) => boolean,
): Around {
  const { other, beside } = outlines(data);
  return {
    built: (x, z) => other(s.index, x, z) > 0,
    beside: (x0, x1, z0, z1) => beside(s.index, x0, x1, z0, z1),
    road,
  };
}
