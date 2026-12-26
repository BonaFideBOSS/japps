// The towers of Dubai International Financial Centre after photographs. All
// numbers are metres east and south of (480, -1900) and above the street.
import {
  every,
  type Finish,
  facade,
  grow,
  lamp,
  louvres,
  Model,
  metal,
  oval,
  paint,
  panels,
  paved,
  stone,
  type Vec,
  weave,
} from "./coat";
import {
  brookfield,
  burjDaman,
  currencyHouse,
  HOTEL_DRIVE,
  ritz,
} from "./difc-centre";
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
  plaque,
  ROOF,
  ribs,
  slab,
  spread,
  strut,
  within,
} from "./difc-kit";
import { Glazing } from "./difc-net";
import { BLADES, COLUMNS, CORES, DECK_RING, LOBBIES } from "./difc-park-data";
import { boxy, Faces, knots, name } from "./jlt-kit";
import type { Point } from "./kit";
import { cutOut } from "./passage";

const WHITE = paint("#e9e9e4", 0.16);
const TAN = "#c6b08e";

/** Builds in metres of the district round a middle of its own. */
export function around(
  [x, z]: Point,
  build: (m: Model, g: Glazing) => void,
  reach = 1100,
) {
  const m = new Model(reach);
  const g = new Glazing();
  m.at(-x, 0, -z, 0, () => build(m, g));
  return { m, g, x, z };
}

// ----- Park Towers -------------------------------------------------------

/** Podium of three storeys behind steel mesh, with a terrace of palms on it. */
const PARK: Point[] = [
  [13.3, 495.5],
  [-41.8, 460.5],
  [-108.9, 575],
  [-96.3, 582],
  [-70.5, 598.7],
  [-22.9, 603],
  [-3.5, 578.3],
  [4.7, 530.4],
];
const PARK_TOP = 180;
const PARK_FOOT = 9.4;
/** Half width across the slot, by share of the height over the podium. */
const LEAF: Point[] = [
  [0, 0.94],
  [0.12, 0.98],
  [0.35, 1],
  [0.52, 0.97],
  [0.66, 0.88],
  [0.76, 0.77],
  [0.84, 0.64],
  [0.9, 0.5],
  [0.95, 0.34],
  [0.98, 0.21],
  [1, 0.08],
];
/** Reach of the rounded side away from the slot. */
const NOSE: Point[] = [
  [0, 0.97],
  [0.15, 1.02],
  [0.4, 1],
  [0.55, 0.9],
  [0.68, 0.7],
  [0.78, 0.46],
  [0.86, 0.18],
  [0.92, -0.1],
  [0.97, -0.4],
  [1, -0.66],
];

function parkTower(m: Model, g: Glazing, f: Axes) {
  const [a, b] = [28, 19.4];
  const high = PARK_TOP - PARK_FOOT;
  // The slot lies at the end of the oval that looks towards Gate Avenue.
  const slot = 0.16;
  const at = (t: number, k: number): Vec => {
    const s = Math.min(Math.max(k, 0), 1);
    const nose = knots(NOSE, s) * a;
    const [mid, half] = [(nose - a) / 2, (nose + a) / 2];
    const x = mid + half * Math.cos(t);
    const z =
      knots(LEAF, s) *
      b *
      Math.sign(Math.sin(t)) *
      Math.abs(Math.sin(t)) ** 0.92;
    return put(f, x, PARK_FOOT + s * high, z);
  };
  const [from, to] = [-Math.PI + slot, Math.PI - slot];
  const net = 15.6 / high;
  const cap = 0.845;
  const angle = (u: number) => to + (from - to) * u;
  // White cap on the side of the slot, net everywhere else.
  const white = 0.95;
  g.sheet(28, 14, (u, v) => at(angle(u), net + (cap - net) * v), 38, 36);
  g.sheet(
    18,
    8,
    (u, v) => at(to - white + (from - to + white * 2) * u, cap + (1 - cap) * v),
    26,
    7,
  );
  const shell = panels("#dfe0db", 1.8, 1.7);
  for (const s of [-1, 1])
    m.sheet(
      6,
      6,
      (u, v) =>
        at(s * (to - white + (white + slot * 0.4) * u), cap + (1 - cap) * v),
      shell,
    );
  // Striped office storeys at the foot.
  const stripes = facade("#e4e5e1", "#27445c", {
    pane: 2.2,
    storey: 3.9,
    band: 0.42,
    pier: 0.03,
    depth: 0.12,
  });
  const steps = 24;
  m.sheet(steps, 1, (u, v) => at(angle(u), net * v), stripes);
  // White hoops round the lowest rows of the net, and the edge of the cap.
  const hoop = (k: number, thick: number, out: number) => {
    const ring = (o: number, y: number) =>
      Array.from({ length: steps + 1 }, (_, i): Vec => {
        const p = at(angle(i / steps), k);
        const c = f.at(-a * 0.02, 0);
        const d = Math.hypot(p[0] - c[0], p[2] - c[1]);
        return [
          p[0] + ((p[0] - c[0]) / d) * o,
          p[1] + y,
          p[2] + ((p[2] - c[1]) / d) * o,
        ];
      });
    const rows = [ring(0, 0), ring(out, 0), ring(out, thick), ring(0, thick)];
    m.sheet(
      steps,
      3,
      (u, v) => rows[Math.round(v * 3)][Math.round(u * steps)],
      WHITE,
    );
  };
  for (const y of [15.4, 21.6, 25.4, 29.2, 33]) hoop(y / high, 0.7, 0.45);
  hoop(cap, 0.5, 0.35);
  // The slot: blue glass between two white piers that end as masts.
  const pier = 3.6;
  const front = -a - 0.9;
  const ride = (z: number, x: number, y: number) => put(f, x, y, z);
  const blue = facade("#22405a", "#2c6593", {
    pane: 1.8,
    storey: 3.6,
    band: 0.08,
    pier: 0.04,
    depth: 0.05,
  });
  m.sheet(
    1,
    1,
    (u, v) => ride(pier - pier * 2 * u, front + 0.7, v * PARK_TOP * 0.93),
    blue,
  );
  const roof = PARK_TOP + 11;
  for (const s of [-1, 1]) {
    const z = s * pier;
    m.box(ride(z, front + 1.6, 0), [3.6, PARK_TOP - 2, 1.1], WHITE, f.turn);
    // Above the dome the piers thin out into two masts.
    m.sheet(
      1,
      1,
      (u, v) => ride(z, front - 0.1 + u * (v ? 0.5 : 5), PARK_TOP - 2 + v * 8),
      WHITE,
    );
    m.bar(
      [ride(z, front + 0.3, PARK_TOP), ride(z, front + 0.3, roof)],
      0.45,
      WHITE,
      6,
      0.12,
    );
    strut(
      m,
      ride(z, front + 0.6, PARK_TOP),
      ride(-z, front + 0.6, PARK_TOP + 5),
      0.6,
      WHITE,
    );
  }
}
const put = (f: Axes, u: number, y: number, v: number): Vec => {
  const [x, z] = f.at(u, v);
  return [x, y, z];
};

