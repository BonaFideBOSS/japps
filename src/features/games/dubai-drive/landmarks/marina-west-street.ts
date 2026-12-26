// The row of towers along King Salman bin Abdulaziz Al Saud Street from Trident
// Grand Residence to Al Habtoor Business Tower, each on a garage of its own.
import {
  facade,
  lamp,
  louvres,
  metal,
  paint,
  turned,
  type Vec,
  weave,
} from "./coat";
import { Faces, wall } from "./jlt-kit";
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
  sheer,
  shopGlass,
  type Walls,
  windows,
} from "./marina-west-kit";
import { PLANS } from "./marina-west-plans";
import { smooth } from "./silicon-hub-kit";

const lid = paint("#99948a");
const white = paint("#dfdfdb", 0.16);
const slab = (
  out: number,
  free: Point = [0, 0],
  more: Partial<Slab> = {},
): Slab => ({ out, free, edge: white, rail: RAIL, ...more });

/** The walls between two corners of an outline, from the sharpest one on. */
const row = (ring: Point[], from: number, count: number): Point[] =>
  Array.from({ length: count }, (_, i) => ring[(from + i) % ring.length]);

/** Trident Grand Residence, 184 m: two curved leaves around a shaft of glass. */
function trident(place: Place) {
  const ring = place.ring(PLANS.trident);
  const m = place.m;
  const F = 3.55;
  const base = 12.5;
  const top = base + 45 * F;
  const glass = facade("#5f7f97", "#2a6da3", {
    pane: 1.5,
    storey: 2 * F,
    band: 0.05,
    pier: 0.05,
    depth: 0.05,
  });
  const dark = facade("#8e9396", "#1d3a52", {
    pane: 2.6,
    storey: F,
    band: 0.12,
    pier: 0.08,
    depth: 0.7,
  });
  const plate = facingOut(ring);
  m.tower(
    [
      { y: base - 0.4, p: plate },
      { y: top, p: plate },
    ],
    dark,
    lid,
  );
  // Both leaves: sheer glass on one half, long curved balconies on the other.
  const leaves = [row(ring, 0, 9), row(ring, 11, 8)];
  const mid: Point = [0, 1].map((k) =>
    ring.reduce((s, q) => s + q[k] / ring.length, 0),
  ) as Point;
  const out = (q: Point, by: number): Point => {
    const l = Math.hypot(q[0] - mid[0], q[1] - mid[1]) || 1;
    return [
      q[0] + ((q[0] - mid[0]) / l) * by,
      q[1] + ((q[1] - mid[1]) / l) * by,
    ];
  };
  leaves.forEach((leaf, k) => {
    // The outline turns the other way round; walls run left to right.
    const path = smooth([...leaf].reverse(), 2);
    const half = Math.floor(path.length / 2);
    const sheer = path.slice(0, half + 1).map((q) => out(q, 0.5));
    const open = path.slice(half);
    const high = top + (k ? 5 : 8.6);
    wall(m, sheer, base - 0.4, high, glass);
    m.sheet(
      sheer.length - 1,
      1,
      (u, v): Vec => {
        const q = out(sheer[Math.round(u * (sheer.length - 1))], -0.5 * v);
        return [q[0], high, q[1]];
      },
      white,
    );
    m.fine = true;
    const heights = Array.from({ length: 44 }, (_, i) => base + (i + 1) * F);
    const path2 = open.filter((_, i) => i % 2 === 0 || i === open.length - 1);
    decks(
      m,
      [path2[0], ...path2.map((q) => out(q, 1.7)), path2[path2.length - 1]],
      heights.filter((_, i) => i !== 16 && i !== 36),
      slab(0),
    );
    m.fine = false;
    // Two bands of louvres where the plant floors are.
    for (const i of [17, 37])
      wall(
        m,
        open.map((q) => out(q, 0.35)),
        base + i * F,
        base + (i + 1) * F - 0.3,
        louvres("#8a8377", 3, 0.3),
      );
  });
  // Slim upright walls in the two gaps, one of them ends as a blade.
  for (const [i, h] of [
    [9, 2],
    [19, 6],
  ]) {
    const q = ring[i];
    m.box([q[0], base, q[1]], [2.4, top - base + h, 2.4], glass, 0.72);
  }
  const cap = facade("#5f7f97", "#2a6da3", {
    pane: 1.5,
    storey: 2.2,
    band: 0.08,
    pier: 0.04,
    depth: 0.04,
  });
  const inner = plate.map(
    ([x, z]): Point => [
      mid[0] + (x - mid[0]) * 0.62,
      mid[1] + (z - mid[1]) * 0.62,
    ],
  );
  m.tower(
    [
      { y: top - 0.5, p: inner },
      { y: top + 9, p: inner },
    ],
    cap,
    lid,
  );
  m.bar(
    [
      [mid[0] - 9, top + 6, mid[1] - 6],
      [mid[0] - 9, top + 22, mid[1] - 6],
    ],
    0.7,
    white,
    5,
    0.15,
  );
  // Garage behind long bands of stone with the name on its round corner.
  const g = PLANS.tridentBase;
  place.solid(
    g,
    0,
    11.8,
    facade("#b4b0a6", "#2c3f4b", {
      pane: 5,
      storey: 5.9,
      band: 0.46,
      pier: 0.08,
      depth: 0.7,
    }),
    paint("#a6a294"),
  );
  place.rim(g, 9.4, 12.6, 0.5, paint("#bbb7ac", 0.2));
  place.sign(
    [107.7, -581.7],
    [134.8, -558.4],
    9,
    9,
    "TRIDENT GRAND RESIDENCE",
    1.4,
    "#4b3f2c",
    false,
    0.7,
  );
}

