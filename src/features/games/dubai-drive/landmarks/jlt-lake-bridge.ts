// The footbridge over the inlet between Clusters A and M: a slender white arch on
// two dark piers, slabs laid in courses, the grey railing of the lakes on both
// sides. After photographs of December 2026.
import { type Finish, type Model, paint, paved, type Vec } from "./coat";
import { FROM_GROUND, railing, strip } from "./jlt-rim";
import type { Point } from "./kit";

const BEAM = paint("#d9d7d0", 0.12);
const BELOW = paint("#8f8d87");
const PIER = paint("#3f403f");
const SLABS = paved("#9a9291", 0.64, 0.36);
const BORDER = paved("#8d8c8a", 0.6, 1.2);

const HALF = 1.38;
const RISE = 0.6;
const STEPS = 14;

/** `ends` are the middles of both landings, `low` and `high` their heights. */
export function lakeBridge(
  m: Model,
  near: Model,
  ends: [Point, Point],
  [low, high]: [number, number],
) {
  const [[ax, az], [bx, bz]] = ends;
  const l = Math.hypot(bx - ax, bz - az);
  const [tx, tz] = [(bx - ax) / l, (bz - az) / l];
  /** Metres along the bridge and to the right of its middle. */
  const at = (t: number, d: number, up = 0): Vec => [
    ax + (bx - ax) * t - tz * d,
    low + (high - low) * t + RISE * 4 * t * (1 - t) + up,
    az + (bz - az) * t + tx * d,
  ];
  const lane = (d0: number, d1: number, finish: Finish, up: number) =>
    m.sheet(STEPS, 1, (u, v) => at(u, d1 + (d0 - d1) * v, up), finish, [
      l,
      d1 - d0,
    ]);
  const across = (d0: number, d1: number, finish: Finish, up: number) =>
    m.sheet(1, STEPS, (u, v) => at(v, d0 + (d1 - d0) * u, up), finish, [
      d1 - d0,
      l,
    ]);
  across(-1.05, 1.05, SLABS, 0.012);
  lane(-HALF, -1.05, BORDER, 0);
  lane(1.05, HALF, BORDER, 0);
  for (const s of [-1, 1]) {
    const path = Array.from({ length: STEPS + 1 }, (_, i) =>
      at(s > 0 ? i / STEPS : 1 - i / STEPS, s * HALF),
    );
    // Right of each path lies the outside.
    strip(
      m,
      path,
      [
        [-0.35, -0.42],
        [0.03, -0.42],
        [0.03, 0.03],
        [-0.12, 0.03],
      ],
      BEAM,
    );
    const was = near.fine;
    near.fine = true;
    railing(near, [...path].reverse(), { ...FROM_GROUND, gap: 1.75 });
    near.fine = was;
  }
  across(-HALF, HALF, BELOW, -0.4);
  for (const t of [0.34, 0.66]) {
    const [x, y, z] = at(t, 0, -0.4);
    m.box([x, y - 5, z], [0.55, 5.02, 1.7], PIER, Math.atan2(-tz, tx));
  }
}
