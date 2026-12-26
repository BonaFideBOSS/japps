// Emaar Beachfront and Dubai Harbour: finished towers on their podiums, those
// that still rise at the end of 2026, and the two cruise terminals.
import {
  type Finish,
  facade,
  grow,
  lamp,
  louvres,
  type Model,
  paint,
  panels,
  type Vec,
  weave,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  floors,
  from,
  ledge,
  looks,
  on,
  plot,
  type Side,
  type Strip,
  shop,
  sides,
  sized,
  type Tower,
} from "./marina-north-kit";
import { ringOf, soffit } from "./palm-coast-kit";

/** Corners replaced by arcs of about `r` metres. */
export const rounded = (ring: Point[], r: number, steps = 3): Point[] =>
  ring.flatMap((b, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const c = ring[(i + 1) % ring.length];
    const toward = (q: Point): Point => {
      const l = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1;
      const k = Math.min(r, l * 0.45) / l;
      return [b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k];
    };
    const [p, q] = [toward(a), toward(c)];
    return Array.from({ length: steps + 1 }, (_, k): Point => {
      const t = k / steps;
      const at = (n: 0 | 1) =>
        p[n] * (1 - t) ** 2 + 2 * b[n] * t * (1 - t) + q[n] * t * t;
      return [at(0), at(1)];
    });
  });

/** Thin floor plates standing out all round, seen from near by. */
function plates(m: Model, ring: Point[], ys: number[], out: number, f: Finish) {
  m.fine = true;
  const [inner, outer] = [ring, grow(ring, out)];
  for (const y of ys)
    m.tower(
      [
        { y: y - 0.25, p: inner },
        { y: y - 0.249, p: outer },
        { y, p: outer },
        { y: y + 0.001, p: inner },
      ],
      f,
      null,
    );
  m.fine = false;
}

/** Height of the drives that pass below some of these houses. */
const LOW = 4.8;
/** What stands on the ground beside such a drive, and the ceiling `low` over it. */
function stand(
  m: Model,
  ring: Point[],
  feet: Point[][],
  wall: Finish,
  low = LOW,
) {
  for (const p of feet) m.solid(p, 0, low, wall, wall);
  soffit(m, ring, low, wall);
}
/** Is a place on one of the walls of an outline? */
const onWall = (ring: Point[], [x, z]: Point) =>
  ring.some(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    const l = Math.hypot(bx - ax, bz - az);
    const along = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l;
    const out = ((x - ax) * (bz - az) - (z - az) * (bx - ax)) / l;
    return along > 0 && along < l && Math.abs(out) < 0.4;
  });

/** Shops at street level, parking behind slats, a green roof with a pool. */
function podium(
  m: Model,
  ring: Point[],
  high: number,
  wall: Finish,
  skin: Finish,
  band: Finish = wall,
  feet?: Point[][],
) {
  if (feet) stand(m, ring, feet, wall);
  m.solid(ring, feet ? LOW : 0, high, wall, paint("#a9a497"));
  for (const s of (feet ?? [ring]).flatMap(sides)) {
    if (s.w < 9 || !onWall(ring, [s.x, s.z])) continue;
    const h = s.w / 2;
    on(m, s, () => panel(m, -h + 0.6, h - 0.6, 0.1, 4.6, 0.06, shop()));
  }
  for (const s of sides(ring)) {
    if (s.w < 9) continue;
    on(m, s, () => {
      const h = s.w / 2;
      panel(m, -h + 1, h - 1, 6.2, high - 1.6, 0.06, skin);
      const f = new Faces();
      block(f, [-h, h], [4.8, 5.7], [0, 1]);
      block(f, [-h, h], [high - 1, high + 1], [0, 0.4]);
      f.into(m, band);
    });
  }
  const inner = sized(ring, 0.62);
  m.solid(inner, high, high + 0.4, paint("#5d7f42"), paint("#5d7f42"));
}

interface Look {
  /** White or stone parts, glass, and the slabs of balconies. */
  wall: string;
  glass: string;
  storey: number;
  /** Radius of the corners, 0 for straight fronts of stripes. */
  round?: number;
  crown: "roof" | "fins" | "frame" | "wall";
  broad?: Strip[];
  narrow?: Strip[];
  /** Floors between broad white bands, where there are any. */
  belt?: number;
}

