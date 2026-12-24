// Sculptures along Marina Walk, each modelled after photographs of it: letters
// with bulbs, two jellyfish, the blue anchor, pots of glass flowers and others.
import {
  type Finish,
  fabric,
  lamp,
  type Model,
  metal,
  paint,
  stone,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { quads, round } from "./marina-walk-kit";
import { clipped } from "./marina-walk-skin";

type Stroke = [Point, Point];
const curveOf = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  n = 6,
): Stroke[] => {
  const at = (i: number): Point => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  };
  return Array.from({ length: n }, (_, i): Stroke => [at(i), at(i + 1)]);
};
/** Letters as strokes between the middles of their stems, one unit high. */
const FONT: Record<string, { w: number; s: Stroke[] }> = {
  "#": {
    w: 0.75,
    s: [
      [
        [0.12, 0],
        [0.3, 1],
      ],
      [
        [0.42, 0],
        [0.6, 1],
      ],
      [
        [0, 0.32],
        [0.66, 0.32],
      ],
      [
        [0.06, 0.68],
        [0.72, 0.68],
      ],
    ],
  },
  A: {
    w: 0.78,
    s: [
      [
        [0, 0],
        [0.36, 1],
      ],
      [
        [0.42, 1],
        [0.78, 0],
      ],
      [
        [0.14, 0.3],
        [0.64, 0.3],
      ],
    ],
  },
  B: {
    w: 0.6,
    s: [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0, 0.93],
        [0.3, 0.93],
      ],
      [
        [0, 0.52],
        [0.32, 0.52],
      ],
      [
        [0, 0.07],
        [0.32, 0.07],
      ],
      ...curveOf(0.3, 0.72, 0.2, 0.21, 90, -90),
      ...curveOf(0.32, 0.295, 0.24, 0.225, 90, -90),
    ],
  },
  D: {
    w: 0.66,
    s: [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0, 0.93],
        [0.2, 0.93],
      ],
      [
        [0, 0.07],
        [0.2, 0.07],
      ],
      ...curveOf(0.2, 0.5, 0.42, 0.43, 90, -90, 8),
    ],
  },
  E: {
    w: 0.52,
    s: [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0, 0.93],
        [0.52, 0.93],
      ],
      [
        [0, 0.5],
        [0.44, 0.5],
      ],
      [
        [0, 0.07],
        [0.52, 0.07],
      ],
    ],
  },
  F: {
    w: 0.5,
    s: [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0, 0.93],
        [0.5, 0.93],
      ],
      [
        [0, 0.5],
        [0.42, 0.5],
      ],
    ],
  },
  I: {
    w: 0.06,
    s: [
      [
        [0.03, 0],
        [0.03, 1],
      ],
    ],
  },
  M: {
    w: 0.88,
    s: [
      [
        [0.02, 0],
        [0.02, 1],
      ],
      [
        [0.04, 0.96],
        [0.44, 0.2],
      ],
      [
        [0.44, 0.2],
        [0.84, 0.96],
      ],
      [
        [0.86, 0],
        [0.86, 1],
      ],
    ],
  },
  N: {
    w: 0.66,
    s: [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0.02, 0.96],
        [0.64, 0.04],
      ],
      [
        [0.66, 0],
        [0.66, 1],
      ],
    ],
  },
  O: { w: 0.8, s: curveOf(0.4, 0.5, 0.4, 0.43, 0, 360, 14) },
  R: {
    w: 0.62,
    s: [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0, 0.93],
        [0.3, 0.93],
      ],
      [
        [0, 0.46],
        [0.3, 0.46],
      ],
      ...curveOf(0.3, 0.695, 0.24, 0.235, 90, -90),
      [
        [0.26, 0.46],
        [0.6, 0],
      ],
    ],
  },
  S: {
    w: 0.58,
    s: [
      ...curveOf(0.29, 0.715, 0.27, 0.215, 30, 270, 7),
      ...curveOf(0.29, 0.285, 0.27, 0.215, 90, -150, 7),
    ],
  },
  T: {
    w: 0.62,
    s: [
      [
        [0.31, 0],
        [0.31, 1],
      ],
      [
        [0, 0.93],
        [0.62, 0.93],
      ],
    ],
  },
  U: {
    w: 0.64,
    s: [
      [
        [0, 0.3],
        [0, 1],
      ],
      [
        [0.64, 0.3],
        [0.64, 1],
      ],
      ...curveOf(0.32, 0.32, 0.32, 0.25, 180, 360, 7),
    ],
  },
  " ": { w: 0.2, s: [] },
};