export function parkTowers(m: Model, g: Glazing) {
  const south = axes([-61.4, 565.6], 10.1);
  const north = axes([-23.1, 503], 28);
  parkTower(m, g, south);
  parkTower(m, g, north);
  // Podium: pale panels and dark mesh in turn, white seams between them.
  const levels: [number, number, Finish][] = [
    [0, 0.6, paint("#8b8a84")],
    [0.6, 2.4, weave("#a3a7a8", "#33373a", 0.55)],
    [2.4, 4.2, paved("#c4c1b6", 2.4, 1.8)],
    [4.2, 6.1, weave("#a3a7a8", "#33373a", 0.55)],
    [6.1, 7.8, paved("#c4c1b6", 2.4, 1.7)],
    [7.8, 9.6, weave("#a3a7a8", "#33373a", 0.55)],
    [9.6, 11.6, paved("#c4c1b6", 2.4, 2)],
  ];
  for (const [y0, y1, finish] of levels) mass(m, PARK, y0, y1, finish, null);
  floor(m, grow(PARK, -0.4), 10.6, paved("#cfccc2", 0.8, 0.8));
  // The striped block between the towers, bowed towards the street.
  const bow: Point[] = [
    [4.5, 527],
    [1.5, 545],
    [-3.5, 562],
    [-11.5, 577],
    [-34, 574],
    [-58, 551],
    [-52, 522],
    [-27, 521],
  ];
  const office = facade("#e6e7e3", "#2c3e49", {
    pane: 2.4,
    storey: 3.7,
    band: 0.55,
    pier: 0.04,
    depth: 0.35,
  });
  mass(m, bow, 10.6, 25.4, office, paved("#d2cfc6", 0.8, 0.8));
  // Round pavilion on its roof, and the arched front to Gate Avenue.
  m.solid(
    oval(12, 9, 20).map(([x, z]) => [x - 30, z + 547]),
    25.4,
    31,
    panels("#d9dad6", 1.5, 1.5),
    WHITE,
  );
  onWall(m, [-58.5, 551.5], [-52.5, 521.5], (wide) => {
    m.sheet(
      12,
      1,
      (u, v): Vec => [
        (u - 0.5) * wide,
        10.6 + v * (17 + 4.5 * Math.sin(u * Math.PI)),
        0.6,
      ],
      WHITE,
    );
    panel(
      m,
      -wide * 0.33,
      wide * 0.33,
      13,
      24.5,
      0.75,
      facade("#1c3a56", "#2a5d86", {
        pane: 2,
        storey: 3.8,
        band: 0.05,
        pier: 0.05,
        depth: 0.05,
      }),
    );
  });
  m.fine = true;
  // Pergolas and planters of the pool terrace.
  const sand = paint("#c9a37e", 0.2);
  for (const [x, z] of [
    [-3, 534],
    [-6, 549],
    [-12, 563],
  ])
    for (const s of [0, 1, 2]) {
      m.box([x - s * 1.4, 25.4, z + s * 3.2], [0.5, 3, 0.5], sand);
      m.box([x - s * 1.4, 28.4, z + s * 3.2], [1, 0.4, 3.2], sand, -0.4);
    }
  m.fine = false;
}

// ----- Emirates Financial Towers ----------------------------------------

/** One leaf: flat side from a to b, `thick` metres deep on its left. */
function leafTower(m: Model, a: Point, b: Point, thick: number, side: number) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [cx, cz] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const [nx, nz] = [cz * side, -cx * side];
  const foot = 14.5;
  const top = 135;
  const deep = (s: number) =>
    thick * Math.max(1 - Math.abs(s * 2 - 1) ** 2.7, 0) ** 0.6;
  const at = (s: number, d: number): Point => [
    a[0] + cx * long * s + nx * d,
    a[1] + cz * long * s + nz * d,
  ];
  // The roof is a quarter round: highest over the flat side.
  const roof = (d: number) => {
    const t = Math.min(d / thick, 1);
    // It curls down a little towards the flat side as well.
    return (
      top -
      27 * (1 - Math.sqrt(1 - t * t)) -
      7 * (1 - Math.min(t / 0.3, 1)) ** 2
    );
  };
  const n = 26;
  // Points crowd at the ends, where the curve is tight.
  const s = (u: number) => 0.5 - 0.5 * Math.cos(u * Math.PI);
  const glass = facade("#7c9599", "#1e6672", {
    pane: 1.5,
    storey: 4.02,
    band: 0.1,
    pier: 0.05,
    depth: 0.14,
  });
  const outer = (u: number, v: number): Vec => {
    const p = at(s(u), deep(s(u)));
    const y = roof(deep(s(u)));
    return [p[0], foot + (y - foot) * v, p[1]];
  };
  m.sheet(n, 1, side < 0 ? (u, v) => outer(1 - u, v) : outer, glass);
  m.sheet(
    n,
    6,
    (u, v): Vec => {
      const d = deep(s(u)) * (1 - (1 - v) ** 1.6);
      const [x, z] = at(s(u), d);
      return [x, roof(d) + 0.05, z];
    },
    panels("#8fa3a6", 2, 2),
    [long, thick],
  );
  // Flat side: grey metal with a few slots of glass.
  m.sheet(
    1,
    1,
    (u, v): Vec => {
      const p = at(u, 0);
      return [p[0], foot + (top - 7 - foot) * v, p[1]];
    },
    facade("#77797a", "#22323a", {
      pane: 7,
      storey: 4.02,
      band: 0.1,
      pier: 0.82,
      depth: 0.3,
    }),
  );
  // Soffit, lobby set back behind round columns.
  const ring = Array.from({ length: n + 1 }, (_, i) =>
    at(s(i / n), deep(s(i / n))),
  );
  floor(m, ring, foot, metal("#7f888b"));
  const lobby = Array.from({ length: 13 }, (_, i) =>
    at(0.06 + 0.88 * s(i / 12), deep(s(i / 12)) * 0.72),
  );
  mass(
    m,
    lobby,
    8,
    foot,
    facade("#39464b", "#27505a", {
      pane: 1.6,
      storey: 3.2,
      band: 0.05,
      pier: 0.05,
      depth: 0.1,
    }),
    null,
  );
  for (const u of [0.12, 0.26, 0.4, 0.55, 0.7, 0.85]) {
    const [x, z] = at(s(u), deep(s(u)) - 1.4);
    m.bar(
      [
        [x, 8, z],
        [x, foot, z],
      ],
      0.75,
      metal("#c3c8c9"),
      10,
    );
  }
  // Upright fins on the round front, seen from the street.
  m.fine = true;
  const fins = metal("#c5cfd0");
  for (const i of every(0.03, 0.97, 0.045)) {
    const d = deep(s(i));
    const [x, z] = at(s(i), d + 0.25);
    m.blade([x, foot, z], 0.5, roof(d) - foot, 0, fins);
  }
  m.fine = false;
  return { at, deep };
}

