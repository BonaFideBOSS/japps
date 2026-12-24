// The eastern half of Business Bay: Bay Square, the towers along Al Asayel
// Street and the canal, Marasi Bay with The Lana, and the group around SLS.
import {
  base,
  cage,
  hoop,
  look,
  middle,
  outlines,
  shaft,
  shrunk,
  skeleton,
  slope,
  wedge,
} from "./bay-build";
import {
  boxes,
  chance,
  cloth,
  fins,
  flanks,
  piece,
  portal,
  pushed,
  ring,
  sign,
  towards,
} from "./bay-kit";
import { AYKON, EAST, LANA, PALACE, SQUARE } from "./bay-sites";
import {
  chrome,
  every,
  facade,
  grow,
  louvres,
  Model,
  metal,
  oval,
  paint,
  panels,
  paved,
} from "./coat";
import { DEEP, Faces, finish, name } from "./jlt-kit";
import type { Point } from "./kit";

const WHITE = paint("#d6d6d2", 0.14);
const CREAM = paint("#d0c3a8", 0.14);
const GREY = paint("#a9aaa7", 0.12);

/** Bay Square: thirteen blocks of tan stone and blue glass on an arcade. */
export function baySquare() {
  const at = outlines(SQUARE);
  const m = new Model(700);
  const stone = paint("#c3ac8a", 0.16);
  const rust = paint("#93603f", 0.14);
  const heights: Record<string, number> = {
    s1: 42,
    s2: 42,
    s3: 40,
    s4: 27,
    s5: 56,
    s6: 36,
    s7: 40,
    s8: 42,
    s9: 38,
    s10: 36,
    s11: 42,
    s12: 44,
    s13: 44,
  };
  const punched = look("#c3ac8a", "#24506e", 4.3, 7.8, 0.26, 0.36, 0.45);
  const sheet = look("#6d8ea6", "#1d5478", 1.6, 3.9, 0.07, 0.03, 0.05);
  // The square itself: a low slab of pale stone, dark mirror pools, pergolas.
  m.solid(
    grow(ring(SQUARE.rings.ground[0]), -8),
    -2,
    0.24,
    stone,
    paved("#cbbda2", 1.2, 0.6, 0.15),
  );
  const pool = ring(SQUARE.rings.pool[0]);
  m.solid(grow(pool, 0.35), 0, 0.46, paint("#3b3a37"), paint("#4a4842"));
  m.solid(pool, 0.3, 0.48, paint("#2a2927"), chrome("#2f3f42"));
  for (const [x, z, turn] of [
    [-62, 74, -0.96],
    [-48, 54, -0.96],
    [-24, 22, -0.96],
    [36, -34, 0.6],
  ]) {
    m.box([x, 3.4, z], [5, 0.18, 9], louvres("#d6d6d2", 0.4, 6, 0.45), turn);
    m.at(x, 0.24, z, turn, () => {
      for (const a of [-2.3, 2.3])
        for (const b of [-4.2, 4.2]) m.box([a, 0, b], [0.2, 3.2, 0.2], WHITE);
    });
  }
  const places: [[number, number, number], number][] = [];
  for (const [k, top] of Object.entries(heights)) {
    const p = at(k as keyof typeof SQUARE.rings);
    const seed = Number(k.slice(1));
    // Shops behind stone pillars two storeys high.
    base(m, p, {
      top: 8.6,
      shops: 5,
      body: look("#c3ac8a", "#3c4a50", 4.3, 3.6, 0.4, 0.3, 0.4),
      trim: stone,
      back: 3.2,
      piers: 6.5,
      floor: paint("#c9b99c"),
    });
    const main = Math.min(top, 8.6 + 7.8 * 3);
    if (k === "s9") {
      shaft(m, {
        ring: p,
        y0: 8.6,
        y1: top,
        walls: (f) => [
          {
            look: look("#c9ae85", "#3f5560", 4, 3.6, 0.34, 0.08, 1.2),
            ...(f.long > 12 ? { deck: 1.4, up: 0.5 } : {}),
          },
        ],
        trim: stone,
        plant: 3,
      });
      continue;
    }
    if (k === "s5" || k === "s4") {
      shaft(m, {
        ring: k === "s5" ? at("s5", 1) : p,
        y0: 8.6,
        y1: top,
        walls: [
          {
            look:
              k === "s5"
                ? look("#c3ac8a", "#2a5a78", 3.2, 3.6, 0.34, 0.24, 0.3)
                : sheet,
          },
        ],
        trim: stone,
      });
      continue;
    }
    shaft(m, {
      ring: p,
      y0: 8.6,
      y1: main,
      walls: (f, i) =>
        f.long < 9
          ? [{ look: sheet }]
          : (i + seed) % 3 === 0
            ? [{ to: 0.55, look: sheet, out: 0.5 }, { look: punched }]
            : (i + seed) % 3 === 1
              ? [{ look: punched }]
              : [
                  { to: 0.4, look: punched },
                  { look: sheet, out: 0.5 },
                ],
      trim: stone,
      plant: 0,
    });
    // Copper-red frames around the glass, stepped storeys on the roof.
    const frames = new Faces();
    flanks(p).forEach((f, i) => {
      if (f.long > 9 && (i + seed) % 3 === 0)
        portal(
          frames,
          f.path,
          [0, f.long * 0.55],
          [8.6, main - 2],
          1.1,
          1.1,
          true,
        );
    });
    frames.into(m, rust);
    shaft(m, {
      ring: shrunk(p, 0.8),
      y0: main,
      y1: main + 3.9,
      walls: [{ look: look("#c3ac8a", "#24506e", 2.6, 3.9, 0.34, 0.24, 0.3) }],
      trim: stone,
      plant: 0,
    });
    shaft(m, {
      ring: shrunk(p, 0.52),
      y0: main + 3.9,
      y1: Math.max(top, main + 7.2),
      walls: [{ look: look("#c9b594", "#24506e", 4, 3.6, 0.55, 0.6, 0.2) }],
      trim: stone,
      plant: 0,
    });
    const f = flanks(p).reduce((a, b) => (b.long > a.long ? b : a));
    places.push(sign(f, Math.min(f.long / 2, 8), 6.8, 0.5));
  }
  return finish(m, 0, name("BAY SQUARE", 7, "#f0ece2", places, { reach: 500 }));
}

