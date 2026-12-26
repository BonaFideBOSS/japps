// Ski Dubai: a hall of ribbed steel beside the Kempinski that turns the corner
// of the mall and climbs, as a silver tube with a dark belt round its belly,
// to a blunt end 82 m above the car park. Plan as mapped, heights measured on
// photographs with solved cameras (MOE-017, 020, 034, 043, 047, 061).
import {
  type Finish,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  panels,
  type Vec,
  weave,
} from "./coat";
import { Front, type Lights, part, plot, TAN } from "./emirates-mall-kit";
import type { Point } from "./kit";

type Mark = [number, number, number];

/** The belt along the widest part of the tube: x, z and height. */
const BELT: Mark[] = [
  [-233, 112, 33],
  [-234, 138, 33.6],
  [-222, 156, 36],
  [-196, 164.5, 39],
  [-170, 161, 40.4],
  [-153.5, 150, 40.4],
  [-57.4, 135.2, 67],
  [-54.6, 121, 67.7],
  [-53.6, 109.6, 67.9],
  [-55.5, 90, 67.8],
  [-60, 74, 67.4],
  [-64.6, 65.2, 67],
  [-172, 79.5, 40.4],
];
/** The tube leaves the head here, and reaches its blunt end. */
const [KINK, TIP, BACK] = [5, 6, 11];
/** Metres inwards from the belt and up, over the shoulder to the roof. */
const SHOULDER: Point[] = [
  [0.75, 0.4],
  [0.35, 0.7],
  [0.05, 1.8],
  [0.4, 3.4],
  [1.6, 5],
  [3.7, 6.4],
  [7.2, 7.2],
];
/** The same under the belt, down to the flat underside. */
const BELLY: Point[] = [
  [12, -11],
  [8.8, -10.8],
  [4.8, -9.7],
  [2, -7.7],
  [0.5, -5.1],
  [0, -2.4],
  [0.3, -0.9],
  [0.75, -0.5],
];
const EDGE = SHOULDER[SHOULDER.length - 1];

/** How far a corner moves for each metre that the outline shrinks. */
const INWARD = BELT.map((b, i): Point => {
  const side = (p: Mark, q: Mark): Point => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[1] - p[1]) / l, (p[0] - q[0]) / l];
  };
  const [a, c] = [BELT[i - 1], BELT[i + 1]];
  const n = a ? side(a, b) : side(b, c);
  const m = c ? side(b, c) : n;
  const k = 1 / Math.max(1 + n[0] * m[0] + n[1] * m[1], 0.4);
  return [(n[0] + m[0]) * k, (n[1] + m[1]) * k];
});
const inset = (i: number, [d, up]: Point): Vec => [
  BELT[i][0] + INWARD[i][0] * d,
  BELT[i][2] + up,
  BELT[i][1] + INWARD[i][1] * d,
];
const mix = (a: Vec, b: Vec, t: number): Vec => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Skins the tube along its belt, crisp at the corners, smooth over the rib. */
function skin(m: Model, profile: Point[], finish: Finish) {
  let girth = 0;
  for (let k = 1; k < profile.length; k++)
    girth += Math.hypot(
      profile[k][0] - profile[k - 1][0],
      profile[k][1] - profile[k - 1][1],
    );
  for (let i = 1; i < BELT.length; i++) {
    const long = Math.hypot(
      BELT[i][0] - BELT[i - 1][0],
      BELT[i][1] - BELT[i - 1][1],
    );
    m.sheet(
      1,
      profile.length - 1,
      (u, v) => {
        const q = profile[Math.round(v * (profile.length - 1))];
        return mix(inset(i - 1, q), inset(i, q), u);
      },
      finish,
      [long, girth],
    );
  }
}

/** Roof edges on both sides, and how much the roof swells between them. */
const at = (x: number, y: number, z: number): Vec => [x, y, z];
const ROOF: [Vec, Vec, number][] = [
  [at(-326, 20, -8.3), at(-285, 26.5, -46), 1],
  [at(-314, 20, 8.7), at(-248, 27.5, -40.5), 3],
  [at(-293.5, 20, 37.9), at(-224, 31, -8), 4],
  [at(-282, 26, 54), at(-212, 33, 9), 4],
  [at(-271.5, 32.5, 69), at(-203.8, 35, 19.4), 3.6],
  [at(-252, 35, 77.5), at(-202.8, 38, 40.8), 3],
  [at(-238, 38, 99), at(-190, 40.5, 60), 2.6],
  [inset(0, EDGE), at(-179.3, 42, 74.8), 2.2],
  [inset(1, EDGE), at(-176, 43, 77.5), 1.8],
  [inset(2, EDGE), at(-174.5, 44, 79), 1.6],
  [inset(3, EDGE), at(-173, 45.4, 81), 1.6],
  [inset(4, EDGE), at(-172, 46.8, 84), 1.6],
  [inset(KINK, EDGE), inset(12, EDGE), 1.8],
  [inset(TIP, EDGE), inset(BACK, EDGE), 8.4],
];