/** LIV Lux, 164 m, finished 2025: silver fins, corner balconies, open crown. */
function livLux(place: Place) {
  const t = place.tower(PLANS.livLux, 131);
  const { w, d } = t;
  const F = 3.3;
  const base = 23.6;
  const top = base + 40 * F;
  const fins = windows("#c3cbd0", "#3a6b8c", 1.35, 0.1, 0.16, 0.35);
  const open = windows("#c9cdce", "#2d5570", 2.8, 0.12, 0.08, 0.9);
  const face = (n: number): Bay[] => [
    { w: 3.8, look: open, slab: slab(0.9, [-0.6, 0], { swell: 0.3 }) },
    { w: 1, look: blank("#dcdedd"), out: 0.7 },
    { w: n - 13.4, look: fins, out: 0.5 },
    { w: 1, look: blank("#dcdedd"), out: 0.7 },
    { w: 3.8, look: open, slab: slab(0.9, [0, 0]) },
    { w: 3.8, look: open, slab: slab(0.9, [0, -0.6], { swell: 0.3 }) },
  ];
  t.draw((m) => {
    t.walls(
      { front: face(w), right: face(d), back: face(w), left: face(d) },
      base - 0.4,
      top,
      F,
      white,
    );
    // Crown: tall white frame with slots over a set-back floor.
    const frame = facade("#dcdedd", "#5e7f95", {
      pane: 1.9,
      storey: 10,
      band: 0.12,
      pier: 0.34,
      depth: 1.2,
    });
    m.tower(
      [
        { y: top - 0.2, p: boxOf(-w / 2, w / 2, -d / 2, d / 2) },
        { y: top + 9.4, p: boxOf(-w / 2, w / 2, -d / 2, d / 2) },
      ],
      frame,
      null,
    );
    m.solid(
      boxOf(-w / 2 + 3, w / 2 - 3, -d / 2 + 3, d / 2 - 3),
      top - 0.5,
      top + 5,
      louvres("#a7aeb1", 4, 0.4),
      lid,
    );
    m.solid(
      boxOf(-w / 2 + 0.4, w / 2 - 0.4, -d / 2 + 0.4, d / 2 - 0.4),
      6,
      base,
      facade("#c9cdce", "#33546a", {
        pane: 2.6,
        storey: 4.4,
        band: 0.16,
        pier: 0.12,
        depth: 0.5,
      }),
      lid,
    );
  });

  const p = facingOut(PLANS.livLuxBase);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    place.wall(
      a,
      b,
      -2.5,
      22.6,
      3.4,
      [{ w: 1, look: windows("#d5d4ce", "#3e4b52", 7, 0.5, 0.06, 0.7) }],
      white,
    );
    place.wall(a, b, -2.5, 4.6, 4.4, [{ w: 1, look: shopGlass }], white, 0.5);
  });
  place.m.plate({ y: 21.8, p: place.ring(p) }, paint("#a9a79c"));
  place.rim(p, 21.6, 23.4, 0.3, white);
}

