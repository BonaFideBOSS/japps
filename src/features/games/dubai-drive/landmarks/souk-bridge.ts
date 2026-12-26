// The bridge of Souk Al Bahar between two basins of Burj Lake: a broad deck
// under two pairs of gate towers with a timber vault between them, and one step
// lower, beside it, a second deck with a round place to watch the fountain.
import { lamp, type Model, paint, paved, stone, type Vec, weave } from "./coat";
import type { Point } from "./kit";
import {
  flat,
  groundAt,
  pierced,
  plane,
  quads,
  row,
  shine,
  thread,
} from "./lake-kit";
import { walkSkin } from "./marina-walk-skin";
import { plaster } from "./old-skin";
import { balustrade, GRANITE, pillar, side, vault } from "./souk-bridge-parts";
import { pool, Street } from "./street-kit";
import { type LetterLook, letters } from "./street-signs";

/** Where the model stands and how it is turned: x runs towards the mall. */
export const BRIDGE_AT: Point = [296, 196];
const TURN = 0.874;
/** Heights above the zero of the map. */
const LOW = 2.4;
const HIGH = 4.35;
const PLAZA = 2.75;

/** Rough yellow plaster of the gates and of the walls under the decks. */
const YELLOW = plaster("#dfc282", { rough: 0.7, glow: 0.4 });
const FRAME = paint("#e6d2a0", 0.7);
const SLABS = paved("#bd8f6c", 0.95, 0.6, 0.5);
/** Thin pale blue lines of mosaic. */
const LINES = paint("#86c4d8", 0.4);
const PEBBLES = stone("#a89c92", 0.45);
const MOSAIC = weave("#e6edf2", "#3473b4", 0.1, 0.3);
const CARVED = weave("#a8927d", "#7f6b5b", 0.24, 0.35);
const LATTICE = weave("#4b4037", "#17110d", 0.2, 0.2);

/** Top of the main deck: a ramp from the square, a few steps at the mall. */
const deck = (x: number) =>
  x < -20 ? HIGH - (Math.min(-20 - x, 16.4) / 16.4) * (HIGH - PLAZA) : HIGH;
const STEPS: Point = [28.4, 33.4];
const GATES = [-14, 2.4];
const SIDES = [-2.3, 6.1];
/** The two decks: main one between z -4.7 and 8.2, the low one beyond. */
const [NEAR, SPLIT] = [8.2, -4.7];
const OUTER: Point[] = [
  [-29, -9],
  [-18, -9],
  [-18, -13.6],
  [17, -13.6],
  [17, -8.7],
  [33.6, -8.7],
];

type Place = (u: number, v: number) => Vec;

function pointed(half: number, spring: number, tip: number, foot: number) {
  const n = 6;
  const right = Array.from({ length: n + 1 }, (_, k): Point => {
    const [u, v] = side(half, tip - spring, k / n);
    return [u, spring + v];
  });
  return [
    [half, foot] as Point,
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([u, v]): Point => [-u, v]),
    [-half, foot] as Point,
  ];
}

/** Carved field with a latticed window on one face of a tower. */
function niche(m: Model, at: (d: number) => Place, wide: number) {
  const [y0, y1] = [4.3, 7.75];
  const half = wide / 2;
  const box: Point[] = [
    [-half, y0],
    [half, y0],
    [half, y1],
    [-half, y1],
  ];
  const lay = (list: Point[], d: number, finish: typeof CARVED) =>
    flat(
      m,
      list.map(([u, v]) => at(d)(u, v)),
      finish,
    );
  const big = box.map(
    ([u, v]): Point => [u * 1.09, v > 6 ? v + 0.15 : v - 0.15],
  );
  lay(big, 0.05, FRAME);
  lay(box, 0.075, CARVED);
  lay(pointed(half * 0.66, 5.7, 7.5, y0 + 0.1), 0.1, FRAME);
  lay(pointed(half * 0.5, 5.6, 7.1, y0 + 0.3), 0.14, LATTICE);
  // By night warm light stands behind the lattice.
  const [u, v0, v1] = [half * 0.44, y0 + 0.4, 6.3];
  shine(
    m,
    [at(0.15)(-u, v0), at(0.15)(u, v0), at(0.15)(u, v1), at(0.15)(-u, v1)],
    "#ffbe55",
    0.5,
  );
}

