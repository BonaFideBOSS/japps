// Small monuments of Bur Dubai and Deira.
import { lamp, Model, oval, paint, stone, type Vec } from "./coat";
import type { Point } from "./kit";

/** Al Fahidi Fort, 1787: coral walls, a round tower and two square ones. */
export function fahidiFort(ring: Point[]) {
  const m = new Model(500);
  const wall = paint("#c9b189", 0.45);
  const top = paint("#d9c6a2", 0.3);
  const wood = paint("#5a3d26");
  void ring;
  m.at(-1.8, 0, 1.2, 0.255, () => {
    // Four ranges around an open court.
    const ranges: [number, number, number, number][] = [
      [0, -15.4, 36, 4.6],
      [0, 15.4, 36, 4.6],
      [-15.7, 0, 4.6, 26.4],
      [15.7, 0, 4.6, 26.4],
    ];
    for (const [x, z, w, d] of ranges) m.box([x, 0, z], [w, 6.4, d], wall);
    m.fine = true;
    for (let i = 0; i < 24; i++)
      for (const s of [-1, 1]) {
        m.box([-17.2 + i * 1.5, 6.4, s * 17.4], [0.8, 0.9, 0.5], top);
        m.box([s * 17.7, 6.4, -17.2 + i * 1.5], [0.5, 0.9, 0.8], top);
      }
    m.fine = false;
    const round = (x: number, z: number, r: number, h: number) => {
      m.at(x, 0, z, 0, () => {
        m.tower(
          [
            { y: 0, p: oval(r, r, 20) },
            { y: h, p: oval(r * 0.86, r * 0.86, 20) },
          ],
          wall,
          top,
        );
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          m.box(
            [Math.cos(a) * r * 0.8, h - 0.1, Math.sin(a) * r * 0.8],
            [0.9, 1, 0.9],
            wall,
            -a,
          );
        }
      });
    };
    round(17, -16, 5, 11.5);
    round(-17, 16, 3.4, 9.4);
    m.box([-17, 0, -16], [6.6, 10, 6.6], wall);
    m.box([-17, 10, -16], [7, 0.8, 7], top);
    // Gate of teak planks under a pole lintel.
    m.box([0, 0, 17.75], [3.2, 3.8, 0.3], wood);
    m.box([0, 3.8, 17.8], [4.2, 0.4, 0.5], wood);
  });
  return m.build();
}

/** Deira Clocktower, 1965: four curved legs meet above a fountain. */
export function clocktower() {
  const m = new Model(900);
  const white = paint("#f3f1ea", 0.6);
  const blue = paint("#4f8fae", 0.4);
  m.solid(
    oval(17, 17, 40),
    0,
    0.5,
    stone("#cfc3ad", 0.3),
    stone("#d6cab4", 0.3),
  );
  m.solid(oval(11, 11, 40), 0.5, 1.3, white, paint("#8fc3d2", 0.5));
  m.at(0, 0, 0, Math.PI / 4, () => {
    for (let i = 0; i < 4; i++)
      m.at(0, 0, 0, (i * Math.PI) / 2, () => {
        // Each leg springs outward from its foot, then sweeps in to the clock.
        const leg = Array.from({ length: 13 }, (_, k): Vec => {
          const t = k / 12;
          return [7.6 * (1 - t) ** 1.8 + 1.5, 0.6 + 14.6 * t, 0];
        });
        for (const s of [-0.55, 0.55])
          m.bar(
            leg.map(([x, y, z]): Vec => [x, y, z + s]),
            0.62,
            white,
            8,
            0.42,
          );
        m.bar(leg, 0.7, white, 8, 0.4);
        // Low arch that ties each pair of feet.
        m.bar(
          Array.from({ length: 9 }, (_, k): Vec => {
            const a = (k / 8) * (Math.PI / 2);
            const r = 6.4 - 1.5 * Math.sin(a * 2);
            return [
              Math.cos(a) * r,
              1.6 + 5 * Math.sin(a * 2),
              Math.sin(a) * r,
            ];
          }),
          0.34,
          white,
          6,
        );
      });
  });
  m.box([0, 15.2, 0], [4, 4, 4], white);
  m.box([0, 19.2, 0], [4.6, 0.5, 4.6], white);
  m.box([0, 14.8, 0], [4.6, 0.5, 4.6], white);
  for (let i = 0; i < 4; i++)
    m.at(0, 17.2, 0, (i * Math.PI) / 2, () => {
      m.bar(
        [
          [0, 0, 1.95],
          [0, 0, 2.12],
        ],
        1.65,
        blue,
        28,
      );
      m.bar(
        [
          [0, 0, 2.05],
          [0, 0, 2.17],
        ],
        1.45,
        lamp("#f7f3e4", 0.35),
        28,
      );
      m.box([0, 0, 2.2], [0.14, 1.1, 0.06], paint("#1c1c1c"));
      m.box([0.35, -0.07, 2.2], [0.8, 0.14, 0.06], paint("#1c1c1c"));
      m.fine = true;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        m.box(
          [Math.cos(a) * 1.22, Math.sin(a) * 1.22, 2.2],
          [0.12, 0.12, 0.05],
          paint("#1c1c1c"),
        );
      }
      m.fine = false;
    });
  m.bar(
    [
      [0, 19.6, 0],
      [0, 22.4, 0],
    ],
    0.3,
    white,
    6,
    0.06,
  );
  return m.build();
}
