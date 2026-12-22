import { every, facade, grow, lamp, ledges, Model, paint } from "./coat";
import type { Point } from "./kit";

/**
 * Address Beach Resort, 301 m: two towers with one lens-shaped plan, joined by
 * the lobby below and by a sky bridge with a rooftop pool above.
 */
export function addressBeach(ring: Point[]) {
  const m = new Model(1500);
  // Lens fitted to the mapped outline; the long axis runs nearly east-west.
  const xs = ring.map(([x]) => x);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const mid = (x0 + x1) / 2;
  const half = (x1 - x0) / 2;
  const at = (u: number, side: number, s = 1): Point => {
    const bulge = (1 - Math.abs(u) ** 2.4) ** 0.75;
    return [mid + u * half * s, -3.6 + side * (3.4 + 12.2 * bulge) * s];
  };
  /** One stretch of the lens between two positions along its axis. */
  const slice = (from: number, to: number, s = 1): Point[] => {
    const u = Array.from(
      { length: 13 },
      (_, i) => from + ((to - from) * i) / 12,
    );
    return [
      ...u.map((k) => at(k, -1, s)),
      ...[...u].reverse().map((k) => at(k, 1, s)),
    ];
  };
  const gap = 14.5 / half;
  const white = paint("#eef0ef", 0.15);
  const glass = facade("#e4e8e8", "#5f8fa6", {
    pane: 3.3,
    storey: 3.7,
    band: 0.27,
    pier: 0.05,
    depth: 1.3,
  });
  const smooth = facade("#cfd8da", "#4f8099", {
    pane: 1.7,
    storey: 3.7,
    band: 0.12,
    pier: 0.05,
    depth: 0.1,
  });
  const towers = [slice(-1, -gap), slice(gap, 1)];
  const whole = slice(-1, 1);
  m.solid(grow(whole, 5), 0, 9, smooth, white);
  m.tower(
    [
      { y: 9, p: grow(whole, 5.8) },
      { y: 10.4, p: grow(whole, 5.8) },
    ],
    white,
    white,
  );
  m.solid(whole, 10.4, 48, glass, white);
  m.solid(grow(whole, 0.5), 48, 50, white, white);
  for (const p of towers) m.solid(p, 48, 255, glass, white);
  // Fins frame the opening on each inner face.
  for (const s of [-1, 1])
    for (const side of [-1, 1]) {
      const [x, z] = at(s * gap, side);
      m.box([x, 48, z], [1.4, 208, 1.4], white);
    }
  m.solid(grow(whole, 0.3), 254, 256.5, white, white);
  m.plate({ y: 254, p: grow(whole, 0.3) }, white);
  m.solid(whole, 256.5, 286, smooth, white);
  m.solid(grow(whole, 0.6), 286, 288, white, white);
  // Sky deck: the pool lies along the edge behind a clear screen.
  m.solid(slice(-0.86, 0.86, 0.9), 288, 295, smooth, white);
  m.tower(
    [
      { y: 288, p: grow(whole, 0.3) },
      { y: 293, p: grow(whole, 0.3) },
    ],
    facade("#dfe6e8", "#7fb0c0", {
      pane: 3,
      storey: 5,
      band: 0.04,
      pier: 0.03,
      depth: 0.05,
    }),
    null,
  );
  m.plate({ y: 293.4, p: slice(0.2, 0.84, 0.99) }, paint("#4fb6cc", 0.6));
  m.solid(slice(-0.8, 0.12, 0.72), 295, 301, white, white);
  m.fine = true;
  const floors = every(14.3, 252, 3.7);
  ledges(
    m,
    () => whole,
    floors.filter((y) => y < 46),
    1.1,
    0.4,
    white,
  );
  for (const p of towers)
    ledges(
      m,
      () => p,
      floors.filter((y) => y > 50),
      1.1,
      0.4,
      white,
    );
  m.fine = false;
  for (const s of [-1, 1]) {
    const [x, z] = at(s * 0.99, 1);
    m.box([x, 301, z - 4], [0.6, 0.6, 0.6], lamp("#ff3b2a", 1));
  }
  return m.build();
}