function tower(m: Street, x: number, z: number) {
  const [w, d, open] = [4.3, 4.7, 3.5];
  const y = HIGH;
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const [u, v] = [x + i * (w / 2 - 0.5), z + j * (d / 2 - 0.5)];
      m.box([u, y - 0.4, v], [1, open + 0.4, 1], YELLOW);
      m.box([u, y, v], [1.08, 0.25, 1.08], GRANITE);
      pool(m, [u, y, v], 4, "#ffd9a0", 0.5);
      m.fine = true;
      m.box([u - i * 0.25, y + open - 0.35, v], [1.5, 0.35, 0.8], YELLOW);
      m.box([u, y + open - 0.35, v - j * 0.25], [0.8, 0.35, 1.5], YELLOW);
      // Half round lamps of pierced metal on the outside.
      if (i * Math.sign(x + 6) > 0)
        m.bar(
          [
            [u + i * 0.52, y + 2.2, v],
            [u + i * 0.52, y + 3.4, v],
          ],
          0.24,
          lamp("#b9a47c", 0.75),
          8,
        );
      m.fine = false;
    }
  m.box([x, y + open, z], [w, 9.2 - open, d], YELLOW);
  m.box([x, y + 8.75, z], [w + 0.5, 0.25, d + 0.5], YELLOW);
  m.box([x, y + 9, z], [w + 0.95, 0.35, d + 0.95], YELLOW);
  // Walking up to a pair of gates one reads English left and Arabic right.
  const out = x > -6 ? 1 : -1;
  const arabic = z * out < 0;
  const [big, small] = arabic
    ? ["دبي مول", "سوق البحار"]
    : ["DUBAI MALL", "SOUK AL BAHAR"];
  const put = (words: string, h: number, look: LetterLook) =>
    letters(
      m,
      words,
      [x + out * (w / 2 + 0.02), y + h, z],
      (out * Math.PI) / 2,
      {
        color: "#5a4630",
        light: "back",
        glow: "#cfe2ff",
        deep: 0.05,
        ...look,
      },
    );
  put(
    big,
    8.52,
    arabic ? { high: 0.46, weight: 600 } : { high: 0.3, wide: 2.5 },
  );
  put(small, 8.12, arabic ? { high: 0.3 } : { high: 0.2, wide: 2 });
  for (const s of [-1, 1]) {
    niche(m, (o) => (u, v) => [x + s * (w / 2 + o), y + v, z - s * u], 3.4);
    niche(m, (o) => (u, v) => [x + s * u, y + v, z + s * (d / 2 + o)], 3);
  }
}

/** Field of pebbles in the paving inside a line of blue and white mosaic. */
function field(
  m: Model,
  [x0, x1, z0, z1]: number[],
  y: number,
  look = PEBBLES,
) {
  const quad = (
    a: number,
    b: number,
    c: number,
    d: number,
    h: number,
    f: typeof look,
  ) =>
    flat(
      m,
      [
        [a, h, d],
        [b, h, d],
        [b, h, c],
        [a, h, c],
      ],
      f,
    );
  quad(x0, x1, z0, z1, y + 0.03, look);
  const s = 0.2;
  quad(x0, x1, z0, z0 + s, y + 0.055, MOSAIC);
  quad(x0, x1, z1 - s, z1, y + 0.055, MOSAIC);
  quad(x0, x0 + s, z0, z1, y + 0.055, MOSAIC);
  quad(x1 - s, x1, z0, z1, y + 0.055, MOSAIC);
}

