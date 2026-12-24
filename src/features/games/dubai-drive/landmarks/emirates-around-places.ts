// Single places round the Mall of the Emirates: the large mosque on Al Barsha
// Road and the white stand at the parade ground of the police academy.
import {
  dome,
  every,
  facade,
  lamp,
  Model,
  metal,
  paint,
  paved,
  tile,
  turned,
  type Vec,
} from "./coat";
import { Faces, plank } from "./jlt-kit";
import type { Point } from "./kit";
import { arch, block } from "./marina-north-kit";

const SAND = "#bd9a74";
const sand = paint(SAND, 0.62);
const pale = paint("#d9b98f", 0.5);
const glow = lamp("#ffd98a", 0.75);

/** Minaret with two galleries, green light in its lantern. */
function minaret(m: Model, x: number, z: number) {
  m.box([x, 0, z], [4.4, 13, 4.4], sand);
  turned(
    m,
    [x, 13, z],
    [
      [1.9, 0],
      [1.9, 9],
      [2.7, 9.6],
      [2.7, 10.4],
      [1.5, 10.5],
      [1.5, 18],
      [2.2, 18.6],
      [2.2, 19.3],
      [1.05, 19.4],
    ],
    sand,
    8,
  );
  turned(
    m,
    [x, 32.4, z],
    [
      [1.05, 0],
      [1.05, 4.4],
    ],
    lamp("#58c47a", 0.95),
    8,
  );
  turned(m, [x, 36.8, z], [[1.5, 0], ...dome(1.35, 3, 6, 0.12)], pale, 10);
  m.bar(
    [
      [x, 39.6, z],
      [x, 42, z],
    ],
    0.1,
    metal("#d8b15a"),
    5,
  );
}

/**
 * Mosque of 58 by 30 m: walls of warm stone that rise to the middle in steps,
 * a small dome on every step, a ribbed one over the hall. The front is at +z.
 */
export function barshaMosque() {
  const m = new Model(420);
  const wide = 56;
  const deep = 26;
  const windows = facade(SAND, "#5a4a32", {
    pane: 3.6,
    storey: 9,
    band: 0.3,
    pier: 0.55,
    depth: 0.35,
  });
  // Steps of the outline: half width, depth and height.
  const steps: [number, number, number][] = [
    [wide / 2, deep, 9],
    [21, deep - 4, 11.5],
    [15.5, deep - 7, 14],
    [10, deep - 10, 16.5],
  ];
  const ribbed = tile("#e6dcc4", 0.35);
  let y = -2;
  for (const [k, [half, d, top]] of steps.entries()) {
    const ring: Point[] = [
      [-half, d / 2],
      [half, d / 2],
      [half, -d / 2],
      [-half, -d / 2],
    ];
    m.solid(ring, y, top, k ? sand : windows, pale);
    m.solid(
      ring.map(([x, z]): Point => [x * 1.012, z * 1.02]),
      top - 0.1,
      top + 0.55,
      pale,
      pale,
    );
    y = top;
    if (k === 3) continue;
    const next = steps[k + 1][0];
    for (const side of [-1, 1])
      for (const v of [-1, 1])
        turned(
          m,
          [(side * (half + next)) / 2, top + 0.5, v * (d / 2 - 3)],
          [
            [2.1, 0],
            [2.1, 1],
            ...dome(2, 2.4, 5).map(([r, h]): Point => [r, h + 1]),
          ],
          ribbed,
          10,
        );
  }
  turned(
    m,
    [0, 17, 0],
    [
      [7.2, 0],
      [7.2, 3.2],
    ],
    facade(SAND, "#e8c67a", {
      pane: 1.9,
      storey: 3.2,
      band: 0.35,
      pier: 0.45,
      depth: 0.1,
    }),
    24,
  );
  turned(
    m,
    [0, 20.2, 0],
    [[7.5, 0], ...dome(7.2, 8, 9, 0.05)],
    tile("#4f6f5c", 0.3),
    24,
  );
  m.bar(
    [
      [0, 28, 0],
      [0, 31.5, 0],
    ],
    0.16,
    metal("#d8b15a"),
    6,
    0.05,
  );
  for (const x of [-wide / 2 - 1.2, wide / 2 + 1.2])
    minaret(m, x, deep / 2 - 3);
  // Porch with its arch, tall lit windows on both sides.
  const [frame, light] = [new Faces(), new Faces()];
  const z = deep / 2;
  block(frame, [-6, 6], [-2, 11.5], [z, z + 3]);
  plank(
    frame,
    [
      [-6.6, 11.5],
      [6.6, 11.5],
      [0, 14.6],
      [0, 14.6],
    ],
    z,
    z + 3.4,
  );
  arch(frame, light, 0, 0, 5, 8.5, z + 3.05, 0.6);
  for (const x of [-23.5, -17, -10.5, 10.5, 17, 23.5])
    arch(frame, light, x, 1, 3, 6.6, z + 0.06, 0.45, 6);
  frame.into(m, pale);
  light.into(m, glow);
  m.plate(
    {
      y: 0.04,
      p: [
        [-34, 24],
        [34, 24],
        [34, -20],
        [-34, -20],
      ],
    },
    paved("#c7b8a0", 1.2, 0.6, 0.3),
  );
  m.fine = true;
  // Wall round the court with lamps on its piers.
  const fence = new Faces();
  for (const x of every(-34, 34, 4)) {
    block(fence, [x - 0.3, x + 0.3], [-0.5, 2], [23.7, 24.3]);
    m.box([x, 2, 24], [0.4, 0.4, 0.4], lamp("#ffe6b0", 1));
  }
  block(fence, [-34, -5], [-0.5, 1.1], [23.9, 24.1]);
  block(fence, [5, 34], [-0.5, 1.1], [23.9, 24.1]);
  fence.into(m, pale);
  m.fine = false;
  return m.build();
}

