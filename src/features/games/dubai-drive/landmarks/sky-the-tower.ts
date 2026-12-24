import { facade, lamp, Model, metal, paint, rect, type Vec } from "./coat";
import type { Point } from "./kit";
import { oblong } from "./solid";

/**
 * The Tower on Sheikh Zayed Road, 243 m (2002): sheer teal glass with fine white
 * mullions, girdled three times by sheaves of white ribs that flare out and cross
 * like palm leaves, then a narrow top with a fourth sheaf under a glass pyramid.
 * Heights of the sheaves measured on videos S09_00-13-24 and S09_00-28-19.
 */
export function theTower(ring: Point[], _skin?: unknown) {
  const m = new Model(700);
  const { w, d, angle } = oblong(ring);
  const white = paint("#e4e4de", 0.3);
  const roof = paint("#b9b8b0");
  const steel = metal("#e6e8e6", 0.4);
  const glass = facade("#dfe3df", "#2a828c", {
    pane: w / 9,
    storey: 40,
    band: 0,
    pier: 0.09,
    depth: 0.12,
  });
  const banded = facade("#e2e4de", "#2a828c", {
    pane: w / 9,
    storey: 4,
    band: 0.3,
    pier: 0.1,
    depth: 0.3,
  });
  const foot = facade("#4e5f5e", "#17393d", {
    pane: w / 5,
    storey: 5,
    band: 0.05,
    pier: 0.04,
    depth: 0.1,
  });
  const at = (k: number): Point[] => rect(w * k, d * k);
  /** Ribs from the wall outwards, pairs of them crossing half way up. */
  const sheaf = (y: number, high: number, k: number) => {
    const [a, b] = [(w * k) / 2, (d * k) / 2];
    m.solid(at(k + 0.012), y - 1, y, white, white);
    for (let side = 0; side < 4; side++) {
      const [half, off] = side % 2 ? [b, a] : [a, b];
      const n = side % 2 ? Math.round((9 * d) / w) : 9;
      m.at(0, 0, 0, (side * Math.PI) / 2, () => {
        const step = (half * 2) / n;
        for (let i = 0; i <= n; i++)
          for (const s of [-1, 1]) {
            const x = -half + i * step;
            const to = x + s * step * 0.5;
            if (Math.abs(to) > half + 0.1) continue;
            m.sheet(
              1,
              2,
              (u, v): Vec => [
                x + (to - x) * v ** 0.6 + (u - 0.5) * 0.55,
                y + high * v,
                off + 0.25 + 1.9 * v ** 2.2,
              ],
              white,
            );
          }
      });
    }
  };
  m.solid(at(1.005), 0, 24, foot, white);
  m.solid(at(1), 24, 40, banded, roof);
  m.solid(at(1), 40, 108, glass, roof);
  m.solid(at(1), 108, 124, banded, roof);
  sheaf(119, 10, 1);
  m.solid(at(1), 124, 148, glass, roof);
  m.solid(at(1), 148, 160, banded, roof);
  sheaf(157, 9, 1);
  m.solid(at(1), 160, 190, glass, roof);
  sheaf(184, 8.4, 1);
  m.solid(at(0.7), 190, 209, glass, roof);
  sheaf(201, 8, 0.7);
  m.solid(at(0.73), 208.4, 209.6, white, roof);
  // Pyramid with broad white ridges.
  const top = at(0.62);
  m.tower(
    [
      { y: 209.6, p: top },
      { y: 233, p: at(0.02) },
    ],
    glass,
    null,
  );
  for (const [x, z] of top)
    m.bar(
      [
        [x, 209.6, z],
        [0, 233.4, 0],
      ],
      0.75,
      white,
      4,
      0.4,
    );
  m.bar(
    [
      [0, 232, 0],
      [0, 243, 0],
    ],
    0.45,
    steel,
    6,
    0.1,
  );
  m.box([0, 242.6, 0], [0.5, 0.5, 0.5], lamp("#ff3b2a", 1));
  const g = m.build();
  g.rotation.y = angle;
  return g;
}