/** How far a step swings out towards the walk at `z`. */
const bow = (z: number) => {
  const t = (z - (NEAR + SPLIT) / 2) / 6.45;
  return 1.7 * (1 - t * t);
};
/** Height of the stairs at a distance from their upper edge. */
const RUN = 0.36;
const COUNT = 19;
const DOWN = (HIGH - 0.84) / COUNT;
/** Three flights that open like a fan, with a landing half way. */
function stairs(m: Street) {
  const n = 10;
  for (let k = 0; k < COUNT; k++) {
    const x = STEPS[0] + k * RUN + (k > 5 ? 1 : 0);
    const run = k === 5 ? RUN + 1 : RUN;
    const y = HIGH - (k + 1) * DOWN;
    // The lower steps reach round both ends of the bridge.
    const half = 6.45 + Math.max(k - 6, 0) * 0.16;
    const top: Vec[] = [];
    const rise: Vec[] = [];
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map(
        (j) => (NEAR + SPLIT) / 2 + half * (1 - (2 * j) / n),
      );
      const p = (z: number, d: number, h: number): Vec => [
        x + bow(z) * Math.min(0.35 + k * 0.08, 1) + d,
        h,
        z,
      ];
      top.push(
        p(a, run + 0.12, y),
        p(b, run + 0.12, y),
        p(b, -0.2, y),
        p(a, -0.2, y),
      );
      const d = run + 0.12;
      rise.push(
        p(a, d, k === COUNT - 1 ? 0.3 : y - DOWN),
        p(b, d, k === COUNT - 1 ? 0.3 : y - DOWN),
        p(b, d, y),
        p(a, d, y),
      );
    }
    const flatly = (list: Vec[]) => list.map(([u, , v]): Point => [u, v]);
    quads(m, top, flatly(top), SLABS, [0, 1, 0]);
    quads(
      m,
      rise,
      rise.map(([, h, z]): Point => [z, h]),
      GRANITE,
    );
  }
  // Cream handrails with small balls down the middle of the flights.
  m.fine = true;
  for (const z of [-2.6, 1.75, 6.1]) {
    const line = [0, 0.33, 0.66, 1].map((t): Vec => {
      const x = STEPS[0] + 0.5 + t * 8;
      return [x, stair(x) + 0.95, z];
    });
    m.bar(line, 0.035, CREAM, 6);
    for (const [x, y] of line) {
      const post: Vec[] = [
        [x, y - 1.1, z],
        [x, y, z],
      ];
      m.bar(post, 0.03, CREAM, 6);
      m.bar(
        [
          [x, y + 0.02, z],
          [x, y + 0.09, z],
          [x, y + 0.16, z],
        ],
        0.03,
        CREAM,
        6,
        0.06,
      );
    }
  }
  m.fine = false;
}
const CREAM = paint("#e9d9ad", 0.5);
const stair = (x: number) => {
  if (x <= STEPS[0]) return deck(x);
  const d = x - STEPS[0] - 0.9;
  const k = Math.min(Math.max(d < 6 * RUN ? d / RUN : (d - 1) / RUN, 0), COUNT);
  return HIGH - k * DOWN;
};

