// Smooth, organic shapes: rounded limbs that melt into each other, meshed on
// a grid of small cells (naive surface nets).

import * as THREE from "three";
import type { Vec } from "./coat";

/** From one point to another, thinning from r0 to r1. */
export type Limb = [Vec, Vec, number, number];

/** `melt` is how far apart limbs already flow together; y < 0 is cut off. */
export function blob(limbs: Limb[], cell: number, melt: number, flat: Vec) {
  // Written out by hand: this runs a few hundred thousand times.
  const parts = limbs.map(([a, b, r0, r1]) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    return { a, d, r0, r: r1 - r0, l: d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1 };
  });
  const [fx, fy, fz] = flat;
  const field = (x: number, y: number, z: number) => {
    let sum = 0;
    for (const { a, d, r0, r, l } of parts) {
      const px = x - a[0];
      const py = y - a[1];
      const pz = z - a[2];
      let t = (px * d[0] + py * d[1] + pz * d[2]) / l;
      t = Math.max(0, Math.min(t, 1));
      const u = (px - d[0] * t) * fx;
      const v = (py - d[1] * t) * fy;
      const w = (pz - d[2] * t) * fz;
      sum += Math.exp((r0 + r * t - Math.sqrt(u * u + v * v + w * w)) / melt);
    }
    return -melt * Math.log(sum + 1e-30);
  };
  const lo = [1e9, 0, 1e9];
  const hi = [-1e9, -1e9, -1e9];
  for (const [a, b, r0, r1] of limbs)
    for (const [p, r] of [
      [a, r0],
      [b, r1],
    ] as const)
      for (let k = 0; k < 3; k++) {
        lo[k] = k === 1 ? 0 : Math.min(lo[k], p[k] - r * 1.6 - cell);
        hi[k] = Math.max(hi[k], p[k] + r * 1.6 + cell * 2);
      }
  const n = lo.map((v, k) => Math.ceil((hi[k] - v) / cell) + 1);
  const at = (i: number, j: number, k: number) => (k * n[1] + j) * n[0] + i;
  const values = new Float32Array(n[0] * n[1] * n[2]);
  // Blocks of cells far from every limb take the value in their middle.
  const size = 5;
  const far = size * cell * 0.87 * Math.max(...flat) + cell * 2;
  for (let c = 0; c < n[2]; c += size)
    for (let b = 0; b < n[1]; b += size)
      for (let a = 0; a < n[0]; a += size) {
        const [x, y, z] = [a, b, c].map(
          (v, q) => lo[q] + (v + (size - 1) / 2) * cell,
        );
        const rough = field(x, y, z);
        const plain = Math.abs(rough) > far;
        for (let k = c; k < Math.min(c + size, n[2]); k++)
          for (let j = b; j < Math.min(b + size, n[1]); j++)
            for (let i = a; i < Math.min(a + size, n[0]); i++)
              values[at(i, j, k)] = plain
                ? rough
                : field(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
      }
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const seat = new Int32Array(values.length).fill(-1);
  for (let k = 0; k < n[2] - 1; k++)
    for (let j = 0; j < n[1] - 1; j++)
      for (let i = 0; i < n[0] - 1; i++) {
        const sum = [0, 0, 0];
        let cuts = 0;
        for (let e = 0; e < 12; e++) {
          // The twelve edges of a cell: four along each axis.
          const axis = e >> 2;
          const o = [0, 0, 0];
          o[(axis + 1) % 3] = e & 1;
          o[(axis + 2) % 3] = (e >> 1) & 1;
          const a = values[at(i + o[0], j + o[1], k + o[2])];
          o[axis] = 1;
          const b = values[at(i + o[0], j + o[1], k + o[2])];
          if (a < 0 === b < 0) continue;
          o[axis] = a / (a - b);
          for (let q = 0; q < 3; q++) sum[q] += o[q];
          cuts++;
        }
        if (!cuts) continue;
        const p = [i, j, k].map((v, q) => lo[q] + (v + sum[q] / cuts) * cell);
        const h = cell * 0.5;
        const g = [
          field(p[0] + h, p[1], p[2]) - field(p[0] - h, p[1], p[2]),
          field(p[0], p[1] + h, p[2]) - field(p[0], p[1] - h, p[2]),
          field(p[0], p[1], p[2] + h) - field(p[0], p[1], p[2] - h),
        ];
        const l = Math.hypot(g[0], g[1], g[2]) || 1;
        seat[at(i, j, k)] = position.length / 3;
        position.push(p[0], p[1], p[2]);
        normal.push(g[0] / l, g[1] / l, g[2] / l);
      }
  const step = [1, n[0], n[0] * n[1]];
  for (let k = 1; k < n[2] - 1; k++)
    for (let j = 0; j < n[1] - 1; j++)
      for (let i = 1; i < n[0] - 1; i++) {
        const c = at(i, j, k);
        for (let axis = 0; axis < 3; axis++) {
          const inside = values[c] < 0;
          if (inside === values[c + step[axis]] < 0) continue;
          const [u, v] = [step[(axis + 1) % 3], step[(axis + 2) % 3]];
          if (j === 0 && axis !== 1) continue;
          const [p, q, r, s] = [
            seat[c - u - v],
            seat[c - v],
            seat[c],
            seat[c - u],
          ];
          if (Math.min(p, q, r, s) < 0) continue;
          if (inside) index.push(p, q, r, p, r, s);
          else index.push(p, r, q, p, s, r);
        }
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}