/** From the Pad and Majestine to Empire Heights by the lake. */
export function eastRow() {
  const at = outlines(EAST);
  const m = new Model(800);

  // The Pad: a leaning tablet of silver glass on a white cloud of a base.
  const pad = at("pad", 1);
  const silver = look("#aab4b9", "#6d8794", 1.6, 3.7, 0.16, 0.03, 0.06);
  base(m, at("pad"), {
    top: 12,
    shops: 5,
    body: look("#cdd3d4", "#7f9ba6", 2.2, 2.4, 0.06, 0.06, 0.1),
    trim: WHITE,
    back: 4,
    piers: 9,
    doors: [324, 144],
  });
  const lean = (y: number): Point[] =>
    pad.map(([x, z]) => [x + (y - 12) * 0.045, z + (y - 12) * 0.062]);
  m.tower(
    [12, 34, 56, 78, 100].map((y) => ({ y, p: lean(y) })),
    cloth(silver),
    GREY,
  );
  m.tower(
    [
      { y: 100, p: lean(100) },
      { y: 102.5, p: lean(102.5) },
    ],
    metal("#c3c9cb"),
    null,
  );
  const slot = new Faces();
  for (const f of flanks(pad, 1))
    if (f.long > 40)
      boxes(slot, f.path, f.long * 0.44, f.long * 0.52, 12, 60, 0.4);
  slot.into(m, paint("#7f8d95"));

  // Damac Maison Majestine: two bowed white grids on slanted legs.
  const maj = at("majestine");
  shaft(m, {
    ring: shrunk(maj, 0.93),
    y0: DEEP,
    y1: 17,
    walls: [{ look: look("#3b4044", "#4c5a60", 2.4, 4.55, 0.1, 0.05, 0.3) }],
    trim: WHITE,
    plant: 0,
    rim: 0,
  });
  shaft(m, {
    ring: maj,
    y0: 17,
    y1: 71,
    walls: (f) => [
      {
        look:
          f.path.length > 3 || f.long > 30
            ? look("#d3d5d1", "#5f8781", 3.6, 3.4, 0.24, 0.16, 1)
            : look("#d3d5d1", "#41555b", 4, 3.4, 0.5, 0.6, 0.2),
      },
    ],
    trim: WHITE,
  });
  hoop(m, maj, 16.6, 0.3, 1, WHITE);
  hoop(m, maj, 72, 1.2, 0.9, WHITE);
  const legs = new Faces();
  for (const f of flanks(maj, 9)) {
    const n = Math.round(f.long / 5);
    for (let i = 0; i < n; i++) {
      const [a, b] = [(f.long * i) / n, (f.long * (i + 1)) / n];
      const [p, q] = [
        piece(f.path, a, a + 0.1, 0.1)[0],
        piece(f.path, b - 0.1, b, 0.1)[1],
      ];
      const w = 0.5;
      const [lo, hi] = i % 2 ? [p, q] : [q, p];
      const d: Point = [
        ((q[0] - p[0]) / (b - a)) * w,
        ((q[1] - p[1]) / (b - a)) * w,
      ];
      legs.quad(
        [lo[0] - d[0], 4.6, lo[1] - d[1]],
        [lo[0] + d[0], 4.6, lo[1] + d[1]],
        [hi[0] + d[0], 16.8, hi[1] + d[1]],
        [hi[0] - d[0], 16.8, hi[1] - d[1]],
      );
    }
  }
  legs.into(m, WHITE);

  // Vera and Reva: folded white slabs with frames within frames.
  for (const [k, turn] of [
    ["vera", 0],
    ["reva", 1],
  ] as const) {
    const p = at(k, 1);
    base(m, at(k), {
      top: 15,
      shops: 5.5,
      body: look("#cfd0cc", "#33383b", 1.6, 4.7, 0.1, 0.5, 0.5),
      trim: WHITE,
      back: 3,
      doors: [118, 298],
    });
    const deck = look("#d3d4d0", "#52656c", 3.6, 3.3, 0.22, 0.06, 1.2);
    shaft(m, {
      ring: p,
      y0: 15,
      y1: 106,
      walls: (f) =>
        f.long > 18
          ? [{ look: deck, deck: 1.3, up: 0.25 }]
          : [{ look: look("#c9cbc8", "#aab0b0", 4, 3.3, 0.06, 0.1, 0.05) }],
      trim: WHITE,
    });
    const frames = new Faces();
    flanks(p).forEach((f, i) => {
      if (f.long < 18) return;
      portal(frames, f.path, [0, f.long], [15, 109], 1.5, 1.3);
      const a = (i + turn) % 2 ? 0.08 : 0.4;
      portal(
        frames,
        f.path,
        [f.long * a, f.long * (a + 0.52)],
        [15, 82],
        1.7,
        1.2,
      );
    });
    frames.into(m, WHITE);
  }

  // The Sterling: two bronze grids with blades above the roof.
  const bronze = paint("#6f6457", 0.1);
  for (const k of ["sterling1", "sterling2"] as const) {
    const p = at(k);
    shaft(m, {
      ring: p,
      y0: 0,
      y1: 14,
      walls: [{ look: look("#5f564b", "#3a4b54", 3.2, 4.55, 0.06, 0.06, 0.2) }],
      trim: bronze,
      plant: 0,
      rim: 0,
    });
    shaft(m, {
      ring: p,
      y0: 14,
      y1: 87,
      walls: [{ look: look("#7a7064", "#33444e", 3.2, 3.4, 0.24, 0.16, 0.9) }],
      trim: bronze,
      plant: 3,
    });
    const blades = new Faces();
    for (const f of flanks(p)) {
      if (f.long < 25) continue;
      const n = Math.round(f.long / 3.2);
      fins(
        blades,
        f.path,
        Array.from({ length: n + 1 }, (_, i) =>
          Math.min(Math.max((f.long * i) / n, 0.2), f.long - 0.2),
        ),
        80,
        95,
        1,
        0.25,
      );
    }
    blades.into(m, metal("#8d8174"));
  }

  // Mercedes-Benz Places: a ribbed silver spindle, steel ribs still open on top.
  const c = middle(at("mercedes", 1));
  base(m, at("mercedes"), {
    top: 26,
    shops: 6,
    body: look("#b4b7b7", "#59656b", 4, 4, 0.4, 0.1, 0.8),
    trim: GREY,
    back: 2,
    doors: [215, 35],
  });
  const girth = (y: number) => {
    const t = (y - 26) / 315;
    const low = 0.86 + 0.14 * Math.sin(Math.min(t / 0.35, 1) * (Math.PI / 2));
    return t < 0.62
      ? low
      : Math.sqrt(Math.max(1 - ((t - 0.62) / 0.385) ** 2, 0));
  };
  const spindle = (y: number, k = 1): Point[] =>
    oval(17.5 * girth(y) * k, 13.4 * girth(y) * k, 26, 2.05).map(([x, z]) => [
      x + c[0],
      z + c[1],
    ]);
  m.tower(
    [26, 70, 120, 170, 221, 250, 275].map((y) => ({ y, p: spindle(y, 0.94) })),
    cloth(look("#8f9698", "#3f5560", 1.8, 4.1, 0.1, 0.04, 0.2)),
    GREY,
  );
  for (const y of every(30, 300, 4.1))
    m.tower(
      [
        { y, p: spindle(y, 0.94) },
        { y: y + 0.01, p: spindle(y, 1.03) },
        { y: y + 0.9, p: spindle(y, 1.03) },
        { y: y + 0.91, p: spindle(y, 0.94) },
      ],
      metal("#b4babc"),
      null,
    );
  const ribs = 12;
  for (let i = 0; i < ribs; i++)
    m.bar(
      [262, 285, 305, 322, 334, 340.5].map((y) => {
        const [x, z] = spindle(y)[Math.round((i / ribs) * 26) % 26];
        return [x, y, z];
      }),
      0.45,
      metal("#c3c8ca"),
      5,
    );

  // The Distinction: curved white decks, the glass tip cut at a slant.
  const dist = at("distinction", 1);
  base(m, at("distinction"), {
    top: 14,
    shops: 6,
    body: look("#c4c7c6", "#3f5a68", 2.6, 4, 0.2, 0.05, 0.2),
    trim: WHITE,
    back: 3,
    doors: [215, 36],
  });
  shaft(m, {
    ring: dist,
    y0: 14,
    y1: 176,
    walls: [
      {
        look: look("#d0d2d0", "#3f5564", 3.4, 3.35, 0.26, 0.05, 1.1),
        deck: 1.4,
        up: 0.4,
      },
    ],
    trim: WHITE,
    plant: 0,
  });
  wedge(
    m,
    dist,
    176,
    slope(dist, 36, 180, 195),
    facade("#9fb0ba", "#39617c", {
      pane: 1.8,
      storey: 3.4,
      band: 0.06,
      pier: 0.04,
      depth: 0.05,
    }),
    GREY,
    7,
  );

  // Binghatti Canal: black glass and pale wedges that swap sides.
  const canal = at("binghattiCanal", 1);
  const wedgeLook = look("#b8b6ae", "#262b30", 7.8, 3.35, 0.34, 0.1, 1);
  base(m, at("binghattiCanal"), {
    top: 17,
    shops: 5,
    body: look("#2c2a28", "#3b3027", 3, 4, 0.1, 0.06, 0.2),
    trim: paint("#3b3a38"),
    back: 3,
    doors: [105, 285],
  });
  shaft(m, {
    ring: canal,
    y0: 17,
    y1: 94,
    walls: (f) => [
      {
        look: wedgeLook,
        odd: wedgeLook,
        ...(f.long > 20 ? { deck: 1.4, up: 0.6 } : {}),
      },
    ],
    trim: paint("#c4c2ba", 0.12),
  });
  m.solid(shrunk(canal, 0.7, 1), 94, 100, paint("#2c2b2a"), GREY);

  // B2B Tower: bent green glass over a row of concrete sails.
  const b2b = at("b2b", 1);
  m.solid(
    grow(at("b2b"), -6),
    DEEP,
    13,
    facade("#8f918d", "#33515a", {
      pane: 2.6,
      storey: 4.55,
      band: 0.1,
      pier: 0.05,
      depth: 0.2,
    }),
    GREY,
  );
  const sails = new Faces();
  for (const f of flanks(at("b2b"), 0.9)) {
    if (f.long < 18) continue;
    const n = Math.round(f.long / 9);
    for (let i = 0; i < n; i++) {
      const [p, q] = [
        piece(f.path, (f.long * i) / n, (f.long * i) / n + 0.1, 0)[0],
        piece(
          f.path,
          (f.long * (i + 0.95)) / n - 0.1,
          (f.long * (i + 0.95)) / n,
          -4.5,
        )[1],
      ];
      sails.quad(
        [p[0], 0, p[1]],
        [q[0], 0, q[1]],
        [q[0], 12, q[1]],
        [p[0], 17 + 2 * chance(i, 3), p[1]],
      );
    }
  }
  sails.into(m, paint("#b3b1a8", 0.16));
  shaft(m, {
    ring: b2b,
    y0: 13,
    y1: 104,
    walls: [{ look: look("#9db4b3", "#256270", 1.7, 3.9, 0.2, 0.03, 0.1) }],
    trim: metal("#b7c0c0"),
    plant: 0,
    rim: 0,
  });
  wedge(
    m,
    b2b,
    104,
    slope(b2b, 40, 107, 120),
    facade("#9db4b3", "#256270", {
      pane: 1.7,
      storey: 3.9,
      band: 0.2,
      pier: 0.03,
      depth: 0.1,
    }),
  );

  // Empire Heights: two drums of green glass, each with a white swing.
  base(m, at("empire"), {
    top: 17,
    shops: 6,
    body: look("#cfcfc9", "#b09a63", 8, 9, 0.24, 0.2, 0.3),
    trim: WHITE,
    back: 2,
    doors: [152, 332],
  });
  for (const i of [1, 2]) {
    const p = at("empire", i);
    shaft(m, {
      ring: p,
      y0: 17,
      y1: 82,
      walls: [{ look: look("#c9d3d1", "#2f7683", 1.7, 3.8, 0.3, 0.03, 0.1) }],
      trim: WHITE,
    });
    const f = flanks(p, 0.9).reduce((a, b) => (b.long > a.long ? b : a));
    const swing = new Faces();
    for (let s = 0; s < 16; s++) {
      const at_ = (t: number) => {
        const d =
          f.long *
          (0.5 + 0.22 * Math.sin((t - 0.5) * Math.PI) * (i === 1 ? 1 : -1));
        return piece(f.path, d, d + 1.6, 0.5);
      };
      const [a, b] = [at_(s / 16), at_((s + 1) / 16)];
      const [y0, y1] = [17 + (65 * s) / 16, 17 + (65 * (s + 1)) / 16];
      swing.quad(
        [a[0][0], y0, a[0][1]],
        [a[1][0], y0, a[1][1]],
        [b[1][0], y1, b[1][1]],
        [b[0][0], y1, b[0][1]],
      );
    }
    swing.into(m, WHITE);
  }
  const street = towards(flanks(maj, 0.9), 33);
  return finish(
    m,
    0,
    name("BINGHATTI", 14, "#efeee8", [
      sign(towards(flanks(canal), 105), 20, 97, -2.6),
      sign(towards(flanks(at("binghattiCanal")), 105), 20, 12, 0.5),
    ]),
    name("DAMAC MAISON", 13, "#e8e9e8", [
      sign(street, street.long * 0.3, 12, 0.5),
    ]),
  );
}

