// The Gate, the six buildings of the Gate Precinct round it and the ten of Gate
// Village after photographs, in metres from (480, -1900). Everything stands on
// a stone podium eight metres over the streets.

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
  oval,
  paint,
  paved,
  type Vec,
} from "./coat";
import {
  axes,
  boxRing,
  DARK,
  floor,
  joined,
  mass,
  mix,
  onWall,
  panel,
  ROOF,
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

/** Heights over the streets: podium of the Gate, promenade beside it. */
export const PODIUM = 8;
export const PROMENADE = 4.6;
/** Axes of the district, their middle in Gate Village. */
export const G = axes([353, 100], 27.9);
const on = (list: Point[]) => list.map(([u, v]) => G.at(u, v));

const PALE = paved("#c3b9a6", 1.5, 0.75, 0.1);
const PLINTH = paved("#b3a996", 1.6, 0.8, 0.12);
const FLOORING = paved("#a9a69e", 1.2, 0.6, 0.12);
const LAWN = leaf("#5f7a34");

/** Steps between two heights in local axes, falling along v. */
export function stairs(
  m: Model,
  f: ReturnType<typeof axes>,
  [u0, u1]: [number, number],
  [v0, v1]: [number, number],
  [y0, y1]: [number, number],
  finish: Finish = PLINTH,
) {
  const n = Math.max(Math.round(Math.abs(y1 - y0) / 0.16), 1);
  m.sheet(
    1,
    n * 2,
    (u, t): Vec => {
      const k = Math.round(t * n * 2);
      const [x, z] = f.at(
        u ? u1 : u0,
        v0 + ((v1 - v0) * Math.floor(k / 2)) / n,
      );
      return [x, y0 + ((y1 - y0) * Math.ceil(k / 2)) / n, z];
    },
    finish,
    [Math.abs(u1 - u0), Math.hypot(v1 - v0, y1 - y0)],
  );
}

// ----- The Gate --------------------------------------------------------------

/** 62.5 m square, 52 m over its podium, with a passage through the middle. */
export function theGate(m: Model) {
  const f = axes([203, -28.3], 27.8);
  const w = 31.25;
  const foot = PODIUM;
  const body = foot + 39.6;
  const belt = foot + 45.6;
  const top = foot + 52;
  const wall = paved("#b9b6ae", 1.55, 0.98, 0.3);
  const glass = facade("#8d979b", "#33596c", {
    pane: 1.55,
    storey: 3.9,
    band: 0.09,
    pier: 0.07,
    depth: 0.12,
  });
  const [half, open] = [12.2, foot + 31.5];
  // Two legs and what lies over the passage, stone on the faces of the arch.
  for (const s of [-1, 1]) {
    const q: [number, number, number, number] =
      s < 0 ? [-w, -half, -w, w] : [half, w, -w, w];
    const flank = s < 0 ? 3 : 1;
    slab(
      m,
      f,
      q,
      foot,
      body,
      [0, 1, 2, 3].map((k) => (k === flank ? wall : k % 2 ? glass : wall)),
      null,
    );
    // The outer flank is a sheet of glass in a stone frame.
    within(m, f, () =>
      m.at(s * (w - 0.6), 0, 0, (s * Math.PI) / 2, () => {
        panel(m, -w + 3.4, w - 3.4, foot + 0.2, body - 5.6, 0.62, glass);
        panel(
          m,
          -w + 3.6,
          w - 3.6,
          body - 4.4,
          body - 2.2,
          0.62,
          facade("#b9b6ae", "#2a3034", {
            pane: 3.1,
            storey: 2.2,
            band: 0,
            pier: 0.7,
            depth: 0.5,
          }),
        );
      }),
    );
  }
  slab(m, f, [-half, half, -w, w], open, body, [wall, null, wall, null], null);
  floor(
    m,
    boxRing(f, -half, half, -w, w),
    open,
    paved("#a09c93", 1.5, 1.5, 0.3),
  );
  floor(m, boxRing(f, -w, w, -w, w), body, ROOF);
  // A glazed storey set back behind crossed struts carries the stone attic.
  slab(
    m,
    f,
    [-w + 4, w - 4, -w + 4, w - 4],
    body,
    belt,
    facade("#5c686d", "#2c5268", {
      pane: 1.6,
      storey: 3,
      band: 0.05,
      pier: 0.06,
      depth: 0.05,
    }),
    null,
  );
  const steel = metal("#c2c6c5");
  within(m, f, () => {
    for (let k = 0; k < 4; k++)
      m.at(
        Math.sin((k * Math.PI) / 2) * (w - 1.4),
        0,
        Math.cos((k * Math.PI) / 2) * (w - 1.4),
        (k * Math.PI) / 2,
        () => {
          const bays = 6;
          const step = (w - 1.6) / (bays / 2);
          for (let i = 0; i < bays; i++) {
            const x = -w + 1.6 + i * step;
            strut(m, [x, body, 0], [x + step, belt, 0], 0.75, steel);
            strut(m, [x + step, body, 0], [x, belt, 0], 0.75, steel);
          }
        },
      );
  });
  const slots = facade("#c6c3ba", "#2c3135", {
    pane: 2.1,
    storey: 6.4,
    band: 0.42,
    pier: 0.72,
    depth: 0.5,
  });
  slab(m, f, [-w - 0.6, w + 0.6, -w - 0.6, w + 0.6], belt, top, slots, ROOF);
  floor(
    m,
    boxRing(f, -w - 0.6, w + 0.6, -w - 0.6, w + 0.6),
    belt,
    paint("#8f8c84", 0.2),
  );
  rim(
    m,
    boxRing(f, -w + 2, w - 2, -w + 2, w - 2),
    boxRing(f, -w + 3.4, w - 3.4, -w + 3.4, w - 3.4),
    top + 1.6,
    top + 2.1,
    louvres("#6a6b69", 4, 0.4, 0),
  );
  // Long thin shadow gaps in the stone of the faces.
  m.fine = true;
  within(m, f, () => {
    const gaps = new Faces();
    for (const s of [0, Math.PI])
      m.at(0, 0, Math.cos(s) * (w + 0.03), s, () => {
        for (let i = 0; i < 26; i++) {
          const y = foot + 3 + ((i * 7.31) % 34);
          const long = 5 + ((i * 3.7) % 8);
          const side = i % 2 ? 1 : -1;
          const x =
            side * (half + 1.6 + ((i * 2.9) % Math.max(17 - long, 0.5)));
          const [a, b] = side > 0 ? [x, x + long] : [x - long, x];
          gaps.quad([a, y, 0], [b, y, 0], [b, y + 0.16, 0], [a, y + 0.16, 0]);
        }
        gaps.into(m, paint("#77746d"));
      });
  });
  m.fine = false;
}

// ----- Gate Precinct ---------------------------------------------------------

/** Outlines in local axes; sides longer than 34 m are glass, others stone. */
const PRECINCT: Point[][] = [
  // Building 5, in two halves that meet at a step, and Building 4.
  on([
    [-287, -82],
    [-264, -82],
    [-264, -12],
    [-287, -12],
  ]),
  on([
    [-293, -12],
    [-266, -12],
    [-267, 48],
    [-294, 48],
  ]),
  on([
    [-305, 48.6],
    [-213, 48.6],
    [-213, 84],
    [-305, 84],
  ]),
  // Building 3, the one of the Investment Corporation, Building 1 and 2.
  on([
    [-190, 49],
    [-95, 49],
    [-95, 81.5],
    [-190, 81.5],
  ]),
  on([
    [-127.5, -48],
    [-88, -48],
    [-88, 24],
    [-127.5, 24],
  ]),
  on([
    [-124.5, -147],
    [-84.5, -147],
    [-84.5, -71],
    [-124.5, -71],
  ]),
  on([
    [-292, -150],
    [-256, -150],
    [-256, -112],
    [-264, -84],
    [-292, -84],
  ]),
];

function precinct(m: Model, ring: Point[]) {
  const curtain = facade("#77858a", "#2b6272", {
    pane: 1.5,
    storey: 3.9,
    band: 0.1,
    pier: 0.08,
    depth: 0.16,
  });
  const punched = facade("#c6bba7", "#33606c", {
    pane: 1.9,
    storey: 3.9,
    band: 0.4,
    pier: 0.56,
    depth: 0.4,
  });
  const lobby = facade("#6d7a7d", "#28505b", {
    pane: 3,
    storey: 3.6,
    band: 0.06,
    pier: 0.05,
    depth: 0.1,
  });
  const grille = facade("#b3a996", "#4a4a47", {
    pane: 6.2,
    storey: 4,
    band: 0.3,
    pier: 0.16,
    depth: 0.4,
  });
  const [foot, first, top] = [PODIUM, PODIUM + 7.2, 34.7];
  const long = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    return Math.hypot(b[0] - a[0], b[1] - a[1]) > 36;
  });
  mass(m, grow(ring, 0.2), 0, foot, grille, FLOORING);
  mass(m, grow(ring, -1.6), foot, first, lobby, null);
  floor(m, ring, first, metal("#8d8f8c"));
  mass(
    m,
    ring,
    first,
    top,
    long.map((l) => (l ? curtain : punched)),
  );
  // Plant storey and the louvred frame that runs out over every wall.
  mass(
    m,
    grow(ring, -4),
    top,
    top + 2.4,
    louvres("#767a7a", 2, 0.3, 0.2),
    ROOF,
  );
  const [out, inn] = [grow(ring, 3.4), grow(ring, -1.2)];
  rim(m, out, inn, top + 2.5, top + 2.75, louvres("#54585a", 6, 0.32, 0.35));
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const wide = Math.hypot(b[0] - a[0], b[1] - a[1]);
    onWall(m, b, a, () => {
      const f = new Faces();
      const steel = metal("#6e7476");
      // Columns before the open storeys.
      for (const x of spread(
        -wide / 2,
        wide / 2,
        Math.max(Math.round(wide / 9), 1),
      ))
        m.box([x, foot, -0.7], [0.7, first - foot, 0.7], metal("#b4b6b2"));
      m.fine = true;
      if (long[i]) {
        ribs(
          f,
          spread(-wide / 2, wide / 2, Math.round(wide / 4.5)),
          first,
          top,
          0.16,
          0.45,
        );
        f.into(m, steel);
      }
      for (const x of spread(
        -wide / 2,
        wide / 2,
        Math.max(Math.round(wide / 7), 2),
      ))
        strut(m, [x, top - 0.6, 0.2], [x, top + 2.5, 3.1], 0.3, steel);
      m.fine = false;
    });
  });
}

