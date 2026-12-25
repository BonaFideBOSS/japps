// The low sand-coloured house of the dental clinic on Al Seba Street, whose wall
// steps back pier by pier towards its pergola, and what stands on the granite before
// it and before Al Sheebani. After photographs from the street, December 2026.
import { lamp, paint, tile } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { facingTo, onWall, type Rect } from "./seba-walls";
import { hedge, plant, planter } from "./street-green";
import { type Street, shade } from "./street-kit";
import { block, near, post, rod } from "./street-shapes";
import { letters, rows, shape } from "./street-signs";

type To = (p: Point) => Point;

const SAND = paint("#b9af97", 0.04);
const SHADE = paint("#aea48b", 0.04);
const BLACK = tile("#1c1c1e", 0);

export function clinic(m: Street, to: To) {
  // Left end of the piers, their right end at the ramp, and the corner behind.
  const [a, b, c]: Point[] = [
    [-969.6, 974.6],
    [-964.2, 981.5],
    [-950.4, 970.4],
  ];
  const y = paving(-968, 976);
  const HIGH = 5.15;
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      const w = f.wide;
      // Piers from left to right: where each begins, how high, how far it stands out.
      const steps: [number, number, number][] = [
        [0, HIGH, 0],
        [0.95, HIGH + 0.45, 0.26],
        [2.1, HIGH, 0.02],
        [2.7, HIGH + 0.1, 0.88],
        [3.95, HIGH - 0.1, 0.8],
        [4.62, HIGH + 0.35, 0.96],
        [6.2, HIGH + 0.05, 0.6],
      ];
      const windows: (Rect | null)[] = [
        null,
        [1.05, 1.92, 1.8, 2.72],
        null,
        [2.9, 1.82, 3.62, 2.52],
        null,
        [4.86, 1.9, 5.75, 2.66],
        null,
      ];
      steps.forEach(([x0, high, out], i) => {
        const x1 = steps[i + 1]?.[0] ?? w;
        const opening = windows[i];
        const skin = i % 2 ? SAND : SHADE;
        m.at(0, 0, out, 0, () => {
          f.wall([x0, -0.4, x1, high], skin, opening ? [opening] : []);
          if (opening)
            f.window(opening, SAND, {
              deep: 0.24,
              glass: "#3b5a4c",
              frame: "#7d7a68",
              rows: [0.52],
            });
          // Its two flanks and its top.
          for (const x of [x0, x1])
            m.box([x, -0.4, -0.5], [0.02, high + 0.4, 1], skin);
          m.box([(x0 + x1) / 2, high - 0.02, -0.5], [x1 - x0, 0.02, 1], skin);
          m.box([(x0 + x1) / 2, 0, 0.02], [x1 - x0, 0.13, 0.05], BLACK);
        });
      });
      // Hose box, plate of the inlet, house number, patches of new plaster.
      m.box([3.25, 0.88, 0.94], [0.86, 0.54, 0.12], paint("#8d1f26", 0.08));
      near(m, () => {
        block(
          m,
          [3.34, 0.95, 1.01],
          [0.58, 0.36, 0.02],
          tile("#141619", 0.05),
          {
            r: 0.01,
          },
        );
        block(m, [2.92, 1.24, 1.01], [0.16, 0.12, 0.01], paint("#d8d5cc", 0.1));
        m.box([4.2, 1.42, 0.82], [0.5, 0.2, 0.02], paint("#6f7067", 0.05));
        letters(m, "BREECHING INLET", [4.2, 1.47, 0.835], 0, {
          high: 0.045,
          color: "#1b1c1a",
        });
        letters(m, "فوهة حريق", [4.2, 1.56, 0.835], 0, {
          high: 0.05,
          color: "#1b1c1a",
        });
        // New plaster in pale streaks, as it was left.
        for (const [x, v, wide, high, out] of [
          [4.02, 0.15, 0.1, 0.75, 0.82],
          [4.98, 1.5, 0.3, 0.32, 0.98],
          [4.7, 1.15, 0.34, 0.1, 0.98],
          [2.02, 0.12, 0.16, 0.12, 0.28],
          [6.9, 0.3, 0.09, 1.7, 0.62],
          [7.9, 0.4, 0.07, 1.4, 0.62],
        ])
          m.box([x, v, out], [wide, high, 0.012], paint("#cfcbbd", 0.04));
        rod(
          m,
          [2.72, 0.24, 0.94, 4.6, 0.14, 1.02, 6.2, 0.13, 1.02, w, 0.12, 0.66],
          0.02,
          paint("#3f7a56"),
          4,
        );
        m.box([w - 0.1, 3.9, 0.66], [0.12, 0.16, 0.12], paint("#8d8a7f"));
      });
      m.box([0.42, 1.78, 0.02], [0.3, 0.2, 0.03], paint("#20409a", 0.2));
      near(m, () =>
        letters(m, "24", [0.42, 1.88, 0.045], 0, { high: 0.12, layer: 1 }),
      );
      // Tubes along the edge of the terrace on the roof, between the high piers.
      const tube = paint("#bfb497", 0.05);
      for (const [x0, x1] of [
        [-5.6, 0.95],
        [2.1, 2.7],
        [3.95, 4.62],
        [6.2, w],
      ])
        for (const v of [0.3, 0.55, 0.8])
          rod(m, [x0, HIGH + v, -0.3, x1, HIGH + v, -0.3], 0.035, tube, 5);
      for (const x of [-5.6, -2.8, 0, 2.2, 4, 6.3, w - 0.1])
        post(m, [x, HIGH - 0.05, -0.3], 0.07, 0.9, tube);
    },
    y,
  );
  onWall(m, to(b), to(c), (f) => f.wall([0, -1, f.wide, HIGH + 0.05], SAND), y);
  // The body behind the steps, flat roof one storey up.
  m.solid(
    [
      [-968.4, 973.2],
      [-963.4, 980.4],
      [c[0], c[1] - 0.6],
      [-957, 960.4],
      [-964, 958.6],
      [-971.2, 968.4],
    ].map((p) => to(p as Point)),
    y - 0.4,
    y + 4.6,
    SHADE,
    paint("#a59b82"),
  );
  pergola(m, to(a), y, facingTo(to(a), to(b)));
}

