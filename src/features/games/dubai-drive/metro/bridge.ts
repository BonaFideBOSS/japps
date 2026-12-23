// Glazed footbridges from the stations across the roads, and their piers.

import {
  finned,
  louvres,
  Model,
  metal,
  oval,
  paint,
  tile,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";

const GREY = paint("#a9a79f", 0.15);
const ROOF = tile("#c3c8ca", 0.1);
const GLASS = finned("#c9cdce", "#26323a", 3, 0.62);
const SILL = louvres("#a4a8a9", 3, 0.24);
const FRAME = metal("#d3d6d7", 0.2);
const WIDE = 2.7;
/** From the walkway to the top of the roof. */
export const HEAD = 3.5;

const arch = (r: number, lift: number): Point[] =>
  Array.from({ length: 9 }, (_, i): Point => {
    const a = (i / 8) * Math.PI;
    return [Math.cos(a) * r, 2.35 + lift + Math.sin(a) * 1];
  });

export function footbridge(tubes: number[][], posts: number[], floor: number) {
  const m = new Model(700);
  const [cx, cz] = [tubes[0][0], tubes[0][1]];
  for (const tube of tubes) {
    const path: Vec[] = [];
    for (let i = 0; i < tube.length; i += 2)
      path.push([tube[i] - cx, floor, tube[i + 1] - cz]);
    const line = (profile: Point[], finish: typeof GREY) =>
      m.run(path, profile, finish);
    line(
      [
        [-WIDE, -0.7],
        [WIDE, -0.7],
        [WIDE, 0],
      ],
      GREY,
    );
    line(
      [
        [-WIDE, 0],
        [-WIDE, -0.7],
      ],
      GREY,
    );
    for (const [a, b, finish] of [
      [0, 0.75, SILL],
      [0.75, 2.35, GLASS],
    ] as const) {
      line(
        [
          [WIDE, a],
          [WIDE, b],
        ],
        finish,
      );
      line(
        [
          [-WIDE, b],
          [-WIDE, a],
        ],
        finish,
      );
    }
    line(arch(WIDE, 0), ROOF);
    // Both ends are closed; doors and stairs belong to the towers there.
    m.fine = true;
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
      const l = Math.hypot(dx, dz);
      if (l < 3) continue;
      const turn = Math.atan2(-dz, dx);
      const n = Math.max(Math.round(l / 3), 1);
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const ring = [
          [WIDE + 0.14, -0.75],
          ...arch(WIDE + 0.14, 0),
          [-WIDE - 0.14, -0.75],
        ];
        m.at(a[0] + dx * t, floor, a[2] + dz * t, turn, () => {
          m.sheet(
            ring.length - 1,
            1,
            (u, v) => {
              const [z, y] = ring[Math.round(u * (ring.length - 1))];
              return [0.1 - v * 0.2, y, z];
            },
            FRAME,
          );
        });
      }
    }
    m.fine = false;
  }
  for (let i = 0; i < posts.length; i += 4) {
    const [x, z, ground, turn] = posts.slice(i, i + 4);
    post(m, x - cx, z - cz, ground - 0.6, floor - 0.7, turn);
  }
  const group = m.build();
  group.position.set(cx, 0, cz);
  return group;
}

/** Round column with a wide flat head across the bridge. */
function post(
  m: Model,
  x: number,
  z: number,
  y0: number,
  y1: number,
  turn: number,
) {
  const rows: [number, number, number, number][] = [
    [y0, 0.75, 0.75, 2],
    [y1 - 1.7, 0.75, 0.75, 2],
    [y1 - 0.9, 0.85, 1.6, 3],
    [y1 - 0.5, 0.95, 2.5, 6],
    [y1, 0.95, 2.55, 6],
  ];
  const rings = rows.map(([, a, b, power]) => oval(a, b, 12, turn, power));
  m.sheet(
    12,
    rows.length - 1,
    (u, v) => {
      const k = Math.round(v * (rows.length - 1));
      const [ox, oz] = rings[k][(12 - Math.round(u * 12)) % 12];
      return [x + ox, rows[k][0], z + oz];
    },
    GREY,
  );
}
