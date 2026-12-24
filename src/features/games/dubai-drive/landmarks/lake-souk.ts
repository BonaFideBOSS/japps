import {
  leaf,
  type Model,
  paint,
  paved,
  stone,
  tile,
  type Vec,
  weave,
} from "./coat";
import { lettering } from "./dubai-mall";
import type { Point } from "./kit";
import {
  BULBS,
  bulbs,
  column,
  flat,
  GLOW,
  groundAt,
  hipped,
  type Opening,
  PALE,
  PANES,
  type Plane,
  panel,
  pergola,
  pierced,
  placed,
  plane,
  railing,
  row,
  SAND,
  SCREEN,
  SLABS,
  slab,
  TIMBER,
  TRIM,
  thread,
  WOOD,
  YELLOW,
} from "./lake-kit";

/** Corners of the house as mapped, the outside on the right of the way round. */
const [S2, SE, E, N, W, SW, S]: Point[] = [
  [288.2, 283.6],
  [280.6, 261.8],
  [292, 241.6],
  [229.9, 205.9],
  [152.9, 247.9],
  [181.6, 314.8],
  [197.3, 320.6],
];
/** Floors: the quay, the terrace behind the columns, the upper terrace, roof. */
export const QUAY = 2.2;
const FLOOR = 3.3;
const DECK = 9.2;
const ROOF = 21.8;
const STOREY = 3.15;
/** How far the upper house stands behind the arcades. */
const BACK = 6;

const RAILS = paint("#4d2c2c", 0.1);
const MOSAIC = weave("#e8edf0", "#2f63a8", 0.09, 0.2);
const STRIPES = weave("#f0f1ee", "#33417a", 0.34, 0.3);
const CARVED = weave("#dcc292", "#b89a66", 0.3, 0.35);
const CEILING = paint("#8a6a4c", 0.5);
const PURPLE = GLOW;
const HEDGE = leaf("#5f8a3c");
const BLOOM = leaf("#c23a68");

/** Colonnade with a terrace on its roof, from u0 to u1 of a front. */
function colonnade(
  m: Model,
  f: Plane,
  [u0, u1]: Point,
  arches: number,
  roofed = true,
) {
  const spring = FLOOR + 3;
  const pitch = (u1 - u0) / arches;
  // Terrace floor behind a low wall, the wall of shops, and a boarded ceiling.
  slab(m, f, [u0, u1, 0, FLOOR, -BACK, 0.35], SAND);
  flat(
    m,
    [
      f.at(u0, FLOOR + 0.06, 0.35),
      f.at(u1, FLOOR + 0.06, 0.35),
      f.at(u1, FLOOR + 0.06, -BACK),
      f.at(u0, FLOOR + 0.06, -BACK),
    ],
    SLABS,
  );
  pierced(
    m,
    f,
    [u0, u1, FLOOR, DECK],
    row(u0, u1, arches, {
      y: FLOOR,
      w: pitch * 0.62,
      h: 3.9,
      top: "pointed",
      back: GLOW,
    }),
    SAND,
    { d: -BACK + 0.6, steps: 2 },
  );
  flat(
    m,
    [
      f.at(u0, DECK - 0.35, -BACK),
      f.at(u1, DECK - 0.35, -BACK),
      f.at(u1, DECK - 0.35, 0),
      f.at(u0, DECK - 0.35, 0),
    ],
    CEILING,
  );
  pierced(
    m,
    f,
    [u0, u1, spring, DECK],
    row(u0, u1, arches, {
      y: spring,
      w: pitch - 0.62,
      h: 2.35,
      top: "pointed",
      deep: 0.6,
    }),
    SAND,
    { steps: 4 },
  );
  // Carved spandrels between two mouldings.
  slab(m, f, [u0, u1, DECK - 0.22, DECK + 0.06, -0.1, 0.22], TRIM);
  slab(m, f, [u0, u1, spring + 2.5, spring + 2.62, -0.1, 0.08], TRIM);
  slab(m, f, [u0 + 0.6, u1 - 0.6, 1.4, QUAY + 0.75, 0.4, 1.15], HEDGE);
  for (let i = 0; i <= arches; i++) {
    const u = u0 + pitch * i;
    column(m, f.at(u, FLOOR - 0.2, -0.32), 3.2, 0.3, TRIM, f.turn, 1.1);
    m.fine = true;
    if (i < arches) {
      // Lattice between the columns and a lantern in every arch.
      slab(
        m,
        f,
        [u + 0.5, u + pitch - 0.5, FLOOR, FLOOR + 1.1, -0.38, -0.3],
        RAILS,
      );
      slab(
        m,
        f,
        [u + 0.4, u + pitch - 0.4, FLOOR + 1.1, FLOOR + 1.2, -0.44, -0.24],
        RAILS,
      );
      m.box(f.at(u + pitch / 2, spring + 0.5, -2.6), [0.34, 0.6, 0.34], BULBS);
    }
    m.fine = false;
  }
  thread(m, f.at(u0, DECK + 0.1, 0.26), f.at(u1, DECK + 0.1, 0.26));
  bulbs(m, [f.at(u0, DECK + 0.1, 0.3), f.at(u1, DECK + 0.1, 0.3)]);
  // Terrace above: railing, tables under a sloping timber roof.
  flat(
    m,
    [
      f.at(u0, DECK, 0),
      f.at(u1, DECK, 0),
      f.at(u1, DECK, -BACK),
      f.at(u0, DECK, -BACK),
    ],
    SLABS,
  );
  railing(m, [f.at(u0, DECK, -0.1), f.at(u1, DECK, -0.1)], RAILS);
  if (roofed) pergola(m, f, [u0, u1, DECK, DECK + 3.5, -BACK, 0.5]);
}