/** One finished tower from the ground or its podium up. */
function tower(
  m: Model,
  ring: Point[],
  high: number,
  look: Look,
  heading = 130,
  foot = 0,
) {
  const F = look.storey;
  const white = paint(look.wall, 0.2);
  const { deep } = looks(F);
  const open = deep(look.wall, look.glass, 0.24, 4.6, 0.04);
  const cap = { roof: 4, fins: 8, frame: 9, wall: 5 }[look.crown];
  const roof = high - cap;
  const plan = look.round ? rounded(ring, look.round) : ring;
  if (look.round) m.solid(plan, foot, roof, open, white);
  else
    body(
      m,
      ring,
      foot,
      roof,
      [look.broad ?? [{ w: 1, f: open }], look.narrow ?? [{ w: 1, f: open }]],
      white,
      white,
      heading,
    );
  plates(
    m,
    plan,
    floors(foot, F, Math.floor((roof - foot) / F), 1),
    look.round ? 1.2 : 0.8,
    white,
  );
  if (look.belt)
    for (const y of floors(foot, F * look.belt, 20, 1))
      if (y < roof - 2) ledge(m, plan, y - 0.5, 0.9, 1, white);
  const core = sized(ring, 0.6);
  m.solid(core, roof, roof + cap * 0.7, louvres("#a8a69d", 3, 0.5), white);
  if (look.crown === "roof") {
    // A thin roof floats over the last floor on slender posts.
    m.solid(grow(plan, 1.6), high - 0.8, high, white, white);
    for (const [x, z] of ring)
      m.box(
        [x + (core[0][0] - x) * 0.02, roof, z],
        [0.6, cap - 0.8, 0.6],
        white,
      );
    for (const s of sides(ring))
      on(m, s, () => {
        const f = new Faces();
        for (let i = 1; i < 5; i++) {
          const x = -s.w / 2 + (i * s.w) / 5;
          block(f, [x - 0.3, x + 0.3], [roof, high - 0.8], [-1.2, -0.6]);
        }
        f.into(m, white);
      });
  } else if (look.crown === "fins")
    for (const s of sides(plan))
      on(m, s, () => {
        const f = new Faces();
        const n = Math.max(1, Math.round(s.w / 1.5));
        for (let i = 0; i < n; i++) {
          const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
          block(f, [x - 0.2, x + 0.2], [roof, high], [-0.5, 0.3]);
        }
        block(f, [-s.w / 2, s.w / 2], [high - 0.5, high], [-0.6, 0.35]);
        f.into(m, white);
      });
  else if (look.crown === "frame")
    for (const s of sides(ring))
      on(m, s, () => {
        const f = new Faces();
        for (const x of [-0.5, -0.17, 0.17, 0.5])
          block(f, [x * s.w - 0.4, x * s.w + 0.4], [roof, high], [-0.8, 0]);
        block(f, [-s.w / 2, s.w / 2], [high - 0.8, high], [-0.8, 0.05]);
        f.into(m, white);
      });
  else
    for (const s of sides(ring))
      on(m, s, () => {
        const f = new Faces();
        block(f, [-s.w / 2, s.w / 2], [roof, high - 0.6], [-0.6, 0.2]);
        f.into(m, white);
      });
}

const { glass: pane, deep: loggia, punch } = looks(3.4);
const cream = paint("#d6d0c2", 0.2);
const dark = pane("#22303c", "#59636a", 1.6, 0.08);
const bays = loggia("#d6d0c2", "#38424a", 0.3, 4.6, 0.08);

