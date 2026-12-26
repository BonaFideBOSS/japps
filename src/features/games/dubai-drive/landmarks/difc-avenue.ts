// Gate Avenue from the Gate to the Central Park Towers after photographs: a
// promenade over the shops with gates of milky glass, leaf-shaped steel roofs,
// wooden pavilions, beds and skylights, and the Grand Mosque at its southern
// half. In metres from (480, -1900); the three gates, the pavilions, beds and
// steps of the southern half stand where OpenStreetMap has them.
import { Growth } from "./academic-core-flowers";
import {
  type Finish,
  facade,
  grow,
  lamp,
  leaf,
  louvres,
  Model,
  metal,
  paint,
  paved,
  type Vec,
} from "./coat";
import { deckTrees, PROMENADE, stairs } from "./difc-gate";
import {
  type Axes,
  axes,
  boxRing,
  DARK,
  floor,
  joined,
  mass,
  mix,
  onWall,
  panel,
  ribs,
  rim,
  slab,
  spread,
  strut,
  within,
} from "./difc-kit";
import { Glazing } from "./difc-net";
import { Faces, name } from "./jlt-kit";
import type { Point } from "./kit";
import { curve, even } from "./uptown-kit";

/** The southern half lies one storey higher. */
export const UPPER = 9.4;
const STEEL = metal("#a9adae", 0.1);
const WOOD = paved("#5b3a29", 0.16, 2.4, 0.12);
const STONE = paved("#c9c5ba", 2.4, 1.2, 0.12);
const KERB = paved("#9b9b97", 1.8, 0.5, 0.15);
const GRASS = leaf("#5d7437");
const REED = leaf("#7d7a43");
const TURN = 0.51;

// ----- the three gates ---------------------------------------------------------

/** 27 m square and 19.6 m high: two hollow legs under a roof with a lattice. */
function gate(m: Model, f: Axes, y: number) {
  const [w, leg, cut, storey] = [13.35, 7.7, 3.2, 6.2];
  const top = y + storey * 3;
  const milk = lamp("#c9cbd8", 0.62);
  const line = metal("#8f9599");
  within(m, f, () => {
    for (const s of [-1, 1]) {
      // Outer corner, slanted front, passage, slanted front, outer corner.
      const plan: Point[] = [
        [s * w, -w],
        [s * (w - leg), -w + cut],
        [s * (w - leg), w - cut],
        [s * w, w],
      ];
      mass(m, plan, y, top, milk, null);
      for (let k = 1; k < 3; k++)
        rim(
          m,
          grow(plan, 0.08),
          grow(plan, -0.1),
          y + storey * k - 0.12,
          y + storey * k + 0.12,
          line,
        );
      rim(m, grow(plan, 0.12), grow(plan, -0.1), y, y + 0.35, line);
      // Lifts behind a tall glass porch in the middle of the passage.
      const x = s * (w - leg);
      m.box(
        [x - s * 0.1, y, 0],
        [0.5, storey - 0.3, 6.4],
        facade("#aab2b2", "#8ea09f", {
          pane: 1.6,
          storey: 2.9,
          band: 0.04,
          pier: 0.04,
          depth: 0.1,
        }),
      );
      m.fine = true;
      const ribs_ = new Faces();
      plan.forEach((a, i) => {
        const b = plan[(i + 1) % 4];
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
        onWall(m, s > 0 ? a : b, s > 0 ? b : a, () => {
          ribs(
            ribs_,
            spread(-long / 2, long / 2, Math.round(long / 0.62)),
            y + 0.3,
            top,
            0.05,
            0.05,
          ).into(m, metal("#9fa5aa"));
        });
      });
      m.fine = false;
    }
    // Roof: flat rim outside, panels that slope up to the edge from below.
    const edge: Point[] = [
      [-w - 0.3, -w - 0.3],
      [w + 0.3, -w - 0.3],
      [w + 0.3, w + 0.3],
      [-w - 0.3, w + 0.3],
    ];
    const hole: Point[] = [
      [-5.6, -6.6],
      [5.6, -6.6],
      [5.6, 6.6],
      [-5.6, 6.6],
    ];
    const steel = metal("#c3c6c6", 0.25);
    edge.forEach((a, i) => {
      const j = (i + 1) % 4;
      const [b, c, d] = [edge[j], hole[j], hole[i]];
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const p = v ? (u ? c : d) : u ? b : a;
          return [p[0], v ? top + 0.1 : top + 1, p[1]];
        },
        steel,
      );
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const p = v ? (u ? c : d) : u ? b : a;
          return [p[0], top + 1.3, p[1]];
        },
        STONE,
      );
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const p = u ? b : a;
          return [p[0], top + 1 + v * 0.3, p[1]];
        },
        line,
      );
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const p = u ? c : d;
          return [p[0], top + 0.1 + v * 1.2, p[1]];
        },
        steel,
      );
    });
    // Three slanting bars and a net of thin rods in the opening.
    const bar = lamp("#c8c9d2", 0.8);
    for (const [k, long] of [
      [-3.4, 5.2],
      [0, 8.4],
      [3.4, 5.2],
    ]) {
      const c: Point[] = [
        [-long / 2, k + 2.2],
        [long / 2, k - 2.2],
        [long / 2, k - 0.7],
        [-long / 2, k + 3.7],
      ];
      floor(m, c, top + 0.75, bar);
    }
    m.fine = true;
    for (let i = -3; i <= 3; i++) {
      strut(
        m,
        [
          Math.max(-5.6, i * 2 - 5),
          top + 0.6,
          i * 2 - 5 < -5.6 ? -6.6 + 0.8 * Math.abs(i) : -6.6,
        ],
        [Math.min(5.6, i * 2 + 5), top + 0.6, 6.6],
        0.08,
        STEEL,
      );
      strut(
        m,
        [Math.min(5.6, i * 2 + 5), top + 0.6, -6.6],
        [Math.max(-5.6, i * 2 - 5), top + 0.6, 6.6],
        0.08,
        STEEL,
      );
    }
    m.fine = false;
  });
}