/** Barceló Residences, 173 m: blue glass ends between flaring white walls. */
function barcelo(place: Place) {
  const t = place.tower(PLANS.barcelo, 132);
  const { w, d } = t;
  const F = 3.75;
  const top = 42 * F;
  const D = d - 9;
  const pearl = paint("#e4e4e1", 0.2);
  const end: Bay[] = [
    {
      w: 3.4,
      look: windows("#c9ccca", "#1b3f63", 3, 0.12, 0.08, 0.8),
      slab: slab(1.6, [-0.4, 0]),
    },
    {
      w: w - 6.8,
      look: windows("#bfcbd2", "#1d5790", 1.45, 0.27, 0.04, 0.12),
      out: 0.3,
    },
    {
      w: 3.4,
      look: windows("#c9ccca", "#1b3f63", 3, 0.12, 0.08, 0.8),
      slab: slab(1.6, [0, -0.4]),
    },
  ];
  const side: Bay[] = [
    {
      w: 5.6,
      look: windows("#c9ccca", "#1b3f63", 2.8, 0.12, 0.08, 0.8),
      slab: slab(1.5, [-1.5, 0]),
    },
    { w: 2.2, look: blank("#e4e4e1"), out: 0.9 },
    {
      w: 2.6,
      look: windows("#e4e4e1", "#24394c", 2.6, 0.5, 0.42, 0.3),
      out: 0.9,
    },
    {
      w: D - 20.8,
      look: windows("#e4e4e1", "#24394c", 9, 0.5, 0.08, 0.3),
      out: 0.9,
    },
    { w: 2.6, look: blank("#e4e4e1"), out: 0.9 },
    {
      w: 7.8,
      look: windows("#c9ccca", "#1b3f63", 2.6, 0.12, 0.08, 0.8),
      slab: slab(1.5, [0, -1.5]),
    },
  ];
  const walls: Walls = {
    front: end,
    right: [...side]
      .reverse()
      .map(
        (b): Bay =>
          b.slab?.free
            ? { ...b, slab: slab(1.5, [b.slab.free[1], b.slab.free[0]]) }
            : b,
      ),
    back: end,
    left: side,
  };
  t.draw((m) => {
    t.walls(walls, 4.4, top, F, pearl, w - 1.6, D);
    // White frame with slats around the top.
    for (const s of [-1, 1]) {
      m.box([s * (w / 2 - 0.6), top - 1, 0], [1.4, 9.4, D + 1.6], pearl);
      m.box([0, top + 6.4, s * (D / 2 + 0.4)], [w, 2, 1.4], pearl);
    }
    m.fine = true;
    for (let i = 0; i < 14; i++)
      for (const s of [-1, 1])
        m.box(
          [-w / 2 + 1.8 + (i * (w - 3.6)) / 13, top + 1.6, s * (D / 2 + 0.2)],
          [0.35, 5, 0.5],
          pearl,
        );
    m.fine = false;
    m.solid(
      boxOf(-w / 2 + 4, w / 2 - 4, -D / 2 + 4, D / 2 - 4),
      top - 1,
      top + 5,
      louvres("#b8b8b2", 4, 0.4),
      lid,
    );
    // The long walls flare towards the foot; wings of six floors lean on them.
    for (const s of [-1, 1]) {
      const y1 = 74;
      const x = s * (w / 2 + 0.15);
      const f = new Faces();
      const cut = (z: number, k: number): Vec[] => [
        [x, -2.5, z],
        [x, -2.5, z + k * 5.6],
        [x, 24, z + k * 3.6],
        [x, y1, z],
      ];
      for (const k of [-1, 1]) {
        const [a, b, c, e] = cut(k * (D / 2 - 8), k);
        if (s * k < 0) f.quad(a, b, c, e);
        else f.quad(b, a, e, c);
      }
      f.into(m, pearl);
      const wing = boxOf(
        s > 0 ? w / 2 - 1 : -w / 2 - 3.4,
        s > 0 ? w / 2 + 3.4 : -w / 2 + 1,
        -9,
        9,
      );
      m.solid(
        wing,
        -2.5,
        22.5,
        facade("#e4e4e1", "#22415f", {
          pane: 3,
          storey: F,
          band: 0.26,
          pier: 0.44,
          depth: 0.6,
        }),
        pearl,
      );
    }
    m.solid(
      boxOf(-w / 2 + 0.6, w / 2 - 0.6, -d / 2 + 2, d / 2 - 2),
      -2.5,
      5,
      facade("#4e565b", "#2c3f4c", {
        pane: 2.2,
        storey: 5,
        band: 0.08,
        pier: 0.06,
        depth: 0.3,
      }),
      lid,
    );
    // Steel canopy over the door to the street.
    const steel = metal("#c2c7c9");
    m.box([0, 5, d / 2 - 1], [w + 2, 0.35, 5], steel);
    m.fine = true;
    for (let i = 0; i < 6; i++)
      m.bar(
        [
          [-w / 2 + 2 + (i * (w - 4)) / 5, 9.6, D / 2 + 0.6],
          [-w / 2 + 2 + (i * (w - 4)) / 5, 5.3, d / 2 + 1],
        ],
        0.08,
        steel,
        4,
      );
    m.fine = false;
  });
  t.sign("BARCELO RESIDENCES", 1.1, 0, 0, 6.2, 1.8, "#f4f6f5");
}

