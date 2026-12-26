// The southern end of the west bank: Dorra Bay, Durrat al Marsa, the two sails
// of The Jewels, The Sea Residence and the dark Sparkle Towers.
import {
  type Finish,
  facade,
  louvres,
  metal,
  paint,
  type Vec,
  weave,
} from "./coat";
import { bow } from "./jlt-kit";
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
  windows,
} from "./marina-west-kit";
import { PLANS } from "./marina-west-plans";

const WHITE = "#dcdad2";
const white = paint(WHITE, 0.18);
const lid = paint("#a6a297");
const plain = blank(WHITE);
const blue = windows("#7f9fb8", "#2a6fae", 1.6, 0.14, 0.06, 0.08);
const ribbon = windows(WHITE, "#2766a3", 1.7, 0.42, 0.05, 0.12);
const doors = windows("#c3c4c0", "#2b5f8f", 2.6, 0.14, 0.1, 0.9);
const shelf = (
  out = 1.4,
  free: Point = [0, 0],
  more: Partial<Slab> = {},
): Slab => ({ out, free, edge: white, rail: RAIL, ...more });

/** Dorra Bay, 22 floors in a crescent; its roof climbs in steps. */
function dorraBay(place: Place) {
  const ring = PLANS.dorraHigh;
  const F = 2.95;
  const base = 8.8;
  const top = base + 16 * F;
  // Concave wall to the canal, convex wall to the street, two flat ends.
  const inner = ring.slice(0, 9);
  const outer = ring.slice(9);
  const along = (
    line: Point[],
    bays: (i: number, n: number) => Bay[],
    y1: number,
  ) => {
    for (let i = 0; i + 1 < line.length; i++)
      place.wall(
        line[i],
        line[i + 1],
        base - 0.4,
        y1,
        F,
        bays(i, line.length - 1),
        white,
      );
  };
  const flip = facingOut(ring)[0] !== ring[0];
  const seen = (line: Point[]) => (flip ? [...line].reverse() : line);
  const open: Bay = { w: 1, look: doors, slab: shelf(1.6) };
  along(
    seen(inner),
    (i, n) =>
      i === 0 || i === n - 1
        ? [{ w: 1, look: blue }]
        : i === 4
          ? [{ w: 1, look: blue, out: 0.3 }]
          : [open],
    top,
  );
  along(
    seen(outer),
    (i, n) =>
      i === 0 || i === n - 1
        ? [
            { w: 1.6, look: plain },
            { w: 1, look: blue },
          ]
        : i === 8
          ? [{ w: 1, look: windows("#a9a49a", "#77736a", 4, 0.5, 0.6, 0.6) }]
          : i < 8
            ? [{ ...open, slab: shelf(1.2) }]
            : [{ w: 1, look: ribbon, slab: shelf(1.6) }],
    top,
  );
  const ends: [Point, Point][] = flip
    ? [
        [ring[0], ring[ring.length - 1]],
        [ring[9], ring[8]],
      ]
    : [
        [ring[ring.length - 1], ring[0]],
        [ring[8], ring[9]],
      ];
  for (const [a, b] of ends)
    place.wall(
      a,
      b,
      base - 0.4,
      top,
      F,
      [
        { w: 2, look: plain },
        { w: 1, look: doors, slab: shelf(1.3) },
        { w: 1.6, look: plain },
        { w: 1, look: blue },
      ],
      white,
    );
  place.m.plate({ y: top - 0.8, p: place.ring(ring) }, lid);
  // Two set-back floors and the high part with a comb of small slots.
  const half = (from: number, to: number): Point[] => [
    ...ring.slice(Math.max(9 - to, 0), Math.max(9 - from, 1)),
    ...ring.slice(9 + Math.round(from * 1.6), 9 + Math.round(to * 1.6)),
  ];
  const glassy = facade(WHITE, "#2a6fae", {
    pane: 3.2,
    storey: F,
    band: 0.24,
    pier: 0.24,
    depth: 0.6,
  });
  place.solid(half(0, 8), top - 0.8, top + F, glassy, lid);
  place.solid(half(1, 7), top + F - 0.8, top + 2 * F, glassy, lid);
  place.solid(
    half(1.4, 6),
    top + 2 * F - 0.8,
    top + 2 * F + 3.4,
    facade(WHITE, "#7d7a70", {
      pane: 0.9,
      storey: 3.8,
      band: 0.62,
      pier: 0.5,
      depth: 0.3,
    }),
    lid,
  );
  const [[x, z]] = place.ring([[-1108, 698]]);
  place.m.box([x, top + 9, z], [1, 5, 1], metal("#c9c7bf"));
  place.m.box([x, top + 14, z], [3.6, 1.4, 2.2], paint("#d3d0c6"));
  // Base with shops to the street and a terrace to the water.
  const g = PLANS.dorraBay;
  place.solid(
    g,
    0,
    8.6,
    facade(WHITE, "#3d5a70", {
      pane: 6,
      storey: 4.4,
      band: 0.4,
      pier: 0.4,
      depth: 0.5,
    }),
    paint("#b9b3a4"),
  );
  place.rim(g, 8, 9.4, 0.2, white);
  place.sign(
    [-1046.4, 696.9],
    [-1093.6, 682.2],
    12,
    6.4,
    "DORRA BAY",
    1.2,
    "#3d6fa0",
    true,
    0.3,
  );
  const deck: Point[] = [
    [-1148.3, 744],
    [-1062.5, 758.8],
    [-1060, 768],
    [-1146, 752],
  ];
  place.solid(
    deck,
    0,
    3.4,
    facade("#d4cfc3", "#6d6a60", {
      pane: 4,
      storey: 3.4,
      band: 0.4,
      pier: 0.5,
      depth: 0.2,
    }),
    paint("#b9b3a4"),
  );
}

