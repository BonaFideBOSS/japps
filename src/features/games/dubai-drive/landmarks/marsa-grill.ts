// The corner restaurant of Central 1 Dubai: boards with the round mark and yellow
// strips under a red edge, white words on a ledge, the tea window with its green
// line of light, posters on the glass, and the terrace on its slab of stone. After
// photographs from the street, December 2026.
import { lamp, paint, paved, type Vec, weave } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { piece } from "./marsa-relief";
import { shopFront } from "./shop-front";
import { type Green, hedge, plant, potted } from "./street-green";
import {
  chair,
  near as close,
  parasol,
  pool,
  type Street,
  table,
} from "./street-kit";
import { letters, shape } from "./street-signs";

/** Glass and shops stand so far behind the boards. */
const BACK = -0.35;
const EDGE = "#7d8a99";
const WHITE = { color: "#f5f4ef", light: "front", strong: 0.7 } as const;
const GOLD = "#f0b91c";
/** Broad light leaves of the shrubs and hedges. */
const LEAF: Green = "lime";

const field = (
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  finish: ReturnType<typeof paint>,
  thick = 0.02,
) => m.box([(x0 + x1) / 2, y0, z], [x1 - x0, y1 - y0, thick], finish);

/** Yellow strip with pale bubbles. */
function bubbles(m: Street, [x0, x1]: Point, [y0, y1]: Point, z: number) {
  field(m, [x0, x1], [y0, y1], z, paint("#f2b81a", 0.4), 0.05);
  close(m, () => {
    const w = x1 - x0;
    for (let i = 0; i < 11; i++)
      shape(
        m,
        "disc",
        [
          x0 + w * (0.18 + 0.64 * ((i * 0.618) % 1)),
          y0 + (y1 - y0) * (0.07 + 0.086 * i),
          z + 0.028,
        ],
        0,
        { size: 0.1 + 0.1 * ((i * 0.37) % 1), color: "#f8d76a" },
      );
  });
}

/** An ellipse with n corners round (cx, cy), turned by `lean`. */
const oval = ([cx, cy]: Point, [rx, ry]: Point, lean = 0, n = 16): Point[] =>
  Array.from({ length: n }, (_, i): Point => {
    const a = (i / n) * Math.PI * 2;
    const [u, v] = [Math.cos(a) * rx, Math.sin(a) * ry];
    return [
      cx + u * Math.cos(lean) - v * Math.sin(lean),
      cy + u * Math.sin(lean) + v * Math.cos(lean),
    ];
  });

/** Flat pieces of colour, one above the other, on a wall at `at`. */
function painted(m: Street, at: Vec, list: [string, Point[]][], size = 1) {
  list.forEach(([hex, outline], i) => {
    const f = new Faces();
    piece(f, outline, [at[0], at[1], at[2] + i * 0.0006], size);
    f.into(m, paint(hex, 0.25));
  });
}

/** Round mark: ring, name in script, red cock of flames, a fork below. */
function mark(m: Street, x: number, y: number, z: number, r: number) {
  shape(m, "disc", [x, y, z], 0, { size: r * 2.16, color: "#141416" });
  shape(m, "ring", [x - r * 0.05, y, z + 0.004], 0, {
    size: r * 1.98,
    color: "#f1efe9",
    layer: 1,
  });
  close(m, () => {
    const red = "#c8323f";
    painted(
      m,
      [x, y, z + 0.008],
      [
        ["#141416", oval([0.42, 0.42], [0.5, 0.36], -0.5)],
        [
          red,
          [
            [0.12, 0.6],
            [0.3, 0.78],
            [0.34, 0.62],
            [0.5, 0.86],
            [0.56, 0.66],
            [0.74, 0.8],
            [0.72, 0.56],
            [0.92, 0.5],
            [0.8, 0.3],
            [0.94, 0.08],
            [0.7, 0.16],
            [0.62, -0.06],
            [0.52, 0.2],
            [0.62, 0.42],
            [0.42, 0.36],
            [0.3, 0.5],
          ],
        ],
        ["#f1efe9", oval([0.02, -0.78], [0.86, 0.05], 0.2)],
      ],
      r,
    );
    letters(m, "Grill", [x - r * 0.2, y + r * 0.26, z + 0.016], 0, {
      high: r * 0.46,
      font: "script",
      weight: 700,
      ...WHITE,
      deep: 0.01,
    });
    letters(m, "Chill", [x + r * 0.08, y - r * 0.24, z + 0.016], 0, {
      high: r * 0.5,
      font: "script",
      weight: 700,
      ...WHITE,
      deep: 0.01,
    });
    letters(m, "RESTAURANT", [x + r * 0.2, y - r * 0.92, z + 0.014], 0, {
      high: r * 0.13,
      color: "#f5f4ef",
    });
  });
}