function roofs(m: Model) {
  const finish = panels("#969da1", 12.7, 0.85);
  const over = ([a, b, rise]: (typeof ROOF)[number], v: number): Vec => {
    const p = mix(a, b, v);
    p[1] += rise * 4 * v * (1 - v);
    return p;
  };
  const across = 10;
  for (let k = 1; k < ROOF.length; k++) {
    const last = k === ROOF.length - 1;
    const long = Math.hypot(
      ...[0, 2].map((c) => ROOF[k][0][c] - ROOF[k - 1][0][c]),
    );
    m.sheet(
      last ? 6 : 2,
      across,
      (u, v) => {
        // The arch grows out of the kink and is full well before the top.
        const [p, q] = [over(ROOF[k - 1], v), over(ROOF[k], v)];
        const s = mix(p, q, u);
        if (last) s[1] += 1.6 * Math.sin(u * Math.PI) * 4 * v * (1 - v);
        return s;
      },
      finish,
      [Math.max(long, 8), 70],
    );
  }
  // Blunt upper end: a plain wall under the arch, set back from the shoulder.
  const tip = ROOF[ROOF.length - 1];
  const grey = panels("#8f9698", 3.4, 12.7);
  m.sheet(
    across,
    1,
    (u, v) => {
      const p = over(tip, u);
      return [p[0], v ? p[1] : mix(tip[0], tip[1], u)[1] - 0.6, p[2]];
    },
    grey,
  );
  const ledge: Vec[] = [];
  for (let i = TIP; i <= BACK; i++) ledge.push(inset(i, EDGE));
  for (let i = 2; i < ledge.length; i++)
    m.sheet(
      1,
      1,
      (u, v) => (v ? mix(ledge[i - 1], ledge[i], u) : ledge[0]),
      finish,
    );
  // Mast on the top.
  m.bar(
    [
      [-62, 76, 100],
      [-62, 89.5, 100],
    ],
    0.16,
    metal("#d8dadb"),
    6,
    0.08,
  );
}

function walls(m: Model) {
  const ribs = panels("#b4babc", 6, 1.05);
  const wall = (line: Vec[], foot: number) => {
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
      m.sheet(
        1,
        1,
        (u, v) => {
          const p = mix(a, b, u);
          return v ? p : [p[0], foot, p[2]];
        },
        ribs,
        [long, 14],
      );
    }
  };
  const outer = ROOF.slice(0, 7).map(([a]) => a);
  wall([...outer, mix(inset(0, EDGE), inset(0, [9, 5]), 1)], 12);
  wall([at(-248, 27.5, -40.5), at(-285, 26.5, -46), at(-326, 20, -8.3)], 12);
  wall(
    [
      ...ROOF.slice(1, 8)
        .map(([, b]) => b)
        .reverse(),
    ],
    18,
  );
  // The rounded nose of the tube where it comes out of the hall.
  const nose = [...BELLY, ...SHOULDER].map((q) => inset(0, q));
  const heart = inset(0, [9, -2]);
  for (let i = 1; i < nose.length; i++)
    m.sheet(
      1,
      1,
      (u, v) => (v ? mix(nose[i - 1], nose[i], u) : heart),
      panels("#989fa3", 1.8, 12.5),
    );
}

function underside(m: Model) {
  const low = BELLY[0];
  const web = weave("#6d7274", "#141618", 3.2);
  const inner = (k: number) => {
    const [, b] = ROOF[k];
    return at(b[0], b[1] - 18, b[2]);
  };
  // Trusses under the head and all along the climbing part.
  for (let i = 1; i <= KINK; i++)
    m.sheet(
      1,
      1,
      (u, v) =>
        v
          ? mix(inner(6 + i), inner(7 + i), u)
          : mix(inset(i - 1, low), inset(i, low), u),
      web,
      [24, 60],
    );
  m.sheet(
    8,
    1,
    (u, v) =>
      v
        ? mix(inset(12, low), inset(BACK, low), u)
        : mix(inset(KINK, low), inset(TIP, low), u),
    web,
    [96, 46],
  );
  m.fine = true;
  const steel = metal("#7c8184");
  for (let i = 0; i <= 12; i++) {
    const u = i / 12.4;
    const a = mix(inset(KINK, low), inset(TIP, low), u);
    const b = mix(inset(12, low), inset(BACK, low), u);
    const n = 8;
    const foot = (k: number): Vec => {
      const p = mix(a, b, k / n);
      return [p[0], p[1] - 2.2, p[2]];
    };
    m.bar([foot(0.4), foot(n - 0.4)], 0.26, steel, 4);
    for (let k = 0; k < n; k++) {
      const top = mix(a, b, (k + 0.5) / n);
      m.bar([foot(Math.max(k, 0.4)), top], 0.16, steel, 3);
      m.bar([top, foot(Math.min(k + 1, n - 0.4))], 0.16, steel, 3);
    }
  }
  m.fine = false;
}

