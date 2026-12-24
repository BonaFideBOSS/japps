// Breakwaters: heaps of quarried rock along the coast. The map only knows their
// outline; here it is filled with single boulders, laid like a real slope.
import { hash } from "./mesh";

/** Point kind of a boulder in the tile's instance lists. */
export const BOULDER = 70;
/** Metres between the middles of neighbouring boulders. */
const STEP = 1.5;

/** Metres along one side of the squares that the edges are sorted into. */
const CELL = 4;
const cellOf = (x: number, z: number) =>
  Math.floor(x / CELL) * 65536 + Math.floor(z / CELL);

/**
 * Tells how far a point lies inside an outline, negative outside. Only right up
 * to `reach` metres from the edge; beyond, it just says that it is further.
 * Breakwaters have thousands of corners and boulders, so each point only looks
 * at the edges near it.
 */
export function outline(flat: ArrayLike<number>, reach: number) {
  const n = flat.length / 2;
  const near = new Map<number, number[]>();
  /** Edges by the strip from west to east that they cross. */
  const strips = new Map<number, number[]>();
  const file = (list: Map<number, number[]>, key: number, edge: number) => {
    const known = list.get(key);
    if (known) known.push(edge);
    else list.set(key, [edge]);
  };
  const ends = (i: number) => {
    const j = i ? i - 1 : n - 1;
    return [flat[j * 2], flat[j * 2 + 1], flat[i * 2], flat[i * 2 + 1]];
  };
  for (let i = 0; i < n; i++) {
    const [ax, az, bx, bz] = ends(i);
    const last = Math.floor(Math.max(az, bz) / CELL);
    for (let k = Math.floor(Math.min(az, bz) / CELL); k <= last; k++)
      file(strips, k, i);
    // Points along the edge, close enough that no square slips through.
    const steps = Math.max(Math.ceil(Math.hypot(bx - ax, bz - az) / CELL), 1);
    const wide = reach + CELL / 2;
    const cells = new Set<number>();
    for (let s = 0; s <= steps; s++) {
      const x = ax + ((bx - ax) * s) / steps;
      const z = az + ((bz - az) * s) / steps;
      for (let u = x - wide; u < x + wide + CELL; u += CELL)
        for (let v = z - wide; v < z + wide + CELL; v += CELL)
          cells.add(cellOf(u, v));
    }
    for (const cell of cells) file(near, cell, i);
  }
  return (x: number, z: number) => {
    let best = Number.POSITIVE_INFINITY;
    for (const i of near.get(cellOf(x, z)) ?? []) {
      const [ax, az, bx, bz] = ends(i);
      const [dx, dz] = [bx - ax, bz - az];
      const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
      const s = Math.min(Math.max(t, 0), 1);
      best = Math.min(best, Math.hypot(ax + dx * s - x, az + dz * s - z));
    }
    let inside = false;
    for (const i of strips.get(Math.floor(z / CELL)) ?? []) {
      const [ax, az, bx, bz] = ends(i);
      if (bz > z !== az > z && x < ((ax - bx) * (z - bz)) / (az - bz) + bx)
        inside = !inside;
    }
    return inside ? best : -best;
  };
}

/**
 * Appends x, y, z, turn and size of every boulder of one breakwater. `low` is
 * the water's edge and `top` the height of the heap.
 */
export function heap(
  flat: ArrayLike<number>,
  low: number,
  top: number,
  out: number[],
) {
  let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < flat.length; i += 2) {
    x0 = Math.min(x0, flat[i]);
    x1 = Math.max(x1, flat[i]);
    z0 = Math.min(z0, flat[i + 1]);
    z1 = Math.max(z1, flat[i + 1]);
  }
  // Rows shifted by half a step pack closer than a square grid.
  const row = STEP * 0.87;
  const [u0, u1] = [Math.floor(x0 / STEP) - 1, Math.ceil(x1 / STEP) + 1];
  const [v0, v1] = [Math.floor(z0 / row) - 1, Math.ceil(z1 / row) + 1];
  if ((u1 - u0) * (v1 - v0) > 400000) return;
  // Deeper inside than this the heap is as high as it gets.
  const depth = outline(flat, Math.max(top / 0.6, 1.8));
  for (let v = v0; v <= v1; v++)
    for (let u = u0; u <= u1; u++) {
      const [r, s, t] = [hash(u, v), hash(v, u + 7), hash(u + 31, v)];
      const x = (u + (v & 1) * 0.5 + (r - 0.5) * 0.7) * STEP;
      const z = (v + (s - 0.5) * 0.7) * row;
      const d = depth(x, z);
      if (d < -1.4) continue;
      const rise = Math.min((d + 1.4) * 0.6, top);
      // Smaller rocks lie at the foot and in between.
      const size = (0.62 + 0.62 * t * t) * (d < -0.6 ? 0.8 : 1);
      out.push(x, low - 0.35 + rise * (0.86 + 0.2 * r), z, s * 6.283, size);
      // Along the edge a second layer leans against the core.
      if (d > -0.7 && d < 1.7)
        out.push(
          x + (t - 0.5) * 0.9,
          low + 0.55 + Math.max(d, 0) * 0.35,
          z + (r - 0.5) * 0.9,
          t * 6.283,
          0.85 + 0.35 * s,
        );
    }
}
