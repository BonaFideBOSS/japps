// Roads of the corner that lie on models: a place along and beside a line, and
// surfaces, kerbs, barriers and paint that follow it.
import * as THREE from "three";
import { type Finish, paint, type Vec } from "./coat";
import { GROUND, type Ground, groundMaterial } from "./jlt-plaza-ground";
import { soft } from "./kg-kit";
import { mergeGeometries, type Point } from "./kit";
import { near, rod, type Street } from "./street-kit";

/** Metres along a line, metres to its right and a height, as a place. */
export type Way = (s: number, right: number, y: number) => Vec;

/** Value at x on a line through [x, value] points, straight between them. */
export function level(line: Point[], x: number) {
  let i = 1;
  while (i < line.length - 1 && x > line[i][0]) i++;
  const [a, b] = [line[i - 1], line[i]];
  const t = Math.min(Math.max((x - a[0]) / (b[0] - a[0]), 0), 1);
  return a[1] + (b[1] - a[1]) * t;
}

/** Makes a way of a line of corners, which are rounded; its ends run on. */
export function way(line: Point[]): Way {
  const path = soft(line, 4);
  const far = [0];
  for (let i = 1; i < path.length; i++)
    far.push(
      far[i - 1] +
        Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
    );
  const spot = (s: number): Point => {
    let i = 1;
    while (i < path.length - 1 && s > far[i]) i++;
    const t = (s - far[i - 1]) / (far[i] - far[i - 1]);
    const [a, b] = [path[i - 1], path[i]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  return (s, right, y) => {
    const [[ax, az], [x, z], [bx, bz]] = [spot(s - 2), spot(s), spot(s + 2)];
    const l = Math.hypot(bx - ax, bz - az);
    return [x - ((bz - az) / l) * right, y, z + ((bx - ax) / l) * right];
  };
}

/** Even steps from a to b, both included. */
export const steps = (a: number, b: number, size: number) => {
  const n = Math.max(Math.round((b - a) / size), 1);
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};

/** Faces between lines of places, seen from the left of their direction. */
export function skin(
  m: Street,
  at: number[],
  profile: (s: number) => Vec[],
  look: Finish,
) {
  const rows = at.map(profile);
  for (let k = 1; k < rows[0].length; k++) {
    let far = 0;
    const along = rows.map((r, i) => {
      if (i)
        far += Math.hypot(
          r[k][0] - rows[i - 1][k][0],
          r[k][2] - rows[i - 1][k][2],
        );
      return far;
    });
    const wide = Math.hypot(...rows[0][k].map((v, i) => v - rows[0][k - 1][i]));
    m.sheet(
      rows.length - 1,
      1,
      (u, v) => rows[Math.round(u * (rows.length - 1))][v ? k : k - 1],
      look,
      [along[along.length - 1], wide],
    );
  }
}

/** A road surface or paving of the ground's own material, right to left. */
export function surface(
  at: number[],
  edges: (s: number) => [Vec, Vec],
  ground: Ground,
) {
  const position: number[] = [];
  const on: number[] = [];
  const index: number[] = [];
  let far = 0;
  at.forEach((s, i) => {
    const [a, b] = edges(s);
    if (i)
      far += Math.hypot(
        a[0] - position[position.length - 6],
        a[2] - position[position.length - 4],
      );
    position.push(...a, ...b);
    const wide = Math.hypot(b[0] - a[0], b[2] - a[2]);
    on.push(0, -far - 40, GROUND[ground], wide, -far - 40, GROUND[ground]);
    const k = i * 2;
    if (i) index.push(k - 2, k, k + 1, k - 2, k + 1, k - 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("aOn", new THREE.Float32BufferAttribute(on, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  // Every surface looks up, whichever way its line runs.
  const n = g.getAttribute("normal");
  if (n.getY(0) < 0) {
    for (let i = 0; i < index.length; i += 3)
      [index[i], index[i + 1]] = [index[i + 1], index[i]];
    g.setIndex(index);
    g.computeVertexNormals();
  }
  return g;
}

/** Road surfaces of this corner in one mesh. */
export function paveAll(list: THREE.BufferGeometry[]) {
  const mesh = new THREE.Mesh(mergeGeometries(list), groundMaterial());
  mesh.receiveShadow = true;
  return mesh;
}

/** Pale concrete of barriers and kerbs. */
export const CAST = paint("#d3c9b5", 0.12);

/** Steel rail of four bars on tapered posts, one at every place. */
export function rail(m: Street, line: Vec[], look: Finish, high: number) {
  for (const [y, r] of [
    [high - 0.05, 0.05],
    [high * 0.68, 0.032],
    [high * 0.44, 0.032],
    [high * 0.2, 0.032],
  ])
    rod(
      m,
      line.map(([x, h, z]): Vec => [x, h + y, z]),
      r,
      look,
      4,
    );
  line.forEach(([x, y, z], i) => {
    const [a, b] = [line[Math.max(i - 1, 0)], line[i + 1] ?? line[i]];
    const turn = Math.atan2(a[2] - b[2], b[0] - a[0]);
    m.at(x, y, z, turn, () =>
      m.tower(
        [
          {
            y: 0,
            p: [
              [-0.07, -0.16],
              [-0.07, 0.16],
              [0.07, 0.16],
              [0.07, -0.16],
            ],
          },
          {
            y: high,
            p: [
              [-0.05, -0.06],
              [-0.05, 0.06],
              [0.05, 0.06],
              [0.05, -0.06],
            ],
          },
        ],
        look,
        look,
      ),
    );
  });
}

/** Concrete barrier with its joints; `feet` are its two heights below. */
export function barrier(
  m: Street,
  place: Way,
  line: number[],
  right: (s: number) => number,
  feet: (s: number) => [number, number],
  top: (s: number) => number,
  wide = 0.3,
) {
  skin(
    m,
    line,
    (s) => {
      const [r, [a, b], y] = [right(s), feet(s), top(s)];
      return [
        place(s, r + wide, a),
        place(s, r + wide * 0.45, a + 0.35),
        place(s, r + wide * 0.38, y),
        place(s, r - wide * 0.38, y),
        place(s, r - wide * 0.45, Math.min(b + 0.35, y)),
        place(s, r - wide, b),
      ];
    },
    CAST,
  );
  near(m, () => {
    for (const s of steps(line[0], line[line.length - 1], 2.4)) {
      const [x, , z] = place(s, right(s), 0);
      const [p, , q] = place(s + 0.5, right(s), 0);
      const [low, high] = [Math.min(...feet(s)), top(s)];
      m.box(
        [x, low, z],
        [0.03, high - low + 0.01, wide * 1.35],
        paint("#8b8881"),
        Math.atan2(z - q, p - x),
      );
    }
  });
}