/** The Royal Oceanic, 116 m: cream frames, green glass, deep balconies. */
function oceanic(place: Place) {
  const t = place.tower(PLANS.oceanic, 132);
  const { w, d } = t;
  const F = 3.35;
  const base = 13.4;
  const top = base + 30 * F;
  const CREAM = "#d3c5aa";
  const cream = paint(CREAM, 0.18);
  const tall = windows(CREAM, "#2f625f", 2.3, 0.2, 0.3, 0.35);
  const green = windows("#4d6b68", "#24565a", 1.5, 0.12, 0.05, 0.08);
  const open = windows("#b9ab90", "#2b4d4c", 3, 0.12, 0.08, 0.9);
  const tub = (free: Point = [0, 0], out = 1.7): Slab => ({
    out,
    free,
    edge: cream,
    rail: metal("#a8c0b6"),
  });
  const long: Bay[] = [
    { w: 4.4, look: open, slab: tub([-1.6, 0]) },
    { w: 4.6, look: tall, out: 0.5 },
    { w: 4.6, look: open, slab: tub([0, 0], 1.1) },
    { w: 4.4, look: green, out: 0.2 },
    { w: 4.6, look: open, slab: tub([0, 0], 1.1) },
    { w: 4.6, look: tall, out: 0.5 },
    { w: d - 31.8, look: tall },
    { w: 4.6, look: open, slab: tub([0, -1.6]) },
  ];
  const short: Bay[] = [
    { w: 5, look: open, slab: tub([-1.6, 0]) },
    { w: 4.4, look: tall, out: 0.5 },
    { w: w - 18.8, look: green, out: 0.2 },
    { w: 4.4, look: tall, out: 0.5 },
    { w: 5, look: open, slab: tub([0, -1.6]) },
  ];
  t.draw((m) => {
    t.walls(
      {
        front: short,
        right: long,
        back: short,
        left: [...long].reverse().map(
          (b): Bay =>
            b.slab?.free
              ? {
                  ...b,
                  slab: { ...b.slab, free: [b.slab.free[1], b.slab.free[0]] },
                }
              : b,
        ),
      },
      base - 0.4,
      top,
      F,
      cream,
    );
    m.solid(
      boxOf(-w / 2 + 4, w / 2 - 4, -d / 2 + 5, d / 2 - 5),
      top - 0.5,
      top + 6.4,
      facade(CREAM, "#5a4c3a", {
        pane: 3.2,
        storey: 6.4,
        band: 0.36,
        pier: 0.4,
        depth: 0.7,
      }),
      lid,
    );
    m.solid(
      boxOf(-w / 2 + 2.6, w / 2 - 2.6, -d / 2 + 3.4, d / 2 - 3.4),
      top + 6.4,
      top + 7.2,
      cream,
      cream,
    );
  });
  const p = facingOut(PLANS.oceanicBase);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    place.wall(
      a,
      b,
      -2.5,
      13,
      4.5,
      [
        {
          w: 1,
          look: windows(CREAM, "#5c5342", 4.4, 0.7, 0.3, 0.3),
          y: [4.6, 13],
        },
      ],
      cream,
    );
    place.wall(
      a,
      b,
      -2.5,
      4.6,
      4.6,
      [{ w: 1, look: windows("#a89c86", "#2b3f3e", 5, 0.16, 0.18, 0.5) }],
      cream,
    );
  });
  place.m.plate({ y: 12.2, p: place.ring(p) }, paint("#b7a98f"));
  place.rim(p, 12.4, 13.8, 0.4, cream);
}

/** One screen of pierced metal in a white frame between black posts. */
const PIERCED = weave("#d8d9d8", "#2d3236", 0.42, 0.35);

/** Sky View Tower, 131 m, over a garage behind screens of arabesque. */
function skyView(place: Place) {
  const ring = PLANS.sky;
  const p = facingOut(ring);
  const F = 3.35;
  const base = 21.4;
  const top = base + 28 * F;
  const grey = paint("#c6c8ca", 0.16);
  const dark = windows("#8e979d", "#22384c", 1.7, 0.3, 0.05, 0.15);
  const open = windows("#b9bdc0", "#2b3f4e", 2.7, 0.12, 0.1, 0.9);
  const shelf = (free: Point = [0, 0]): Slab => ({
    out: 1.3,
    free,
    edge: grey,
    rail: RAIL,
  });
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const bays: Bay[] =
      l < 9.5
        ? [
            { w: 0.6, look: blank("#c6c8ca"), out: 0.5 },
            { w: l * 0.5, look: open, slab: shelf() },
            { w: l * 0.5, look: dark, out: 0.3 },
          ]
        : [
            { w: 0.6, look: blank("#c6c8ca"), out: 0.5 },
            { w: 3.6, look: dark, out: 0.4 },
            { w: 3.2, look: open, slab: shelf() },
            { w: Math.max(l - 15, 1.4), look: dark, out: 0.4 },
            { w: 3.2, look: open, slab: shelf() },
            { w: 3.6, look: dark, out: 0.4 },
          ];
    for (const [y0, y1, by] of [
      [base - 0.4, base + 17 * F, 0],
      [base + 17 * F, base + 18 * F, 0.5],
      [base + 18 * F, top, 0.5],
    ] as const)
      place.wall(
        a,
        b,
        y0,
        y1,
        F,
        y1 - y0 < F + 0.1
          ? [{ w: 1, look: () => louvres("#a99f8e", 3, 0.3) }]
          : bays,
        grey,
        by,
      );
  });
  place.solid(
    ring,
    base,
    top + 0.6,
    facade("#8e979d", "#22384c", {
      pane: 1.7,
      storey: F,
      band: 0.3,
      pier: 0.05,
      depth: 0.1,
    }),
    lid,
  );
  place.rim(ring, top - 0.3, top + 1.4, 1.1, grey);
  const q = place.ring(ring);
  const mid = [0, 1].map((k) =>
    q.reduce((s, r) => s + r[k] / q.length, 0),
  ) as Point;
  const m = place.m;
  m.tower(
    [
      {
        y: top + 1,
        p: q.map(
          ([x, z]): Point => [
            mid[0] + (x - mid[0]) * 0.55,
            mid[1] + (z - mid[1]) * 0.55,
          ],
        ),
      },
      {
        y: top + 6,
        p: q.map(
          ([x, z]): Point => [
            mid[0] + (x - mid[0]) * 0.55,
            mid[1] + (z - mid[1]) * 0.55,
          ],
        ),
      },
    ],
    grey,
    lid,
  );
  // Two upright blades and a mast by the corner towards the canal; the taller
  // blade is cut on the slant.
  const [cx, cz] = [mid[0] + 7, mid[1] - 3];
  for (const [side, h] of [
    [-1, 10],
    [1, 15],
  ] as const)
    m.sheet(
      1,
      1,
      (u, v): Vec => [
        cx + side * 2.6 + (u - 0.5) * 5,
        top + 1 + v * (h - (u > 0.5 ? 0 : 5)),
        cz + side * 1.6 - (u - 0.5) * 9.4,
      ],
      grey,
    );
  m.bar(
    [
      [cx, top + 5, cz],
      [cx, top + 22, cz],
    ],
    0.2,
    metal("#c9cdce"),
    5,
    0.06,
  );
  // Garage: shops, white screens between black posts, a row of palms on top.
  const g = facingOut(PLANS.skyBase);
  const black = paint("#33373b");
  g.forEach((a, i) => {
    const b = g[(i + 1) % g.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l / 8.4), 1);
    place.wall(a, b, -2.5, 6, 6, [{ w: 1, look: shopGlass }], black);
    place.wall(
      a,
      b,
      6,
      18.4,
      6.2,
      [{ w: 1, look: () => louvres("#d5d6d5", 6, 1.2) }],
      black,
      0.1,
    );
    const [u, v] = place.ring([a, b]);
    const e: Point = [(v[0] - u[0]) / l, (v[1] - u[1]) / l];
    const turn = Math.atan2(-e[1], e[0]);
    const at = (r: number, o: number, y: number): Vec => [
      u[0] + e[0] * r - e[1] * o,
      y,
      u[1] + e[1] * r + e[0] * o,
    ];
    for (let k = 0; k <= n; k++)
      m.box(at((k * l) / n, 0.5, -2), [0.9, 23.6, 0.9], black, turn);
    m.box(at(l / 2, 0.5, 20.6), [l + 0.9, 1, 1], black, turn);
    m.fine = true;
    for (let k = 0; k < n; k++) {
      const c = ((k + 0.5) * l) / n;
      m.box(at(c, 0.2, 7.6), [6.2, 8.6, 0.3], paint("#e6e6e3", 0.3), turn);
      m.box(at(c, 0.36, 9.4), [3.7, 5, 0.14], PIERCED, turn);
      m.box(at(c, 0.3, 16.8), [6.6, 1.4, 0.16], PIERCED, turn);
    }
    m.fine = false;
  });
  m.plate({ y: 18.3, p: place.ring(g) }, paint("#9b978c"));
  place.sign(
    [308.7, -660.5],
    [315.8, -682.3],
    11,
    5.2,
    "SKYVIEW TOWER",
    0.9,
    "#f1f1ee",
    true,
    0.8,
  );
}

