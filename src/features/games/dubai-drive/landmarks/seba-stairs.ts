// Stair house of Marina Star beside Signature: an open frame of grey metal panels with
// two landings behind glass, a flight of steps along its foot and a low lilac wall
// before it. After photographs from the street, December 2026.
import { lamp, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { LILAC } from "./seba-lounge";
import { paving } from "./seba-plan";
import { hung, onWall } from "./seba-walls";
import { pane, type Street } from "./street-kit";
import { block, faces, near, rod } from "./street-shapes";
import { notice } from "./street-signs";

type To = (p: Point) => Point;

const DARK = hung("#6d6b6b", 1.6, 3.2, 0.03);
const GREY = hung("#8b8f94", 1.5, 1.7, 0.04);
const PLAIN = paint("#8b8f94", 0.04);
const UNDER = paint("#5d5a59", 0.03);
const BOX = paint("#74787d", 0.03);
const STEEL = metal("#b9bcbc", 0.08);
const STEP = paint("#a9a6a4", 0.04);

export function stairHouse(m: Street, to: To) {
  const a: Point = [-852.9, 1040.4];
  const b: Point = [-851.2, 1049.2];
  const y = paving(-853, 1046) - 0.1;
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      const w = f.wide;
      const [p0, p1] = [w - 1.6, w - 0.1];
      // Back wall and the side towards Signature, darker panels.
      f.wall([0, -0.3, p1, 17], DARK, [], -3);
      faces(
        m,
        [
          [0, -0.3, -3],
          [0, -0.3, 0.1],
          [0, 16.8, 0.1],
          [0, 16.8, -3],
        ],
        DARK,
      );
      onWall(m, [-0.25, -10], [-0.25, 0.2], (g) =>
        g.wall([0, -0.3, g.wide, 12.6], DARK),
      );
      f.box([-0.25, -0.3, 0.45, 16.9], [-0.4, 0.2], DARK);
      // Two landings: a slab whose edge runs in a notch, glass on it.
      for (const h of [8.5, 12.1]) {
        const edge: Point[] = [
          [0.4, 0],
          [2, -1.1],
          [3, 0.35],
          [p0, 0.1],
        ];
        for (let i = 1; i < edge.length; i++) {
          const [[u, v], [s, t]] = [edge[i - 1], edge[i]];
          const quad = (k0: number, k1: number, z: number): Vec[] => [
            [u, k0, v + z],
            [s, k0, t + z],
            [s, k1, t + z],
            [u, k1, v + z],
          ];
          faces(m, quad(h, h + 0.95, 0), PLAIN);
          pane(m, quad(h + 0.95, h + 2.05, -0.05) as [Vec, Vec, Vec, Vec], {
            hex: "#a9cfc4",
            body: 0.3,
          });
        }
        const flat = (k: number): Vec[] => [
          ...[
            [
              [0.4, 0],
              [2, -1.1],
              [2, -3],
              [0.4, -3],
            ],
            [
              [2, -1.1],
              [3, 0.35],
              [3, -3],
              [2, -3],
            ],
            [
              [3, 0.35],
              [p0, 0.1],
              [p0, -3],
              [3, -3],
            ],
          ].flatMap((q) => q.map(([u, v]): Vec => [u, k, v])),
        ];
        faces(m, flat(h).reverse(), UNDER);
        faces(m, flat(h + 0.2), UNDER);
        near(m, () => {
          for (const x of [1.4, 5]) {
            const g = lamp("#ffd9a0", 1);
            m.box([x, h - 0.05, -0.9 + (x > 4 ? 0.2 : 0)], [0.2, 0.05, 0.2], g);
          }
        });
      }
      // Frame: heavy pier at the right, a beam across the top.
      f.box([p0, -0.3, p1, 17.6], [-2.6, 0.5], GREY);
      f.box([0.3, 15.2, p0, 16.6], [-0.5, 0.25], GREY);
      f.box([0.3, 15.2, 1, 16.6], [-3, -0.5], GREY);
      faces(
        m,
        [
          [p0 - 1.4, 12.9, -0.1],
          [p0 - 0.6, 12.9, -0.1],
          [p0, 15.2, -0.1],
          [p0 - 0.8, 15.2, -0.1],
        ],
        PLAIN,
      );
      // Flight from the upper door down to a round landing.
      const [h0, h1, n] = [4.6, 2.6, 11];
      f.box([0.4, h0 - 0.35, 2, h0], [-3, 1.1], STEP);
      for (let i = 0; i < n; i++) {
        const x = 2 + (i * 3.4) / n;
        const h = h0 - ((i + 1) * (h0 - h1)) / (n + 1);
        f.box([x, h - 0.32, x + 3.4 / n + 0.02, h], [-0.2, 1.1], STEP);
      }
      f.box([5.4, h1 - 0.35, p1 + 0.4, h1], [-0.4, 1.3], STEP);
      const line: Vec[] = [
        [0.4, h0, 1.05],
        [2, h0, 1.05],
        [5.4, h1, 1.05],
        [6.4, h1, 1.5],
        [7.6, h1, 1.5],
        [8.4, h1, 0.9],
      ];
      for (let i = 1; i < line.length; i++) {
        const [p, q] = [line[i - 1], line[i]];
        pane(
          m,
          [
            [p[0], p[1] + 0.12, p[2]],
            [q[0], q[1] + 0.12, q[2]],
            [q[0], q[1] + 0.92, q[2]],
            [p[0], p[1] + 0.92, p[2]],
          ],
          { hex: "#a9cfc4", body: 0.28 },
        );
      }
      near(m, () => {
        for (const up of [0.1, 0.98])
          rod(
            m,
            line.map(([x, h, z]): Vec => [x, h + up, z]),
            0.03,
            STEEL,
            6,
          );
        for (const [x, h, z] of line)
          rod(m, [x, h, z, x, h + 1, z], 0.028, STEEL, 6);
      });
      // Doors, lamps and plates in the shade below.
      for (const [x, h] of [
        [1.1, h0],
        [1.2, 0.8],
      ]) {
        f.box(
          [x - 0.5, h, x + 0.5, h + 2.15],
          [-3, -2.94],
          paint("#8f8c86", 0.05),
        );
        f.box(
          [x - 0.38, h + 0.1, x + 0.38, h + 2.05],
          [-2.94, -2.9],
          paint("#77746f"),
        );
      }
      near(m, () => {
        m.box([1.4, h0 - 0.42, 0.4], [0.24, 0.06, 0.24], lamp("#ffd9a0", 1));
        for (const x of [2.6, 3.4])
          m.box([x, 1.9, -2.94], [0.3, 0.42, 0.03], paint("#d9d8d2", 0.1));
      });
      // Boxes with lamps in the foot of the tower beside the frame.
      for (const [x, h, z] of [
        [10.4, 9.2, -6.5],
        [12, 6.4, -5.5],
      ]) {
        f.box([x - 1.1, h, x + 1.1, h + 2.5], [z - 8, z], BOX);
        f.box([x - 0.9, h + 0.7, x + 0.9, h + 2.3], [z, z + 0.02], UNDER);
      }
      // Sloping wall of panels down to the porch.
      faces(
        m,
        [
          [p1, -0.3, -0.8],
          [p1 + 3.4, -0.3, -2.6],
          [p1 + 3.4, 3.6, -2.6],
          [p1, 5.6, -0.8],
        ],
        GREY,
      );
      pane(
        m,
        [
          [p1, 5.6, -0.85],
          [p1 + 3.4, 3.6, -2.65],
          [p1 + 3.4, 4.6, -2.65],
          [p1, 6.7, -0.85],
        ],
        { hex: "#a9cfc4", body: 0.3 },
      );
    },
    y,
  );
  // Low lilac wall in front, a black foot and an oval lamp on it.
  const [c, d]: Point[] = [
    [-853.6, 1040.8],
    [-855.6, 1050.2],
  ];
  onWall(
    m,
    to(c),
    to(d),
    (f) => {
      f.box([0, -0.4, f.wide, 2.35], [-0.3, 0], LILAC);
      f.box([0, -0.4, f.wide, 0.2], [0, 0.05], paint("#1d1d20", 0.02));
      block(
        m,
        [f.wide * 0.42, 1.75, 0.08],
        [0.2, 0.34, 0.12],
        paint("#c9c6bf", 0.1),
      );
      near(m, () => notice(m, "cameras", [0.7, 1.5, 0.02], 0));
    },
    y,
  );
}
