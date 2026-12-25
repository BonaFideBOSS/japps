// Places along the promenade: the square with the round fountain and the seating
// steps with the mural.
import { planks } from "./blue-skin";
import {
  type Finish,
  lamp,
  type Model,
  metal,
  oval,
  paint,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { letters } from "./marina-walk-art";
import {
  type Frame,
  LEVEL,
  loft,
  type Quay,
  quads,
  round,
} from "./marina-walk-kit";
import {
  clipped,
  flags,
  mosaic,
  mural,
  pool,
  ribs,
  steel,
} from "./marina-walk-skin";

const RED = flags("#73453b", "#2d1f1c", 0.9, 0.45, 0.4);
const SPLIT = flags("#c2ad8a", "#7d6b50", 0.34, 0.09, 0.45);
export const SLABS = flags("#978a7b", "#5b5148", 0.6, 0.6, 0.4);
const DARK_SETTS = planks("#55575b", "#44464a", 0.1, 0.1, { glow: 0.3 });
/** Pink and red setts of the ground before the houses. */
export const SETTS = planks("#a98479", "#8b6a62", 0.21, 0.105, { glow: 0.4 });
const TAN = flags("#a98f74", "#5f4d40", 0.9, 0.6, 0.45);
const CREAM = paint("#c9b997", 0.3);
export const HEDGE = clipped("#5a7a2e");
const ROSE = flags("#b98b7c", "#7d5a50", 0.9, 0.46, 0.4);
const WALL = flags("#d6bd93", "#a58c66", 1.1, 0.72, 0.4);
const PANEL = paint("#bda47c", 0.2);
export const STEEL = steel("#b9bdc0", 0.05);

const ring = (r: number, n = 64): Point[] => oval(r, r, n);

/** Curb of a round thing: outer and inner radius, foot and top. */
function rimOf(
  m: Model,
  r0: number,
  r1: number,
  y0: number,
  y1: number,
  finish: Finish,
  sides = 64,
) {
  round(
    m,
    [0, 0, 0],
    [
      [r1, y0],
      [r1, y1],
      [r0, y1],
      [r0, y0],
    ],
    finish,
    sides,
  );
}

/** Middle of the fountain on the square of Marina Walk. */
export const FOUNTAIN: Point = [864.5, -767.5];

/** Basin of red granite with a star of mosaic; y counts from the walk. */
export function fountainSquare(m: Model) {
  const G = 0.035;
  // Floor in rings: slabs of brown granite, then tan ones with nozzles.
  const disc = (r0: number, r1: number, y: number, f: Finish) =>
    m.sheet(
      64,
      1,
      (u, v) => {
        const a = -u * Math.PI * 2;
        const r = v ? r1 : r0;
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      },
      f,
      [r1 * 6.283, r1 - r0],
    );
  disc(6.5, 9.2, G, RED);
  disc(9.2, 10.6, G + 0.002, TAN);
  disc(10.6, 14.2, G, RED);
  disc(14.2, 15, G + 0.002, flags("#8b8a86", "#4f4e4b", 0.3, 0.2, 0.35));
  disc(
    15,
    23.6,
    G - 0.004,
    planks("#98a19b", "#838c87", 0.2, 0.1, { glow: 0.35 }),
  );
  // Pink bands between dark lines run on for many metres and cross each other.
  for (let i = 0; i < 16; i++) {
    const a = ((i >> 1) / 8) * Math.PI * 2 + 0.2;
    const open = Math.cos(a) < 0.25;
    const lean = (i % 2 ? 0.62 : -0.62) * (open ? 1.25 : 1);
    const half = open ? 8.2 : 3.6;
    const out = open ? 19.4 : 18;
    m.at(
      Math.cos(a) * out,
      G + 0.014 + (i % 2) * 0.03,
      Math.sin(a) * out,
      -a + lean,
      () => {
        const band = (w: number, y: number, look: Finish) =>
          m.plate(
            {
              y,
              p: [
                [-half, -w],
                [half, -w],
                [half, w],
                [-half, w],
              ],
            },
            look,
          );
        band(0.36, 0, DARK_SETTS);
        band(0.23, 0.015, ROSE);
      },
    );
  }
  rimOf(m, 5.55, 6.5, 0, 0.62, RED);
  rimOf(m, 5.35, 6.62, 0.62, 0.7, flags("#6a3f37", "#33211d", 1.2, 0.6, 0.35));
  m.plate({ y: 0.5, p: ring(5.55) }, pool("#1c8a72"));
  // Star with eight points: two squares, one turned.
  const star: Point[] = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r = i % 2 ? 1.72 : 2.28;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  m.solid(star, 0.3, 0.66, RED, mosaic("#1f7d55", "#dfe6d8", 0.09, 0.5));
  m.plate(
    { y: 0.672, p: ring(0.85, 24) },
    mosaic("#c7a23c", "#1f6d5a", 0.07, 0.6),
  );
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    m.at(Math.cos(a) * 3.9, 0.52, Math.sin(a) * 3.9, -a, () =>
      m.plate(
        {
          y: 0,
          p: [
            [-1.6, -0.1],
            [1.6, -0.22],
            [1.6, 0.22],
            [-1.6, 0.1],
          ],
        },
        mosaic("#e3e8dd", "#58a383", 0.08, 0.4),
      ),
    );
  }
  m.fine = true;
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    m.box(
      [Math.cos(a) * 5.38, 0.44, Math.sin(a) * 5.38],
      [0.12, 0.2, 0.2],
      lamp("#cfe08a", 0.9),
      -a,
    );
  }
  for (let i = 0; i < 36; i++) {
    const a = ((i + 0.5) / 36) * Math.PI * 2;
    const [x, z] = [Math.cos(a) * 9.9, Math.sin(a) * 9.9];
    round(
      m,
      [x, G, z],
      [
        [0.17, 0.004],
        [0.13, 0.012],
        [0.05, 0.012],
        [0.001, 0.004],
      ],
      metal("#5a5a5c"),
      10,
    );
  }
  m.fine = false;
  // Three long steps on the side of the houses, stopping for the flower beds.
  for (let k = 0; k < 3; k++) {
    const [r0, y] = [15.6 + k * 0.42, (k + 1) * 0.14];
    const arc = (a0: number, a1: number) => {
      const n = 18;
      const at = (u: number, r: number, h: number): Vec => {
        const a = a0 + (a1 - a0) * u;
        return [Math.cos(a) * r, h, Math.sin(a) * r];
      };
      m.sheet(n, 1, (u, v) => at(u, r0, v ? y : y - 0.14), SPLIT, [8, 0.14]);
      m.sheet(n, 1, (u, v) => at(1 - u, v ? r0 + 0.5 : r0, y), RED, [8, 0.5]);
    };
    arc(-1.15, 1.15);
  }
  m.sheet(
    18,
    1,
    (u, v) => {
      const a = 1.15 - u * 2.3;
      const r = v ? 21.5 : 16.95;
      return [Math.cos(a) * r, 0.42, Math.sin(a) * r];
    },
    SLABS,
    [40, 4.6],
  );
  // Low walls of sand-coloured stone hold the terraces left and right: doors for
  // cables in them, a hedge with red flowers and a rail of steel tubes on top.
  for (const [from, to] of [
    [1.2, 2.05],
    [-2.05, -1.2],
  ]) {
    const n = 14;
    const at = (k: number, r: number, y: number): Vec => {
      const a = to + ((from - to) * k) / n;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
    const sheet = (r0: number, y0: number, r1: number, y1: number, f: Finish) =>
      m.sheet(n, 1, (u, v) => at(u * n, v ? r1 : r0, v ? y1 : y0), f, [14, 1]);
    sheet(16.6, 0, 16.6, 0.72, WALL);
    sheet(16.55, 0.72, 17, 0.72, RED);
    sheet(17, 0.72, 17, 1.12, HEDGE);
    sheet(17, 1.12, 18.1, 1.14, clipped("#6f9a35", "#c9412f"));
    sheet(18.1, 1.14, 18.1, 0.6, HEDGE);
    sheet(18.1, 0.6, 21.5, 0.6, SLABS);
    m.fine = true;
    for (let k = 0; k <= n; k += 2)
      m.bar(
        [at(k, 16.8, 0.72), at(k, 16.7, 1.2), at(k, 16.55, 1.42)],
        0.035,
        STEEL,
        6,
      );
    for (const [r, y] of [
      [16.55, 1.42],
      [16.72, 1.1],
      [16.78, 0.92],
    ])
      m.bar(
        Array.from({ length: n + 1 }, (_, k) => at(k, r, y)),
        y > 1.3 ? 0.045 : 0.018,
        STEEL,
        6,
      );
    for (let k = 1; k < n; k += 3) {
      const [x, , z] = at(k, 16.57, 0);
      m.box([x, 0.14, z], [0.03, 0.44, 0.7], PANEL, -Math.atan2(z, x));
    }
    m.fine = false;
  }
  // Balls of polished stone on flat feet along the open side.
  for (let i = 0; i < 9; i++) {
    const a = ((130 + i * 12.5) * Math.PI) / 180;
    const [x, z] = [Math.cos(a) * 17, Math.sin(a) * 17];
    round(
      m,
      [x, G, z],
      [
        [0.2, 0],
        [0.2, 0.05],
        [0.33, 0.13],
        [0.44, 0.32],
        [0.45, 0.5],
        [0.38, 0.72],
        [0.22, 0.87],
        [0.001, 0.92],
      ],
      paint("#d9b97c", 0.35),
      16,
    );
  }
}

