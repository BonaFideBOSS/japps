// Ramp to the garage beside Jannah: two lanes of worn concrete with a kerb between them,
// two grey barriers, a white wall with an ochre foot and a black pipe, and the open black
// gate leaf at the granite forecourt; behind it the car park with its stores. After
// photographs from the street, December 2026. The real ramp sinks below the street, here
// it stays level.
import { lamp, louvres, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { onWall } from "./seba-walls";
import { type Street, shade } from "./street-kit";
import { block, faces, near, rod } from "./street-shapes";
import { letters } from "./street-signs";

type To = (p: Point) => Point;

const WHITE = paint("#ddd9cd", 0.05);
const OCHRE = paint("#b58a45", 0.04);
const IRON = metal("#1b1b1c", 0.03);
const GREY = paint("#6f7377", 0.04);

export function garageRamp(m: Street, to: To) {
  // Along the ramp away from the street, and across it to the wall.
  const u: Point = [0.57, -0.82];
  const n: Point = [0.82, 0.57];
  const o: Point = [-965.8, 983.1];
  const at = (a: number, b: number): Point => [
    o[0] + u[0] * a + n[0] * b,
    o[1] + u[1] * a + n[1] * b,
  ];
  const y = (p: Point, up = 0): Vec => {
    const [x, z] = to(p);
    return [x, paving(...p) + up, z];
  };
  const flat = (ring: Point[], up: number, hex: string) =>
    faces(
      m,
      ring.map((p) => y(p, up)),
      paint(hex, 0.02),
    );
  flat([at(0, 0), at(0, 5.6), at(26, 5.6), at(26, 0)], 0.02, "#a5a29a");
  flat(
    [at(0.6, 5.7), at(-6, 24), at(8, 32), at(26, 32), at(26, 5.7)].slice(0, 4),
    0.012,
    "#7d7b77",
  );
  flat([at(0.6, 5.7), at(26, 32), at(26, 5.7), at(20, 5.7)], 0.012, "#7d7b77");
  // Kerb between the lanes with both barriers on it.
  const kerb = [at(1, 2.5), at(24, 2.5)].map((p) => y(p));
  m.run(
    kerb,
    [
      [-0.16, -0.1],
      [-0.16, 0.16],
      [0.16, 0.16],
      [0.16, -0.1],
    ],
    paint("#a8a294", 0.03),
  );
  const turn = Math.atan2(-n[1], n[0]);
  for (const [a, s] of [
    [2.6, -1],
    [3.2, 1],
  ]) {
    const p = y(at(a, 2.5), 0.14);
    m.at(...p, turn, () => {
      block(m, [0, 0, 0], [0.36, 1.02, 0.3], GREY, { r: 0.06 });
      m.box([0, 0.98, 0], [0.3, 0.1, 0.26], GREY);
      near(m, () =>
        m.box([s * 0.19, 0.86, 0], [0.02, 0.16, 0.16], lamp("#a02828", 0.4)),
      );
      for (let i = 0; i < 6; i++)
        m.box(
          [s * (0.42 + i * 0.44), 0.86, 0.19],
          [0.44, 0.08, 0.04],
          paint(i % 2 ? "#a83236" : "#e8e6df", 0.08),
        );
    });
    shade(m, p, 0.6, 0.5, turn);
  }
  // Bent yellow post at the mouth.
  const q = y(at(0.4, 2.4));
  rod(
    m,
    [
      q[0],
      q[1],
      q[2],
      q[0] - 0.04,
      q[1] + 0.7,
      q[2],
      q[0] + 0.05,
      q[1] + 1.4,
      q[2],
    ],
    0.05,
    paint("#b99a2e", 0.05),
    7,
  );
  m.box(
    [q[0] + 0.05, q[1] + 1.4, q[2]],
    [0.14, 0.1, 0.14],
    paint("#b99a2e", 0.05),
  );
  // White wall with its ochre foot; the pipe runs down with the ramp.
  const [a, b] = [at(26, 5.7), at(0.2, 5.7)];
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      const w = f.wide;
      f.box([0, -0.4, w, 1.4], [-0.25, 0], WHITE);
      f.box([-0.05, 1.4, w + 0.05, 1.47], [-0.3, 0.04], WHITE);
      faces(
        m,
        [
          [w * 0.45, 0, 0.012],
          [w, 0, 0.012],
          [w, 0.62, 0.012],
          [w * 0.45, 0.04, 0.012],
        ],
        OCHRE,
      );
      for (const d of [0, 0.1])
        rod(
          m,
          [w * 0.45, 0.12 + d, 0.06, w - 0.3, 0.7 + d, 0.06],
          0.045,
          IRON,
          5,
        );
    },
    paving(-958, 981),
  );
  gate(m, y(at(4.4, -0.9)), turn);
  stores(m, to);
}

