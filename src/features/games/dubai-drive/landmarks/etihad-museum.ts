import { facade, lamp, Model, paint, stone, type Vec } from "./coat";
import type { Point } from "./kit";

/**
 * Etihad Museum: an entrance pavilion whose white roof curves like a sheet of
 * parchment, on seven slanted golden columns that stand for the pens which
 * signed the constitution. The 123 m flag of the Union flies beside it.
 */
export function etihadMuseum(ring: Point[]) {
  const m = new Model(1000);
  void ring;
  const white = paint("#f5f3ec", 0.5);
  const under = paint("#ece8dc", 0.75);
  // Roof axis runs from the raised north-west corner to the south-east.
  const turn = -0.52;
  const L = 41;
  const W = 20.5;
  const at = (u: number, v: number, drop = 0): Vec => {
    const [x, z] = [
      (u * 2 - 1) * L,
      (v * 2 - 1) * (W + 2.5 * Math.sin(u * Math.PI)),
    ];
    // Saddle: both ends lift, the long edges dip in the middle.
    const k = u * 2 - 1;
    const y =
      8.2 + 7.6 * k * k + 2.2 * k - 2.6 * (v * 2 - 1) ** 2 * (1 - k * k * 1.6);
    return [x + 3 * (v - 0.5) * k, y - drop, z];
  };
  m.at(0, 0, 0, turn, () => {
    m.sheet(36, 16, (u, v) => at(1 - u, v), white, [82, 41]);
    m.sheet(36, 16, (u, v) => at(u, v, 1.3), under, [82, 41]);
    for (const v of [0, 1])
      m.sheet(36, 1, (u, k) => at(v ? u : 1 - u, v, 1.3 * (1 - k)), white);
    for (const u of [0, 1])
      m.sheet(12, 1, (v, k) => at(u, u ? 1 - v : v, 1.3 * (1 - k)), white);
    // Glass walls set back under the roof.
    const inset = (u: number, v: number): Vec =>
      at(0.13 + u * 0.74, 0.16 + v * 0.68, 1.2);
    const glass = facade("#dcd9cf", "#6f8f96", {
      pane: 2.2,
      storey: 12,
      band: 0.02,
      pier: 0.05,
      depth: 0.1,
    });
    const walls: ((u: number) => Vec)[] = [
      (u) => inset(1 - u, 0),
      (u) => inset(u, 1),
      (u) => inset(0, u),
      (u) => inset(1, 1 - u),
    ];
    for (const wall of walls)
      m.sheet(
        18,
        1,
        (u, v) => {
          const p = wall(u);
          return [p[0], p[1] * v, p[2]];
        },
        glass,
      );
    // The seven pens.
    const pen = paint("#c9a35a", 0.7);
    for (let i = 0; i < 7; i++) {
      const u = 0.07 + i * 0.143;
      const v = i % 2 ? 0.93 : 0.07;
      const top = at(u, v, 0.8);
      const foot: Vec = [top[0] + (i % 2 ? -3.4 : 3.4), 0, top[2] * 0.86];
      m.bar(
        [
          foot,
          [
            foot[0] + (top[0] - foot[0]) * 0.16,
            top[1] * 0.16,
            foot[2] + (top[2] - foot[2]) * 0.16,
          ],
          top,
        ],
        0.12,
        pen,
        10,
        0.62,
      );
    }
  });
  // Flagpole on the lawn beside Union House, with the flag of the Emirates.
  m.at(-92, 0, 14, 0, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 60, 0],
        [0, 121, 0],
      ],
      1.5,
      paint("#eceeed", 0.3),
      12,
      0.6,
    );
    m.box([0, 121, 0], [1.4, 1.4, 1.4], paint("#d8b25c", 0.6));
    const cloth = (u: number, v: number): Vec => [
      0.7 + u * 38 * 0.96,
      98 + v * 20 - u * u * 3.4,
      Math.sin(u * 7.5 + v * 0.8) * 2.1 * u ** 0.6,
    ];
    const strip = (
      u0: number,
      u1: number,
      v0: number,
      v1: number,
      color: string,
    ) => {
      m.sheet(
        18,
        2,
        (u, v) => cloth(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v),
        paint(color, 0.8),
      );
    };
    strip(0, 0.25, 0, 1, "#c8202f");
    strip(0.25, 1, 2 / 3, 1, "#1d7a43");
    strip(0.25, 1, 1 / 3, 2 / 3, "#f4f4f0");
    strip(0.25, 1, 0, 1 / 3, "#16181a");
  });
  m.box([-92, 0, 14], [6, 0.8, 6], stone("#d8cdb8", 0.8));
  m.box([-92, 0.9, 17.2], [0.5, 0.4, 0.3], lamp("#ffffff", 1));
  return m.build();
}
