// Paving of the plazas before the clusters of Jumeirah Lakes Towers: slabs with
// bands of darker pavers, setts, kerbs and the asphalt up to them, one mesh in the
// material of the corner of Cluster M, see jlt-plaza-ground.ts.
import * as THREE from "three";
import {
  curve,
  GROUND,
  type Ground,
  groundMaterial,
  refine,
  rights,
} from "./jlt-plaza-ground";
import type { Spot } from "./jlt-plaza-plan";

export { curve, type Ground, type Spot };

/** Height of the street at a place of the lattice, metres above the model's foot. */
export type Lie = (b: number, a: number) => number;
/** The paving lies so far above the street, its kerbs a little higher. */
export const PAVED = 0.19;

/**
 * Bands come every 3.3 m from the middle of the lattice, both ways. Its lengths are
 * counted from a far multiple of that: near nought the shader leaves some out.
 */
const PERIOD = 3.3;
const START = PERIOD * 100;

/** Pieces of ground on a lattice: b metres to the right, a metres ahead. */
export class Paving {
  private position: number[] = [];
  private normal: number[] = [];
  private on: number[] = [];
  private index: number[] = [];
  private lie: Lie;

  constructor(lie: Lie) {
    this.lie = lie;
  }

  private corner(
    b: number,
    y: number,
    a: number,
    [x, up, z]: [number, number, number],
    on: [number, number, number],
  ) {
    this.position.push(b, y, -a);
    this.normal.push(x, up, z);
    this.on.push(...on);
    return this.position.length / 3 - 1;
  }

  /**
   * A flat piece over an outline, `up` metres above the paving. `worn` is the age of
   * asphalt as in roads.ts, 1 to 15.
   */
  lay(ring: Spot[], ground: Ground, up = 0, holes: Spot[][] = [], worn = 0) {
    const all = [ring, ...holes];
    const flat = all.map((r) => r.map(([b, a]) => new THREE.Vector2(b, a)));
    const first = this.position.length / 3;
    const spots = all.flat();
    for (const [b, a] of spots)
      this.corner(
        b,
        this.lie(b, a) + PAVED + up,
        a,
        [0, 1, 0],
        // Less than half of the way to the next kind of ground.
        [b, a + START, GROUND[ground] + worn / 32],
      );
    const [outer, ...inner] = flat;
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(outer, inner)) {
      const [p, q, r] = [spots[i], spots[j], spots[k]];
      const area =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      // b, a and up form a frame in which this order faces the sky.
      const [m, n] = area > 0 ? [j, k] : [k, j];
      this.index.push(first + i, first + m, first + n);
    }
    return this;
  }

  /** A ribbon from `from` to `to` metres right of a line, its pattern along it. */
  strip(line: Spot[], ground: Ground, [from, to]: Spot, up = 0) {
    const path = refine(line, 3);
    const right = rights(path);
    let along = START;
    path.forEach(([b, a], i) => {
      if (i) along += Math.hypot(b - path[i - 1][0], a - path[i - 1][1]);
      for (const out of [from, to]) {
        const [p, q] = [b + right[i][0] * out, a + right[i][1] * out];
        this.corner(
          p,
          this.lie(p, q) + PAVED + up,
          q,
          [0, 1, 0],
          [Math.abs(out - from), along, GROUND[ground]],
        );
      }
      const k = this.position.length / 3;
      if (!i) return;
      const order = [k - 4, k - 3, k - 1, k - 4, k - 1, k - 2];
      if (to < from) order.reverse();
      this.index.push(...order);
    });
    return this;
  }

  /** Kerb stones to the right of a line; the street lies on its left, lower. */
  kerb(line: Spot[], ground: Ground = "kerb", wide = 0.15, high = 0.012) {
    const path = refine(line, 4);
    const right = rights(path);
    // Foot, chamfer, top and back: metres right, height, and their normals.
    const profile: [number, number, number, number][] = [
      [0, -PAVED - 0.06, -1, 0],
      [0, high - 0.03, -1, 0],
      [0.03, high, 0, 1],
      [wide, high, 0, 1],
      [wide, high, 1, 0],
      [wide, -0.12, 1, 0],
    ];
    const n = profile.length;
    let along = 0;
    path.forEach(([b, a], i) => {
      if (i) along += Math.hypot(b - path[i - 1][0], a - path[i - 1][1]);
      const [rb, ra] = right[i];
      const y = this.lie(b, a) + PAVED;
      for (const [out, h, side, top] of profile)
        this.corner(
          b + rb * out,
          y + h,
          a + ra * out,
          [rb * side, top, -ra * side],
          [Math.max(h + PAVED, 0), along, GROUND[ground]],
        );
      if (!i) return;
      const k = this.position.length / 3 - n;
      for (const j of [0, 1, 2, 4])
        this.index.push(
          k - n + j,
          k + j + 1,
          k + j,
          k - n + j,
          k - n + j + 1,
          k + j + 1,
        );
    });
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    const count = this.position.length / 3;
    const normal = new Int8Array(count * 4);
    for (let i = 0; i < count; i++)
      for (let k = 0; k < 3; k++)
        normal[i * 4 + k] = Math.round(this.normal[i * 3 + k] * 127);
    g.setAttribute("normal", new THREE.BufferAttribute(normal, 4, true));
    g.setAttribute("aOn", new THREE.Float32BufferAttribute(this.on, 3));
    g.setIndex(this.index);
    const mesh = new THREE.Mesh(g, groundMaterial());
    mesh.receiveShadow = true;
    return mesh;
  }
}

/** A square of the lattice about a place, as a ring. */
export const square = ([b, a]: Spot, half: number): Spot[] => [
  [b - half, a - half],
  [b + half, a - half],
  [b + half, a + half],
  [b - half, a + half],
];
