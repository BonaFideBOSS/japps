// Colours and the iron lamp that the pavilions before Jannah Place share. See
// nasaq-jannah-court.ts.
import { lamp, metal, paint, panels, type Vec } from "./coat";
import { near, rod, type Street } from "./nasaq-kit";
import { shade } from "./street-kit";

export const FILM = paint("#a9aaa8", 0.24);
export const FRAME = paint("#ece9e2", 0.16);
export const CREAM = paint("#e4dccb", 0.16);
export const GRANITE = panels("#6d574c", 1.6, 1.2, 0, 0.08);
export const BLACK = paint("#1b1c1e", 0.05);
export const STEEL = metal("#8d9497", 0.06);
export const IRON = paint("#202123", 0.04);
export const INK = "#33363a";
export const GOLD = "#b8923f";
export const CLARET = "#6e1420";
/** Iron post, 2.3 m high, with scrolls and one or two square lanterns. */
export function ironLamp(m: Street, [x, y, z]: Vec, arms: 1 | 2, turn = 0) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.3, 0.1, 0.3], IRON);
    m.bar(
      [
        [0, 0.08, 0],
        [0, 0.56, 0],
      ],
      0.085,
      IRON,
      8,
      0.05,
    );
    m.bar(
      [
        [0, 0.56, 0],
        [0, 2.2, 0],
      ],
      0.034,
      IRON,
      8,
      0.026,
    );
    near(m, () => {
      for (const h of [0.5, 0.6, 1.2, 1.31])
        m.box([0, h, 0], [0.12, 0.035, 0.12], IRON);
    });
    for (const s of arms > 1 ? [-1, 1] : [1]) {
      const [u, v] = [s * 0.27, s > 0 ? 1.82 : 1.68];
      rod(
        m,
        [
          ...[0, v + 0.36, 0],
          ...[s * 0.1, v + 0.5, 0],
          ...[s * 0.22, v + 0.5, 0],
          ...[u, v + 0.42, 0],
        ],
        0.014,
        IRON,
        5,
      );
      m.box([u, v + 0.31, 0], [0.27, 0.045, 0.27], IRON);
      m.box([u, v + 0.355, 0], [0.14, 0.05, 0.14], IRON);
      m.box([u, v, 0], [0.12, 0.04, 0.12], IRON);
      m.box([u, v + 0.04, 0], [0.18, 0.27, 0.18], lamp("#f3e6c4", 0.85));
      near(m, () => {
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            m.box(
              [u + a * 0.095, v + 0.03, b * 0.095],
              [0.018, 0.29, 0.018],
              IRON,
            );
      });
    }
    shade(m, [0, 0, 0], 0.36, 0.36, 0, { round: true });
  });
}
