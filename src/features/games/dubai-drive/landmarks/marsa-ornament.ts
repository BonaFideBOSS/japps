// Ornament in relief as on the houses round Al Raiha Street: flowers of four loops
// side by side, joined by small curls.
import type { Finish, Vec } from "./coat";
import type { Point } from "./kit";
import { near, type Street } from "./street-kit";

/** Flowers within w by h metres round a place on a wall that looks to +z. */
export function ornament(
  m: Street,
  [x, y, z]: Vec,
  [w, h]: Point,
  finish: Finish,
) {
  const upright = h > w;
  const [long, broad] = upright ? [h, w] : [w, h];
  const n = Math.max(1, Math.round(long / (broad * 1.15)));
  const r = Math.min(broad, long / n) * 0.23;
  near(m, () => {
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) / n - 0.5) * long;
      const [cx, cy] = upright ? [x, y + s] : [x + s, y];
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        m.bar(
          Array.from({ length: 7 }, (_, k): Vec => {
            const a = (k / 6) * Math.PI * 2;
            return [
              cx + u * r * 0.86 + Math.cos(a) * r * 0.72,
              cy + v * r * 0.86 + Math.sin(a) * r * 0.72,
              z,
            ];
          }),
          Math.max(r * 0.13, 0.016),
          finish,
          3,
        );
    }
  });
}
