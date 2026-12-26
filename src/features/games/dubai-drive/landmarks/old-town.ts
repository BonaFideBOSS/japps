// Small monuments of Bur Dubai and Deira.
import {
  type Finish,
  lamp,
  leaf,
  Model,
  oval,
  paint,
  paved,
  spray,
} from "./coat";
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

/** Washingtonia palm: a thin leaning trunk under a ball of fan leaves. */
export function fanPalm(m: Model, x: number, z: number, h: number, seed = 1) {
  const lean = (k: number) => Math.sin(seed * k) * 0.35;
  const [tx, tz] = [x + lean(7.1), z + lean(3.7)];
  m.bar(
    [
      [x, 0, z],
      [(x + tx) / 2 + lean(5) * 0.3, h * 0.5, (z + tz) / 2],
      [tx, h, tz],
    ],
    0.24,
    paint("#8c7a63"),
    7,
    0.13,
  );
  m.bar(
    [
      [tx, h - 1.1, tz],
      [tx, h - 0.1, tz],
    ],
    0.42,
    paint("#9a835c"),
    8,
    0.2,
  );
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4 + seed;
    // The lowest leaves hang down, the highest stand up.
    const up = 1.15 - (i / 25) * 1.75;
    const long = 1.45 + 0.35 * Math.sin(i * 5.3);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    m.sheet(
      4,
      2,
      (u, v) => {
        const spread = (u - 0.5) * 2.1 * v ** 0.7;
        const out =
          0.25 + v * long * Math.cos(up) * (1 - 0.25 * (u * 2 - 1) ** 2);
        const y =
          v * long * Math.sin(up) - v * v * 0.55 - Math.abs(u - 0.5) * 0.5 * v;
        return [
          tx + c * out - s * spread * 0.75,
          h + y,
          tz + s * out + c * spread * 0.75,
        ];
      },
      leaf(i > 20 ? "#8d8a55" : i % 3 ? "#5f7f3c" : "#6f8f45"),
    );
  }
}

/** Deira Clocktower, 1965: four legs of pale concrete meet above the clock. */
export function clocktower() {
  const m = new Model(900);
  const pale = paint("#e2dfd5", 0.75);
  const [R, TOP] = [22.5, 20.4];
  // A low round of polished stone inside a black and white kerb.
  m.solid(
    oval(R, R, 64),
    -0.3,
    0.3,
    paint("#c9c6bf", 0.2),
    paved("#aaa398", 1.2, 1.2, 0.5),
  );
  const kerbs = 96;
  for (let i = 0; i < kerbs; i++) {
    const a = (i / kerbs) * Math.PI * 2;
    m.box(
      [Math.cos(a) * R, 0, Math.sin(a) * R],
      [0.34, 0.36, (R * Math.PI * 2) / kerbs],
      paint(i % 2 ? "#e9e7e1" : "#232323", 0.2),
      -a,
    );
  }
  // Fountain between the feet.
  m.solid(oval(4.2, 4.2, 32), 0.3, 0.75, pale, paint("#7f9fb0", 0.8));
  m.fine = true;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = i % 2 ? 0.5 : 1.3;
    m.bar(
      [
        [Math.cos(a) * r, 0.7, Math.sin(a) * r],
        [Math.cos(a) * r * 1.15, i % 2 ? 3.6 : 2.5, Math.sin(a) * r * 1.15],
      ],
      0.05,
      spray("#d8ccf0", 0.35),
      5,
      0.16,
    );
  }
  m.fine = false;
  /**
   * One limb, cut level at each height: distance of its inner and outer edge
   * from the axis, and half its width. The outer face carries a flute.
   */
  const limb = (cuts: [number, number, number, number][]) =>
    m.tower(
      cuts.map(([y, a, b, w]) => ({
        y,
        p: [
          [a, -w * 0.55],
          [b - w * 0.45, -w],
          [b, -w * 0.5],
          [b - w * 0.4, 0],
          [b, w * 0.5],
          [b - w * 0.45, w],
          [a, w * 0.55],
        ],
      })),
      pale,
      pale,
    );
  for (let i = 0; i < 4; i++)
    m.at(0, 0, 0, Math.PI / 4 + (i * Math.PI) / 2, () => {
      // The broad foot with its pointed fin a third of the way up.
      limb([
        [0.2, 9.9, 11.7, 0.95],
        [1.6, 9.6, 11.8, 0.92],
        [3.2, 9.1, 12.1, 0.88],
        [4.1, 8.8, 12.7, 0.85],
        [4.45, 8.65, 13, 0.82],
        [4.8, 8.5, 12, 0.8],
        [5.6, 8.05, 10.6, 0.76],
        [6.6, 7.2, 9.55, 0.72],
      ]);
      // Outer rib, curving in to the tip above the clock.
      limb([
        [6.6, 8.1, 9.55, 0.72],
        [8, 7.55, 8.6, 0.64],
        [10, 6.75, 7.6, 0.56],
        [12, 5.85, 6.65, 0.5],
        [14, 4.75, 5.5, 0.44],
        [16, 3.45, 4.2, 0.38],
        [18, 1.95, 2.75, 0.33],
        [19.4, 0.75, 1.6, 0.3],
        [TOP, 0, 0.7, 0.28],
      ]);
      // Lower strut to the foot of the clock.
      limb([
        [6.6, 7.2, 8.6, 0.7],
        [7.6, 5.75, 7.35, 0.6],
        [9, 3.95, 5.35, 0.5],
        [10.6, 2.05, 3.3, 0.4],
        [12.2, 0.3, 1.5, 0.32],
        [12.9, 0, 0.8, 0.3],
      ]);
    });
  m.bar(
    [
      [0, TOP - 0.3, 0],
      [0, TOP + 0.5, 0],
      [0, TOP + 1.9, 0],
    ],
    0.32,
    pale,
    8,
    0.05,
  );
  // The clock hangs inside the ribs under a wine-red band.
  const ink = paint("#1c1c1c");
  m.box([0, 13, 0], [3.1, 3.2, 3.1], paint("#d6d3ca", 0.8));
  m.box([0, 12.7, 0], [2.4, 0.3, 2.4], pale);
  m.box([0, 16.2, 0], [3.35, 0.62, 3.35], paint("#6e1f30", 0.9));
  m.box([0, 16.82, 0], [2.6, 0.22, 2.6], pale);
  for (let i = 0; i < 4; i++)
    m.at(0, 14.6, 0, (i * Math.PI) / 2, () => {
      const disc = (z: number, r: number, look: Finish) =>
        m.bar(
          [
            [0, 0, 1.5],
            [0, 0, z],
          ],
          r,
          look,
          32,
        );
      disc(1.62, 1.38, paint("#8d8a82", 0.4));
      disc(1.66, 1.28, lamp("#f7f3e4", 0.35));
      m.box([-0.02, -0.02, 1.68], [0.12, 1.05, 0.05], ink, 0);
      m.box([0.33, -0.06, 1.68], [0.74, 0.13, 0.05], ink);
      m.fine = true;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        m.box(
          [Math.cos(a) * 1.08, Math.sin(a) * 1.08 - 0.1, 1.67],
          [k % 3 ? 0.07 : 0.13, 0.2, 0.04],
          ink,
        );
      }
      m.fine = false;
    });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    fanPalm(m, Math.cos(a) * 19, Math.sin(a) * 19, 7.4 + (i % 3) * 0.6, i + 1);
  }
  return m.build();
}