/** Marasi Bay: The Lana, Vela, the Radisson and the towers up to Al Khail. */
export function marasiBay() {
  const at = outlines(LANA);
  const m = new Model(800);

  // The Lana: two slabs with a portal between them, joined halfway up.
  const [p0, , , p3, p4, , p6, p7, p8, p9] = at("lana");
  const cut = (a: Point, b: Point, t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];
  const tall: Point[] = [
    p9,
    p0,
    at("lana")[2],
    cut(at("lana")[2], p3, 0.62),
    cut(p9, p8, 0.52),
  ];
  const low: Point[] = [p7, p8, cut(p3, p4, 0.12), p4, p6];
  const link: Point[] = [
    cut(p9, p8, 0.52),
    cut(at("lana")[2], p3, 0.62),
    cut(p3, p4, 0.12),
    p8,
  ];
  const orient = (p: Point[]) => {
    const s = p.reduce(
      (a, [x, z], i) =>
        a + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * z,
      0,
    );
    return s < 0 ? p : [...p].reverse();
  };
  const terrace = look("#d2cec2", "#5b6d74", 2, 3.9, 0.14, 0.04, 1);
  const sand = paint("#d2cdc0", 0.18);
  base(m, at("lana"), {
    top: 11,
    shops: 5.5,
    body: look("#cfcabd", "#6d6a60", 4, 5.4, 0.2, 0.1, 1),
    trim: sand,
    back: 3,
    doors: [301, 131],
  });
  /** The link: longer than the gap it fills, narrower than the slabs. */
  const narrowed = (p: Point[]) => {
    const [ax, az] = middle(shrunk(orient(tall), 1));
    const [bx, bz] = middle(shrunk(orient(low), 1));
    const l = Math.hypot(ax - bx, az - bz);
    const d: Point = [(ax - bx) / l, (az - bz) / l];
    const [cx, cz] = middle(p);
    return p.map(([x, z]): Point => {
      const along = (x - cx) * d[0] + (z - cz) * d[1];
      const across = (x - cx) * -d[1] + (z - cz) * d[0];
      const [u, v] = [along * 1.55, across * 0.8];
      return [cx + d[0] * u - d[1] * v, cz + d[1] * u + d[0] * v];
    });
  };
  for (const [ring, y0, y1] of [
    [shrunk(orient(tall), 0.86), 16, 121],
    [shrunk(orient(low), 0.86), 16, 96],
    // The storeys between reach into both slabs.
    [narrowed(orient(link)), 44, 78],
  ] as [Point[], number, number][]) {
    const inner = ring;
    shaft(m, {
      ring: inner,
      y0,
      y1,
      walls: [{ look: terrace }],
      trim: sand,
      plant: 0,
    });
    for (const [r, y] of every(y0, y1, 3.9).entries())
      hoop(m, inner, y, 1.4 + 0.8 * chance(r, y0), 0.45, sand);
    m.plate({ y: y0 - 0.1, p: inner }, paint("#a9a497", 0.3));
  }
  const cap = shrunk(orient(tall), 0.98);
  cage(m, shrunk(orient(tall), 0.8), 121, 5, sand, 6, 0.6);
  hoop(m, shrunk(cap, 0.9), 126, 3.4, 0.9, sand);
  m.plate({ y: 126.5, p: cap }, sand);
  const stilts = new Faces();
  for (const f of flanks(shrunk(orient(tall), 0.86)))
    fins(stilts, pushed(f.path, 0.2), every(2, f.long - 1, 8), 5, 17, 0.9, 0.9);
  for (const f of flanks(shrunk(orient(low), 0.86)))
    fins(stilts, pushed(f.path, 0.2), every(2, f.long - 1, 8), 5, 17, 0.9, 0.9);
  for (const f of flanks(narrowed(orient(link))))
    if (f.long > 25)
      fins(
        stilts,
        pushed(f.path, -0.6),
        every(f.long * 0.3, f.long * 0.72, 5),
        11,
        44,
        0.9,
        1,
      );
  stilts.into(m, sand);

  // Vela and Vela Viento: frames that had just left the ground.
  skeleton(m, at("vela"), 0, 8, 4);
  skeleton(m, at("vela", 1), 8, 40, 4);
  skeleton(m, at("viento"), 0, 16, 4);
  skeleton(m, at("viento", 1), 16, 32, 4);

  // Radisson Blu Canal View: a barrel of blue mirror glass.
  const barrel = at("radisson", 1);
  base(m, at("radisson"), {
    top: 13,
    shops: 5,
    body: look("#c3c6c7", "#33506d", 6, 4, 0.5, 0.4, 0.3),
    trim: WHITE,
    back: 3,
    doors: [309, 129],
  });
  const swell = (y: number) =>
    0.93 +
    0.16 * Math.sin(Math.min(Math.max((y - 13) / 75, 0), 1) * Math.PI * 0.92);
  m.tower(
    [13, 25, 38, 50, 62, 75, 88].map((y) => ({
      y,
      p: shrunk(barrel, swell(y)),
    })),
    facade("#5877a8", "#1f4796", {
      pane: 1.7,
      storey: 3.6,
      band: 0.07,
      pier: 0.03,
      depth: 0.04,
    }),
    GREY,
  );
  const ladder = new Faces();
  const bf = flanks(barrel, 0.9).reduce((a, b) => (b.long > a.long ? b : a));
  for (const y of every(20, 82, 3.6))
    boxes(
      ladder,
      pushed(bf.path, (swell(y) - 1) * 14),
      bf.long * 0.44,
      bf.long * 0.56,
      y,
      y + 1.2,
      0.9,
    );
  ladder.into(m, WHITE);

  // The Bay: white decks behind a blade that rises to a point.
  const bay = at("theBay", 1);
  base(m, at("theBay"), {
    top: 19,
    shops: 6,
    body: look("#d3d5d4", "#46586a", 9, 3.6, 0.5, 0.05, 0.6),
    trim: WHITE,
    back: 4,
    piers: 7,
    doors: [123, 303],
  });
  shaft(m, {
    ring: bay,
    y0: 19,
    y1: 72,
    walls: (f) =>
      f.long > 14
        ? [
            {
              look: look("#d5d8d8", "#3a5f94", 3.4, 3.5, 0.24, 0.05, 1.1),
              deck: 1.2,
              up: 0.3,
            },
          ]
        : [{ look: look("#d5d8d8", "#3a5f94", 2, 3.5, 0.3, 0.3, 0.2) }],
    trim: WHITE,
    plant: 0,
  });
  wedge(
    m,
    shrunk(bay, 0.9),
    72,
    slope(bay, 320, 74, 98),
    cloth(look("#d5d8d8", "#3a5f94", 3, 3.5, 0.36, 0.05, 0.2)),
  );

  // Residence 22: a deep white grid with brown glass.
  const r22 = at("res22", 1);
  const deep = look("#cdc6b7", "#4b3f36", 3, 3.45, 0.24, 0.2, 1);
  base(m, at("res22"), {
    top: 14,
    body: look("#cdc6b7", "#4b4640", 3, 4, 0.3, 0.3, 0.6),
    trim: CREAM,
    back: 2,
    doors: [133, 219],
  });
  shaft(m, { ring: r22, y0: 14, y1: 79, walls: [{ look: deep }], trim: CREAM });

  // The Voleo: two grey steps with square windows.
  base(m, at("voleo"), {
    top: 19,
    shops: 5,
    body: look("#b9b4a9", "#4d5a60", 12, 2.8, 0.5, 0.2, 0.4),
    trim: GREY,
    back: 3,
    doors: [42, 222],
  });
  for (const [i, y] of [
    [1, 47],
    [2, 78],
  ])
    shaft(m, {
      ring: at("voleo", i),
      y0: 19,
      y1: y,
      walls: [
        {
          look: look(
            i === 2 ? "#77787a" : "#aaa398",
            "#3f515c",
            3.4,
            3.5,
            0.36,
            0.36,
            0.4,
          ),
        },
      ],
      trim: GREY,
    });
  const sea = towards(flanks(at("lana")), 146);
  return finish(
    m,
    0,
    name("THE LANA", 14, "#8a7f6a", [sign(sea, sea.long * 0.5, 8.4, 0.5)]),
    name("RADISSON BLU", 13, "#e8eef4", [sign(bf, bf.long * 0.22, 84, 1.4)]),
  );
}

