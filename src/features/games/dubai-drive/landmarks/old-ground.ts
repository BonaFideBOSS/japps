// The ground of old Dubai on both banks of the creek, so that paving, walls and
// steps of large models follow it. The same heights and the same triangles as
// the terrain of the map, see heightAt in grid.ts.
import * as THREE from "three";
import type { Point } from "./kit";

const STEP = 50;
const [X, Z] = [1850, -7950];
/** Metres above the sea every 50 m, x to the right and z downwards. */
// biome-ignore format: a table of heights
const NODES = [
[0,1.2,1.6,1.6,1.8,2.1,2.4,2.8,3.1,3.5,3.9,4.2,4.4,4.6,4.8,4.8,4.9,4.8,4.7,4.6,4.5],
[1.2,1.6,1.6,1.6,1.7,2,2.3,2.6,3,3.3,3.6,3.9,4.1,4.2,4.3,4.4,4.3,4.3,4.2,4,3.9],
[1.6,1.6,1.6,1.6,1.7,2,2.2,2.5,2.8,3.1,3.3,3.5,3.7,3.8,3.9,3.9,3.8,3.7,3.6,3.5,3.3],
[1.6,1.6,1.6,1.6,1.7,2,2.2,2.4,2.6,2.9,3,3.2,3.3,3.4,3.4,3.4,3.3,3.3,3.1,3,2.8],
[1.6,1.6,1.6,1.7,1.8,2,2.2,2.4,2.5,2.7,1.4,1.5,0,0,0,0,0,0,0,0,0],
[1.6,1.6,1.7,1.8,2,2.1,2.3,2.4,1.9,0,0,0,0,0,0,0,0,0,0,0,0],
[0.4,1.9,2,2.1,2.2,2.3,1.8,0.6,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,1.1,1.2,1.2,0.6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
[0,0,0,0,0,0,0,0.8,1.7,3.2,3.2,3.2,3.1,3.1,3,2.8,2.7,1.9,2.3,1.6,1.5],
[0,0,0.9,1.8,1.8,2.7,3.6,3.7,3.7,3.7,3.6,3.6,3.5,3.4,3.3,3.1,3,2.8,2.6,2.4,2.2],
[3.7,3.9,4,4.1,4.1,4.2,4.2,4.2,4.2,4.2,4.1,4.1,4,3.9,3.7,3.6,3.4,3.2,3,2.7,2.5],
[4.4,4.5,4.6,4.7,4.8,4.8,4.8,4.8,4.8,4.8,4.7,4.6,4.5,4.4,4.3,4.1,3.9,3.7,3.4,3.2,2.9],
[4.9,5.1,5.2,5.3,5.4,5.4,5.4,5.4,5.4,5.4,5.3,5.2,5.1,5,4.8,4.7,4.5,4.2,4,3.7,3.4],
[5.5,5.6,5.8,5.9,6,6,6,6,6,6,5.9,5.8,5.7,5.6,5.5,5.3,5,4.8,4.5,4.2,3.9],
[5.9,6.1,6.3,6.4,6.5,6.5,6.6,6.6,6.6,6.5,6.5,6.4,6.3,6.2,6.1,5.9,5.7,5.4,5.1,4.8,4.5],
];

/** Height of the terrain at a place in world metres. */
export function groundAt(x: number, z: number) {
  const [gx, gz] = [(x - X) / STEP, (z - Z) / STEP];
  const i = Math.min(Math.max(Math.floor(gx), 0), NODES[0].length - 2);
  const j = Math.min(Math.max(Math.floor(gz), 0), NODES.length - 2);
  const [fx, fz] = [gx - i, gz - j];
  const [a, b] = [NODES[j][i], NODES[j][i + 1]];
  const [c, d] = [NODES[j + 1][i], NODES[j + 1][i + 1]];
  return fx > fz
    ? a + fx * (b - a) + fz * (d - b)
    : a + fz * (c - a) + fx * (d - c);
}

/** Lifts every point of a model that stands at `at` to the ground below it. */
export function lay(group: THREE.Group, [x0, z0]: Point) {
  const zero = groundAt(x0, z0);
  group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const p = o.geometry.getAttribute("position");
    for (let i = 0; i < p.count; i++)
      p.setY(i, p.getY(i) + groundAt(x0 + p.getX(i), z0 + p.getZ(i)) - zero);
    o.geometry.computeBoundingSphere();
    o.geometry.computeBoundingBox();
  });
  return group;
}
