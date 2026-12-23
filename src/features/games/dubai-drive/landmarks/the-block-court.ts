// Sports ground of The Block: the painted court with the skate track round it,
// timber steps under a yellow container frame, and the concrete skate bowl.
import {
  type Finish,
  lamp,
  type Model,
  metal,
  paint,
  paved,
  type Vec,
} from "./coat";
import {
  arc,
  area,
  block,
  type Ctx,
  disc,
  LAY,
  line,
  Painted,
  type Plan,
} from "./diac-paint";
import type { Point } from "./kit";

export const YELLOW = paint("#e5a11d", 0.3);
export const TIMBER = paved("#8d7155", 1.1, 0.14, 0.15);
export const STEEL = metal("#34383b");
const SMOOTH = paint("#b9b7b0", 0.2);
const EDGE = paint("#3a3b3c", 0.1);
const HEAD = lamp("#f6f3ea", 1);

const TRACK = "#cfccc5";
const BLUE = "#2796d2";
const PLUM = "#443b66";
const CORAL = "#e4604b";
const CREAM = "#efe9d8";
const GOLD = "#f2bb35";

export const TRACK_RING: Point[] = [
  [-441, -550.2],
  [-444.5, -551.9],
  [-449.5, -553.4],
  [-456.4, -555.2],
  [-466, -551.4],
  [-474, -547.6],
  [-479.4, -543.4],
  [-481.4, -540],
  [-481.6, -536.4],
  [-480.8, -531.6],
  [-478, -524],
  [-474.8, -515.4],
  [-474.4, -511],
  [-472, -506.6],
  [-468, -503.4],
  [-462, -501.4],
  [-456, -501],
  [-450, -502.4],
  [-445.6, -505],
  [-441.6, -505.4],
  [-438, -508.6],
  [-431, -521],
  [-429.6, -527],
  [-431.2, -531],
  [-434.6, -540],
  [-437, -546.6],
];
const COURT: Point[] = [
  [-450, -547.8],
  [-454, -548],
  [-458, -547.4],
  [-463, -544.6],
  [-469.6, -541.6],
  [-472.6, -538.6],
  [-473.6, -535],
  [-473, -530.6],
  [-470.6, -524.4],
  [-467.4, -517.4],
  [-464.4, -512.4],
  [-460, -509],
  [-454, -507.8],
  [-446, -508.2],
  [-443, -511.6],
  [-434, -527],
  [-433.4, -529.6],
  [-435.4, -532.8],
  [-442, -533],
  [-444.4, -541],
  [-444, -543.4],
  [-446.4, -546.4],
];

/** Zigzag bands: one shape drawn `n` times, each a step further. */
function bands(
  ctx: Ctx,
  shape: Point[],
  [dx, dz]: Point,
  n: number,
  wide: number,
) {
  for (let k = 0; k < n; k++)
    line(
      ctx,
      GOLD,
      wide,
      shape.map(([x, z]) => [x + dx * k, z + dz * k]),
    );
}

function markings(ctx: Ctx) {
  // The court runs almost north to south: u across, v towards the canal.
  ctx.save();
  ctx.translate(-455, -527);
  ctx.rotate(-0.034);
  block(ctx, PLUM, -7.65, -13.35, 15.3, 26.7);
  for (const s of [-1, 1]) {
    block(ctx, CORAL, -2.45, s > 0 ? 7.55 : -13.35, 4.9, 5.8);
    const from = s > 0 ? Math.PI : 0;
    arc(ctx, CREAM, 0.06, 0, s * 7.55, 1.8, from, from + Math.PI);
    arc(ctx, CREAM, 0.06, 0, s * 11.6, 6.6, from + 0.24, from + Math.PI - 0.24);
    arc(ctx, GOLD, 0.05, 0, s * 13.35, 6, from, from + Math.PI);
    arc(ctx, CREAM, 0.05, 0, s * 13.35, 7, from + 0.1, from + Math.PI - 0.1);
    line(ctx, CREAM, 0.05, [
      [-6.4, s * 4.4],
      [6.4, s * 4.4],
    ]);
  }
  disc(ctx, CORAL, 0, 0, 1.75);
  arc(ctx, CREAM, 0.06, 0, 0, 1.75);
  arc(ctx, CREAM, 0.06, 0, 0, 3);
  line(ctx, CREAM, 0.06, [
    [-7.65, 0],
    [7.65, 0],
  ]);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 0.08;
  ctx.strokeRect(-7.6, -13.3, 15.2, 26.6);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 0.05;
  ctx.strokeRect(-6.9, -12.7, 13.8, 25.4);
  ctx.strokeStyle = CREAM;
  ctx.strokeRect(-4.5, -9, 9, 18);
  ctx.restore();
}

