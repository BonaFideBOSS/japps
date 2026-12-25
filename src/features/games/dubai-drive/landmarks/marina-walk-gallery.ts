// Sculptures and show pieces on the northern bank of Marina Walk, as they stood
// in 2025: gates of cut steel, a blue palm, a gate of folded facets, letters in
// the hedge, tall display houses. Each looks along local +z.
import {
  type Finish,
  lamp,
  type Model,
  metal,
  paint,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { letters, strokes } from "./marina-walk-art";
import { quads, round } from "./marina-walk-kit";

/** A flat strip along a line in the plane z = 0, `deep` metres from front to back. */
function ribbon(
  m: Model,
  line: Point[],
  wide: number,
  deep: number,
  f: Finish,
  z = 0,
) {
  const side = line.map((_p, i): Point => {
    const [a, b] = [
      line[Math.max(i - 1, 0)],
      line[Math.min(i + 1, line.length - 1)],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const h = wide / 2 / l;
    return [(a[1] - b[1]) * h, (b[0] - a[0]) * h];
  });
  const at = (i: number, e: number, out: number): Vec => [
    line[i][0] + side[i][0] * e,
    line[i][1] + side[i][1] * e,
    z + (out * deep) / 2,
  ];
  const c: Vec[] = [];
  for (let i = 1; i < line.length; i++) {
    const j = i - 1;
    c.push(at(j, -1, 1), at(i, -1, 1), at(i, 1, 1), at(j, 1, 1));
    c.push(at(j, 1, -1), at(i, 1, -1), at(i, -1, -1), at(j, -1, -1));
    c.push(at(j, 1, 1), at(i, 1, 1), at(i, 1, -1), at(j, 1, -1));
    c.push(at(j, -1, -1), at(i, -1, -1), at(i, -1, 1), at(j, -1, 1));
  }
  quads(m, c, f);
}

const inside = ([x, y]: Point, ring: Point[]) => {
  let hit = false;
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax)
      hit = !hit;
  });
  return hit;
};

/** Cut steel as many small leaves that hang together, open between them. */
function lace(m: Model, ring: Point[], step: number, f: Finish, z = 0) {
  const xs = ring.map(([x]) => x);
  const ys = ring.map(([, y]) => y);
  const c: Vec[] = [];
  let roll = 7919;
  const dice = () => {
    roll = (roll * 48271) % 2147483647;
    return roll / 2147483647;
  };
  for (let y = Math.min(...ys); y < Math.max(...ys); y += step)
    for (let x = Math.min(...xs); x < Math.max(...xs); x += step) {
      const p: Point = [
        x + (dice() - 0.5) * step * 0.4,
        y + dice() * step * 0.4,
      ];
      if (!inside(p, ring)) continue;
      const a = dice() * 3.14;
      const [u, v] = [Math.cos(a) * step * 0.66, Math.sin(a) * step * 0.66];
      const k = 0.2 + dice() * 0.16;
      const leaf = [
        [-u, -v],
        [v * k, -u * k],
        [u, v],
        [-v * k, u * k],
      ].map(([s, t]): Vec => [p[0] + s, p[1] + t, z]);
      c.push(...leaf, ...[...leaf].reverse());
    }
  quads(m, c, f);
}

const mirrored = (half: Point[]): Point[] => [
  ...half,
  ...[...half].reverse().map(([x, y]): Point => [-x, y]),
];

const TEAL = metal("#1fb3ba", 0.3);
const GOLD = metal("#c8963a", 0.35);

/** Half of the scalloped outline of a shell, from its foot to its crest. */
const SHELL: Point[] = [
  [1.0, 0],
  [1.04, 0.35],
  [1.45, 0.86],
  [1.65, 1.1],
  [1.62, 1.45],
  [1.42, 1.69],
  [1.55, 2.02],
  [1.45, 2.34],
  [1.16, 2.5],
  [1.01, 2.81],
  [0.7, 2.85],
  [0.39, 2.95],
  [0, 3.03],
];
const MOUTH: Point[] = [
  [0.12, 0],
  [0.32, 0.32],
  [0.86, 0.98],
  [0.82, 1.32],
  [0.6, 1.56],
  [0.36, 1.8],
  [0, 1.95],
];