/** Around SLS: Upside, Regalia, and Burj Binghatti's frame. */
export function palaceRow() {
  const at = outlines(PALACE);
  const m = new Model(900);
  // Upside: a white grid beside a blank shaft.
  const up = at("upside", 1);
  base(m, at("upside"), {
    top: 15,
    shops: 5,
    body: look("#c9cac6", "#8f918d", 0.8, 9, 0.05, 0.4, 0.2),
    trim: WHITE,
    back: 3,
    doors: [139, 319],
  });
  shaft(m, {
    ring: up,
    y0: 15,
    y1: 106,
    walls: (f) =>
      f.long > 40
        ? [
            {
              to: 0.14,
              look: look("#d0d0cc", "#c4c5c1", 6, 12, 0.01, 0.01, 0.02),
              out: 0.6,
            },
            { look: look("#d0d0cc", "#33393d", 3.1, 3.4, 0.22, 0.2, 0.9) },
          ]
        : [{ look: look("#d0d0cc", "#4a5358", 5, 3.4, 0.5, 0.7, 0.2) }],
    trim: WHITE,
  });
  // Regalia: silver sheets on the ends, grids of balconies between.
  const reg = at("regalia", 1);
  const sheetry = look("#aeb3b5", "#9aa1a4", 2.4, 6.8, 0.03, 0.04, 0.03);
  const nets = look("#b9bcbc", "#4a5157", 3.6, 3.4, 0.24, 0.12, 1.1);
  base(m, at("regalia"), {
    top: 26,
    shops: 6,
    body: look("#a4a8a9", "#7f8688", 0.9, 12, 0.03, 0.4, 0.2),
    trim: GREY,
    back: 3,
    doors: [131, 311],
  });
  shaft(m, {
    ring: reg,
    y0: 26,
    y1: 300,
    walls: (f) =>
      f.long > 24
        ? [
            { to: 0.18, look: sheetry },
            { to: 0.82, look: nets, deck: 1.2, up: 0.3 },
            { look: sheetry },
          ]
        : [{ look: sheetry }],
    trim: GREY,
    plant: 0,
  });
  shaft(m, {
    ring: shrunk(reg, 0.78),
    y0: 300,
    y1: 317,
    walls: [{ look: look("#b9a77f", "#6d6350", 2.4, 5.6, 0.06, 0.3, 0.6) }],
    trim: metal("#c3b388"),
    plant: 0,
  });
  cage(m, shrunk(reg, 0.62), 317, 14, metal("#c3b388"), 5, 0.7);
  // Burj Binghatti: concrete frame, some sixty of 105 floors (an estimate).
  skeleton(m, at("burjBinghatti"), 0, 16, 4);
  const frame = at("burjBinghatti", 1);
  skeleton(m, frame, 16, 224, 3.85);
  m.tower(
    [
      { y: 224, p: grow(frame, 1) },
      { y: 236, p: grow(frame, 1) },
    ],
    panels("#d0a53a", 3, 3, 0),
    null,
  );
  return finish(m, 0);
}