/** What the upper floors of a front are made of, listed along the wall. */
interface Part {
  to: number;
  kind: "plain" | "tower" | "oriel" | "arches";
  top?: number;
}

/** Upper floors of one side, `d` metres behind the line of the plan. */
function upper(
  m: Model,
  f: Plane,
  from: number,
  parts: Part[],
  d: number,
  y0 = DECK,
) {
  let u0 = from;
  for (const { to, kind, top = ROOF } of parts) {
    const wide = to - u0;
    const mid = (u0 + to) / 2;
    const pale = kind === "tower";
    const out = d + (pale ? 1.1 : 0);
    const wall = pale ? PALE : SAND;
    const holes: Opening[] = [];
    const rows = Math.floor((top - y0 - 0.5) / STOREY);
    for (let k = 0; k < rows; k++) {
      const y = y0 + 0.55 + k * STOREY;
      if (pale) {
        const last = k === rows - 1;
        holes.push({
          u: mid,
          y: last ? y + 0.3 : y,
          w: last ? 2.4 : wide - 2.6,
          h: 2.3,
          top: last ? "pointed" : "low",
          deep: 1.6,
          back: PANES,
        });
      } else if (kind === "arches") {
        holes.push(
          ...row(u0 + 0.6, to - 0.6, Math.max(Math.round(wide / 3.6), 1), {
            y,
            w: 2.2,
            h: k ? 2.3 : 2.5,
            top: "pointed",
            deep: 1.2,
            back: PANES,
          }),
        );
      } else {
        const n = Math.max(Math.round(wide / 4.1), 1);
        holes.push(
          ...row(u0, to, n, { y: y + 0.35, w: 1.9, h: 1.85, back: PANES }),
        );
      }
    }
    pierced(m, f, [u0, to, y0, top], holes, wall, {
      d: out,
      steps: 2,
      upTo: 12,
    });
    if (pale) {
      // The sides of a tower stand out from the wall and rise above the roof.
      flat(
        m,
        [
          f.at(u0, y0, out - 7),
          f.at(u0, y0, out),
          f.at(u0, top, out),
          f.at(u0, top, out - 7),
        ],
        wall,
      );
      flat(
        m,
        [
          f.at(to, y0, out),
          f.at(to, y0, out - 7),
          f.at(to, top, out - 7),
          f.at(to, top, out),
        ],
        wall,
      );
      flat(
        m,
        [
          f.at(to, top - 4, out - 7),
          f.at(u0, top - 4, out - 7),
          f.at(u0, top, out - 7),
          f.at(to, top, out - 7),
        ],
        wall,
      );
      const wideRing = [
        f.at(u0 - 0.9, 0, out + 0.9),
        f.at(to + 0.9, 0, out + 0.9),
        f.at(to + 0.9, 0, out - 7.9),
        f.at(u0 - 0.9, 0, out - 7.9),
      ].map((p): Point => [p[0], p[2]]);
      hipped(m, wideRing, top, 1.5);
      const edge = (u: number) => [
        f.at(u, y0, out + 0.08),
        f.at(u, top - 0.2, out + 0.08),
      ];
      for (const u of [u0, to]) {
        const [a, b] = edge(u);
        thread(m, a, b, 0.05, 0.4);
        bulbs(m, [a, b], 1.1);
      }
    } else {
      slab(m, f, [u0, to, top - 0.3, top + 0.55, out - 0.35, out + 0.18], TRIM);
    }
    // A moulding runs under the third floor; balconies hang in front of it.
    slab(
      m,
      f,
      [u0, to, y0 + STOREY - 0.12, y0 + STOREY + 0.1, out - 0.1, out + 0.16],
      TRIM,
    );
    m.fine = true;
    for (const h of holes)
      if (h.top !== "flat" && h.top)
        panel(
          m,
          f,
          [h.u - h.w / 2, h.u + h.w / 2, h.y, h.y + 0.9],
          out - 0.06,
          SCREEN,
        );
      else
        slab(
          m,
          f,
          [
            h.u - 1.2,
            h.u + 1.2,
            h.y - 0.35,
            h.y + 0.35,
            out + 0.02,
            out + 0.42,
          ],
          k3(h.y) ? SCREEN : TRIM,
        );
    m.fine = false;
    if (kind === "oriel") {
      // Two storeys of dark timber and glass on brackets.
      const y = y0 + STOREY + 0.5;
      slab(
        m,
        f,
        [mid - 1.7, mid + 1.7, y, y + STOREY * 2 - 0.4, out - 0.2, out + 1],
        PANES,
      );
      for (const v of [y - 0.5, y + STOREY - 0.6, y + STOREY * 2 - 0.4])
        slab(
          m,
          f,
          [mid - 1.95, mid + 1.95, v, v + 0.6, out - 0.2, out + 1.2],
          WOOD,
        );
    }
    u0 = to;
  }
}
const k3 = (y: number) => Math.round(y / STOREY) % 2 === 0;