/** A shell of turquoise lace to walk through, a smaller one with a seat behind. */
export function shellGate(m: Model) {
  const [out, mouth] = [mirrored(SHELL), mirrored(MOUTH)];
  ribbon(m, out, 0.075, 0.26, TEAL);
  ribbon(m, mouth, 0.06, 0.26, TEAL);
  for (const e of [-1, 1]) m.box([e * 0.56, 0, 0], [0.98, 0.045, 0.34], TEAL);
  lace(m, [...out, ...[...mouth].reverse()], 0.155, TEAL);
  // The seat: a golden shell on a fan of lace.
  const fan = Array.from({ length: 15 }, (_, i): Point => {
    const a = -0.35 + (i / 14) * (Math.PI + 0.7);
    const r = 0.74 + (i % 2) * 0.05;
    return [Math.cos(a) * r, 0.95 + Math.sin(a) * r];
  });
  ribbon(m, fan, 0.05, 0.2, TEAL, -0.75);
  lace(m, [...fan, [0, 0.2]], 0.14, TEAL, -0.75);
  const shell = Array.from({ length: 13 }, (_, i): Point => {
    const a = (i / 12) * Math.PI;
    const r = 0.33 + (i % 2) * 0.03;
    return [Math.cos(a) * r, 0.78 + Math.sin(a) * r * 1.1];
  });
  const c: Vec[] = [];
  for (let i = 0; i < 12; i += 2) {
    const v = ([x, y]: Point): Vec => [x, y, -0.62];
    c.push([0, 0.7, -0.6], v(shell[i]), v(shell[i + 1]), v(shell[i + 2]));
  }
  quads(m, c, GOLD);
  m.box([0, 0.5, -0.45], [0.66, 0.09, 0.42], GOLD);
  m.box([0, 0, -0.5], [0.2, 0.5, 0.2], TEAL);
  // The name stands in an arc over the crest.
  const text = "DUBAI MARINA";
  const wide = 0.092;
  [...text].forEach((char, i) => {
    const a = (i - (text.length - 1) / 2) * wide;
    strokes(
      m,
      char,
      [Math.sin(a) * 2.05, 1.12 + Math.cos(a) * 2.02],
      -a,
      0.24,
      GOLD,
    );
  });
}

/** Two pointed arches of sky-blue lace behind each other, a golden stool below. */
export function blueArches(m: Model) {
  const blue = metal("#1f9fdc", 0.35);
  const arch = (w: number, h: number): Point[] => {
    const half = Array.from({ length: 7 }, (_, i): Point => {
      const t = i / 6;
      return [w * (1 - t ** 2.2), h * (0.62 + 0.38 * t ** 0.85)];
    });
    return mirrored([[w * 0.92, 0], [w, h * 0.35], ...half]);
  };
  for (const [w, h, z] of [
    [0.62, 3.4, -0.55],
    [0.56, 2.4, 0.5],
  ]) {
    const [out, inner] = [arch(w, h), arch(w - 0.24, h - 0.36)];
    ribbon(m, out, 0.06, 0.3, blue, z);
    ribbon(m, inner, 0.045, 0.3, blue, z);
    lace(m, [...out, ...[...inner].reverse()], 0.125, blue, z);
  }
  round(
    m,
    [0, 0, 0],
    [
      [0.16, 0],
      [0.1, 0.3],
      [0.26, 0.42],
      [0.27, 0.5],
      [0.001, 0.52],
    ],
    GOLD,
    14,
  );
}

/** A palm of cobalt-blue steel with a bent trunk and nine toothed leaves. */
export function bluePalm(m: Model) {
  const trunk = metal("#1736c4", 0.2);
  const leaf = metal("#173a8c", 0.15);
  m.box([0.1, 0, 0], [1.1, 0.03, 1.1], trunk);
  m.bar(
    [
      [0.12, 0, 0],
      [0.18, 0.8, 0],
      [0.12, 1.7, 0],
      [-0.1, 2.7, 0],
      [-0.42, 3.6, 0],
      [-0.7, 4.15, 0],
    ],
    0.31,
    trunk,
    12,
    0.16,
  );
  const top: Vec = [-0.7, 4.15, 0];
  const c: Vec[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    const rise = i % 2 ? 0.55 : 0.3;
    const at = (t: number, side: number, drop = 0): Vec => {
      const r = t * 2;
      return [
        top[0] + ca * r - sa * side,
        top[1] + rise * Math.sin(t * 2.4) - t * t * 0.75 - drop,
        top[2] + sa * r + ca * side,
      ];
    };
    m.bar([at(0, 0), at(0.35, 0), at(0.7, 0), at(1, 0)], 0.035, leaf, 5, 0.012);
    for (let k = 1; k < 12; k++) {
      const t = k / 12;
      const long = 0.42 * Math.sin(Math.PI * (0.12 + 0.8 * t));
      for (const e of [-1, 1]) {
        const q = [
          at(t, 0),
          at(t + 0.055, 0),
          at(t + 0.14, long * e, 0.1),
          at(t + 0.11, long * e, 0.1),
        ];
        c.push(...q, ...[...q].reverse());
      }
    }
  }
  quads(m, c, leaf);
}