const EFT_PLOT: Point[] = [
  [-196, 637.5],
  [-240.5, 711],
  [-316, 666],
  [-271.5, 592],
];
export function financialTowers(m: Model) {
  const north = leafTower(m, [-280.5, 625.5], [-226, 655.5], 19, 1);
  const south = leafTower(m, [-297, 649.5], [-243.5, 680.5], 19, -1);
  // A tube runs through both leaves and ends in a round window on either side,
  // in a dark opening; a glass box joins them in the middle.
  const steel = metal("#6c7579");
  const s = 0.62;
  const pane = facade("#1a2a33", "#4f93a8", {
    pane: 2.6,
    storey: 2.6,
    band: 0.03,
    pier: 0.03,
    depth: 0.03,
  });
  for (const leaf of [north, south]) {
    const deep = leaf.deep(s);
    const run = (d0: number, d1: number, r: number, finish: Finish) => {
      const [p, q] = [leaf.at(s, d0), leaf.at(s, d1)];
      m.bar(
        [
          [p[0], 84, p[1]],
          [q[0], 84, q[1]],
        ],
        r,
        finish,
        26,
      );
    };
    run(deep - 3, deep + 4.2, 5.6, steel);
    run(deep + 4.2, deep + 4.7, 5.9, metal("#dfe3e3"));
    run(deep + 4.6, deep + 4.8, 4.9, pane);
    const [p, q] = [
      leaf.at(s - 0.11, deep + 0.35),
      leaf.at(s + 0.11, deep + 0.35),
    ];
    m.sheet(
      1,
      1,
      (u, v): Vec => {
        const c = u ? q : p;
        return [c[0], 77.5 + v * 13, c[1]];
      },
      DARK,
    );
  }
  for (const u of [-0.075, 0.075]) {
    const [c, d] = [north.at(s + u, 0), north.at(s + u, -15)];
    mass(
      m,
      [c, d],
      78.5,
      88.5,
      facade("#5c666a", "#2c4a55", {
        pane: 1.6,
        storey: 5,
        band: 0.18,
        pier: 0.06,
        depth: 0.1,
      }),
      null,
    );
  }
  const deck = [
    north.at(s - 0.075, 0),
    north.at(s + 0.075, 0),
    north.at(s + 0.075, -15),
    north.at(s - 0.075, -15),
  ];
  floor(m, deck, 88.5, DARK);
  floor(m, deck, 78.5, steel);
  // Stone base with louvres of the car park, one storey of shops above.
  const base = paved("#a7a299", 1.6, 0.8, 0.05);
  mass(m, EFT_PLOT, 0, 8, base, paved("#6f7072", 0.9, 0.9, 0.05));
  const names: Point[] = [EFT_PLOT[2], EFT_PLOT[3]];
  for (const [a, b] of [
    names,
    [EFT_PLOT[1], EFT_PLOT[2]],
    [EFT_PLOT[3], EFT_PLOT[0]],
  ])
    onWall(m, b, a, (wide) => {
      for (const x of spread(-wide / 2, wide / 2, 5))
        panel(
          m,
          x - 4.5,
          x + 4.5,
          1.2,
          6,
          0.06,
          louvres("#5b5c5a", 1.4, 0.5, 0.2),
        );
    });
  // Glass bridge building over the entrance between the leaves.
  const hall = boxRing(axes([-262, 652], 29.6), -13, 13, -5, 5);
  mass(
    m,
    hall,
    8,
    15,
    facade("#4c585c", "#2f6672", {
      pane: 1.6,
      storey: 3.5,
      band: 0.05,
      pier: 0.05,
      depth: 0.1,
    }),
    DARK,
  );
  m.fine = true;
  // Folded glass skylights on the plaza.
  for (const [x, z] of [
    [-215, 660],
    [-224, 676],
  ]) {
    const c: Vec = [x, 10.4, z];
    const r = boxRing(axes([x, z], 31), -4, 4, -4, 4);
    r.forEach(([a, b], i) => {
      const [d, e] = r[(i + 1) % 4];
      m.sheet(
        1,
        1,
        (u, v): Vec => (v ? c : [u ? d : a, 8.1, u ? e : b]),
        facade("#c9cfcf", "#4c7f96", {
          pane: 1.6,
          storey: 1.2,
          band: 0.05,
          pier: 0.05,
          depth: 0.02,
        }),
      );
    });
  }
  m.fine = false;
}