const VISTA: Look = {
  wall: "#d6d0c2",
  glass: "#38424a",
  storey: 3.4,
  crown: "wall",
  broad: [
    { w: 0.3, f: bays },
    { w: 0.12, f: cream, z: 0.6 },
    { w: 0.16, f: dark, z: -0.4 },
    { w: 0.12, f: cream, z: 0.6 },
    { w: 0.3, f: bays },
  ],
  narrow: [
    { w: 0.24, f: cream, z: 0.4 },
    { w: 0.52, f: bays },
    { w: 0.24, f: cream, z: 0.4 },
  ],
};
const SUNRISE: Look = {
  wall: "#dddcd4",
  glass: "#4d6a6c",
  storey: 3.2,
  crown: "roof",
  broad: [
    { w: 0.62, f: loggia("#dddcd4", "#4d6a6c", 0.22, 4.6, 0.02) },
    { w: 0.08, f: dark, z: -1 },
    { w: 0.3, f: loggia("#dddcd4", "#4d6a6c", 0.22, 4.6, 0.02) },
  ],
};
const MARINA: Look = {
  wall: "#d5cfc3",
  glass: "#3f4a50",
  storey: 3.55,
  crown: "wall",
  broad: [
    { w: 0.14, f: cream, z: 0.5 },
    { w: 0.2, f: bays },
    { w: 0.05, f: cream, z: 0.8 },
    { w: 0.22, f: dark, z: -0.3 },
    { w: 0.05, f: cream, z: 0.8 },
    { w: 0.2, f: bays },
    { w: 0.14, f: cream, z: 0.5 },
  ],
  narrow: [
    { w: 0.3, f: punch("#d5cfc3", "#3f4a50", 3.2, 0.5, 0.4) },
    { w: 0.4, f: bays },
    { w: 0.3, f: punch("#d5cfc3", "#3f4a50", 3.2, 0.5, 0.4) },
  ],
};
const BLEU: Look = {
  wall: "#e0ddd4",
  glass: "#4a4239",
  storey: 3.6,
  round: 6,
  crown: "fins",
};
const umber = paint("#655a50", 0.12);
const ISLE: Look = {
  belt: 5,
  wall: "#c9c6bd",
  glass: "#2f3438",
  storey: 3.6,
  crown: "roof",
  broad: [
    { w: 0.26, f: loggia("#c9c6bd", "#2f3438", 0.24, 4, 0.05) },
    { w: 0.06, f: umber, z: 0.4 },
    { w: 0.36, f: pane("#2a3f55", "#6a625a", 1.6, 0.14) },
    { w: 0.06, f: umber, z: 0.4 },
    { w: 0.26, f: loggia("#c9c6bd", "#2f3438", 0.24, 4, 0.05) },
  ],
};
const PALACE: Look = {
  wall: "#e0ded6",
  glass: "#3a3a3a",
  storey: 3.55,
  crown: "frame",
  broad: Array.from(
    { length: 9 },
    (_, i): Strip =>
      i % 2
        ? { w: 0.16, f: loggia("#e0ded6", "#4b4138", 0.2, 3.4, 0.06), z: -0.2 }
        : { w: 0.06, f: i % 4 ? umber : paint("#e0ded6", 0.2), z: 0.4 },
  ),
};
const ADDRESS: Look = {
  wall: "#e2dfd6",
  glass: "#4c4a45",
  storey: 3.5,
  round: 3,
  crown: "roof",
};

const slatted = louvres("#8b7660", 4, 0.34, 0.05);
const finned = facade("#d9d4c8", "#3a3d3e", {
  pane: 1.3,
  storey: 16,
  band: 0.02,
  pier: 0.42,
  depth: 0.6,
});

