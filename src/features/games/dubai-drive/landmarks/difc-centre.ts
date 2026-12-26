// ICD Brookfield Place, Currency House, the Ritz-Carlton with Limestone House
// and Burj Daman after photographs, in metres from (480, -1900).
import {
  every,
  facade,
  grow,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  panels,
  paved,
  turned,
  type Vec,
} from "./coat";
import {
  axes,
  boxRing,
  DARK,
  floor,
  mass,
  mix,
  onWall,
  panel,
  ROOF,
  rim,
  slab,
  spread,
  strut,
} from "./difc-kit";
import type { Glazing } from "./difc-net";
import { boxy, Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { lined, type Way } from "./passage";

const WHITE = paint("#e6e6e1", 0.16);
/** Height of the promenade over the streets round it. */
export const PROMENADE = 4.6;

// ----- ICD Brookfield Place ------------------------------------------------

/** Lower left, lower right, upper right and upper left corner of each front. */
export function brookfield(m: Model, g: Glazing) {
  const ring: Point[] = [
    [73.1, 271.3],
    [117.9, 258.6],
    [131.2, 305.2],
    [86.4, 317.9],
  ];
  const mid: Point = [102.2, 288.3];
  const top = 279;
  // Every front is folded along a tall X: its middle stands out at two heights.
  const seam = metal("#4b5a62");
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    const c = mix(a, b, 0.5);
    const d = Math.hypot(c[0] - mid[0], c[1] - mid[1]);
    const out = (k: number, y: number): Vec => [
      c[0] + ((c[0] - mid[0]) / d) * k,
      y,
      c[1] + ((c[1] - mid[1]) / d) * k,
    ];
    const at = (p: Point, y: number, k = 1): Vec => [
      mid[0] + (p[0] - mid[0]) * k,
      y,
      mid[1] + (p[1] - mid[1]) * k,
    ];
    const [tl, tr] = [at(a, top, 0.97), at(b, top, 0.97)];
    const [ml, mr] = [at(a, 72, 0.985), at(b, 72, 0.985)];
    const [bl, br] = [at(a, 4, 1), at(b, 4, 1)];
    const [high, low] = [out(1.7, 188), out(1.7, 12)];
    for (const face of [
      [tl, high, tr],
      [tl, ml, high],
      [tr, high, mr],
      [high, ml, mr],
      [ml, low, mr],
      [ml, bl, low],
      [mr, low, br],
      [low, bl, br],
    ])
      g.face(face, 1.5, 4.1, "panes");
    for (const [p, q] of [
      [tl, high],
      [tr, high],
      [high, ml],
      [high, mr],
      [ml, low],
      [mr, low],
    ] as [Vec, Vec][])
      strut(m, p, q, 0.55, seam);
  });
  const lid = ring.map(
    ([x, z]): Point => [
      mid[0] + (x - mid[0]) * 0.97,
      mid[1] + (z - mid[1]) * 0.97,
    ],
  );
  floor(m, lid, top - 3, ROOF);
  mass(
    m,
    grow(ring, -1),
    0,
    14,
    facade("#3f474b", "#2a4148", {
      pane: 1.6,
      storey: 7,
      band: 0.04,
      pier: 0.05,
      depth: 0.1,
    }),
    null,
  );
  // The glass winter garden towards the Ritz under a huge slatted roof.
  const north: Point[] = [
    [114.1, 185.5],
    [57.5, 290.7],
    [79, 296],
    [73.1, 271.3],
    [117.9, 258.6],
    [125.1, 283.8],
    [149.5, 285.6],
    [210.9, 241.6],
  ];
  const pane = facade("#3d484d", "#223a42", {
    pane: 2.6,
    storey: 3.2,
    band: 0.03,
    pier: 0.03,
    depth: 0.05,
  });
  mass(m, north, 0, 24, pane, DARK);
  const roof: Point[] = [
    [110.5, 176.5],
    [49.5, 291.5],
    [79, 297],
    [72.5, 270.9],
    [117.7, 258],
    [125.1, 284.5],
    [151, 286.6],
    [220.5, 239.5],
  ];
  const inner = grow(roof, -9);
  rim(m, roof, grow(roof, -1.1), 26.4, 28.2, metal("#5c6062"));
  // Slats run across the overhang; from below the sky shows between them.
  m.sheet(
    1,
    1,
    (u, v): Vec => mixed(roof[0], roof[1], inner[0], inner[1], u, v, 27.2),
    louvres("#b9bcbb", 60, 0.9, 0),
  );
  const lattice = metal("#c9ccca");
  for (const i of [0, 1, 6, 7]) {
    const j = (i + 1) % roof.length;
    const n = Math.max(
      Math.round(
        Math.hypot(roof[j][0] - roof[i][0], roof[j][1] - roof[i][1]) / 11,
      ),
      1,
    );
    for (let k = 0; k <= n; k++) {
      const [p, q] = [
        mix(roof[i], roof[j], k / n),
        mix(inner[i], inner[j], k / n),
      ];
      strut(m, [p[0], 27, p[1]], [q[0], 26.2, q[1]], 0.6, lattice);
    }
  }
  for (const y of [2.2, 4.4, 6.6])
    rim(m, grow(roof, -y), grow(roof, -y - 0.8), 26.9, 27.3, lattice);
  // Leaning posts along the glass.
  for (const t of [0.04, 0.24, 0.44, 0.64, 0.84]) {
    const [p, q] = [
      mix([111.5, 182.5], [54, 289.8], t),
      mix([108.5, 175.8], [50, 285.5], t + 0.02),
    ];
    strut(m, [p[0], PROMENADE, p[1]], [q[0], 27, q[1]], 0.9, lattice);
  }
  // Tiers of sharp white slabs at the southern end.
  for (const [k, y] of [9, 14, 19, 24].entries()) {
    const slabRing: Point[] = [
      [45.1 + k, 313.8 - k * 1.8],
      [68.5, 325.9 - k * 2],
      [84, 314],
      [80.6, 297.8],
      [57.5, 290.7],
    ];
    mass(m, slabRing, y - 0.5, y + 0.3, WHITE, WHITE);
    mass(m, grow(slabRing, -3.4), y + 0.3, y + 4.6, pane, null);
  }
  mass(
    m,
    [
      [45.1, 313.8],
      [68.5, 325.9],
      [84, 314],
      [80.6, 297.8],
      [57.5, 290.7],
    ],
    0,
    8.6,
    pane,
    DARK,
  );
}
const mixed = (
  a: Point,
  b: Point,
  c: Point,
  d: Point,
  u: number,
  v: number,
  y: number,
): Vec => {
  const [p, q] = [mix(a, b, u), mix(c, d, u)];
  const r = mix(p, q, v);
  return [r[0], y, r[1]];
};