/** Block letters that face local +z, their middle at x; returns the width. */
export function letters(
  m: Model,
  text: string,
  [x, y, z]: Vec,
  {
    high,
    deep = 0.25,
    bold = 0.17,
    gap = 0.22,
    face,
    side,
    bulbs,
  }: {
    high: number;
    deep?: number;
    bold?: number;
    gap?: number;
    face: Finish;
    side: Finish;
    bulbs?: Finish;
  },
) {
  const all = [...text].map((c) => FONT[c]);
  const wide =
    all.reduce((sum, { w }) => sum + w + gap + bold, 0) * high - gap * high;
  let at = x - wide / 2 + (bold * high) / 2;
  const front: Vec[] = [];
  const edge: Vec[] = [];
  const h = (bold * high) / 2;
  for (const { w, s } of all) {
    for (const [a, b] of s) {
      const p = [at + a[0] * high, y + a[1] * high];
      const q = [at + b[0] * high, y + b[1] * high];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const [dx, dy] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      const [nx, ny] = [-dy * h, dx * h];
      const e = s.length > 6 ? h * 0.25 : 0;
      const c: Point[] = [
        [p[0] - nx - dx * e, p[1] - ny - dy * e],
        [q[0] - nx + dx * e, q[1] - ny + dy * e],
        [q[0] + nx + dx * e, q[1] + ny + dy * e],
        [p[0] + nx - dx * e, p[1] + ny - dy * e],
      ];
      front.push(...c.map(([u, v]): Vec => [u, v, z + deep / 2]));
      edge.push(...[...c].reverse().map(([u, v]): Vec => [u, v, z - deep / 2]));
      c.forEach(([u, v], i) => {
        const [i2, j2] = c[(i + 1) % 4];
        edge.push(
          [i2, j2, z + deep / 2],
          [u, v, z + deep / 2],
          [u, v, z - deep / 2],
          [i2, j2, z - deep / 2],
        );
      });
      if (!bulbs) continue;
      const n = Math.max(Math.round(l / (0.24 * high)), 1);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        turned(
          m,
          [
            p[0] + (q[0] - p[0]) * t,
            p[1] + (q[1] - p[1]) * t - 0.001,
            z + deep / 2 + 0.03,
          ],
          [
            [0.001, -0.05],
            [0.05, 0],
            [0.001, 0.05],
          ],
          bulbs,
          6,
        );
      }
    }
    at += (w + gap + bold) * high;
  }
  quads(m, front, face);
  quads(m, edge, side);
  return wide;
}

/** A body along a line of circles: middle and radii across and up. */
function body(
  m: Model,
  rings: [x: number, y: number, z: number, rx: number, ry: number][],
  finish: Finish,
  sides = 10,
) {
  m.sheet(
    sides,
    rings.length - 1,
    (u, v) => {
      const [x, y, z, rx, ry] = rings[Math.round(v * (rings.length - 1))];
      const a = u * Math.PI * 2;
      return [x, y + Math.cos(a) * ry, z + Math.sin(a) * rx];
    },
    finish,
    [1, 1],
  );
}

const WHITE = paint("#eceae4", 0.35);
const BULB = lamp("#fff4dc", 1);
const BLUE = { ...lamp("#2fb0f0", 0.9) };
const NAVY = metal("#1c3a8f", 0.35);

