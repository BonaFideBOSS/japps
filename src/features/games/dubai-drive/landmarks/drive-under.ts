// Drives that lead in under a house: its walls stop where one passes, and the way
// inside has walls, a ceiling and lamps of its own.
import * as THREE from "three";
import { type Finish, lamp, type Model, type Vec } from "./coat";
import type { Point } from "./kit";

export interface Drive {
  /** Ground that has to stay free, a little beyond the walls of the house. */
  floor: Point[];
  /** Outline of the ceiling. */
  roof: Point[];
  /** Its own walls, the drive on their right. */
  walls: Point[][];
  lamps: Point[];
}

/** The same drive with all its places moved. */
export const moved = (
  { floor, roof, walls, lamps }: Drive,
  to: (p: Point) => Point,
): Drive => ({
  floor: floor.map(to),
  roof: roof.map(to),
  walls: walls.map((line) => line.map(to)),
  lamps: lamps.map(to),
});

/** Is a place inside of an outline? */
function holds(ring: Point[], [x, z]: Point) {
  let odd = false;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az))
      odd = !odd;
  });
  return odd;
}

/** Stretches of a straight wall that no drive passes, in metres from a. */
export function freeOf(a: Point, b: Point, drives: Drive[]): Point[] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.ceil(l / 0.2);
  const parts: Point[] = [];
  let from = -1;
  for (let k = 0; k <= n; k++) {
    const t = (k + 0.5) / n;
    const at: Point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const free = k < n && !drives.some(({ floor }) => holds(floor, at));
    if (free && from < 0) from = k;
    if (!free && from >= 0) {
      parts.push([(from * l) / n, (k * l) / n]);
      from = -1;
    }
  }
  return parts;
}

/** Parts of a closed outline that no drive passes, the outside on their right. */
export function between(ring: Point[], drives: Drive[]): Point[][] {
  const twice = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);
  const p = twice > 0 ? [...ring].reverse() : ring;
  const parts: Point[][] = [];
  let part: Point[] | null = null;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2) || 1;
    const at = (k: number): Point => [
      a[0] + ((b[0] - a[0]) * k) / n,
      a[1] + ((b[1] - a[1]) * k) / n,
    ];
    for (let k = 0; k < n; k++) {
      const free = !drives.some(({ floor }) => holds(floor, at(k + 0.5)));
      if (free && !part) {
        part = [at(k)];
        parts.push(part);
      } else if (!free && part) {
        if (k) part.push(at(k));
        part = null;
      }
    }
    part?.push(b);
  });
  return parts;
}

/** Walls round an outline with a flat top, open below `head` where a drive passes. */
export function pierced(
  m: Model,
  ring: Point[],
  [y0, head, y1]: [number, number, number],
  [wall, lid]: [Finish, Finish],
  drives: Drive[],
) {
  const parts = between(ring, drives);
  if (parts.length === 1 && parts[0].length === ring.length + 1)
    return m.solid(ring, y0, y1, wall, lid);
  m.solid(ring, head, y1, wall, lid);
  for (const part of parts)
    m.run(
      part.map(([x, z]): Vec => [x, 0, z]),
      [
        [0, y0],
        [0, head],
      ],
      wall,
    );
  return m;
}

/** What one sees inside: walls, ceiling and a row of lamps. */
export function passage(
  m: Model,
  { roof, walls, lamps }: Drive,
  head: number,
  [wall, ceiling]: [Finish, Finish],
) {
  for (const line of walls)
    m.run(
      line.map(([x, z]): Vec => [x, 0, z]),
      [
        [0, -0.3],
        [0, head],
      ],
      wall,
    );
  const under = new THREE.BufferGeometry();
  under.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      roof.flatMap(([x, z]) => [x, head - 0.03, z]),
      3,
    ),
  );
  under.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      roof.flatMap(() => [0, -1, 0]),
      3,
    ),
  );
  under.setIndex(
    THREE.ShapeUtils.triangulateShape(
      roof.map(([x, z]) => new THREE.Vector2(x, z)),
      [],
    ).flatMap(([a, b, c]) => {
      const [p, q, r] = [roof[a], roof[b], roof[c]];
      const turn =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      return turn > 0 ? [a, b, c] : [a, c, b];
    }),
  );
  m.add(under, ceiling);
  for (const [x, z] of lamps)
    m.box([x, head - 0.1, z], [1.2, 0.05, 0.36], lamp("#fff0da", 0.9));
}
