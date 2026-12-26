// Pictures of food on the foils of a supermarket, laid out like the prints there: things
// lie close together from edge to edge, each with its shade and its light.
import type { Front, Rect } from "./seba-walls";
import { dice, near } from "./street-shapes";
import { shape } from "./street-signs";

/** Kind, its two colours, how often it comes, its size in metres. */
export type Food = [
  kind: "ball" | "clump" | "wedge" | "loaf" | "leaf" | "spoon" | "bowl",
  main: string,
  light: string,
  often: number,
  size: number,
];

const darker = (hex: string, k: number) =>
  `#${[1, 3, 5]
    .map((i) =>
      Math.round(Math.min(Number.parseInt(hex.slice(i, i + 2), 16) * k, 255))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

/** Fills a part of a foil, `z` before the wall, with such things in rows. */
export function pile(
  f: Front,
  [x0, y0, x1, y1]: Rect,
  foods: Food[],
  { seed = 1, z = -0.045, close = 0.7 } = {},
) {
  const { m } = f;
  near(m, () => {
    const all = foods.reduce((s, [, , , n]) => s + n, 0);
    const mean = foods.reduce((s, [, , , n, q]) => s + n * q, 0) / all;
    const rows = Math.max(1, Math.round((y1 - y0) / (mean * close)));
    const cols = Math.max(1, Math.round((x1 - x0) / (mean * close)));
    // Neighbours overlap, so each of nine lies on a step of its own, and so does every
    // part of one thing: the order never depends on where the viewer stands.
    let step = 0;
    let part = 0;
    const put = (
      kind: "disc" | "leaf" | "ring" | "tile" | "moon",
      x: number,
      y: number,
      size: number,
      tall: number,
      color: string,
      roll = 0,
    ) => {
      const [a, b] = [size / 2, tall / 2];
      if (x - a < x0 - 0.02 || x + a > x1 + 0.02) return;
      if (y - b < y0 - 0.02 || y + b > y1 + 0.02) return;
      const lift = (step * 8 + Math.min(part++, 7)) * 0.0007;
      shape(m, kind, [x, y, z + 0.002 + lift], 0, {
        size,
        tall,
        color,
        roll,
        layer: 1,
      });
    };
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const n = seed * 97 + j * 31 + i;
        let pick = dice(n, 1) * all;
        const food = foods.find(([, , , often]) => {
          pick -= often;
          return pick < 0;
        });
        if (!food) continue;
        const [kind, main, light, , size] = food;
        step = (i % 3) + 3 * (j % 3);
        part = 0;
        const s = size * (0.85 + dice(n, 2) * 0.35);
        const fit = (v: number, a: number, b: number) =>
          Math.min(Math.max(v, a + s / 2), b - s / 2);
        const x = fit(
          x0 + ((i + 0.5 + (dice(n, 3) - 0.5) * 0.7) * (x1 - x0)) / cols,
          x0,
          x1,
        );
        const y = fit(
          y1 - ((j + 0.5 + (dice(n, 4) - 0.5) * 0.6) * (y1 - y0)) / rows,
          y0,
          y1,
        );
        const turn = (dice(n, 5) - 0.5) * 2;
        const dark = darker(main, 0.55);
        if (kind === "ball" || kind === "loaf" || kind === "bowl") {
          const t = kind === "loaf" ? s * 0.55 : kind === "bowl" ? s * 0.72 : s;
          put("disc", x, y, s, t, dark);
          put("disc", x - s * 0.02, y + t * 0.04, s * 0.92, t * 0.9, main);
          if (kind === "bowl") {
            put("disc", x, y + t * 0.06, s * 0.74, t * 0.7, darker(light, 0.7));
            put("disc", x, y + t * 0.08, s * 0.66, t * 0.6, light);
          } else if (kind === "loaf")
            for (const d of [-0.22, 0, 0.22])
              put(
                "leaf",
                x + d * s,
                y + t * 0.06,
                s * 0.09,
                t * 0.55,
                light,
                0.6,
              );
          else put("disc", x - s * 0.17, y + s * 0.2, s * 0.26, s * 0.2, light);
        } else if (kind === "clump") {
          put("disc", x, y, s, s * 0.9, dark);
          for (let q = 0; q < 7; q++) {
            const [a, r] = [
              dice(n, 10 + q) * 6.3,
              Math.sqrt(dice(n, 20 + q)) * 0.3,
            ];
            put(
              "disc",
              x + Math.cos(a) * r * s,
              y + Math.sin(a) * r * s * 0.9,
              s * 0.36,
              s * 0.34,
              q % 2 ? light : main,
            );
          }
        } else if (kind === "wedge") {
          put("tile", x, y, s, s * 0.6, dark, turn * 0.5);
          put("tile", x, y + s * 0.03, s * 0.93, s * 0.5, main, turn * 0.5);
          put("disc", x - s * 0.18, y, s * 0.12, s * 0.1, light);
          put("disc", x + s * 0.14, y + s * 0.07, s * 0.09, s * 0.08, light);
        } else if (kind === "leaf") {
          put("leaf", x, y, s * 0.6, s, dark, turn);
          put("leaf", x, y, s * 0.46, s * 0.86, main, turn);
        } else {
          // Spoon with a heap of spice, its handle up.
          const wood = "#a98d62";
          put("tile", x, y + s * 0.5, s * 0.1, s * 0.75, wood);
          put("disc", x, y - s * 0.05, s * 0.5, s * 0.62, wood);
          put("disc", x, y - s * 0.03, s * 0.4, s * 0.5, main);
          put("disc", x - s * 0.05, y + s * 0.03, s * 0.2, s * 0.2, light);
        }
      }
  });
}

export const GREENS: Food[] = [
  ["clump", "#3f7a2c", "#6fa844", 3, 0.5],
  ["ball", "#c8281f", "#f08a6a", 3, 0.42],
  ["ball", "#e6b320", "#fbe58a", 2, 0.42],
  ["leaf", "#7fae3a", "#b9d879", 2, 0.5],
  ["clump", "#d9d3b8", "#f2eedc", 1, 0.46],
  ["ball", "#d9731d", "#f7bd7c", 1, 0.36],
];
export const DELI: Food[] = [
  ["wedge", "#ead9a6", "#c9a85a", 3, 0.6],
  ["ball", "#e9e4d3", "#ffffff", 2, 0.42],
  ["wedge", "#dfa33a", "#f6d58c", 2, 0.5],
  ["leaf", "#7d9a4a", "#b7cc80", 1, 0.42],
  ["ball", "#5b6b33", "#a6b86a", 1, 0.24],
  ["ball", "#c58a56", "#edc49a", 1, 0.36],
];
export const SPICES: Food[] = [
  ["spoon", "#b3271b", "#e2604c", 1, 0.62],
  ["spoon", "#d99a24", "#f6d071", 1, 0.62],
  ["spoon", "#6f8a35", "#aac366", 1, 0.62],
  ["spoon", "#7a4327", "#b07a55", 1, 0.62],
  ["spoon", "#e6dfc8", "#ffffff", 1, 0.62],
];
export const BREADS: Food[] = [
  ["loaf", "#b98847", "#ecd09a", 3, 0.75],
  ["loaf", "#8f6130", "#d6a96a", 2, 0.65],
  ["ball", "#c99a58", "#efd6a4", 1, 0.4],
];
export const BOWLS: Food[] = [
  ["bowl", "#4b3a29", "#8f9a3e", 2, 0.6],
  ["bowl", "#d8d0be", "#6b7a2c", 2, 0.55],
  ["bowl", "#6a4a2c", "#c7a25c", 1, 0.5],
  ["leaf", "#6b8a3a", "#a5bf6e", 1, 0.36],
];
export const ROOT: Food[] = [
  ["ball", "#7a2f48", "#c07a93", 2, 0.42],
  ["ball", "#b98553", "#e6bf94", 3, 0.4],
  ["ball", "#d8c9a4", "#f4ead0", 1, 0.34],
];
export const MEATS: Food[] = [
  ["loaf", "#a8443a", "#e2a79a", 3, 0.6],
  ["ball", "#c9604f", "#f0b8a8", 1, 0.4],
  ["leaf", "#4c7a34", "#8fb36a", 1, 0.36],
  ["wedge", "#c98b77", "#f0cfc2", 1, 0.46],
];
export const FRUIT: Food[] = [
  ["ball", "#d9641f", "#f9c08a", 3, 0.44],
  ["ball", "#c1271f", "#ef8d74", 3, 0.38],
  ["ball", "#e3b023", "#fae695", 2, 0.4],
  ["ball", "#7fae35", "#cbe48f", 2, 0.34],
  ["clump", "#5a2450", "#8d4c80", 1, 0.46],
  ["clump", "#3f7a2c", "#6fa844", 1, 0.44],
  ["leaf", "#5f8f2f", "#a7cc6a", 1, 0.4],
];
export const EGGS: Food[] = [
  ["ball", "#d9b58a", "#f4e0c4", 3, 0.26],
  ["ball", "#efe9dc", "#ffffff", 2, 0.26],
  ["loaf", "#e0b52c", "#f8e48c", 1, 0.5],
];
