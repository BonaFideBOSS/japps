// The bridge of Souk Al Bahar between two basins of Burj Lake: a broad deck
// under two pairs of gate towers with a timber vault between them, and one step
// lower, beside it, a second deck with a round place to watch the fountain.
import {
  lamp,
  Model,
  metal,
  paint,
  paved,
  stone,
  type Vec,
  weave,
} from "./coat";
import { lettering } from "./dubai-mall";
import type { Point } from "./kit";
import {
  column,
  flat,
  groundAt,
  pierced,
  plane,
  row,
  thread,
} from "./lake-kit";

/** Where the model stands and how it is turned: x runs towards the mall. */
export const BRIDGE_AT: Point = [296, 196];
const TURN = 0.874;
/** Heights above the zero of the map. */
const LOW = 2.4;
const HIGH = 4.35;
const PLAZA = 2.75;

const YELLOW = paint("#d9bd84", 0.85);
const SANDSTONE = paint("#cda47a", 0.6);
const SLABS = paved("#bf9a7e", 1.1, 0.7, 0.55);
const PEBBLES = stone("#a89c92", 0.45);
const MOSAIC = weave("#e6edf2", "#3473b4", 0.1, 0.3);
const CARVED = weave("#a8927d", "#7f6b5b", 0.24, 0.35);
const LATTICE = weave("#4b4037", "#17110d", 0.2, 0.2);
const TIMBER = paint("#a04f27", 0.5);
const LANTERN = lamp("#ffcf86", 1);

/** Top of the main deck: a ramp from the square, a few steps at the mall. */
const deck = (x: number) =>
  x < -20 ? HIGH - (Math.min(-20 - x, 16.4) / 16.4) * (HIGH - PLAZA) : HIGH;
const STEPS: Point = [28.4, 33.4];
const GATES = [-14, 2.4];
const SIDES = [-2.3, 6.1];
/** The two decks: main one between z -4.7 and 8.2, the low one beyond. */
const [NEAR, SPLIT] = [8.2, -4.7];
const OUTER: Point[] = [
  [-36.2, -9],
  [-18, -9],
  [-18, -13.6],
  [17, -13.6],
  [17, -8.7],
  [33.6, -8.7],
];

type Place = (u: number, v: number) => Vec;

/** Half of a pointed arch from its spring (t = 0) to the tip (t = 1). */
function side(half: number, rise: number, t: number): Point {
  const c = (rise ** 2 - half ** 2) / (2 * half);
  const a = Math.acos(c / (half + c)) * t;
  return [Math.cos(a) * (half + c) - c, Math.sin(a) * (half + c)];
}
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
  const [y0, y1] = [4.6, 8.4];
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
  lay(box, 0.06, CARVED);
  lay(pointed(half * 0.66, 6, 8.1, y0 + 0.1), 0.1, YELLOW);
  lay(pointed(half * 0.48, 5.95, 7.6, y0 + 0.3), 0.14, LATTICE);
}

function tower(m: Model, x: number, z: number) {
  const [w, d, open] = [4.3, 4.7, 3.5];
  const y = HIGH;
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const [u, v] = [x + i * (w / 2 - 0.5), z + j * (d / 2 - 0.5)];
      m.box([u, y - 0.4, v], [1, open + 0.4, 1], YELLOW);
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
  for (const s of [-1, 1]) {
    niche(m, (o) => (u, v) => [x + s * (w / 2 + o), y + v, z - s * u], 3.4);
    niche(m, (o) => (u, v) => [x + s * u, y + v, z + s * (d / 2 + o)], 3);
  }
}