function draw(ctx: Ctx) {
  const { x, z, w, d } = PLAN;
  block(ctx, TRACK, x, z, w, d);
  // Seams of the concrete.
  for (let k = 0; k < 20; k++)
    line(ctx, "rgba(90,88,84,.28)", 0.05, [
      [x, z + k * 4.2],
      [x + w, z + k * 4.2 - 18],
    ]);
  ctx.lineJoin = "miter";
  // North-west, over the hump of the track.
  for (const b of [
    [-476.2, -545.8, -474.2, -542, -470.6, -541.2],
    [-478.8, -543.8, -475.6, -540.2, -472, -539.4],
    [-480.6, -541, -477, -538.7, -473, -537.6],
    [-481.6, -538, -477.6, -536.9, -473.2, -535.8],
    [-481.2, -535.1, -477, -535.2, -473.2, -534],
  ])
    line(ctx, GOLD, 1, [
      [b[0], b[1]],
      [b[2], b[3]],
      [b[4], b[5]],
    ]);
  bands(
    ctx,
    [
      [-453.6, -552.6],
      [-451.4, -549.6],
      [-452.4, -547.4],
    ],
    [2.15, 0.62],
    5,
    1,
  );
  bands(
    ctx,
    [
      [-439.4, -542],
      [-436.6, -540.6],
      [-433.6, -542.2],
    ],
    [0.25, 1.9],
    5,
    0.95,
  );
  bands(
    ctx,
    [
      [-453.4, -508],
      [-451, -505.4],
      [-453, -502.2],
    ],
    [1.85, 0.12],
    4,
    0.95,
  );
  area(ctx, BLUE, COURT);
  line(ctx, "#dfe4e4", 0.12, [...COURT, COURT[0]]);
  // Chequered carpet with a coral middle.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(-468.6, -535.4, 4, 4.4, 0.35, 0, 7);
  ctx.clip();
  block(ctx, "#2442a4", -474, -541, 12, 12);
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 16; j++) {
      const [u, v] = [-473.6 + i * 0.62, -540.2 + j * 0.62];
      const inner = Math.hypot((u + 468.4) / 2.6, (v + 535.2) / 2.8) < 1;
      if (inner)
        block(ctx, (i + j) % 2 ? "#e0647a" : "#c95a92", u, v, 0.62, 0.62);
      else if ((i + j) % 2) block(ctx, "#7fc3e8", u, v, 0.62, 0.62);
    }
  ctx.restore();
  markings(ctx);
  // Hopping squares in front of the steps and a maze beside the court.
  ctx.save();
  ctx.translate(-441.4, -526.6);
  ctx.rotate(-0.56);
  for (let k = 0; k <= 5; k++) {
    line(ctx, CREAM, 0.07, [
      [-2.2, -4 + k * 1.6],
      [2.2, -4 + k * 1.6],
    ]);
    if (k < 4)
      line(ctx, CREAM, 0.07, [
        [-2.2 + k * 1.467, -4],
        [-2.2 + k * 1.467, 4],
      ]);
  }
  ctx.restore();
  for (let k = 0; k < 6; k++) {
    const s = 1 - k * 0.155;
    line(
      ctx,
      CREAM,
      0.06,
      [
        [-5, 0.4],
        [-1.6, -2.7],
        [2.2, -2.5],
        [4.4, 1.1],
        [3.6, 2],
        [-4.6, 1.6],
        [-5, 0.4],
      ].map(([u, v]): Point => [-453.6 + u * s, -544.6 + v * s]),
    );
  }
}

const PLAN: Plan = { x: -482, z: -556, w: 53, d: 56, sharp: 22, draw };

/** The painted ground from the track to the steps. */
export function courtGround(y: number) {
  const g = new Painted(PLAN);
  g.flat(TRACK_RING, y, LAY.rubber);
  return g.build();
}

