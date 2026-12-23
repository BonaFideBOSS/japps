// Breakwaters: heaps of quarried rock along the coast. The map only knows their
// outline; here it is filled with single boulders, laid like a real slope.
import { hash, inside } from "./mesh";

/** Point kind of a boulder in the tile's instance lists. */
export const BOULDER = 70;
/** Metres between the middles of neighbouring boulders. */
const STEP = 1.5;

/** Distance from a point to the outline, positive inside. */
function depth(flat: ArrayLike<number>, x: number, z: number) {
  const n = flat.length / 2;
  let best = Infinity;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [ax, az] = [flat[j * 2], flat[j * 2 + 1]];
    const [dx, dz] = [flat[i * 2] - ax, flat[i * 2 + 1] - az];
    const l = dx * dx + dz * dz || 1;
    const t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / l, 0), 1);
    best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z));
  }
  return inside(flat, n, x, z) ? best : -best;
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
  for (let v = v0; v <= v1; v++)
    for (let u = u0; u <= u1; u++) {
      const [r, s, t] = [hash(u, v), hash(v, u + 7), hash(u + 31, v)];
      const x = (u + (v & 1) * 0.5 + (r - 0.5) * 0.7) * STEP;
      const z = (v + (s - 0.5) * 0.7) * row;
      const d = depth(flat, x, z);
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