/** Pale blue curves and stars between the gates, line by line. */
function pattern(m: Model, [x0, x1]: Point, [z0, z1]: Point, y: number) {
  const strip = (list: Point[], w = 0.045) => {
    const corners: Vec[] = [];
    for (let i = 1; i < list.length; i++) {
      const [[a, b], [c, d]] = [list[i - 1], list[i]];
      const l = Math.hypot(c - a, d - b) || 1;
      const [nx, nz] = [(-(d - b) / l) * w, ((c - a) / l) * w];
      corners.push(
        [a + nx, y, b + nz],
        [c + nx, y, d + nz],
        [c - nx, y, d - nz],
        [a - nx, y, b - nz],
      );
    }
    quads(
      m,
      corners,
      corners.map((): Point => [0, 0]),
      LINES,
      [0, 1, 0],
    );
  };
  const bays = 2;
  const wide = (x1 - x0) / bays;
  const mid = (z0 + z1) / 2;
  const arc = (a: Point, b: Point, sag: number): Point[] =>
    Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t + 4 * t * (1 - t) * sag,
      ];
    });
  for (const x of [x0, x0 + 0.3, x1 - 0.3, x1])
    strip([
      [x, z0],
      [x, z1],
    ]);
  for (let i = 0; i < bays; i++) {
    const [a, b] = [x0 + i * wide, x0 + (i + 1) * wide];
    const c = (a + b) / 2;
    strip(arc([a, z0], [b, z0], 3.4));
    strip(arc([a, z1], [b, z1], -3.4));
    strip(arc([a, mid], [b, mid], 2.8));
    strip(arc([a, mid], [b, mid], -2.8));
    for (const turn of [0, Math.PI / 4]) {
      // Two squares, one on its corner, make the star.
      const ring = Array.from({ length: 5 }, (_, k): Point => {
        const t = turn + (k / 4) * Math.PI * 2;
        return [c + Math.cos(t) * 1.5, mid + Math.sin(t) * 1.5];
      });
      strip(ring);
    }
  }
}

