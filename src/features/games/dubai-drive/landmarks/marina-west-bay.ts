// The towers between Marina Quays and Park Island: Bay Central with the
// InterContinental, Continental Tower, Pier 8, Shahla Tower and LIV Residence.
import { facade, louvres, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  type Bay,
  blank,
  boxOf,
  decks,
  facingOut,
  type Place,
  RAIL,
  type Slab,
  windows,
} from "./marina-west-kit";
import { PLANS } from "./marina-west-plans";
import { bayPodium } from "./marina-west-podium";

const lid = paint("#98938a");
const GREY = "#bcbfc0";
const grey = paint(GREY, 0.14);
const white = paint("#e0e1de", 0.16);
const blue = windows("#48637c", "#1d5388", 1.5, 0.13, 0.06, 0.08);
const net = windows(GREY, "#1c4266", 2.1, 0.26, 0.3, 0.35);
const doors = windows("#7d868c", "#1b3f63", 2.6, 0.1, 0.08, 0.9);
const slab = (out: number, more: Partial<Slab> = {}): Slab => ({
  out,
  edge: white,
  rail: RAIL,
  ...more,
});

/** One of the three blue towers of Bay Central; `end` faces the canal. */
function bayTower(
  place: Place,
  ring: Point[],
  end: number,
  floors: number,
  high: number,
  plain = false,
) {
  const t = place.tower(ring, end);
  const { w, d } = t;
  const F = 3.35;
  const base = 17.4;
  const top = base + floors * F;
  const frame = blank(GREY);
  const cut = base + floors * 0.32 * F;
  const long: Bay[] = [
    { w: 1, look: frame, out: 0.5 },
    { w: 3.6, look: blue },
    { w: 1.3, look: frame, out: 0.6, y: [undefined, top - 6 * F] },
    { w: 7.4, look: net, out: 0.3 },
    { w: 3, look: blue, bow: 0.3 },
    { w: 1.1, look: frame, out: 0.6, y: [cut, top - 3 * F] },
    { w: d - 24.6, look: net, out: 0.45 },
    { w: 3.4, look: blue },
    { w: 3.8, look: doors, slab: slab(1.2, { free: [0, -1] }) },
  ];
  const short: Bay[] = [
    { w: 1.9, look: doors, slab: slab(1, { free: [-1, 0] }) },
    { w: 1, look: frame, out: 0.6 },
    { w: 3.3, look: blue },
    { w: w - 12.4, look: doors, slab: slab(1.1, { swell: 0.5 }) },
    { w: 3.3, look: blue },
    { w: 1, look: frame, out: 0.6 },
    { w: 1.9, look: doors, slab: slab(1, { free: [0, -1] }) },
  ];
  t.draw((m) => {
    t.walls(
      { front: short, right: long, back: short, left: [...long].reverse() },
      base - 0.6,
      top,
      F,
      grey,
    );
    // The glass goes on above the roof, falls in a curve and carries fins.
    const drop = high - top;
    const at = (z: number) => {
      const u = 0.5 - z / d;
      return (
        top +
        drop * (plain ? 0.55 : 0.34) +
        drop * (plain ? 0.45 : 0.66) * (1 - u ** 1.7)
      );
    };
    const skin = facade("#5b7489", "#2b639a", {
      pane: 1.5,
      storey: F,
      band: 0.08,
      pier: 0.05,
      depth: 0.05,
    });
    for (const s of [-1, 1])
      m.sheet(
        10,
        1,
        (u, v): Vec => {
          const z = s > 0 ? d / 2 - u * d : -d / 2 + u * d;
          return [s * (w / 2 - 0.2), top - 0.4 + (at(z) - top + 0.4) * v, z];
        },
        skin,
      );
    for (const s of [-1, 1])
      m.box(
        [0, top - 0.4, s * (d / 2 - 0.2)],
        [w - 0.4, at((s * d) / 2) - top - 1, 0.3],
        s > 0 ? grey : skin,
      );
    m.fine = true;
    for (let i = 0; i <= 8; i++) {
      const z = d / 2 - 1 - (i / 8) * (d - 2);
      for (const s of [-1, 1])
        m.box(
          [s * (w / 2 + 0.1), top - 1, z],
          [0.8, at(z) - top + 2, 0.35],
          white,
        );
    }
    m.fine = false;
    m.solid(
      boxOf(-w / 2 + 3, w / 2 - 3, -d / 2 + 6, d / 2 - 8),
      top - 1,
      top + 4.5,
      louvres("#a9adae", 6, 0.5),
      lid,
    );
    if (!plain) {
      // The highest corner ends in a point.
      m.solid(
        [
          [-w / 2 - 0.3, d / 2 + 0.3],
          [-w / 2 + 6, d / 2 + 0.3],
          [-w / 2 - 0.3, d / 2 - 7],
        ],
        top,
        high - 1,
        grey,
        lid,
      );
      m.bar(
        [
          [-w / 2 + 0.3, high - 2, d / 2 - 0.3],
          [-w / 2 + 0.3, high + 4.5, d / 2 - 0.3],
        ],
        0.5,
        white,
        4,
        0.05,
      );
    }
    m.solid(
      boxOf(-w / 2 + 0.4, w / 2 - 0.4, -d / 2 + 0.4, d / 2 - 0.4),
      -2.5,
      base,
      facade("#6e7a82", "#22405c", {
        pane: 1.6,
        storey: 4.4,
        band: 0.08,
        pier: 0.06,
        depth: 0.2,
      }),
      lid,
    );
  });
  return t;
}

