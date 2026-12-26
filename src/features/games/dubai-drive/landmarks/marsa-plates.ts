// Plates and posts round the junction of Al Marsa and Al Sayorah Street: names of
// streets, the way to the tram, boards seen from behind, solar panels, a dark post
// with a flat roof, the column with a poster. After photographs from the street,
// December 2026.
import { lamp, metal, paint, type Vec } from "./coat";
import { steelPost } from "./marsa-things";
import { near as close, type Street, shade } from "./street-kit";
import { letters, shape, trafficSign } from "./street-signs";

const back = paint("#b4b7b8", 0.06);
const grey = metal("#a9adae", 0.05);
const INK = "#1b1c1e";

/** White plate with the name of a street in both writings, on a grey post. */
export function streetName(
  m: Street,
  [x, y, z]: Vec,
  turn: number,
  [arabic, latin]: [string, string],
  { high = 3, arrow = false, way = false } = {},
) {
  const [w, h] = [1.55, 0.62];
  m.at(x, y, z, turn, () => {
    steelPost(m, [0, 0, 0], high + 0.2, 0.05);
    m.box([0, high - h, 0.07], [w, h, 0.025], paint("#eef0ee", 0.3));
    m.box([0, high - h, 0.055], [w + 0.05, h, 0.015], back);
    const dx = arrow ? -0.2 : 0;
    letters(m, arabic, [dx, high - 0.21, 0.086], 0, {
      color: INK,
      high: 0.15,
      wide: arrow ? 0.95 : 1.15,
      weight: 700,
    });
    letters(m, latin, [dx, high - 0.46, 0.086], 0, {
      color: INK,
      high: 0.13,
      wide: arrow ? 0.85 : 0.95,
    });
    if (arrow)
      shape(m, "arrow", [0.56, high - 0.33, 0.086], 0, {
        size: 0.36,
        color: INK,
        roll: -Math.PI / 4,
      });
    // Small green plate under it, a white arrow to the right.
    if (way) {
      m.box(
        [-0.4, high - h - 0.32, 0.07],
        [0.5, 0.25, 0.02],
        paint("#1f8b45", 0.3),
      );
      shape(m, "arrow", [-0.28, high - h - 0.195, 0.085], 0, {
        size: 0.17,
        color: "#eef0ee",
        roll: -Math.PI / 2,
      });
      m.box(
        [-0.53, high - h - 0.25, 0.082],
        [0.09, 0.12, 0.004],
        paint("#eef0ee", 0.3),
      );
    }
  });
}

/** White plate in a black frame: two rails, a tram, a red arrow to the left. */
export function tramWay(m: Street, [x, y, z]: Vec, turn: number, high = 3.05) {
  m.at(x, y, z, turn, () => {
    steelPost(m, [0, 0, 0], high + 0.1, 0.045);
    m.box([0, high - 0.86, 0.06], [0.7, 0.86, 0.02], paint(INK, 0.05));
    m.box([0, high - 0.83, 0.066], [0.64, 0.8, 0.02], paint("#eef0ee", 0.35));
    const ink = paint(INK, 0.1);
    for (const h of [0.12, 0.72])
      m.box([0, high - h - 0.03, 0.08], [0.56, 0.035, 0.006], ink);
    m.box([0.1, high - 0.5, 0.08], [0.32, 0.12, 0.006], ink);
    m.box(
      [0.1, high - 0.45, 0.084],
      [0.24, 0.045, 0.004],
      paint("#eef0ee", 0.3),
    );
    m.box(
      [-0.17, high - 0.46, 0.08],
      [0.16, 0.03, 0.006],
      paint("#c8232b", 0.3),
    );
    shape(m, "arrow", [-0.21, high - 0.445, 0.084], 0, {
      size: 0.17,
      color: "#c8232b",
      roll: Math.PI / 2,
    });
  });
}

/** Two walkers on yellow-green at the top of a tall dark post. */
export function walkersAhead(m: Street, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.11, 4.35, 0.06], paint("#2e3134", 0.05));
    m.box([0, 3.95, 0.05], [0.46, 0.46, 0.02], paint("#c5e02a", 0.4));
    shape(m, "walker", [0, 4.18, 0.064], 0, { size: 0.34, color: INK });
  });
}