/** Botanica, 179 m: blue corners, cream posts and an open frame on top. */
function botanica(place: Place) {
  const t = place.tower(PLANS.botanica, 165);
  const { w, d } = t;
  const F = 3.5;
  const base = 18.4;
  const plant = base + 30 * F;
  const top = base + 43 * F;
  const CREAM = "#d9d2c4";
  const cream = paint(CREAM, 0.18);
  const blue = windows("#4a6780", "#1c4e7c", 1.45, 0.16, 0.05, 0.08);
  const open = windows("#c5bfb2", "#27404f", 2.6, 0.12, 0.1, 0.9);
  const post: Bay = { w: 0.9, look: blank(CREAM), out: 1.1 };
  const tub = (rail: Slab["rail"] = RAIL): Bay => ({
    w: 3.5,
    look: open,
    slab: slab(1, [0, 0], { edge: cream, rail }),
  });
  const long = (n: number): Bay[] => [
    { w: 3.4, look: blue, out: 0.3 },
    post,
    tub("solid"),
    post,
    tub(),
    post,
    { w: n - 26.2, look: blue, out: 0.4 },
    post,
    tub(),
    post,
    tub("solid"),
    post,
    { w: 3.4, look: blue, out: 0.3 },
  ];
  const ends: Bay[] = [
    { w: 3, look: blue, out: 0.3 },
    post,
    { w: d - 7.8, look: open, slab: slab(1.5, [0, 0], { edge: cream }) },
    post,
    { w: 3, look: blue, out: 0.3 },
  ];
  const walls: Walls = {
    front: long(w),
    right: ends,
    back: long(w),
    left: ends,
  };
  t.draw((m) => {
    t.walls(walls, base - 0.4, plant, F, cream);
    m.solid(
      boxOf(-w / 2 + 0.6, w / 2 - 0.6, -d / 2 + 0.6, d / 2 - 0.6),
      plant - 1,
      plant + 5.2,
      facade("#8f887a", "#3a3a36", {
        pane: 3.4,
        storey: 5.2,
        band: 0.2,
        pier: 0.3,
        depth: 0.8,
      }),
      lid,
    );
    // Above the plant floor the ends stand out and brackets carry them.
    t.walls(walls, plant + 4.6, top, F, cream, w, d + 1.4);
    for (const x of [-w / 2 + 5.2, -w / 2 + 9.6, w / 2 - 9.6, w / 2 - 5.2])
      for (const s of [-1, 1])
        m.box([x, plant - 1, s * (d / 2 + 0.5)], [0.9, 6.4, 1.2], cream);
    // Open frame with corner posts.
    for (const x of [-w / 2 + 0.6, w / 2 - 0.6])
      for (const z of [-d / 2, d / 2])
        m.box([x, top - 0.5, z], [1.8, 11, 1.8], cream);
    for (const y of [top + 4.6, top + 8.4]) {
      for (const z of [-d / 2, d / 2]) m.box([0, y, z], [w, 0.8, 0.6], cream);
      for (const x of [-w / 2 + 0.6, w / 2 - 0.6])
        m.box([x, y, 0], [0.6, 0.8, d], cream);
    }
    m.solid(
      boxOf(-w / 2 + 4, w / 2 - 4, -d / 2 + 3, d / 2 - 3),
      top - 1,
      top + 5,
      louvres("#b3ac9d", 4, 0.4),
      lid,
    );
  });
  // White garage with ribbon windows, black glass on the side of the crossing.
  const p = facingOut(PLANS.botanicaBase);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const h =
      ((Math.atan2(-(b[1] - a[1]), -(b[0] - a[0])) * 180) / Math.PI + 360) %
      360;
    const glass = l > 45 && h > 60 && h < 200;
    const n = Math.max(Math.round(l / 14), 1);
    place.wall(
      a,
      b,
      -2.5,
      glass ? 15 : 18,
      3.6,
      glass
        ? [{ w: 1, look: windows("#20282d", "#1d3138", 2, 0.06, 0.04, 0.1) }]
        : Array.from(
            { length: n * 2 + 1 },
            (_, k): Bay =>
              k % 2
                ? {
                    w: 3,
                    look: windows("#e2e1dc", "#2a3238", 3, 0.6, 0.02, 0.4),
                    y: [3.8, 16.4],
                  }
                : { w: 1, look: blank("#e2e1dc") },
          ),
      white,
    );
    place.wall(
      a,
      b,
      -2.5,
      3.8,
      3.8,
      [
        {
          w: 1,
          look: glass
            ? shopGlass
            : windows("#d3d1ca", "#33393d", 6, 0.3, 0.4, 0.5),
        },
      ],
      white,
      -0.4,
    );
  });
  place.m.plate({ y: 16.6, p: place.ring(p) }, paint("#b5b1a6"));
  place.rim(p, 17.4, 18.3, 0.2, white);
  place.sign(
    [287, -841.7],
    [240.3, -785.3],
    63.8,
    14,
    "BOTANICA",
    1.5,
    "#565a5c",
    false,
    0.3,
  );
}