/** Durrat al Marsa, 46 m: rings of white and blue round a blunt oval. */
function durrat(place: Place) {
  const ring = PLANS.durrat;
  const F = 2.95;
  const base = 4.6;
  const top = base + 14 * F;
  const p = facingOut(ring);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const west = (a[0] + b[0]) / 2 < -1034;
    place.wall(
      a,
      b,
      base,
      top,
      F,
      [
        {
          w: 1,
          look: west ? doors : ribbon,
          slab: west ? shelf(1.5) : undefined,
        },
      ],
      white,
    );
  });
  place.solid(
    ring,
    -1,
    base,
    facade("#c9c7be", "#33536b", {
      pane: 2.4,
      storey: 4.6,
      band: 0.12,
      pier: 0.12,
      depth: 0.5,
    }),
    lid,
  );
  place.m.plate({ y: top - 0.6, p: place.ring(ring) }, lid);
  const q = place.ring(ring);
  const mid = [0, 1].map((k) =>
    q.reduce((s, r) => s + r[k] / q.length, 0),
  ) as Point;
  const small = (k: number) =>
    q.map(
      ([x, z]): Point => [mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k],
    );
  place.m.tower(
    [
      { y: top - 0.6, p: small(0.86) },
      { y: top + 3.4, p: small(0.86) },
    ],
    facade(WHITE, "#2766a3", {
      pane: 2,
      storey: 3.6,
      band: 0.3,
      pier: 0.2,
      depth: 0.3,
    }),
    white,
  );
  place.m.tower(
    [
      { y: top + 3.4, p: small(0.5) },
      { y: top + 7, p: small(0.5) },
    ],
    louvres(WHITE, 3, 0.4),
    lid,
  );
  const flats = facade(WHITE, "#2f74a8", {
    pane: 3.4,
    storey: 4,
    band: 0.42,
    pier: 0.34,
    depth: 0.25,
  });
  place.solid(PLANS.durratBase, 0, 12.6, flats, lid);
  place.rim(PLANS.durratBase, 12, 13.8, 0.2, white);
  place.solid(PLANS.durratHut, 0, 8, flats, lid);
}