/** A large board seen from behind: slats of aluminium on two posts. */
export function boardBack(
  m: Street,
  [x, y, z]: Vec,
  turn: number,
  [w, h, from]: [number, number, number],
  limit = 0,
) {
  m.at(x, y, z, turn, () => {
    for (const s of [-0.32, 0.32])
      m.box([s * w, 0, 0.1], [0.16, from + h - 0.2, 0.2], grey);
    m.box([0, from, 0], [w, h, 0.05], back);
    m.fine = true;
    for (let d = 0.15; d < h; d += 0.28)
      m.box([0, from + d, 0.04], [w, 0.03, 0.04], grey);
    m.fine = false;
    if (limit)
      trafficSign(m, limit, [w * 0.12, 0, 2.2], 0, { high: 3, size: 0.8 });
  });
}

/** Solar panel on a post, with the grey box it feeds. */
export function solarPost(m: Street, [x, y, z]: Vec, turn: number, high = 4.2) {
  m.at(x, y, z, turn, () => {
    steelPost(m, [0, 0, 0], high, 0.05);
    m.box([0, high, 0], [0.75, 0.05, 0.55], paint("#1a2030", 0.03), 0, 0.35);
    m.box([0, high * 0.45, 0.09], [0.36, 0.62, 0.2], paint("#8d9296", 0.05));
  });
}

/**
 * Dark post beside the kiosks: a sloping case with a pane at eye height under a
 * flat black roof, twice a man's width; a white sheet hangs in the pane.
 */
export function roofedPost(m: Street, [x, y, z]: Vec, turn: number) {
  const dark = paint("#232528", 0.04);
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.95, 0.06, 0.6], paint("#77797a", 0.04));
    m.box([0, 0.05, 0], [0.82, 1.3, 0.42], paint("#494c50", 0.05));
    m.box([0, 1.35, 0.02], [0.78, 1.02, 0.34], dark, 0, -0.07);
    m.box([0.02, 1.62, 0.2], [0.44, 0.52, 0.02], paint("#cfd3d4", 0.15));
    m.box([-0.12, 2.36, 0.1], [1.75, 0.09, 1.2], paint("#17181a", 0.03));
    m.box([-0.99, 2.34, 0.1], [0.05, 0.13, 1.2], grey);
    shade(m, [0, 0, 0], 1, 0.7);
  });
}

/** Column with a poster of a pizzeria, in a frame of steel on a grey foot. */
export function posterColumn(m: Street, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [1.15, 0.06, 0.55], paint("#7e8183", 0.04));
    m.box([0, 0.05, 0], [0.92, 0.72, 0.32], metal("#9ea3a5", 0.04));
    m.box([0, 0.77, 0], [1.36, 1.98, 0.26], metal("#b7bbbc", 0.06));
    for (const e of [0, Math.PI])
      m.at(0, 0, 0, e, () => {
        m.box([0, 0.85, 0.125], [1.2, 1.82, 0.02], paint("#8a1d1b", 0.55));
        close(m, () => {
          const z1 = 0.137;
          // The roof of the house mark, its name, the two words.
          m.bar(
            [
              [-0.17, 2.3, z1],
              [0, 2.38, z1],
              [0.17, 2.3, z1],
            ],
            0.018,
            paint("#f2ece6", 0.6),
            4,
          );
          for (const [words, h, high, wide] of [
            ["Pizza Hut", 2.52, 0.09, 0.5],
            ["DIP", 2.16, 0.17, 0.36],
            ["CRUNCH", 1.96, 0.17, 0.78],
            ["SWEET", 0.98, 0.11, 0.46],
          ] as const)
            letters(m, words, [words === "Pizza Hut" ? 0.25 : 0, h, z1], 0, {
              color: "#f4eee8",
              high,
              wide,
              font: words === "Pizza Hut" ? "script" : "bold",
              light: "front",
            });
          // The dish: crust, filling, pieces dipped at its rim.
          for (const [cx, cy, r, hue, k] of [
            [-0.08, 1.45, 0.36, "#b9772e", 0],
            [-0.08, 1.45, 0.28, "#d9a13c", 0.002],
            [-0.2, 1.52, 0.08, "#a8321f", 0.004],
            [0.02, 1.36, 0.09, "#a8321f", 0.004],
            [0.06, 1.58, 0.07, "#6f7f2c", 0.004],
            [0.4, 1.62, 0.13, "#c58a3f", 0.002],
            [0.42, 1.25, 0.12, "#c58a3f", 0.002],
          ] as const)
            m.bar(
              [
                [cx, cy, z1 + k],
                [cx, cy, z1 + k + 0.003],
              ],
              r,
              paint(hue, 0.45),
              18,
            );
        });
        m.box([0.28, 0.5, 0.165], [0.2, 0.1, 0.01], paint("#e8eae8", 0.2));
      });
    shade(m, [0, 0, 0], 1.3, 0.6);
  });
}