/** The podium of Beach Vista round the loop where cars set down below it. */
const VISTA_FEET = [
  ringOf([
    35, -2331, -49.8, -2237, -12.9, -2204.1, -7, -2210.4, -31.2, -2235.4, -33.5,
    -2237.9, -34.4, -2242.4, -33.3, -2246, -31.7, -2248.1, -30, -2249.3, -25.8,
    -2250.8, -22.4, -2250.6, -18, -2248.6, -10.7, -2240.4, 5.6, -2224.5, 71.9,
    -2298,
  ]),
];
export const beachVista: Tower = (m) => {
  podium(
    m,
    [
      [71.9, -2298],
      [35, -2331],
      [-49.8, -2237],
      [-12.9, -2204.1],
    ],
    22,
    cream,
    slatted,
    cream,
    VISTA_FEET,
  );
  tower(
    m,
    [
      [-35.1, -2253.3],
      [3.6, -2222.3],
      [22.7, -2243.5],
      [-16, -2274.5],
    ],
    140,
    VISTA,
    40,
    LOW,
  );
  tower(
    m,
    [
      [14.5, -2307.1],
      [53.3, -2276],
      [71.3, -2298.2],
      [32.5, -2329.3],
    ],
    113,
    VISTA,
    40,
  );
};
export const sunriseBay: Tower = (m) => {
  podium(
    m,
    [
      [111.7, -2180.2],
      [73.6, -2211.6],
      [10.2, -2133.8],
      [47.7, -2101.7],
    ],
    19,
    paint("#d8d8d2", 0.2),
    louvres("#c9cbc7", 4, 0.5, 0.1),
    paint("#d8d8d2", 0.2),
    [
      ringOf([
        111.7, -2180.2, 83.1, -2203.7, 81.3, -2202.2, 72.7, -2210.3, 10.2,
        -2133.8, 47.7, -2101.7,
      ]),
    ],
  );
  // Lanes run along the feet of both towers, below the first floors.
  const south: Point[] = [
    [-13.7, -2106.2],
    [23.8, -2074.1],
    [47.7, -2101.7],
    [10.2, -2133.8],
  ];
  const foot = ringOf([
    -2.4, -2097.1, 23.8, -2074.1, 47.7, -2101.7, 10.2, -2133.8, 8.3, -2131.5,
    10.4, -2129.7, -10.5, -2105.7, -2.2, -2098.6,
  ]);
  stand(m, south, [foot], paint(SUNRISE.wall, 0.2));
  tower(m, south, 110, SUNRISE, 40, LOW);
  const north: Point[] = [
    [111.7, -2180.2],
    [73.6, -2211.6],
    [51.2, -2184.1],
    [88.9, -2152.6],
  ];
  // It rises out of the podium.
  tower(m, north, 110, SUNRISE, 40, LOW);
};
export const marinaVista: Tower = (m) => {
  podium(
    m,
    [
      [133.1, -2207.6],
      [201.2, -2287.2],
      [161.2, -2321.7],
      [93.8, -2242.9],
    ],
    24,
    cream,
    finned,
  );
  tower(
    m,
    [
      [76.2, -2223.5],
      [115.6, -2188.2],
      [133.1, -2207.6],
      [93.8, -2242.9],
    ],
    130,
    MARINA,
    130,
  );
  tower(
    m,
    [
      [161.6, -2320.9],
      [131.2, -2286.7],
      [151.7, -2268.7],
      [182.1, -2302.9],
    ],
    170,
    MARINA,
    40,
  );
};
export const beachIsle: Tower = (m) => {
  podium(
    m,
    [
      [71.9, -2368.4],
      [103.4, -2339.3],
      [133.1, -2372.2],
      [111.4, -2383.9],
    ],
    22,
    paint("#cfccc3", 0.2),
    slatted,
  );
  tower(
    m,
    [
      [71.9, -2368.4],
      [50.4, -2344.6],
      [82.5, -2316.1],
      [103.4, -2339.3],
    ],
    113,
    ISLE,
    40,
  );
  tower(
    m,
    [
      [139, -2414.1],
      [111.4, -2383.9],
      [133.1, -2372.2],
      [156.6, -2398.3],
    ],
    89,
    ISLE,
    40,
  );
};
export const beachMansion: Tower = (m) => {
  podium(
    m,
    [
      [296.5, -2399.2],
      [259.9, -2430.7],
      [174.4, -2332.4],
      [211, -2300.9],
    ],
    22,
    cream,
    slatted,
  );
  tower(
    m,
    [
      [234.6, -2401.7],
      [271.6, -2370.6],
      [296.5, -2399.2],
      [259.9, -2430.7],
    ],
    98,
    PALACE,
    40,
  );
  tower(
    m,
    [
      [189.4, -2319.5],
      [211, -2300.9],
      [243.8, -2338.6],
      [221.7, -2357.3],
    ],
    147,
    PALACE,
    40,
  );
};
export const grandBleu: Tower = (m) => {
  // Eight storeys of ribbons with round corners; bronze shows between them.
  const base = rounded(
    [
      [203.2, -2517.3],
      [146.1, -2456.1],
      [184.5, -2423.6],
      [238.8, -2486.6],
    ],
    9,
  );
  m.solid(
    base,
    0,
    27,
    loggia("#e0ddd4", "#5a4c3d", 0.34, 6, 0.02),
    paint("#5d7f42"),
  );
  plates(m, base, floors(4, 3.4, 7, 0), 1.6, paint("#e6e3da", 0.25));
  tower(
    m,
    [
      [232.7, -2551.1],
      [203.2, -2517.3],
      [238.8, -2486.6],
      [268.3, -2520.4],
    ],
    198.4,
    BLEU,
  );
  tower(
    m,
    [
      [170.3, -2484.3],
      [146.1, -2456.1],
      [184.5, -2423.6],
      [208.7, -2451.8],
    ],
    137.6,
    BLEU,
  );
};
export const palaceBeach: Tower = (m) => {
  podium(
    m,
    [
      [326.8, -2496.6],
      [360, -2468.5],
      [436.8, -2558.4],
      [403.6, -2586.4],
    ],
    24,
    cream,
    slatted,
  );
  tower(
    m,
    [
      [342.2, -2513.6],
      [326.8, -2496.6],
      [360, -2468.5],
      [375, -2485.3],
    ],
    164,
    PALACE,
    130,
  );
  tower(
    m,
    [
      [403.6, -2586.4],
      [372.7, -2548.2],
      [391.5, -2531.6],
      [422.8, -2570.2],
    ],
    117.6,
    PALACE,
    40,
  );
};
export const addressBay: Tower = (m) => {
  const base: Point[] = [
    [282.5, -2531.1],
    [374.2, -2635.1],
    [338, -2666.7],
    [246.2, -2562.7],
  ];
  podium(m, base, 20, paint("#dedbd2", 0.2), louvres("#dcd9d0", 5, 0.9));
  // The hotel wing steps back above the podium, half as long as the tower is tall.
  tower(m, plot(from(base, 41)[0], [-46, 20], [-32, -4]), 46, ADDRESS, 130, 20);
  tower(
    m,
    [
      [297.5, -2597.9],
      [257.8, -2553.2],
      [282.5, -2531.1],
      [323.1, -2577.6],
    ],
    243,
    ADDRESS,
  );
};
export const beachgate: Tower = (m) => {
  podium(
    m,
    [
      [475.1, -2612.1],
      [467.6, -2667.1],
      [451.4, -2670.2],
      [431.1, -2650.5],
      [431.5, -2619.7],
    ],
    18,
    paint("#dcd9d0", 0.2),
    louvres("#cfcdc5", 4, 0.5),
  );
  tower(
    m,
    [
      [475.1, -2612.1],
      [450, -2630.8],
      [426.2, -2603.7],
      [453.8, -2581.2],
    ],
    162,
    { ...ADDRESS, round: 5 },
  );
};

