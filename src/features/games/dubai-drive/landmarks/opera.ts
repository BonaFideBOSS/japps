import * as THREE from "three";
import { longAxis, type Point, scaled } from "./kit";
import { type Finish, GLASS, LAMP, METAL, STONE } from "./skin";
import { grow, Solid } from "./solid";

/** Dubai Opera: a glass dhow, bow and stern rising from the lakeside. */
export function dubaiOpera(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const [ax, az] = longAxis(ring);
  const along = ([x, z]: Point) => x * ax + z * az;
  const reach = Math.max(...ring.map((p) => Math.abs(along(p))));
  const sheer = (base: number, rise: number) => (x: number, z: number) =>
    base + rise * (Math.abs(along([x, z])) / reach) ** 2.2;
  const hull = refine(ring, 5);
  // Walls lean out like planking: foyer glass low down, bronze louvres above.
  const bronze = "#8b7a66";
  const steps: [number, number, Finish][] = [
    [
      0,
      0.84,
      { kind: GLASS, a: "#4c6872", b: bronze, w: 1.5, h: 7, fw: 0.1, fh: 0.05 },
    ],
    [
      0.36,
      0.92,
      {
        kind: GLASS,
        a: "#4c6872",
        b: bronze,
        w: 1.5,
        h: 3.5,
        fw: 0.14,
        fh: 0.06,
      },
    ],
    [
      0.72,
      0.965,
      {
        kind: GLASS,
        a: "#3f545c",
        b: "#9a8871",
        w: 0.75,
        h: 7,
        fw: 0.42,
        fh: 0.05,
      },
    ],
    [1, 1, { kind: METAL, a: bronze }],
  ];
  const top = sheer(29, 13);
  const y = (t: number) => (t ? (x: number, z: number) => top(x, z) * t : 0);
  for (let i = 0; i < 3; i++) {
    const [[t0, s0, skinOf], [t1, s1]] = [steps[i], steps[i + 1]];
    solid.finish(skinOf);
    solid.wall(
      scaled(hull, s0),
      t0 ? (x, z) => top(x / s0, z / s0) * t0 : 0,
      (x, z) => top(x / s1, z / s1) * t1,
      0.7,
      scaled(hull, s1),
    );
  }
  // Raking timber-coloured ribs give the hull its rhythm.
  solid.finish({ kind: METAL, a: "#a08a6c" });
  hull.forEach((p, i) => {
    if (i % 2) return;
    const at = (t: number, s: number) =>
      new THREE.Vector3(p[0] * s, top(...p) * t, p[1] * s);
    solid.tube(
      [at(0, 0.846), at(0.36, 0.928), at(0.72, 0.973), at(1, 1.006)],
      0.22,
      4,
    );
  });
  // Deep eaves around a roof garden.
  const eave = scaled(hull, 1.05);
  solid.finish({ kind: METAL, a: "#d9d3c6", w: 3, h: 1.5 });
  solid.wall(eave, y(1), (x, z) => top(x, z) + 1.5);
  solid.cap(eave, y(1), true);
  solid.finish({ kind: LAMP, a: "#d9d3c6", b: "#ffc98a" });
  solid.wall(scaled(hull, 1.02), (x, z) => top(x, z) - 0.25, y(1));
  // A sheltered rim, then the roof terrace sunk between bow and stern.
  const rim = scaled(hull, 0.9);
  solid.finish({ kind: METAL, a: "#d9d3c6", w: 3, h: 1.5 });
  solid.cap(eave, (x, z) => top(x, z) + 1.5, false, [rim]);
  solid.wall([...rim].reverse(), 29, (x, z) => top(x, z) + 1.5);
  solid.finish({ kind: STONE, a: "#b9a688", w: 3, h: 0.3 }).cap(rim, 30);
  // The fly tower stays below the raised ends.
  const loft = [
    [-14, -13],
    [-14, 13],
    [16, 13],
    [16, -13],
  ].map(([t, s]): Point => [(t + 12) * ax - s * az, (t + 12) * az + s * ax]);
  solid
    .finish({ kind: METAL, a: "#b8ab96", w: 1.5, h: 8 })
    .wall(loft, 29, 38)
    .finish({ kind: STONE, a: "#b9b1a3" })
    .cap(loft, 38);
  // Steps down to the plaza.
  solid.finish({ kind: STONE, a: "#d9d2c4", w: 1.2, h: 1.2 });
  for (const [d, h] of [
    [6, 0.35],
    [4.5, 0.7],
    [3, 1.05],
  ]) {
    const step = grow(scaled(hull, 0.86), d);
    solid.wall(step, -1, h).cap(step, h);
  }
  const group = new THREE.Group();
  group.add(solid.build(skin));
  return group;
}

/** Same outline with a point at least every `step` metres. */
function refine(ring: Point[], step: number) {
  const list: Point[] = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = Math.max(
      1,
      Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step),
    );
    for (let k = 0; k < n; k++)
      list.push([
        a[0] + ((b[0] - a[0]) * k) / n,
        a[1] + ((b[1] - a[1]) * k) / n,
      ]);
  });
  return list;
}