const CREAM = "#d9ceba";
const cream = paint(CREAM, 0.18);

/** The base of Bay Central: dark glass between pale posts over shops. */
function bayBase(place: Place) {
  // West of the frames on the bay, which stand in a file of their own.
  const line: Point[] = [
    [-252, -44],
    [-246, -28],
    [-226, -24],
    [-196, -25],
    [-168, -28],
    [-146, -39],
  ];
  const ring: Point[] = [
    ...line,
    [-157, -48.4],
    [-141.6, -67],
    [-196, -100],
    [-222, -80],
    [-244, -56],
  ];
  const top = 16.6;
  place.m.plate({ y: top - 0.6, p: place.ring(ring) }, paint("#b0a898"));
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l / 10), 1);
    const bays: Bay[] = [];
    for (let k = 0; k < n; k++) {
      const tall = (i * 2 + k) % 5 === 1;
      bays.push({
        w: 1.3,
        look: blank(CREAM),
        out: 1.1,
        y: [-2.5, tall ? top + 2.4 : top],
      });
      bays.push({
        w: 7.4,
        look: windows("#4d5960", "#21354a", 1.6, 0.12, 0.05, 0.3),
        y: [5, top - 1],
      });
    }
    place.wall(a, b, -2.5, top, 3.7, bays, cream);
    // Shops under a pale beam, and pale panels set at random in the glass.
    place.wall(
      a,
      b,
      -2.5,
      5,
      5,
      [{ w: 1, look: windows("#8d8a80", "#3b4648", 3.4, 0.05, 0.08, 0.4) }],
      cream,
      -0.4,
    );
    place.wall(a, b, 4.6, 6.2, 1.6, [{ w: 1, look: blank(CREAM) }], cream, 1.2);
    place.wall(
      a,
      b,
      top - 1.6,
      top + 0.4,
      2,
      [{ w: 1, look: blank(CREAM) }],
      cream,
      0.7,
    );
    place.m.fine = true;
    const [p, q] = place.ring([a, b]);
    const e: Point = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    const turn = Math.atan2(-e[1], e[0]);
    for (let k = 0; k < l / 4; k++) {
      const r = ((k * 7 + i * 3) % Math.max(Math.floor(l / 3), 1)) * 3 + 2;
      if (r > l - 2) continue;
      place.m.box(
        [
          p[0] + e[0] * r - e[1] * 0.25,
          7.4 + ((k * 5 + i) % 3) * 2.6,
          p[1] + e[1] * r + e[0] * 0.25,
        ],
        [2.8, 0.9, 0.2],
        cream,
        turn,
      );
    }
    place.m.fine = false;
  }
  bayPodium(place);
  // Towards the street the parking floors are closed.
  const back: Point[] = [
    [-131, -149],
    [-146, -158],
    [-163, -153],
    [-176, -133],
    [-196, -100],
    [-222, -80],
    [-244, -56],
    line[0],
  ];
  for (let i = 0; i + 1 < back.length; i++) {
    const [a, b] = [back[i], back[i + 1]];
    place.wall(
      a,
      b,
      -2.5,
      top,
      4.6,
      [{ w: 1, look: windows(CREAM, "#38424a", 5, 0.45, 0.2, 0.4) }],
      cream,
    );
  }
  place.sign(
    [-168, -28],
    [-196, -25],
    14,
    5.4,
    "BAY CENTRAL",
    0.9,
    "#33302c",
    true,
    1.4,
  );
}