// ----- roofs, pavilions, beds ------------------------------------------------------

/** A steel leaf on pairs of legs that fork and bend, along a line. */
function leafRoof(m: Model, line: Point[], y: number, side = 1) {
  const path = even(curve(line, false, 5), 1.7);
  const n = path.length - 1;
  const across = (i: number): Point => {
    const [a, b] = [path[Math.max(i - 1, 0)], path[Math.min(i + 1, n)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [((b[1] - a[1]) / l) * side, (-(b[0] - a[0]) / l) * side];
  };
  const reach = (i: number) =>
    5.4 * Math.max(1 - Math.abs((i / n) * 2 - 1) ** 3.2, 0.12);
  const at = (i: number, v: number, lift = 0): Vec => {
    const [nx, nz] = across(i);
    const d = (v - 0.32) * reach(i);
    const rise = 4.3 + 0.75 * v * v + 0.35 * Math.sin((i / n) * 7);
    return [path[i][0] + nx * d, y + rise + lift, path[i][1] + nz * d];
  };
  m.sheet(
    n,
    4,
    (u, v) => at(Math.round(u * n), v, 0.28 - 0.26 * (2 * v - 1) ** 4),
    STEEL,
  );
  m.sheet(n, 4, (u, v) => at(Math.round(u * n), v), metal("#8c9092", 0.35));
  // Rounded slots filled with mesh, in two or three rows.
  m.fine = true;
  const mesh = louvres("#c9cccc", 1, 0.12, 0.45);
  for (let i = 2; i < n - 2; i += 1)
    for (const v of i % 2 ? [0.16, 0.5] : [0.33, 0.68]) {
      const [a, b, c, d] = [
        at(i, v - 0.07, -0.03),
        at(i + 1, v - 0.07, -0.03),
        at(i + 1, v + 0.09, -0.03),
        at(i, v + 0.09, -0.03),
      ];
      const s = (p: Vec, q: Vec, t: number): Vec => [
        p[0] + (q[0] - p[0]) * t,
        p[1] + (q[1] - p[1]) * t,
        p[2] + (q[2] - p[2]) * t,
      ];
      m.sheet(
        1,
        1,
        (u, t) => (t ? s(d, c, u * 0.8 + 0.1) : s(a, b, u * 0.8 + 0.1)),
        mesh,
      );
      m.sheet(
        1,
        1,
        (u, t) => {
          const p = t ? s(d, c, u * 0.8 + 0.1) : s(a, b, u * 0.8 + 0.1);
          return [p[0], p[1] + 0.36, p[2]];
        },
        mesh,
      );
    }
  m.fine = false;
  const legs = Math.max(Math.round((n * 1.7) / 9), 2);
  for (let k = 0; k < legs; k++) {
    const i = Math.round(((k + 0.5) / legs) * n);
    const [nx, nz] = across(i);
    const [x, z] = path[i];
    for (const s of [-0.28, 0.28]) {
      const [tx, tz] = [-nz * s, nx * s];
      const head = at(Math.min(Math.max(i + (s > 0 ? 1 : -1), 0), n), 0.62);
      m.bar(
        [
          [x + tx, y, z + tz],
          [x + tx, y + 3, z + tz],
          [x + tx * 1.6 + nx * 0.5, y + 3.75, z + tz * 1.6 + nz * 0.5],
          head,
        ],
        0.17,
        STEEL,
        6,
        0.13,
      );
    }
  }
}

/** A long low pavilion behind curved boards, grass on its sloping roof. */
function pavilion(
  m: Model,
  ring: Point[],
  y: number,
  high: number,
  low = high * 0.45,
) {
  const xs = ring.map(([x, z]) => x * -0.51 + z * 0.86);
  const [a, b] = [Math.min(...xs), Math.max(...xs)];
  const top = (x: number, z: number) => {
    const t = (x * -0.51 + z * 0.86 - a) / (b - a);
    return (
      y +
      low +
      (high - low) * Math.min(t * 1.9, 1) * Math.min((1 - t) * 3.4 + 0.35, 1)
    );
  };
  mass(m, ring, y, top, WOOD, null);
  floor(m, grow(ring, -0.35), (x, z) => top(x, z) - 0.18, REED);
}

/** A bed with a stone kerb and light under its edge. */
function bed(
  m: Model,
  ring: Point[],
  y: number,
  green: Finish = GRASS,
  high = 0.5,
) {
  mass(m, ring, y, y + high, KERB, null);
  floor(m, ring, y + high, green);
  const out = grow(ring, 0.05);
  const n = out.length;
  m.sheet(
    n,
    1,
    (u, v): Vec => {
      const p = out[Math.round(u * n) % n];
      return [p[0], y + 0.02 + v * 0.09, p[1]];
    },
    lamp("#d9b98a", 0.9),
  );
}

/** Folded glass over the shops inside a white rim. */
function skylight(m: Model, ring: Point[], y: number, high = 1) {
  const c: Point = [
    ring.reduce((s, p) => s + p[0], 0) / ring.length,
    ring.reduce((s, p) => s + p[1], 0) / ring.length,
  ];
  const glass = facade("#dfe3e2", "#5b8290", {
    pane: 2.2,
    storey: 1.6,
    band: 0.04,
    pier: 0.04,
    depth: 0.02,
  });
  rim(m, grow(ring, 0.6), ring, y, y + 0.55, paint("#dedcd4", 0.2));
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    m.sheet(
      1,
      1,
      (u, v): Vec =>
        v
          ? [c[0], y + 0.5 + high, c[1]]
          : u
            ? [b[0], y + 0.5, b[1]]
            : [a[0], y + 0.5, a[1]],
      glass,
    );
  });
}