/** Long concrete ledge with a dark steel edge. */
export function ledge(
  m: Model,
  [x, z]: Point,
  [u, v]: Point,
  wide: number,
  high: number,
  y = 0.1,
) {
  const l = Math.hypot(u - x, v - z);
  const turn = Math.atan2(z - v, u - x);
  const at: Vec = [(x + u) / 2, y, (z + v) / 2];
  m.box(at, [l, high, wide], SMOOTH, turn);
  at[1] += high;
  m.box(at, [l + 0.04, 0.05, wide + 0.04], EDGE, turn);
}

/** Yellow container frame over timber steps that lead down to the court. */
export function stage(m: Model) {
  m.at(-437.1, 0.1, -520.1, 1.013, () => {
    const y = 1.15;
    m.box([0.1, 0, 0], [13.4, y, 3.4], TIMBER);
    // Steps of uneven depth, highest first: [from, to, depth].
    for (const [h, list] of [
      [
        0.86,
        [
          [-6.6, -2.2, 1.2],
          [-2.2, 2.6, 0.9],
          [2.6, 7.4, 1.4],
        ],
      ],
      [
        0.57,
        [
          [-7.4, -3.8, 2.3],
          [-3.8, 1.6, 2],
          [1.6, 7.9, 2.5],
        ],
      ],
      [
        0.28,
        [
          [-7.9, -5.2, 3.2],
          [-4.6, -2.1, 3.7],
          [-1.2, 2.9, 4],
          [3.4, 6.3, 3.4],
          [6.9, 9, 3.9],
        ],
      ],
    ] as [number, number[][]][])
      for (const [a, b, deep] of list)
        m.box([(a + b) / 2, 0, -1.7 - deep / 2], [b - a, h, deep], TIMBER);
    for (const [a, h, deep] of [
      [7.4, 0.86, 3],
      [8.5, 0.57, 3.6],
      [9.6, 0.28, 2.6],
    ])
      m.box([a, 0, 0.1], [1.2, h, deep], TIMBER);
    // Two benches under the roof.
    m.box([-3.4, y, 0.2], [2.2, 0.42, 0.9], TIMBER);
    m.box([1.4, y, 0.2], [3, 0.42, 0.9], TIMBER);
    for (const s of [-1, 1]) m.box([s * 5.5, y, 0], [1.2, 2.45, 2.44], YELLOW);
    m.box([0, y + 2.45, 0], [12.2, 0.16, 2.44], YELLOW);
    for (const s of [-1, 1]) {
      m.box([0, y + 2.2, s * 1.2], [12.2, 0.36, 0.08], YELLOW);
      m.fine = true;
      for (let k = 0; k < 30; k++)
        m.box(
          [-5.9 + k * 0.407, y + 2.22, s * 1.25],
          [0.16, 0.32, 0.05],
          YELLOW,
        );
      for (const e of [-1, 1])
        for (let k = 0; k < 4; k++)
          m.box(
            [e * 5.5 - 0.42 + k * 0.28, y, s * 1.23],
            [0.12, 2.4, 0.05],
            YELLOW,
          );
      m.fine = false;
    }
    m.box([0, y + 2.42, 0], [9.6, 0.02, 0.24], HEAD);
  });
}

/** Lamps on a mast, their light towards local +z. */
export function floods(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0.05, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 9.6, 0],
      ],
      0.09,
      STEEL,
      6,
    );
    for (const y of [8.9, 9.6]) {
      m.box([0, y, 0], [1.7, 0.07, 0.07], STEEL);
      for (const u of [-0.7, 0, 0.7]) {
        m.box([u, y - 0.18, 0.12], [0.46, 0.4, 0.2], STEEL, 0, 0.4);
        m.box([u, y - 0.18, 0.21], [0.38, 0.32, 0.05], HEAD, 0, 0.4);
      }
    }
  });
}

/** Hoop on a dark tapering foot; the board looks towards local +z. */
export function hoopStand(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0.12, z, turn, () => {
    m.tower(
      [
        {
          y: 0,
          p: [
            [-0.5, -2.6],
            [0.5, -2.6],
            [0.5, -1.6],
            [-0.5, -1.6],
          ],
        },
        {
          y: 2.1,
          p: [
            [-0.2, -2.1],
            [0.2, -2.1],
            [0.2, -1.7],
            [-0.2, -1.7],
          ],
        },
      ],
      EDGE,
      EDGE,
    );
    m.bar(
      [
        [0, 2, -1.9],
        [0, 2.9, -1.6],
        [0, 3.3, -0.4],
      ],
      0.07,
      YELLOW,
      5,
    );
    m.box([0, 2.85, -0.35], [1.8, 1.05, 0.04], paint("#d9dedf", 0.3));
    m.box([0, 2.98, -0.32], [0.6, 0.46, 0.03], paint("#c9523f", 0.2));
    m.box([0, 3.02, -0.31], [0.5, 0.38, 0.03], paint("#d9dedf", 0.3));
    for (const [u, v, w, d] of [
      [0, -0.24, 0.48, 0.03],
      [0, 0.24, 0.48, 0.03],
      [-0.24, 0, 0.03, 0.48],
      [0.24, 0, 0.03, 0.48],
    ])
      m.box([u, 3.04, v], [w, 0.03, d], paint("#dc5a30", 0.2));
  });
}