/** Pointed vault of crossing timbers, flat pergolas on both sides of it. */
function vault(m: Model, from: number, to: number) {
  const [half, mid, y] = [2.1, (SIDES[0] + SIDES[1]) / 2, HIGH];
  const long = to - from;
  const at = (x: number, v: number): Vec => {
    const [z, h] = side(half, 3.4, 1 - Math.abs(v));
    return [x, y + 2.6 + h, mid + Math.sign(v || 1) * z];
  };
  const [steps, bays] = [8, 5];
  const bay = long / bays;
  const line = (f: (v: number) => number, r: number) => {
    let run: Vec[] = [];
    for (let k = 0; k <= steps; k++) {
      const v = (k / steps) * 2 - 1;
      const x = f(v);
      if (x >= from - 0.01 && x <= to + 0.01) run.push(at(x, v));
      else {
        if (run.length > 1) m.bar(run, r, TIMBER, 4);
        run = [];
      }
    }
    if (run.length > 1) m.bar(run, r, TIMBER, 4);
  };
  for (let i = 0; i <= bays; i++) line(() => from + i * bay, 0.12);
  m.fine = true;
  for (let i = -1; i <= bays + 1; i++) {
    line((v) => from + (i + v * 1.4) * bay, 0.075);
    line((v) => from + (i - v * 1.4) * bay, 0.075);
  }
  m.fine = false;
  for (const v of [-1, -0.62, -0.3, 0.001, 0.3, 0.62, 1])
    m.bar([at(from, v), at(to, v)], 0.08, TIMBER, 4);
  for (const s of [-1, 1]) {
    const [a, b] = [mid + half * s, mid + 6.1 * s];
    for (const z of [a, b]) {
      m.box([(from + to) / 2, y + 2.9, z], [long, 0.28, 0.18], TIMBER);
      for (let i = 0; i <= 4; i++)
        m.box(
          [from + 0.3 + (i / 4) * (long - 0.6), y, z],
          [0.3, 2.9, 0.3],
          TIMBER,
        );
    }
    m.fine = true;
    const n = Math.floor(long / 0.62);
    for (let i = 0; i <= n; i++)
      m.box(
        [from + (i / n) * long, y + 3.18, (a + b) / 2],
        [0.09, 0.2, Math.abs(b - a) + 1],
        TIMBER,
      );
    m.fine = false;
  }
  for (let i = 0; i < bays; i += 2)
    m.box([from + (i + 0.5) * bay, y + 4.7, mid], [0.32, 0.5, 0.32], LANTERN);
}

/** Sandstone balustrade: posts with balls and pierced panels between them. */
function balustrade(m: Model, a: Point, b: Point, top: (x: number) => number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const turn = Math.atan2(-tz, tx);
  const n = Math.max(Math.round(l / 3.3), 1);
  const p = (s: number, h: number): Vec => {
    const x = a[0] + tx * s;
    return [x, top(x) + h, a[1] + tz * s];
  };
  for (let i = 0; i <= n; i++) {
    const s = (l * i) / n;
    m.box(p(s, -0.1), [0.4, 1.25, 0.4], SANDSTONE, turn);
    const q = p(s, 0);
    m.fine = true;
    m.bar(
      [
        [q[0], q[1] + 1.15, q[2]],
        [q[0], q[1] + 1.34, q[2]],
        [q[0], q[1] + 1.52, q[2]],
      ],
      0.2,
      SANDSTONE,
      5,
      0.09,
    );
    m.fine = false;
    if (i === n) break;
    const [s0, s1] = [s + 0.18, s + l / n - 0.18];
    m.bar([p(s0, 0.98), p(s1, 0.98)], 0.16, SANDSTONE, 4);
    m.bar([p(s0, 0.1), p(s1, 0.1)], 0.16, SANDSTONE, 4);
    m.fine = true;
    // Eight-pointed stars, drawn as two crossing lattices.
    const k = 3;
    const strip = (u: Point, v: Point) => {
      const h = 0.05;
      const [c, d] = [p(u[0], u[1]), p(v[0], v[1])];
      const steep = Math.abs(v[1] - u[1]) > Math.abs(v[0] - u[0]) ? h : 0;
      const flatly = steep ? 0 : h;
      const by = (q_: Vec, e: number): Vec => [
        q_[0] + tx * steep * e,
        q_[1] + flatly * e,
        q_[2] + tz * steep * e,
      ];
      flat(m, [by(c, -1), by(d, -1), by(d, 1), by(c, 1)], SANDSTONE);
    };
    for (let j = 0; j < k; j++) {
      const [u, v] = [j, j + 1].map((q_) => s0 + ((s1 - s0) * q_) / k);
      const c = (u + v) / 2;
      strip([u, 0.18], [v, 0.9]);
      strip([v, 0.18], [u, 0.9]);
      strip([u, 0.54], [c, 0.88]);
      strip([c, 0.88], [v, 0.54]);
      strip([u, 0.54], [c, 0.2]);
      strip([c, 0.2], [v, 0.54]);
    }
    m.fine = false;
  }
}

