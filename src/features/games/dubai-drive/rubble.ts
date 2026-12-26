// Breakwaters: heaps of quarried rock along the coast. The map only knows their
// outline; here it is filled with single boulders, laid like a real slope.
import { hash } from "./mesh";

/** Point kind of a boulder in the tile's instance lists. */
export const BOULDER = 70;
/** Metres between the middles of neighbouring boulders. */
const STEP = 1.5;
/** Boulders along one side of a field, which is filled or left out as a whole. */
const FIELD = 24;
/** Metres from the edge up to which rock lies; yards behind it are level. */
const RIM = 14;

/**
 * Tells how far a point lies inside an outline, negative outside. Only right up
 * to `reach` metres from the edge; beyond, it just says that it is further.
 * Breakwaters have thousands of corners and boulders, so each point only looks
 * at the edges near it, which are sorted into squares of `cell` metres.
 */
export function outline(flat: ArrayLike<number>, reach: number, cell = 4) {
  const n = flat.length / 2;
  const near = new Map<number, number[]>();
  /** Edges by the strip from west to east that they cross. */
  const strips = new Map<number, number[]>();
  const cellOf = (x: number, z: number) =>
    Math.floor(x / cell) * 65536 + Math.floor(z / cell);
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
    const last = Math.floor(Math.max(az, bz) / cell);
    for (let k = Math.floor(Math.min(az, bz) / cell); k <= last; k++)
      file(strips, k, i);
    // Points along the edge, close enough that no square slips through.
    const steps = Math.max(Math.ceil(Math.hypot(bx - ax, bz - az) / cell), 1);
    const wide = reach + cell / 2;
    const cells = new Set<number>();
    for (let s = 0; s <= steps; s++) {
      const x = ax + ((bx - ax) * s) / steps;
      const z = az + ((bz - az) * s) / steps;
      for (let u = x - wide; u < x + wide + cell; u += cell)
        for (let v = z - wide; v < z + wide + cell; v += cell)
          cells.add(cellOf(u, v));
    }
    for (const key of cells) file(near, key, i);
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
    for (const i of strips.get(Math.floor(z / cell)) ?? []) {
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
  // Deeper inside than this the heap is as high as it gets.
  const depth = outline(flat, Math.max(top / 0.6, 1.8));
  const side = FIELD * STEP;
  const shore = outline(flat, side, side);
  const lay = (u: number, v: number) => {
    const [r, s, t] = [hash(u, v), hash(v, u + 7), hash(u + 31, v)];
    const x = (u + (v & 1) * 0.5 + (r - 0.5) * 0.7) * STEP;
    const z = (v + (s - 0.5) * 0.7) * row;
    const d = depth(x, z);
    if (d < -1.4 || (d > RIM && shore(x, z) > RIM)) return;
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
  };
  // The longest are ribbons of several kilometres, and most of the rectangle
  // around one is open water: fields too far from any rock are not looked at.
  for (let b = v0; b <= v1; b += FIELD)
    for (let a = u0; a <= u1; a += FIELD) {
      const middle = shore((a + FIELD / 2) * STEP, (b + FIELD / 2) * row);
      if (middle < side * -0.8) continue;
      for (let v = b; v < b + FIELD && v <= v1; v++)
        for (let u = a; u < a + FIELD && u <= u1; u++) lay(u, v);
    }
}