/** Pergola over the steps at the left end, with a bed behind iron bars. */
function pergola(m: Street, [x0, z0]: Point, y: number, turn: number) {
  // Its posts stand on the line of the piers, the bed and the steps behind them.
  const back = 1.7;
  m.at(x0 - Math.sin(turn) * back, y, z0 - Math.cos(turn) * back, turn, () => {
    const beam = paint("#4a3a32", 0.03);
    for (let i = 0; i < 9; i++)
      block(m, [-5.2 + i * 0.62, 4 + i * 0.03, 1.1], [0.14, 0.26, 3.2], beam);
    for (const z of [-0.2, 2.2])
      block(m, [-2.7, 3.8, z], [5.6, 0.2, 0.14], beam);
    m.box([-5.4, 0, 0.6], [0.35, 4.3, 3.1], SAND);
    m.box([-2.7, 0, -0.9], [5.4, 4.3, 0.3], SAND);
    for (const [i, h] of [0.3, 0.2, 0.1].entries())
      m.box([-2.4, 0, 0.5 + i * 0.35], [5.4, h, 2.4], tile("#2b2c2e", 0));
    m.box([-0.7, 0.3, -0.5], [0.8, 1.9, 0.5], SAND);
    near(m, () => {
      m.box([-0.7, 1.05, -0.24], [0.56, 0.86, 0.03], paint("#8f9088", 0.1));
      const iron = paint("#17171a", 0.03);
      rod(m, [-5.1, 1.2, 2.1, -2.6, 1.2, 2.1], 0.025, iron, 4);
      rod(m, [-5.1, 0.35, 2.1, -2.6, 0.35, 2.1], 0.02, iron, 4);
      for (let i = 0; i < 9; i++) {
        const x = -5 + i * 0.3;
        rod(m, [x, 0.35, 2.1, x, 1.2, 2.1], 0.009, iron, 3);
        for (const s of [-1, 1])
          rod(
            m,
            [x, 0.5, 2.1, x + s * 0.06, 0.68, 2.1, x, 0.95, 2.1],
            0.008,
            iron,
            3,
          );
      }
      for (let i = 0; i < 4; i++)
        plant(m, [-4.8 + i * 0.6, 0.3, 1.7], "bush", {
          wide: 0.6,
          high: 0.5,
          green: "dark",
        });
    });
    shade(m, [-2.7, 0.01, 0.6], 5.6, 3.4);
  });
}

/** On the granite: board of the clinic, two tubs with ficus, a round bed. */
export function forecourt(m: Street, to: To) {
  const y = paving(-982, 960);
  const [bx, bz] = to([-985.4, 960.6]);
  m.at(bx, y, bz, 0.62, () => {
    m.box([0, 0, 0], [1.35, 0.42, 0.5], paint("#c9c7c0", 0.06));
    m.box([0, 0.42, 0], [1.62, 1.95, 0.3], lamp("#23318a", 0.25));
    m.box([0, 0.42, 0], [1.64, 0.36, 0.32], lamp("#c9a81f", 0.25));
    for (const s of [0, Math.PI])
      m.at(0, 0, 0, s, () => {
        letters(m, "Swedish", [0, 1.94, 0.155], 0, { high: 0.27 });
        shape(m, "tooth", [-0.26, 2.2, 0.156], 0, {
          size: 0.24,
          color: "#e3c235",
        });
        near(m, () =>
          rows(
            m,
            [0, 1.28, 0.152],
            0,
            [1.5, 0.86],
            [
              { words: "DENTAL CLINIC", high: 0.09, space: 0.2 },
              { shapes: ["arrow"], high: 0.26 },
              { words: "عيادة طب الأسنان", high: 0.12 },
              { words: "السويدية", high: 0.12 },
            ],
          ),
        );
      });
    shade(m, [0, 0, 0], 1.4, 0.5);
  });
  for (const p of [
    [-986.6, 955.4],
    [-983.9, 956.1],
  ] as Point[]) {
    const [x, z] = to(p);
    planter(m, [x, y, z], -0.25, {
      long: 1.9,
      deep: 0.7,
      high: 0.55,
      color: "#4b4d4b",
      hedge: 1.2,
    });
  }
  const bed = Array.from({ length: 14 }, (_, i): Point => {
    const t = (i / 14) * Math.PI * 2;
    return to([-974.4 + Math.cos(t) * 1.9, 960.4 + Math.sin(t) * 1.6]);
  });
  m.solid(bed, y - 0.1, y + 0.3, tile("#1e1e20", 0), paint("#3a3026"));
  hedge(m, [...bed.slice(3, 12)], y + 0.3, {
    wide: 0.9,
    high: 1,
    green: "ficus",
  });
}