// ----- Index Tower --------------------------------------------------------

export function indexTower(m: Model) {
  const wall = stone(TAN, 0.4);
  const pale = paved("#cbb592", 3.4, 1.7, 0.5);
  const [z0, z1] = [748.6, 773.9];
  const top = 299;
  const office = facade("#4a4a47", "#2d5f70", {
    pane: 1.5,
    storey: 4.3,
    band: 0.42,
    pier: 0.03,
    depth: 0.9,
  });
  const flat = facade("#6e6c66", "#26323a", {
    pane: 2.8,
    storey: 3.72,
    band: 0.34,
    pier: 0.2,
    depth: 0.9,
  });
  const f: Axes = axes([0, 0], 0);
  // Lobby, offices, sky lobby and homes.
  slab(
    m,
    f,
    [-178.5, -101.8, z0 + 2, z1 - 2],
    0,
    11,
    facade("#23292c", "#27424c", {
      pane: 1.8,
      storey: 5.5,
      band: 0.05,
      pier: 0.05,
      depth: 0.1,
    }),
  );
  slab(m, f, [-178.5, -101.8, z0, z1], 11, 129, office, null);
  floor(m, boxRing(f, -178.5, -101.8, z0, z1), 11, DARK);
  slab(
    m,
    f,
    [-178.5, -101.8, z0 + 1.2, z1 - 1.2],
    129,
    141,
    facade("#85837c", "#2b3a42", {
      pane: 1.3,
      storey: 12,
      band: 0.04,
      pier: 0.5,
      depth: 0.6,
    }),
    null,
  );
  slab(
    m,
    f,
    [-178.6, -101.8, 749.5, 772.9],
    141,
    318,
    facade("#4a4b49", "#2a3a44", {
      pane: 2,
      storey: 3.72,
      band: 0.3,
      pier: 0.1,
      depth: 0.3,
    }),
    DARK,
  );
  // Six slim bays of flats stand proud and form the comb on the roof.
  for (const x of [-173.2, -159.6, -146.2, -132.7, -119.7, -106.6])
    slab(
      m,
      f,
      [x - 2.8, x + 2.8, z0, z1],
      141,
      326,
      [flat, metal("#7b7a74"), flat, metal("#7b7a74")],
      DARK,
    );
  // Buttresses on both long faces, thinning towards the top.
  for (const x of [-180.3, -152.6, -126.3, -100.1])
    for (const [z, s] of [
      [z0, -1],
      [z1, 1],
    ]) {
      const [a, b] = [x - 1.65, x + 1.65];
      const out = z + s * 4.9;
      const lip = z + s * 0.9;
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          s > 0 ? a + 3.3 * u : b - 3.3 * u,
          v * top,
          v ? lip : out,
        ],
        pale,
      );
      for (const q of [a, b])
        m.sheet(
          1,
          1,
          (u, v): Vec => [q, v * top, u ? (v ? lip : out) : z - s],
          pale,
        );
      m.box([x, top - 0.2, z + s * 0.2], [3.3, 0.4, 2], wall);
    }
  // End walls: two leaning piers with an open shaft between them.
  for (const [x, foot, s] of [
    [-90, -76.8, 1],
    [-190.4, -203.5, -1],
  ])
    for (const [a, b] of [
      [749.7, 753],
      [769.7, 773],
    ]) {
      const inner = s > 0 ? -98.4 : -182;
      for (const z of [a, b])
        m.sheet(
          1,
          1,
          (u, v): Vec => [u ? inner : v ? x : foot, v * top, z],
          pale,
        );
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          v ? x : foot,
          v * top,
          s > 0 ? b - (b - a) * u : a + (b - a) * u,
        ],
        wall,
      );
      m.box(
        [(x + inner) / 2, top - 0.2, (a + b) / 2],
        [Math.abs(x - inner), 0.4, 3.3],
        wall,
      );
    }
  for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [-98.4, -90.5] : [-190, -182];
    // Dark glass shaft below, cross beams with louvres behind them above.
    slab(
      m,
      f,
      [Math.min(a, b), Math.max(a, b) - (s > 0 ? 2.5 : 0), 753, 769.7],
      0,
      129,
      facade("#17191b", "#1c2a33", {
        pane: 2.2,
        storey: 4.3,
        band: 0.06,
        pier: 0.06,
        depth: 0.05,
      }),
      DARK,
    );
    const back = s > 0 ? -98.2 : -182.2;
    m.sheet(
      1,
      1,
      (u, v): Vec => [back, 129 + v * 171, 753 + 16.7 * u],
      louvres("#8d8778", 4, 1.24, 0.4),
    );
    for (const y of [150, 178, 206, 234, 262, 291])
      m.box([(a + b) / 2, y, 761.4], [Math.abs(b - a) + 1, 2.4, 16.8], wall);
  }
  // Glass canopy over the doors on both long sides.
  for (const [z, s] of [
    [z0, -1],
    [z1, 1],
  ])
    m.box([-140, 10.6, z + s * 4.5], [84, 0.5, 9], metal("#3a3d3f"));
  m.fine = true;
  // Sun shades of the offices, a metre deep, on both faces.
  for (const [z, turn] of [
    [z1, 0],
    [z0, Math.PI],
  ]) {
    const rows = new Faces();
    for (const [a, b] of [
      [-178.6, -154.3],
      [-151, -128],
      [-124.7, -101.8],
    ]) {
      const [l, r] = turn ? [-b, -a] : [a, b];
      for (const y of every(12.4, 126, 4.3))
        rows.slab(boxy(l, r, 1.1), y - 0.4, y + 0.55, true);
    }
    m.at(0, 0, z, turn, () => rows.into(m, metal("#55534d"), DARK));
  }
  m.fine = false;
  floor(
    m,
    boxRing(f, -210, -45, 737, 783),
    0.16,
    paved("#6d6a64", 1.2, 0.6, 0.05),
  );
}

// ----- DIFC Living and Innovation Two ------------------------------------

