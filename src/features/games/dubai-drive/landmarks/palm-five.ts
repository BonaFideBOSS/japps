import {
  facade,
  grow,
  Model,
  metal,
  paint,
  rect,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { ringOf, soffit } from "./palm-coast-kit";

/** Height below the first floor where the drives of the hotel pass. */
const LOW = 4.6;
/**
 * What stands on the ground beside them: the fronts, whose outer corners the ramps
 * of the car park cut, and the blocks behind the gate, round the loop of its drive.
 */
const FRONTS = [
  ringOf([-94, -16, -27, -16, -27, -44, -85.2, -44, -85.2, -39.3, -94, -39.2]),
  ringOf([
    27, -16, 94, -16, 94, -44, 93, -44, 93, -41.8, 83.4, -41.8, 83.4, -44, 27,
    -44,
  ]),
];
const GATE_BLOCKS = [
  ringOf([
    -26.8, -32, -10.8, -32, -10.8, -33.7, -12.6, -34.7, -15.3, -37.4, -18.1,
    -41.2, -19.4, -44, -26.8, -44,
  ]),
  ringOf([
    11.6, -32, 26.8, -32, 26.8, -44, 23.1, -44, 20.4, -39.3, 18, -36, 14.6,
    -33.3,
  ]),
];

/** Middle of the gate in world metres. */
export const FIVE: Point = [-12696, 10296];

/**
 * Five Palm Jumeirah (2017): a white U of balconies, seventeen storeys high,
 * round a pool, with a gate of blue glass that narrows like a funnel in the
 * middle. Outlines are mapped, the rest after videos S02_00-10-23 to 00-10-37.
 * Here x runs along the front and +z towards the pool.
 */
export function fivePalm() {
  const m = new Model(700);
  const white = paint("#f3f1ec", 0.16);
  const roof = paint("#dcd8cf");
  const rooms = facade("#f0ede6", "#3f6f8a", {
    pane: 3.9,
    storey: 3.5,
    band: 0.36,
    pier: 0.2,
    depth: 1.7,
  });
  const blue = facade("#8fb4cf", "#1a4a86", {
    pane: 2.2,
    storey: 3.5,
    band: 0.05,
    pier: 0.05,
    depth: 0.1,
  });
  const top = 62;
  const slab = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    h: number,
    foot?: Point[],
  ) => {
    const p = rect(x1 - x0, z1 - z0).map(
      ([u, v]): Point => [u + (x0 + x1) / 2, v + (z0 + z1) / 2],
    );
    if (foot) {
      m.solid(foot, 0, LOW, rooms, roof);
      soffit(m, p, LOW, white);
    }
    m.solid(p, foot ? LOW : 0, h, rooms, roof);
  };
  for (const s of [-1, 1]) {
    const side = (a: number, b: number): [number, number] =>
      s < 0 ? [-b, -a] : [a, b];
    slab(...side(27, 94), -44, -16, top, FRONTS[s < 0 ? 0 : 1]);
    slab(...side(76, 94), -16, 36, top);
    // The tips step down to the beach, two storeys at a time.
    slab(...side(76, 94), 36, 43, top - 7);
    slab(...side(76, 94), 43, 50, top - 14);
    slab(...side(76, 94), 50, 56, top - 21);
    // Set-back flats and lift heads on the roof.
    slab(...side(32, 90), -40, -22, top + 3.6);
    m.box([s * 22, top + 1, -34], [9, 9, 12], white);
    m.box([s * 60, top + 3.6, -31], [10, 4, 8], white);
    m.fine = true;
    for (let y = 7; y < top; y += 3.5)
      for (const [x, z, w, d] of [
        [60, -15.4, 66, 1.4],
        [75.4, 10, 1.4, 52],
      ])
        m.box([s * x, y, z], [w, 0.22, d], white);
    m.fine = false;
  }
  // Gate: a white frame, blue reveals that close in, the bridge across the back.
  const [w, h] = [27, top + 1.5];
  const [w2, h2] = [11, 45];
  const [front, back] = [4, -32];
  for (const s of [-1, 1]) {
    m.box(
      [s * (w + 0.7), 0, (front + back) / 2 - 6],
      [1.8, h + 1, 48.8],
      white,
    );
    m.sheet(
      1,
      1,
      (u, v): Vec => [
        s * (w + (w2 - w) * u),
        v * (h + (h2 - h) * u),
        front + (back - front) * u,
      ],
      blue,
    );
    const block = rect(16, 12).map(
      ([u, v]): Point => [u + s * (w2 + 7.8), v + back - 6],
    );
    m.solid(GATE_BLOCKS[s < 0 ? 0 : 1], 0, LOW, rooms, roof);
    soffit(m, block, LOW, white);
    m.solid(block, LOW, h2, rooms, roof);
    m.fine = true;
    // White balconies hang in two loose rows on the slanting glass.
    for (let i = 0; i < 14; i++) {
      const u = i % 2 ? 0.3 : 0.62;
      const y = 6 + i * 3.4;
      if (y > (h + (h2 - h) * u) * 0.88) continue;
      const x = w + (w2 - w) * u;
      m.box(
        [s * (x - 1.6), y, front + (back - front) * u],
        [4.6, 0.3, 6.4],
        white,
        s * -0.42,
      );
      m.box(
        [s * (x - 3.7), y, front + (back - front) * u],
        [0.12, 1.2, 6.4],
        white,
        s * -0.42,
      );
    }
    m.fine = false;
  }
  m.box([0, h, (front + back) / 2 - 6], [2 * w + 3.2, 1.8, 48.8], white);
  m.sheet(
    1,
    1,
    (u, v): Vec => {
      const k = 1 - v;
      return [
        (0.5 - u) * 2 * (w + (w2 - w) * k),
        h + (h2 - h) * k,
        front + (back - front) * k,
      ];
    },
    facade("#2c5a70", "#16403f", {
      pane: 4.4,
      storey: 6,
      band: 0.05,
      pier: 0.05,
      depth: 0.1,
    }),
    [54, 40],
  );
  m.box([0, h2, back - 6], [54, h - h2, 12], rooms);
  // Glass lobby in the gate and the white blocks on both sides of it.
  m.box(
    [0, 0, -14],
    [20, 15, 10],
    facade("#3a4245", "#7ba3ab", {
      pane: 3.4,
      storey: 3.7,
      band: 0.05,
      pier: 0.05,
      depth: 0.1,
    }),
  );
  const lace = weave("#f1efe9", "#d5d1c8", 0.9, 0.2);
  for (const [x, z, a, b, y] of [
    [-24, 16, 18, 16, 13],
    [-38, 13, 13, 18, 11],
    [-31, 26, 20, 8, 9],
  ])
    m.solid(
      rect(a, b).map(([u, v]): Point => [u + x, v + z]),
      0,
      y,
      lace,
      white,
    );
  m.box([-36, 11, 12.4], [8, 4.4, 8], metal("#b98b4a"));
  const deck = rect(30, 26).map(([u, v]): Point => [u + 28, v + 18]);
  for (const [y, k] of [
    [0, 0],
    [5, -2.4],
    [10, -5],
  ]) {
    m.solid(grow(deck, k - 1.5), y, y + 4.6, blue, white);
    m.solid(grow(deck, k), y + 4.4, y + 5, white, paint("#e4e0d8", 0.1));
  }
  const g = m.build();
  g.rotation.y = -0.6816;
  return g;
}