const SHELL = "#a9acae";
/** One of The Jewels, 60 m: two grey sails lean together over the roof. */
function jewel(place: Place, ring: Point[], heading: number, open: 1 | -1) {
  const t = place.tower(ring, heading);
  const { w, d } = t;
  const F = 2.95;
  const base = 6;
  const H = 61;
  const half = (y: number) => {
    const k = Math.max(y / H, 0);
    return (
      (w / 2) *
      (k < 0.34
        ? 0.93 + 0.07 * Math.sin((k / 0.34) * (Math.PI / 2))
        : 1 - 0.95 * ((k - 0.34) / 0.66) ** 2.15)
    );
  };
  const shell = paint(SHELL, 0.2);
  const cream = paint("#cdb68f", 0.2);
  t.draw((m) => {
    const body = base + 13 * F;
    const rows = 12;
    const glass = facade("#5e7f9b", "#2461a0", {
      pane: 1.6,
      storey: F,
      band: 0.16,
      pier: 0.06,
      depth: 0.1,
    });
    for (const s of [-1, 1]) {
      const face = (
        z0: number,
        z1: number,
        y0: number,
        y1: number,
        look: Finish,
        more = 0,
      ) =>
        m.sheet(
          1,
          rows,
          (u, v): Vec => {
            const y = y0 + (y1 - y0) * v;
            return [
              s * (half(y) + more),
              y,
              s > 0 ? z1 + (z0 - z1) * u : z0 + (z1 - z0) * u,
            ];
          },
          look,
          [z1 - z0, y1 - y0],
        );
      face(
        -d / 2,
        d / 2,
        base - 0.5,
        body,
        facade(WHITE, "#2461a0", {
          pane: 3,
          storey: F,
          band: 0.2,
          pier: 0.12,
          depth: 0.7,
        }),
      );
      face(2, d / 2 - 1.4, base - 0.5, body, glass, 0.3);
      // Upright white wall on one side ends in a box with a window.
      if (s === open) {
        m.box(
          [s * (half(18) + 0.4), base, -d * 0.12],
          [1.6, body - base + 6, 1.3],
          white,
        );
        m.box(
          [s * (half(48) - 0.4), body + 1, -d * 0.12 - 2.4],
          [3, 8.4, 5.4],
          facade(WHITE, "#2461a0", {
            pane: 5.4,
            storey: 8.4,
            band: 0.12,
            pier: 0.4,
            depth: 0.5,
          }),
        );
      }
      // The roof: blue below, grey panels with upright ribs above.
      face(
        -d / 2,
        d / 2,
        body,
        body + 4.6,
        facade("#5e7f9b", "#2461a0", {
          pane: 1.6,
          storey: 1.7,
          band: 0.1,
          pier: 0.06,
          depth: 0.05,
        }),
      );
      face(
        -d / 2,
        d / 2,
        body + 4.6,
        H - 1.6,
        facade(SHELL, "#565c60", {
          pane: 1.5,
          storey: 3.2,
          band: 0.72,
          pier: 0.4,
          depth: 0.2,
        }),
      );
      m.fine = true;
      for (let i = 0; i <= 7; i++) {
        const z = -d / 2 + 1 + (i * (d - 2)) / 7;
        m.bar(
          [body + 3, body + 7, body + 11, H - 1.6].map(
            (y): Vec => [s * (half(y) + 0.3), y, z],
          ),
          0.24,
          shell,
          4,
        );
      }
      m.fine = false;
      // The sails at both ends.
      for (const e of [-1, 1]) {
        const z = e * (d / 2);
        const n = 14;
        const at = (v: number) => -1 + (H + 3) * v;
        m.sheet(
          1,
          n,
          (u, v): Vec => [
            s * (half(at(v)) + 0.5),
            at(v),
            z + e * (-3 + 5 * (s * e > 0 ? 1 - u : u)),
          ],
          shell,
        );
        m.sheet(
          1,
          n,
          (u, v): Vec => {
            const y = at(v);
            const inner = half(y) + 0.5 - Math.min(1.7, half(y) * 0.6 + 0.35);
            const outer = half(y) + 0.5;
            return [
              s *
                (s * e > 0
                  ? inner + (outer - inner) * u
                  : outer + (inner - outer) * u),
              y,
              z + e * 2,
            ];
          },
          shell,
        );
        m.sheet(
          1,
          n,
          (u, v): Vec => {
            const y = at(v);
            return [
              s * (half(y) + 0.5 - Math.min(1.7, half(y) * 0.6 + 0.35)),
              y,
              z + e * (-3 + 5 * (s * e > 0 ? u : 1 - u)),
            ];
          },
          shell,
        );
      }
      // Long balconies in two stretches.
      m.fine = true;
      for (let y = base + F; y < body; y += F) {
        const x = half(y);
        for (const [z0, z1] of [
          [-d / 2 + 3, -d * 0.16],
          [-d * 0.08, 1.6],
        ]) {
          const path: Point[] = [
            [x - 0.2, z1],
            [x + 1.4, z1],
            [x + 1.4, z0],
            [x - 0.2, z0],
          ];
          decks(
            m,
            s > 0 ? path : path.map(([a, b]): Point => [-a, b]).reverse(),
            [y],
            shelf(0),
          );
        }
      }
      m.fine = false;
    }
    // Canal end: round balconies; street end: a cream wall with paired panes.
    const end = (z: number, y0: number, y1: number, look: Finish) =>
      m.sheet(
        2,
        rows,
        (u, v): Vec => {
          const y = y0 + (y1 - y0) * v;
          return [(z > 0 ? u - 0.5 : 0.5 - u) * 2 * half(y), y, z];
        },
        look,
      );
    end(d / 2 - 0.3, base - 0.5, H - 9.5, glass);
    end(-d / 2 + 0.3, -1, H - 11, cream);
    m.box(
      [0, base + 2, -d / 2 - 0.02],
      [3.6, H - 21, 0.7],
      facade("#cdb68f", "#2f6a86", {
        pane: 1.8,
        storey: F,
        band: 0.36,
        pier: 0.12,
        depth: 0.2,
      }),
    );
    m.fine = true;
    for (let y = base + F; y < H - 12; y += F) {
      const x = half(y) - 1.1;
      decks(
        m,
        [
          [-x, d / 2 - 0.4],
          ...bow(-x, x, 1.7, 8, d / 2 + 0.6),
          [x, d / 2 - 0.4],
        ],
        [y],
        shelf(0, [0, 0], { thick: 0.45 }),
      );
    }
    m.fine = false;
    m.solid(
      boxOf(-w / 2 + 1, w / 2 - 1, -d / 2 + 0.6, d / 2 - 0.6),
      -2,
      base,
      facade("#c9c5ba", "#2f4d60", {
        pane: 3,
        storey: 4,
        band: 0.16,
        pier: 0.2,
        depth: 0.6,
      }),
      lid,
    );
    m.solid(
      boxOf(-1.4, 1.4, -d / 2 + 6, d / 2 - 6),
      H - 6,
      H - 1.6,
      louvres("#7f8386", 3, 0.4),
      lid,
    );
  });
}