export function difcLiving(m: Model, letters: ReturnType<typeof name>[]) {
  const bronze = "#5a5048";
  const fin = metal("#6b5f55");
  const base: Point[] = [
    [-79.5, 687.2],
    [-62.4, 696.9],
    [-51.5, 676],
    [-57, 640],
    [-83.8, 636.3],
    [-95.6, 629.1],
    [-112.7, 661.2],
    [-109.7, 670.2],
  ];
  const lobby = facade(bronze, "#34474d", {
    pane: 3.2,
    storey: 4.6,
    band: 0.12,
    pier: 0.16,
    depth: 0.7,
  });
  mass(m, grow(base, -1.4), 0, 14, lobby, null);
  const silver = facade("#b9c8cc", "#5f8f9e", {
    pane: 2.9,
    storey: 4.4,
    band: 0.07,
    pier: 0.05,
    depth: 0.1,
  });
  mass(m, base, 14, 29.4, silver);
  floor(m, base, 14, metal("#8c8a84"));
  const upper: Point[] = base.map(([x, z]) => [
    -84 + (x + 84) * 0.93 - 3,
    660 + (z - 660) * 0.93 + 1,
  ]);
  mass(m, upper, 29.4, 45.5, silver);
  floor(m, upper, 29.4, metal("#8c8a84"));
  // The drum over the corner on its white disc.
  const mid: Point = [-55.5, 654.5];
  const disc = Array.from({ length: 28 }, (_, i): Point => {
    const a = (i / 28) * Math.PI * 2;
    const r = 17.5 + 2.2 * Math.cos(2 * a - 2.2) + 1.2 * Math.cos(3 * a);
    return [mid[0] + Math.cos(a) * r, mid[1] + Math.sin(a) * r];
  });
  mass(m, disc, 30, 31.2, WHITE, WHITE);
  floor(m, disc, 29.98, paint("#efefea", 0.3));
  mass(
    m,
    grow(disc, -1.4),
    31.2,
    45,
    facade(bronze, "#2f5f7a", {
      pane: 1.9,
      storey: 4.5,
      band: 0.08,
      pier: 0.18,
      depth: 0.7,
    }),
  );
  // The tower: glass corners, bronze grid between them, louvred crown.
  const f = axes([-75.1, 663.1], 28.1);
  const [a, b] = [19.4, 12.5];
  const grid = facade("#7a6a5c", "#263640", {
    pane: 3.1,
    storey: 3.45,
    band: 0.24,
    pier: 0.34,
    depth: 1.1,
  });
  const blue = facade("#5f7d90", "#2f6688", {
    pane: 1.6,
    storey: 3.45,
    band: 0.1,
    pier: 0.05,
    depth: 0.06,
  });
  slab(m, f, [-a, a, -b, b], 45.5, 171, blue, null);
  slab(m, f, [-a + 6, a - 6, -b - 0.7, b + 0.7], 47, 171, grid, null);
  slab(m, f, [-a - 0.7, a + 0.7, -b + 5, b - 5], 47, 171, grid, null);
  slab(
    m,
    f,
    [-a - 0.2, a + 0.2, -b - 0.2, b + 0.2],
    108,
    112,
    paint("#3a332d"),
    null,
  );
  slab(
    m,
    f,
    [-a + 1.5, a - 1.5, -b + 1.5, b - 1.5],
    171,
    185.2,
    louvres("#7c6858", 3, 0.7, 0.3),
    ROOF,
  );
  within(m, f, () => {
    const bars = new Faces();
    for (const [w, d, turn] of [
      [a, b, 0],
      [b, a, Math.PI / 2],
      [a, b, Math.PI],
      [b, a, -Math.PI / 2],
    ])
      m.at(Math.sin(turn) * d, 0, Math.cos(turn) * d, turn, () => {
        ribs(
          bars,
          [-w + 0.4, -w + 5.4, w - 5.4, w - 0.4],
          45.5,
          173,
          0.7,
          1.2,
        ).into(m, fin);
      });
  });
  m.fine = true;
  for (const [i, p] of disc.entries()) {
    if (i % 2) continue;
    const [x, z] = mix(p, mid, 0.06);
    m.blade([x, 31.2, z], 0.9, 14.4, 0, fin);
  }
  m.fine = false;
  const sign = name("DIFC", 15, "#1b1c1e", [[[0, 0, 0], 0]], { reach: 700 });
  sign.rotation.set(Math.PI / 2, 0, -0.6);
  sign.position.set(mid[0] + 6, 29.8, mid[1] + 1);
  letters.push(sign);
}

// ----- Innovation One ------------------------------------------------------

export function innovationOne(m: Model) {
  const f = axes([-333.1, 810.9], 32.2);
  const [a, b] = [19.9, 26.6];
  const sand = "#bdb2a0";
  const fins = facade(sand, "#2b4a5c", {
    pane: 2.7,
    storey: 8,
    band: 0.06,
    pier: 0.42,
    depth: 0.7,
  });
  const base = facade(sand, "#33403f", {
    pane: 3.4,
    storey: 6.4,
    band: 0.12,
    pier: 0.3,
    depth: 0.8,
  });
  const brown = paint("#6e4c3a", 0.25);
  slab(
    m,
    f,
    [-a - 2, a + 6, -b - 3, b + 3],
    0,
    12.8,
    base,
    paved("#c4beb2", 1, 1, 0.08),
  );
  // Set-back storey behind round columns, then boxes that slide past each other.
  slab(
    m,
    f,
    [-a + 4, a - 4, -b + 4, b - 4],
    12.8,
    18.4,
    facade("#2a2f31", "#2f4a55", {
      pane: 1.8,
      storey: 5.6,
      band: 0.05,
      pier: 0.05,
      depth: 0.1,
    }),
    null,
  );
  for (const [u, v] of [-1, 1].flatMap((s) =>
    [-22, -11, 0, 11, 22].map((k): Point => [s * (a - 1.8), k]),
  )) {
    const [x, z] = f.at(u, v);
    m.bar(
      [
        [x, 12.8, z],
        [x, 18.4, z],
      ],
      0.5,
      metal("#c9ccca"),
      8,
    );
  }
  const box = (q: [number, number, number, number], y0: number, y1: number) => {
    slab(m, f, q, y0, y1, fins);
    floor(m, boxRing(f, ...q), y0, brown);
  };
  box([-a, a, -b, b], 18.4, 34.4);
  // Corner terraces are cut out of the middle boxes.
  box([-a, a - 9, -b, b], 34.4, 42.4);
  box([a - 9, a, -b + 15, b], 34.4, 42.4);
  box([-a + 9, a, -b, b - 1], 42.4, 50.4);
  box([-a, -a + 9, -b, b - 16], 42.4, 50.4);
  box([-a, a, -b, b], 50.4, 58.4);
  slab(
    m,
    f,
    [-3, 3, -b - 0.5, b + 0.5],
    18.4,
    60,
    facade("#3b4246", "#2b5063", {
      pane: 1,
      storey: 4,
      band: 0.1,
      pier: 0.22,
      depth: 0.5,
    }),
    DARK,
  );
  slab(
    m,
    f,
    [-a + 1, a - 1, -b + 1, b - 1],
    58.4,
    62.6,
    louvres("#54504a", 1.3, 4, 0.25),
    ROOF,
  );
}