// ----- Al Fattan Currency House --------------------------------------------

export function currencyHouse(m: Model) {
  const f = axes([144.9, 126.5], 26.8);
  const ring: Point[] = [
    [144.9, 126.5],
    [237, 173],
    [272.1, 227],
    [236.2, 253.1],
    [114.1, 185.5],
  ];
  const black = paved("#3a3b3d", 1.4, 0.7, 0.12);
  mass(m, ring, 0, 7.6, black, null);
  floor(m, ring, PROMENADE, paved("#8f8d88", 1.2, 0.6, 0.12));
  // Dark mesh windows with spot lights over them in the street wall.
  onWall(m, [236.2, 253.1], [272.1, 227], (wide) => {
    for (const x of spread(-wide / 2, wide / 2, 5)) {
      panel(
        m,
        x - 2.6,
        x + 2.6,
        3.4,
        6.4,
        0.06,
        louvres("#6d6250", 1, 0.4, 0.2),
      );
      m.box([x, 6.7, 0.25], [0.5, 0.3, 0.4], lamp("#ffd9a0", 1));
    }
  });
  // Office tower: grey metal with windows in a chequered pattern.
  const grey = facade("#7c858b", "#4d7f9d", {
    pane: 2.7,
    storey: 4,
    band: 0.42,
    pier: 0.4,
    depth: 0.12,
  });
  const curtain = facade("#58656c", "#2c4c5c", {
    pane: 1.5,
    storey: 4,
    band: 0.1,
    pier: 0.07,
    depth: 0.06,
  });
  slab(
    m,
    f,
    [7, 31, 14, 60],
    13,
    145,
    [curtain, curtain, grey, grey],
    metal("#8d9498"),
  );
  floor(m, boxRing(f, 7, 31, 14, 60), 13, metal("#84898b"));
  slab(
    m,
    f,
    [10, 28, 17, 57],
    PROMENADE,
    13,
    facade("#30363a", "#2e4850", {
      pane: 1.8,
      storey: 8,
      band: 0.03,
      pier: 0.05,
      depth: 0.05,
    }),
    null,
  );
  slab(m, f, [30.6, 33.2, 30, 36], PROMENADE, 149, metal("#b8bdbd"), ROOF);
  slab(
    m,
    f,
    [6.6, 31.4, 13.6, 60.4],
    122,
    125.6,
    louvres("#6a7277", 2.7, 0.9, 0.3),
    null,
  );
  for (const u of [8, 14.5, 21, 27.5])
    for (const v of [15, 59]) {
      const [x, z] = f.at(u + 1, v);
      m.box(
        [x, PROMENADE, z],
        [1.3, 13 - PROMENADE, 1.3],
        metal("#a3a9ab"),
        f.turn,
      );
    }
  // Ten storeys of dark glass behind the shell.
  slab(
    m,
    f,
    [61, 84, 14, 59],
    PROMENADE,
    48,
    [
      grey,
      facade("#31404a", "#1f3b4e", {
        pane: 1.6,
        storey: 4.1,
        band: 0.08,
        pier: 0.06,
        depth: 0.05,
      }),
      grey,
      curtain,
    ],
    ROOF,
  );
  // Silver shell over the doors: a pebble cut open towards the junction.
  const g = axes(f.at(107, 33), 30);
  const skin = panels("#c3c7c6", 1.6, 1.1);
  const [a, b, h] = [23, 17, 17.5];
  const at = (u: number, v: number): Vec => {
    // u runs from the tail to the open front, v over the back.
    const t = Math.PI * v;
    const x = -a + a * 2 * u;
    const wide =
      b * Math.sqrt(Math.max(1 - (1 - Math.min(u * 1.35, 1)) ** 2, 0));
    const high =
      h *
      Math.min(
        1,
        0.12 + 1.25 * Math.sin(Math.min(u * 1.25, 1) * Math.PI * 0.5) ** 1.5,
      );
    const lean = 5 * u * Math.sin(t);
    const [px, pz] = g.at(x + lean, -Math.cos(t) * wide);
    return [px, 0.6 + Math.sin(t) ** 0.8 * high, pz];
  };
  m.sheet(16, 16, at, skin, [a * 2.4, b * 3]);
  // Glass front, leaning out with the edge of the shell.
  m.sheet(
    16,
    1,
    (u, v): Vec => {
      const p = at(0.94, u);
      return [p[0], v * p[1], p[2]];
    },
    facade("#8b9793", "#2c4b4c", {
      pane: 1.7,
      storey: 3.4,
      band: 0.05,
      pier: 0.06,
      depth: 0.05,
    }),
  );
  // Dark pool along the promenade side.
  floor(
    m,
    boxRing(f, 36, 88, 2.5, 12.5),
    PROMENADE + 0.32,
    facade("#10191d", "#1b2c33", {
      pane: 40,
      storey: 40,
      band: 0,
      pier: 0,
      depth: 0,
    }),
  );
  rim(
    m,
    boxRing(f, 35.5, 88.5, 2, 13),
    boxRing(f, 36, 88, 2.5, 12.5),
    PROMENADE,
    PROMENADE + 0.45,
    paint("#26282a"),
  );
}

