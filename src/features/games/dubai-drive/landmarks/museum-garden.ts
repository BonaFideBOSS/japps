// What grows and stands on the hill of the Museum of the Future: planted
// beds, round skylights, the entrance arch and the mirrored hand beside it.

import * as THREE from "three";
import { blob, type Limb } from "./blob";
import { chrome, lamp, leaf, Model, metal, paint, type Vec } from "./coat";

type Slope = (a: number, t: number) => THREE.Vector3;

const GREENS = ["#47602c", "#4f6733", "#64733a", "#707a44", "#425a2a"].map(
  (hex) => leaf(hex),
);
const STEEL = metal("#cfd3d4", 0.3);
const WHITE = paint("#e6e5e0", 0.4);
const POOL = lamp("#a9dbe2", 0.5);

/** Three fingers for "win, victory, love", about seven metres tall. */
const FINGERS: Limb[] = [
  [[-0.35, 0, 0], [-0.3, 1.3, 0], 1.45, 1.2],
  [[-0.45, 1.5, 0], [0, 2.75, 0], 1.15, 1.0],
  [[0.2, 1.2, 0.05], [1.5, 1.85, 0.2], 0.85, 0.56],
  [[1.5, 1.85, 0.2], [2.75, 2.1, 0.25], 0.5, 0.42],
  [[2.75, 2.1, 0.25], [3.6, 2.55, 0.25], 0.38, 0.26],
  [[-0.15, 3, 0], [-0.2, 4.7, 0], 0.52, 0.45],
  [[-0.2, 4.7, 0], [-0.25, 6.6, 0], 0.42, 0.34],
  [[0.6, 2.85, 0], [1.3, 4.2, 0], 0.52, 0.44],
  [[1.3, 4.2, 0], [2, 5.55, 0], 0.41, 0.33],
  [[-0.95, 2.8, 0.1], [-1, 3.45, 0.65], 0.52, 0.46],
  [[-1, 3.45, 0.65], [-0.85, 2.35, 1.1], 0.44, 0.38],
  [[-1.55, 2.2, 0.1], [-1.7, 2.8, 0.6], 0.46, 0.42],
  [[-1.7, 2.8, 0.6], [-1.45, 1.8, 0.95], 0.4, 0.34],
];

/** `front` is the distance from the middle to the foot of the hill at the road. */
export function museumGarden(slope: Slope, front: number) {
  const m = new Model(900);
  const lay = (
    [a0, a1]: [number, number],
    [t0, t1]: [number, number],
    green: number,
    up: number,
  ) =>
    m.sheet(
      Math.ceil((a1 - a0) * 60),
      6,
      (u, v) => {
        // Beds end in slanting, wavy lines that follow the slope.
        const wave = Math.sin(u * 7 + green) * 0.03;
        const wide = Math.sqrt(Math.max(1 - (2 * u - 1) ** 2, 0));
        const t = (t0 + t1) / 2 + (t1 - t0) * (v - 0.5) * wide + wave;
        const p = slope(a0 + (a1 - a0) * u, t);
        const rim = v === 0 || v === 1 || u === 0 || u === 1;
        const lumps = Math.sin(u * 91 + v * 13) * Math.sin(u * 47 - v * 29);
        return [p.x, p.y + (rim ? -0.2 : up + lumps * 0.14), p.z];
      },
      GREENS[green % GREENS.length],
    );
  for (let k = 0; k < 44; k++) {
    const r = (n: number) => {
      const v = Math.sin(k * 127.1 + n * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    const a = -((k + r(1) * 0.7) / 44) * Math.PI * 2;
    const t = 0.05 + 0.62 * r(2);
    lay(
      [a - 0.16 - 0.22 * r(3), a + 0.16 + 0.22 * r(4)],
      [t, t + 0.08 + 0.14 * r(5)],
      Math.floor(r(6) * 5),
      0.3 + 0.35 * r(7),
    );
  }
  // Skylights shine up through the lawn on the side of the entrance.
  for (const [a, t] of [
    [0.5, 0.62],
    [0.72, 0.6],
    [0.86, 0.47],
    [0.66, 0.42],
    [1.02, 0.6],
    [1.75, 0.6],
    [2.02, 0.5],
    [2.3, 0.62],
    [3.6, 0.6],
    [3.9, 0.5],
    [4.4, 0.62],
  ]) {
    const p = slope(a, t);
    m.add(
      new THREE.CylinderGeometry(1.05, 1.05, 0.7, 20).translate(
        p.x,
        p.y + 0.35,
        p.z,
      ),
      STEEL,
    );
    m.add(
      new THREE.CylinderGeometry(0.88, 0.88, 0.05, 20).translate(
        p.x,
        p.y + 0.72,
        p.z,
      ),
      POOL,
    );
  }
  // Small trees along the crown.
  for (let k = 0; k < 16; k++) {
    const p = slope((k / 16) * Math.PI * 2 + 0.2, 0.86);
    const h = 2.2 + ((k * 7) % 5) * 0.28;
    m.bar(
      [
        [p.x, p.y - 0.2, p.z],
        [p.x + 0.15, p.y + h * 0.6, p.z],
      ],
      0.07,
      paint("#6b5a45"),
      5,
    );
    for (const [dx, dy, dz, r] of [
      [0, 0.8, 0, 0.9],
      [0.6, 0.65, 0.3, 0.6],
      [-0.5, 0.72, -0.35, 0.65],
    ])
      m.add(
        new THREE.IcosahedronGeometry(r, 1)
          .scale(1, 0.8, 1)
          .translate(p.x + dx, p.y + h * dy, p.z + dz),
        GREENS[k % 3],
      );
  }
  // A broad white arch frames the doors on the side of the road.
  const arch = (r: number, high: number, z: number): Vec[] =>
    Array.from({ length: 21 }, (_, i): Vec => {
      const a = (i / 20) * Math.PI;
      return [
        4 + Math.cos(a) * r,
        -0.2 + Math.sin(a) ** 0.8 * high,
        z - Math.sin(a) * 1.2,
      ];
    });
  const [inner, outer] = [
    arch(8.4, 7, -front - 4.6),
    arch(9.8, 8.4, -front - 3.4),
  ];
  m.sheet(20, 1, (u, v) => (v ? inner : outer)[Math.round(u * 20)], WHITE);
  const deep = arch(8.4, 7, 4 - front);
  m.sheet(20, 1, (u, v) => (v ? deep : inner)[Math.round(u * 20)], WHITE);
  const cover = arch(9.8, 8.4, 4 - front);
  m.sheet(20, 1, (u, v) => (v ? outer : cover)[Math.round(u * 20)], STEEL);

  // Its palm looks away from the museum, the thumb points at the doors.
  const [x, z, turn] = [75.47, -9.37, -0.145];
  // The plinth lies along the lane at its foot, clear of the kerb.
  m.box([x, -0.8, z], [4.4, 1.15, 6.4], paint("#aeaba3"), turn + 0.5);
  m.add(
    blob(FINGERS, 0.15, 0.13, [1, 1, 1.25])
      .rotateY(Math.PI / 2 + turn)
      .translate(x, 0.35, z),
    chrome("#eef0f1"),
  );
  return m.build();
}