// ----- Central Park Towers -------------------------------------------------

export function centralParkTowers(m: Model, g: Glazing) {
  const black = facade("#23282c", "#1c262e", {
    pane: 1.5,
    storey: 3.9,
    band: 0.05,
    pier: 0.05,
    depth: 0.03,
  });
  for (const [ring, high, fall, way] of BLADES) {
    const d = (way * Math.PI) / 180;
    const [dx, dz] = [Math.sin(d), -Math.cos(d)];
    const along = ring.map(([x, z]) => x * dx + z * dz);
    const [lo, hi] = [Math.min(...along), Math.max(...along)];
    const top = (x: number, z: number) =>
      high - (fall * (x * dx + z * dz - lo)) / (hi - lo);
    g.walls(ring, 20, top, 1.5, 3.9, "squares");
    floor(m, ring, top, metal("#8b979d"));
    floor(m, ring, 20, metal("#6b7276"));
  }
  for (const [ring, y0, y1] of CORES) mass(m, ring, y0, y1, black, DARK);
  const glass = facade("#8f9a9d", "#2b4751", {
    pane: 2.6,
    storey: 5,
    band: 0.05,
    pier: 0.05,
    depth: 0.1,
  });
  for (const [ring, y0, y1] of LOBBIES) {
    if (y0)
      mass(
        m,
        grow(ring, -2.6),
        10,
        y1,
        y0 > 5 && ring.length === 12 ? glass : paint("#55514a"),
        null,
      );
    else mass(m, grow(ring, -3), 0, 10, glass, null);
  }
  for (const [x, z] of COLUMNS)
    m.bar(
      [
        [x, 0, z],
        [x, 20, z],
      ],
      0.42,
      metal("#b9bdbb"),
      6,
    );
  // Parking deck: sand coloured edges with hedges, dark slats between them.
  const edge = paint("#aa9c84", 0.08);
  const slats = louvres("#6b604f", 40, 0.55, 0);
  mass(
    m,
    grow(DECK_RING, -0.7),
    0,
    11.6,
    slats,
    paved("#b9b2a4", 1.2, 0.6, 0.05),
  );
  const n = DECK_RING.length;
  for (const y of [3.3, 6.6, 9.9]) {
    m.sheet(
      n,
      1,
      (u, v): Vec => {
        const [x, z] = DECK_RING[Math.round(u * n) % n];
        return [x, y + v * 1.5, z];
      },
      edge,
    );
    m.sheet(
      n,
      1,
      (u, v): Vec => {
        const [x, z] = (v ? DECK_RING : INNER)[Math.round(u * n) % n];
        return [x, y, z];
      },
      DARK,
    );
  }
}
const INNER = grow(DECK_RING, -0.9);

// ----- The Maze Tower --------------------------------------------------------

/**
 * The maze on both fronts, line by line from a photograph: storey, first and
 * last column of every balcony, then column, first and last storey of the walls
 * between them. Twelve columns, storeys counted from the lobby.
 */