// ----- The Ritz-Carlton and Limestone House ----------------------------------

/** Beige storeys over a dark base; flat louvred eaves over a set-back floor. */
function limestone(m: Model, ring: Point[], eaves: number, foot = 0) {
  const lower = facade("#cfbd9f", "#3d5f66", {
    pane: 3,
    storey: 3.55,
    band: 0.36,
    pier: 0.5,
    depth: 0.45,
  });
  const upper = facade("#cfbd9f", "#3f6a72", {
    pane: 3,
    storey: 7.1,
    band: 0.12,
    pier: 0.34,
    depth: 0.7,
  });
  const dark = facade("#5d5850", "#2d3b3d", {
    pane: 6,
    storey: 5.2,
    band: 0.2,
    pier: 0.34,
    depth: 0.9,
  });
  const base = foot + 11;
  mass(m, ring, foot, base, dark, null);
  mass(m, ring, base, eaves - 7.2, lower, null);
  mass(m, ring, eaves - 7.2, eaves, upper, paved("#b9b1a2", 1, 1));
  rim(
    m,
    grow(ring, 0.7),
    grow(ring, -0.2),
    base - 0.3,
    base + 0.6,
    paint("#d8c8aa"),
  );
  rim(
    m,
    grow(ring, 0.8),
    grow(ring, -0.2),
    eaves - 8,
    eaves - 7.2,
    paint("#d8c8aa"),
  );
  rim(
    m,
    grow(ring, 0.8),
    grow(ring, -0.4),
    eaves - 0.3,
    eaves + 0.9,
    paint("#ddd0b6"),
  );
  const back = grow(ring, -3.2);
  mass(
    m,
    back,
    eaves,
    eaves + 6.6,
    facade("#d5d3cc", "#5b8288", {
      pane: 3.4,
      storey: 3.3,
      band: 0.3,
      pier: 0.2,
      depth: 0.3,
    }),
    ROOF,
  );
  const [out, inn] = [grow(ring, 2.6), grow(ring, -4.4)];
  rim(m, out, inn, eaves + 6.6, eaves + 7, louvres("#8f8a80", 6, 0.35, 0));
}