/** Shop fronts behind wide arches under the name of the market. */
function signed(m: Model, f: Plane, [u0, u1]: Point) {
  const d = -0.5;
  pierced(
    m,
    f,
    [u0, u1, FLOOR, DECK + 0.3],
    row(u0 + 0.4, u1 - 0.4, 2, {
      y: FLOOR,
      w: 4.4,
      h: 4,
      top: "pointed",
      deep: 0.8,
      back: GLOW,
    }),
    SAND,
    { d, steps: 5, solid: true },
  );
  slab(m, f, [u0, u1, 0, FLOOR, -BACK, d], SAND);
  slab(m, f, [u0, u1, DECK + 0.3, DECK + 0.62, -BACK, d + 0.22], TRIM);
  for (const u of [u0, u1]) {
    slab(m, f, [u - 0.02, u + 0.02, FLOOR, DECK + 0.3, -BACK, d], SAND);
    thread(m, f.at(u, FLOOR, d + 0.1), f.at(u, DECK + 0.4, d + 0.1), 0.05, 0.4);
  }
  thread(m, f.at(u0, DECK + 0.4, d + 0.3), f.at(u1, DECK + 0.4, d + 0.3));
  bulbs(m, [
    f.at(u0, FLOOR, d + 0.12),
    f.at(u0, DECK + 0.4, d + 0.32),
    f.at(u1, DECK + 0.4, d + 0.32),
    f.at(u1, FLOOR, d + 0.12),
  ]);
  railing(
    m,
    [f.at(u0 + 0.1, DECK + 0.6, d - 0.1), f.at(u1 - 0.1, DECK + 0.6, d - 0.1)],
    RAILS,
  );
  pergola(m, f, [u0, u1, DECK + 0.6, DECK + 4, -BACK, d + 0.5]);
}

/** Round portal in front of the main stairs, a tall arch on three sides. */
function portal(m: Model, f: Plane, u: number) {
  const [r, back, top] = [7, -5.4, 16.2];
  const half = Math.PI / 5.2;
  const ends = [-1.5, -0.5, 0.5, 1.5].map((k): Point => {
    const a = k * 2 * half;
    const p = f.at(u + Math.sin(a) * r, 0, back + Math.cos(a) * r);
    return [p[0], p[2]];
  });
  for (let i = 0; i < 3; i++) {
    const g = plane(ends[i], ends[i + 1]);
    const middle = i === 1;
    pierced(
      m,
      g,
      [0, g.l, FLOOR, top],
      [
        {
          u: g.l / 2,
          y: FLOOR,
          w: 4.2,
          h: 4.7,
          top: "pointed",
          deep: 1.4,
          back: middle ? GLOW : PANES,
        },
        {
          u: g.l / 2,
          y: DECK,
          w: middle ? 5.6 : 5,
          h: 5.7,
          top: "pointed",
          deep: 2.6,
          back: PURPLE,
        },
      ],
      PALE,
      { steps: 6, solid: true },
    );
    railing(
      m,
      [g.at(g.l / 2 - 2.6, DECK, 0.1), g.at(g.l / 2 + 2.6, DECK, 0.1)],
      RAILS,
    );
    slab(m, g, [-0.2, g.l + 0.2, top - 0.2, top + 0.35, -0.6, 0.35], PALE);
    slab(m, g, [-0.05, g.l + 0.05, DECK - 0.55, DECK - 0.2, -0.3, 0.2], PALE);
    slab(m, g, [0, g.l, 0, FLOOR, -2, 0.02], PALE);
    // The line of bulbs follows the arch.
    const tip = (t: number): Vec => {
      const s = Math.min(Math.abs(t) * 1.02, 1);
      return g.at(g.l / 2 + t * 3.1, DECK + 6.1 - 3.4 * s ** 2.1, 0.06);
    };
    const line = Array.from({ length: 9 }, (_, k) => tip((k - 4) / 4));
    bulbs(
      m,
      [
        g.at(g.l / 2 - 3.1, FLOOR, 0.06),
        ...line,
        g.at(g.l / 2 + 3.1, FLOOR, 0.06),
      ],
      0.5,
    );
    thread(m, g.at(0, top + 0.3, 0.4), g.at(g.l, top + 0.3, 0.4), 0.07);
  }
  const lid = [
    ...ends.map(([x, z]): Vec => [x, top + 0.3, z]),
    f.at(u + 6, top + 0.3, -BACK - 1),
    f.at(u - 6, top + 0.3, -BACK - 1),
  ];
  flat(m, lid, SLABS);
  // Curved steps with blue tiles run round it down to the square.
  steps(m, f, u, back, r + 1.2, SQUARE_TOP);
}