/** Steps to sit on, five high, with palms in boxes; follows the bay. */
export function seating(m: Model, quay: Quay, o: Point) {
  const frames = quay.span(1307, 1352);
  const flat = (f: Frame) => f.rise[1] - f.rise[0];
  const section = (list: Point[]) => (f: Frame) =>
    list.map(([d, y]): Point => [d, y + flat(f)]);
  // Three long steps of dark red stone, warm light below their edges.
  for (let k = 0; k < 3; k++) {
    const [d, y] = [10.55 + k * 0.42, k * 0.15];
    loft(
      m,
      frames,
      o,
      section([
        [d, y],
        [d, y + 0.09],
      ]),
      SPLIT,
    );
    loft(
      m,
      frames,
      o,
      section([
        [d - 0.03, y + 0.09],
        [d - 0.03, y + 0.15],
        [d + 0.45, y + 0.15],
      ]),
      RED,
    );
  }
  loft(
    m,
    frames,
    o,
    section([
      [11.84, 0.45],
      [14.6, 0.46],
    ]),
    SLABS,
  );
  // Tiers of concrete; the paint runs over the middle ones.
  const [deep, high, last] = [1.2, 0.43, TIERS - 1];
  const tier = (from: number, to: number, painted: boolean) => {
    const part = quay.span(from, to);
    for (let k = 0; k < TIERS; k++) {
      const [d, y] = [14.6 + k * deep, 0.46 + k * high];
      loft(
        m,
        part,
        o,
        section([
          [d, y],
          [d, y + high],
        ]),
        painted && k < last ? mural : CREAM,
      );
      loft(
        m,
        part,
        o,
        section([
          [d, y + high],
          [d + deep + 0.02, y + high],
        ]),
        painted && k < last ? mural : CREAM,
      );
    }
  };
  tier(1307, 1312, false);
  tier(1314.6, 1329, true);
  tier(1332, 1346, true);
  tier(1346, 1352, false);
  // Two flights of small steps with white edges run up through them.
  for (const flight of [quay.span(1312, 1314.6), quay.span(1329, 1332)])
    for (let k = 0; k < TIERS * 3; k++) {
      const [d, y] = [14.6 + (k * deep) / 3, 0.46 + (k * high) / 3];
      loft(
        m,
        flight,
        o,
        section([
          [d, y],
          [d, y + high / 3],
          [d + 0.05, y + high / 3],
        ]),
        paint("#ece8dd", 0.3),
      );
      loft(
        m,
        flight,
        o,
        section([
          [d + 0.05, y + high / 3],
          [d + deep / 3 + 0.01, y + high / 3],
        ]),
        CREAM,
      );
    }
  // Behind the top step a hedge, then a garden wall with blind arches.
  const [back, top] = [14.6 + TIERS * deep, 0.46 + TIERS * high];
  loft(
    m,
    frames,
    o,
    section([
      [back, top],
      [back + 0.3, top],
      [back + 0.3, top + 0.75],
      [back + 1.5, top + 0.8],
      [back + 1.5, 0],
    ]),
    HEDGE,
  );
  loft(
    m,
    frames,
    o,
    section([
      [back + 1.7, 0],
      [back + 1.7, top + 1.9],
      [back + 1.95, top + 1.9],
      [back + 1.95, -0.8],
    ]),
    CREAM,
  );
  for (const f of [frames[0], frames[frames.length - 1]]) {
    const l = Math.hypot(...f.left);
    const [nx, nz] = [f.left[0] / l, f.left[1] / l];
    const at = (d: number, y: number): Vec => [
      f.x + nx * d - o[0],
      LEVEL + f.rise[1] + y,
      f.z + nz * d - o[1],
    ];
    quads(
      m,
      [at(10.5, 0), at(back + 1.7, 0), at(back + 1.7, top), at(10.5, 0.4)],
      CREAM,
    );
  }
  const stand = (s: number, d: number, y: number, build: () => void) => {
    const f = quay.at(s);
    const l = Math.hypot(...f.left);
    m.at(
      f.x + (f.left[0] / l) * d - o[0],
      LEVEL + f.rise[1] + y,
      f.z + (f.left[1] / l) * d - o[1],
      Math.atan2(-f.left[0], -f.left[1]),
      build,
    );
  };
  // Boxes set into the steps, for palms and for low shrubs.
  for (const [s, d] of BOXES)
    stand(s, d, 0, () => {
      const y = 0.46 + Math.floor((d - 14.6) / deep) * high;
      m.box([0, 0, 0], [2.5, y + 0.55, 2.2], CREAM);
      m.box([0, y + 0.5, 0], [2.3, 0.5, 2], clipped("#74973f"));
    });
  m.fine = true;
  // Blind pointed arches along the garden wall.
  for (let s = 1308.5; s < 1351; s += 2.1)
    stand(s, back + 1.66, top + 0.7, () => {
      for (const e of [-1, 1]) {
        m.box([e * 0.62, 0, 0], [0.07, 0.75, 0.03], WALL);
        m.box([e * 0.33, 0.86, 0], [0.74, 0.07, 0.03], WALL, 0, -e * 0.42);
      }
    });
  // Little boxes of pierced sheet metal with waves stand out of the risers.
  PLATES.forEach((s, i) => {
    const k = [0, 2, 1, 3, 1][i % 5];
    stand(s, 14.42 + k * deep, 0.5 + k * high, () => {
      m.box([0, 0, 0], [0.72, 0.46, 0.4], i % 3 ? BLUE : AQUA_TIN);
      for (let j = 0; j < 3; j++)
        m.box([0, 0.1 + j * 0.13, 0.205], [0.58, 0.035, 0.012], TIN);
    });
  });
  for (const s of [1322, 1339])
    stand(s, 14.585, 0.62, () =>
      letters(m, "#ARTEMAAR", [0, 0, 0], {
        high: 0.14,
        deep: 0.015,
        face: INK,
        side: INK,
      }),
    );
  m.fine = false;
  // Boxes of ledge stone with a red lid and a seat of orange slats before them.
  for (const s of [1303.6, 1354.6])
    stand(s, 11.9, 0, () => {
      m.box([0, 0, 0], [3.4, 0.5, 2], SPLIT);
      m.box([0, 0.5, 0], [3.5, 0.07, 2.1], RED);
      m.box([0, 0.57, -0.3], [2.8, 0.6, 1.1], clipped("#4f7a35", "#d33f7e"));
      m.box([0, 0.57, 0.72], [2.2, 0.06, 0.45], SEATS);
    });
}
/** Tiers of the seating, places of its boxes and of its metal waves. */
const TIERS = 6;
const BOXES: Point[] = [
  [1310, 15.8],
  [1318, 17],
  [1325.5, 15.8],
  [1327, 19.4],
  [1335.5, 17],
  [1342, 15.8],
  [1344, 19.4],
  [1349.5, 17],
];
const PLATES = [
  1309, 1316, 1317.5, 1320, 1321.5, 1323.8, 1326, 1328, 1333, 1334.4, 1337.6,
  1340, 1341, 1345, 1348,
];
const BLUE = paint("#2a6cb0", 0.25);
const AQUA_TIN = paint("#2a9aa0", 0.25);
const TIN = paint("#bcd9e2", 0.2);
const INK = paint("#26262a");
const SEATS = ribs("#c9662a", 0.09, "#3a2114");