/** Continental Tower, 103 m: white slabs, a blue strip and a checked crown. */
function continental(place: Place) {
  const t = place.tower(PLANS.continental, 141);
  const { w, d } = t;
  const F = 3.3;
  const base = 15.4;
  const top = base + 27 * F;
  const pale = windows("#d8d6cd", "#1f4a75", 2.7, 0.3, 0.4, 0.5);
  const open = windows("#cfccc2", "#274a68", 3, 0.12, 0.08, 1.1);
  const sky = windows("#2b5f93", "#1c5792", 1.5, 0.1, 0.05, 0.05);
  const deep = (free: Point): Slab => ({
    out: 1.7,
    free,
    edge: white,
    rail: RAIL,
  });
  t.draw((m) => {
    t.walls(
      {
        front: [
          { w: 5, look: open, slab: { ...deep([-1.5, 0]), every: 1 } },
          { w: 5.6, look: sky, out: 0.8 },
          { w: 5.4, look: open, slab: deep([0, 0]) },
          { w: 7.4, look: sky, out: 0.9 },
          { w: w - 23.4, look: open },
        ],
        right: [
          { w: 7.6, look: open, slab: deep([-1.4, 0]) },
          { w: 3.6, look: pale },
          { w: 7, look: open, slab: deep([0, 0]) },
          { w: 2.6, look: sky, out: 0.4 },
          { w: 1.4, look: blank("#d8d6cd"), out: 0.4 },
          { w: d - 30, look: open, slab: deep([0, 0]) },
          { w: 7.8, look: open, slab: deep([0, -1.4]) },
        ],
        back: [
          { w: 8.8, look: open, slab: deep([-1.4, 0]) },
          { w: 1.2, look: blank("#d8d6cd"), out: 0.5 },
          { w: 2, look: sky, out: 0.4 },
          { w: 1.4, look: blank("#d8d6cd"), out: 0.5 },
          { w: w - 13.4, look: open, slab: deep([0, -1.4]) },
        ],
        left: [
          { w: 7.4, look: open, slab: deep([-1.4, 0]) },
          { w: d - 22, look: open, slab: deep([0, 0]) },
          { w: 6, look: pale },
          { w: 8.6, look: open, slab: deep([0, -1.4]) },
        ],
      },
      base - 0.5,
      top,
      F,
      white,
    );
    m.solid(
      boxOf(-w / 2 - 0.6, w / 2 + 0.6, -d / 2 - 0.6, d / 2 + 0.6),
      top - 0.3,
      top + 1.2,
      white,
      lid,
    );
    // Checked blocks of white and blue panels on the roof.
    const check = (x0: number, x1: number, z0: number, z1: number) => {
      m.solid(boxOf(x0, x1, z0, z1), top + 1, top + 5.4, white, lid);
      m.fine = true;
      const dark = paint("#355f8c");
      const c = 1.1;
      for (let j = 0; j < 4; j++) {
        for (let i = j % 2; i < (x1 - x0) / c - 0.5; i += 2)
          for (const [z, s] of [
            [z1, 1],
            [z0, -1],
          ])
            m.box(
              [x0 + (i + 0.5) * c, top + 1 + j * c, z + s * 0.03],
              [c, c, 0.1],
              dark,
            );
        for (let i = j % 2; i < (z1 - z0) / c - 0.5; i += 2)
          for (const [x, s] of [
            [x1, 1],
            [x0, -1],
          ])
            m.box(
              [x + s * 0.03, top + 1 + j * c, z0 + (i + 0.5) * c],
              [0.1, c, c],
              dark,
            );
      }
      m.fine = false;
    };
    check(-w / 2 + 0.6, 0, -d / 2 + 0.6, -d / 2 + 11.6);
    check(2, w / 2 - 0.6, -d / 2 + 0.6, -d / 2 + 11.6);
    m.solid(
      boxOf(-w / 2 + 3, w / 2 - 3, -2, d / 2 - 8),
      top + 1,
      top + 4,
      facade("#d8d6cd", "#355f8c", {
        pane: 2.2,
        storey: 2.2,
        band: 0.5,
        pier: 0.5,
        depth: 0.05,
      }),
      lid,
    );
    m.solid(
      boxOf(-w / 2 + 0.3, w / 2 - 0.3, -d / 2 + 0.3, d / 2 - 0.3),
      -2.5,
      base,
      facade("#cbc3b2", "#26313a", {
        pane: 4,
        storey: 4.6,
        band: 0.3,
        pier: 0.3,
        depth: 0.5,
      }),
      lid,
    );
  });
  // The base: four white decks in a sweep towards the canal.
  const sweep: Point[] = [
    [-76, -208],
    [-86, -197],
    [-83, -187],
    [-72, -180.5],
    [-56, -176.5],
    [-40, -172.4],
    [-26, -170.2],
    [-11, -174],
    [-6, -184],
  ];
  for (let i = 0; i < 4; i++) {
    const y = 0.4 + (i + 1) * 3.7;
    const back = i > 2 ? 2.4 : 0;
    const p: Point[] = [
      ...sweep.map(
        ([x, z], k): Point =>
          k > 1 && k < 8 ? [x - 0.2 * back, z - back] : [x, z],
      ),
      [-20, -200],
      [-58, -208],
    ];
    const glass = facade("#6e7d88", "#1c3850", {
      pane: 1.8,
      storey: 3.7,
      band: 0.08,
      pier: 0.06,
      depth: 0.3,
    });
    place.solid(
      p.map(([x, z]): Point => [x * 0.985 - 0.55, z * 0.985 - 2.9]),
      i ? y - 3.7 : 0,
      y,
      glass,
      white,
    );
    place.rim(p, y - 0.4, y + 1.1, 0.2, white);
  }
  const street: Point[] = [
    [-59.3, -206.6],
    [-40.2, -222.4],
    [-22, -204],
    [-40, -186],
  ];
  place.solid(
    street,
    0,
    14.6,
    facade("#d3ccbc", "#262f36", {
      pane: 7,
      storey: 7.3,
      band: 0.36,
      pier: 0.26,
      depth: 0.6,
    }),
    lid,
  );
}