/** Round steps: slabs of pale stone over risers of blue mosaic. */
function steps(
  m: Model,
  f: Plane,
  u: number,
  back: number,
  r: number,
  low: number,
) {
  const n = 6;
  const count = Math.round((FLOOR - low) / 0.17);
  const rise = (FLOOR - 0.02 - low) / count;
  for (let k = 0; k < count; k++) {
    const y = low + rise * (count - k);
    const ring: Point[] = [];
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / n - 1) * 1.42;
      const p = f.at(
        u + Math.sin(a) * (r + k * 0.42) * 1.3,
        0,
        back + Math.cos(a) * (r + k * 0.42),
      );
      ring.push([p[0], p[2]]);
    }
    m.solid(ring, y - 0.6, y, MOSAIC, YELLOW);
  }
}

/** Tall gate of the food market in the middle of the lake front. */
function gate(m: Model, f: Plane, u: number) {
  const [half, d, top] = [6.2, -0.8, 17.6];
  pierced(
    m,
    f,
    [u - half, u + half, FLOOR, top],
    [{ u, y: FLOOR, w: 6.8, h: 12.4, top: "pointed", deep: 4.2, back: PANES }],
    TRIM,
    { d, steps: 7, solid: true },
  );
  for (const s of [-1, 1]) {
    // Strips of mosaic beside the arch and blank walls with carved fields.
    slab(
      m,
      f,
      [u + s * 4.7 - 0.55, u + s * 4.7 + 0.55, FLOOR, top - 1.4, d, d + 0.06],
      STRIPES,
    );
    slab(
      m,
      f,
      [u + s * half - 0.1, u + s * half + 0.1, FLOOR, top, d - 7, d],
      TRIM,
    );
    const [a, b] = [u + s * (half + 2.4) - 2.3, u + s * (half + 2.4) + 2.3];
    slab(m, f, [a, b, FLOOR, 12.6, d - 6, d + 0.4], SAND);
    slab(
      m,
      f,
      [a + 0.5, b - 0.5, FLOOR + 3.6, 11.8, d + 0.4, d + 0.46],
      CARVED,
    );
  }
  slab(
    m,
    f,
    [u - half - 0.3, u + half + 0.3, top - 0.1, top + 0.5, d - 7, d + 0.3],
    TRIM,
  );
  slab(m, f, [u - 4, u + 4, top - 1.5, top - 0.3, d, d + 0.08], CARVED);
  // Round sign of the market in front of the glass.
  const c = f.at(u, FLOOR + 6.6, d - 1.2);
  const o = f.at(u, FLOOR + 6.6, d - 1.05);
  m.bar([c, o], 1.7, paint("#4a4f55", 0.5), 24);
  steps(m, f, u, d - 5.4, 6.6, QUAY);
  slab(m, f, [u - half - 4.6, u + half + 4.6, 0, FLOOR, -BACK, d + 0.4], SAND);
}