const raw = paint("#a7a196", 0.12);
const net = weave("#8f979a", "#5d6366", 1.2);

/**
 * A tower still being built: bare floors, glass and white slabs on the lower
 * share `clad`, screens round the top, the core ahead of the rest.
 */
export function rising(
  m: Model,
  ring: Point[],
  foot: number,
  n: number,
  F: number,
  clad: number,
  skin: Finish,
  slab: Finish,
) {
  const top = foot + n * F;
  const frame = facade("#a8a297", "#4b463f", {
    pane: 5.4,
    storey: F,
    band: 0.09,
    pier: 0.13,
    depth: 3,
  });
  m.solid(ring, foot, top, frame, raw);
  const done = Math.round(n * clad);
  if (done) m.solid(grow(ring, 0.15), foot, foot + done * F, skin, raw);
  plates(m, ring, floors(foot, F, n, 1), 1.1, slab);
  m.tower(
    [
      { y: top - F * 2.4, p: grow(ring, 1.4) },
      { y: top + 2, p: grow(ring, 1.4) },
    ],
    net,
    null,
  );
  m.solid(sized(ring, 0.4), top, top + 11, raw, raw);
  return top;
}

const bronze = looks(3.6).deep("#dfdcd3", "#4b4238", 0.22, 5, 0.03);
const ivory = paint("#dfdcd3", 0.2);
/** Podium and northern tower of Seapoint beside the way into the car park. */
const SEAPOINT_FEET = [
  [
    ringOf([
      -96.5, -2106.1, -33.6, -2175.3, -46.3, -2185.1, -56.1, -2179.7, -65.1,
      -2173.3, -89.4, -2150.8, -95.6, -2157.4, -70.4, -2180.7, -60.7, -2187.7,
      -53.4, -2191.5, -64.1, -2199.2, -120.5, -2139.4,
    ]),
  ],
  [
    ringOf([
      -50.9, -2210.1, -53.3, -2210, -55.6, -2208.3, -67.6, -2195.6, -69.1,
      -2193.2, -69, -2190.8, -67.1, -2189.1, -63.3, -2185.8, -53.6, -2191.6,
      -37.2, -2199.4, -48.4, -2208.7,
    ]),
    ringOf([
      -47.5, -2171.1, -45.1, -2169.7, -42.7, -2169.8, -40.5, -2171.5, -28.8,
      -2184.8, -27.4, -2187.2, -27.5, -2189.6, -29.8, -2191.9, -37.6, -2189.4,
      -50, -2183.2, -56.8, -2179.1,
    ]),
  ],
];
export const seapoint: Tower = (m) => {
  podium(
    m,
    [
      [-96.5, -2106.1],
      [-33.6, -2175.3],
      [-64.1, -2199.2],
      [-120.5, -2139.4],
    ],
    22,
    cream,
    louvres("#c2a878", 5, 1.4),
    cream,
    SEAPOINT_FEET[0],
  );
  const north = rounded(
    [
      [-52.2, -2212],
      [-71, -2191.9],
      [-43.8, -2167.8],
      [-25.5, -2188.5],
    ],
    5,
  );
  // A hand above the ceiling of the podium, which reaches below it.
  const low = LOW + 0.08;
  stand(m, north, SEAPOINT_FEET[1], ivory, low);
  rising(m, north, low, 50, 3.6, 0.7, bronze, ivory);
  rising(
    m,
    rounded(
      [
        [-120.5, -2139.4],
        [-138.7, -2118.8],
        [-120.4, -2102.8],
        [-102.2, -2123.4],
      ],
      5,
    ),
    0,
    43,
    3.6,
    0.8,
    bronze,
    ivory,
  );
};
export const bayview: Tower = (m) => {
  podium(
    m,
    [
      [-229, -1959.1],
      [-164, -2026.9],
      [-199.2, -2046.3],
      [-256.2, -1987.5],
    ],
    22,
    cream,
    louvres("#c9c4b6", 4, 0.8),
  );
  rising(
    m,
    rounded(
      [
        [-181, -2066.9],
        [-199.2, -2046.3],
        [-180.8, -2030.4],
        [-162.7, -2050.9],
      ],
      4,
    ),
    0,
    48,
    3.6,
    0.5,
    bronze,
    ivory,
  );
  rising(
    m,
    rounded(
      [
        [-246.5, -1993],
        [-265.7, -1972.8],
        [-239.3, -1948.2],
        [-219.7, -1969.1],
      ],
      4,
    ),
    0,
    44,
    3.6,
    0.6,
    bronze,
    ivory,
  );
};