/** Roast chicken on salad with tomatoes, a basket of bread beside it. */
function roast(m: Street, at: Vec, size: number) {
  painted(
    m,
    at,
    [
      ["#b7a56a", oval([-0.05, -0.62], [1.02, 0.17])],
      ["#7f8f3d", oval([-0.55, -0.4], [0.42, 0.25], 0.3)],
      ["#94a24c", oval([0.12, -0.5], [0.55, 0.19])],
      ["#a5602a", oval([-0.08, 0], [0.62, 0.47], 0.08)],
      ["#c07c3a", oval([-0.16, 0.1], [0.5, 0.33], 0.12)],
      ["#d79a55", oval([-0.24, 0.2], [0.3, 0.16], 0.2)],
      ["#8e4a20", oval([0.16, -0.12], [0.3, 0.22], -0.5)],
      ["#b56f33", oval([0.45, 0.32], [0.2, 0.13], 0.5)],
      ["#cf8a46", oval([0.6, 0.42], [0.1, 0.08])],
      ["#b8301f", oval([-0.78, 0.02], [0.14, 0.13])],
      ["#c43a26", oval([0.1, -0.42], [0.15, 0.14])],
      ["#a92c1c", oval([0.56, -0.08], [0.17, 0.14])],
      [
        "#b98a4a",
        [
          [0.52, -0.3],
          [1.1, -0.2],
          [1.02, -0.78],
          [0.66, -0.82],
        ],
      ],
      ["#dcb67a", oval([0.72, -0.16], [0.09, 0.22], 0.2)],
      ["#e4c28a", oval([0.9, -0.13], [0.09, 0.2], -0.1)],
    ],
    size,
  );
}

/** Splash of red juice, a strawberry over it, a burger half behind. */
function juice(m: Street, at: Vec, size: number) {
  painted(
    m,
    at,
    [
      ["#c98d3f", oval([0.95, -0.42], [0.52, 0.24])],
      ["#7f8f3d", oval([0.95, -0.6], [0.55, 0.07])],
      ["#6b3a1e", oval([0.95, -0.7], [0.52, 0.08])],
      [
        "#8d2f45",
        [
          [-0.5, -0.9],
          [-0.62, -0.05],
          [-0.72, 0.12],
          [-0.45, 0.02],
          [-0.3, 0.2],
          [-0.1, 0.03],
          [0.12, 0.26],
          [0.22, 0.05],
          [0.62, 0.36],
          [0.4, -0.02],
          [0.3, -0.9],
        ],
      ],
      ["#b5536b", oval([-0.12, -0.18], [0.42, 0.13])],
      ["#c23240", oval([-0.02, 0.66], [0.17, 0.25], 0.35)],
      ["#d95a5c", oval([-0.07, 0.72], [0.06, 0.13], 0.35)],
    ],
    size,
  );
}