/** A dolphin about two metres long that leaps along local x. */
function dolphin(
  m: Model,
  x: number,
  y: number,
  z: number,
  long: number,
  f: Finish,
  turn = 0,
) {
  const k = long / 2;
  m.at(x, y, z, turn, () => {
    body(
      m,
      (
        [
          [-1.05, -0.1, 0.02, 0.02],
          [-0.88, -0.06, 0.05, 0.05],
          [-0.72, 0.04, 0.13, 0.15],
          [-0.4, 0.2, 0.2, 0.22],
          [0, 0.27, 0.2, 0.22],
          [0.4, 0.2, 0.13, 0.15],
          [0.75, 0, 0.06, 0.08],
          [0.95, -0.2, 0.03, 0.05],
        ] as const
      ).map(([a, b, c, d]) => [a * k, b * k, 0, c * k, d * k]),
      f,
    );
    const fin = (c: Vec[]) =>
      quads(
        m,
        c.map(([a, b, d]): Vec => [a * k, b * k, d * k]),
        f,
      );
    fin([
      [-0.05, 0.42, 0],
      [0.22, 0.4, 0],
      [0.36, 0.66, 0],
      [0.3, 0.66, 0],
    ]);
    for (const s of [-1, 1]) {
      fin([
        [-0.45, 0.08, 0.15 * s],
        [-0.2, 0.1, 0.17 * s],
        [-0.12, -0.2, 0.38 * s],
        [-0.2, -0.2, 0.38 * s],
      ]);
      fin([
        [0.9, -0.16, 0],
        [1, -0.24, 0],
        [1.2, -0.34, 0.3 * s],
        [1.08, -0.3, 0.3 * s],
      ]);
    }
  });
}