const seaGlass = looks(3.9).deep("#e4e4e0", "#34454f", 0.2, 5, 0.02);
const shell = paint("#e6e5e0", 0.22);
export const seahaven: Tower = (m) => {
  // The long base with its rolling white ribbons.
  for (const ring of [
    [
      [501.6, -1395.9],
      [407.2, -1288.7],
      [440.7, -1260],
      [535.4, -1365.9],
    ],
    [
      [400.6, -1282.6],
      [370.6, -1249.6],
      [403.8, -1220.8],
      [434.4, -1252.6],
    ],
  ] as Point[][]) {
    m.solid(
      ring,
      0,
      24,
      looks(4).ribbon("#dcdad4", "#3a464d", 0.55, 5),
      paint("#a5a198"),
    );
    ledge(m, ring, 5, 1.2, 1.2, shell);
    ledge(m, ring, 22.6, 1.8, 0.8, shell);
  }
  rising(
    m,
    [
      [405.2, -1267.8],
      [393.2, -1261.3],
      [384, -1252.1],
      [397.8, -1233.2],
      [401.6, -1237.9],
      [414.3, -1247.5],
      [419.5, -1250.2],
    ],
    24,
    52,
    3.9,
    0.55,
    seaGlass,
    shell,
  );
  rising(
    m,
    [
      [440.2, -1303.3],
      [428, -1293.2],
      [436.5, -1281.3],
      [456.9, -1296.8],
      [474.3, -1315.2],
      [463.9, -1325],
      [452.5, -1314.1],
    ],
    24,
    44,
    3.9,
    0.55,
    seaGlass,
    shell,
  );
  rising(
    m,
    [
      [514.7, -1369.3],
      [501.8, -1376.2],
      [483.9, -1348.2],
      [474.9, -1336.6],
      [485.4, -1327.8],
      [501.7, -1347.3],
    ],
    24,
    44,
    3.9,
    0.5,
    seaGlass,
    shell,
  );
};

