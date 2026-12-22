import { every, facade, grow, ledges, Model, metal, paint } from "./coat";
import type { Point } from "./kit";

/** Cayan Tower: 306 m, turning ninety degrees from base to crown. */
export function cayanTower(ring: Point[]) {
  const m = new Model(1300);
  const H = 306;
  const floors = 75;
  const storey = H / floors;
  // Four points per side keep the twisting walls smooth.
  const base = ring.flatMap(([x, z], i): Point[] => {
    const [u, v] = ring[(i + 1) % ring.length];
    return [0, 1, 2, 3].map((k) => [
      x + ((u - x) * k) / 4,
      z + ((v - z) * k) / 4,
    ]);
  });
  const at = (y: number): Point[] => {
    const a = -(y / H) * (Math.PI / 2);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return base.map(([x, z]) => [x * c - z * s, x * s + z * c]);
  };
  const panel = paint("#dfdacf", 0.12);
  m.tower(
    every(0, H + 0.1, storey * 1.5).map((y) => ({ y, p: at(y) })),
    facade("#d9d3c7", "#38535f", {
      pane: 2.9,
      storey,
      band: 0.3,
      pier: 0.3,
      depth: 1.1,
    }),
    metal("#a9a69e"),
  );
  // The columns lean along with the corners.
  for (let i = 0; i < 4; i++)
    m.bar(
      every(0, H + 5, 12.2).map((y) => {
        const [x, z] = grow(at(y), 0.2)[i * 4];
        return [x, y, z];
      }),
      1.25,
      panel,
      8,
    );
  m.tower(
    [
      { y: H, p: grow(at(H), 0.3) },
      { y: H + 4.4, p: grow(at(H + 4.4), 0.3) },
    ],
    facade("#dfdacf", "#7b8a8f", {
      pane: 1.4,
      storey: 4.4,
      band: 0.12,
      pier: 0.4,
      depth: 0.5,
    }),
    null,
  );
  m.solid(
    grow(ring, 6),
    0,
    11,
    facade("#d6d0c3", "#2e4650", {
      pane: 4.2,
      storey: 5.4,
      band: 0.16,
      pier: 0.12,
      depth: 0.5,
    }),
    paint("#cfc8ba"),
  );
  m.fine = true;
  ledges(m, at, every(storey * 3, H, storey), 0.55, 0.45, panel);
  m.fine = false;
  return m.build();
}
