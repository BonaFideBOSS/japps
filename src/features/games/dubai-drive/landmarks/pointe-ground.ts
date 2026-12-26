// Paved ground of the building site at the tip of the trunk: the new ring road
// with its kerbs and what is left of the car park beside the mosque. The sand
// between them is the ground of the map itself.
import * as THREE from "three";
import {
  GROUND,
  type Ground,
  groundMaterial,
  refine,
  rights,
} from "./jlt-plaza-ground";
import { LEVEL, type Spot } from "./pointe-plan";

/** Pieces of level ground in one mesh, in metres of the plan. */
export class Paving {
  private position: number[] = [];
  private normal: number[] = [];
  private on: number[] = [];
  private index: number[] = [];

  private corner(b: number, y: number, a: number, n: number[], on: number[]) {
    this.position.push(b, y, -a);
    this.normal.push(...n);
    this.on.push(...on);
    return this.position.length / 3 - 1;
  }

  /** A strip along a line; its edges lie `from` and `to` metres to the right. */
  strip(line: Spot[], [from, to]: [number, number], ground: Ground, y: number) {
    const path = refine(line, 6);
    const right = rights(path);
    path.forEach(([b, a], i) => {
      for (const out of [from, to]) {
        const [p, q] = [b + right[i][0] * out, a + right[i][1] * out];
        this.corner(p, y, q, [0, 1, 0], [p, q, GROUND[ground]]);
      }
      const k = this.position.length / 3;
      if (i) this.index.push(k - 4, k - 3, k - 1, k - 4, k - 1, k - 2);
    });
    return this;
  }

  /** A flat piece inside a ring. */
  area(ring: Spot[], ground: Ground, y: number) {
    const flat = ring.map(([b, a]) => new THREE.Vector2(b, a));
    const first = this.position.length / 3;
    for (const [b, a] of ring)
      this.corner(b, y, a, [0, 1, 0], [b, a, GROUND[ground]]);
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(flat, [])) {
      const [p, q, r] = [ring[i], ring[j], ring[k]];
      const area =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      const order = area > 0 ? [i, j, k] : [i, k, j];
      this.index.push(...order.map((v) => first + v));
    }
    return this;
  }

  /** Kerb stones to the right of a line whose road lies on the left. */
  kerb(line: Spot[], out: number, high = 0.16, y = 0) {
    const path = refine(line, 3);
    const right = rights(path);
    const side = Math.sign(out);
    const profile: [number, number, number, number][] = [
      [0, -0.1, -1, 0],
      [0, high, -1, 0],
      [0, high, 0, 1],
      [0.16, high, 0, 1],
      [0.16, high, 1, 0],
      [0.16, -0.25, 1, 0],
    ];
    const n = profile.length;
    let along = 0;
    path.forEach(([b, a], i) => {
      if (i) along += Math.hypot(b - path[i - 1][0], a - path[i - 1][1]);
      const [rb, ra] = right[i];
      for (const [u, h, flat, up] of profile) {
        const d = out + u * side;
        this.corner(
          b + rb * d,
          y + h,
          a + ra * d,
          [rb * flat * side, up, -ra * flat * side],
          [Math.max(h, 0), along, GROUND.kerb],
        );
      }
      if (!i) return;
      const k = this.position.length / 3 - n;
      for (const j of [0, 2, 4]) {
        const order = [
          k - n + j,
          k + j + 1,
          k + j,
          k - n + j,
          k - n + j + 1,
          k + j + 1,
        ];
        this.index.push(...(side > 0 ? order : order.reverse()));
      }
    });
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    const count = this.normal.length / 3;
    const four = new Int8Array(count * 4);
    this.normal.forEach((v, i) => {
      four[Math.floor(i / 3) * 4 + (i % 3)] = Math.round(v * 127);
    });
    g.setAttribute("normal", new THREE.BufferAttribute(four, 4, true));
    g.setAttribute("aOn", new THREE.Float32BufferAttribute(this.on, 3));
    g.setIndex(this.index);
    const mesh = new THREE.Mesh(g, groundMaterial());
    mesh.receiveShadow = true;
    return mesh;
  }
}

export { LEVEL };