const wave = paint("#cfd6d3", 0.22);
const jade = looks(3.9).deep("#d3dad7", "#3f5558", 0.24, 5, 0.02);
/** DAMAC Bay: every floor swings out a little further than the one below. */
export const damacBay: Tower = (m, signs) => {
  const hull: Point[] = [
    [-11.8, -10.7],
    [-20.2, -3.8],
    [-20.4, 1.1],
    [-12.4, 9.3],
    [-0.2, 12.2],
    [12.7, 10.8],
    [20, 3.3],
    [20, -2.1],
    [12, -8.9],
    [0.3, -11.4],
  ];
  const base: Point[] = [
    [374.9, -1720.5],
    [345.8, -1689.1],
    [511.8, -1537.2],
    [540.9, -1568.7],
  ];
  m.solid(base, 0, 26, weave("#e3e4e0", "#4d5a5c", 5, 0.6), paint("#6f8d57"));
  ledge(m, base, 25, 1.8, 1, wave);
  for (const [x, z] of [
    [391.6, -1675.5],
    [442.6, -1629.9],
    [495.3, -1582.8],
  ] as Point[]) {
    const at = (k: number): Point[] =>
      hull.map(([u, v]): Point => [x + u * k, z - v * k]);
    const ring = at(1);
    m.solid(ring, 26, 188, jade, wave);
    m.fine = true;
    for (const y of floors(26, 3.9, 42, 1)) {
      const swing = 1.4 + 0.9 * Math.sin(y * 0.16 + x);
      const p = grow(ring, swing);
      m.tower(
        [
          { y: y - 0.3, p: ring },
          { y: y - 0.299, p },
          { y: y + 0.5, p },
          { y: y + 0.501, p: ring },
        ],
        wave,
        null,
      );
    }
    m.fine = false;
    m.solid(at(0.5), 188, 200, raw, raw);
  }
  signs.push(["DAMAC BAY", 26, "#f2f3f1", from(base, 41)[0], 0, 15, 0.6]);
  const two: Point[] = [
    [573, -1540.1],
    [542, -1506.5],
    [637.7, -1419.3],
    [668.7, -1453],
  ];
  m.solid(
    two,
    0,
    24,
    facade("#a8a297", "#4b463f", {
      pane: 6,
      storey: 4,
      band: 0.1,
      pier: 0.12,
      depth: 3,
    }),
    raw,
  );
  rising(
    m,
    [
      [573.8, -1526.5],
      [556.7, -1508.1],
      [588.8, -1478.6],
      [605.9, -1497],
    ],
    24,
    22,
    3.9,
    0,
    jade,
    raw,
  );
  rising(
    m,
    [
      [621.8, -1482.7],
      [604.6, -1464.2],
      [636.7, -1434.8],
      [653.8, -1453.2],
    ],
    24,
    20,
    3.9,
    0,
    jade,
    raw,
  );
};