/** Black lamp posts with a lit head. */
function posts(m: Model, spots: Point[], y: number) {
  m.fine = true;
  for (const [x, z] of spots) {
    m.bar(
      [
        [x, y, z],
        [x, y + 4.3, z],
      ],
      0.1,
      DARK,
      6,
    );
    m.bar(
      [
        [x, y + 4.3, z],
        [x, y + 5, z],
      ],
      0.1,
      lamp("#fff0d2", 1),
      6,
    );
    m.bar(
      [
        [x, y + 5, z],
        [x, y + 5.15, z],
      ],
      0.11,
      DARK,
      6,
    );
  }
  m.fine = false;
}

/** Dark cube seats, bins and white boards with the plan of the place. */
function seats(m: Model, spots: [number, number, number][], y: number) {
  m.fine = true;
  for (const [x, z, turn] of spots) {
    for (const k of [-1.3, 0, 1.3])
      m.box(
        [x + Math.cos(turn) * k, y, z - Math.sin(turn) * k],
        [1, 0.46, 0.9],
        paint("#2c2d2f"),
        turn,
      );
    m.box(
      [x + Math.cos(turn) * 3, y, z - Math.sin(turn) * 3],
      [0.9, 2.1, 0.12],
      paint("#e9e9e6", 0.35),
      turn,
    );
  }
  m.fine = false;
}

/** Parapet with a glass rail along an open line. */
function parapet(m: Model, line: Point[], y: number) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    onWall(m, a, b, (wide) => {
      m.box([0, y, 0], [wide, 0.95, 0.3], STONE);
    });
  }
}

/** Outer wall of the shops: stone below, dark ribs with the name above. */
function shopWall(m: Model, a: Point, b: Point, y: number, gap = false) {
  const ribbed = louvres("#55575a", 0.5, 5, 0);
  onWall(m, a, b, (wide) => {
    const parts: [number, number][] = gap
      ? [
          [-wide / 2, -8],
          [8, wide / 2],
        ]
      : [[-wide / 2, wide / 2]];
    for (const [l, r] of parts)
      panel(m, l, r, 0, y - 3.4, 0, paved("#c9c4b7", 2.4, 1.2, 0.1));
    panel(
      m,
      -wide / 2,
      wide / 2,
      gap ? y - 3.9 : y - 3.4,
      y - 0.7,
      0.12,
      ribbed,
    );
    panel(m, -wide / 2, wide / 2, y - 0.7, y + 0.95, 0.05, STONE);
  });
}

