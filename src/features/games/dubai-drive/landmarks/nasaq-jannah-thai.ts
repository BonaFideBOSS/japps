// SIAM SMILE and the pavilion behind it: white frames, broad panes, golden ornaments.
// Part of the court of Jannah Place, after the same photographs and in the same frame
// as nasaq-jannah-court.ts.
import { paint } from "./coat";
import { CLARET, FRAME, GOLD } from "./nasaq-jannah-kit";
import { chest, count, glazed, near, on, rod, type Street } from "./nasaq-kit";
import { board, letters, roundSign } from "./street-signs";

/** White pavilion of the Thai restaurant and the one that follows it. */
export function siamSmile(m: Street) {
  const [x0, x1, z0, z1] = [16, 30, -11.4, -2.3];
  const H = 4.35;
  m.solid(
    [
      [x0 + 0.5, z1 - 0.5],
      [x1, z1 - 0.5],
      [x1, z0],
      [x0 + 0.5, z0],
    ],
    2.95,
    H - 0.06,
    FRAME,
    paint("#d5d2ca", 0.05),
  );
  const curtain = paint("#4c1218", 0.16);
  const side = (w: number, posts: number[], menu: boolean) => {
    chest(m, [-0.1, w + 0.1], [3.4, H], [-0.3, 0.12], FRAME);
    glazed(m, [0, w, 0.95, 2.85], -0.12, [Math.round(w / 1.3), 1], {
      frame: "#e9e6df",
      glass: "#2a1c1c",
      bar: 0.07,
      depth: 0.06,
    });
    chest(m, [0, w], [2.85, 3.4], [-0.25, -0.05], curtain);
    chest(m, [0, w], [2.82, 2.92], [-0.2, 0.02], FRAME);
    chest(m, [0, w], [-0.3, 0.95], [-0.25, 0], paint("#e6e3dc", 0.14));
    for (const x of posts)
      chest(m, [x - 0.09, x + 0.09], [0, 3.42], [-0.22, 0.05], FRAME);
    if (menu)
      for (const x of [1.2, 6.4])
        roundSign(m, [x, 1.45, -0.05], 0, {
          r: 0.24,
          deep: 0.02,
          color: "#d9a24a",
          rim: "#f0ece2",
          rows: [],
        });
    for (const x of posts)
      near(m, () => {
        m.box([x, 3.12, 0.12], [0.12, 0.2, 0.12], paint("#1d1e20"));
      });
  };
  on(m, [x0, z0], [x0, z1], 0, (w) => {
    side(w, [0.1, 2.9, 5.9, w - 0.1], true);
    const mid = w * 0.56;
    letters(m, "SIAM SMILE", [mid, 4.12, 0.12], 0, {
      high: 0.42,
      wide: 3.1,
      font: "bold",
      color: CLARET,
      deep: 0.05,
      light: "back",
      glow: "#ffd9b0",
    });
    board(m, [mid, 3.72, 0.12], 0, {
      w: 2.7,
      h: 0.42,
      deep: 0.02,
      color: "#efe9dc",
      rim: GOLD,
      rows: [
        {
          words: "Thai Restaurant",
          high: 0.26,
          font: "slab",
          color: "#27304a",
        },
      ],
    });
    // Golden birds as plain curved strokes, dark red scrolls in the corners.
    near(m, () => {
      const gold = paint(GOLD, 0.25);
      for (const s of [-1, 1]) {
        const x = mid + s * 2.15;
        rod(
          m,
          [
            x - 0.2,
            4.1,
            0.14,
            x - 0.24,
            3.8,
            0.14,
            x,
            3.58,
            0.14,
            x + 0.24,
            3.8,
            0.14,
            x + 0.2,
            4.12,
            0.14,
          ],
          0.035,
          gold,
          5,
        );
        rod(
          m,
          [x, 3.6, 0.14, x + s * 0.05, 3.95, 0.14, x - s * 0.08, 4.2, 0.14],
          0.03,
          gold,
          5,
        );
        const u = s < 0 ? 0.1 : w - 0.1;
        for (const k of count(0, 3))
          rod(
            m,
            [
              u - s * k * 0.2,
              3.48,
              0.135,
              u - s * (k * 0.2 + 0.12),
              3.66 - k * 0.03,
              0.135,
              u - s * (k * 0.2 + 0.02),
              3.8 - k * 0.07,
              0.135,
            ],
            0.028,
            paint(CLARET),
            4,
          );
      }
    });
  });
  on(m, [x0, z1], [x1, z1], 0, (w) => {
    side(w, [0.1, 2.6, 5.1, 7.5, 7.8, 10.8, w - 0.1], false);
    letters(m, "SIAM SMILE", [3.8, 3.9, 0.12], 0, {
      high: 0.5,
      wide: 4.6,
      font: "bold",
      color: "#b3202a",
      deep: 0.05,
      light: "front",
      strong: 0.5,
    });
    letters(m, "ALMATY", [10.9, 3.9, 0.12], 0, {
      high: 0.46,
      wide: 2.9,
      font: "bold",
      color: "#b3202a",
      deep: 0.05,
      light: "front",
      strong: 0.5,
    });
  });
  // Round signs that stand out over the pavement, the same on both sides.
  roundSign(m, [17.6, 2.8, z1 + 0.1], 0, {
    r: 0.45,
    deep: 0.06,
    color: "#f3f1ea",
    rim: "#8b8d8e",
    blade: true,
    lit: true,
    rows: [
      { words: "SIAM SMILE", high: 0.1, font: "bold", color: "#3a3b3d" },
      { words: " ", high: 0.42, color: "#f3f1ea" },
    ],
  });
  m.at(17.6, 2.8, z1 + 0.55, -Math.PI / 2, () => {
    near(m, () => {
      // Two curved strokes that mirror each other, a small point below them.
      const red = paint("#a3202c", 0.3);
      for (const z of [0.036, -0.036])
        for (const s of [-1, 1])
          rod(
            m,
            [
              ...[s * 0.05, 0.13, z],
              ...[s * 0.17, 0.12, z],
              ...[s * 0.19, 0, z],
              ...[s * 0.07, -0.08, z],
              ...[s * 0.09, -0.2, z],
              ...[s * 0.2, -0.24, z],
            ],
            0.022,
            red,
            4,
          );
    });
  });
  roundSign(m, [25, 2.8, z1 + 0.1], 0, {
    r: 0.42,
    deep: 0.06,
    color: "#f3f1ea",
    rim: "#8b8d8e",
    blade: true,
    lit: true,
    rows: [
      { words: " ", high: 0.26, color: "#f3f1ea" },
      { words: "ALMATY", high: 0.17, font: "bold", color: "#3a3b3d" },
      { words: "RESTAURANT", high: 0.06, color: "#3a3b3d" },
    ],
  });
  m.at(25, 2.8, z1 + 0.55, -Math.PI / 2, () => {
    // A red apple with a leaf.
    const red = paint("#c3262c", 0.3);
    for (const z of [0.034, -0.034]) {
      m.box([0, 0.04, z], [0.17, 0.15, 0.006], red);
      m.box([0, 0.02, z], [0.12, 0.19, 0.006], red);
      m.box([0.03, 0.2, z], [0.07, 0.03, 0.006], paint("#4c7d32", 0.2));
    }
  });
}