/** The two long blocks of flats by the harbour and The Anchor, shells so far. */
export const harbourSide: Tower = (m) => {
  const frame = facade("#aaa498", "#4b463f", {
    pane: 6,
    storey: 3.8,
    band: 0.1,
    pier: 0.12,
    depth: 3,
  });
  for (const ring of [
    [
      [167.7, -1896.4],
      [144.7, -1870.7],
      [328.8, -1707.4],
      [351.9, -1733.1],
    ],
    [
      [2.9, -2038.6],
      [-18.9, -2013.7],
      [117.6, -1895.6],
      [139.3, -1920.5],
    ],
  ] as Point[][]) {
    m.solid(ring, 0, 26.6, frame, raw);
    const [s] = from(ring, 41);
    on(m, s, () => {
      for (const x of [-0.3, 0.05, 0.36])
        m.box([x * s.w, 26.6, -14], [8, 4, 10], raw);
    });
  }
  const anchor: Point[] = [
    [-243.5, -1804],
    [-233.4, -1820.1],
    [-238.8, -1825.5],
    [-277.1, -1826.1],
    [-283.3, -1819.9],
    [-301.1, -1820.3],
    [-306.7, -1826],
    [-345.6, -1824.9],
    [-340.2, -1810.6],
    [-316.1, -1789.7],
    [-298, -1784.6],
    [-276.4, -1785.3],
    [-257.8, -1793.9],
  ];
  for (const [k, y] of [
    [1, 0],
    [0.9, 5],
    [0.78, 10],
  ]) {
    m.solid(sized(anchor, k * 0.94), y, y + 5, frame, raw);
    ledge(m, sized(anchor, k), y + 4.5, 0.6, 1.2, raw);
  }
};

/** Cruise terminal: a roof folded like paper, its silver peaks along one side. */
const terminal =
  (ring: Point[]): Tower =>
  (m) => {
    const skin = panels("#b9bec2", 1.6, 0.8, 0, 0.5);
    const s: Side = from(ring, 155)[0];
    const depth = 73.6;
    const n = 9;
    const w = s.w / n;
    m.solid(
      plot(s, [-s.w / 2 + 0.4, s.w / 2 - 0.4], [-depth + 5, -5]),
      0,
      9,
      looks(4.5).glass("#33454f", "#6d7376", 2.4, 0.1),
      paint("#8f9498"),
    );
    on(m, s, () => {
      const f = new Faces();
      const triangle = (a: Vec, b: Vec, c: Vec) => f.quad(a, b, c, c);
      for (let i = 0; i < n; i++) {
        const [x0, x1] = [-s.w / 2 + i * w, -s.w / 2 + (i + 1) * w];
        const x = (x0 + x1) / 2;
        // The peaks shrink from the entrance towards the far end.
        const y = 27 - i * 1.5;
        const back = -depth;
        const peak: Vec = [x, y, 3];
        const foot: Vec = [x, 0, 1];
        const far: Vec = [x, 15, back - 2];
        const rear: Vec = [x, 0, back];
        for (const [e, side] of [
          [x0, -1],
          [x1, 1],
        ]) {
          const low: Vec = [e, 0, -5];
          const gutter: Vec = [e, 10, -5];
          const end: Vec = [e, 9, back + 5];
          const sill: Vec = [e, 0, back + 5];
          if (side < 0) {
            f.quad(low, foot, peak, gutter);
            f.quad(gutter, peak, far, end);
            f.quad(rear, sill, end, far);
          } else {
            f.quad(foot, low, gutter, peak);
            f.quad(peak, gutter, end, far);
            f.quad(sill, rear, far, end);
          }
        }
      }
      triangle(
        [-s.w / 2, 10, -5],
        [-s.w / 2 - 5, 9, -26],
        [-s.w / 2, 9, -depth + 5],
      );
      f.into(m, skin);
      // Light washes up the folds, and strips of it lie under the eaves.
      for (let i = 0; i <= n; i++)
        m.box(
          [-s.w / 2 + i * w, 0.1, -2.6],
          [1.2, 0.3, 1.2],
          lamp("#ffe2b0", 0.9),
        );
    });
  };
export const terminalB = terminal([
  [-774.8, -1732.8],
  [-674.5, -1779],
  [-705.7, -1845.9],
  [-805.9, -1799.7],
]);
export const terminalA = terminal([
  [-1080.6, -1591.8],
  [-980.3, -1638],
  [-1011.5, -1704.9],
  [-1111.7, -1658.7],
]);