// ----- northern half ------------------------------------------------------------

const NORTH_DECK: Point[] = [
  [147, 31.7],
  [171.8, 44.8],
  [163, 54.5],
  [141.5, 93.6],
  [154, 109.4],
  [144.9, 126.5],
  [114.1, 185.5],
  [45.1, 313.8],
  [42.2, 319],
  [34.5, 314.6],
  [6.1, 349.6],
  [-4.2, 369.6],
  [-43.3, 434.1],
  [-49, 456.1],
  [-69.5, 444.6],
  [-59.2, 425.3],
  [-38.8, 392.9],
  [-27.7, 375],
  [-3.7, 327.3],
  [8.7, 300.5],
  [-2.2, 294.8],
  [122.5, 87.5],
  [141.5, 44],
];
/** From here v runs down the avenue and u towards Al Mustaqbal Street. */
const N = axes([80, 194], 29.6);
const n = (list: Point[]) => list.map(([u, v]) => N.at(u, v));
const M = axes([-20, 368], 31);

export const NORTH: Point = [60, 215];
export function gateAvenueNorth() {
  const [x, z] = NORTH;
  const m = new Model(700);
  const g = new Glazing();
  const growth = new Growth();
  m.at(-x, 0, -z, 0, () => {
    g.paving(NORTH_DECK, PROMENADE, TURN);
    shopWall(m, [-2.2, 294.8], [-75, 254], PROMENADE);
    // Walls of the narrow part towards the open plots on both sides.
    for (const [a, b] of [
      [
        [8.7, 300.5],
        [-3.7, 327.3],
      ],
      [
        [-3.7, 327.3],
        [-27.7, 375],
      ],
      [
        [-27.7, 375],
        [-59.2, 425.3],
      ],
      [
        [-59.2, 425.3],
        [-69.5, 444.6],
      ],
      [
        [-49, 456.1],
        [-43.3, 434.1],
      ],
      [
        [-43.3, 434.1],
        [-4.2, 369.6],
      ],
      [
        [-4.2, 369.6],
        [6.1, 349.6],
      ],
      [
        [6.1, 349.6],
        [34.5, 314.6],
      ],
      [
        [122.5, 87.5],
        [141.5, 44],
      ],
    ] as [Point, Point][])
      shopWall(m, a, b, PROMENADE);
    gate(m, axes([27.4, 289.4], 27.6), PROMENADE + 0.02);
    // Pavilions before the Ritz-Carlton and Limestone House.
    const west: Point[][] = [
      n([
        [-17.4, -96],
        [-10.5, -92],
        [-8.6, -80],
        [-9.8, -66],
        [-14.5, -58],
        [-17.4, -58],
      ]),
      n([
        [-17.4, -34],
        [-12, -32],
        [-8.4, -20],
        [-8, -4],
        [-11, 10],
        [-17.4, 16],
      ]),
      n([
        [-17.4, 36],
        [-11.8, 38],
        [-8.8, 50],
        [-9.6, 64],
        [-14, 72],
        [-17.4, 72],
      ]),
    ];
    for (const ring of west) pavilion(m, curve(ring, true, 3), PROMENADE, 4.2);
    leafRoof(
      m,
      n([
        [-5.6, -98],
        [-4.8, -84],
        [-6.2, -70],
        [-5.4, -56],
      ]),
      PROMENADE,
    );
    leafRoof(
      m,
      n([
        [-5.4, -36],
        [-4, -22],
        [-4.4, -6],
        [-6.4, 10],
        [-7.4, 20],
      ]),
      PROMENADE,
    );
    leafRoof(
      m,
      n([
        [-7.6, 34],
        [-5, 46],
        [-5.4, 60],
        [-8, 74],
      ]),
      PROMENADE,
    );
    const beds = [
      n([
        [1.5, -70],
        [8, -66],
        [9.4, -50],
        [7.4, -36],
        [2.6, -31],
        [0.4, -44],
      ]),
      n([
        [2.6, -12],
        [8.6, -9],
        [10, 6],
        [7.6, 20],
        [2.2, 24],
        [0.6, 6],
      ]),
      n([
        [1.4, 40],
        [7.8, 43],
        [9, 56],
        [6.6, 68],
        [1.8, 71],
        [0, 56],
      ]),
    ];
    for (const ring of beds) bed(m, curve(ring, true, 3), PROMENADE);
    skylight(
      m,
      n([
        [1, -90],
        [6.4, -91],
        [8.4, -84],
        [5, -78],
        [0.4, -81],
      ]),
      PROMENADE,
    );
    skylight(
      m,
      n([
        [1.6, -27],
        [7.4, -27],
        [8.8, -20],
        [5, -16],
        [1, -19],
      ]),
      PROMENADE,
    );
    skylight(
      m,
      n([
        [1.4, 27],
        [7.2, 27],
        [8, 34],
        [4.4, 37],
        [0.8, 34],
      ]),
      PROMENADE,
    );
    // Glass box and grey metal cabin at the northern end.
    slab(
      m,
      N,
      [6, 15.5, -106, -95],
      PROMENADE,
      PROMENADE + 4.6,
      facade("#7e9694", "#3d6b66", {
        pane: 1.6,
        storey: 2.3,
        band: 0.03,
        pier: 0.03,
        depth: 0.05,
      }),
      metal("#7f9694"),
    );
    slab(
      m,
      N,
      [-15, -7, -109, -101],
      PROMENADE,
      PROMENADE + 5.2,
      paved("#6c6f73", 1.2, 2.6, 0.1),
      DARK,
    );
    // Narrow part: terraces under flat trellises to the steps.
    leafRoof(
      m,
      [M.at(-1, -44), M.at(1.6, -30), M.at(-1.2, -12), M.at(0.4, 4)],
      PROMENADE,
    );
    for (const [v0, v1] of [
      [8, 26],
      [30, 48],
    ]) {
      for (const u of [-8.4, 8.4])
        for (const v of [v0, (v0 + v1) / 2, v1]) {
          const p = M.at(u, v);
          m.box(
            [p[0], PROMENADE, p[1]],
            [0.4, 4.4, 0.4],
            metal("#77797b"),
            M.turn,
          );
        }
      const r = boxRing(M, -9.6, 9.6, v0 - 1, v1 + 1);
      rim(
        m,
        r,
        grow(r, -0.5),
        PROMENADE + 4.4,
        PROMENADE + 4.8,
        metal("#77797b"),
      );
      floor(
        m,
        grow(r, -0.5),
        PROMENADE + 4.6,
        louvres("#a3a5a5", 40, 0.8, 0.5),
      );
    }
    for (const [u, v] of [
      [-6, -30],
      [6, -18],
      [-6, 2],
      [6.4, 54],
      [-6.4, 54],
    ])
      bed(m, boxRing(M, u - 1.4, u + 1.4, v - 4, v + 4), PROMENADE, REED, 0.8);
    posts(
      m,
      [
        ...n([
          [-1.6, -76],
          [11, -44],
          [-1.4, -18],
          [11.6, 0],
          [-1, 30],
          [11, 48],
          [-1.4, 66],
        ]),
        M.at(5, -36),
        M.at(-5, -8),
        M.at(6, 52),
      ],
      PROMENADE,
    );
    const seat = n([
      [11.4, -58],
      [11.8, -28],
      [11.8, 12],
      [11, 36],
      [10.4, 62],
    ]);
    seats(
      m,
      seat.map(([a, b]): [number, number, number] => [a, b, 1.05]),
      PROMENADE,
    );
    const trees: [number, number, number, number?][] = [];
    for (const [u, v] of [
      [4, -62],
      [6, -52],
      [3, -42],
      [5.4, -2],
      [6.4, 8],
      [4, 16],
      [4.4, 48],
      [5, 58],
      [3.4, 65],
    ]) {
      const p = N.at(u, v);
      trees.push([p[0], PROMENADE + 0.45, p[1], 1.05]);
    }
    // Trees before the winter garden of ICD Brookfield Place.
    for (const v of [20, 32, 44, 56, 68]) {
      const p = N.at(14.4, v);
      trees.push([p[0], PROMENADE, p[1], 0.95]);
    }
    deckTrees(m, growth, trees);
  });
  const group = joined(m.build(), g.build(x, z));
  growth.on(group, NORTH);
  return group;
}

