// Words on walls in Downtown Dubai, written with thin strips: handwriting as
// single strokes, capitals as upright bars. Units are the height of a letter.
import type { Finish, Model, Vec } from "./coat";
import type { Point } from "./kit";

type Stroke = Point[];
const O: Stroke = [
  [0.05, 0.5],
  [0.15, 0.9],
  [0.35, 1],
  [0.55, 0.9],
  [0.65, 0.5],
  [0.55, 0.1],
  [0.35, 0],
  [0.15, 0.1],
  [0.05, 0.5],
];
/** Capitals: strokes and the way on to the next letter. */
// biome-ignore format: a list of strokes
const LETTERS: Record<string, [Stroke[], number]> = {
  A: [[[[0, 0], [0.33, 1], [0.66, 0]], [[0.14, 0.36], [0.52, 0.36]]], 0.8],
  B: [[[[0, 0], [0, 1], [0.4, 1], [0.52, 0.78], [0.4, 0.53], [0, 0.53]], [[0.4, 0.53], [0.58, 0.28], [0.42, 0], [0, 0]]], 0.74],
  C: [[[[0.62, 0.82], [0.35, 1], [0.05, 0.7], [0.05, 0.3], [0.35, 0], [0.62, 0.18]]], 0.76],
  D: [[[[0, 0], [0, 1], [0.35, 1], [0.62, 0.7], [0.62, 0.3], [0.35, 0], [0, 0]]], 0.8],
  E: [[[[0.5, 1], [0, 1], [0, 0], [0.5, 0]], [[0, 0.52], [0.42, 0.52]]], 0.66],
  F: [[[[0.5, 1], [0, 1], [0, 0]], [[0, 0.52], [0.42, 0.52]]], 0.62],
  G: [[[[0.62, 0.82], [0.35, 1], [0.05, 0.7], [0.05, 0.3], [0.35, 0], [0.62, 0.18], [0.62, 0.45], [0.38, 0.45]]], 0.8],
  H: [[[[0, 0], [0, 1]], [[0.55, 0], [0.55, 1]], [[0, 0.52], [0.55, 0.52]]], 0.74],
  I: [[[[0, 0], [0, 1]]], 0.2],
  J: [[[[0.38, 1], [0.38, 0.2], [0.2, 0], [0, 0.16]]], 0.56],
  K: [[[[0, 0], [0, 1]], [[0.52, 1], [0, 0.42]], [[0.16, 0.6], [0.55, 0]]], 0.7],
  L: [[[[0, 1], [0, 0], [0.48, 0]]], 0.62],
  M: [[[[0, 0], [0, 1], [0.38, 0.3], [0.76, 1], [0.76, 0]]], 0.94],
  N: [[[[0, 0], [0, 1], [0.58, 0], [0.58, 1]]], 0.78],
  O: [[O], 0.86],
  P: [[[[0, 0], [0, 1], [0.42, 1], [0.55, 0.75], [0.42, 0.48], [0, 0.48]]], 0.68],
  R: [[[[0, 0], [0, 1], [0.42, 1], [0.55, 0.75], [0.42, 0.5], [0, 0.5]], [[0.28, 0.5], [0.58, 0]]], 0.74],
  S: [[[[0.52, 0.84], [0.28, 1], [0.04, 0.78], [0.28, 0.52], [0.54, 0.24], [0.28, 0], [0.02, 0.16]]], 0.68],
  T: [[[[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]], 0.72],
  U: [[[[0, 1], [0, 0.25], [0.28, 0], [0.56, 0.25], [0.56, 1]]], 0.76],
  V: [[[[0, 1], [0.32, 0], [0.64, 1]]], 0.76],
  W: [[[[0, 1], [0.22, 0], [0.44, 0.8], [0.66, 0], [0.88, 1]]], 1],
  Y: [[[[0, 1], [0.3, 0.5], [0.6, 1]], [[0.3, 0.5], [0.3, 0]]], 0.72],
  Z: [[[[0, 1], [0.55, 1], [0, 0], [0.55, 0]]], 0.7],
  "'": [[[[0.05, 1], [0, 0.78]]], 0.18],
  ".": [[[[0, 0], [0, 0.1]]], 0.2],
};
/** Words that are written by hand. */
// biome-ignore format: a list of strokes
const SCRIPT: Record<string, Stroke[]> = {
  oltremare: [
    [[0.9, 1.5], [0.35, 1.2], [0.15, 0.4], [0.55, 0], [1.05, 0.5], [1.1, 1.3], [0.7, 1.6], [0.6, 1.2], [1.2, 1.1]],
    [[1.45, 0.3], [1.95, 1.5], [1.7, 1.6], [1.6, 0.2], [1.8, 0], [2.1, 0.35], [2.45, 1.4]],
    [[2.15, 0.95], [2.75, 1]], [[2.45, 1.4], [2.35, 0.15], [2.6, 0], [2.95, 0.5]],
    [[2.95, 0.7], [3.05, 0], [3.15, 0.5], [3.45, 0.7]], [[3.5, 0.3], [3.85, 0.45], [3.7, 0.7], [3.5, 0.35], [3.7, 0], [4.1, 0.3]],
    [[4.1, 0.65], [4.2, 0], [4.4, 0.65], [4.6, 0.55], [4.65, 0], [4.85, 0.65], [5.1, 0.5], [5.15, 0.05]],
    [[5.85, 0.6], [5.5, 0.65], [5.35, 0.2], [5.6, 0], [5.85, 0.6], [5.95, 0], [6.2, 0.2]],
    [[6.25, 0.7], [6.35, 0], [6.45, 0.5], [6.75, 0.7]], [[6.8, 0.3], [7.15, 0.45], [7, 0.7], [6.8, 0.35], [7, 0], [7.5, 0.35]],
  ],
  burjKhalifa: [],
  // The Arabic name, read from right to left; strokes as they stand.
  khalifa: [
    [[0, 0.25], [0.2, 0.5], [0.4, 0.25], [0.2, 0.05], [0, 0.25]], [[0.4, 0.2], [0.9, 0.2], [0.95, 0.45], [1.15, 0.4], [1.1, 0.2], [1.6, 0.2], [1.65, 1.05]],
    [[1.65, 0.2], [2, 0.2], [2.1, 0.5], [2.45, 0.35], [2.1, 0.1]], [[3.2, 0.45], [2.9, 0.5], [3.1, 0.2], [2.95, -0.2], [2.7, -0.15]], [[3.3, 0.4], [3.45, 0], [3.25, -0.2]], [[3.5, 0.15], [3.9, 0.15], [3.95, 0.45]],
  ],
};

/** A strip `w` wide along a line on a wall that faces +z. */
function stroke(
  m: Model,
  line: Stroke,
  [x, y, z]: Vec,
  size: number,
  w: number,
  finish: Finish,
) {
  const side = line.map((p, i): Point => {
    const [a, b] = [line[i - 1] ?? p, line[i + 1] ?? p];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
  });
  m.sheet(
    line.length - 1,
    1,
    (u, v) => {
      const i = Math.round(u * (line.length - 1));
      const s = v - 0.5;
      return [
        x + line[i][0] * size + side[i][0] * s,
        y + line[i][1] * size + side[i][1] * s,
        z,
      ];
    },
    finish,
  );
}

/** Capitals `size` metres tall whose middle stands at `at`, facing +z. */
export function capitals(
  m: Model,
  text: string,
  at: Vec,
  size: number,
  finish: Finish,
  weight = 0.13,
) {
  const wide =
    [...text].reduce((s, c) => s + (LETTERS[c]?.[1] ?? 0.45), 0) - 0.15;
  let x = at[0] - (wide * size) / 2;
  for (const c of text) {
    const [strokes, on] = LETTERS[c] ?? [[], 0.45];
    for (const line of strokes)
      stroke(m, line, [x, at[1], at[2]], size, size * weight, finish);
    x += on * size;
  }
}

export function inscription(
  m: Model,
  name: "oltremare" | "burjKhalifa",
  [x, y, z]: Vec,
  size: number,
  finish: Finish,
) {
  if (name === "burjKhalifa") {
    for (const line of SCRIPT.khalifa)
      stroke(m, line, [x - 4.6, y, z], size, size * 0.13, finish);
    capitals(m, "BURJ KHALIFA", [x + 1.8, y, z], size * 0.8, finish);
    return;
  }
  for (const line of SCRIPT[name])
    stroke(m, line, [x - 3.75 * size, y, z], size, size * 0.07, finish);
}