/** Large white board under a red band: tram ahead; two amber lamps on its edge. */
export function attention(m: Street, [x, y, z]: Vec, turn: number) {
  const [w, h, from] = [2.8, 1.95, 2.25];
  m.at(x, y, z, turn, () => {
    for (const s of [-0.95, 0.95])
      m.box([s, 0, -0.08], [0.11, from + h + 0.12, 0.11], grey);
    m.box([0, from, 0], [w, h, 0.04], paint("#eef0ee", 0.35));
    m.box([0, from + h - 0.4, 0.012], [w, 0.4, 0.04], paint("#c0282d", 0.35));
    m.fine = true;
    for (let d = 0.1; d < h; d += 0.2)
      m.box([0, from + d, -0.03], [w, 0.03, 0.03], grey);
    m.fine = false;
    letters(m, "Attention", [-0.72, from + h - 0.2, 0.034], 0, {
      color: "#f6f4f0",
      high: 0.2,
      wide: 1.05,
      weight: 700,
    });
    letters(m, "تنبيه", [0.98, from + h - 0.2, 0.034], 0, {
      color: "#f6f4f0",
      high: 0.2,
      wide: 0.62,
      weight: 700,
    });
    shape(m, "triangle", [0, from + 1.03, 0.022], 0, {
      size: 0.98,
      color: "#c0282d",
    });
    shape(m, "triangle", [0, from + 1, 0.024], 0, {
      size: 0.7,
      color: "#f0b429",
      layer: 1,
    });
    m.box([0, from + 0.84, 0.028], [0.17, 0.25, 0.01], paint(INK, 0.1));
    m.box([0, from + 0.93, 0.034], [0.11, 0.1, 0.01], paint("#f0b429", 0.3));
    letters(m, "أمامك ترام - خفف السرعة", [0, from + 0.47, 0.022], 0, {
      color: INK,
      high: 0.17,
      wide: 2.4,
      weight: 700,
    });
    letters(m, "Tram Ahead - Reduce Speed", [0, from + 0.17, 0.022], 0, {
      color: INK,
      high: 0.16,
      wide: 2.5,
    });
    for (const s of [-0.85, 0.85]) {
      m.box([s, from + h, -0.05], [0.05, 0.14, 0.05], paint(INK, 0.03));
      m.box([s, from + h + 0.12, -0.05], [0.3, 0.32, 0.12], paint(INK, 0.03));
      for (const e of [-0.12, 0.02])
        m.bar(
          [
            [s, from + h + 0.28, e],
            [s, from + h + 0.28, e + 0.01],
          ],
          0.11,
          lamp("#ffb02e", 0.9),
          14,
        );
    }
    m.box(
      [0.85, from + h + 0.52, -0.05],
      [0.42, 0.03, 0.36],
      paint("#1a2030"),
      0,
      0.4,
    );
  });
}

