import { beamPath } from "./cable";
import { lamp, Model, paint, type Vec } from "./coat";

/**
 * Tolerance Bridge over the Dubai Water Canal: a footbridge that winds in an
 * S on both sides of the single arch it hangs from. The map draws the deck;
 * positions here are metres from (-3022, 872), as mapped.
 */
export function toleranceBridge() {
  const m = new Model(1100);
  const white = paint("#f4f5f3", 0.6);
  const deck = 12.8;
  const path: [number, number][] = [
    [10, 101],
    [16, 92],
    [21, 84],
    [23, 74],
    [23, 65],
    [21, 55],
    [16, 43],
    [10, 31],
    [1, 13],
    [-8, -6],
    [-16, -22],
    [-18, -34],
    [-18, -46],
    [-17, -53],
    [-14, -60],
    [-4, -79],
  ];
  // The arch stands on both quays and passes over the middle of the S.
  const arch = (t: number): Vec => [
    12 - 28 * t,
    0.5 + 37 * (1 - Math.abs(t * 2 - 1) ** 2.2),
    112 - 206 * t,
  ];
  const n = 40;
  for (let i = 0; i < n; i++) {
    const size = (t: number) => 0.75 + 0.6 * Math.abs(t * 2 - 1);
    m.bar(
      [arch(i / n), arch((i + 1) / n)],
      size(i / n),
      white,
      12,
      size((i + 1) / n),
    );
  }
  for (const t of [0, 1]) {
    const p = arch(t);
    m.box([p[0], 0.4, p[2]], [5, 2.6, 5], paint("#cfcabf"));
  }
  const along = path.slice(1).flatMap(([x, z], i) => {
    const [a, b] = path[i];
    const count = Math.max(2, Math.round(Math.hypot(x - a, z - b) / 4));
    return Array.from({ length: count }, (_, k): [number, number] => [
      a + ((x - a) * k) / count,
      b + ((z - b) * k) / count,
    ]);
  });
  for (const [x, z] of along) {
    const t = (112 - z) / 206;
    const p = arch(Math.min(Math.max(t, 0.02), 0.98));
    if (p[1] > deck + 4) beamPath(m, [p, [x, deck, z]], 0.06, white);
  }
  // Rounded edge beam with a line of light under the walkway.
  const edge = (side: number, y: number) =>
    path.map(([x, z], i): Vec => {
      const a = path[Math.max(i - 1, 0)];
      const b = path[Math.min(i + 1, path.length - 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [
        x + ((b[1] - a[1]) / l) * side,
        y,
        z - ((b[0] - a[0]) / l) * side,
      ];
    });
  for (const s of [-2.6, 2.6]) {
    m.bar(edge(s, deck - 0.5), 0.55, white, 8);
    m.bar(edge(s, deck + 1.2), 0.06, lamp("#d8ecff", 1), 4);
  }
  return m.build();
}