/**
 * Pier 8, 170 m, finished in 2026: only pictures of its frame were found, so
 * the glass between light floors is a guess that follows its round corners.
 */
function pier8(place: Place) {
  const p = place.ring(facingOut(PLANS.pier8));
  const F = 3.6;
  const base = 13;
  const top = base + 41 * F;
  const soft = p.flatMap((b, i): Point[] => {
    const a = p[(i + p.length - 1) % p.length];
    const c = p[(i + 1) % p.length];
    const cut = (q: Point): Point => {
      const l = Math.hypot(q[0] - b[0], q[1] - b[1]);
      const k = Math.min(3.4 / l, 0.42);
      return [b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k];
    };
    const [u, v] = [cut(a), cut(c)];
    return [u, [(u[0] + v[0]) / 4 + b[0] / 2, (u[1] + v[1]) / 4 + b[1] / 2], v];
  });
  const m = place.m;
  m.tower(
    [
      { y: base - 0.5, p: soft },
      { y: top, p: soft },
    ],
    facade("#aeb4b6", "#33505f", {
      pane: 1.7,
      storey: F,
      band: 0.2,
      pier: 0.06,
      depth: 0.5,
    }),
    lid,
  );
  const mid = [0, 1].map((k) =>
    soft.reduce((s, q) => s + q[k] / soft.length, 0),
  ) as Point;
  const shrink = (k: number) =>
    soft.map(
      ([x, z]): Point => [mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k],
    );
  m.tower(
    [
      { y: top, p: shrink(1.03) },
      { y: top + 1.4, p: shrink(1.03) },
    ],
    white,
    white,
  );
  m.tower(
    [
      { y: top + 1.4, p: shrink(0.8) },
      { y: top + 8.6, p: shrink(0.8) },
    ],
    louvres("#8f979a", 6, 0.6),
    lid,
  );
  m.fine = true;
  for (let i = 1; i < 41; i++)
    m.tower(
      [
        { y: base + i * F - 0.35, p: shrink(1.0) },
        { y: base + i * F - 0.34, p: shrink(1.075) },
        { y: base + i * F, p: shrink(1.075) },
        { y: base + i * F + 0.01, p: shrink(1.0) },
      ],
      white,
      null,
    );
  m.fine = false;
  place.solid(
    PLANS.pier8Base,
    0,
    base,
    facade("#c9c6bd", "#33444d", {
      pane: 5,
      storey: 4.3,
      band: 0.26,
      pier: 0.16,
      depth: 0.7,
    }),
    lid,
  );
  for (const y of [4.2, 8.5, 12.7])
    place.rim(PLANS.pier8Base, y, y + 0.7, 0.9, white);
}