/** The drive round the hotel's inner block, below the wing that joins its two halves. */
export const HOTEL_DRIVE: Way[] = [
  [
    [-11, 131.7],
    [24.8, 151.3],
    [28.1, 153.2],
    [33.1, 155.5],
    [36, 155.3],
  ],
  [
    [47.5, 135],
    [46.6, 131.7],
    [45.2, 130.6],
    [38.6, 127],
    [17.2, 115.5],
    [4.4, 108.1],
  ],
].map((line) => ({ line: line as Point[], half: 3.55, high: 4.8 }));

export function ritz(m: Model) {
  // Hotel: a block along Al Sukook Street and wings round its court.
  const hotel: Point[][] = [
    [
      [32, 71.7],
      [51.5, 82],
      [40.3, 102.8],
      [18.5, 113.5],
      [11.6, 109.8],
    ],
    [
      [40.3, 102.8],
      [91.5, 130],
      [74.6, 161.6],
      [55.7, 133.2],
      [27.8, 118.6],
    ],
    [
      [74.6, 161.6],
      [57.9, 192.6],
      [20.3, 174.6],
      [40.2, 162],
      [48, 147.6],
      [55.7, 133.2],
    ],
    [
      [2.3, 141.9],
      [40.2, 162],
      [20.3, 174.6],
      [18.1, 183.8],
      [-7, 230.3],
      [-9.8, 228.8],
      [-39, 214],
      [-20.1, 167.3],
      [-4.5, 138.3],
    ],
  ];
  const tops = [46, 58, 46, 46];
  for (const [i, ring] of hotel.entries()) limestone(m, ring, tops[i]);
  const link: Point[] = [
    [-4.5, 138.3],
    [11.6, 109.8],
    [18.5, 113.5],
    [2.3, 141.9],
  ];
  const dark = facade("#5d5850", "#2d3b3d", {
    pane: 6,
    storey: 5.2,
    band: 0.2,
    pier: 0.34,
    depth: 0.9,
  });
  mass(m, link, 0, 11, dark, paved("#b9b1a2", 1, 1));
  for (const way of HOTEL_DRIVE)
    for (const ring of [link, ...hotel]) lined(m, ring, way, dark);
  // Limestone House beside the promenade.
  limestone(
    m,
    [
      [-39, 214],
      [-9.8, 228.8],
      [-14.6, 237.8],
      [-39.5, 266.5],
      [-75.4, 249.9],
      [-64.5, 229.8],
      [-55.2, 212.6],
    ],
    46,
  );
  limestone(
    m,
    [
      [-14.6, 237.8],
      [18.7, 255.5],
      [0, 290.1],
      [-39.5, 269],
    ],
    58,
  );
}