/** One side of the restaurant: 0 towards Al Sayorah Street, 1 round the corner. */
export function restaurant(m: Street, [x0, x1]: Point, side: 0 | 1) {
  const [y0, y1]: Point = [3.16, 4.38];
  const words = (text: string, x: number, wide: number) =>
    letters(m, text, [x, 3.24, 0.5], 0, {
      ...WHITE,
      high: 0.27,
      wide,
      font: "heavy",
      deep: 0.06,
    });
  // Red edge above the boards, the blue-grey ledge below them.
  m.box(
    [(x0 + x1) / 2, y1, 0.08],
    [x1 - x0 + 0.12, 0.2, 0.3],
    paint("#c4232f", 0.35),
  );
  m.box(
    [(x0 + x1) / 2, 2.98, 0.17],
    [x1 - x0 + 0.24, 0.13, 0.78],
    paint(EDGE, 0.1),
  );
  if (side === 0) {
    field(
      m,
      [x0, x1],
      [y0, y1],
      0,
      weave("#2b2c2f", "#131315", 0.09, 0.05),
      0.14,
    );
    field(m, [x1 - 0.22, x1], [y0, y1], 0.01, paint("#1d1d1f"), 0.16);
    letters(m, "Tea &", [x0 + 0.62, 4.06, 0.12], 0, {
      ...WHITE,
      high: 0.32,
      font: "script",
      weight: 700,
      deep: 0.06,
    });
    letters(m, "Coffee", [x0 + 1, 3.68, 0.12], 0, {
      high: 0.34,
      font: "script",
      weight: 700,
      deep: 0.06,
      color: "#f4c51d",
      light: "front",
    });
    words("MULTICUISINE", x0 + 0.72, 1.86);
    // Tea window over a counter: bottles on a shelf, words on its back wall.
    field(m, [x0, x1], [0, 1.35], BACK, paint("#1b1c1e", 0.05), 0.1);
    field(m, [x0, x1], [1.35, 2.98], BACK - 0.75, paint("#4a443e", 0.35), 0.06);
    m.box(
      [(x0 + x1) / 2, 1.35, BACK - 0.3],
      [x1 - x0, 0.05, 1],
      paint("#2b2c2e", 0.2),
    );
    m.box(
      [(x0 + x1) / 2, 2.02, BACK - 0.5],
      [x1 - x0 - 0.1, 0.03, 0.3],
      paint("#8f9396", 0.1),
    );
    close(m, () => {
      letters(m, "it’s TIME to tea", [(x0 + x1) / 2, 2.6, BACK - 0.71], 0, {
        high: 0.17,
        wide: 1.1,
        font: "hand",
        color: "#f1efe9",
      });
      for (let i = 0; i < 11; i++)
        m.box(
          [x0 + 0.2 + i * 0.15, 2.05, BACK - 0.5],
          [0.09, 0.3 + (i % 3) * 0.05, 0.09],
          paint(["#d9d6cf", "#2a2b2d", "#d4b21f", "#8c3b2c"][(i * 5) % 4], 0.3),
        );
    });
    const green = lamp("#35ff6a", 0.9);
    m.box(
      [(x0 + x1) / 2, 2.92, BACK + 0.1],
      [x1 - x0 - 0.1, 0.04, 0.04],
      green,
    );
    for (const x of [x0 + 0.07, x1 - 0.07])
      m.box([x, 1.42, BACK + 0.1], [0.035, 1.5, 0.035], green);
    return;
  }
  field(m, [x0, x1], [y0, y1], 0, paint("#1f2023", 0.05), 0.14);
  bubbles(m, [x0 + 0.02, x0 + 0.78], [y0, y1], 0.09);
  mark(m, x0 + 2.5, 3.78, 0.08, 0.6);
  bubbles(m, [x0 + 4.55, x0 + 5.35], [y0, y1], 0.09);
  letters(m, "Grill & Chill", [x0 + 7.75, 3.9, 0.08], 0, {
    ...WHITE,
    high: 0.5,
    wide: 3.8,
    font: "round",
    weight: 700,
    deep: 0.08,
  });
  letters(m, "Restaurant", [x0 + 8.6, 3.38, 0.08], 0, {
    high: 0.17,
    color: "#1d1d1f",
    ground: GOLD,
    field: 0.07,
    font: "bold",
  });
  bubbles(m, [x0 + 9.95, x0 + 10.6], [y0, y1], 0.09);
  letters(m, "جريل آند تشيل", [x0 + 12.25, 3.86, 0.08], 0, {
    ...WHITE,
    high: 0.42,
    wide: 2.9,
    deep: 0.06,
  });
  letters(m, "مطعم", [x0 + 12.25, 3.4, 0.08], 0, {
    high: 0.17,
    color: "#1d1d1f",
    ground: GOLD,
    field: 0.07,
  });
  words("CHINESE", x0 + 0.62, 1.8);
  words("CONTINENTAL", x0 + 3.4, 3.2);
  shopFront(m, [(x0 + x1) / 2, 0, BACK], 0, x1 - x0 - 0.2, {
    trade: "restaurant",
    high: 2.95,
    bay: 1.7,
    doors: [5],
    frame: "#5b6470",
    transom: 0,
  });
  // Posters over the whole glass, from under the ledge to the ground.
  const z = BACK + 0.13;
  const black = paint("#19191c", 0.12);
  field(m, [x0 + 0.42, x0 + 3.28], [0.12, 2.9], z, black, 0.012);
  field(m, [x0 + 3.42, x0 + 6.62], [0.12, 2.9], z, black, 0.012);
  for (const x of [0.36, 3.35, 6.7])
    field(
      m,
      [x0 + x - 0.05, x0 + x + 0.05],
      [0, 2.95],
      z,
      paint("#75808d", 0.08),
      0.06,
    );
  close(m, () => {
    const say = (
      text: string,
      [x, y]: Point,
      high: number,
      look: Partial<Parameters<typeof letters>[4]> = {},
    ) =>
      letters(m, text, [x0 + x, y, z + 0.02], 0, {
        high,
        font: "heavy",
        color: "#f3efe2",
        ...look,
      });
    say("It’s time to", [1.25, 2.56], 0.13, { font: "script", color: GOLD });
    say("GRILL", [1.3, 2.2], 0.42);
    say("Chicken", [1.75, 1.88], 0.13, { font: "script", color: GOLD });
    say("Super Tasty", [2.55, 2.08], 0.13, { font: "script", color: GOLD });
    roast(m, [x0 + 1.75, 1.02, z + 0.012], 0.95);
    say("FRESH", [3.95, 2.52], 0.23, { color: "#f2a91f" });
    say("JUICE", [3.95, 2.22], 0.23);
    say("BURGER", [5.75, 2.16], 0.23, { color: "#f2a91f" });
    say("SANDWICH", [5.65, 1.86], 0.21);
    juice(m, [x0 + 4.5, 1.3, z + 0.012], 0.95);
  });
}