/** Folded facets of pale stone that make two arches. */
export function facets(m: Model) {
  const pale = paint("#ddd3bf", 0.25);
  const line: [number, number, number][] = [
    [-1.2, 0, 0.35],
    [-1.05, 0.75, 0.5],
    [-1.15, 1.4, 0.4],
    [-0.75, 2, 0.45],
    [-0.1, 1.75, 0.55],
    [0.45, 1.95, 0.4],
    [1, 1.5, 0.5],
    [1.05, 0.7, 0.42],
    [1.25, 0, 0.35],
  ];
  const inner: [number, number, number][] = [
    [-0.78, 0, 0.35],
    [-0.62, 0.7, 0.3],
    [-0.7, 1.15, 0.36],
    [-0.45, 1.45, 0.3],
    [-0.02, 1.1, 0.36],
    [0.42, 1.35, 0.3],
    [0.62, 1.05, 0.36],
    [0.66, 0.6, 0.3],
    [0.8, 0, 0.35],
  ];
  const c: Vec[] = [];
  for (let i = 1; i < line.length; i++) {
    const [a, b, d, e] = [line[i - 1], line[i], inner[i], inner[i - 1]];
    const at = ([x, y, z]: number[], k: number): Vec => [x, y, z * k];
    c.push(at(a, 1), at(e, 1), at(d, 1), at(b, 1));
    c.push(at(b, -1), at(d, -1), at(e, -1), at(a, -1));
    c.push(at(a, -1), at(a, 1), at(b, 1), at(b, -1));
    c.push(at(e, 1), at(e, -1), at(d, -1), at(d, 1));
  }
  quads(m, c, pale);
  // The leg between the arches.
  const leg: Vec[] = [
    [-0.24, 0, 0.3],
    [0.2, 0, 0.36],
    [0.14, 1.25, 0.3],
    [-0.2, 1.3, 0.36],
  ];
  const back = leg.map(([x, y, z]): Vec => [x, y, -z]);
  quads(
    m,
    [
      ...leg,
      ...[...back].reverse(),
      leg[3],
      back[3],
      back[0],
      leg[0],
      leg[1],
      back[1],
      back[2],
      leg[2],
    ],
    pale,
  );
}

/** A white gull with blue feathers, half a metre from beak to tail. */
function gull(m: Model, y: number) {
  const white = paint("#eef0ee", 0.3);
  const blue = paint("#2f66b0", 0.25);
  m.at(0, y, 0, 0.6, () => {
    m.sheet(
      8,
      6,
      (u, v) => {
        const r = [0.01, 0.07, 0.1, 0.1, 0.08, 0.045, 0.01][Math.round(v * 6)];
        const a = u * Math.PI * 2;
        return [
          -0.26 + v * 0.5,
          0.2 + v * 0.06 + Math.sin(a) * r,
          Math.cos(a) * r,
        ];
      },
      white,
      [1, 1],
    );
    turned(
      m,
      [0.24, 0.27, 0],
      [
        [0.001, 0],
        [0.06, 0.04],
        [0.065, 0.09],
        [0.001, 0.14],
      ],
      white,
      8,
    );
    m.bar(
      [
        [0.29, 0.34, 0],
        [0.4, 0.32, 0],
      ],
      0.018,
      paint("#d99a2a", 0.2),
      5,
      0.004,
    );
    for (const e of [-1, 1]) {
      m.box([-0.08, 0.2, e * 0.095], [0.3, 0.08, 0.02], blue);
      m.bar(
        [
          [0, 0, e * 0.04],
          [0, 0.14, e * 0.04],
        ],
        0.01,
        paint("#d99a2a", 0.2),
        4,
      );
    }
  });
}

/** Slim column of brushed steel that carries a gull. */
export function gullColumn(m: Model) {
  m.box([0, 0, 0], [0.7, 0.06, 0.7], metal("#8d9194"));
  m.box([0, 0.06, 0], [0.5, 3.24, 0.5], metal("#b3b7b6", 0.25));
  gull(m, 3.3);
}