/** The whole market with its quay. */
export const SOUK_AT: Point = [226, 262];
export function soukAlBahar() {
  const group = placed(SOUK_AT, 520, (m) => {
    const ne = plane(E, N);
    const nw = plane(N, W);
    const we = plane(W, SW);
    const so = plane(S, S2);
    const se = plane(S2, SE);
    const ea = plane(SE, E);
    // Quay along the water, its wall down into the lake.
    m.solid(QUAY_RING, -1.5, QUAY, stone("#b5ab9c", 0.25), PAVING);

    // Towards the bridge.
    signed(m, ne, [4, 16.6]);
    portal(m, ne, 23);
    signed(m, ne, [29.4, 42]);
    const shops: Point = [42, 60];
    pierced(
      m,
      ne,
      [...shops, FLOOR, DECK],
      row(...shops, 4, {
        y: FLOOR,
        w: 3.5,
        h: 4,
        top: "pointed",
        deep: 0.7,
        back: GLOW,
      }),
      SAND,
      { d: -2.2, steps: 4, solid: true },
    );
    slab(m, ne, [...shops, 0, FLOOR, -BACK, -0.4], SAND);
    slab(m, ne, [...shops, DECK - 0.3, DECK, -BACK, -1.9], TRIM);
    slab(m, ne, [...shops, DECK - 1.5, DECK - 0.4, -2.2, -2.13], CARVED);
    railing(m, [ne.at(42, FLOOR, -0.6), ne.at(60, FLOOR, -0.6)], RAILS);
    thread(m, ne.at(42, DECK, -1.85), ne.at(60, DECK, -1.85));
    colonnade(m, ne, [60, ne.l], 3);
    upper(
      m,
      ne,
      2,
      [
        { to: 8, kind: "tower", top: 24.6 },
        { to: 16, kind: "plain" },
        { to: 30, kind: "oriel", top: 23 },
        { to: 34, kind: "plain" },
        { to: 40.4, kind: "tower", top: 24.6 },
        { to: 48, kind: "plain" },
        { to: 54, kind: "tower", top: 23.4 },
        { to: 60, kind: "plain", top: 22.6 },
        { to: ne.l - BACK, kind: "arches", top: 18.9 },
      ],
      -BACK,
    );

    // Towards the lake.
    colonnade(m, nw, [0, 34], 8);
    gate(m, nw, 44.5);
    colonnade(m, nw, [55, nw.l], 8);
    upper(
      m,
      nw,
      BACK,
      [
        { to: 13, kind: "arches", top: 18.9 },
        { to: 21, kind: "plain" },
        { to: 27, kind: "tower", top: 24.2 },
        { to: 36, kind: "oriel" },
        { to: 53, kind: "plain", top: 22.8 },
        { to: 59, kind: "tower", top: 24.6 },
        { to: 68, kind: "plain" },
        { to: 75, kind: "oriel" },
        { to: nw.l - BACK, kind: "arches", top: 20 },
      ],
      -BACK,
    );

    // Towards the Palace: half of it arcade, then planters and the back stairs.
    colonnade(m, we, [0, 34], 8);
    upper(
      m,
      we,
      BACK,
      [
        { to: 13, kind: "arches", top: 20 },
        { to: 22, kind: "plain" },
        { to: 28, kind: "tower", top: 24.2 },
        { to: 40, kind: "oriel" },
        { to: 52, kind: "plain" },
        { to: 58, kind: "tower", top: 23.8 },
        { to: we.l, kind: "arches", top: 20.6 },
      ],
      -BACK,
    );
    pierced(
      m,
      we,
      [34, we.l, 0, DECK],
      [
        { u: 55, y: 4.6, w: 4.4, h: 4, back: PANES, deep: 1.6 },
        ...row(35, 50, 4, {
          y: 4.4,
          w: 1.8,
          h: 3,
          top: "pointed",
          back: PANES,
        }),
        ...row(60, 71, 2, {
          y: 4.4,
          w: 1.8,
          h: 3,
          top: "pointed",
          back: PANES,
        }),
      ],
      SAND,
      { d: -BACK + 1.5, solid: true },
    );
    flat(
      m,
      [
        we.at(34, DECK, -BACK + 1.5),
        we.at(we.l, DECK, -BACK + 1.5),
        we.at(we.l, DECK, -BACK - 0.5),
        we.at(34, DECK, -BACK - 0.5),
      ],
      SLABS,
    );
    for (const u of [52.2, 57.8])
      slab(
        m,
        we,
        [u - 0.5, u + 0.5, 4.5, 8.8, -BACK + 1.5, -BACK + 1.58],
        STRIPES,
      );
    for (let k = 0; k < 12; k++)
      slab(
        m,
        we,
        [
          50.4,
          59.6,
          1,
          4.5 - k * 0.19,
          -BACK + 1.6 + k * 0.36,
          -BACK + 1.96 + k * 0.36,
        ],
        MOSAIC,
      );
    slab(m, we, [50.4, 59.6, 1, 4.52, -BACK + 1.4, -BACK + 1.7], YELLOW);
    for (const [a, b] of [
      [36, 49.8],
      [60.2, we.l],
    ]) {
      slab(m, we, [a, b, 0, 3.4, -BACK + 1.4, 0.4], SAND);
      slab(m, we, [a, b, 3.4, 3.56, -BACK + 1.4, 0.5], TRIM);
      slab(m, we, [a + 0.15, b - 0.15, 3.5, 4.5, -1.6, 0.2], HEDGE);
      m.fine = true;
      for (let u = a + 0.4; u < b; u += 1.3)
        slab(
          m,
          we,
          [u, u + 0.7, 3.7 + ((u * 7) % 5) * 0.1, 4.6, -0.6, 0.3],
          BLOOM,
        );
      m.fine = false;
    }

    // The two quiet sides towards Old Town and the restaurants.
    const quiet = (f: Plane, parts: Part[], arched: number) => {
      pierced(
        m,
        f,
        [0, f.l, 0, DECK],
        row(1, f.l - 1, arched, {
          y: 3.4,
          w: 2.6,
          h: 4.6,
          top: "pointed",
          back: PANES,
          deep: 0.5,
        }),
        SAND,
        { solid: false },
      );
      slab(m, f, [0, f.l, DECK - 0.2, DECK + 0.1, -0.4, 0.2], TRIM);
      upper(m, f, 0, parts, 0);
    };
    quiet(
      so,
      [
        { to: 16, kind: "arches", top: 21 },
        { to: 25, kind: "oriel" },
        { to: 31, kind: "tower", top: 24.4 },
        { to: 45, kind: "plain" },
        { to: 53, kind: "oriel" },
        { to: 59, kind: "tower", top: 23.8 },
        { to: 73, kind: "plain" },
        { to: 80, kind: "oriel" },
        { to: 90, kind: "arches" },
        { to: so.l, kind: "plain" },
      ],
      15,
    );
    quiet(
      se,
      [
        { to: 9, kind: "plain" },
        { to: 15, kind: "tower", top: 24 },
        { to: se.l, kind: "plain" },
      ],
      4,
    );
    quiet(
      ea,
      [
        { to: 8, kind: "oriel" },
        { to: ea.l, kind: "arches" },
      ],
      4,
    );
    // The corner by the raised canal, and the ends where the house steps back.
    quiet(plane(SW, S), [{ to: 17, kind: "arches", top: 20.6 }], 2);
    slab(m, we, [we.l - 0.3, we.l, 0, 20.5, -BACK, 0], SAND);
    slab(m, ne, [0, 2, 0, ROOF - 0.15, -BACK, -0.2], SAND);
    canal(m);
    // Lower walls that close the ring where the upper house steps back.
    flat(
      m,
      [
        ne.at(0, DECK + 0.1, 0),
        ne.at(4, DECK + 0.1, 0),
        ne.at(4, DECK + 0.1, -BACK),
        ne.at(0, DECK + 0.1, -BACK),
      ],
      SLABS,
    );
    slab(m, ne, [0, 4, 0, DECK, -BACK, -0.2], SAND);

    // The square between the bridge and the portal, one step above the quay.
    m.solid(SQUARE, 0, SQUARE_TOP, SAND, SLABS);
    slab(
      m,
      plane([300.4, 241.4], [293.2, 245.4]),
      [0, 8.2, 0, 2.36, -0.9, 0.45],
      YELLOW,
    );
    // Tables under a pergola on the side of the Address.
    m.solid(
      [
        ea.at(0, 0, 0),
        ea.at(ea.l - 3, 0, 0),
        ea.at(ea.l - 3, 0, 7),
        ea.at(0, 0, 7),
      ].map(([x, , z]): Point => [x, z]),
      0,
      2.4,
      SAND,
      SLABS,
    );
    pergola(m, ea, [2, ea.l - 5, 2.4, 5.6, 0.2, 6]);
    railing(
      m,
      [ea.at(0, 2.4, 0.3), ea.at(0, 2.4, 6.8), ea.at(ea.l - 3, 2.4, 6.8)],
      RAILS,
    );
    roofs(m);
    paving(m);
  });
  const sign = (
    text: string,
    wide: number,
    color: string,
    f: Plane,
    u: number,
    y: number,
    d: number,
  ) => {
    const word = lettering(text, wide, color);
    const [x, , z] = f.at(u, y, d);
    word.position.set(x - SOUK_AT[0], y - groundAt(...SOUK_AT), z - SOUK_AT[1]);
    word.rotation.y = f.turn;
    group.add(word);
  };
  const ne = plane(E, N);
  sign("DUBAI MALL", 8, "#4a4a4a", ne, 10.3, 7.75, -0.42);
  sign("SOUK AL BAHAR", 6.4, "#4a4a4a", ne, 10.3, 6.9, -0.42);
  sign("دبي مول سوق البحار", 9, "#4a4a4a", ne, 35.7, 8.5, -0.42);
  return group;
}