/** Brown board to the beach, an arrow to the right. */
export function toTheBeach(m: Street, [x, y, z]: Vec, turn: number) {
  const [w, h, from] = [2.6, 0.72, 2.1];
  m.at(x, y, z, turn, () => {
    for (const s of [-0.75, 0.75])
      m.box([s, 0, -0.07], [0.09, from + h + 0.12, 0.09], grey);
    m.box([0, from, 0], [w, h, 0.04], back);
    m.box(
      [0, from + 0.01, 0.012],
      [w - 0.02, h - 0.02, 0.03],
      paint("#f0ece6", 0.3),
    );
    m.box(
      [0, from + 0.04, 0.016],
      [w - 0.08, h - 0.08, 0.03],
      paint("#5a3a2a", 0.3),
    );
    const pale = { color: "#f4efe8", light: "front" } as const;
    letters(m, "ذا بيتش", [-0.25, from + 0.51, 0.034], 0, {
      ...pale,
      high: 0.17,
      wide: 0.85,
    });
    letters(m, "The Beach", [-0.25, from + 0.21, 0.034], 0, {
      ...pale,
      high: 0.18,
      wide: 1.15,
    });
    const white = paint("#f4efe8", 0.4);
    m.box([0.78, from + 0.12, 0.036], [0.07, 0.4, 0.008], white);
    m.box([0.92, from + 0.46, 0.036], [0.35, 0.07, 0.008], white);
    shape(m, "arrow", [1.08, from + 0.495, 0.038], 0, {
      size: 0.26,
      color: "#f4efe8",
      roll: -Math.PI / 2,
    });
  });
}

/** Faces of the two plates that end the strip for bicycles: no riding, blind walkers. */
export function noRiding(m: Street, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    const pale = "#eceeed";
    shape(m, "disc", [0, 2.98, 0.075], 0, { size: 0.62, color: "#c0282d" });
    shape(m, "disc", [0, 2.98, 0.078], 0, { size: 0.5, color: pale, layer: 1 });
    close(m, () => {
      const ink = paint(INK, 0.1);
      for (const s of [-0.11, 0.11])
        m.sheet(
          16,
          1,
          (u, v): Vec => {
            const [a, r] = [u * Math.PI * 2, 0.062 + v * 0.013];
            return [s + Math.cos(a) * r, 2.93 + Math.sin(a) * r, 0.084];
          },
          ink,
        );
      for (const [a, b] of [
        [
          [-0.11, 2.93],
          [-0.04, 3.03],
        ],
        [
          [-0.04, 3.03],
          [0.07, 3.03],
        ],
        [
          [0.07, 3.03],
          [0.11, 2.93],
        ],
        [
          [-0.04, 3.03],
          [0, 2.93],
        ],
        [
          [0, 2.93],
          [0.07, 3.03],
        ],
        [
          [0, 2.93],
          [-0.11, 2.93],
        ],
        [
          [0.07, 3.03],
          [0.065, 3.09],
        ],
        [
          [-0.045, 3.03],
          [-0.05, 3.07],
        ],
      ])
        m.bar(
          [
            [a[0], a[1], 0.085],
            [b[0], b[1], 0.085],
          ],
          0.006,
          ink,
          3,
        );
    });
    m.box([0, 1.98, 0.068], [0.56, 0.62, 0.012], paint(INK, 0.1));
    m.box([0, 1.995, 0.072], [0.53, 0.59, 0.012], paint(pale, 0.25));
    shape(m, "walker", [-0.05, 2.29, 0.084], 0, { size: 0.44, color: INK });
    m.bar(
      [
        [0.08, 2.32, 0.086],
        [0.16, 2.05, 0.086],
      ],
      0.007,
      paint(INK, 0.1),
      3,
    );
  });
}

/** Red plate with a white walker: nobody walks here. It hangs on a post there already. */
export function noWalking(
  m: Street,
  [x, y, z]: Vec,
  turn: number,
  high: number,
) {
  m.at(x, y, z, turn, () => {
    m.box([0, high - 0.6, 0.062], [0.54, 0.6, 0.014], paint("#eef0ee", 0.3));
    m.box([0, high - 0.58, 0.066], [0.5, 0.56, 0.014], paint("#c0282d", 0.35));
    shape(m, "walker", [0, high - 0.3, 0.076], 0, {
      size: 0.44,
      color: "#f4f2ee",
    });
  });
}