/** Stout round pillar with a lantern at the end of a balustrade. */
function pillar(m: Model, x: number, y: number, z: number) {
  m.bar(
    [
      [x, y - 0.3, z],
      [x, y + 0.28, z],
    ],
    1.05,
    SANDSTONE,
    10,
  );
  column(m, [x, y + 0.2, z], 1.75, 0.62, SANDSTONE);
  m.bar(
    [
      [x, y + 1.9, z],
      [x, y + 2.05, z],
    ],
    0.95,
    SANDSTONE,
    10,
  );
  m.bar(
    [
      [x, y + 2.05, z],
      [x, y + 2.75, z],
    ],
    0.16,
    LANTERN,
    6,
    0.24,
  );
  m.bar(
    [
      [x, y + 2.75, z],
      [x, y + 3.05, z],
    ],
    0.28,
    metal("#6b4a30"),
    6,
    0.03,
  );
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

function draw(m: Model) {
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
  const n = 12;
  for (let k = 0; k < n; k++) {
    // A landing half way up.
    const x = STEPS[0] + (k + (k > 5 ? 2.4 : 0)) * 0.36;
    const y = HIGH - ((k + 1) * (HIGH - 2.2)) / (n + 1);
    const run = k === 5 ? 1.25 : 0.42;
    m.box(
      [x + run / 2, y - 0.5, (NEAR + SPLIT) / 2],
      [run, 0.5, NEAR - SPLIT],
      SLABS,
    );
  }
  // Low deck with its bay.
  m.solid(
    [...OUTER, [33.6, SPLIT], [-36.2, SPLIT]],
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
  const stair = (x: number) =>
    x > STEPS[0] ? HIGH - ((x - STEPS[0]) / 5) * (HIGH - 2.3) : deck(x);
  const low = () => LOW;
  balustrade(m, [-35.6, NEAR - 0.25], [-22, NEAR - 0.25], deck);
  balustrade(m, [-20, NEAR - 0.25], [STEPS[0], NEAR - 0.25], deck);
  balustrade(m, [STEPS[0], NEAR - 0.25], [STEPS[1], NEAR - 0.25], stair);
  balustrade(m, [STEPS[0], 1.8], [STEPS[1], 1.8], stair);
  balustrade(m, [-35.6, SPLIT + 0.25], [-20, SPLIT + 0.25], deck);
  balustrade(m, [-18, SPLIT + 0.25], [STEPS[0], SPLIT + 0.25], deck);
  balustrade(m, [STEPS[0], SPLIT + 0.25], [STEPS[1], SPLIT + 0.25], stair);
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
    [-35.8, PLAZA, SPLIT + 0.6],
    [18, HIGH, NEAR - 0.4],
    [18, HIGH, SPLIT + 0.4],
    [-17.6, LOW, -13.2],
    [16.6, LOW, -13.2],
    [33, 2.3, -8.4],
  ] as Vec[])
    pillar(m, x, y, z);

  for (const x of GATES) for (const z of SIDES) tower(m, x, z);
  vault(m, GATES[0] + 2.2, GATES[1] - 2.2);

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
  const m = new Model(420);
  m.at(0, -groundAt(...BRIDGE_AT), 0, 0, () => draw(m));
  const group = m.build();
  // The name over each gate that is walked towards.
  for (const [x, s] of [
    [GATES[1], 1],
    [GATES[0], -1],
  ])
    for (const z of SIDES) {
      const word = lettering("DUBAI MALL", 2, "#5a4630");
      word.position.set(x + s * 2.27, HIGH + 8.57 - groundAt(...BRIDGE_AT), z);
      word.rotation.y = (s * Math.PI) / 2;
      group.add(word);
    }
  group.rotation.y = TURN;
  return group;
}