/** The Sea Residence, 46 m: ochre, long balconies bent towards the canal. */
function seaResidence(place: Place) {
  const t = place.tower(PLANS.sea, 157);
  const { w, d } = t;
  const OCHRE = "#c9a468";
  const ochre = paint(OCHRE, 0.2);
  const F = 2.95;
  const base = 4.6;
  const top = base + 14 * F;
  const open = windows("#b08d56", "#26343a", 2.8, 0.14, 0.08, 1);
  const holes = windows(OCHRE, "#2b4048", 2.6, 0.5, 0.5, 0.35);
  const tub = (swell: number, free: Point = [0, 0]): Slab => ({
    out: 1.3,
    swell,
    free,
    edge: ochre,
    rail: metal("#4b5b5d"),
  });
  t.draw((m) => {
    const side: Bay[] = [
      { w: 4, look: holes },
      { w: 9, look: open, slab: tub(0.8) },
      { w: 2.4, look: blank(OCHRE), out: 0.7 },
      { w: d - 30, look: holes },
      { w: 9, look: open, slab: tub(0.8) },
      { w: 5.6, look: holes },
    ];
    t.walls(
      {
        front: [
          { w: 3.6, look: holes },
          { w: w - 7.2, look: open, bow: 2, slab: tub(0) },
          { w: 3.6, look: holes },
        ],
        right: side,
        back: [
          { w: 4, look: holes },
          { w: w - 13, look: open, slab: tub(0.6) },
          { w: 9, look: holes },
        ],
        left: [...side].reverse(),
      },
      base - 0.4,
      top,
      F,
      ochre,
    );
    m.solid(
      boxOf(-w / 2 - 0.4, w / 2 + 0.4, -d / 2 - 0.4, d / 2 + 0.4),
      top - 0.3,
      top + 1.2,
      ochre,
      lid,
    );
    // The stair tower rises above the roof under a flat stone lid.
    m.solid(
      boxOf(w / 2 - 6, w / 2 + 0.7, -4, 4),
      0,
      top + 8,
      facade(OCHRE, "#5b4a2e", {
        pane: 6,
        storey: F,
        band: 0.6,
        pier: 0.7,
        depth: 0.3,
      }),
      lid,
    );
    m.solid(
      boxOf(w / 2 - 7, w / 2 + 1.6, -5, 5),
      top + 8,
      top + 9,
      ochre,
      ochre,
    );
    m.solid(
      boxOf(-w / 2 + 3, w / 2 - 6, -d / 2 + 6, d / 2 - 12),
      top,
      top + 4,
      facade(OCHRE, "#2b4048", {
        pane: 3,
        storey: 4,
        band: 0.4,
        pier: 0.4,
        depth: 0.4,
      }),
      lid,
    );
    m.solid(
      boxOf(-w / 2 - 0.2, w / 2 + 0.2, -d / 2, d / 2),
      -2,
      base,
      facade(OCHRE, "#33454a", {
        pane: 4.4,
        storey: 5,
        band: 0.26,
        pier: 0.24,
        depth: 0.7,
      }),
      lid,
    );
  });
}