const STONE = "#d6c6a4";
const sandy = paint(STONE, 0.18);

/** Shahla Tower, 160 m: cream frames, blue strips and a glass barrel. */
function shahla(place: Place) {
  const t = place.tower(PLANS.shahla, 131);
  const { w, d } = t;
  const F = 3.5;
  const base = 14.4;
  const top = base + 38 * F;
  const frames = windows(STONE, "#1f3f66", 2.3, 0.3, 0.32, 0.4);
  const strip = windows("#3f638a", "#1f5592", 1.4, 0.08, 0.05, 0.05);
  const doors_ = windows("#a3997f", "#1d3550", 2.8, 0.12, 0.08, 1);
  const tub = (free: Point, swell = 0): Slab => ({
    out: 1.3,
    swell,
    free,
    edge: paint("#e2dcc9", 0.16),
    rail: RAIL,
  });
  const long: Bay[] = [
    { w: 4, look: doors_, slab: tub([-1.2, 0]) },
    { w: 5.6, look: frames },
    { w: 2.4, look: strip, out: 0.3 },
    { w: 1.2, look: blank(STONE), out: 0.5 },
    { w: 5, look: doors_, slab: tub([0, 0]) },
    { w: 7, look: frames },
    { w: 2.4, look: strip, out: 0.3 },
    { w: d - 33, look: frames },
    { w: 4.4, look: doors_, slab: tub([0, -1.2]) },
  ];
  t.draw((m) => {
    t.walls(
      {
        front: [
          { w: 4, look: doors_, slab: tub([-1.2, 0]) },
          { w: 4, look: frames },
          { w: w - 15.6, look: strip, out: 0.5, y: [base + 14 * F, top + 5] },
          { w: 3.2, look: frames },
          { w: 4.4, look: doors_, slab: tub([0, -1.2], 0.4) },
        ],
        right: long,
        back: [
          { w: 3.4, look: doors_, slab: tub([-1.2, 0]) },
          { w: w - 8.8, look: frames },
          { w: 2, look: strip, out: 0.3 },
          { w: 3.4, look: doors_, slab: tub([0, -1.2]) },
        ],
        left: [...long].reverse().map(
          (b): Bay =>
            b.slab?.free?.some((q) => q < 0)
              ? {
                  ...b,
                  slab: { ...b.slab, free: [b.slab.free[1], b.slab.free[0]] },
                }
              : b,
        ),
      },
      base - 0.5,
      top,
      F,
      sandy,
    );
    // Fill below the strip that starts half way up.
    m.box(
      [-0.2, base - 0.5, d / 2 - 0.4],
      [w - 15.2, 14 * F + 0.6, 0.5],
      facade(STONE, "#1f3f66", {
        pane: 2.3,
        storey: F,
        band: 0.3,
        pier: 0.32,
        depth: 0.4,
      }),
    );
    m.solid(
      boxOf(-w / 2 - 0.5, w / 2 + 0.5, -d / 2 - 0.5, d / 2 + 0.5),
      top - 0.2,
      top + 1.6,
      sandy,
      lid,
    );
    // Blue barrel over the right half, a cream gable with a mast on the left.
    const r = 9.4;
    const barrel: Point[] = Array.from({ length: 13 }, (_, i): Point => {
      const a = Math.PI / 2 - (i / 12) * Math.PI;
      return [w / 2 - r + Math.cos(a) * r, Math.sin(a) * (d / 2 - 4)];
    });
    m.solid(
      [...barrel, [-1, -d / 2 + 4], [-1, d / 2 - 4]],
      top + 1.4,
      top + 8.2,
      facade("#3f638a", "#1f5592", {
        pane: 1.4,
        storey: 1.8,
        band: 0.08,
        pier: 0.06,
        depth: 0.05,
      }),
      lid,
    );
    m.fine = true;
    for (let i = 0; i < 13; i++)
      m.box(
        [barrel[i][0] * 1.02, top + 1.4, barrel[i][1] * 1.02],
        [0.35, 8, 0.35],
        sandy,
      );
    m.fine = false;
    const gable: Point[] = [
      [-w / 2 + 0.6, top + 1.4],
      [1, top + 1.4],
      [1, top + 8.6],
      [-w / 2 + 3.6, top + 15.5],
      [-w / 2 + 0.6, top + 15.5],
    ];
    for (const z of [-d / 2 + 5, d / 2 - 4]) {
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const [a, b] = [
            gable[0][0] + (gable[1][0] - gable[0][0]) * u,
            u > 0.5 ? gable[2][1] : gable[4][1],
          ];
          return [a, top + 1.4 + (b - top - 1.4) * v, z];
        },
        sandy,
      );
    }
    m.box([-w / 2 + 0.7, top + 1.4, 0.5], [0.4, 14, d - 9], sandy);
    m.sheet(
      1,
      1,
      (u, v): Vec => [
        -w / 2 + 0.6 + (w / 2 + 0.4) * u,
        top + 15.4 - 6.9 * u,
        -d / 2 + 5 + (d - 9) * v,
      ],
      sandy,
    );
    m.bar(
      [
        [-w / 2 + 2, top + 14, 3],
        [-w / 2 + 2, top + 22, 3],
      ],
      0.4,
      white,
      6,
      0.12,
    );
  });
  // Rounded cream base with deep openings and terraces to the canal.
  const base1: Point[] = [
    [92.4, -311.6],
    [75.6, -293],
    [86, -282],
    [103, -262],
    [112, -259],
    [124, -262],
    [132, -270],
    [136, -281],
    [131, -290],
    [112, -297],
  ];
  const open = facade(STONE, "#2c3b44", {
    pane: 6,
    storey: 4.8,
    band: 0.32,
    pier: 0.18,
    depth: 1.2,
  });
  place.solid(base1, 0, 14.2, open, paint("#c4b698"));
  for (const y of [4.4, 9.2]) place.rim(base1, y, y + 1, 1, sandy);
  place.rim(base1, 13.4, 15.2, 0.5, sandy);
}