/** Stand of white concrete: folded ribs at the back, a roof held out in front. */
export function paradeStand() {
  const m = new Model(260);
  const chalk = paint("#ecedeb", 0.12);
  const green = paint("#2f7d55", 0.1);
  const long = 50;
  const bays = 10;
  const w = long / bays;
  const [white, back, seats] = [new Faces(), new Faces(), new Faces()];
  // Grass bank under it, steps up to the seats.
  m.sheet(
    1,
    3,
    (u, v): Vec => {
      const [x, y] = [
        [9, -0.3],
        [4.5, 1.7],
        [-6.5, 1.7],
        [-10.5, -0.3],
      ][Math.round(v * 3)];
      return [x, y, (0.5 - u) * (long + 8)];
    },
    paint("#5f7f3a"),
  );
  for (let i = 0; i < bays; i++) {
    const z0 = long / 2 - i * w;
    const z1 = z0 - w;
    const mid = (z0 + z1) / 2;
    // Each bay is a fold: two leaning faces that meet over the middle.
    const [a, b, c]: Vec[] = [
      [-5, 1.6, z0],
      [-5, 1.6, z1],
      [-7.6, 9.4, mid],
    ];
    white.quad(b, a, c, c);
    back.quad(
      [-4.6, 1.8, z0 - 0.5],
      [-4.6, 1.8, z1 + 0.5],
      [-6.8, 8.4, mid],
      [-6.8, 8.4, mid],
    );
    white.quad(a, [0, 8.6, z0], [-7.6, 9.4, mid], [-7.6, 9.4, mid]);
    white.quad([0, 8.6, z1], b, [-7.6, 9.4, mid], [-7.6, 9.4, mid]);
    white.quad([0, 8.6, z0], [0, 8.6, z1], [-7.6, 9.4, mid], [-7.6, 9.4, mid]);
    // Column with a round shoulder under the roof.
    m.box([1.2, 1.6, z0 - 0.4], [0.9, 7, 0.7], chalk);
  }
  white.into(m, chalk);
  back.into(m, green);
  // Roof, thicker at the root than at its edge.
  m.sheet(
    1,
    4,
    (u, v): Vec => {
      const [x, y] = [
        [0, 7.6],
        [10.5, 8.9],
        [10.5, 9.9],
        [0, 9.7],
        [0, 7.6],
      ][Math.round(v * 4)];
      return [x, y, (u - 0.5) * long];
    },
    chalk,
  );
  for (const s of [-1, 1]) {
    const z = (s * long) / 2;
    const ends: Vec[] = [
      [0, 7.6, z],
      [10.5, 8.9, z],
      [10.5, 9.9, z],
      [0, 9.7, z],
    ];
    if (s > 0) seats.quad(ends[0], ends[1], ends[2], ends[3]);
    else seats.quad(ends[3], ends[2], ends[1], ends[0]);
  }
  for (let k = 0; k < 5; k++)
    m.box([-3 + k * 1.5, 1.6, 0], [1.5, 2.9 - k * 0.6, long - 2], chalk);
  seats.into(m, chalk);
  for (let k = 0; k < 8; k++)
    m.box(
      [4.6 + k * 0.55, -0.3, long / 2 - 5],
      [0.55, 1.9 - k * 0.24, 5],
      chalk,
    );
  return m.build();
}
