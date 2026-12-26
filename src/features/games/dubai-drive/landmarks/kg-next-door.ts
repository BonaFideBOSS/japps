// Beside Marina First: the fence of bamboo along the pavement and the house behind
// it, in the frame of kg-marina-first.ts; after photographs of December 2026.
import { paint, type Vec } from "./coat";
import { count } from "./kg-kit";
import { hung } from "./seba-walls";
import { near, rod, type Street } from "./street-kit";
import { faces } from "./street-shapes";

/** Fence of split bamboo: glossy red-brown canes with pale knots on black slabs. */
function fence(m: Street) {
  const tones = ["#7d4433", "#6b3829", "#8d5240", "#75402f"].map((hex) =>
    paint(hex, 0.05),
  );
  const knot = paint("#b98a6a", 0.05);
  const stone = paint("#232426", 0.12);
  const run = (
    [x0, z0]: [number, number],
    [x1, z1]: [number, number],
    base: number,
    high: number,
  ) => {
    const l = Math.hypot(x1 - x0, z1 - z0);
    const turn = Math.atan2(z0 - z1, x1 - x0);
    m.at(x0, 0, z0, turn, () => {
      m.box([l / 2, -0.2, 0], [l, base + 0.2, 0.34], stone);
      m.box([l / 2, base, 0], [l, 0.05, 0.38], paint("#b3aca0", 0.05));
      m.box(
        [l / 2, base + 0.05, -0.05],
        [l, high, 0.03],
        paint("#5c3123", 0.03),
      );
      const w = 0.072;
      const canes: Vec[][] = tones.map(() => []);
      const knots: Vec[] = [];
      const [y0, y1] = [base + 0.05, base + 0.05 + high];
      for (const k of count(0, Math.floor(l / w) - 1)) {
        const [a, b] = [k * w + 0.003, (k + 1) * w - 0.003];
        const mid = (a + b) / 2;
        const list = canes[(k * 7 + Math.floor(k / 5)) % 4];
        // Each cane is half round: two faces that meet in a ridge.
        list.push(
          [a, y0, -0.03],
          [mid, y0, 0],
          [mid, y1, 0],
          [a, y1, -0.03],
          [mid, y0, 0],
          [b, y0, -0.03],
          [b, y1, -0.03],
          [mid, y1, 0],
        );
        for (const n of count(0, 4)) {
          const y = y0 + ((n + ((k * 0.37) % 1)) * high) / 5;
          if (y < y1 - 0.03)
            knots.push(
              [a, y, -0.022],
              [b, y, -0.022],
              [b, y + 0.018, -0.022],
              [a, y + 0.018, -0.022],
            );
        }
      }
      near(m, () => {
        for (const [i, list] of canes.entries()) faces(m, list, tones[i]);
        faces(
          m,
          knots.map(([x, y, z]): Vec => [x, y, z + 0.026]),
          knot,
        );
      });
    });
  };
  run([29.75, -1.9], [29.35, 2.9], 0.62, 1.95);
  run([29.35, 2.9], [60, 4.15], 0.55, 1.95);
}

/** Fence, and the walls of the house next door without a door to the street. */
export function nextDoor(m: Street) {
  fence(m);
  // The house next door: a recess of dark slabs beside the laundry, then pale slabs in
  // two steps, a drain pipe, a low strip of windows and a cream part further on.
  const slab = hung("#b4b0a6", 1.6, 1.2, 0.05);
  const dark = hung("#55575a", 1.5, 1.2, 0.04);
  const cream = paint("#cfc7b6", 0.06);
  const z = -1.6;
  m.box([31.4, 0, z - 7.7], [3.7, 6.9, 12], dark);
  m.box([37.6, 0, z - 6], [8.8, 7.1, 12], slab);
  m.box([44.7, 0, z - 6.9], [5.4, 6.2, 12], slab);
  m.box([55.6, 0, z - 6.2], [16.8, 5.2, 12], cream);
  m.box([60.5, 5.2, z - 6.2], [6.8, 2.1, 12], cream);
  const glass = paint("#2f3a40", 0.12);
  const rim = paint("#8a8d8c", 0.06);
  for (const [x, wide, back] of [
    [35.6, 3.2, 0],
    [44.6, 3.6, 0.9],
    [51.5, 7.5, 0.2],
  ]) {
    m.box([x, 2.75, z - back + 0.01], [wide, 0.95, 0.03], rim);
    for (const k of count(0, 2))
      m.box(
        [x + (k - 1) * (wide / 3), 2.81, z - back + 0.03],
        [wide / 3 - 0.08, 0.83, 0.02],
        glass,
      );
  }
  rod(m, [33.35, 0, z + 0.08, 33.35, 7, z + 0.08], 0.06, rim, 6);
  m.box([49, 0, -14.8], [18, 3.4, 7.5], paint("#d8d2c4", 0.05));
}