/** Black-brown display with round sides, a rail to lean on, a gull on top. */
export function darkDisplay(m: Model) {
  const shell = metal("#33291f", 0.25);
  const ring: Point[] = [];
  for (const e of [1, -1])
    for (let i = 0; i <= 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * Math.PI;
      ring.push([e * (0.25 + Math.cos(a) * 0.23), e * Math.sin(a) * 0.25]);
    }
  m.solid(ring, 0, 2.9, shell, shell);
  for (const e of [-1, 1]) {
    m.box([0, 0.75, e * 0.256], [0.52, 1.85, 0.012], lamp("#26343c", 0.5));
    for (let i = 0; i < 5; i++)
      m.box(
        [0, 2.2 - i * 0.24, e * 0.266],
        [0.34 - (i % 2) * 0.1, 0.05, 0.006],
        lamp("#e9edf0", 0.8),
      );
  }
  const bow = Array.from({ length: 13 }, (_, i): Vec => {
    const a = (i / 12) * Math.PI * 2;
    return [Math.cos(a) * 0.86, 0.42, Math.sin(a) * 0.62];
  });
  m.bar(bow, 0.045, metal("#c9cccb", 0.3), 7);
  for (let i = 0; i < 12; i += 3)
    m.bar(
      [
        [bow[i][0], 0, bow[i][2]],
        [bow[i][0], 0.42, bow[i][2]],
      ],
      0.03,
      metal("#c9cccb", 0.3),
      6,
    );
  gull(m, 2.9);
}

/** House of pale yellow metal, four metres long, with a glass case in it. */
export function displayHouse(m: Model) {
  const cream = paint("#efe3b4", 0.3);
  const flute = paint("#dccf9c", 0.25);
  m.box([0, 0, 0], [1.3, 0.16, 4.2], cream);
  m.box([0, 0.16, 0], [1.16, 0.16, 4.05], cream);
  m.box([0, 0.32, 0], [0.92, 1.35, 3.8], cream);
  m.box([0, 3.25, 0], [1.02, 0.2, 3.95], cream);
  for (const e of [-1, 1]) {
    // Fluted ends with a round sign of knots.
    m.box([0, 0.32, e * 1.72], [0.94, 2.93, 0.46], cream);
    for (let i = 0; i < 5; i++)
      m.box([-0.32 + i * 0.16, 0.5, e * 1.955], [0.07, 2.55, 0.02], flute);
    round(
      m,
      [0, 1.5, e * 1.96],
      [
        [0.2, -0.02],
        [0.2, 0.02],
      ],
      flute,
      16,
    );
    for (const s of [-1, 1]) {
      m.box([s * 0.478, 0.62, e * 0.8], [0.012, 0.4, 0.4], paint("#8f8b7d"));
    }
  }
  const glass = metal("#7fa6ad", 0.15);
  for (const e of [-1, 1])
    m.box([e * 0.42, 1.67, 0], [0.03, 1.58, 2.98], glass);
  m.box([0, 1.67, 0], [0.7, 0.04, 2.9], paint("#cfc59c", 0.3));
  // The model of a tower and its neighbours behind the glass.
  for (const [z, h, w] of [
    [-0.9, 0.7, 0.3],
    [-0.4, 1.05, 0.26],
    [0.15, 0.8, 0.34],
    [0.7, 1.2, 0.24],
  ])
    m.box([0, 1.7, z], [w, h, w], paint("#f2f0e6", 0.5));
}

/** Tall gate of thin golden rods. */
export function goldenGate(m: Model) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    if (Math.abs(s) < 0.3 && c > 0) continue;
    m.bar(
      [
        [c * 1.1, 0, s * 0.9],
        [c * 1.25, 1.6, s * 1.02],
        [c * 0.95, 2.8, s * 0.78],
        [c * 0.12, 3.5, s * 0.1],
      ],
      0.018,
      GOLD,
      5,
    );
  }
  for (const [y, r] of [
    [0.03, 1.1],
    [1.6, 1.25],
    [2.8, 0.95],
  ])
    m.bar(
      Array.from({ length: 25 }, (_, i): Vec => {
        const a = 0.35 + (i / 24) * (Math.PI * 2 - 0.7);
        return [Math.cos(a) * r, y, Math.sin(a) * r * 0.82];
      }),
      0.02,
      GOLD,
      5,
    );
}

/** The city's name in blocks of pale concrete, a metre high. */
export const hedgeLetters = (m: Model) =>
  letters(m, "DUBAI", [0, 0.25, 0], {
    high: 1,
    deep: 0.35,
    bold: 0.24,
    gap: 0.12,
    face: paint("#dcd8cd", 0.4),
    side: paint("#cbc7bc", 0.3),
  });

/** White board with three signs that forbid climbing. */
export function climbBoard(m: Model) {
  m.box([0, 0, 0], [0.42, 1.2, 0.03], paint("#f0efec", 0.25));
  for (let i = 0; i < 3; i++)
    for (const e of [-1, 1]) {
      const y = 0.42 + i * 0.27;
      m.box([0, y - 0.09, e * 0.018], [0.18, 0.18, 0.004], paint("#1d1d1f"));
      m.box(
        [0, y - 0.07, e * 0.021],
        [0.025, 0.14, 0.004],
        paint("#f0efec"),
        0,
        0.8,
      );
    }
}