const FLOORS: [number, number, number][] = [
  [1, 1, 11],
  [4, 5, 7],
  [5, 9, 11],
  [2, 2, 4],
  [4, 1, 4],
  [8, 1, 4],
  [3, 0, 3],
  [2, 6, 10],
  [4, 8, 10],
  [7, 8, 11],
  [11, 8, 11],
  [3, 7, 9],
  [6, 10, 12],
  [6, 6, 8],
  [5, 2, 6],
  [7, 2, 4],
  [6, 3, 5],
  [9, 0, 5],
  [9, 6, 9],
  [10, 1, 6],
  [14, 1, 5],
  [8, 8, 10],
  [10, 7, 10],
  [12, 3, 12],
  [11, 2, 5],
  [13, 2, 11],
  [14, 7, 10],
  [18, 7, 10],
  [15, 8, 10],
  [16, 10, 12],
  [15, 0, 5],
  [20, 1, 5],
  [16, 2, 4],
  [19, 2, 11],
  [17, 9, 11],
  [18, 3, 5],
  [17, 5, 7],
  [20, 7, 12],
  [22, 7, 10],
  [21, 0, 4],
  [21, 6, 9],
  [22, 1, 5],
  [24, 1, 3],
  [26, 1, 5],
  [23, 6, 11],
  [23, 2, 4],
  [25, 2, 11],
  [24, 7, 12],
  [26, 8, 10],
  [27, 0, 6],
  [27, 7, 9],
  [28, 1, 7],
  [32, 1, 5],
  [28, 8, 10],
  [29, 5, 8],
  [30, 3, 5],
  [29, 9, 11],
  [29, 2, 4],
  [31, 2, 6],
  [30, 6, 12],
  [31, 8, 11],
  [35, 7, 11],
  [32, 8, 10],
  [34, 8, 10],
  [33, 7, 9],
  [33, 0, 4],
  [34, 1, 7],
  [38, 1, 5],
  [36, 3, 5],
  [39, 0, 5],
  [35, 2, 6],
  [37, 2, 4],
  [36, 6, 12],
  [37, 7, 11],
  [41, 8, 11],
  [38, 8, 10],
  [40, 7, 10],
  [39, 6, 9],
  [40, 1, 6],
  [44, 1, 5],
  [41, 2, 5],
  [43, 2, 4],
  [42, 4, 7],
  [44, 6, 10],
  [42, 8, 12],
  [43, 7, 11],
  [45, 9, 11],
  [45, 0, 4],
  [45, 5, 7],
  [46, 1, 6],
  [50.4, 1, 3],
  [48, 3, 6],
  [50.4, 4, 5],
  [47, 2, 5],
  [49, 2, 3],
  [49, 5, 7],
  [46, 7, 9],
  [47, 8, 11],
  [48, 10, 12],
  [49, 9, 11],
  [50.4, 9, 11],
];
const WALLS: [number, number, number][] = [
  [6, 0, 1],
  [1, 1, 2],
  [5, 1, 4],
  [11, 1, 5],
  [9, 5, 6],
  [4, 2, 4],
  [1, 4, 8],
  [6, 2, 3],
  [10, 2, 4],
  [8, 4, 7],
  [11, 7, 11],
  [7, 3, 5],
  [6, 5, 8],
  [2, 5, 7],
  [5, 6, 9],
  [7, 7, 9],
  [6, 9, 11],
  [1, 10, 14],
  [10, 8, 10],
  [7, 10, 12],
  [2, 11, 13],
  [11, 13, 15],
  [6, 13, 16],
  [7, 14, 18],
  [8, 15, 17],
  [10, 15, 16],
  [5, 15, 16],
  [1, 16, 20],
  [5, 20, 24],
  [2, 16, 19],
  [4, 16, 17],
  [11, 17, 19],
  [9, 16, 17],
  [6, 18.5, 27],
  [3, 17, 18],
  [5, 17, 18],
  [10, 20, 22],
  [1, 22, 26],
  [11, 21, 23],
  [4, 23, 25],
  [11, 25, 29],
  [10, 26, 28],
  [7, 26, 28],
  [1, 28, 32],
  [5, 32, 34],
  [8, 28, 29],
  [5, 29, 30],
  [2, 29, 31],
  [6, 30, 33],
  [11, 31, 35],
  [7, 31, 35],
  [10, 32, 34],
  [1, 34, 38],
  [5, 36, 39],
  [2, 35, 37],
  [6, 35, 38],
  [7, 37, 39],
  [11, 37, 41],
  [10, 38, 40],
  [7, 40, 42],
  [6, 39, 41],
  [1, 40, 44],
  [5, 43, 46],
  [2, 41, 43],
  [6, 42, 44],
  [8, 44, 46],
  [11, 43, 45.5],
  [1, 46, 50.4],
  [6, 46, 48],
  [4, 48, 50.4],
  [5, 50.4, 51.5],
  [2, 47, 49],
  [7, 46, 51.5],
  [8, 47, 50.4],
  [11, 46, 47],
  [9, 48, 49],
  [11, 49, 50.4],
];

export function mazeTower(m: Model) {
  const f = axes([20.6, -157], 32.7);
  const [a, b] = [15.4, 17.2];
  const top = 203;
  const granite = paved("#5e4c42", 1.6, 0.8, 0.02);
  const pale = paved("#8d7565", 2, 1, 0.12);
  const black = paint("#241f1d");
  const dark = facade("#2a2624", "#222a30", {
    pane: 1.7,
    storey: 3.52,
    band: 0.1,
    pier: 0.08,
    depth: 0.2,
  });
  const flank = facade("#5e4c42", "#5b6a72", {
    pane: 3.4,
    storey: 3.52,
    band: 0.4,
    pier: 0.44,
    depth: 0.5,
  });
  // Granite flanks with windows, dark glass behind the balconies.
  slab(m, f, [-a, a, -b, b], 0, top, [flank, dark, flank, dark], ROOF);
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      slab(
        m,
        f,
        [
          Math.min(s * (a + 0.3), s * (a - 5)),
          Math.max(s * (a + 0.3), s * (a - 5)),
          Math.min(t * (b + 0.3), t * 10.4),
          Math.max(t * (b + 0.3), t * 10.4),
        ],
        0,
        top + 1.4,
        granite,
        granite,
      );
  const [cell, storey, foot, out] = [1.7, 3.52, 11.5, 1.9];
  const x = (c: number) => (c - 6) * cell;
  const y = (r: number) => foot + r * storey;
  within(m, f, () => {
    for (const s of [-1, 1])
      m.at(s * a, 0, 0, (s * Math.PI) / 2, () => {
        const bars = new Faces();
        const glass = new Faces();
        const glow = new Faces();
        const line = (x0: number, x1: number, y0: number, y1: number) =>
          glow.quad(
            [x0, y0, out + 0.04],
            [x1, y0, out + 0.04],
            [x1, y1, out + 0.04],
            [x0, y1, out + 0.04],
          );
        for (const [r, c, d] of FLOORS) {
          line(x(c) - 0.2, x(d) + 0.2, y(r) - 0.45, y(r));
          bars.slab(
            boxy(x(c) - 0.25, x(d) + 0.25, out),
            y(r) - 0.75,
            y(r) + 0.02,
            true,
          );
          glass.band(boxy(x(c), x(d), out - 0.12), y(r), y(r) + 1);
        }
        for (const [c, r, q] of WALLS) {
          line(x(c) - 0.2, x(c) + 0.2, y(r), y(q));
          ribs(bars, [x(c)], y(r), y(q), 0.5, out);
        }
        for (const c of [0, 12]) line(x(c) - 0.2, x(c) + 0.2, foot, y(50));
        line(x(0), x(12), foot - 0.3, foot + 0.15);
        glow.into(m, lamp("#a08d7e", 0.75));
        m.fine = true;
        bars.into(m, pale, DARK);
        glass.into(m, metal("#6f8894"));
        m.fine = false;
        // The round sign over the maze and the tall glass lobby below it.
        m.box([0, y(50.6), 0.2], [21.6, 23, 3.2], black);
        const ring = (r: number, z: number, finish: Finish) =>
          m.bar(
            [
              [0, y(53.8), 1.6],
              [0, y(53.8), z],
            ],
            r,
            finish,
            28,
          );
        ring(8.1, 1.9, lamp("#a08d7e", 0.75));
        ring(7.7, 2, black);
        ring(4.5, 2.1, lamp("#dfe9ee", 0.9));
        panel(
          m,
          -10.4,
          10.4,
          0,
          foot,
          0.6,
          facade("#a9b8b2", "#6f8f88", {
            pane: 2.4,
            storey: 4,
            band: 0.02,
            pier: 0.02,
            depth: 0.05,
          }),
        );
        for (const c of [2.9, 8.2])
          m.box([x(c), 0, 1.2], [1.6, foot, 1.4], pale);
        m.box([0, foot - 0.8, 1.2], [21.4, 0.8, 2.4], pale);
      });
  });
}