const NIGHT = sheer("#a9bccb", "#7fb2da", 0.95, 0.035);
const inset = windows("#d2d8d9", "#22333f", 2.6, 0.36, 0.05, 1);
/**
 * Sparkle Towers: light blue mirror glass, a broad stack of white balconies, a roof
 * cut on the slant with a lattice along its edge.
 */
function sparkle(
  place: Place,
  ring: Point[],
  heading: number,
  floors: number,
  peak: number,
  sign: string[],
) {
  const t = place.tower(ring, heading);
  const { w, d } = t;
  const F = 3.25;
  const base = 5.4;
  const top = base + floors * F;
  const pale = paint("#d9dad8", 0.12);
  const col = (out = 1.5): Slab => ({
    out,
    edge: pale,
    thick: 0.55,
    rail: paint("#c9d2d6", 0.1),
  });
  // One broad stack stands in the middle of the front, two narrow ones at the sides.
  const front = (n: number): Bay[] => [
    { w: n * 0.31, look: NIGHT },
    { w: n * 0.27, look: inset, slab: col() },
    { w: n * 0.42, look: NIGHT },
  ];
  const face = (n: number): Bay[] => [
    { w: n * 0.12, look: NIGHT },
    { w: n * 0.13, look: inset, slab: col() },
    { w: n * 0.36, look: NIGHT },
    { w: n * 0.13, look: inset, slab: col() },
    { w: n * 0.26, look: NIGHT },
  ];
  t.draw((m) => {
    t.walls(
      { front: front(w), right: face(d), back: front(w), left: face(d) },
      base - 0.4,
      top,
      F,
      paint("#33383c"),
    );
    // The glass goes on to a plane that climbs to the front left corner.
    const corners: Point[] = [
      [-w / 2, d / 2],
      [w / 2, d / 2],
      [w / 2, -d / 2],
      [-w / 2, -d / 2],
    ];
    const lift = ([x, z]: Point) =>
      2.4 +
      peak *
        Math.max(1 - Math.hypot((x + w / 2) / w, (z - d / 2) / d) / 1.25, 0);
    const skin = facade("#a9bccb", "#7fb2da", {
      pane: 0.95,
      storey: 1.6,
      band: 0.08,
      pier: 0.1,
      depth: 0.04,
    });
    const steel = paint("#4b5257");
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % 4];
      m.sheet(
        6,
        1,
        (u, v): Vec => {
          const q: Point = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
          return [q[0], top - 0.3 + v * (lift(q) * 0.72 + 0.3), q[1]];
        },
        skin,
      );
      // The lattice: bars across between the glass and the slanted edge.
      m.sheet(
        6,
        1,
        (u, v): Vec => {
          const q: Point = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
          return [q[0], top + lift(q) * (0.72 + 0.28 * v), q[1]];
        },
        weave("#c9d3d9", "#5d7486", 1.5, 0.05),
      );
      m.fine = true;
      m.bar(
        Array.from({ length: 5 }, (_, k): Vec => {
          const q: Point = [
            a[0] + ((b[0] - a[0]) * k) / 4,
            a[1] + ((b[1] - a[1]) * k) / 4,
          ];
          return [q[0], top + lift(q), q[1]];
        }),
        0.16,
        steel,
        4,
      );
      for (let k = 1; k < 8; k++) {
        const q: Point = [
          a[0] + ((b[0] - a[0]) * k) / 8,
          a[1] + ((b[1] - a[1]) * k) / 8,
        ];
        m.bar(
          [
            [q[0], top + lift(q), q[1]],
            [q[0] * 0.8, top + lift(q) - 0.4, q[1] * 0.8],
          ],
          0.12,
          steel,
          4,
        );
      }
      m.fine = false;
    });
    m.solid(
      boxOf(-w / 2 + 5, w / 2 - 5, -d / 2 + 5, d / 2 - 5),
      top - 0.6,
      top + 3.4,
      louvres("#5d6368", 4, 0.4),
      lid,
    );
    m.solid(
      boxOf(-w / 2 + 0.3, w / 2 - 0.3, -d / 2 + 0.3, d / 2 - 0.3),
      -2.5,
      base,
      facade("#2c3033", "#33464f", {
        pane: 3.2,
        storey: 5.2,
        band: 0.12,
        pier: 0.08,
        depth: 0.5,
      }),
      lid,
    );
  });
  sign.forEach((line, i) => {
    t.sign(
      line,
      1.9,
      0,
      -w / 2 + 8,
      top + peak * 0.5 - i * 2.4,
      0.3,
      "#eef0ef",
    );
    t.sign(line, 1.9, 3, d / 2 - 8, top + peak * 0.5 - i * 2.4, 0.3, "#eef0ef");
  });
}