/** Aykon City, 246 and 237 m, where the canal meets Sheikh Zayed Road. */
export function aykonCity() {
  const at = outlines(AYKON);
  const m = new Model(900);
  // Two dark towers with white edges on a long black base.
  const night = look("#4a5259", "#23303d", 1.7, 3.6, 0.08, 0.05, 0.08);
  const decks_ = look("#cfd2d3", "#343d46", 3.6, 3.6, 0.2, 0.1, 1.1);
  shaft(m, {
    ring: at("aykon"),
    y0: DEEP,
    y1: 20,
    walls: [{ look: look("#3a3f44", "#2a343c", 3, 5, 0.1, 0.06, 0.2) }],
    trim: paint("#4a4f54"),
    plant: 0,
  });
  for (const [i, y] of [
    [1, 48],
    [4, 48],
    [2, 237],
    [3, 246],
  ]) {
    const p = at("aykon", i);
    shaft(m, {
      ring: p,
      y0: 20,
      y1: y - 6,
      walls: (f) =>
        f.long > 30
          ? [
              { to: 0.1, look: night },
              {
                to: 0.9,
                look: y > 100 ? decks_ : night,
                ...(y > 100 ? { deck: 1.2, up: 0.2 } : {}),
              },
              { look: night },
            ]
          : [{ look: night }],
      trim: WHITE,
      plant: 0,
      rim: 6,
    });
    const edges = new Faces();
    for (const f of flanks(p))
      if (f.long > 14 && y > 100)
        fins(edges, f.path, [0.5, f.long - 0.5], 20, y, 0.9, 1);
    edges.into(m, WHITE);
  }
  return finish(m, 0);
}