// ----- Al Attar Tower --------------------------------------------------------

export function alAttarTower(m: Model) {
  const ring: Point[] = ATTAR;
  const [cx, cz] = [-176.7, 164.8];
  const teal = facade("#6fb3aa", "#1d8f8a", {
    pane: 1.9,
    storey: 1.95,
    band: 0.06,
    pier: 0.05,
    depth: 0.03,
  });
  const gold = facade("#b99a4e", "#d6b45c", {
    pane: 1.15,
    storey: 1.95,
    band: 0.06,
    pier: 0.06,
    depth: 0.04,
  });
  const top = 126;
  mass(m, ring, 0, top, teal, ROOF);
  mass(m, grow(ring, -5), top, 130, metal("#8c9a95"), ROOF);
  // Gold bays: a long piece at the top, two short rolls, a long one, then rolls.
  const stack = ([x, z]: Point, up: number, r: number) => {
    const pieces: [number, number][] = [
      [0, 23],
      [up - 6, up + 4],
      [up + 7, up + 34],
      [up + 37, up + 40.5],
      [up + 43, up + 46.5],
    ];
    for (const k of [0, 1, 2, 3])
      if (27 + k * 7 < up - 9) pieces.push([27 + k * 7.6, 30.4 + k * 7.6]);
    pieces.push([up + 49, Math.min(top + 3.5, up + 72)]);
    for (const [y0, y1] of pieces) {
      if (y0 >= y1) continue;
      m.solid(
        oval(r, r, 10).map(([p, q]) => [x + p, z + q]),
        y0,
        y1,
        gold,
        paint("#7c6430"),
      );
      floor(
        m,
        oval(r, r, 10).map(([p, q]) => [x + p, z + q]),
        y0,
        paint("#5a4a26"),
      );
    }
  };
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (long < 14) return;
    for (const [t, up] of [
      [0.2, 48],
      [0.8, 57],
    ]) {
      const [x, z] = mix(p, q, t);
      const d = Math.hypot(x - cx, z - cz);
      stack([x + ((x - cx) / d) * 0.6, z + ((z - cz) / d) * 0.6], up, 2.5);
    }
  });
}
const ATTAR: Point[] = [
  [-178.1, 148.0],
  [-180.5, 147.4],
  [-182.2, 149.1],
  [-193.3, 167.4],
  [-193.9, 169.8],
  [-192.2, 171.5],
  [-175.4, 181.6],
  [-173.0, 182.2],
  [-171.3, 180.5],
  [-160.2, 162.2],
  [-159.6, 159.8],
  [-161.3, 158.1],
];

// ----- groups of neighbours ----------------------------------------------------

/** Park Towers, Emirates Financial Towers, Index Tower and DIFC Living. */
export const SOUTH: Point = [-130, 640];
export function difcSouth() {
  const letters: ReturnType<typeof name>[] = [];
  const { m, g, x, z } = around(SOUTH, (model, glazing) => {
    parkTowers(model, glazing);
    financialTowers(model);
    indexTower(model);
    difcLiving(model, letters);
    innovationOne(model);
  });
  for (const o of letters) {
    o.position.x -= SOUTH[0];
    o.position.z -= SOUTH[1];
  }
  const finance = name("Emirates Financial Towers", 21, "#e8e8e4", [
    plaque(SOUTH, EFT_PLOT[3], EFT_PLOT[2], 0.3, 7),
  ]);
  return joined(m.build(), g.build(x, z), finance, ...letters);
}

export const PARK_TOWERS: Point = [-405, 930];
export function difcWest() {
  const { m, g, x, z } = around(PARK_TOWERS, centralParkTowers);
  return joined(m.build(), g.build(x, z));
}

/** Two towers on the Sheikh Zayed Road side. */
export const ROAD_SIDE: Point = [-78, 4];
export function difcRoadside() {
  const { m } = around(ROAD_SIDE, (model) => {
    mazeTower(model);
    alAttarTower(model);
  });
  return joined(m.build());
}

export const CENTRE: Point = [105, 215];
export function difcCentre() {
  const { m, g, x, z } = around(CENTRE, (model, glazing) => {
    brookfield(model, glazing);
    currencyHouse(model);
    ritz(model);
  });
  const drive = HOTEL_DRIVE.map((way) => ({
    ...way,
    line: way.line.map(([u, v]): Point => [u - CENTRE[0], v - CENTRE[1]]),
  }));
  return joined(
    cutOut(m.build(), drive),
    g.build(x, z),
    name("AL FATTAN CURRENCY HOUSE", 15, "#e6e2d6", [
      plaque(CENTRE, [236.2, 253.1], [272.1, 227], 0.34, 7),
    ]),
    name("THE RITZ-CARLTON", 13, "#8c7a5c", [
      plaque(CENTRE, [32, 71.7], [11.6, 109.8], 0.5, 40.6, 0.5),
    ]),
  );
}

export const DAMAN: Point = [305, 377];
export function difcDaman() {
  const { m } = around(DAMAN, burjDaman);
  return joined(
    m.build(),
    name("BURJ DAMAN", 9, "#5c5140", [
      plaque(DAMAN, [262, 302], [232, 386], 0.18, 1.2, 0.3),
    ]),
  );
}
