// The stepped gardens between the Burj Khalifa and the lake. The terrain grid
// is far too coarse for them, so it stays as it is, a little lower, and these
// surfaces lie on top of it. They meet corner by corner; where two of them have
// different heights there is a wall between them.
import earcut from "earcut";
import { terraceData } from "./terrace-data";

export type TerraceKind =
  | "water"
  | "deck"
  | "opening"
  | "slabs"
  | "setts"
  | "bed"
  | "lawn"
  | "plaza"
  | "ramp"
  | "steps";

export interface Terrace {
  id: string;
  kind: TerraceKind;
  /** Corners round the surface: x, height, z in world metres. */
  corners: Float32Array;
  /** Triangles between them, seen from above. */
  index: number[];
  /** Least and greatest x and z. */
  box: readonly [number, number, number, number];
}

/**
 * Swaps the sides that pairs of triangles share until no triangle is slimmer than
 * it has to be. Along a path the heights are then taken from its two edges right
 * beside a place, not from corners far down the path.
 */
function even(index: number[], p: number[]) {
  const way = (a: number, b: number, c: number) =>
    (p[b * 2] - p[a * 2]) * (p[c * 2 + 1] - p[a * 2 + 1]) -
    (p[b * 2 + 1] - p[a * 2 + 1]) * (p[c * 2] - p[a * 2]);
  /** Cotangent of the angle at `c`, over which a and b are seen. */
  const cot = (a: number, b: number, c: number) => {
    const [ux, uz] = [p[a * 2] - p[c * 2], p[a * 2 + 1] - p[c * 2 + 1]];
    const [vx, vz] = [p[b * 2] - p[c * 2], p[b * 2 + 1] - p[c * 2 + 1]];
    return (ux * vx + uz * vz) / (Math.abs(ux * vz - uz * vx) || 1e-9);
  };
  // Every swap makes the whole more even, so this comes to an end by itself.
  for (let round = 0, more = true; more && round < 200; round++) {
    more = false;
    const sides = new Map<string, number>();
    const done = new Set<number>();
    for (let i = 0; i < index.length; i++) {
      const t = i - (i % 3);
      if (done.has(t)) continue;
      const [a, b] = [index[i], index[t + ((i + 1) % 3)]];
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      const other = sides.get(key);
      sides.set(key, i);
      if (other === undefined) continue;
      const u = other - (other % 3);
      if (done.has(t) || done.has(u)) continue;
      const [c, d] = [index[t + ((i + 2) % 3)], index[u + ((other + 2) % 3)]];
      // Both angles over the side together must not be more than half a turn.
      if (cot(a, b, c) + cot(a, b, d) > -1e-6) continue;
      if (way(c, d, a) * way(c, d, b) > -1e-6) continue;
      index.splice(t, 3, a, d, c);
      index.splice(u, 3, d, b, c);
      done.add(t).add(u);
      more = true;
    }
  }
  return index;
}

function terrace([id, kind, flat]: (typeof terraceData)[number]): Terrace {
  const corners = new Float32Array(flat.length);
  const outline: number[] = [];
  const box: [number, number, number, number] = [1e9, 1e9, -1e9, -1e9];
  for (let i = 0; i < flat.length; i += 3) {
    const [x, z, y] = [flat[i], flat[i + 1], flat[i + 2]];
    corners.set([x, y, z], i);
    outline.push(x, z);
    box[0] = Math.min(box[0], x);
    box[1] = Math.min(box[1], z);
    box[2] = Math.max(box[2], x);
    box[3] = Math.max(box[3], z);
  }
  const index = even(earcut(outline), outline);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * 2, index[i + 1] * 2, index[i + 2] * 2];
    const turn =
      (outline[b] - outline[a]) * (outline[c + 1] - outline[a + 1]) -
      (outline[b + 1] - outline[a + 1]) * (outline[c] - outline[a]);
    // The upper side has to be the front.
    if (turn > 0) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
  }
  return { id, kind, corners, index, box };
}

let list: Terrace[] | null = null;
/** All surfaces; models draw exactly these triangles, so nothing overlaps. */
export function terraces() {
  list ??= terraceData.map(terrace);
  return list;
}

/** The rectangle around all of them, for a quick no. */
const [WEST, NORTH, EAST, SOUTH] = [-29, -32, 118, 163];

/** Height of the terraces at a place in world metres, null beside them. */
export function terraceAt(x: number, z: number): number | null {
  if (x < WEST || x > EAST || z < NORTH || z > SOUTH) return null;
  for (const { corners: p, index, box } of terraces()) {
    if (x < box[0] || z < box[1] || x > box[2] || z > box[3]) continue;
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
      const [ux, uz] = [p[b] - p[a], p[b + 2] - p[a + 2]];
      const [vx, vz] = [p[c] - p[a], p[c + 2] - p[a + 2]];
      const det = ux * vz - uz * vx;
      if (Math.abs(det) < 1e-6) continue;
      const [dx, dz] = [x - p[a], z - p[a + 2]];
      const s = (dx * vz - dz * vx) / det;
      const t = (ux * dz - uz * dx) / det;
      if (s < -1e-4 || t < -1e-4 || s + t > 1.0001) continue;
      return p[a + 1] + s * (p[b + 1] - p[a + 1]) + t * (p[c + 1] - p[a + 1]);
    }
  }
  return null;
}