const PAVING = paved("#a8968a", 1.6, 0.8, 0.5);
/** Edge of the quay: along the shore, then back along the house. */
const QUAY_RING: Point[] = [
  [174.3, 319.3],
  [142.6, 248.2],
  [151, 242.8],
  [229.8, 197.7],
  [265.7, 217.9],
  [270.4, 220.4],
  [264, 229],
  [229.9, 207.4],
  [154.6, 248.6],
  [182.8, 314],
  [181.9, 322.6],
];

/** The square before the portal lies between the quay and the terrace. */
const SQUARE_TOP = 2.66;
const SQUARE: Point[] = [
  [265.7, 217.9],
  [281.9, 226.4],
  [286, 228.4],
  [290.2, 231],
  [296.8, 236.4],
  [300.4, 241.4],
  [293.2, 245.4],
  [291, 242],
  [262.5, 225.4],
];

/** Fields of grey pebbles in frames of mosaic between bands of yellow stone. */
function paving(m: Model) {
  const legs: [Plane, number, number][] = [
    [plane([227, 200.2], [150.5, 244]), 2, 86],
    [plane([145.4, 250.2], [174, 315]), 2, 68],
    [plane([262, 217.5], [231.5, 200.4]), 1, 32],
  ];
  m.fine = true;
  for (const [f, from, to] of legs) {
    const [d0, d1] = [-4.6, -1.5];
    const y = QUAY + 0.04;
    const quad = (
      u0: number,
      u1: number,
      a: number,
      b: number,
      h: number,
      look: typeof MOSAIC,
    ) =>
      flat(
        m,
        [f.at(u0, h, b), f.at(u1, h, b), f.at(u1, h, a), f.at(u0, h, a)],
        look,
      );
    quad(from, to, d0 - 0.75, d0 - 0.3, y, YELLOW);
    quad(from, to, d1 + 0.3, d1 + 0.75, y, YELLOW);
    const n = Math.round((to - from) / 5.4);
    const step = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const [a, b] = [from + i * step + 0.75, from + (i + 1) * step - 0.75];
      quad(a, b, d0, d1, y, FIELD);
      quad(a - 0.75, a - 0.3, d0 - 0.3, d1 + 0.3, y, YELLOW);
      quad(a, b, d0, d0 + 0.13, y + 0.03, MOSAIC);
      quad(a, b, d1 - 0.13, d1, y + 0.03, MOSAIC);
      quad(a, a + 0.13, d0, d1, y + 0.03, MOSAIC);
      quad(b - 0.13, b, d0, d1, y + 0.03, MOSAIC);
    }
  }
  m.fine = false;
}
const FIELD = stone("#97897f", 0.35);

