// Footbridges of the older stations: a flat floor between sides that bow
// outwards, dark glass behind close light ribs, on round piers with a broad
// head. Links of a few metres are straight ribbed boxes.

import { finned, Model, metal, oval, paint, panels } from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import { type Level, walkway } from "./bridge";

const GREY = paint("#898781", 0.18);
const SKIRT = metal("#868782", 0.2);
/** Dark glass behind rails; the ribs across it are real. */
const GLASS = finned("#8d9393", "#17212a", 1.5, 0.8);
/** Overhead the ribs cross the bridge. */
const ROOF = finned("#9a9f9f", "#4b575d", 3, 1.5);
/** The other kind of roof: pale sheets with a seam at every second rib. */
const SHEETS = panels("#b4b6b4", 3, 2.6, 0, 0.12);
const RIB = metal("#94958f", 0.25);
const RAIL = metal("#868782", 0.2);

/** Right half from the underside round to the crown: metres out and up. */
const BOWED: Point[] = [
  [2.35, -0.75],
  [2.78, -0.1],
  [3.12, 0.75],
  [3.24, 1.55],
  [3.1, 2.35],
  [2.62, 2.98],
  [1.6, 3.2],
  [0, 3.28],
];
const STRAIGHT: Point[] = [
  [2.6, -0.75],
  [2.6, -0.1],
  [2.6, 0.75],
  [2.6, 1.55],
  [2.6, 2.35],
  [2.6, 3.0],
  [1.6, 3.2],
  [0, 3.26],
];
const mirror = (p: Point[]) => p.map(([u, v]): Point => [-u, v]).reverse();
/** Longest link that stays a box. */
const SHORT = 26;

export function ribbedBridge(
  tubes: number[][],
  posts: number[],
  floor: Level,
  /** Closed roof of pale sheets, which the ribs leave free. */
  pale = false,
) {
  const m = new Model(650);
  // Up to where the glass reaches on the half profile.
  const sill = pale ? 4 : 5;
  const [cx, cz] = [tubes[0][0], tubes[0][1]];
  for (const tube of tubes) {
    const path = walkway(tube, floor, cx, cz);
    let total = 0;
    for (let i = 2; i < tube.length; i += 2)
      total += Math.hypot(tube[i] - tube[i - 2], tube[i + 1] - tube[i - 1]);
    const side = total < SHORT ? STRAIGHT : BOWED;
    for (const half of [side, mirror(side)]) {
      const right = half === side;
      const part = (from: number, to: number) =>
        right ? half.slice(from, to + 1) : half.slice(7 - to, 8 - from);
      m.run(path, part(0, 1), SKIRT);
      m.run(path, part(1, sill), GLASS);
      m.run(path, part(sill, 7), pale ? SHEETS : ROOF);
    }
    m.run(
      path,
      [
        [-side[0][0], -0.75],
        [side[0][0], -0.75],
      ],
      GREY,
    );
    m.fine = true;
    // Rails run along both sides in front of the glass.
    for (const [k, t] of [
      [1, 0.1],
      [2, 0],
      [3, 0],
      [4, 0],
    ]) {
      const [u, v] = [side[k][0] + 0.1, side[k][1] + t];
      for (const s of [1, -1])
        m.run(
          path,
          s > 0
            ? [
                [u, v - 0.05],
                [u, v + 0.05],
              ]
            : [
                [-u, v + 0.05],
                [-u, v - 0.05],
              ],
          RAIL,
        );
    }
    const loop = [...side, ...mirror(side).slice(1)];
    // On a closed roof the ribs end at its eaves.
    const free = pale ? [side.slice(0, 6), mirror(side).slice(2)] : [loop];
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
      const l = Math.hypot(dx, dz);
      if (l < 1.5) continue;
      const n = Math.max(Math.round(l / 1.5), 1);
      for (let k = i > 1 ? 1 : 0; k <= n; k++) {
        const t = k / n;
        // Every rib is an angle: a face outwards and a web back to the glass.
        const y = a[1] + (b[1] - a[1]) * t;
        m.at(a[0] + dx * t, y, a[2] + dz * t, Math.atan2(-dz, dx), () => {
          for (const web of [false, true])
            for (const rib of free)
              m.sheet(
                rib.length - 1,
                1,
                (u, v) => {
                  const [z, y] = rib[Math.round(u * (rib.length - 1))];
                  const out = web ? 0.2 * v : 0.2;
                  return [
                    web ? 0 : v * 0.13,
                    y + (y > 2.5 ? out : 0),
                    z + Math.sign(z) * (y > 3.1 ? 0 : out),
                  ];
                },
                RIB,
              );
        });
      }
    }
    m.fine = false;
    // Closed ends, where a mapped path stops at the wall of a building.
    for (const [p, q] of [
      [path[0], path[1]],
      [path[path.length - 1], path[path.length - 2]],
    ]) {
      const turn = Math.atan2(p[2] - q[2], q[0] - p[0]);
      m.at(p[0], p[1], p[2], turn, () =>
        m.sheet(
          7,
          1,
          (u, v) => {
            const [z, y] = side[Math.round(u * 7)];
            return [0.05, y, z * (1 - 2 * v)];
          },
          GREY,
        ),
      );
    }
  }
  for (let i = 0; i < posts.length; i += 4) {
    const [x, z, ground, turn] = posts.slice(i, i + 4);
    pier(m, x - cx, z - cz, ground - 0.6, floor(x, z) - 0.75, turn);
  }
  const group = m.build();
  group.position.set(cx, 0, cz);
  return group;
}

/** Round shaft that flares into a broad flat head across the bridge. */
function pier(
  m: Model,
  x: number,
  z: number,
  y0: number,
  y1: number,
  turn: number,
) {
  const rows: [number, number, number, number][] = [
    [y0, 0.8, 0.8, 2],
    [y1 - 2, 0.8, 0.8, 2],
    [y1 - 1.45, 0.92, 1.15, 2.2],
    [y1 - 0.95, 1.15, 2.05, 2.6],
    [y1 - 0.62, 1.3, 2.7, 3],
    [y1 - 0.55, 1.34, 2.78, 3],
    [y1, 1.34, 2.78, 3],
  ];
  const sides = 16;
  const rings = rows.map(([, a, b, power]) => oval(a, b, sides, turn, power));
  m.sheet(
    sides,
    rows.length - 1,
    (u, v) => {
      const k = Math.round(v * (rows.length - 1));
      const [ox, oz] = rings[k][(sides - Math.round(u * sides)) % sides];
      return [x + ox, rows[k][0], z + oz];
    },
    GREY,
  );
  m.plate(
    { y: y1, p: rings[rows.length - 1].map(([a, b]): Point => [a + x, b + z]) },
    GREY,
  );
}