const TEAL = "#3b5f68";
/** LIV Residence, 96 m: balconies step out like a saw towards the canal. */
function livResidence(place: Place) {
  const F = 3.2;
  const base = 9.6;
  const N: Point = [119.5, -363.6];
  const W: Point = [99.1, -338.2];
  const S: Point = [120.7, -311.8];
  const E: Point = [135, -330.2];
  const T: Point = [131.6, -347.6];
  const top = base + 24 * F;
  const high = base + 28 * F;
  const doors_ = windows("#cfd2d0", TEAL, 2.7, 0.12, 0.1, 0.7);
  const teal = windows("#cfd6d5", TEAL, 1.5, 0.14, 0.06, 0.1);
  const wall = blank("#d9dad6");
  const shelf = (free: Point = [0, 0], out = 1.2): Slab => ({
    out,
    free,
    edge: white,
    rail: metal("#9fc0c2"),
  });
  const side = (a: Point, b: Point, y1: number, bays: Bay[]) =>
    place.wall(a, b, base - 0.4, y1, F, bays, white);
  side(N, W, top, [
    { w: 0.8, look: wall, out: 1.3 },
    { w: 8.8, look: doors_, slab: shelf() },
    { w: 0.8, look: wall, out: 1.3 },
    { w: 11, look: doors_, slab: shelf() },
    { w: 0.8, look: wall, out: 1.3 },
    { w: 9.4, look: doors_, slab: shelf() },
    { w: 0.8, look: wall, out: 1.3 },
  ]);
  side(W, S, top, [
    { w: 9, look: wall },
    { w: 0.8, look: windows("#4a5153", "#2a3b40", 0.8, 0.2, 0.1, 0.3) },
    { w: 11, look: wall },
    { w: 0.8, look: windows("#4a5153", "#2a3b40", 0.8, 0.2, 0.1, 0.3) },
    { w: 8, look: wall },
    { w: 2, look: teal },
  ]);
  side(S, E, top, [
    { w: 1.6, look: wall },
    { w: 20, look: teal, slab: shelf([0, -1.2], 1.4) },
  ]);
  side(T, N, top, [
    { w: 2.6, look: wall },
    { w: 13.4, look: doors_, slab: shelf([0, 0], 1.3) },
    { w: 3.6, look: wall },
  ]);
  side(E, T, top, [{ w: 1, look: teal }]);
  const m = place.m;
  // Teeth of the saw, each a column of balconies turned to the south.
  m.fine = true;
  const teeth = 5;
  const l = Math.hypot(T[0] - E[0], T[1] - E[1]);
  const e: Point = [(T[0] - E[0]) / l, (T[1] - E[1]) / l];
  const n: Point = [-e[1], e[0]];
  for (let i = 0; i < teeth; i++) {
    const at = (r: number, o: number): Point => [
      E[0] + e[0] * r + n[0] * o - place.at[0],
      E[1] + e[1] * r + n[1] * o - place.at[1],
    ];
    const r = (i * l) / teeth;
    const step = l / teeth;
    decks(
      m,
      [at(r, 0), at(r, 2.6), at(r + step, 0.4), at(r + step, 0)],
      Array.from({ length: 23 - i }, (_, k) => base + (k + 1) * F),
      shelf(),
    );
  }
  m.fine = false;
  // Roof: highest from the street corner to the southern one, in steps down
  // to both sides, after pictures from the street and from the canal.
  const mix = (p: Point, q: Point, k: number): Point => [
    p[0] + (q[0] - p[0]) * k,
    p[1] + (q[1] - p[1]) * k,
  ];
  const up = facade("#cfd6d5", TEAL, {
    pane: 1.8,
    storey: F,
    band: 0.14,
    pier: 0.08,
    depth: 0.2,
  });
  place.m.plate({ y: top - 0.8, p: place.ring([N, W, S, E, T]) }, lid);
  const ridge = (street: number, rest: number) => [
    N,
    mix(N, W, street),
    mix(S, W, rest),
    S,
    mix(S, E, rest),
    mix(N, T, rest),
  ];
  for (let i = 0; i < 4; i++)
    place.solid(
      ridge(0.84 - i * 0.11, 0.8 - i * 0.12),
      top - 0.8 + i * F,
      top - 0.2 + (i + 1) * F,
      up,
      white,
    );
  place.solid(
    ridge(0.42, 0.34),
    high - 1,
    high + 4.2,
    facade("#cfd6d5", "#26343a", {
      pane: 3,
      storey: 5,
      band: 0.12,
      pier: 0.08,
      depth: 0.6,
    }),
    lid,
  );
  // Base: white bands that follow the outline.
  place.solid(
    PLANS.livRes,
    0,
    base,
    facade("#aab0b0", "#2f4d52", {
      pane: 2.6,
      storey: 4.6,
      band: 0.08,
      pier: 0.08,
      depth: 0.5,
    }),
    paint("#b9b4a8"),
  );
  place.rim(PLANS.livRes, 3.9, 5.2, 0.7, white);
  place.rim(PLANS.livRes, base - 0.8, base + 0.9, 0.7, white);
}

export function marinaBay(place: Place) {
  const P = PLANS;
  bayTower(place, P.bayEast, 130, 45, 178);
  bayTower(place, P.bayWest, 127, 38, 153, true);
  bayTower(place, P.interCon, 131, 40, 160, true);

  bayBase(place);
  for (const ring of [P.bayHut1, P.bayHut2, P.bayHut3])
    place.solid(
      ring,
      0,
      5.4,
      facade("#8b9196", "#2d3b46", {
        pane: 3,
        storey: 5.4,
        band: 0.3,
        pier: 0.2,
        depth: 0.2,
      }),
      lid,
    );
  continental(place);
  pier8(place);
  shahla(place);
  livResidence(place);
}