// ----- Gate Village ------------------------------------------------------------

/** Blocks in local axes with their storeys over the shops; `true` is dark glass. */
const VILLAGE: [number, number, number, number, number, boolean?][] = [
  [-28, 18, -100, -66, 6],
  [25, 54, -98, -52, 6],
  [-54, -9, -60, -31, 6],
  [-54, -9, -24, 8, 5],
  [-54, -9, 15, 60, 6],
  [-74, -44, 68, 99, 7],
  [-36, -9, 67, 115, 9, true],
  [-1, 54, -45, -8, 7],
  [-1, 44, -1, 29, 6],
  [-1, 26, 36, 90, 7],
];
/** Blind stone towers for stairs at the edges of the podium. */
const TOWERS: [number, number, number][] = [
  [-58, -43, 47],
  [-58, 0.5, 45],
  [-58, 39.5, 48],
  [59, -94, 46],
  [59, -78, 41],
  [59, -30, 48],
];
const VILLAGE_RING: Point[] = on([
  [-62, -61],
  [-30, -61],
  [-29, -101],
  [63, -98],
  [62, -24],
  [45, 30],
  [36, 46],
  [26, 61],
  [9, 93],
  [-8, 116],
  [-42, 105],
  [-75, 99],
  [-74, 68],
  [-62, 60],
]);