/** The name in letters of bulbs, with a dolphin and a shell; faces local +z. */
export function marinaSign(m: Model) {
  const concrete = paint("#c9c6bf", 0.35);
  letters(m, "MARINA", [0, 0, 0], {
    high: 1.25,
    deep: 0.34,
    bold: 0.2,
    gap: 0.17,
    face: concrete,
    side: paint("#d9d6cf", 0.3),
    bulbs: BULB,
  });
  letters(m, "#DUBAI", [-0.2, 1.27, -0.05], {
    high: 0.8,
    deep: 0.16,
    bold: 0.19,
    gap: 0.15,
    face: BLUE,
    side: paint("#d7dfe6", 0.3),
  });
  dolphin(m, -3.35, 1.55, -0.1, 2.1, metal("#22366f", 0.2));
  m.bar(
    [
      [-3.3, 0, -0.1],
      [-3.35, 1.5, -0.1],
    ],
    0.05,
    NAVY,
    6,
  );
  // Shell: a spiral of brass strips with blue glass between them.
  const brass = metal("#a8834d", 0.4);
  const glass = fabric("#2d6f8c", 0.5);
  const [cx, cy] = [4.05, 0.98];
  const spiral = (t: number): Point => {
    const a = t * Math.PI * 4.6 + 0.9;
    const r = 0.06 + 0.92 * t ** 1.5;
    return [cx - Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const pts = Array.from(
    { length: 44 },
    (_, i): Vec => [...spiral(i / 43), 0] as Vec,
  );
  m.bar(pts, 0.032, brass, 5);
  m.bar(
    [
      pts[43],
      [cx - 0.75, 2.2, 0],
      [cx - 0.35, 2.36, 0],
      [cx - 0.12, 1.75, 0],
      pts[30],
    ],
    0.032,
    brass,
    5,
  );
  for (let i = 0; i < 12; i++) {
    const t = 0.56 + (i / 12) * 0.44;
    const [a, b] = [spiral(t), spiral(Math.max(t - 0.43, 0.02))];
    m.bar(
      [
        [a[0], a[1], 0],
        [b[0], b[1], 0],
      ],
      0.018,
      brass,
      4,
    );
  }
  const g: Vec[] = [];
  for (let i = 25; i < 43; i++) {
    const back = Math.max(i - 18, 0);
    g.push(pts[i], pts[i + 1], pts[Math.min(back + 1, 43)], pts[back]);
  }
  quads(
    m,
    g.map(([x, y]): Vec => [x, y, -0.02]),
    glass,
  );
}

/** Two jellyfish on trailing arms, violet below and turquoise on top. */
export function jellyfish(m: Model) {
  const shades = [
    "#2f9fb8",
    "#3f94c6",
    "#6d7fd0",
    "#7a55c4",
    "#5b3aa8",
    "#42309a",
  ].map((h) => fabric(h, 0.35));
  const bell = (
    x: number,
    z: number,
    y: number,
    r: number,
    turn: number,
    lean: number,
  ) => {
    m.at(x, 0, z, turn, () => {
      const profile: Point[] = [
        [0.02, 1.2],
        [0.3, 1.16],
        [0.56, 0.98],
        [0.76, 0.66],
        [0.92, 0.36],
        [1.02, 0.14],
        [1, -0.06],
        [0.86, -0.12],
        [0.6, -0.02],
      ];
      for (let i = 1; i < profile.length; i++) {
        const [a, b] = [profile[i - 1], profile[i]];
        m.sheet(
          20,
          1,
          (u, v) => {
            const [q, h] = v ? b : a;
            const t = u * Math.PI * 2;
            const wave = 1 + 0.04 * Math.cos(t * 5) * Math.min(i / 5, 1);
            return [
              Math.cos(t) * q * r * wave,
              y + h * r * 0.86 + Math.cos(t) * q * r * lean,
              Math.sin(t) * q * r * wave,
            ];
          },
          shades[Math.min(Math.floor((i - 1) * 0.85), 5)],
          [1, 1],
        );
      }
      for (let i = 0; i < 14; i++) {
        const t = (i / 14) * Math.PI * 2 + 0.2;
        const far = 1.05 + 0.55 * ((i * 0.37) % 1);
        const [c, s] = [Math.cos(t), Math.sin(t)];
        const path = [
          [0.62, 0],
          [0.68, 0.35],
          [0.74, 0.65],
          [far * 0.85, 0.9],
          [far * 1.15, 1],
        ].map(
          ([q, d]): Vec => [
            c * q * r,
            (y + c * 0.62 * r * lean - 0.1) * (1 - d) + 0.03,
            s * q * r,
          ],
        );
        m.sheet(
          1,
          4,
          (u, v) => {
            const [px, py, pz] = path[Math.round(v * 4)];
            return [px - s * (u - 0.5) * 0.24, py, pz + c * (u - 0.5) * 0.24];
          },
          shades[[1, 5, 2, 4][i % 4]],
          [0.24, 3],
        );
      }
    });
  };
  bell(0, 0, 2.6, 1.72, 0.2, -0.18);
  bell(3.2, 0.35, 2.3, 1.42, 2.9, -0.2);
}

/** Blue anchor of three metres with a golden rope round its shaft. */
export function anchor(m: Model) {
  const blue = metal("#1f3f9e", 0.22);
  const gold = metal("#b99a5b", 0.3);
  const slope = 0.86;
  m.at(0, 0, 0, 0, () => {
    // Shaft from the crown, lying back towards +x.
    const at = (t: number): Vec => [
      -0.7 + t * Math.cos(slope) * 3.5,
      0.62 + t * Math.sin(slope) * 3.3,
      0,
    ];
    m.bar([at(0), at(0.92)], 0.17, blue, 4, 0.12);
    m.bar(
      [
        [at(0.8)[0] - 0.95, at(0.8)[1] + 0.8, 0],
        [at(0.8)[0] + 0.95, at(0.8)[1] - 0.8, 0],
      ],
      0.085,
      blue,
      8,
    );
    for (const s of [-1, 1])
      turned(
        m,
        [at(0.8)[0] - 0.95 * s, at(0.8)[1] + 0.8 * s - 0.17, 0],
        [
          [0.001, 0],
          [0.13, 0.05],
          [0.18, 0.17],
          [0.13, 0.3],
          [0.001, 0.35],
        ],
        blue,
        10,
      );
    const eye = at(1.02);
    m.bar(
      Array.from({ length: 13 }, (_, i): Vec => {
        const a = (i / 12) * Math.PI * 2;
        return [eye[0] + Math.cos(a) * 0.3, eye[1] + Math.sin(a) * 0.3, 0];
      }),
      0.075,
      blue,
      8,
    );
    // Arms: one lies on the ground, the other stands up.
    const arm = (p: Point[], w: number[]) => {
      for (const z of [-0.17, 0.17]) {
        const c: Vec[] = [];
        for (let i = 1; i < p.length; i++) {
          const n = (k: number): Point => {
            const a = p[Math.max(k - 1, 0)];
            const b = p[Math.min(k + 1, p.length - 1)];
            const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
            return [((a[1] - b[1]) / l) * w[k], ((b[0] - a[0]) / l) * w[k]];
          };
          const [e, f] = [n(i - 1), n(i)];
          c.push(
            [p[i - 1][0] - e[0], p[i - 1][1] - e[1], z],
            [p[i][0] - f[0], p[i][1] - f[1], z],
            [p[i][0] + f[0], p[i][1] + f[1], z],
            [p[i - 1][0] + e[0], p[i - 1][1] + e[1], z],
          );
          if (z > 0)
            for (const s of [-1, 1])
              c.push(
                [p[i - 1][0] + e[0] * s, p[i - 1][1] + e[1] * s, -z],
                [p[i][0] + f[0] * s, p[i][1] + f[1] * s, -z],
                [p[i][0] + f[0] * s, p[i][1] + f[1] * s, z],
                [p[i - 1][0] + e[0] * s, p[i - 1][1] + e[1] * s, z],
              );
        }
        quads(m, c, blue);
      }
    };
    arm(
      [
        [-0.7, 0.55],
        [-1.15, 0.9],
        [-1.4, 1.5],
        [-1.38, 2.05],
        [-1.2, 2.95],
      ],
      [0.34, 0.26, 0.2, 0.32, 0.03],
    );
    arm(
      [
        [-0.7, 0.5],
        [-0.1, 0.34],
        [0.5, 0.3],
        [1.1, 0.42],
        [1.75, 0.62],
      ],
      [0.36, 0.22, 0.16, 0.2, 0.04],
    );
    m.box([-0.75, 0, 0], [0.5, 0.5, 0.34], blue);
    // Rope: twisted strands that wind round the shaft.
    const rope: Vec[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const [x, y] = at(0.32 + t * 0.66);
      const a = t * Math.PI * 4.2 + 1;
      const r = 0.3 + 0.12 * Math.sin(t * 9);
      rope.push([
        x + Math.sin(a) * r * 0.76,
        y - Math.sin(a) * r * 0.65,
        Math.cos(a) * r,
      ]);
    }
    rope.unshift(
      [1.75, 0.08, 0.1],
      [1.82, 0.5, 0.2],
      [1.5, 0.95, 0.26],
      [0.9, 1.1, 0.28],
    );
    for (const k of [0, 1, 2])
      m.bar(
        rope.map(([x, y, z], i): Vec => {
          const a = i * 0.9 + (k * Math.PI * 2) / 3;
          return [
            x + Math.cos(a) * 0.055,
            y + Math.sin(a) * 0.055,
            z + Math.sin(a) * 0.05,
          ];
        }),
        0.075,
        gold,
        5,
      );
  });
}

/** Painted pots with flowers of coloured glass in black outlines. */
export function flowerPots(m: Model) {
  const pot = paint("#1d2447", 0.15);
  const rim = [
    paint("#b06aa8", 0.15),
    paint("#1f6f94", 0.15),
    paint("#b06aa8", 0.15),
  ];
  const wire = metal("#26262a");
  const petals = (
    at: Vec,
    r: number,
    n: number,
    hue: string,
    heart: string,
    tilt: number,
  ) => {
    const f = fabric(hue, 0.75);
    const c: Vec[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + tilt;
      const p = (q: number, b: number): Vec => [
        at[0] + Math.cos(a + b) * q * r,
        at[1] + Math.sin(a + b) * q * r,
        at[2] + 0.02 * (i % 2),
      ];
      c.push(p(0.12, 0), p(0.72, -0.38), p(1, 0), p(0.72, 0.38));
      m.bar([p(0.72, -0.38), p(1, 0), p(0.72, 0.38)], 0.009, wire, 3);
    }
    quads(m, c, f);
    m.at(at[0], at[1], at[2] + 0.03, 0, () =>
      round(
        m,
        [0, -0.06, 0],
        [
          [0.02, 0],
          [0.09, 0.06],
          [0.02, 0.12],
        ],
        paint(heart),
        7,
      ),
    );
  };
  const leafAt = (at: Vec, a: number, long: number, hue: string) => {
    const f = fabric(hue, 0.6);
    const p = (q: number, w: number): Vec => [
      at[0] + Math.cos(a) * q * long - Math.sin(a) * w,
      at[1] + Math.sin(a) * q * long + Math.cos(a) * w,
      at[2],
    ];
    quads(m, [p(0, 0), p(0.45, -0.12), p(1, 0), p(0.45, 0.12)], f);
    m.bar(
      [p(0, 0), p(0.45, -0.12), p(1, 0), p(0.45, 0.12), p(0, 0)],
      0.008,
      wire,
      3,
    );
  };
  [-2.1, 0, 2.05].forEach((x, i) => {
    const [w, h] = i === 1 ? [0.62, 1.12] : [0.52, 0.92];
    m.tower(
      [
        {
          y: 0,
          p: [
            [x - w * 0.66, -w * 0.66],
            [x + w * 0.66, -w * 0.66],
            [x + w * 0.66, w * 0.66],
            [x - w * 0.66, w * 0.66],
          ],
        },
        {
          y: h,
          p: [
            [x - w, -w],
            [x + w, -w],
            [x + w, w],
            [x - w, w],
          ],
        },
      ],
      pot,
      paint("#3c4a2c"),
    );
    m.box([x, h - 0.2, 0], [w * 2.12, 0.22, w * 2.12], rim[i]);
    const top = i === 1 ? 3.7 : 2.7;
    m.bar(
      [
        [x, h, 0],
        [x - 0.06, (h + top) / 2, 0],
        [x + 0.08, top - 0.3, 0],
      ],
      0.018,
      wire,
      5,
    );
    for (let k = 0; k < 6; k++)
      leafAt(
        [x, h + 0.15 + (k / 6) * (top - h - 0.5), 0],
        k % 2 ? 0.6 - k * 0.05 : 2.6 + k * 0.05,
        0.62,
        ["#4f7d43", "#7d7a34", "#2f7a4c", "#8f9a3e", "#3f6f3a", "#6f8f3a"][k],
      );
  });
  petals([-2.15, 2.35, 0.05], 0.4, 6, "#e667b4", "#d9c14a", 0.2);
  petals([-2.42, 1.4, 0.05], 0.27, 5, "#e8483f", "#d9c14a", 0.5);
  petals([-0.1, 3.1, 0.05], 0.42, 8, "#f1f0ea", "#8a7a2c", 0);
  petals([0.42, 1.95, 0.05], 0.44, 8, "#4f86b8", "#c9a236", 0.2);
  petals([-0.55, 1.75, 0.05], 0.26, 5, "#dc62b8", "#d9c14a", 0.8);
  petals([2.2, 2.3, 0.05], 0.34, 6, "#b047c4", "#e0b13a", 0.4);
  petals([1.8, 1.75, 0.05], 0.38, 6, "#b550c9", "#e0b13a", 0);
}

/** Leaning ribs of white stone on one foot. */
export function ribsOfStone(m: Model) {
  const white = stone("#dedad2", 0.25);
  const rib = (x: number) => {
    const p: Point[] = [
      [0.95, 0.16],
      [0.1, 0.95],
      [-0.05, 1.35],
      [0.55, 2.05],
      [0.95, 2.05],
    ];
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [nx, ny] = [
        (-(b[1] - a[1]) / l) * 0.16,
        ((b[0] - a[0]) / l) * 0.16,
      ];
      const c: Point[] = [
        [a[0] - nx, a[1] - ny],
        [b[0] - nx, b[1] - ny],
        [b[0] + nx, b[1] + ny],
        [a[0] + nx, a[1] + ny],
      ];
      const z = 0.42 + (i > 2 ? -0.1 : 0.12);
      quads(
        m,
        c.map(([u, v]): Vec => [x + u, v, z]),
        white,
      );
      quads(
        m,
        [...c].reverse().map(([u, v]): Vec => [x + u, v, -z]),
        white,
      );
      quads(
        m,
        c.flatMap(([u, v], k): Vec[] => {
          const [s, t] = c[(k + 1) % 4];
          return [
            [x + s, t, z],
            [x + u, v, z],
            [x + u, v, -z],
            [x + s, t, -z],
          ];
        }),
        white,
      );
    }
  };
  for (const x of [-2, -0.95, 0.1, 1.15]) rib(x);
  m.box([0.1, 0, 0], [4.1, 0.24, 1.1], white);
}

/** White bird with a blue pattern of drops on a pierced plinth. */
export function bird(m: Model) {
  const white = paint("#f0efea", 0.4);
  m.box([0, 0, 0], [1.5, 2.1, 0.9], paint("#b6b8b8", 0.2));
  m.at(0, 2.1, 0, 0, () => {
    for (const z of [-0.09, 0.09])
      m.bar(
        [
          [0.05, 0, z],
          [0, 0.45, z],
        ],
        0.03,
        white,
        5,
      );
    body(
      m,
      [
        [-1.15, 0.32, 0, 0.02, 0.02],
        [-0.8, 0.5, 0, 0.12, 0.1],
        [-0.4, 0.76, 0, 0.27, 0.3],
        [0, 0.98, 0, 0.33, 0.42],
        [0.24, 1.3, 0, 0.27, 0.4],
        [0.42, 1.66, 0, 0.2, 0.26],
        [0.6, 1.86, 0, 0.14, 0.15],
        [0.78, 1.84, 0, 0.05, 0.05],
        [0.96, 1.82, 0, 0.01, 0.01],
      ],
      white,
      12,
    );
    const blue = paint("#2a50a8", 0.3);
    for (let i = 0; i < 26; i++) {
      const [u, v] = [(i * 0.618) % 1, i / 26];
      const x = -0.62 + v * 0.72;
      const y = 0.62 + v * 0.42 + (u - 0.5) * 0.42;
      for (const s of [-1, 1])
        m.box(
          [x, y, s * (0.24 + 0.09 * Math.sin(v * 3))],
          [0.07, 0.035, 0.02],
          blue,
          0.5,
        );
    }
  });
}

/** An arch of golden dolphins between two columns of glass spheres. */
export function dolphinArch(m: Model) {
  const gold = metal("#c9a23a", 0.55);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.1 + (i / 8) * 0.8);
    m.at(Math.cos(a) * 2.15, 2 + Math.sin(a) * 1.7, 0, 0, () =>
      dolphin(m, 0, 0, i % 2 ? 0.08 : -0.08, 0.95, gold, 0),
    );
  }
  m.bar(
    Array.from({ length: 13 }, (_, i): Vec => {
      const a = Math.PI * (i / 12);
      return [Math.cos(a) * 2.15, 1.95 + Math.sin(a) * 1.75, 0];
    }),
    0.03,
    gold,
    5,
  );
  const hues = [
    "#2f58a8",
    "#7fc4d6",
    "#3a4f9c",
    "#a8dbe2",
    "#2f6fb4",
    "#8fd0dc",
  ].map((h) => metal(h, 0.3));
  for (const s of [-1, 1]) {
    let y = 0;
    [0.34, 0.27, 0.3, 0.2, 0.26, 0.19].forEach((r, i) => {
      turned(
        m,
        [s * (2.2 + (i % 2) * 0.12), y, (i % 3) * 0.06],
        [
          [0.001, 0],
          [r * 0.75, r * 0.34],
          [r, r],
          [r * 0.75, r * 1.66],
          [0.001, r * 2],
        ],
        hues[i],
        12,
      );
      y += r * 1.75;
    });
  }
}