/** Raised water court towards Old Town, with cascades at its western end. */
function canal(m: Model) {
  const top = 6.8;
  const south: Point = [206.7, 337.8];
  m.solid([S, S2, [296, 305], south], -0.5, top, SAND, SLABS);
  for (const pool of [
    [
      [245.9, 304.6],
      [278.6, 291.8],
      [282.2, 301.1],
      [249.5, 313.8],
    ],
    [
      [205.4, 320.5],
      [237.1, 308.4],
      [240.5, 317.2],
      [208.9, 329.8],
    ],
  ] as Point[][])
    m.solid(pool, top - 0.2, top + 0.3, TRIM, tile("#1d5768", 0.25));
  const f = plane(S, south);
  // Steps of the fall: distance from the wall and height, top to bottom.
  const profile: Point[] = [
    [0.1, 5.4],
    [0.75, 5.3],
    [1.15, 4.9],
    [1.25, 3.7],
    [1.95, 3.6],
    [2.35, 3.2],
    [2.45, 1.9],
    [3.15, 1.8],
    [3.6, 1.35],
    [3.7, 0],
  ];
  const fall = (u0: number, u1: number, more: number, look: typeof SAND) => {
    m.sheet(
      1,
      profile.length - 1,
      (u, v) => {
        const [d, y] = profile[Math.round(v * (profile.length - 1))];
        return f.at(u1 + (u0 - u1) * u, y + more, d + more);
      },
      look,
    );
    if (!more) return;
    for (const u of [u0, u1])
      flat(
        m,
        [
          f.at(u, 0, 0),
          ...profile.map(([d, y]) => f.at(u, y + more, d + more)).reverse(),
          f.at(u, 5.6, 0),
        ],
        look,
      );
  };
  for (const from of [0.6, 11]) {
    for (let i = 0; i < 3; i++) {
      fall(from + i * 2.5, from + i * 2.5 + 0.8, 0.22, TRIM);
      fall(from + i * 2.5 + 0.8, from + i * 2.5 + 2.5, 0, PEBBLED);
    }
    fall(from + 7.5, from + 8, 0.22, TRIM);
  }
  // Panel of brown and gold tiles between the two.
  slab(m, f, [8.9, 10.8, 0, top + 0.6, 0, 0.5], paint("#7d564b", 0.4));
  for (let k = 0; k < 5; k++)
    for (const u of [8.9, 9.85, 10.8])
      slab(
        m,
        f,
        [u - 0.22, u + 0.22, 0.6 + k * 1.4, 1.1 + k * 1.4, 0.5, 0.56],
        GILT,
      );
  railing(m, [f.at(0, top), f.at(f.l, top)], RAILS);
  railing(
    m,
    [S2, [296, 305] as Point].map(([x, z]): Vec => [x, top, z]),
    RAILS,
  );
  // Little bridge from the terrace of the Palace.
  const b = plane([191.3, 345.8], [185.1, 328.5]);
  slab(m, b, [0, b.l, 1.7, QUAY + 0.02, -2.2, 2.2], paint("#8d8b88", 0.3));
  for (const d of [-2.1, 2.1])
    railing(m, [b.at(0, QUAY, d), b.at(b.l, QUAY, d)], paint("#22282a"));
}
const PEBBLED = stone("#e2d2a6", 0.6);
const GILT = paint("#d99a2b", 0.6);

