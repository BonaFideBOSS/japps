import {
  every,
  facade,
  grow,
  lamp,
  ledges,
  Model,
  metal,
  oval,
  paint,
} from "./coat";
import type { Point } from "./kit";

/**
 * Almas Tower, 360 m, on its own island in the lakes of JLT: two interlocking
 * oval shafts of unequal height above a podium folded like a cut diamond.
 */
export function almasTower(ring: Point[]) {
  const m = new Model(1500);
  const white = paint("#e2e6e5", 0.12);
  const glass = facade("#c4cfd1", "#3f7484", {
    pane: 1.8,
    storey: 4.1,
    band: 0.2,
    pier: 0.06,
    depth: 0.25,
  });
  const dark = facade("#aebcc0", "#2f6072", {
    pane: 1.8,
    storey: 4.1,
    band: 0.14,
    pier: 0.05,
    depth: 0.15,
  });
  // Star-shaped podium: ridges run from the points up to the shaft.
  const centre: Point = [11.3, 7];
  const n = ring.length;
  const cut = facade("#cdd6d8", "#5c8794", {
    pane: 2.4,
    storey: 3,
    band: 0.07,
    pier: 0.07,
    depth: 0.05,
  });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n];
    const lift = ([x, z]: Point): [number, number, number] => {
      const d = Math.hypot(x - centre[0], z - centre[1]);
      return [x, Math.max(24 - d * 0.17, 9), z];
    };
    const [p, q] = [lift(a), lift(b)];
    m.sheet(
      1,
      1,
      (u, v) => {
        const e = u ? p : q;
        return [e[0], e[1] * v, e[2]];
      },
      cut,
    );
    m.sheet(
      3,
      3,
      (u, v) => {
        const e = [0, 1, 2].map((k) => q[k] + (p[k] - q[k]) * u);
        return [
          e[0] + (centre[0] - e[0]) * v,
          e[1] + (27 - e[1]) * v,
          e[2] + (centre[1] - e[2]) * v,
        ];
      },
      metal("#c3cacb", 0.05),
    );
    m.bar([p, q], 0.35, white, 5);
  });
  m.at(centre[0], 0, centre[1], 0.86, () => {
    const lens = (s: number, dx: number, dz: number) =>
      oval(22.5 * s, 15.5 * s, 40, 0, 2.2).map(
        ([x, z]): Point => [x + dx, z + dz],
      );
    const low = lens(1, -4.5, -7);
    const high = lens(1, 4.5, 7);
    for (const [p, top, tilt] of [
      [low, 262, 0.35],
      [high, 292, -0.35],
    ] as const) {
      m.tower(
        [
          { y: 8, p },
          { y: top, p },
        ],
        p === low ? dark : glass,
        white,
      );
      // Raised screen, cut on a slant around the roof.
      const count = p.length;
      m.sheet(
        count,
        1,
        (u, v) => {
          const [x, z] = p[(count - Math.round(u * count)) % count];
          return [x, top - 0.2 + v * (9 + x * tilt), z];
        },
        glass,
      );
      m.fine = true;
      ledges(m, () => p, every(32, top - 2, 4.1), 0.4, 0.4, white);
      m.fine = false;
      for (const y of [98, 184])
        m.solid(grow(p, 0.35), y, y + 5, metal("#7f8d91"), white);
    }
    m.solid(
      oval(9, 7, 24).map(([x, z]): Point => [x + 4.5, z + 7]),
      292,
      309,
      dark,
      white,
    );
    m.bar(
      [
        [4.5, 309, 7],
        [4.5, 326, 7],
      ],
      1.6,
      white,
      10,
      1,
    );
    m.bar(
      [
        [4.5, 326, 7],
        [4.5, 360, 7],
      ],
      0.9,
      white,
      8,
      0.15,
    );
    m.box([4.5, 359.6, 7], [0.8, 0.8, 0.8], lamp("#ff3b2a", 1));
  });
  return m.build();
}