/** Al Habtoor Business Tower, 152 m: teal glass set in beige granite. */
function habtoor(place: Place) {
  const t = place.tower(PLANS.habtoor, 129);
  const { w, d } = t;
  const F = 3.7;
  const base = 12.6;
  const top = base + 36 * F;
  const GRANITE = "#b9a897";
  const granite = paint(GRANITE, 0.16);
  const teal = sheer("#4e8480", "#2f8c8c", 1.6, 0.04);
  const single = windows(GRANITE, "#2f7f80", 2.5, 0.38, 0.36, 0.2);
  const band = base + 13 * F;
  const face = (n: number): Bay[] => [
    { w: 3, look: teal, out: 0.1 },
    { w: 2.6, look: single, out: 0.4 },
    { w: 1, look: blank(GRANITE), out: 0.7 },
    {
      w: n - 13.2,
      look: windows(GRANITE, "#2f7f80", 9, 0.42, 0.03, 0.2),
      out: 0.2,
      y: [band, undefined],
    },
    { w: 1, look: blank(GRANITE), out: 0.7 },
    { w: 2.6, look: single, out: 0.4 },
    { w: 3, look: teal, out: 0.1 },
  ];
  t.draw((m) => {
    t.walls(
      { front: face(w), right: face(d), back: face(w), left: face(d) },
      base - 0.4,
      top,
      F,
      granite,
    );
    for (let k = 0; k < 4; k++)
      t.on(k, (n, wide) => {
        // Tall sheet of glass below the band of vents.
        n.box(
          [0, base + 2 * F, -0.3],
          [wide - 13.2, 11 * F, 0.3],
          facade("#4e8480", "#2f8c8c", {
            pane: 1.6,
            storey: F,
            band: 0.06,
            pier: 0.05,
            depth: 0.05,
          }),
        );
        n.box([0, base - 0.4, -0.2], [wide - 13.2, 2 * F + 0.4, 0.4], granite);
        n.box(
          [0, band - 1.4, 0.2],
          [wide - 11, 3, 1],
          facade(GRANITE, "#5b5046", {
            pane: 1.7,
            storey: 3,
            band: 0.4,
            pier: 0.7,
            depth: 0.4,
          }),
        );
      });
    // Brown recess and a thin projecting rim of steel.
    const brown = paint("#7b5f45", 0.2);
    m.solid(
      boxOf(-w / 2 + 2.6, w / 2 - 2.6, -d / 2 + 2.6, d / 2 - 2.6),
      top - 0.5,
      top + 7,
      brown,
      lid,
    );
    m.solid(
      boxOf(-w / 2 + 1.6, w / 2 - 1.6, -d / 2 + 1.6, d / 2 - 1.6),
      top + 6.2,
      top + 7.2,
      brown,
      lid,
    );
    m.fine = true;
    const steel = metal("#8b8f90");
    for (const s of [-1, 1]) {
      m.bar(
        [
          [s * (w / 2 + 0.4), top + 8.4, -d / 2 - 0.4],
          [s * (w / 2 + 0.4), top + 8.4, d / 2 + 0.4],
        ],
        0.12,
        steel,
        4,
      );
      m.bar(
        [
          [-w / 2 - 0.4, top + 8.4, s * (d / 2 + 0.4)],
          [w / 2 + 0.4, top + 8.4, s * (d / 2 + 0.4)],
        ],
        0.12,
        steel,
        4,
      );
      for (let i = 0; i <= 8; i++) {
        const x = -w / 2 + (i * w) / 8;
        m.bar(
          [
            [x, top + 7.2, s * (d / 2 - 1.8)],
            [x, top + 8.4, s * (d / 2 + 0.4)],
          ],
          0.07,
          steel,
          4,
        );
      }
    }
    m.fine = false;
  });
  const g = PLANS.habtoorBase;
  // Shops along the pavement, three floors of offices above them.
  const SHOPS = 3.4;
  place.solid(
    g,
    SHOPS,
    11.6,
    facade("#51402f", "#23282a", {
      pane: 8,
      storey: 3.9,
      band: 0.5,
      pier: 0.06,
      depth: 0.8,
    }),
    paint("#8c8375"),
  );
  const foot = place.ring(facingOut(g));
  place.m.run(
    [...foot, foot[0]].map(([x, z]): Vec => [x, 0, z]),
    [
      [0, -2],
      [0, SHOPS],
    ],
    facade("#5b4733", "#3a3b38", {
      pane: 3.4,
      storey: 3.4,
      band: 0.1,
      pier: 0.1,
      depth: 0.4,
    }),
  );
  place.rim(g, 10.6, 12.4, 0.25, paint("#6b543c", 0.2));
  place.sign(
    [234.4, -795],
    [285.4, -857],
    14,
    9.2,
    "AL HABTOOR BUSINESS TOWER",
    1.1,
    "#e8d9b8",
    true,
    0.4,
  );
}