function village(m: Model) {
  const grey = facade("#a39d92", "#4a6468", {
    pane: 3.1,
    storey: 3.75,
    band: 0.24,
    pier: 0.5,
    depth: 0.55,
  });
  const black = facade("#2a2925", "#4f4c3e", {
    pane: 1.5,
    storey: 3.75,
    band: 0.07,
    pier: 0.05,
    depth: 0.05,
  });
  const shop = facade("#4b4238", "#3a4a48", {
    pane: 2.6,
    storey: 4.6,
    band: 0.12,
    pier: 0.14,
    depth: 0.4,
  });
  const pier = paved("#8f8a80", 1.4, 0.7, 0.15);
  // Podium: big stone panels with grilles, a terrace with railings on it.
  mass(
    m,
    VILLAGE_RING,
    0,
    PODIUM,
    facade("#aca597", "#55504a", {
      pane: 11,
      storey: 7.6,
      band: 0.16,
      pier: 0.5,
      depth: 0.5,
    }),
    paved("#77787a", 1.8, 0.6, 0.2),
  );
  const rail = new Faces();
  VILLAGE_RING.forEach((a, i) => {
    const b = VILLAGE_RING[(i + 1) % VILLAGE_RING.length];
    onWall(m, b, a, (wide) => {
      m.fine = true;
      rail.rails(
        [
          [-wide / 2, -0.4],
          [wide / 2, -0.4],
        ],
        [PODIUM + 0.3, PODIUM + 0.6, PODIUM + 0.9],
        0.07,
      );
      ribs(
        rail,
        spread(-wide / 2, wide / 2, Math.round(wide / 2)),
        PODIUM,
        PODIUM + 1.1,
        0.06,
        0.05,
        -0.45,
      ).into(m, metal("#6b5a4a"));
      m.fine = false;
    });
  });
  for (const [u0, u1, v0, v1, n, glass] of VILLAGE) {
    const base = PODIUM + 4.6;
    const top = base + n * 3.75;
    const ring = boxRing(G, u0, u1, v0, v1);
    mass(m, grow(ring, -1.8), PODIUM, base, shop, null);
    floor(m, ring, base, paint("#6f6a62", 0.12));
    mass(m, ring, base, top, glass ? black : grey);
    // Slots at the corners, a set-back floor under a thin steel frame.
    if (!glass) {
      rim(m, grow(ring, 0.05), grow(ring, -0.6), top, top + 1.2, pier);
      mass(
        m,
        grow(ring, -4.6),
        top,
        top + 3.5,
        facade("#8a8a86", "#46585c", {
          pane: 2.4,
          storey: 3.5,
          band: 0.1,
          pier: 0.1,
          depth: 0.2,
        }),
        ROOF,
      );
      rim(
        m,
        grow(ring, 0.5),
        grow(ring, 0.2),
        top + 3.6,
        top + 3.85,
        metal("#777b7c"),
      );
      m.fine = true;
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % 4];
        const n = Math.max(
          Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 6),
          2,
        );
        for (let k = 0; k < n; k++) {
          const [x, z] = mix(a, b, (k + 0.02) / n);
          m.blade([x, top, z], 0.16, 3.7, 0, metal("#777b7c"));
        }
        m.box([a[0], base, a[1]], [0.5, top - base + 1.2, 0.5], DARK, G.turn);
      });
      m.fine = false;
    }
    for (const u of spread(u0, u1, Math.max(Math.round((u1 - u0) / 8), 2)))
      for (const v of [v0 + 0.7, v1 - 0.7]) {
        const [x, z] = G.at(u, v);
        m.box([x, PODIUM, z], [1.1, 4.6, 1.1], pier, G.turn);
      }
  }
  for (const [u, v, top] of TOWERS) {
    const plain = paved("#c1b8a6", 3, 1.9, 0.12);
    slab(m, G, [u - 4, u - 0.4, v - 4.5, v + 4.5], 0, top, plain, plain);
    slab(m, G, [u - 0.4, u + 0.4, v - 3.5, v + 3.5], 0, top - 3, DARK, DARK);
    slab(m, G, [u + 0.4, u + 4, v - 4.5, v + 4.5], 0, top - 4, plain, plain);
  }
  // Pool with thin jets at the second building, benches along the lanes.
  floor(
    m,
    boxRing(G, 1, 20, -62, -51),
    PODIUM + 0.5,
    facade("#1f3034", "#2c484c", {
      pane: 60,
      storey: 60,
      band: 0,
      pier: 0,
      depth: 0,
    }),
  );
  rim(
    m,
    boxRing(G, 0.2, 20.8, -62.8, -50.2),
    boxRing(G, 1, 20, -62, -51),
    PODIUM,
    PODIUM + 0.62,
    paved("#a49f94", 1.2, 0.6, 0.3),
  );
  m.fine = true;
  for (const [u, v] of [
    [4, -59],
    [10, -56],
    [16, -59],
    [7, -53.5],
    [14, -53.5],
  ]) {
    const [x, z] = G.at(u, v);
    m.bar(
      [
        [x, PODIUM + 0.5, z],
        [x, PODIUM + 1.9, z],
      ],
      0.05,
      lamp("#dfe9ee", 0.4),
      5,
      0.02,
    );
  }
  for (const v of [-40, -28, -14, 4, 18, 32, 48, 62]) {
    const [x, z] = G.at(-5, v);
    m.box([x, PODIUM, z], [0.7, 0.5, 2.4], paint("#4c3022"), G.turn);
    const [p, q] = G.at(-3.2, v + 5);
    m.solid(
      oval(0.55, 0.55, 10).map(([a, b]) => [p + a, q + b]),
      PODIUM,
      PODIUM + 1,
      paint("#e4e3de", 0.2),
      DARK,
    );
  }
  m.fine = false;
}