function legs(m: Model) {
  const white = paint("#dedcd4", 0.5);
  const steel = panels("#9da2a3", 3.2, 9.5);
  const turn = 0.154;
  // A deep beam under the end rests on two tall legs.
  const beam: Point[] = [];
  const add = (i: number, d: number, t = 0) => {
    const p = inset(i, [d, 0]);
    beam.push([p[0] - t * 0.988, p[2] + t * 0.153]);
  };
  add(TIP, 5.4, 25);
  for (let i = TIP; i <= BACK; i++) add(i, 5.4);
  add(BACK, 5.4, 25);
  m.tower(
    [
      { y: 49.6, p: beam },
      { y: 58.6, p: beam },
    ],
    steel,
    null,
  );
  m.plate({ y: 49.6, p: beam }, paint("#6f7475"));
  for (const z of [127.5, 78]) m.box([-79.5, 13, z], [8.2, 37, 7], white, turn);
  const row: Point[] = [
    [-145, 145],
    [-147, 127],
    [-149.5, 107],
    [-152, 89],
  ];
  for (const [x, z] of row) m.box([x, 13, z], [3.2, 18.4, 3.2], white, turn);
  for (const [x, z] of [
    [-163, 150],
    [-161, 130],
    [-160, 108],
  ])
    m.bar(
      [
        [x, 13, z],
        [x, 30.5, z],
      ],
      0.55,
      paint("#a9a89f", 0.3),
      8,
    );
  m.fine = true;
  for (let i = 1; i < row.length; i++)
    for (const [a, b] of [
      [14, 30],
      [30, 14],
    ])
      m.bar(
        [
          [row[i - 1][0], a, row[i - 1][1]],
          [row[i][0], b, row[i][1]],
        ],
        0.42,
        metal("#8b9092"),
        6,
      );
  m.fine = false;
}

/** The dark ground floors under the head, with small sandy blocks before them. */
function foot(m: Model) {
  const dark = louvres("#3d4144", 5, 1.1, 0.4);
  const plain = panels("#8f928b", 3, 3.6);
  m.solid(
    [
      [-229, 113],
      [-229, 134],
      [-218, 149],
      [-198, 156],
      [-198, 112],
    ],
    14,
    27.5,
    dark,
    paint("#54585a"),
  );
  m.solid(
    [
      [-198, 157],
      [-172, 153],
      [-172, 104],
      [-198, 108],
    ],
    14,
    30.5,
    plain,
    paint("#6b6f6d"),
  );
  for (const [x, z, w, d, h] of [
    [-202, 161, 11, 9, 28.4],
    [-213, 158, 11, 9, 22.4],
  ]) {
    m.solid(plot([x, z], w, d, 0.09), 14, h, TAN, TAN);
    const f = new Front(
      m,
      [x - w / 2, z + d / 2 + 0.5],
      [x + w / 2, z + d / 2 - 0.5],
    );
    for (let y = 17.4; y < h - 4; y += 5.6)
      f.pane(paint("#2d2c2a"), {
        mid: w / 2,
        half: 1.9,
        sill: y,
        spring: y + 1.9,
        d: 0.12,
        steps: 8,
      });
    f.done();
  }
}

export const [SKI] = [
  part("Ski Dubai", [-150, 60], 4.5, 900, (m: Model, lights: Lights) => {
    const steel = panels("#a3a9ac", 1.5, 12.6);
    skin(m, SHOULDER, steel);
    skin(m, BELLY, panels("#979ea1", 1.5, 12.6));
    roofs(m);
    walls(m);
    underside(m);
    legs(m);
    foot(m);
    // The belt: a dark slot by day, a blue line after sunset.
    const line = (up: number) =>
      BELT.map((_, i) => inset(i, [up > 0 ? 0.75 : 0.75, up]));
    lights.strip(line(-0.5), line(0.4), "#4f8dff", "#3b4145");
    for (const i of [TIP, BACK])
      m.box(inset(i, [6, 7.4]), [0.7, 0.7, 0.7], lamp("#ff3b2a", 1));
    return undefined;
  }),
];