// ----- southern half --------------------------------------------------------------

const EAST_EDGE: Point[] = [
  [-41.8, 460.5],
  [-108.9, 575],
  [-123.5, 593.6],
  [-140.5, 615.4],
];
const SOUTH_DECK: Point[] = [
  [-73.2, 437.5],
  [-64, 443.2],
  [-60.9, 445.1],
  [-50.7, 451.4],
  ...EAST_EDGE,
  [-120, 622],
  [-128, 664],
  [-41.2, 720.6],
  [-44.8, 736.6],
  [-210.6, 736.7],
  [-210.7, 783.2],
  [-248.4, 783.6],
  [-262.2, 793.4],
  [-288.4, 778.3],
  [-249.9, 712.5],
  [-148, 549.3],
  [-87.4, 460.3],
];
const S = axes([-161, 604], 32.1);
const MOSQUE = axes([-156.5, 652.5], -13.8);

/** A cube of glass, over it a tilted one of white metal full of small holes. */
function mosque(m: Model) {
  const y = UPPER;
  const glass = facade("#5b6b6c", "#2f5250", {
    pane: 2,
    storey: 4.6,
    band: 0.03,
    pier: 0.04,
    depth: 0.05,
  });
  // The lower cube leans out towards its roof.
  const lower = boxRing(MOSQUE, -11, 11, -11, 11);
  const wide = boxRing(MOSQUE, -13, 13, -13, 13);
  lower.forEach((a, i) => {
    const j = (i + 1) % 4;
    m.sheet(
      1,
      1,
      (u, v): Vec => {
        const p = v ? (u ? wide[j] : wide[i]) : u ? lower[j] : a;
        return [p[0], y + v * 6.4, p[1]];
      },
      glass,
    );
  });
  // The upper cube turns towards Makkah; one corner hangs lower than the rest.
  const q = axes(MOSQUE.mid, -13.8 + 14);
  const ring = boxRing(q, -15.5, 15.5, -15.5, 15.5);
  const tilt = (x: number, z: number) => {
    const [dx, dz] = [x - MOSQUE.mid[0], z - MOSQUE.mid[1]];
    return (dx * -0.97 + dz * 0.25) * 0.09;
  };
  const metal_ = lamp("#d8d9d7", 0.22);
  const holes = facade("#dcdcd9", "#39403f", {
    pane: 0.95,
    storey: 0.85,
    band: 0.6,
    pier: 0.66,
    depth: 0.1,
  });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    const at = (u: number, v: number): Vec => {
      const p = mix(a, b, u);
      const base = y + 6.2 + tilt(...p);
      return [p[0], base + v * (11.8 - tilt(...p) * 0.4), p[1]];
    };
    m.sheet(1, 1, at, metal_);
    // The holes gather in the middle of every wall.
    m.sheet(
      1,
      1,
      (u, v) => {
        const p = at(0.2 + u * 0.6, 0.16 + v * 0.68);
        const c = MOSQUE.mid;
        const d = Math.hypot(p[0] - c[0], p[2] - c[1]);
        return [
          p[0] + ((p[0] - c[0]) / d) * 0.06,
          p[1],
          p[2] + ((p[2] - c[1]) / d) * 0.06,
        ];
      },
      holes,
    );
  });
  floor(m, ring, (x, z) => y + 6.2 + tilt(x, z), paint("#c9c9c5", 0.3));
  floor(m, ring, (x, z) => y + 17.6 + tilt(x, z) * 0.6, paint("#d5d4cf"));
  // Minaret: a square white needle with the same holes, tapering.
  const [px, pz] = MOSQUE.at(9, -31);
  const f = axes([px, pz], 32);
  for (let k = 0; k < 4; k++) {
    const [a, b] = [1.7, 0.95];
    within(m, f, () =>
      m.at(0, 0, 0, (k * Math.PI) / 2, () => {
        m.sheet(
          1,
          1,
          (u, v): Vec => {
            const w = a + (b - a) * v;
            return [(u * 2 - 1) * w, y + v * 38, w];
          },
          metal_,
        );
        panel(m, -0.8, 0.8, y + 9, y + 31, 1.55, holes);
      }),
    );
  }
  slab(
    m,
    f,
    [-0.8, 0.8, -0.8, 0.8],
    y + 38,
    y + 41,
    facade("#dcdcd9", "#6d7472", {
      pane: 1.6,
      storey: 3,
      band: 0.2,
      pier: 0.3,
      depth: 0.2,
    }),
    paint("#d5d4cf"),
  );
  // Still pool between the mosque and the promenade.
  const pool = boxRing(MOSQUE, -24, -17.5, -14, 14);
  floor(
    m,
    pool,
    y + 0.3,
    facade("#10191d", "#22343a", {
      pane: 60,
      storey: 60,
      band: 0,
      pier: 0,
      depth: 0,
    }),
  );
  rim(m, grow(pool, 0.5), pool, y, y + 0.42, DARK);
}