// ----- the podium and the lawn before it -----------------------------------------

const TERRACE: Point[] = on([
  [-264, -80],
  [-125, -80],
  [-125, -71],
  [-88, -71],
  [-88, 49],
  [-190, 49],
  [-190, 24],
  [-207, 24],
  [-213, 24],
  [-213, 49],
  [-266, 49],
]);

function podium(m: Model, g: Glazing) {
  // Walls only where they show; the lawn climbs to it from the roundabout.
  mass(m, TERRACE, 0, PODIUM, PLINTH, null);
  floor(m, TERRACE, PODIUM, FLOORING);
  floor(
    m,
    on([
      [-258, -79],
      [-131, -79],
      [-131, -52],
      [-157, -52],
      [-157, -84 + 32],
      [-231, -52],
      [-258, -52],
    ]),
    PODIUM + 0.04,
    LAWN,
  );
  for (const q of [
    [-258, -231, -52, 14],
    [-157, -131, -52, 14],
  ])
    floor(m, boxRing(G, q[0], q[1], q[2], q[3]), PODIUM + 0.04, LAWN);
  const [low, high] = [-158, -80];
  m.sheet(
    1,
    6,
    (u, v): Vec => {
      const [x, z] = G.at(-255 + 130 * u, low + (high - low) * v);
      return [x, 0.12 + (PODIUM - 0.12) * v ** 1.15, z];
    },
    LAWN,
  );
  // Path through the lawn to the passage of the Gate.
  g.sheet(
    1,
    6,
    (u, v): Vec => {
      const [x, z] = G.at(-198.5 + 7 * u, low + (high - low) * v);
      return [x, 0.2 + (PODIUM - 0.12) * v ** 1.15, z];
    },
    7,
    80,
    "slabs",
  );
  g.paving(
    on([
      [-201, -80],
      [-188, -80],
      [-188, 24],
      [-201, 24],
    ]),
    PODIUM + 0.07,
    0.486,
  );
  // Bridge to Gate Village over the service road.
  slab(m, G, [-88, -62, -22, -10], PODIUM - 1.2, PODIUM, PLINTH, FLOORING);
  floor(m, boxRing(G, -88, -62, -22, -10), PODIUM - 1.2, DARK);
  // Sunken court between the stairs down to the promenade.
  stairs(m, G, [-213, -205], [36.5, 24], [PROMENADE, PODIUM]);
  stairs(m, G, [-192, -184], [36.5, 24], [PROMENADE, PODIUM]);
  mass(
    m,
    on([
      [-205, 24],
      [-192, 24],
    ]),
    PROMENADE,
    PODIUM,
    facade("#8fa6a2", "#33605c", {
      pane: 2.2,
      storey: 3.4,
      band: 0.04,
      pier: 0.04,
      depth: 0.05,
    }),
    null,
  );
  floor(
    m,
    boxRing(G, -204.5, -192.5, 24.2, 27.5),
    PROMENADE + 0.35,
    facade("#1f3034", "#2c484c", {
      pane: 60,
      storey: 60,
      band: 0,
      pier: 0,
      depth: 0,
    }),
  );
  mass(
    m,
    boxRing(G, -204.8, -192.2, 27.5, 28),
    PROMENADE,
    PROMENADE + 0.5,
    PALE,
    PALE,
  );
  // Terrace of Building 3: posts, beams and sails before the glass.
  const steel = metal("#8f9698");
  for (const u of [-180, -166, -152, -138])
    for (const v of [32, 40, 47]) {
      const [x, z] = G.at(u, v);
      m.bar(
        [
          [x, PODIUM, z],
          [x, PODIUM + 6.4, z],
        ],
        0.16,
        steel,
        6,
      );
    }
  for (const v of [32, 40, 47]) {
    const [a, b] = [G.at(-180, v), G.at(-138, v)];
    strut(m, [a[0], PODIUM + 6, a[1]], [b[0], PODIUM + 6, b[1]], 0.25, steel);
  }
  for (const u of [-180, -166, -152, -138]) {
    const [a, b] = [G.at(u, 32), G.at(u, 47)];
    strut(m, [a[0], PODIUM + 6, a[1]], [b[0], PODIUM + 6, b[1]], 0.25, steel);
  }
  m.fine = true;
  for (const u of [-173, -159, -145]) {
    const [x, z] = G.at(u, 36);
    m.sheet(
      4,
      4,
      (a, b): Vec => [
        x + (a - 0.5) * 10,
        PODIUM +
          4.6 -
          1.6 * Math.sin(a * 3.14) * Math.sin(b * 3.14) +
          (a > 0.5 ? 0.8 : 0),
        z + (b - 0.5) * 7,
      ],
      paint("#5b5650"),
    );
  }
  // Rails at the stairs and the edge over the court.
  const rail = metal("#c4c8c8");
  for (const u of [-213, -205, -192, -184]) {
    const [a, b] = [G.at(u, 24), G.at(u, 36.5)];
    strut(m, [a[0], PODIUM + 1, a[1]], [b[0], PROMENADE + 1, b[1]], 0.08, rail);
  }
  const [a, b] = [G.at(-205, 24), G.at(-192, 24)];
  for (const y of [0.35, 0.7, 1.05])
    strut(m, [a[0], PODIUM + y, a[1]], [b[0], PODIUM + y, b[1]], 0.05, rail);
  // Flagpoles before Building 5.
  for (const v of [-70, -58, -46, -34, -22]) {
    const [x, z] = G.at(-254, v);
    m.bar(
      [
        [x, PODIUM, z],
        [x, PODIUM + 9, z],
      ],
      0.07,
      rail,
      6,
      0.04,
    );
  }
  m.fine = false;
}