/** Wings round two courts with a glazed gallery between them. */
function roofs(m: Model) {
  const inset = (f: Plane, u: number, d: number): Point => {
    const p = f.at(u, 0, d);
    return [p[0], p[2]];
  };
  const ne = plane(E, N);
  const nw = plane(N, W);
  const so = plane(S, S2);
  const we = plane(W, SW);
  const deep = 15;
  const grey = paved("#c9b48e", 3, 3, 0.1);
  /** Corners of the lower ends of the house, and the height of their roof. */
  const north: Point[] = [
    inset(ne, 60, -BACK),
    inset(ne, ne.l - BACK, -BACK),
    inset(nw, 13, -BACK),
  ];
  const west: Point[] = [
    inset(nw, 75, -BACK),
    inset(nw, nw.l - BACK, -BACK),
    inset(we, 13, -BACK),
  ];
  const inner: Point[] = [
    inset(ne, 20, -BACK - deep),
    inset(ne, ne.l - 23, -BACK - deep),
    inset(nw, nw.l - 24, -BACK - deep),
    inset(so, 9, -deep),
    inset(so, so.l - 14, -deep),
  ];
  // Each wing between its outer corners and one side of the courts.
  const wings: Point[][] = [
    [inset(ne, 2, -0.4), north[0], north[2], inner[1], inner[0]],
    [north[2], west[0], inner[2], inner[1]],
    [west[0], west[2], inset(we, we.l, 0), inner[3], inner[2]],
    [inset(we, we.l, 0), S, S2, inner[4], inner[3]],
    [S2, SE, E, inset(ne, 2, -0.4), inner[0], inner[4]],
  ];
  for (const ring of wings) m.plate({ y: ROOF, p: ring }, grey);
  inner.forEach((b, i) => {
    const d = inner[(i + 1) % inner.length];
    flat(
      m,
      [
        [b[0], 9, b[1]],
        [d[0], 9, d[1]],
        [d[0], ROOF, d[1]],
        [b[0], ROOF, b[1]],
      ],
      PANES,
    );
  });
  // The lower corners, and the wall that rises behind them.
  for (const [ring, y] of [
    [north, 18.8],
    [west, 19.9],
  ] as [Point[], number][]) {
    m.plate({ y, p: ring }, grey);
    const back = plane(ring[0], ring[2]);
    slab(m, back, [0, back.l, y - 0.4, ROOF + 0.4, -0.25, 0], SAND);
  }
  m.plate({ y: 9.2, p: inner }, paint("#6f7d55", 0.15));
  const mid = (i: number, j: number, t: number): Point => [
    inner[i][0] + (inner[j][0] - inner[i][0]) * t,
    inner[i][1] + (inner[j][1] - inner[i][1]) * t,
  ];
  const g = plane(mid(0, 1, 0.42), mid(4, 3, 0.45));
  slab(m, g, [0, g.l, 9.2, 15, -4.5, 4.5], SAND);
  slab(m, g, [0, g.l, 15, 16.4, -2, 2], PANES);
  // Plant rooms, small domes and dark pergolas on the roofs.
  m.fine = true;
  for (const [f, u, d] of [
    [nw, 24, -14],
    [nw, 60, -13],
    [ne, 20, -14],
    [ne, 48, -14],
    [so, 30, -8],
    [so, 66, -8],
    [we, 40, -13],
  ] as [Plane, number, number][]) {
    slab(m, f, [u - 3.4, u + 3.4, ROOF - 0.1, ROOF + 1.8, d - 2, d + 2], PALE);
    pergola(
      m,
      f,
      [u + 4.5, u + 10, ROOF - 0.1, ROOF + 2.8, d - 2.4, d + 2.4],
      TIMBER,
    );
  }
  m.fine = false;
  for (const i of [0, 3]) {
    const [x, z] = mid(i, 2, 0.12);
    m.bar(
      [
        [x, 9, z],
        [x, 16, z],
      ],
      3.4,
      PALE,
      12,
    );
    m.bar(
      [
        [x, 16, z],
        [x, 17.6, z],
        [x, 18.4, z],
      ],
      3.2,
      PALE,
      12,
      0.6,
    );
  }
}