/** The electricity station beside LIV Lux: plain beige blocks, small vents. */
function station(place: Place) {
  const sand = facade("#dcc59b", "#8a7756", {
    pane: 3.2,
    storey: 7,
    band: 0.8,
    pier: 0.7,
    depth: 0.2,
  });
  place.solid(PLANS.northA, 0, 15, sand, paint("#c3b08b"));
  place.rim(PLANS.northA, 14.2, 15.8, 0.3, paint("#dcc59b", 0.1));
  place.solid(PLANS.northB, 0, 10.6, sand, paint("#c3b08b"));
  place.rim(PLANS.northB, 9.8, 11.2, 0.3, paint("#dcc59b", 0.1));
}

const HOTEL = "#c6b196";
const hotel = paint(HOTEL, 0.3);
/** One of the two towers of Habtoor Grand: pale stone, a sage green crown. */
function grandTower(
  place: Place,
  ring: Point[],
  heading: number,
  size: Point,
  floors: number,
  tip: number,
  sign: boolean,
) {
  const t = place.tower(ring, heading, size);
  const { w, d } = t;
  const F = 3.5;
  const base = 9;
  const top = base + floors * F;
  const pairs = windows(HOTEL, "#23405f", 2.4, 0.42, 0.42, 0.25);
  const band = windows(HOTEL, "#23405f", 1.9, 0.34, 0.22, 0.2);
  const upper = top - 7 * F;
  const blue = windows("#3c4f6b", "#1c4073", 1.5, 0.1, 0.06, 0.06);
  const corner = (): Bay => ({ w: 3, look: blue, out: 0.25, y: [upper, top] });
  const face = (n: number): Bay[] => [
    corner(),
    { w: 3, look: pairs },
    { w: n - 12, look: band, out: 0.4 },
    { w: 3, look: pairs },
    corner(),
  ];
  t.draw((m) => {
    t.walls(
      { front: face(w), right: face(d), back: face(w), left: face(d) },
      base - 0.4,
      top,
      F,
      hotel,
    );
    m.solid(
      boxOf(-w / 2 + 0.02, w / 2 - 0.02, -d / 2 + 0.02, d / 2 - 0.02),
      -2.5,
      upper + 0.2,
      facade(HOTEL, "#23405f", {
        pane: 2.8,
        storey: F,
        band: 0.44,
        pier: 0.46,
        depth: 0.25,
      }),
      lid,
    );
    // The crown leans inwards under a wide flat roof.
    const crown = facade("#8fb3a4", "#76998b", {
      pane: 1.6,
      storey: 4,
      band: 0.05,
      pier: 0.08,
      depth: 0.05,
    });
    const foot = boxOf(-w / 2 + 1, w / 2 - 1, -d / 2 + 1, d / 2 - 1);
    const head = boxOf(-w / 2 + 3.6, w / 2 - 3.6, -d / 2 + 4.6, d / 2 - 4.6);
    m.tower(
      [
        { y: top - 0.2, p: foot },
        { y: tip - 2.2, p: head },
      ],
      crown,
      lid,
    );
    for (const [k, l] of [
      [0, d],
      [2, d],
      [1, w],
      [3, w],
    ])
      m.at(0, 0, 0, (k * Math.PI) / 2, () => {
        const out = l / 2;
        for (const x of [-1.5, 1.5])
          m.box(
            [x, top - 1, out - 2.6],
            [2.2, tip - top - 1, 2.4],
            louvres("#6f6a5f", 3, 0.4),
          );
      });
    m.solid(
      boxOf(-w / 2 + 0.6, w / 2 - 0.6, -d / 2 + 0.6, d / 2 - 0.6),
      tip - 1.9,
      tip - 1.2,
      metal("#cfc8b4", 0.3),
      lid,
    );
    // A dark slot of several floors in the middle of the front.
    m.box(
      [0, top - 9 * F, d / 2 + 0.3],
      [w - 12, 2 * F, 0.4],
      paint("#4b443a"),
    );
    if (sign)
      m.box(
        [w / 2 + 0.35, top - 0.4, 0],
        [0.5, 3.4, d - 0.4],
        paint("#1f3560"),
      );
  });
}

