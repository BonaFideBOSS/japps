// The fronts of Souk Al Bahar: arcades with a terrace on their roof, the house
// behind them, shops at the bridge, the round portal, and the tall gate of the
// food market on the lake.
import { lamp, type Model, paint, type Vec, weave } from "./coat";
import type { Point } from "./kit";
import {
  BULBS,
  bulbs,
  column,
  flat,
  GLOW,
  hipped,
  type Opening,
  PALE,
  PANES,
  type Plane,
  panel,
  pergola,
  pierced,
  plane,
  row,
  SAND,
  SCREEN,
  SLABS,
  slab,
  TRIM,
  thread,
  WOOD,
  YELLOW,
} from "./lake-kit";
import {
  BACK,
  CARVED,
  CEILING,
  DECK,
  FLOOR,
  HEDGE,
  hexLantern,
  MOSAIC,
  PURPLE,
  QUAY,
  RAILS,
  ROOF,
  STOREY,
  timberRail,
} from "./lake-souk-kit";
import { pool, type Street } from "./street-kit";
import { letters } from "./street-signs";

/** Colonnade with a terrace on its roof, from u0 to u1 of a front. */
export function colonnade(
  m: Street,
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
  const half = (pitch - 0.62) / 2;
  for (let i = 0; i <= arches; i++) {
    const u = u0 + pitch * i;
    // Round columns on smooth square blocks that rise from the quay.
    slab(
      m,
      f,
      [u - 0.46, u + 0.46, QUAY - 0.2, FLOOR + 0.5, -0.78, 0.14],
      SAND,
    );
    slab(
      m,
      f,
      [u - 0.52, u + 0.52, FLOOR + 0.5, FLOOR + 0.6, -0.84, 0.2],
      TRIM,
    );
    column(m, f.at(u, FLOOR + 0.6, -0.32), 2.4, 0.3, TRIM, f.turn, 1.1);
    if (i % 2) pool(m, f.at(u, QUAY, 0.7), 2.6, "#ffd77a", 0.7);
    if (i === arches) break;
    timberRail(m, [
      f.at(u + 0.5, FLOOR, -0.34),
      f.at(u + pitch - 0.5, FLOOR, -0.34),
    ]);
    m.fine = true;
    // Carved fields in the corners beside every arch, bulbs along its edge.
    const c = u + pitch / 2;
    for (const s of [-1, 1]) {
      const p = (x: number, y: number) => f.at(c + s * x, y, 0.013);
      const list = [
        p(half + 0.22, DECK - 0.42),
        p(half + 0.22, spring + 0.75),
        p(half * 0.93, spring + 0.95),
        p(half * 0.7, spring + 1.62),
        p(half * 0.36, DECK - 0.72),
        p(half * 0.3, DECK - 0.42),
      ];
      flat(m, s > 0 ? list : list.reverse(), CARVED);
    }
    const arch = Array.from({ length: 9 }, (_, k): Vec => {
      const t = (k - 4) / 4;
      return f.at(
        c + t * (half + 0.1),
        spring + 2.45 * (1 - Math.abs(t) ** 2.1),
        0.06,
      );
    });
    bulbs(m, arch, 0.5);
    hexLantern(m, f.at(c, spring + 1, -2.6), DECK - spring - 1.9);
    // A slow fan of four timber blades under the ceiling.
    if (i % 2 === 0) {
      const [x, y, z] = f.at(c, DECK - 0.95, -4.3);
      m.bar(
        [
          [x, y, z],
          [x, DECK - 0.35, z],
        ],
        0.03,
        RAILS,
        4,
      );
      for (const a of [0.4, 0.4 + Math.PI / 2])
        m.box([x, y, z], [1.5, 0.02, 0.16], RAILS, a);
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
  timberRail(m, [f.at(u0, DECK, -0.1), f.at(u1, DECK, -0.1)]);
  if (roofed) pergola(m, f, [u0, u1, DECK, DECK + 3.5, -BACK, 0.5]);
}

/** What the upper floors of a front are made of, listed along the wall. */
export interface Part {
  to: number;
  kind: "plain" | "tower" | "oriel" | "arches";
  top?: number;
  /** Where it begins, if the gate of the market stands below it. */
  low?: number;
}

/** Upper floors of one side, `d` metres behind the line of the plan. */
export function upper(
  m: Model,
  f: Plane,
  from: number,
  parts: Part[],
  d: number,
) {
  let u0 = from;
  for (const { to, kind, top = ROOF, low: y0 = DECK } of parts) {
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

const GLOBE = lamp("#f0a24a", 1);
/** Shop fronts behind wide arches under the name of the market. */
export function signed(m: Street, f: Plane, [u0, u1]: Point) {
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
  timberRail(m, [
    f.at(u0 + 0.1, DECK + 0.6, d - 0.1),
    f.at(u1 - 0.1, DECK + 0.6, d - 0.1),
  ]);
  // Clusters of round glass lamps hang under the dark roof.
  m.fine = true;
  for (let u = u0 + 1.2; u < u1; u += 1.5) {
    const [x, y, z] = f.at(u, DECK + 2.9 + Math.sin(u * 7) * 0.25, d - 1.6);
    m.bar(
      [
        [x, y - 0.17, z],
        [x, y, z],
        [x, y + 0.17, z],
      ],
      0.07,
      GLOBE,
      7,
      0.19,
    );
  }
  m.fine = false;
  pergola(m, f, [u0, u1, DECK + 0.6, DECK + 4, -BACK, d + 0.5]);
}

/** The square before the portal lies between the quay and the terrace. */
export const SQUARE_TOP = 2.66;

/** Round portal in front of the main stairs, a tall arch on three sides. */
export function portal(m: Street, f: Plane, u: number) {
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
    timberRail(m, [
      g.at(g.l / 2 - 2.6, DECK, 0.1),
      g.at(g.l / 2 + 2.6, DECK, 0.1),
    ]);
    hexLantern(m, g.at(g.l / 2, DECK + 3.4, -0.9), 1.6);
    // The name of the market runs round the band below the balcony.
    if (i !== 1)
      letters(
        m,
        i ? "تايم أوت ماركت" : "TimeOut MARKET",
        g.at(g.l / 2, DECK - 0.36, 0.21),
        g.turn,
        {
          high: 0.34,
          color: "#4b4a48",
          light: "back",
          glow: "#ffe2ad",
          weight: 700,
        },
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

const CROSSES = weave("#e8e6ee", "#6a5a9a", 0.22, 0.25);
const TURQUOISE = weave("#3f9fb4", "#1f6f93", 0.12, 0.3);
const SIGN = paint("#3a3f44", 0.3);
/** Tall gate of the food market in the middle of the lake front. */
export function gate(m: Street, f: Plane, u: number) {
  const [half, d, top] = [6.5, -4.8, 18.2];
  pierced(
    m,
    f,
    [u - half, u + half, FLOOR, top],
    [{ u, y: FLOOR, w: 6.8, h: 12.4, top: "pointed", deep: 4.2, back: PANES }],
    TRIM,
    { d, steps: 7, solid: true },
  );
  for (const s of [-1, 1]) {
    // A band of crosses in mosaic runs up both sides and across the top.
    const c = u + s * (half - 1.15);
    slab(m, f, [c - 0.45, c + 0.45, FLOOR, top - 0.7, d, d + 0.05], CROSSES);
    slab(
      m,
      f,
      [u + s * half - 0.1, u + s * half + 0.1, FLOOR, top, d - 7, -0.4],
      TRIM,
    );
    // Cream lattice in the corners over the arch.
    const p = (x: number, y: number) => f.at(u + s * x, y, d + 0.03);
    const list = [
      p(4.7, top - 1.7),
      p(4.7, 10.6),
      p(3.5, 11.6),
      p(2.2, 14),
      p(0.6, top - 3.2),
      p(0.6, top - 1.7),
    ];
    flat(m, s > 0 ? list : list.reverse(), CARVED);
    // The arcades turn the corner into the recess.
    const [a, b] = [u + s * (half + 2.2) - 2, u + s * (half + 2.2) + 2];
    slab(m, f, [a, b, FLOOR, 12.6, -6, 0], SAND);
    slab(m, f, [a + 0.5, b - 0.5, FLOOR + 3.6, 11.8, 0, 0.05], CARVED);
    // Bay window of dark timber and blue glass on a bracket.
    slab(
      m,
      f,
      [(a + b) / 2 - 1.2, (a + b) / 2 + 1.2, 6.5, 9.1, 0.05, 0.75],
      PANES,
    );
    for (const y of [6.3, 9])
      slab(
        m,
        f,
        [(a + b) / 2 - 1.35, (a + b) / 2 + 1.35, y, y + 0.25, 0.05, 0.9],
        WOOD,
      );
    const [wx, wy, wz] = f.at(u + s * (half - 0.35), FLOOR + 6.2, d + 1.6);
    m.box([wx, wy, wz], [0.3, 0.55, 0.3], BULBS, f.turn);
  }
  slab(
    m,
    f,
    [u - half + 0.7, u + half - 0.7, top - 1.6, top - 0.7, d, d + 0.052],
    CROSSES,
  );
  // Four small niches in a field of turquoise tiles under the top.
  slab(m, f, [u - 3.4, u + 3.4, top - 3, top - 1.75, d, d + 0.06], TURQUOISE);
  for (let i = 0; i < 4; i++) {
    const c = u - 2.4 + i * 1.6;
    flat(
      m,
      [
        f.at(c - 0.32, top - 2.9, d + 0.08),
        f.at(c + 0.32, top - 2.9, d + 0.08),
        f.at(c + 0.32, top - 2.3, d + 0.08),
        f.at(c, top - 1.9, d + 0.08),
        f.at(c - 0.32, top - 2.3, d + 0.08),
      ],
      PALE,
    );
  }
  slab(
    m,
    f,
    [u - half - 0.3, u + half + 0.3, top - 0.1, top + 0.5, d - 7, d + 0.3],
    TRIM,
  );
  // Round sign of the market, held by black beams in the arch.
  const mid = FLOOR + 7;
  m.bar([f.at(u, mid, d - 1.25), f.at(u, mid, d - 1.05)], 2.1, SIGN, 32);
  for (const h of [-1.1, 0, 1.1])
    slab(
      m,
      f,
      [u - 3.5, u + 3.5, mid + h - 0.06, mid + h + 0.06, d - 1.4, d - 1.28],
      SIGN,
    );
  for (const [words, h, high] of [
    ["TimeOut", 1.05, 0.62],
    ["MARKET", 0.28, 0.66],
    ["DUBAI", -0.42, 0.34],
    ["تايم أوت ماركت", -1.12, 0.5],
  ] as [string, number, number][])
    letters(m, words, f.at(u, mid + h, d - 1.03), f.turn, {
      high,
      color: "#f7f7f5",
      light: "front",
      weight: 800,
    });
  // Dark panel over the doors.
  slab(m, f, [u - 3, u + 3, FLOOR + 3.6, FLOOR + 4.8, d - 3.6, d - 3.4], SIGN);
  for (const [words, h, high] of [
    ["DUBAI MALL  دبي مول", 4.42, 0.3],
    ["SOUK AL BAHAR  سوق البحار", 3.95, 0.26],
  ] as [string, number, number][])
    letters(m, words, f.at(u, FLOOR + h, d - 3.39), f.turn, {
      high,
      color: "#dfeaff",
      light: "front",
    });
  // Bowed steps to a platform, then a straight flight between the side walls.
  steps(m, f, u, -1.4, 6.6, QUAY);
  for (let k = 0; k < 6; k++)
    slab(
      m,
      f,
      [
        u - 3.6,
        u + 3.6,
        FLOOR,
        FLOOR + (6 - k) * 0.12,
        d - 2 + k * 0.34,
        d - 1.66 + k * 0.34,
      ],
      MOSAIC,
    );
  slab(m, f, [u - half - 4.6, u + half + 4.6, 0, FLOOR, -BACK - 5, -0.1], SAND);
}