function draw(m: Street) {
  // Main deck: ramp, level middle, then two flights with a landing.
  const over = (x0: number, x1: number) =>
    flat(
      m,
      [
        [x0, deck(x0), NEAR],
        [x1, deck(x1), NEAR],
        [x1, deck(x1), SPLIT],
        [x0, deck(x0), SPLIT],
      ],
      SLABS,
    );
  over(-37, -20);
  over(-20, STEPS[0]);
  stairs(m);
  // Low deck with its bay.
  m.solid(
    [[-36.2, -9], ...OUTER, [33.6, SPLIT], [-36.2, SPLIT]],
    LOW - 0.75,
    LOW,
    YELLOW,
    SLABS,
  );
  // Yellow wall between the two, shallow arches towards the small basin.
  const wall = plane([-37, SPLIT], [32, SPLIT]);
  flat(
    m,
    [
      wall.at(0, LOW - 0.5, 0),
      wall.at(17, LOW - 0.5, 0),
      wall.at(60.4, LOW - 0.5, 0),
      wall.at(65.4, LOW - 0.5, 0),
      wall.at(65.4, HIGH, 0),
      wall.at(17, HIGH, 0),
      wall.at(0, PLAZA, 0),
    ],
    YELLOW,
  );
  const front = plane([-37, NEAR], [33.4, NEAR]);
  pierced(
    m,
    front,
    [17, 65.4, -1, HIGH - 0.02],
    [
      ...row(18, 43, 3, {
        y: 0.35,
        w: 7,
        h: 2.6,
        top: "low",
        deep: 5,
        back: SHADE,
      }),
      ...row(43, 64, 2, {
        y: 0.35,
        w: 8.4,
        h: 2.6,
        top: "low",
        deep: 5,
        back: SHADE,
      }),
    ],
    YELLOW,
    { steps: 5 },
  );
  flat(
    m,
    [
      front.at(0, -1, 0),
      front.at(17, -1, 0),
      front.at(17, HIGH - 0.02, 0),
      front.at(0, PLAZA, 0),
    ],
    YELLOW,
  );
  for (const x of GATES)
    m.bar(
      [
        [x, -1, NEAR - 0.4],
        [x, HIGH - 0.1, NEAR - 0.4],
      ],
      2.6,
      YELLOW,
      8,
    );

  // Balustrades: both edges, the bay, and the middle of the stairs.
  const low = () => LOW;
  balustrade(m, [-35.6, NEAR - 0.25], [-22, NEAR - 0.25], deck);
  balustrade(m, [-20, NEAR - 0.25], [STEPS[0], NEAR - 0.25], deck);
  for (const [z, end] of [
    [NEAR - 0.25, STEPS[1] + 1.6],
    [SPLIT + 0.25, STEPS[1] + 1.6],
    [4, STEPS[1] + 2.4],
    [-0.5, STEPS[1] + 2.4],
  ])
    balustrade(m, [STEPS[0], z], [end, z], stair);
  balustrade(m, [-25.6, SPLIT + 0.25], [-20, SPLIT + 0.25], deck);
  balustrade(m, [-18, SPLIT + 0.25], [STEPS[0], SPLIT + 0.25], deck);
  for (let i = 1; i < OUTER.length; i++) {
    const inside = ([x, z]: Point): Point => [
      x - Math.sign(x + 0.5) * (Math.abs(x) > 30 ? 0.6 : 0.25),
      z + 0.25,
    ];
    balustrade(m, inside(OUTER[i - 1]), inside(OUTER[i]), low);
  }
  for (const [x, y, z] of [
    [-20.8, deck(-20.8), NEAR - 0.4],
    [-18.9, deck(-18.9), SPLIT + 0.4],
    [-35.8, PLAZA, NEAR - 0.6],
    [-26.6, deck(-26.6), SPLIT + 0.9],
    [18, HIGH, NEAR - 0.4],
    [18, HIGH, SPLIT + 0.4],
    [-17.6, LOW, -13.2],
    [16.6, LOW, -13.2],
    [33, 2.3, -8.4],
  ] as Vec[])
    pillar(m, x, y, z);

  for (const x of GATES) for (const z of SIDES) tower(m, x, z);
  const middle = (SIDES[0] + SIDES[1]) / 2;
  vault(m, [GATES[0] + 2.2, GATES[1] - 2.2], middle, HIGH);
  pattern(
    m,
    [GATES[0] + 2.4, GATES[1] - 2.4],
    [SPLIT + 0.7, NEAR - 0.7],
    HIGH + 0.02,
  );

  m.fine = true;
  const mid = (SIDES[0] + SIDES[1]) / 2;
  field(m, [-20, -16.6, mid - 2, mid + 2], HIGH);
  field(m, [5.2, 10.4, mid - 2.6, mid + 2.6], HIGH);
  field(m, [11.2, 19, mid - 3.2, mid + 3.2], HIGH);
  field(m, [19.8, 26, mid - 2.6, mid + 2.6], HIGH);
  for (let x = -34; x < 31; x += 4.4)
    if (x < -20 || x > 16) field(m, [x, x + 3.6, -7.6, -6], LOW, SLABS);
  // Rings of mosaic on the place to watch from.
  for (const [r, w] of [
    [4, 0.18],
    [2.7, 0.12],
    [1.4, 0.12],
  ])
    m.tower(
      [r + w, r].map((q, i) => ({
        y: LOW + 0.03 + i * 0.012,
        p: Array.from({ length: 28 }, (_, k): Point => {
          const a = (k / 28) * Math.PI * 2;
          return [Math.cos(a) * q - 0.5, Math.sin(a) * q - 9.2];
        }),
      })),
      MOSAIC,
      null,
    );
  field(m, [-17, -6, -11, -7.4], LOW, SLABS);
  field(m, [5, 16, -11, -7.4], LOW, SLABS);
  m.fine = false;
  thread(
    m,
    [-36, PLAZA - 0.3, NEAR + 0.05],
    [-20, HIGH - 0.4, NEAR + 0.05],
    0.05,
    0.35,
  );
  thread(
    m,
    [-20, HIGH - 0.4, NEAR + 0.05],
    [30, HIGH - 0.4, NEAR + 0.05],
    0.05,
    0.35,
  );
}
const SHADE = paint("#4c4a3c");

export function soukBridge() {
  const m = new Street(130);
  m.at(0, -groundAt(...BRIDGE_AT), 0, 0, () => draw(m));
  const group = m.build(walkSkin());
  group.rotation.y = TURN;
  return group;
}
