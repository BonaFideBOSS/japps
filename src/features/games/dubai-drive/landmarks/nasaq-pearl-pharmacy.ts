// The pharmacy at the southern end of Marina Pearl: its boards, prints and blades.
// Words as they were in December 2026; x, y and z as in nasaq-pearl.ts.
import { lamp, louvres, paint, type Vec } from "./coat";
import { chest, count, globe, type Street } from "./nasaq-kit";
import { blade, board, letters, picture, shape } from "./street-signs";

const CREAM = paint("#ddd2b0", 0.14);
const WHITE = "#f4f2ec";

/** Blade of the pharmacy: open round the clock. */
export function openSign(m: Street, at: Vec, turn = 0) {
  blade(m, at, turn, {
    w: 1.05,
    h: 1.42,
    deep: 0.16,
    gap: 0.12,
    color: "#221f6b",
    lit: true,
    rows: [
      { words: "OPEN", high: 0.21, font: "bold", color: WHITE, light: "front" },
      { words: "24", high: 0.42, font: "bold", color: WHITE, light: "front" },
      {
        words: "HOURS",
        high: 0.17,
        font: "bold",
        color: WHITE,
        light: "front",
      },
      {
        words: "Pharmacy صيدلية",
        high: 0.12,
        color: WHITE,
        ground: "#c0246a",
        light: "front",
      },
    ],
  });
}

/** The southern end: the pharmacy's long boards over a plain wall with posters. */
export function pharmacy(m: Street) {
  m.at(34.6, 0, 0, Math.PI / 2, () => {
    const field = (x0: number, x1: number, k: number) => {
      const w = x1 - x0;
      chest(m, [x0, x1], [3.42, 4.5], [0.03, 0.26], paint("#231f70", 0.4));
      chest(m, [x0, x1], [2.98, 3.42], [0.03, 0.26], paint("#b51e5b", 0.4));
      const mid = (x0 + x1) / 2;
      letters(m, "LIFE", [mid - w * 0.21, 3.95, 0.26], 0, {
        high: 0.66 * k,
        font: "serif",
        weight: 700,
        color: WHITE,
        light: "front",
        strong: 0.7,
      });
      shape(m, "drop", [mid + w * 0.02, 3.96, 0.262], 0, {
        size: 0.5 * k,
        tall: 0.72 * k,
        color: WHITE,
        light: "front",
        strong: 0.7,
      });
      shape(m, "person", [mid + w * 0.02, 3.88, 0.264], 0, {
        size: 0.44 * k,
        color: "#231f70",
        layer: 1,
      });
      letters(m, "لايف", [mid + w * 0.22, 3.92, 0.26], 0, {
        high: 0.6 * k,
        font: "bold",
        color: WHITE,
        light: "front",
        strong: 0.7,
      });
      letters(m, "Life Pearl Pharmacy L.L.C", [mid - w * 0.2, 3.2, 0.262], 0, {
        high: 0.17,
        font: "slab",
        color: "#f3d7e2",
      });
      letters(m, "صيدلية لايف بيرل ذ.م.م", [mid + w * 0.22, 3.2, 0.262], 0, {
        high: 0.18,
        color: "#f3d7e2",
      });
    };
    field(0.1, 9.4, 1);
    field(9.5, 17.3, 0.86);
    // Posters behind a garden wall with tall arched notches.
    for (const [x, seed, w] of [
      [2.4, 4.2, 1.7],
      [4.9, 9.3, 1.9],
      [10.6, 15.1, 2],
      [14.4, 3.2, 1.9],
    ])
      m.at(x, 0, 0.03, 0, () => {
        m.box([0, 0.75, 0.03], [w + 0.08, 2.1, 0.05], paint("#e9e7e1", 0.1));
        picture(m, [0, 1.8, 0.062], 0, {
          w,
          h: 2,
          seed,
          colors: ["#cfe0ee", "#c8506a"],
          glow: 0.3,
        });
      });
    board(m, [12.4, 2.72, 0.16], 0, {
      w: 2.6,
      h: 0.36,
      color: "#0e2a16",
      lit: true,
      rows: [
        {
          words: "AVAILABLE",
          high: 0.22,
          font: "bold",
          color: "#54f08a",
          light: "front",
        },
      ],
    });
    chest(m, [-0.3, 17.6], [-0.3, 1.12], [1.7, 1.95], CREAM);
    for (const x of [2.2, 6.4, 13.8]) {
      chest(m, [x - 0.62, x + 0.62], [1.12, 2.35], [1.68, 1.97], CREAM);
      m.box([x, 1.12, 1.975], [0.5, 0.85, 0.012], paint("#6d654f"));
      globe(
        m,
        [x, 2.35, 1.83],
        0.12,
        lamp("#fff4dc", 0.8),
        paint("#e8e4d8", 0.1),
      );
    }
    for (const x of [0.9, 4.6])
      board(m, [x, 0.92, 1.95], 0, {
        w: 0.62,
        h: 1.05,
        deep: 0.02,
        color: "#241f6e",
        rim: "#c0246a",
        rows: [
          { words: "LIFE", high: 0.13, font: "bold", color: WHITE },
          { words: "PARKING", high: 0.07, color: WHITE },
          { words: "ONLY", high: 0.07, color: WHITE },
        ],
      });
    blade(m, [17.7, 4.45, 0.05], 0, {
      w: 0.86,
      h: 1.2,
      deep: 0.16,
      color: "#1b1c22",
      lit: true,
      rows: [
        { shapes: ["drop"], high: 0.42, color: WHITE },
        {
          words: "LIFE",
          high: 0.17,
          font: "bold",
          color: WHITE,
          light: "front",
        },
        { words: "Pharmacy", high: 0.1, color: WHITE, ground: "#c0246a" },
      ],
    });
    for (const k of count(0, 2))
      m.box(
        [18.7, 1.2 + k * 0.95, 0.03],
        [1.5, 0.8, 0.05],
        louvres("#cfc8b4", 2, 0.08),
      );
  });
}