/** Lace of turquoise steel in the shape of a shell, taller than a man. */
export function shells(m: Model) {
  const teal = metal("#1fa3ad", 0.35);
  for (const [x, high, turn] of [
    [0, 2.7, 0.3],
    [0.95, 1.3, -0.5],
  ]) {
    m.at(x, 0, 0, turn, () => {
      const edge = (t: number, s: number): Vec => [
        s * high * 0.2 * Math.sin(Math.PI * t ** 0.8) + 0.06 * high * t,
        t * high,
        0.1 * high * Math.sin(Math.PI * t),
      ];
      for (const s of [-1, 1])
        m.bar(
          Array.from({ length: 10 }, (_, i) => edge(i / 9, s)),
          0.045,
          teal,
          5,
        );
      for (let i = 1; i < 9; i++) {
        const [a, b] = [edge(i / 9, -1), edge(Math.min((i + 1) / 9, 1), 1)];
        m.bar(
          [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.06, a[2] + 0.12], b],
          0.035,
          teal,
          4,
        );
        m.bar(
          [edge(i / 9, 1), edge(Math.min((i + 0.7) / 9, 1), -1)],
          0.028,
          teal,
          4,
        );
      }
    });
  }
}

/** Letters of white steel at Dubai Harbour, a metre and a half high. */
export function seaState(m: Model) {
  letters(m, "#SEA STATE OF MIND", [0, 0.12, 0], {
    high: 1.5,
    deep: 0.55,
    bold: 0.2,
    gap: 0.16,
    face: WHITE,
    side: paint("#c9c9c6", 0.2),
  });
  m.box([0, 0, 0], [22.6, 0.12, 1.3], paint("#4a4a4c"));
  m.bar(
    [
      [-3, 0, -5],
      [-3, 15, -5],
    ],
    0.12,
    WHITE,
    8,
    0.06,
  );
}