export const AVENUE_SOUTH: Point = [-160, 610];
export function gateAvenueSouth() {
  const [x, z] = AVENUE_SOUTH;
  const m = new Model(700);
  const g = new Glazing();
  const growth = new Growth();
  m.at(-x, 0, -z, 0, () => {
    g.paving(SOUTH_DECK, UPPER, TURN + 0.05);
    // Car park side, street side and the bridge over the road in between.
    shopWall(m, [-73.2, 437.5], [-143.5, 542], UPPER);
    shopWall(m, [-143.5, 542], [-161, 570], UPPER, true);
    shopWall(m, [-161, 570], [-249.9, 712.5], UPPER);
    shopWall(m, [-249.9, 712.5], [-288.4, 778.3], UPPER);
    shopWall(m, [-288.4, 778.3], [-262.2, 793.4], UPPER);
    shopWall(m, [-262.2, 793.4], [-210.7, 783.2], UPPER);
    shopWall(m, [-210.7, 783.2], [-210.6, 736.7], UPPER);
    shopWall(m, [-210.6, 736.7], [-44.8, 736.6], UPPER);
    shopWall(m, [-44.8, 736.6], [-41.2, 720.6], UPPER);
    shopWall(m, [-41.2, 720.6], [-128, 664], UPPER);
    shopWall(m, [-128, 664], [-120, 622], UPPER);
    shopWall(m, [-104.5, 567], [-128, 600], UPPER, true);
    shopWall(m, [-50.7, 451.4], [-41.8, 460.5], UPPER);
    floor(
      m,
      [
        [-143.5, 542],
        [-104.5, 567],
        [-128, 600],
        [-161, 570],
      ],
      UPPER - 3.9,
      paint("#8d8a83"),
    );
    parapet(
      m,
      [
        [-41.8, 460.5],
        [-108.9, 575],
      ],
      UPPER,
    );
    // Two flights up from the northern half, doors of the hub between them.
    const f = axes([-63, 440.5], 31.8);
    stairs(m, f, [-11, -4.5], [-10, 3.4], [PROMENADE, UPPER], KERB);
    stairs(m, f, [4.5, 11], [-10, 3.4], [PROMENADE, UPPER], KERB);
    within(m, f, () => {
      m.box([0, PROMENADE, 3.6], [9, UPPER - PROMENADE, 0.4], STONE);
      panel(
        m,
        -3.6,
        3.6,
        PROMENADE,
        PROMENADE + 2.9,
        3.35,
        facade("#5b6163", "#34484c", {
          pane: 1.8,
          storey: 2.9,
          band: 0.04,
          pier: 0.05,
          depth: 0.05,
        }),
      );
      for (const s of [-1, 1]) {
        const slope = (v: number) =>
          PROMENADE + ((UPPER - PROMENADE) * (v + 10)) / 13.4;
        for (const u of [4.5, 11]) {
          m.sheet(
            1,
            1,
            (a, b): Vec => [
              s * u,
              b ? slope(-10 + a * 13.4) + (u > 5 ? 2.6 : 0) : PROMENADE,
              -10 + a * 13.4,
            ],
            STONE,
          );
          m.fine = true;
          for (let k = 0; k <= 26; k++) {
            const v = -10 + (k * 13.4) / 26;
            m.blade([s * (u - 0.15), slope(v), v], 0.05, 1.05, 0, DARK);
          }
          strut(
            m,
            [s * (u - 0.15), slope(-10) + 1.05, -10],
            [s * (u - 0.15), slope(3.4) + 1.05, 3.4],
            0.1,
            DARK,
          );
          m.fine = false;
        }
      }
    });
    gate(m, axes([-69, 455.7], 31.8), UPPER + 0.02);
    gate(m, axes([-253.4, 752.7], 31.8), UPPER + 0.02);
    // Pavilions and beds as mapped.
    const lens: Point[][] = [
      [
        [-104.2, 504.3],
        [-99.8, 502],
        [-97.1, 488.1],
        [-90.4, 480.5],
        [-83.4, 474.4],
        [-83, 469.6],
        [-97.2, 480.1],
        [-100.7, 486.1],
        [-102.1, 493.9],
      ],
      [
        [-100.4, 507.5],
        [-104.6, 508],
        [-106.3, 516.8],
        [-108.1, 520.3],
        [-116.5, 528.3],
        [-117.5, 533.3],
        [-104.1, 522.2],
      ],
      [
        [-148.4, 581],
        [-157.4, 583.4],
        [-163.1, 588.9],
        [-165.7, 604.7],
        [-161.1, 602.5],
        [-159, 591],
        [-152.7, 585.1],
      ],
    ];
    for (const ring of lens) pavilion(m, ring, UPPER, 4.2, 2.6);
    for (const ring of [
      [
        [-80, 476],
        [-95, 487],
        [-95, 489.4],
        [-85, 490.4],
        [-82, 486],
      ],
      [
        [-99, 507],
        [-103, 523],
        [-98, 521],
        [-96, 512],
        [-96.6, 507],
      ],
    ] as Point[][])
      bed(m, ring, UPPER);
    // Further down: beds, roofs and skylights seen from above by night.
    const s = (list: Point[]) => list.map(([u, v]) => S.at(u, v));
    leafRoof(
      m,
      [
        [-79, 480],
        [-84, 494],
        [-92, 510],
        [-97, 524],
      ],
      UPPER,
      -1,
    );
    leafRoof(
      m,
      s([
        [-3, -56],
        [-6, -44],
        [-4, -32],
        [-7, -20],
      ]),
      UPPER,
    );
    leafRoof(
      m,
      s([
        [-8, 26],
        [-5, 40],
        [-7, 54],
        [-10, 68],
      ]),
      UPPER,
    );
    leafRoof(
      m,
      s([
        [-12, 84],
        [-8, 98],
        [-10, 112],
        [-12, 124],
      ]),
      UPPER,
    );
    pavilion(
      m,
      curve(
        s([
          [-13, 72],
          [-9.4, 74],
          [-9, 90],
          [-11, 100],
          [-14.6, 100],
        ]),
        true,
        3,
      ),
      UPPER,
      4.2,
    );
    pavilion(
      m,
      curve(
        s([
          [4, 104],
          [9, 106],
          [10, 118],
          [4, 122],
          [1, 112],
        ]),
        true,
        3,
      ),
      UPPER,
      4.2,
    );
    for (const ring of [
      s([
        [-1, 28],
        [4, 32],
        [3, 44],
        [-1, 50],
        [-3, 40],
      ]),
      s([
        [-2, 58],
        [3, 60],
        [4, 72],
        [0, 80],
        [-3, 70],
      ]),
      s([
        [2, 86],
        [7, 88],
        [6, 98],
        [1, 100],
      ]),
      s([
        [-8, -10],
        [-3, -8],
        [-3, 4],
        [-8, 6],
      ]),
    ])
      bed(m, curve(ring, true, 3), UPPER);
    skylight(
      m,
      s([
        [-3, 51],
        [2, 51],
        [3, 56],
        [-2, 57],
      ]),
      UPPER,
    );
    skylight(
      m,
      s([
        [-6, 81],
        [0, 82],
        [-1, 88],
        [-6, 87],
      ]),
      UPPER,
    );
    mosque(m);
    // Lawn and square fountain north of the Index Tower.
    floor(
      m,
      [
        [-206, 730],
        [-71, 728],
        [-71, 725],
        [-123, 694],
        [-192, 693],
      ],
      UPPER + 0.05,
      GRASS,
    );
    floor(
      m,
      [
        [-151, 713],
        [-151, 702],
        [-137, 702],
        [-137, 709],
        [-146, 715],
      ],
      UPPER + 0.35,
      facade("#1f3034", "#2c484c", {
        pane: 60,
        storey: 60,
        band: 0,
        pier: 0,
        depth: 0,
      }),
    );
    const lights = [
      ...s([
        [-10, -34],
        [6, 30],
        [-9, 44],
        [5, 64],
        [-6, 92],
        [6, 112],
      ]),
      [-78, 492],
      [-90, 520],
    ] as Point[];
    posts(m, lights, UPPER);
    seats(
      m,
      s([
        [6, 36],
        [5, 58],
        [6, 80],
        [8, 102],
      ]).map(([a, b]): [number, number, number] => [a, b, 1]),
      UPPER,
    );
    const trees: [number, number, number, number?][] = [
      [-89, 485, 1],
      [-99, 515, 0.9],
    ].map(([a, b, c]) => [a, UPPER + 0.4, b, c]);
    for (const [u, v, k] of [
      [0, 34, 1],
      [1, 44, 1.1],
      [1, 65, 1.1],
      [0, 75, 1],
      [4, 92, 1.1],
      [-5.4, -2, 1],
    ]) {
      const p = S.at(u, v);
      trees.push([p[0], UPPER + 0.4, p[1], k]);
    }
    for (const [a, b] of [
      [-190, 700],
      [-178, 716],
      [-160, 698],
      [-128, 706],
      [-110, 716],
      [-172, 726],
      [-134, 722],
    ])
      trees.push([a, UPPER, b, 1.15]);
    deckTrees(m, growth, trees);
  });
  const words = name("GATE AVENUE", 13, "#f1f1ee", [
    [[-111 - x - 0.3, UPPER - 2, 495 - z], -Math.PI / 2 - 0.59],
  ]);
  const group = joined(m.build(), g.build(x, z), words);
  growth.on(group, AVENUE_SOUTH);
  return group;
}
