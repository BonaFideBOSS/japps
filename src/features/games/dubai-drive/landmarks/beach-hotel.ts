import { facade, lamp, Model, paint } from "./coat";
import type { Point } from "./kit";

/**
 * Jumeirah Beach Hotel: a breaking wave 285 m long, curved in plan and swept up
 * to 104 m, with blue glass towards the sea and pale ends.
 */
export function beachHotel(ring: Point[]) {
  const m = new Model(1200);
  void ring;
  // Centre line of the mapped outline from the north end to the south end.
  const spine: Point[] = [
    [49, -132],
    [49, -108],
    [46, -84],
    [40, -58],
    [29, -31],
    [16, -9],
    [1, 8],
    [-18, 25],
    [-34, 46],
    [-47, 70],
    [-56, 97],
    [-60, 128],
  ];
  const at = (t: number): Point => {
    const k = Math.min(Math.max(t, 0), 0.9999) * (spine.length - 1);
    const i = Math.floor(k);
    const f = k - i;
    const p = [i - 1, i, i + 1, i + 2].map(
      (j) => spine[Math.min(Math.max(j, 0), spine.length - 1)],
    );
    return [0, 1].map(
      (c) =>
        0.5 *
        (2 * p[1][c] +
          (p[2][c] - p[0][c]) * f +
          (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * f * f +
          (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * f ** 3),
    ) as Point;
  };
  const normal = (t: number): Point => {
    const [a, b] = [at(t - 0.01), at(t + 0.01)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  };
  // The roof climbs slowly from the north, crests, then drops like surf.
  const top = (t: number) => {
    const crest = 0.7;
    if (t < crest)
      return 46 + 58 * Math.sin(((t / crest) * Math.PI) / 2) ** 1.7;
    return 104 - 30 * ((t - crest) / (1 - crest)) ** 1.6;
  };
  const wide = (t: number) => 9.5 * (1 - Math.abs(t * 2 - 1) ** 7 * 0.45);
  const wall = (side: number, t: number, y: number) => {
    const [x, z] = at(t);
    const [nx, nz] = normal(t);
    return [x + nx * side * wide(t), y, z + nz * side * wide(t)] as [
      number,
      number,
      number,
    ];
  };
  const cols = 72;
  const white = paint("#eef0ec", 0.15);
  const sea = facade("#e8ece9", "#1d5a78", {
    pane: 4,
    storey: 3.7,
    band: 0.24,
    pier: 0.05,
    depth: 1,
  });
  const land = facade("#e9e2d2", "#3c6f86", {
    pane: 4,
    storey: 3.7,
    band: 0.42,
    pier: 0.24,
    depth: 0.4,
  });
  for (const [side, finish] of [
    [1, sea],
    [-1, land],
  ] as const)
    m.sheet(
      cols,
      14,
      (u, v) => {
        const t = side > 0 ? 1 - u : u;
        return wall(side, t, v * top(t));
      },
      finish,
    );
  // Roof edge: a thick white line drawn along the wave.
  m.sheet(
    cols,
    2,
    (u, v) => {
      const p = wall(v * 2 - 1, u, top(u));
      return [p[0], p[1] + (v === 0.5 ? 1.6 : 0), p[2]];
    },
    white,
  );
  for (const side of [-1, 1])
    m.bar(
      Array.from({ length: cols + 1 }, (_, i) => {
        const p = wall(side * 1.04, i / cols, top(i / cols));
        return [p[0], p[1] + 0.3, p[2]];
      }),
      1.25,
      white,
      6,
    );
  for (const t of [0, 1])
    m.sheet(
      4,
      1,
      (u, v) => wall((t ? 1 : -1) * (1 - u * 2), t, v * top(t)),
      white,
    );
  // Lift and atrium tower on the landward side, behind the crest of the plan.
  const core: Point[] = [
    [24, -5],
    [36, -15],
    [47, -31],
    [51, -44],
    [48, -55],
    [36, -52],
    [26, -34],
    [14, -14],
  ];
  m.solid(
    core,
    0,
    62,
    facade("#e4ddcd", "#4a8197", {
      pane: 2,
      storey: 3.7,
      band: 0.14,
      pier: 0.08,
      depth: 0.2,
    }),
    white,
  );
  m.solid(
    core.map(([x, z]): Point => [(x - 35) * 1.06 + 35, (z + 30) * 1.06 - 30]),
    62,
    64.5,
    white,
    white,
  );
  m.fine = true;
  for (let f = 1; f < 28; f++) {
    const y = f * 3.7;
    // Balcony rails on every floor below the roof line.
    const inside = Array.from({ length: cols + 1 }, (_, i) => i / cols).filter(
      (t) => top(t) > y + 2,
    );
    if (inside.length > 1)
      m.bar(
        inside.map((t) => wall(1.06, t, y)),
        0.3,
        white,
        4,
      );
  }
  m.fine = false;
  m.box(
    [...at(0.7), 0].slice(0, 1).concat(105, at(0.7)[1]) as [
      number,
      number,
      number,
    ],
    [0.6, 0.6, 0.6],
    lamp("#ff3b2a", 1),
  );
  return m.build();
}