/** Silvery shrubs clipped to domes, in round tubs that stand in the water. */
export function roundTrees(m: Model, spots: Point[]) {
  const tub = stone("#c9b79c", 0.25);
  const leaves = clipped("#8d9a78", "#d5d8b4");
  for (const [x, z] of spots) {
    turned(
      m,
      [x, -2.4, z],
      [
        [1.35, 0],
        [1.55, 2.25],
        [1.55, 2.4],
        [1.3, 2.4],
        [1.3, 2.2],
        [0, 2.2],
      ],
      tub,
      14,
    );
    m.bar(
      [
        [x, -0.3, z],
        [x, 0.6, z],
      ],
      0.13,
      paint("#6a5442"),
      6,
    );
    turned(
      m,
      [x, 0.25, z],
      [
        [0.2, 0.1],
        [1.45, 0],
        [1.78, 0.35],
        [1.72, 1.1],
        [1.3, 1.85],
        [0.7, 2.25],
        [0, 2.35],
      ],
      leaves,
      16,
    );
  }
}

/** Bronze column under a mirror disc: a screen, sockets and a rail to lean on. */
export function smartColumn(m: Model) {
  const bronze = metal("#4a3a30", 0.25);
  turned(
    m,
    [0, 0, 0],
    [
      [0.5, 0],
      [0.46, 0.3],
      [0.46, 3.1],
      [0.3, 3.2],
      [0.3, 4.3],
    ],
    bronze,
    18,
  );
  turned(
    m,
    [0, 4.3, 0],
    [
      [0.3, 0],
      [2.2, 0.12],
      [2.25, 0.2],
      [0, 0.34],
    ],
    metal("#c9c6c2", 0.3),
    26,
  );
  turned(
    m,
    [0, 3.05, 0],
    [
      [0.48, 0],
      [0.48, 0.1],
    ],
    lamp("#3f8fe0", 0.9),
    18,
  );
  m.box([0, 1, 0.42], [0.62, 1.5, 0.12], lamp("#8fc4e8", 0.6));
  for (let i = 0; i < 14; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / 14) * Math.PI * 2);
    m.bar(
      [
        [Math.cos(a) * 0.78, 0.42, Math.sin(a) * 0.78],
        [Math.cos(b) * 0.78, 0.42, Math.sin(b) * 0.78],
      ],
      0.05,
      metal("#d2d4d4", 0.3),
      5,
    );
  }
}

/** Upright slab of cream metal with a dark screen, as tall as two people. */
export function creamBoard(m: Model) {
  m.box([0, 0, 0], [1.2, 0.35, 0.5], paint("#e2d8b0", 0.3));
  m.box([0, 0.35, 0], [1.05, 2.9, 0.32], paint("#ead9a0", 0.35));
  m.box([0, 0.8, 0.17], [0.8, 2.1, 0.02], lamp("#7ea9b8", 0.5));
}
