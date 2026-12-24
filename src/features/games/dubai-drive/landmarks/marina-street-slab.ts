// Two tracks of the Dubai Tram on their own concrete slab between Al Marsa
// Street and Sheikh Zayed Road, with the crossover behind the stop Jumeirah
// Lakes Towers and steel railings on both edges (photo MARINA-053).
import * as THREE from "three";
import { Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { MARSA_KERB, PAIR, POINTS } from "./marina-street-data";
import { CONCRETE, heading, near, tramRail, walk } from "./marina-street-kit";

const SITE: Point = [-13600, 13200];
const TOP = 0.23;

const SLAB = paint("#878d89");
const EDGE = paint("#c3c4bd", 0.12);
const RAIL = metal("#3f4244");
const FEED = paint("#c9bda0");
const BARS = metal("#b9bdbc", 0.1);

const [START] = PAIR;
export const SLAB_AT: Point = [SITE[0] + START[0], SITE[1] + START[1]];

/** A length of the slab between two rows of the table. */
function length(first: number, last: number) {
  const rows = PAIR.slice(first, last + 1);
  const [mx, mz] = PAIR[Math.round((first + last) / 2)];
  const m = new Model(260);
  const line = (by: (half: number) => number, y: number) =>
    rows.map(([x, z, half], i): Vec => {
      const k = first + i;
      const [a, b] = [PAIR[Math.max(k - 1, 0)], PAIR[k + 1] ?? PAIR[k]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = by(half);
      return [
        x - mx - ((b[1] - a[1]) / l) * u,
        y,
        z - mz + ((b[0] - a[0]) / l) * u,
      ];
    });
  const flat = (w: number, y: number): Point[] => [
    [w, y],
    [-w, y],
  ];
  // The slab with its upstands, one half on each side of the middle.
  for (const s of [1, -1]) {
    const [inner, outer] = [
      line(() => 0, TOP),
      line((half) => s * (half + 3.6), TOP),
    ];
    m.sheet(
      rows.length - 1,
      1,
      (u, v): Vec => (v ? outer : inner)[Math.round(u * (rows.length - 1))],
      SLAB,
    );
    const rim = line((half) => s * (half + 3.7), 0);
    m.run(
      rim,
      [
        [0.14, 0],
        [0.14, 0.46],
        [-0.14, 0.46],
        [-0.14, 0],
      ],
      EDGE,
    );
    near(m, () => {
      // A light railing of upright bars on the rim.
      for (const y of [0.62, 1.42])
        m.run(
          rim,
          [
            [0.025, y],
            [0.025, y + 0.05],
            [-0.025, y + 0.05],
            [-0.025, y],
          ],
          BARS,
        );
      for (const [[x, y, z], turn] of walk(rim, 0.3, 0.15))
        m.blade([x, y + 0.46, z], 0.025, 0.98, turn, BARS);
    });
    for (const u of [-0.72, 0.72])
      m.run(
        line((half) => s * half + u, 0),
        [
          [0.05, TOP],
          [0.05, TOP + 0.1],
          [-0.05, TOP + 0.1],
          [-0.05, TOP],
        ],
        RAIL,
      );
    m.run(
      line((half) => s * half, 0),
      flat(0.17, TOP + 0.02),
      FEED,
    );
  }
  const group = m.build();
  group.position.set(mx - START[0], 0, mz - START[1]);
  return group;
}

/** The slab, the points and the railing on the kerb of Al Marsa Street. */
export function slabTrack() {
  const group = new THREE.Group();
  const n = 4;
  const size = (PAIR.length - 1) / n;
  for (let i = 0; i < n; i++)
    group.add(length(Math.round(i * size), Math.round((i + 1) * size)));

  const cross = new Model(260);
  const [cx, cz] = POINTS[0][0];
  for (const [a, b] of POINTS) {
    const turn = heading(a, b);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    cross.at(a[0] - cx, 0, a[1] - cz, turn, () => {
      for (const u of [-0.72, 0.72])
        cross.box([l / 2, TOP, u], [l, 0.1, 0.1], RAIL);
    });
  }
  const points = cross.build();
  points.position.set(cx - START[0], 0, cz - START[1]);
  group.add(points);

  // The railing on the kerb of the street, in lengths of eighty metres.
  const kerb = walk(
    MARSA_KERB.map(([x, z]): Vec => [x, 0, z]),
    8,
  ).map(([p]) => p);
  for (let i = 0; i + 1 < kerb.length; i += 10) {
    const part = kerb.slice(i, i + 11);
    const m = new Model(260);
    const [x, , z] = part[Math.floor(part.length / 2)];
    const on = part.map(([a, , b]): Vec => [a - x, 0.1, b - z]);
    m.run(
      on,
      [
        [0.2, -0.05],
        [0.2, 0.2],
        [-0.2, 0.2],
        [-0.2, -0.05],
      ],
      CONCRETE,
    );
    tramRail(m, on, -1);
    const piece = m.build();
    piece.position.set(x - START[0], 0, z - START[1]);
    group.add(piece);
  }
  return group;
}