/** Habtoor Grand: two towers, the lobby between them and its domed porch. */
function habtoorGrand(place: Place) {
  grandTower(place, PLANS.grandLow, 129, [18, 35], 20, 87.5, false);
  grandTower(place, PLANS.grandHigh, 128, [21, 40], 26, 108.5, true);
  place.solid(
    PLANS.grandBase,
    0,
    8,
    facade(HOTEL, "#2a3f45", {
      pane: 4.4,
      storey: 4,
      band: 0.3,
      pier: 0.3,
      depth: 0.5,
    }),
    lid,
  );
  place.rim(PLANS.grandBase, 7.4, 8.6, 0.3, hotel);
  const m = place.m;
  const [[x, z]] = place.ring([[190, -879]]);
  m.at(x, 0, z, Math.PI - (129 * Math.PI) / 180, () => {
    for (const u of [-8, 8])
      for (const v of [-4, 6]) m.box([u, -1, v], [1.5, 8, 1.5], hotel);
    m.box([0, 7, 1], [19, 2.6, 13], hotel);
    turned(
      m,
      [0, 9.6, 1],
      [
        [6, 0],
        [6, 0.8],
        [5.4, 2],
        [4, 3.2],
        [2, 4],
        [0.05, 4.3],
      ],
      metal("#b9a78c", 0.3),
      20,
    );
    m.box([0, 7, 1], [18, 0.1, 12], lamp("#ffdfae", 0.7));
  });
  const n: Point = [
    Math.sin((129 * Math.PI) / 180),
    -Math.cos((129 * Math.PI) / 180),
  ];
  place.words.add(
    "HABTOOR GRAND",
    1.1,
    [x + n[0] * 7.8, 8.3, z + n[1] * 7.8],
    Math.atan2(n[0], n[1]),
    "#3a2f22",
    true,
  );
}

const P = PLANS;
export function tramStreetSouth(place: Place) {
  trident(place);
  livLux(place);
  barcelo(place);
  station(place);
  place.shops(
    P.tridentBase,
    4.2,
    [
      [128.4, -561, "Bread and Meat", "#1f1f21"],
      [165, -626, "Pechka Cafe and Bakery", "#efe7d6", "#6b3a22"],
      [180, -643, "Uch Kuduk", "#24505f", "#f2dfae"],
    ],
    0.3,
  );
  place.shops(
    P.barcelo,
    3.6,
    [[276, -611, "World Market", "#f2f2ee", "#b0322a"]],
    0.2,
  );
}

export function tramStreetNorth(place: Place) {
  oceanic(place);
  skyView(place);
  botanica(place);
  habtoor(place);
  habtoorGrand(place);
  place.shops(P.oceanicBase, 3.6, [
    [228.9, -738, "Little Lamb Hot Pot", "#a3221f"],
    [199.3, -693.4, "Aster Pharmacy", "#ffffff", "#2f7d4f"],
  ]);
  place.shops(
    P.skyBase,
    4.4,
    [
      [297, -640, "The Salon", "#2b2b2d"],
      [305, -652, "W Mart", "#5b2a6b"],
      [313, -674, "Union National Bank", "#e9ecef", "#1f5c99"],
      [317, -692, "Sarouja", "#efe6d2", "#7b2a22"],
    ],
    0.9,
  );
  place.shops(P.botanicaBase, 3.4, [
    [302, -826, "Marina Medical Center", "#f1f3f4", "#1f6f95"],
    [306, -802, "Camel Center Supermarket", "#c33a2a"],
  ]);
  place.shops(P.habtoorBase, 3.2, [
    [246, -808, "Emirates Hospital Clinic", "#f1f3f4", "#1b4f8f"],
    [237, -797, "Emirates Pharmacy", "#f1f3f4", "#2f7d4f"],
  ]);
}