/** Leaf of black square tubes with twisted bars and loops, on its pier. */
function gate(m: Street, p: Vec, turn: number) {
  m.at(...p, turn - 0.35, () => {
    const [w, h] = [2.3, 1.15];
    m.box([-0.2, 0, 0], [0.24, 1.3, 0.24], WHITE);
    for (const x of [0, w]) m.box([x, 0.08, 0], [0.08, h, 0.08], IRON);
    for (const v of [0.14, h]) m.box([w / 2, v, 0], [w, 0.06, 0.06], IRON);
    near(m, () => {
      for (let i = 1; i < 6; i++) {
        const x = (w * i) / 6;
        rod(m, [x, 0.2, 0, x, 0.42, 0], 0.016, IRON, 4);
        rod(m, [x, 0.84, 0, x, h, 0], 0.016, IRON, 4);
        for (const s of [-1, 1])
          rod(
            m,
            [
              x,
              0.42,
              0,
              x + s * 0.09,
              0.54,
              0,
              x + s * 0.1,
              0.68,
              0,
              x,
              0.84,
              0,
            ],
            0.014,
            IRON,
            4,
          );
        rod(m, [x - 0.08, 0.63, 0, x + 0.08, 0.63, 0], 0.012, IRON, 4);
      }
      m.box([w - 0.02, 0.42, 0.06], [0.1, 0.14, 0.05], metal("#8c8c86", 0.06));
    });
  });
}

/** Grey bins, a store under a blue and white sheet, the dark flag of the tea house. */
function stores(m: Street, to: To) {
  const y = (p: Point) => paving(...p) - 0.06;
  const [x, z] = to([-943.2, 973.2]);
  m.at(x, y([-943.2, 973.2]), z, 0.95, () => {
    m.box([0, 0, 0], [6.4, 1.9, 2.4], paint("#4f5357", 0.03));
    m.box([4.2, 0, 0.3], [1.9, 1.4, 1.6], paint("#2b2d30", 0.03));
    m.box([-1, 0, -3.4], [7.6, 2.7, 3.4], paint("#cfc9b9", 0.04));
    faces(
      m,
      [
        [-5, 2.7, -1.6],
        [3, 2.7, -1.6],
        [3, 3.5, -3.4],
        [-5, 3.5, -3.4],
        [-5, 3.5, -3.4],
        [3, 3.5, -3.4],
        [3, 2.7, -5.2],
        [-5, 2.7, -5.2],
      ],
      paint("#8fb4d2", 0.05),
    );
    m.box([-3.6, 0, 1.6], [1.4, 1.1, 0.9], louvres("#3c6b46", 0.2, 0.3));
  });
  const p: Point = [-946.6, 1010.6];
  const [u, w] = to(p);
  m.at(u, y(p), w, 1.1, () => {
    rod(m, [0, 0, 0, 0, 3.6, 0], 0.035, metal("#a9adae", 0.06), 6);
    m.box([0.5, 1.05, 0], [0.95, 2.45, 0.03], paint("#23262b", 0.05));
    for (const s of [0, Math.PI])
      m.at(0.5, 0, 0, s, () =>
        letters(m, "ЧАЙ", [0, 2.25, 0.018], 0, {
          high: 0.62,
          font: "bold",
          color: "#e6e4de",
          up: 1,
        }),
      );
  });
}
