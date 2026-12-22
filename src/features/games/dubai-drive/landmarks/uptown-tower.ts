import { every, facade, lamp, ledges, Model, paint } from "./coat";
import type { Point } from "./kit";

/** Uptown Tower, 340 m: a cut gem whose corners fold in and out on the way up. */
export function uptownTower(ring: Point[]) {
  const m = new Model(1400);
  const H = 340;
  // Two corners start sharp and end cut away; the other two do the reverse.
  const at = (y: number, s = 1): Point[] => {
    const t = Math.min(y / (H * 0.94), 1);
    return ring.flatMap((b, i) => {
      const a = ring[(i + 3) % 4];
      const c = ring[(i + 1) % 4];
      const cut = 0.02 + 0.4 * (i % 2 ? t : 1 - t);
      return [a, c].map(
        (q): Point => [
          (b[0] + (q[0] - b[0]) * cut) * s,
          (b[1] + (q[1] - b[1]) * cut) * s,
        ],
      );
    });
  };
  const glass = facade("#c3ced2", "#56849b", {
    pane: 1.7,
    storey: 4.15,
    band: 0.12,
    pier: 0.06,
    depth: 0.12,
  });
  const white = paint("#dfe4e5", 0.2);
  m.tower(
    [
      { y: 0, p: at(0, 1.05) },
      { y: 14, p: at(14, 1.05) },
    ],
    glass,
    white,
  );
  m.tower(
    every(14, H - 20, (H - 34) / 24).map((y) => ({ y, p: at(y) })),
    glass,
    white,
  );
  m.tower(
    [
      { y: H - 20, p: at(H - 20) },
      { y: H, p: at(H, 0.93) },
    ],
    facade("#d5dcde", "#7ea2b1", {
      pane: 1.7,
      storey: 5,
      band: 0.06,
      pier: 0.06,
      depth: 0.05,
    }),
    null,
  );
  m.plate({ y: H - 12, p: at(H, 0.94) }, white);
  // Bright seams trace the folds.
  for (let i = 0; i < 8; i++)
    m.bar(
      every(14, H, (H - 14) / 4).map((y) => {
        const [x, z] = at(y, y > H - 20 ? 0.93 : 1)[i];
        return [x, y, z];
      }),
      0.4,
      paint("#eef2f3", 0.8),
      5,
    );
  m.fine = true;
  ledges(m, at, every(22, H - 24, 4.15), 0.18, 0.3, white);
  m.fine = false;
  m.box([0, H, 0], [0.6, 0.6, 0.6], lamp("#ff3b2a", 1));
  return m.build();
}
