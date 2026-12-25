// How high the water of the pools below the Burj Khalifa stands, for the pools
// themselves and for the picture of the city that still water shows.
import * as THREE from "three";
import { terraces } from "../terraces";

/** Metres of the water below the rim of its pool. */
export const SINK = 0.02;

const ahead = new THREE.Vector3();

/** Metres from a place to the outline of a pool, 0 inside it. */
function apart(c: Float32Array, x: number, z: number) {
  let [inside, best] = [false, Number.POSITIVE_INFINITY];
  for (let i = 0, j = c.length - 3; i < c.length; j = i, i += 3) {
    const [ax, az, bx, bz] = [c[j], c[j + 2], c[i], c[i + 2]];
    if (az > z !== bz > z && x < ((ax - bx) * (z - bz)) / (az - bz) + bx)
      inside = !inside;
    const [dx, dz] = [bx - ax, bz - az];
    const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
    const k = Math.min(Math.max(t, 0), 1);
    best = Math.min(best, Math.hypot(ax + dx * k - x, az + dz * k - z));
  }
  return inside ? 0 : best;
}

/**
 * Height of the pool that somebody on the terraces looks at, null elsewhere. The
 * mirrored picture is right for one height of water at a time.
 */
export function mirrorLevel(eye: THREE.Camera): number | null {
  const { x, y, z } = eye.position;
  if (x < -30 || x > 130 || z < -40 || z > 175 || y > 60) return null;
  eye.getWorldDirection(ahead);
  const level = Math.hypot(ahead.x, ahead.z) || 1;
  const [px, pz] = [x + (ahead.x / level) * 9, z + (ahead.z / level) * 9];
  let [best, height]: [number, number | null] = [14, null];
  for (const { kind, corners } of terraces()) {
    if (kind !== "water" || corners[1] - SINK > y - 0.1) continue;
    const d = apart(corners, px, pz);
    if (d < best) [best, height] = [d, corners[1] - SINK];
  }
  return height;
}