/** Trees on a deck: a trunk, leaves close by, a photograph from further off. */
export function deckTrees(
  m: Model,
  growth: Growth,
  spots: [number, number, number, number?][],
) {
  const bark = paint("#6b5a49");
  for (const [k, [x, y, z, size = 1]] of spots.entries()) {
    m.fine = true;
    m.bar(
      [
        [x, y, z],
        [x + 0.1, y + 1.9 * size, z],
        [x + 0.15, y + 3 * size, z + 0.1],
      ],
      0.11 * size,
      bark,
      5,
      0.06,
    );
    m.fine = false;
    growth.stands.push({ plant: "tree", at: [x, y, z], size: size * 0.8 });
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + k;
      const r = i ? 0.5 + ((i * 0.37) % 1) * 1.15 : 0;
      growth.boughs.push({
        sort: "ivy",
        at: [
          x + Math.cos(a) * r * size,
          y + (2.5 + ((i * 0.61) % 1) * 1.7) * size,
          z + Math.sin(a) * r * size,
        ],
        out: [Math.cos(a) * 0.7, 1, Math.sin(a) * 0.7],
        size: 1.75 * size,
      });
    }
  }
}

/** The middle of the group. */
export const GATE: Point = [203, -20];
export function difcGateDistrict() {
  const [x, z] = GATE;
  const m = new Model(900);
  const g = new Glazing();
  const growth = new Growth();
  m.at(-x, 0, -z, 0, () => {
    theGate(m);
    for (const ring of PRECINCT) precinct(m, ring);
    podium(m, g);
    const spots: [number, number, number, number?][] = [];
    // Rows along both fronts of the Gate, pairs along the path.
    for (const u of [
      -235, -228, -221, -214, -207, -181, -174, -167, -160, -153,
    ])
      for (const v of [-84, 4]) {
        const p = G.at(u, v);
        spots.push([p[0], PODIUM - (v < -80 ? 0.4 : 0), p[1], 0.95]);
      }
    for (const v of [-75, -62, -49, -36, -23, -10])
      for (const u of [-240, -152]) {
        const p = G.at(u, v);
        spots.push([p[0], PODIUM, p[1], 0.85]);
      }
    for (const [u, v] of [
      [-240, -100],
      [-225, -112],
      [-212, -98],
      [-243, -128],
      [-222, -135],
      [-172, -100],
      [-158, -115],
      [-142, -98],
      [-168, -132],
      [-146, -138],
    ]) {
      const p = G.at(u, v);
      const t = (v + 158) / 78;
      spots.push([p[0], 0.1 + (PODIUM - 0.12) * t ** 1.15, p[1], 1.1]);
    }
    deckTrees(m, growth, spots);
  });
  const group = joined(m.build(), g.build(x, z));
  growth.on(group, GATE);
  return group;
}

export const VILLAGE_AT: Point = [353, 100];
export function difcGateVillage() {
  const [x, z] = VILLAGE_AT;
  const m = new Model(900);
  const growth = new Growth();
  m.at(-x, 0, -z, 0, () => {
    village(m);
    const spots: [number, number, number, number?][] = [];
    for (const [u, v] of [
      [-3.2, -35],
      [-3.2, -9],
      [-3.2, 9],
      [-3.2, 23],
      [-3.2, 37],
      [-3.2, 53],
      [-3.2, 67],
    ]) {
      const p = G.at(u, v);
      spots.push([p[0], PODIUM + 0.9, p[1], 0.62]);
    }
    deckTrees(m, growth, spots);
  });
  const signs = name("GATE VILLAGE", 9, "#3a332b", [
    [[...plus(G.at(-62.2, -20), x, z, 5.6)], -Math.PI / 2 + G.turn],
  ]);
  const group = joined(m.build(), signs);
  growth.on(group, VILLAGE_AT);
  return group;
}
const plus = ([a, b]: Point, x: number, z: number, y: number): Vec => [
  a - x,
  y,
  b - z,
];