/** Points of the straight-down picture of the bowl, turned to site metres. */
const bowl = (px: number, py: number): Point => {
  const [a, b] = [(px - 535) * 0.0459, py * 0.0459];
  return [-435 + a * 0.53 + b * 0.85, -516.5 - a * 0.85 + b * 0.53];
};
const MIDDLE: Point = bowl(538, 300);
/** Where rays from the middle of the bowl leave an outline. */
function rays(outline: Point[], n: number): Point[] {
  const [cx, cz] = MIDDLE;
  return Array.from({ length: n }, (_, k) => {
    const t = (k / n) * Math.PI * 2;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    let best = 0;
    outline.forEach(([x, z], i) => {
      const [u, v] = outline[(i + 1) % outline.length];
      const [ax, az, dx, dz] = [x - cx, z - cz, u - x, v - z];
      const det = c * dz - s * dx;
      if (Math.abs(det) < 1e-9) return;
      const far = (ax * dz - az * dx) / det;
      const along = (ax * s - az * c) / det;
      if (along >= 0 && along <= 1 && far > best) best = far;
    });
    return [cx + c * best, cz + s * best];
  });
}
const outlineOf = (flat: number[]): Point[] =>
  Array.from({ length: flat.length / 2 }, (_, i) =>
    bowl(flat[i * 2], flat[i * 2 + 1]),
  );
const LIP = outlineOf([
  250, 180, 262, 120, 300, 70, 350, 40, 400, 24, 540, 20, 700, 24, 760, 28, 800,
  60, 810, 110, 816, 250, 840, 340, 872, 430, 872, 492, 830, 520, 740, 542, 700,
  575, 560, 600, 420, 600, 300, 590, 258, 560, 250, 470,
]);
const FOOT = outlineOf([
  310, 190, 320, 140, 345, 108, 390, 88, 480, 84, 640, 88, 700, 90, 735, 110,
  750, 150, 757, 200, 775, 290, 795, 380, 805, 440, 795, 478, 720, 488, 660,
  505, 600, 540, 470, 536, 400, 556, 330, 545, 312, 500, 310, 420,
]);
const HILL = outlineOf([
  368, 220, 385, 175, 430, 145, 530, 138, 640, 146, 672, 165, 690, 260, 704,
  370, 700, 405, 640, 440, 580, 460, 440, 452, 385, 440, 365, 400,
]);
const HILLTOP = outlineOf([
  420, 210, 440, 185, 500, 178, 632, 196, 655, 330, 640, 390, 575, 418, 440,
  418, 425, 400, 420, 300,
]);
export const BOWL_DECK: Point[] = [
  [-404.6, -520],
  [-404, -517],
  [-407, -512.7],
  [-409.5, -505],
  [-409.5, -500],
  [-411.6, -493],
  [-413.5, -488],
  [-416.5, -486.5],
  [-421, -487.5],
  [-427.6, -491.5],
  [-433, -496],
  [-437.7, -501.5],
  [-441, -505],
  [-438, -510],
  [-433.5, -518],
  [-430.4, -523.5],
  [-430, -527.5],
  [-426, -527.6],
  [-420.5, -527.2],
  [-412, -523.8],
  [-406.5, -521.8],
];

/** Rounded walls between rings with the same number of points. */
function shell(
  m: Model,
  rings: Point[][],
  height: (t: number) => number,
  steps: number,
  finish: Finish,
) {
  const n = rings[0].length;
  m.sheet(
    n,
    steps,
    (u, v) => {
      const k = Math.round(u * n) % n;
      const [a, b] = [rings[0][k], rings[1][k]];
      return [a[0] + (b[0] - a[0]) * v, height(v), a[1] + (b[1] - a[1]) * v];
    },
    finish,
  );
}

