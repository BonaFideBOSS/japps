// Behind the flyover at KG Tower: a sandy track with a black fence, a yellow
// wall and red pipes on blocks, and the eight cream tanks of the power station
// with flat conical roofs. Heights from photographs of 25 December 2026, places
// from OpenStreetMap.
import { paint, stone, turned, type Vec } from "./coat";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { near, rod, Street } from "./street-kit";

export const TANKS: Point = [-14979, 14224];
const at = (list: Point[]) =>
  list.map(([x, z]): Point => [x - TANKS[0], z - TANKS[1]]);
const PLACES = at([
  [-14940, 14222],
  [-14976, 14263],
  [-15031, 14322],
  [-15063, 14365],
  [-15110, 14324],
  [-15074, 14282],
  [-15019, 14224],
  [-14984, 14183],
]);

export function kgTanks() {
  const m = new Street(260, 900);
  const [wall, roof] = [paint("#bda978", 0.05), paint("#b9a792", 0.04)];
  const steel = paint("#c9bfa4", 0.03);
  const [r, high, apex] = [22.3, 12.6, 16.6];
  for (const [x, z] of PLACES) {
    turned(
      m,
      [x, 0, z],
      [
        [r, -1],
        [r, high],
      ],
      wall,
      48,
    );
    turned(
      m,
      [x, 0, z],
      [
        [r + 0.25, high - 0.15],
        [r + 0.25, high + 0.1],
        [r * 0.5, high + 2.3],
        [1, apex],
        [0, apex],
      ],
      roof,
      48,
    );
    near(m, () => {
      // Rail round the rim, ribs up the roof, a stair round the wall.
      const ring = (d: number, y: number) =>
        count(0, 48).map((k): Vec => {
          const a = (k / 48) * Math.PI * 2;
          return [x + Math.cos(a) * (r + d), y, z + Math.sin(a) * (r + d)];
        });
      for (const y of [0.55, 1.1])
        rod(m, ring(0.15, high + y), 0.035, steel, 3);
      for (const [u, , w] of ring(0.15, 0))
        m.blade([u, high, w], 0.05, 1.1, 0, steel);
      for (const k of count(0, 11)) {
        const a = (k / 12) * Math.PI * 2;
        const p = (d: number, y: number): Vec => [
          x + Math.cos(a) * d,
          y,
          z + Math.sin(a) * d,
        ];
        rod(
          m,
          [p(r, high + 0.16), p(r * 0.5, high + 2.36), p(1, apex + 0.06)],
          0.05,
          steel,
          3,
        );
      }
      rod(
        m,
        count(0, 14).map((k): Vec => {
          const a = 0.6 + (k / 14) * 0.9;
          return [
            x + Math.cos(a) * (r + 0.5),
            (k / 14) * high,
            z + Math.sin(a) * (r + 0.5),
          ];
        }),
        0.3,
        steel,
        4,
      );
    });
  }
  // Track, fence, wall and pipes, along the flyover.
  const track = at([
    [-14850, 14228],
    [-14891, 14193],
    [-14916, 14166],
    [-14943, 14141],
    [-14985, 14100],
  ]);
  m.run(
    track.map(([x, z]): Vec => [x, 0, z]),
    [
      [0.12, -0.4],
      [0.12, 0.95],
      [-0.12, 0.95],
      [-0.12, -0.4],
    ],
    paint("#d3bd7c", 0.04),
  );
  // The fence: dark posts and two rails, its thin mesh is lost at this distance.
  const dark = paint("#232425");
  const posts = at([
    [-14852, 14234],
    [-14895, 14193],
    [-14919, 14170],
    [-14947, 14144],
    [-14988, 14102],
  ]);
  for (const y of [0.15, 2.3])
    rod(
      m,
      posts.map(([x, z]): Vec => [x, y, z]),
      0.035,
      dark,
      3,
    );
  for (let i = 1; i < posts.length; i++) {
    const [a, b] = [posts[i - 1], posts[i]];
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.9);
    for (const k of count(0, n - 1))
      m.blade(
        [a[0] + ((b[0] - a[0]) * k) / n, -0.3, a[1] + ((b[1] - a[1]) * k) / n],
        0.09,
        2.75,
        0.8,
        dark,
      );
  }
  const pipe = at([
    [-14858, 14250],
    [-14899, 14213],
    [-14916, 14198],
    [-14933, 14182],
    [-14950, 14166],
    [-14963, 14152],
  ]);
  for (const [d, y] of [
    [0, 0.95],
    [0.75, 0.95],
  ])
    rod(
      m,
      pipe.map(([x, z]): Vec => [x - d * 0.68, y, z - d * 0.73]),
      0.2,
      paint("#b2473d", 0.03),
      7,
    );
  near(m, () => {
    for (let i = 1; i < pipe.length; i++) {
      const [a, b] = [pipe[i - 1], pipe[i]];
      const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4.2);
      for (const k of count(0, n - 1))
        m.box(
          [a[0] + ((b[0] - a[0]) * k) / n, 0, a[1] + ((b[1] - a[1]) * k) / n],
          [1.6, 0.75, 0.8],
          stone(k % 3 ? "#c9c0b0" : "#b0665c", 0.02),
          0.85,
        );
    }
  });
  return m.build();
}