/** White tables behind zinc pots, hedges beside them, two parasols on arms. */
export function terrace(m: Street, l: number) {
  // They stand on a low slab of pale stone, round at its outer corner.
  m.solid(
    [
      [-1.05, 0.3],
      [-0.95, 2.9],
      [0, 4.15],
      [0.4, 4.55],
      [6.2, 4.6],
      [8.4, 4.4],
      [10.1, 3.8],
      [10.4, 0.3],
    ],
    -0.1,
    0.1,
    paint("#85837d", 0.05),
    paved("#5b5a57", 1.2, 0.35),
  );
  const line: [number, number, number][] = [
    [-0.9, 3.05, 1],
    [1.15, 4.2, 1.06],
    [2.75, 4.25, 0.96],
    [4.35, 4.25, 1.04],
    [6, 4.2, 0.94],
    [7.4, 4.05, 1.06],
    [8.75, 3.75, 1],
    [9.85, 3.1, 0.96],
  ];
  line.forEach(([x, z, s], i) => {
    potted(m, [x, 0.1, z], {
      shape: "drum",
      wide: 0.5,
      high: 0.6,
      color: "#858b8f",
      made: "paint",
      plant: "bush",
      grows: { wide: 1.04 * s, high: 0.98 * s, green: LEAF, seed: 11 + i },
    });
    // It is a dense shrub with fresh shoots out of its middle, a little to one side.
    const [dx, dz] = [Math.sin(i * 2.4) * 0.1, Math.cos(i * 2.4) * 0.1];
    for (const [y, wide, high] of [
      [0.62, 0.94, 0.92],
      [0.78, 1.02, 0.86],
      [1.02, 0.84, 0.82],
    ])
      plant(m, [x + dx, y, z + dz], "bush", {
        wide: wide * s,
        high: high * s,
        green: LEAF,
        seed: 31 + i + Math.round(y * 9),
      });
  });
  for (const [x, z, t] of [
    [0.2, 1.3, 0.1],
    [2.2, 1.35, 0],
    [4.2, 1.35, 0.05],
    [6.2, 1.3, 0],
    [8.2, 1.3, 0.1],
    [3.1, 2.95, 0],
    [4.9, 3, 0.05],
    [8.6, 2.7, 0],
  ]) {
    table(m, [x, 0.1, z], t, {
      shape: "square",
      size: 0.8,
      high: 0.75,
      color: "#f1f0ec",
      foot: "post",
      laid: Math.round(x * 7) + 3,
    });
    for (const e of [0, 1, 2, 3]) {
      const a = t + (e * Math.PI) / 2;
      chair(
        m,
        [x + Math.sin(a) * 0.68, 0.1, z + Math.cos(a) * 0.68],
        a + Math.PI,
        { kind: "metal", color: "#26272a" },
      );
    }
  }
  for (const [x, z, t] of [
    [1.21, 2.22, 2.64],
    [6.6, 2.4, 2.64],
  ])
    parasol(m, [x, 0.1, z], t, {
      wide: 3.1,
      stand: "arm",
      color: "#99958a",
      pole: "#3f444b",
    });
  pool(m, [l / 2 - 1, 0.12, 2.2], 9, "#ffe2b8");
}

/**
 * Grey boxes with ficus as high as a man, side by side from the edge of the
 * pavement to the wall: they close the terrace towards the supermarket.
 */
export function hedges(m: Street) {
  const grey = paint("#646b71", 0.06);
  for (let i = 0; i < 6; i++) {
    const [x, z] = [34.95 - i * 0.07, 3.3 - i * 0.61];
    m.box([x, 0.04, z], [0.58, 0.72, 0.58], grey);
    m.box([x, 0.76, z], [0.62, 0.05, 0.62], paint("#747b81", 0.06));
    for (const [dx, y] of [
      [0.12, 0.86],
      [-0.1, 1.2],
    ])
      plant(m, [x + dx, y, z + dx], "bush", {
        wide: 0.9,
        high: 0.96,
        green: "lime",
        seed: 5 + i + Math.round(y * 9),
      });
  }
  hedge(
    m,
    [
      [34.98, 3.62],
      [34.8, 2.1],
      [34.6, 0.2],
    ],
    0.78,
    { wide: 0.7, high: 1.16, green: "ficus", seed: 3 },
  );
}