const FLOOR = 0.09;
const RIM = 1.05;
export function skateBowl(m: Model, plant: Finish) {
  const n = 56;
  const [deck, lip, foot, hill, top] = [
    BOWL_DECK,
    LIP,
    FOOT,
    HILL,
    HILLTOP,
  ].map((r) => rays(r, n));
  // Out to the paths the deck falls as a gentle hump.
  shell(
    m,
    [lip, deck],
    (t) => 0.1 + (RIM - 0.1) * (0.5 + 0.5 * Math.cos(t * Math.PI)),
    4,
    SMOOTH,
  );
  shell(
    m,
    [foot, lip],
    (t) => FLOOR + (RIM - FLOOR) * (1 - Math.sqrt(1 - t * t)),
    6,
    SMOOTH,
  );
  m.plate({ y: FLOOR, p: foot }, SMOOTH);
  shell(
    m,
    [hill, top],
    (t) => FLOOR + (0.8 * (1 - Math.sqrt(1 - (0.94 * t) ** 2))) / 0.66,
    4,
    SMOOTH,
  );
  m.plate({ y: FLOOR + 0.8, p: top }, SMOOTH);
  // Steel pipe along the lip.
  m.fine = true;
  m.run(
    [...lip, lip[0]].map(([x, z]): Vec => [x, RIM + 0.02, z]),
    [
      [0.07, -0.02],
      [0.07, 0.04],
      [-0.05, 0.04],
      [-0.05, -0.02],
    ],
    EDGE,
  );
  m.fine = false;
  const y = FLOOR + 0.8;
  for (const p of [
    outlineOf([456, 336, 482, 338, 514, 394, 456, 396]),
    outlineOf([628, 312, 658, 344, 592, 392, 580, 386]),
  ]) {
    m.solid(p, y - 0.1, y + 0.32, EDGE, SMOOTH);
    m.solid(
      p.map(([u, v]): Point => {
        const [cx, cz] = [0, 1].map((i) => p.reduce((s, q) => s + q[i] / 4, 0));
        return [cx + (u - cx) * 0.8, cz + (v - cz) * 0.8];
      }),
      y,
      y + 0.75,
      plant,
      plant,
    );
  }
  const from = (a: number, b: number) => bowl(a, b);
  ledge(m, from(444, 272), from(444, 334), 1.4, 0.4, y);
  ledge(m, from(516, 202), from(630, 202), 0.6, 0.4, y);
  ledge(m, from(612, 214), from(622, 243), 1.1, 0.4, y);
  // Ledges and yellow arrows on the two long sides.
  ledge(m, from(242, 278), from(242, 472), 0.6, 0.5, 0.75);
  ledge(m, from(262, 278), from(262, 352), 0.6, 0.25, 0.85);
  ledge(m, from(842, 152), from(890, 405), 1.6, 0.4, 0.5);
  const deckAt = (px: number, py: number): Vec => {
    const p = bowl(px, py);
    const [dx, dz] = [p[0] - MIDDLE[0], p[1] - MIDDLE[1]];
    const k = (Math.round((Math.atan2(dz, dx) / Math.PI / 2) * n) + n) % n;
    const at = (r: Point[]) =>
      Math.hypot(r[k][0] - MIDDLE[0], r[k][1] - MIDDLE[1]);
    const t = Math.min(
      Math.max((Math.hypot(dx, dz) - at(lip)) / (at(deck) - at(lip) || 1), 0),
      1,
    );
    return [
      p[0],
      0.15 + (RIM - 0.1) * (0.5 + 0.5 * Math.cos(t * Math.PI)),
      p[1],
    ];
  };
  const arrow = (a: Point, b: Point, c: Point, wide: number) => {
    for (const [p, q] of [
      [a, b],
      [b, c],
    ])
      m.sheet(
        3,
        1,
        (u, v) =>
          deckAt(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u + v * wide),
        GOLDEN,
      );
  };
  for (let k = 0; k < 5; k++) {
    arrow([134, 346 + k * 46], [190, 388 + k * 46], [236, 340 + k * 46], 24);
    arrow(
      [900 + k * 10, 150 + k * 44],
      [928 + k * 8, 180 + k * 44],
      [958, 205 + k * 44],
      24,
    );
  }
}
const GOLDEN = paint("#eeb02f", 0.3);
