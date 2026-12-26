// Small parts of house fronts round the junction.
import { leaf, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { near, type Street } from "./street-kit";

export { Faces } from "./jlt-kit";

/** White louvres before the foot of a window, w metres wide and h high. */
export function louvred(m: Street, [x, y, z]: Vec, [w, h]: Point) {
  const white = paint("#e9e4d8", 0.14);
  near(m, () => {
    const n = Math.round(h / 0.14);
    for (let i = 0; i <= n; i++)
      m.box([x, y + (i * h) / n - 0.02, z], [w, 0.045, 0.03], white);
    for (const s of [-0.5, -0.17, 0.17, 0.5])
      m.box([x + s * w, y, z - 0.02], [0.05, h, 0.05], white);
  });
}

/**
 * A clipped hedge as one body of leaves along a line, for long runs that are not
 * looked at from close by. `y` is the soil.
 */
export function clipped(
  m: Street,
  line: Point[],
  y: number,
  { wide = 0.9, high = 0.9, hue = "#55693a" } = {},
) {
  const green = leaf(hue);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.2) continue;
    m.at(a[0], y, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      m.box([l / 2, 0, 0], [l + 0.1, high * 0.86, wide], green);
      m.box([l / 2, high * 0.86, 0], [l, high * 0.14, wide * 0.84], green);
    });
  }
}