export function southEnd(place: Place) {
  const P = PLANS;
  dorraBay(place);
  durrat(place);
  jewel(place, P.jewelA, 167, 1);
  jewel(place, P.jewelB, 176, -1);
  // Between the sails: a hall with terraces, white bands and deep porches.
  const band = facade(WHITE, "#2f5c80", {
    pane: 3,
    storey: 4.2,
    band: 0.32,
    pier: 0.12,
    depth: 0.7,
  });
  place.solid(P.jewelBase, 0, 9, band, paint("#b9b3a4"));
  place.rim(P.jewelBase, 8.2, 9.8, 0.4, white);
  const [a, b] = [P.jewelBase[0], P.jewelBase[1]] as Point[];
  const low: Point[] = [
    [-976, 751.7],
    [-908, 745],
    [-906, 757],
    [-974, 764],
  ];
  place.solid(
    low,
    0,
    4.6,
    facade(WHITE, "#3a4e58", {
      pane: 4.6,
      storey: 4.6,
      band: 0.3,
      pier: 0.16,
      depth: 0.7,
    }),
    paint("#b9b3a4"),
  );
  place.sign(a, b, 17, 6.6, "THE JEWELS", 1.2, "#6d5a3a", true, 0.6);
  seaResidence(place);
  place.shops(P.dorraBay, 3.7, [
    [-1118.3, 684, "Sevenplus Supermarket", "#c33a2a"],
    [-1070, 690, "Barberia Italiana", "#2b2b2d"],
    [-1144, 695, "Lullaby Beauty Lounge", "#d9b6bf", "#5a2336"],
    [-1105.9, 751.7, "Dar El Kamar", "#3a2a1e", "#e6c98a"],
  ]);
  place.shops(P.durratBase, 3.4, [
    [-1010, 746, "Day Minimart", "#c33a2a"],
    [-1019.8, 734, "Golden Falcon Laundry", "#1f5c99"],
  ]);
}

export function sparkleTowers(place: Place) {
  const P = PLANS;
  sparkle(place, P.sparkleA, 130, 31, 22, ["SPARKLE", "TOWERS"]);
  sparkle(place, P.sparkleB, 225, 14, 8, ["SPARKLE", "TOWERS"]);
  place.shops(P.sparkleB, 3.5, [
    [-804.7, 654.6, "Carrefour Market", "#f2f2ee", "#c62f2f"],
    [-822.5, 672, "MedX Pharmacy", "#f2f2ee", "#2f7d4f"],
  ]);
  place.shops(P.sparkleA, 3.5, [
    [-765, 681, "Endless Cafe", "#ded6c6", "#2b2b2d"],
  ]);
  // Four dark floors between the towers, shops and terraces to the canal.
  const link: Point[] = [
    [-785.6, 667.4],
    [-760.7, 675.7],
    [-781.4, 700.2],
    [-808, 689.7],
  ];
  place.solid(
    link,
    0,
    17,
    facade("#3a3e41", "#2a3d49", {
      pane: 4.6,
      storey: 4.2,
      band: 0.2,
      pier: 0.12,
      depth: 0.9,
    }),
    lid,
  );
  const deck: Point[] = [
    [-808, 689.7],
    [-781.4, 700.2],
    [-749.4, 727],
    [-756, 738],
    [-790, 724],
    [-814, 700],
  ];
  place.solid(
    deck,
    0,
    5,
    facade("#43474a", "#30434d", {
      pane: 4,
      storey: 5,
      band: 0.18,
      pier: 0.08,
      depth: 0.7,
    }),
    paint("#8e8a80"),
  );
}
