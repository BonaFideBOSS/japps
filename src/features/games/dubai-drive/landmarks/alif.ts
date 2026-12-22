import { every, grow, ledges, Model, metal, paint } from "./coat";
import type { Point } from "./kit";
import { scaled } from "./kit";

/** Alif, the Mobility Pavilion: three petals wrapped in curved steel fins. */
export function alifPavilion(ring: Point[]) {
  const m = new Model(900);
  const H = 32;
  const steel = metal("#c9cdd0", 0.25);
  const dark = metal("#6b7277", 0.1);
  const at = (y: number, out = 0): Point[] => {
    const t = y / H;
    return grow(scaled(ring, 0.9 + 0.17 * t ** 1.3), out);
  };
  m.tower(
    every(0, H, 4).map((y) => ({ y, p: at(y) })),
    dark,
    paint("#dadcdb"),
  );
  // Rounded horizontal fins, wider towards the top.
  ledges(m, (y) => at(y), every(2, H + 0.5, 1.9), 1.3, 0.8, steel);
  return m.build();
}