// ----- Burj Daman with the Waldorf Astoria -----------------------------------

export function burjDaman(m: Model) {
  const stone = paved("#d6cbb6", 1.6, 0.8, 0.12);
  const tall = axes([304.6, 383.6], -36.5);
  const low = axes([322.6, 346.7], 53.4);
  const lowTop = 71;
  // Offices and hotel: glass sides, a blind stone end and a flat frame on top.
  const bands = facade("#c9c2b3", "#4a6f80", {
    pane: 1.5,
    storey: 3.75,
    band: 0.34,
    pier: 0.06,
    depth: 0.5,
  });
  const [la, lb] = [71.7, 22.2];
  slab(
    m,
    low,
    [-la, la, -lb, lb],
    9,
    lowTop - 6,
    [
      facade("#b9c4c6", "#3d6a80", {
        pane: 1.5,
        storey: 3.75,
        band: 0.24,
        pier: 0.05,
        depth: 0.2,
      }),
      bands,
      bands,
      bands,
    ],
    null,
  );
  slab(
    m,
    low,
    [-la + 3, la - 3, -lb + 3, lb - 3],
    lowTop - 6,
    lowTop,
    facade("#6b7376", "#33505c", {
      pane: 1.8,
      storey: 6,
      band: 0.05,
      pier: 0.05,
      depth: 0.1,
    }),
    ROOF,
  );
  slab(
    m,
    low,
    [-la - 0.8, -la + 3, -lb - 0.6, lb * 0.1],
    0,
    lowTop + 1.6,
    stone,
    stone,
  );
  rim(
    m,
    boxRing(low, -la - 1.4, la + 1.4, -lb - 1.4, lb + 1.4),
    boxRing(low, -la + 1.4, la - 1.4, -lb + 1.4, lb - 1.4),
    lowTop,
    lowTop + 1.5,
    stone,
  );
  // Homes in the western half reach the ground, the eastern half floats over
  // the low wing; between them open rooms six storeys high.
  const [a, b] = [59, 18.8];
  const top = 229;
  const homes = facade("#83887f", "#39535a", {
    pane: 3.4,
    storey: 3.62,
    band: 0.3,
    pier: 0.05,
    depth: 1.5,
  });
  const glass = facade("#a9b6b8", "#4c7488", {
    pane: 1.6,
    storey: 3.62,
    band: 0.12,
    pier: 0.06,
    depth: 0.1,
  });
  slab(m, tall, [-a, 2, -b, b], 11, top, [homes, stone, homes, stone], null);
  slab(m, tall, [2, 12, -b + 6, b - 6], lowTop + 9, top, glass, null);
  slab(
    m,
    tall,
    [12, a, -b, b],
    lowTop + 9,
    top,
    [glass, stone, glass, glass],
    null,
  );
  floor(m, boxRing(tall, 2, a, -b, b), lowTop + 9, metal("#8b8f8e"));
  slab(m, tall, [14, a - 3, -b + 5, b - 5], lowTop, lowTop + 9, DARK, null);
  for (const y of [80, 107, 134, 161, 188, 214])
    slab(m, tall, [2, 12, -b, b], y, y + 2, stone, stone);
  slab(m, tall, [11.4, 13.6, -b - 0.3, b + 0.3], lowTop + 9, top, stone, null);
  slab(m, tall, [0.6, 2.6, -b - 0.3, b + 0.3], 9, top, stone, null);
  // Stone end walls with one slit, and the frame round the roof.
  for (const [u0, u1] of [
    [-a - 1.4, -a + 1.2],
    [a - 1.2, a + 1.4],
  ] as [number, number][]) {
    const foot = u0 < 0 ? 0 : lowTop + 9;
    slab(m, tall, [u0, u1, -b - 1, 2.4], foot, 235, stone, stone);
    slab(m, tall, [u0, u1, 4.6, b + 1], foot, 235, stone, stone);
    slab(
      m,
      tall,
      [u0 + 0.5, u1 - 0.5, 2.4, 4.6],
      foot,
      233,
      facade("#8f8b80", "#2b3c44", {
        pane: 2.2,
        storey: 3.62,
        band: 0.3,
        pier: 0,
        depth: 0.3,
      }),
      stone,
    );
  }
  slab(
    m,
    tall,
    [-a + 2, a - 2, -b + 3, b - 3],
    top,
    233.4,
    facade("#6b7376", "#33505c", {
      pane: 1.8,
      storey: 5,
      band: 0.05,
      pier: 0.05,
      depth: 0.1,
    }),
    ROOF,
  );
  rim(
    m,
    boxRing(tall, -a - 1.4, a + 1.4, -b - 1.2, b + 1.2),
    boxRing(tall, -a + 1, a - 1, -b + 1.4, b - 1.4),
    233.4,
    235,
    stone,
  );
  // Stone podium with slits, higher block with a drum beside the drive.
  const slit = facade("#cfc4af", "#20272a", {
    pane: 5,
    storey: 9,
    band: 0.24,
    pier: 0.86,
    depth: 0.5,
  });
  const podium: Point[] = [
    [262, 302],
    [298, 276],
    [341, 334],
    [384, 391],
    [347.2, 417.6],
    [296, 471],
    [262, 426],
    [232, 386],
  ];
  mass(m, podium, 0, 9, slit, paved("#c9bfab", 1, 1, 0.1));
  mass(
    m,
    [
      [215, 352],
      [235, 338],
      [258, 368],
      [238, 384],
    ],
    0,
    7.4,
    slit,
    stone,
  );
  turned(
    m,
    [230, 9, 372],
    [
      [6, -9],
      [6, 0.4],
      [0, 1.2],
    ],
    stone,
    20,
  );
  slab(m, axes([214, 341], 53.4), [-2, 2, -2, 2], 0, 25, stone, null);
  slab(
    m,
    axes([214, 341], 53.4),
    [-2.3, 2.3, -2.3, 2.3],
    25,
    29,
    facade("#9fb4b8", "#2b6a86", {
      pane: 1.5,
      storey: 4,
      band: 0.1,
      pier: 0.08,
      depth: 0.1,
    }),
    stone,
  );
  // Glass hall of the hotel entrance in the gap between the wings.
  mass(
    m,
    [
      [248, 340],
      [262, 330],
      [280, 354],
      [266, 364],
    ],
    0,
    12,
    facade("#b9c9c6", "#7fa39c", {
      pane: 1.8,
      storey: 3,
      band: 0.04,
      pier: 0.04,
      depth: 0.05,
    }),
    metal("#a9b7b6"),
  );
  m.fine = true;
  // Balconies of the homes, storey by storey, on both long faces.
  for (const turn of [0, Math.PI]) {
    const rows = new Faces();
    const [l, r] = turn ? [-2, a - 0.4] : [-a + 0.4, 2];
    for (const y of every(14.6, top - 4, 3.62))
      rows.slab(boxy(l, r, 1.7), y - 0.3, y + 0.9, false);
    const [x, z] = tall.at(0, 0);
    m.at(x, 0, z, tall.turn, () =>
      m.at(Math.sin(turn) * b, 0, Math.cos(turn) * b, turn, () =>
        rows.into(m, metal("#8f9b98"), DARK),
      ),
    );
  }
  m.fine = false;
}
