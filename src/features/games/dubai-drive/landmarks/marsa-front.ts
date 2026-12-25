// Small parts of house fronts round the junction.
import { paint, type Vec } from "./coat";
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
