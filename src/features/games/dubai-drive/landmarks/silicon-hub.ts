// Headquarters of Dubai Silicon Oasis: a glass drum under a crown of steel
// leaves, six office wings spread behind it like a hand, stone stair towers
// lettered A to F and curved glass lobbies round a pond. Outlines are the mapped
// ones; heights are measured on SILICON-066, details follow -001 to -003, -055,
// -080 and twelve recent pictures at Property Finder.
import * as THREE from "three";
import { patch } from "../shaders";
import {
  type Finish,
  fabric,
  facade,
  finned,
  grow,
  lamp,
  ledges,
  louvres,
  Model,
  oval,
  paint,
  paved,
  tile,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  before,
  block,
  clipped,
  DARK,
  LAWN,
  Land,
  Lettering,
  mix,
  moved,
  outward,
  PETUNIA,
  panel,
  STEEL,
  smooth,
  strew,
  WHITE,
} from "./silicon-hub-kit";

/** Terrain nodes from 460 m west and 420 m north of the middle of the site. */
export const HUB_LAND = new Land(
  [-460, -420],
  13,
  [
    242, 240, 237, 236, 234, 232, 228, 224, 223, 223, 223, 223, 223, 238, 235,
    233, 232, 232, 230, 227, 224, 223, 222, 222, 222, 222, 233, 232, 230, 229,
    230, 227, 225, 223, 221, 220, 220, 220, 218, 228, 227, 227, 225, 224, 222,
    222, 221, 220, 218, 218, 218, 217, 223, 222, 222, 220, 219, 219, 218, 218,
    217, 217, 217, 217, 216, 220, 219, 218, 217, 216, 215, 215, 216, 216, 216,
    215, 216, 214, 217, 216, 215, 215, 214, 213, 212, 212, 213, 214, 214, 212,
    211, 215, 214, 213, 212, 212, 211, 210, 210, 210, 211, 211, 209, 208, 212,
    211, 211, 210, 210, 209, 209, 209, 208, 208, 209, 208, 206, 210, 209, 209,
    209, 208, 208, 208, 208, 207, 207, 207, 207, 205, 208, 208, 208, 207, 207,
    207, 207, 207, 207, 207, 207, 207, 206, 206, 207, 207, 207, 207, 207, 207,
    207, 207, 207, 207, 207, 208, 208, 208, 206, 206, 207, 207, 207, 208, 208,
    208, 208, 209, 209, 210, 211,
  ],
);
/** Height of the ground at the middle of the site, where the group stands. */
const BASE = 20.8;
/** The ground floor above it. */
const FLOOR = 0.45;

/** The wings stand apart; two storeys of bridges join them further up. */
const FEET: Point[][] = [
  [
    [-83.5, -137],
    [-70.1, -138.7],
    [-61.6, -138.9],
    [-61.6, -152.8],
    [-56.6, -176.5],
    [-84.5, -180.5],
    [-86.3, -155.9],
    [-91, -146.5],
  ],
  [
    [-96.5, -136.2],
    [-97.8, -144.7],
    [-103.8, -158.1],
    [-105.7, -181.3],
    [-133.1, -174.6],
    [-125.9, -153.1],
    [-125.2, -139.5],
    [-113.5, -132.8],
  ],
  [
    [-127.5, -127],
    [-129.5, -137.2],
    [-139.8, -145.1],
    [-152.4, -166.5],
    [-175.8, -149.5],
    [-160.5, -132.1],
    [-156, -117.8],
    [-165.4, -105.3],
    [-177.5, -107.5],
    [-200, -119.5],
    [-210.8, -96.7],
    [-190.1, -88.7],
    [-178, -79.2],
    [-167, -82.2],
    [-150, -88],
    [-131.7, -115.1],
  ],
  [
    [-172.4, -48.2],
    [-182.3, -40],
    [-197.7, -44.4],
    [-218.4, -43.1],
    [-218.4, -70.3],
    [-203.8, -68.3],
    [-178.9, -73],
    [-171.4, -65.2],
  ],
  [
    [-181.2, -33.4],
    [-193.7, -23.4],
    [-216.1, -18],
    [-205.3, 5.7],
    [-185.6, -3.3],
    [-172.3, -6],
    [-160, -17.4],
    [-164, -28.8],
    [-169.8, -30.4],
  ],
];
const BRIDGES: Point[][] = [
  [
    [-83.5, -137],
    [-91, -146.5],
    [-97.8, -144.7],
    [-96.5, -136.2],
  ],
  [
    [-113.5, -132.8],
    [-125.2, -139.5],
    [-129.5, -137.2],
    [-127.5, -127],
  ],
  [
    [-167, -82.2],
    [-178, -79.2],
    [-178.9, -73],
    [-171.4, -65.2],
  ],
  [
    [-172.4, -48.2],
    [-182.3, -40],
    [-181.2, -33.4],
    [-169.8, -30.4],
  ],
];
/** Glass block between the drum and the towers C and D. */
const NECK: Point[] = [
  [-131, -117],
  [-139, -125],
  [-155, -118],
  [-164, -106],
  [-164, -90],
  [-154, -86],
  [-140, -92],
];

interface Core {
  letter: string;
  /** Lettered front, left to right as seen from before it. */
  a: Point;
  b: Point;
  deep: number;
  high: number;
  /** Where the glass strip runs, as a share of the front. */
  slot: number;
}

/** Stair towers round the forecourt. */
const INNER: Core[] = [
  {
    letter: "A",
    a: [-81, -131.4],
    b: [-70.3, -130.2],
    deep: 10,
    high: 38.6,
    slot: 0.5,
  },
  {
    letter: "B",
    a: [-109.8, -127.5],
    b: [-99.2, -129.7],
    deep: 10,
    high: 39.4,
    slot: 0.5,
  },
  {
    letter: "C",
    a: [-131.9, -114.7],
    b: [-126, -121.6],
    deep: 10,
    high: 40.2,
    slot: 0.5,
  },
  {
    letter: "D",
    a: [-155.7, -79.7],
    b: [-153.2, -86],
    deep: 10.5,
    high: 40.2,
    slot: 0.5,
  },
  {
    letter: "E",
    a: [-161.9, -51],
    b: [-161.9, -61.6],
    deep: 10.6,
    high: 39.4,
    slot: 0.5,
  },
  {
    letter: "F",
    a: [-155.6, -19.3],
    b: [-160.2, -30.4],
    deep: 9.6,
    high: 38.6,
    slot: 0.5,
  },
];

/** Stair towers at the tips of the wings, seen from the streets behind. */
const TIPS: Core[] = [
  {
    letter: "A",
    a: [-61.8, -189.7],
    b: [-74.8, -191],
    deep: 13,
    high: 36.6,
    slot: 0.3,
  },
  {
    letter: "B",
    a: [-115.4, -191.4],
    b: [-128.3, -188.2],
    deep: 13,
    high: 36.6,
    slot: 0.3,
  },
  {
    letter: "C",
    a: [-164.8, -170.8],
    b: [-175.1, -163],
    deep: 13,
    high: 36.6,
    slot: 0.3,
  },
  {
    letter: "D",
    a: [-211.3, -119.8],
    b: [-216.9, -107.4],
    deep: 13,
    high: 36.6,
    slot: 0.7,
  },
  {
    letter: "E",
    a: [-226.7, -65.2],
    b: [-227.2, -51.3],
    deep: 13,
    high: 36.6,
    slot: 0.7,
  },
  {
    letter: "F",
    a: [-219.1, -9.7],
    b: [-214.4, 2.5],
    deep: 13,
    high: 36.6,
    slot: 0.7,
  },
];

/** Front of the lobbies from the south round the pond to the north-east. */
const LOBBY = smooth(
  [
    [-143, -46],
    [-143.6, -54],
    [-143.2, -65.9],
    [-138, -77.5],
    [-130.5, -83.5],
    [-125.6, -90],
    [-122, -98.5],
    [-116.5, -107.5],
    [-105, -112.6],
    [-92.1, -115.2],
    [-85, -115.4],
  ],
  3,
);
const DRUM: Point = [-139.9, -99.3];

const POND: Point[] = [
  [-83.1, -84.4],
  [-89.6, -83],
  [-97.2, -80.1],
  [-104.5, -75.8],
  [-109.1, -70.9],
  [-112, -66.1],
  [-113.9, -60.4],
  [-115.6, -53.7],
  [-116.4, -48.3],
  [-116.4, -42.1],
  [-134.4, -34.4],
  [-139.3, -39.7],
  [-140.9, -48],
  [-141.4, -56],
  [-140.8, -66],
  [-136.4, -75.2],
  [-129.2, -80.8],
  [-123.2, -88.6],
  [-119.6, -97.4],
  [-114.6, -105],
  [-104.6, -109.8],
  [-92, -112.6],
  [-80.4, -112.6],
  [-75.8, -110.6],
];

/** Walk along the pond. */
const WALK: Point[] = [
  [-63.6, -74.9],
  [-71.8, -77.4],
  [-80.6, -78.7],
  [-86, -78.1],
  [-91.3, -76.5],
  [-96, -74.1],
  [-100.2, -70.9],
  [-103.7, -67],
  [-106.1, -63.7],
  [-107.9, -60],
  [-109.2, -56.1],
  [-109.9, -52.1],
  [-110, -47.3],
  [-109.4, -42.6],
  [-107.9, -38.1],
  [-105, -32.3],
  [-102.2, -26.8],
];

const STONE = paved("#e3d5b5", 3.4, 0.68, 0.6);
const LINE = paint("#bd8748", 0.5);
const SILVER = paint("#c3c8ca", 0.3);
const SAIL = fabric("#d9c8a4", 0.3);
const NAVY = "#22386a";
const BAR = paint("#23312f");
const RIBBON = facade("#bcc6c8", "#1f5570", {
  pane: 3,
  storey: 4.05,
  band: 0.24,
  pier: 0.03,
  depth: 0.12,
});
const SLOT = facade("#6e787b", "#2a4a58", {
  pane: 1.5,
  storey: 4.05,
  band: 0.12,
  pier: 0.08,
  depth: 0.1,
});
const ROOF = paint("#b3aa9b");
const PLINTH = paint("#d3b172", 0.3);
const WATER = tile("#7ea9bc");

function core(m: Model, words: Lettering, c: Core, inner: boolean) {
  const { a, b, deep, high, slot } = c;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ring = [a, b, before(a, b, l, -deep), before(a, b, 0, -deep)];
  m.solid(ring, inner ? 8 : -1.2, high, STONE, ROOF);
  const w = inner ? 1.9 : 2.8;
  const from = inner ? 13 : 0.8;
  const at = l * slot;
  panel(
    m,
    before(a, b, at - w / 2),
    before(a, b, at + w / 2),
    from,
    high - (inner ? 5.6 : 3.4),
    SLOT,
    0.07,
  );
  words.on(
    a,
    b,
    inner ? l / 2 : l * (slot > 0.5 ? 0.3 : 0.7),
    high - 2.6,
    c.letter,
    2.5,
    NAVY,
  );
  m.fine = true;
  // One brown band runs round the stone at every floor.
  ledges(
    m,
    () => ring,
    Array.from({ length: 9 }, (_, i) => 4 + i * 4.05).filter(
      (y) => y < high - 1 && (!inner || y > 11),
    ),
    0.05,
    0.62,
    LINE,
  );
  m.box(
    [(a[0] + ring[2][0]) / 2, high, (a[1] + ring[2][1]) / 2],
    [2.2, 1.1, 1.6],
    ROOF,
  );
  m.fine = false;
}

/** The wings: ribbons of blue glass under a stone storey set back. */
function wings(m: Model) {
  const attic = facade("#dcc9a2", "#3b4a50", {
    pane: 1.7,
    storey: 3.24,
    band: 0.42,
    pier: 0.42,
    depth: 0.7,
  });
  const slats = louvres("#8d9396", 2.4, 0.3, 0.2);
  for (const p of FEET) {
    m.solid(p, -1.2, 29.5, RIBBON, ROOF);
    m.tower(
      [
        { y: 29.4, p: grow(p, 0.08) },
        { y: 30.6, p: grow(p, 0.08) },
        { y: 30.61, p },
      ],
      SILVER,
      null,
    );
    m.solid(grow(p, -2), 29.5, 33.2, attic, ROOF);
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      // A sunshade of slats leans over the long sides.
      const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (
        Math.hypot(b[0] - a[0], b[1] - a[1]) < 14 ||
        Math.hypot(mid[0] - DRUM[0], mid[1] - DRUM[1]) < 44
      )
        return;
      const side = Math.sign(
        (mid[0] - DRUM[0]) * outward(a, b)[0] +
          (mid[1] - DRUM[1]) * outward(a, b)[1],
      );
      const n = outward(a, b).map((v) => v * (side || 1));
      m.sheet(
        1,
        1,
        (u, v) => [
          a[0] + (b[0] - a[0]) * u + n[0] * (0.2 + v * 2.2),
          30.7 + v * 1.1,
          a[1] + (b[1] - a[1]) * u + n[1] * (0.2 + v * 2.2),
        ],
        slats,
      );
    });
  }
  for (const p of BRIDGES) {
    m.solid(p, 17.2, 27.9, RIBBON, ROOF);
    m.plate({ y: 17.2, p }, DARK);
    for (const [y, h] of [
      [17.1, 1.3],
      [26.4, 1.6],
    ])
      m.tower(
        [
          { y, p: grow(p, 0.08) },
          { y: y + h, p: grow(p, 0.08) },
        ],
        SILVER,
        null,
      );
  }
  m.solid(NECK, 10, 40.4, RIBBON, ROOF);
}

function drum(m: Model) {
  const [x, z] = DRUM;
  const ring = (r: number, n = 40) =>
    oval(r, r, n).map(([u, v]): Point => [x + u, z + v]);
  const band = (r0: number, r1: number, y: number, h: number, look = WHITE) =>
    turned(
      m,
      [x, y, z],
      [
        [r0, 0.12],
        [r1, 0],
        [r1, h],
        [r0, h + 0.02],
      ],
      look,
      44,
    );
  m.solid(
    ring(12.8, 44),
    0,
    31.6,
    facade("#33464f", "#1b567a", {
      pane: 1.83,
      storey: 2.05,
      band: 0.03,
      pier: 0.03,
      depth: 0.05,
    }),
    ROOF,
  );
  // Two wide white floors, thin bands between them and upright fins.
  for (const y of [15.8, 24.2]) band(12.6, 15.9, y, 0.55);
  for (const y of [12, 20, 28.2]) band(12.7, 13, y, 0.5);
  for (let i = 0; i < 22; i++) {
    const t = (i / 22) * Math.PI * 2;
    m.box(
      [x + Math.cos(t) * 12.95, 10, z + Math.sin(t) * 12.95],
      [0.5, 21.6, 0.32],
      WHITE,
      -t,
    );
  }
  m.solid(
    ring(15.7, 44),
    31.6,
    39.6,
    facade("#2b404b", "#17496a", {
      pane: 1.6,
      storey: 1.98,
      band: 0.025,
      pier: 0.02,
      depth: 0.04,
    }),
    ROOF,
  );
  m.plate({ y: 31.62, p: ring(15.8, 44) }, WHITE);
  band(15.6, 16, 31.4, 0.75);
  band(15.6, 15.9, 35.5, 0.5);
  band(15.6, 16.2, 39.3, 0.6);
  m.fine = true;
  turned(
    m,
    [x, 38.2, z],
    [
      [17.6, 0],
      [17.8, 0.1],
      [17.6, 0.2],
      [17.5, 0.1],
      [17.6, 0],
    ],
    STEEL,
    40,
  );
  for (let i = 0; i < 20; i++) {
    const t = (i / 20) * Math.PI * 2;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    m.bar(
      [
        [x + c * 15.9, 38.9, z + s * 15.9],
        [x + c * 17.6, 38.3, z + s * 17.6],
      ],
      0.06,
      STEEL,
      4,
    );
  }
  m.fine = false;
  // The glass core of the crown narrows in steps up to the mast.
  const glass = facade("#e2e6e6", "#1c5c86", {
    pane: 2.5,
    storey: 4.05,
    band: 0.11,
    pier: 0.03,
    depth: 0.05,
  });
  for (const [r, y0, y1] of [
    [11.9, 39.6, 52],
    [9.8, 52, 56],
    [7.8, 56, 60],
    [5.8, 60, 64],
    [3.8, 64, 67.6],
  ])
    m.solid(ring(r, 26), y0, y1, glass, ROOF);
  turned(
    m,
    [x, 66.4, z],
    [
      [1.7, 0],
      [1.7, 5],
      [1.35, 5.2],
      [1.35, 9.4],
      [0.5, 9.8],
      [0.42, 18],
      [0.2, 27.4],
      [0, 27.6],
    ],
    WHITE,
    10,
  );
  m.box([x, 94, z], [0.35, 0.4, 0.35], lamp("#ff3020", 1));
}

/** Tiers of leaves: how many, foot and tip as radius and height, half width. */
const TIERS = [
  [20, 12.2, 39.7, 15.6, 54.3, 1.65],
  [20, 10.6, 47, 12.8, 59, 1.5],
  [18, 8.8, 52.5, 10.2, 63.2, 1.35],
  [14, 6.8, 57, 7.8, 67.2, 1.2],
  [10, 4.4, 61.5, 5.3, 70.8, 1],
];

/** Steel leaves, white by day and lit in blue and violet at night. */
function crown() {
  const position: number[] = [];
  const index: number[] = [];
  const steps = [
    [0, 0.2, 0],
    [0.44, 0.28, 0],
    [0.62, 0.8, 0.08],
    [0.76, 1, 0.26],
    [0.9, 0.66, 0.62],
    [1, 0, 1],
  ];
  TIERS.forEach(([n, r0, y0, r1, y1, half], tier) => {
    for (let i = 0; i < n; i++) {
      const t = ((i + (tier % 2) / 2) / n) * Math.PI * 2;
      const [c, s] = [Math.cos(t), Math.sin(t)];
      const first = position.length / 3;
      for (const [k, wide, lean] of steps) {
        const r = r0 + (r1 - r0) * lean;
        const y = y0 + (y1 - y0) * k;
        for (const side of [-1, 0, 1]) {
          const q = r + (side ? 0 : 0.5 * wide);
          const w = side * wide * half;
          position.push(DRUM[0] + c * q - s * w, y, DRUM[1] + s * q + c * w);
        }
      }
      for (let k = 0; k + 1 < steps.length; k++)
        for (const j of [0, 1]) {
          const a = first + k * 3 + j;
          index.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
        }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  // Folded along the middle: each half keeps its own light.
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return new THREE.Mesh(
    flat,
    patch(
      new THREE.MeshStandardMaterial({
        color: "#cbcac5",
        roughness: 0.5,
        side: THREE.DoubleSide,
      }),
      "dubai-crown",
      {
        vertexHead: "varying float vUp;",
        vertexMain: "vUp = position.y;",
        fragmentHead: "varying float vUp;",
        color: /* glsl */ `
float tip = smoothstep(40., 70., vUp);
gGlow += mix(vec3(.05, .13, .95), vec3(.5, .42, 1.), tip * .75 + .25 * smoothstep(41., 54., vUp)) * uNight * .8;`,
      },
    ),
  );
}

/** The leaning glass: share of its lean at each height. */
const GLASS_WALL: Point[] = [
  [0, 0.7],
  [0.28, 2.6],
  [0.56, 4.5],
  [0.8, 6.4],
  [0.9, 8.3],
  [0.55, 10.2],
];

/** Curved lobby of leaning glass, stone walls and halls at both ends. */
function lobbies(m: Model) {
  const n = LOBBY.length - 1;
  const lit = finned("#2c4144", "#35686a", 1.3, 1.9);
  const walls = LOBBY.map((_, i) => {
    // The glass leans out over the doors and in towards both ends.
    const t = (i / n - 0.5) * 2;
    return Math.cos(t * Math.PI) * 1.3 + 0.5;
  });
  const lines = new Map<number, Point[]>();
  const near = (d: number) => {
    const line = lines.get(d) ?? moved(LOBBY, d);
    lines.set(d, line);
    return line;
  };
  const loft = (
    /** Metres before the wall, share of its lean, height. */
    profile: [number, number, number][],
    finish: typeof lit,
  ) => {
    const high = profile[profile.length - 1][2] - profile[0][2];
    m.sheet(
      n,
      profile.length - 1,
      (u, v) => {
        const i = Math.round(u * n);
        const [out, lean, y] = profile[Math.round(v * (profile.length - 1))];
        const [x, z] = LOBBY[i];
        const [p, q] = near(1)[i];
        const d = out + lean * walls[i];
        return [x + (p - x) * d, y, z + (q - z) * d];
      },
      finish,
      [104, Math.max(high, 1)],
    );
  };
  loft(
    [
      [0.8, 0, -1],
      [0.8, 0, 0.7],
      [0, 0, 0.72],
    ],
    PLINTH,
  );
  loft(
    GLASS_WALL.map(([lean, y]): [number, number, number] => [0, lean, y]),
    lit,
  );
  // Upright bars of the glass.
  m.fine = true;
  for (let k = 1; k < 78; k++) {
    const at = (k / 78) * n;
    const i = Math.min(Math.floor(at), n - 1);
    const t = at - i;
    const e = Math.hypot(
      LOBBY[i + 1][0] - LOBBY[i][0],
      LOBBY[i + 1][1] - LOBBY[i][1],
    );
    const spot = (lean: number, y: number, side: number): Vec => {
      const f = t + side / e;
      const q = [0, 1].map((j) => {
        const [x, z] = LOBBY[i + j];
        const [u, v] = near(1)[i + j];
        const d = 0.05 + lean * walls[i + j];
        return [x + (u - x) * d, z + (v - z) * d];
      });
      return [
        q[0][0] + (q[1][0] - q[0][0]) * f,
        y,
        q[0][1] + (q[1][1] - q[0][1]) * f,
      ];
    };
    m.sheet(
      1,
      GLASS_WALL.length - 1,
      (u, v) => {
        const [lean, y] = GLASS_WALL[Math.round(v * (GLASS_WALL.length - 1))];
        return spot(lean, y, (u - 0.5) * 0.09);
      },
      BAR,
    );
  }
  m.fine = false;
  loft(
    [
      [0.1, 0.55, 10.2],
      [0.12, 0.55, 10.75],
      [-0.9, 0.55, 10.8],
      [-12, 0, 11],
    ],
    SILVER,
  );
  // Slatted white canopy over the doors.
  const shade = moved(LOBBY, 4.4).slice(9, 22);
  const inner = moved(LOBBY, 1.9).slice(9, 22);
  m.sheet(
    shade.length - 1,
    1,
    (u, v) => {
      const i = Math.round(u * (shade.length - 1));
      const [x, z] = v > 0.5 ? inner[i] : shade[i];
      return [x, 7.9, z];
    },
    louvres("#eef0ee", 3, 0.3),
  );
  shade.forEach(([x, z], i) => {
    if (i % 2) return;
    const [u, v] = inner[i];
    m.bar(
      [
        [u + (u - x) * 0.6, 8.1, v + (v - z) * 0.6],
        [x + (x - u) * 0.12, 8.1, z + (z - v) * 0.12],
      ],
      0.16,
      WHITE,
      4,
    );
  });
  // Stone walls with two brown bands end the glass.
  for (const path of [
    [
      [-136.1, -29.7],
      [-142.4, -39.6],
      [-143.9, -47],
    ],
    [
      [-86, -116],
      [-79.4, -115.3],
      [-68.7, -111.6],
    ],
  ] as Point[][])
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b] = [path[i], path[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      block(m, a, b, [0, l + 0.2], [-1.2, 10.9], [-1.2, 0.9], STONE);
      for (const y of [3.4, 8])
        block(m, a, b, [0, l + 0.2], [y, y + 0.75], [0.9, 0.95], LINE);
    }
  // Halls behind an arched window between tall piers, under a tent.
  for (const [a, b, back] of [
    [[-155.9, -19.4], [-136.1, -29.7], 14],
    [[-68.7, -111.6], [-63.3, -129.5], 15],
  ] as [Point, Point, number][]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    block(m, a, b, [0.4, l - 0.4], [-1.2, 9], [-back, -0.6], STONE);
    const teal = facade("#26383a", "#3f7f78", {
      pane: 1.9,
      storey: 1.55,
      band: 0.05,
      pier: 0.05,
      depth: 0.05,
    });
    for (const r of [0, 3.6, l - 4.7, l - 1.1]) {
      block(m, a, b, [r, r + 1.1], [-1.2, 11.6], [-1.4, 0.3], STONE);
      for (const y of [3.4, 8])
        block(m, a, b, [r - 0.03, r + 1.13], [y, y + 0.75], [0.3, 0.34], LINE);
    }
    panel(m, before(a, b, 1.1), before(a, b, 3.6), 0, 11, teal, -0.2);
    panel(m, before(a, b, l - 3.6), before(a, b, l - 1.1), 0, 11, teal, -0.2);
    const [r0, r1] = [4.7, l - 4.7];
    const arch = (u: number) => 9 + 2.3 * (1 - (2 * u - 1) ** 2);
    m.sheet(
      10,
      1,
      (u, v) => {
        const [x, z] = before(a, b, r0 + (r1 - r0) * u, 0.05);
        return [x, arch(u) * v, z];
      },
      teal,
    );
    m.sheet(
      10,
      1,
      (u, v) => {
        const [x, z] = before(a, b, r0 + (r1 - r0) * u, 0.3 - v * (back - 1));
        return [x, arch(u) + 0.15 - v * 1.2, z];
      },
      SILVER,
    );
    // The tent hangs from two raking masts.
    const [px, pz] = before(a, b, l / 2, -6);
    const corners = [
      before(a, b, 3, -0.5),
      before(a, b, l - 3, -0.5),
      before(a, b, l - 3, -back + 1),
      before(a, b, 3, -back + 1),
    ];
    corners.forEach((c, i) => {
      const e = corners[(i + 1) % 4];
      m.sheet(
        2,
        3,
        (u, v) => {
          const [x, z] = [c[0] + (e[0] - c[0]) * u, c[1] + (e[1] - c[1]) * u];
          return [px + (x - px) * v, 16.4 - 5 * v ** 0.62, pz + (z - pz) * v];
        },
        SAIL,
      );
      m.fine = true;
      m.bar(
        [
          [c[0], 11, c[1]],
          [px, 16.5, pz],
        ],
        0.11,
        WHITE,
        5,
      );
      m.fine = false;
    });
  }
  // Little sails stand behind the edge of the roof.
  const rim = moved(LOBBY, -1.6);
  m.fine = true;
  for (let i = 1; i < n; i += 2) {
    const [x, z] = rim[i];
    const [u, v] = near(1)[i];
    const [ox, oz] = [LOBBY[i][0] - u, LOBBY[i][1] - v];
    m.sheet(
      1,
      1,
      (q, w) => [
        x + ox * 4.2 * q * (1 - w),
        10.8 + w * 2.3,
        z + oz * 4.2 * q * (1 - w),
      ],
      SAIL,
    );
    m.bar(
      [
        [x + ox * 4.4, 10.8, z + oz * 4.4],
        [x - ox * 0.5, 13.2, z - oz * 0.5],
      ],
      0.09,
      WHITE,
      5,
    );
  }
  m.fine = false;
  // Doors in a frame that leans with the glass.
  const [a, b]: Point[] = [
    [-129.4, -82],
    [-123.6, -89.3],
  ];
  block(
    m,
    a,
    b,
    [0.4, 9],
    [0, 3.7],
    [-1, 1.5],
    finned("#d8dddc", "#33484a", 1.5, 3.7),
  );
  for (const r of [0, 8.8])
    block(m, a, b, [r, r + 0.6], [0, 4.2], [-1, 1.8], SILVER);
  block(m, a, b, [0, 9.4], [3.7, 4.2], [-1, 1.8], SILVER);
}

/** Pond, glass bridge and paving before the doors. */
function forecourt(m: Model) {
  m.solid(POND, -1.2, -0.22, PLINTH, WATER);
  m.run(
    POND.slice(0, 12).map(([x, z]): Vec => [x, 0, z]),
    [
      [0.35, -1],
      [0.35, 0],
      [-0.35, 0],
      [-0.35, -1],
    ],
    paint("#8fb0c4"),
  );
  // Bridge of glass and steel gratings to the doors.
  const [a, b]: Point[] = [
    [-106.4, -69.2],
    [-126.2, -86],
  ];
  block(m, a, b, [0, 25.6], [-0.1, 0.4], [-2.6, 2.6], STEEL);
  block(
    m,
    a,
    b,
    [0, 25.6],
    [0.4, 0.44],
    [-2.4, 2.4],
    finned("#7f8c84", "#3f5f58", 1.3, 0.24),
  );
  m.fine = true;
  for (const side of [-2.5, 2.5]) {
    const line = [0, 3.6, 7.2, 10.8, 14.4, 18, 21.6].map((r) =>
      before(a, b, r, side),
    );
    for (const [x, z] of line) m.box([x, 0.4, z], [0.09, 1.1, 0.09], STEEL);
    m.bar(
      [line[0], line[line.length - 1]].map(([x, z]): Vec => [x, 1.5, z]),
      0.045,
      STEEL,
      5,
    );
    block(
      m,
      a,
      b,
      [0, 21.6],
      [0.55, 1.35],
      [side - 0.01, side + 0.01],
      tile("#a9c3c0"),
    );
  }
  m.fine = false;
  // Brown flagstones between the bridge and the drive.
  const flag = paved("#b08a62", 0.9, 0.45, 0.2);
  const g = HUB_LAND.at(-103, -66) - BASE - FLOOR;
  block(
    m,
    before(a, b, -9),
    before(a, b, 0),
    [0, 9.2],
    [g - 0.5, g + 0.16],
    [-4.4, 4.4],
    flag,
  );
  m.run(
    WALK.map(([x, z]): Vec => [x, HUB_LAND.at(x, z) - BASE - FLOOR, z]),
    [
      [1.3, -0.1],
      [1.3, 0.13],
      [-1.3, 0.13],
      [-1.3, -0.1],
    ],
    paved("#978c7c", 0.6, 0.3, 0.2),
  );
  // Grass between the walk and the water.
  const bank = strew(WALK.slice(1, 15), 3.4, 0);
  const shore = strew(POND.slice(0, 10), 2.75, 0);
  const n = Math.min(bank.length, shore.length) - 1;
  m.sheet(
    n,
    1,
    (u, v) => {
      const i = Math.round(u * n);
      const [x, z] = v ? shore[i].at : bank[i].at;
      return [x, HUB_LAND.at(x, z) - BASE - FLOOR + 0.1, z];
    },
    LAWN,
  );
  // Lawn with a low hedge inside the loop of the drive.
  const lawn = oval(12.6, 12.6, 28).map(
    ([x, z]): Point => [-81.8 + x, -50 + z],
  );
  const h = HUB_LAND.at(-82, -50) - BASE - FLOOR;
  m.solid(lawn, h - 0.5, h + 0.22, paint("#a39d90"), LAWN);
}

/** Middles of the double rows of cars, from the north round to the south-west. */
const ROWS: [Point, Point][] = [
  [
    [-30, -157.5],
    [20, -148.5],
  ],
  [
    [-46, -140.3],
    [18, -128.6],
  ],
  [
    [-51, -116.8],
    [12, -104.2],
  ],
  [
    [-51, -93.4],
    [4, -77.8],
  ],
  [
    [-45, -71.4],
    [-6, -51.4],
  ],
  [
    [-52, -51],
    [-20, -27.5],
  ],
  [
    [-90, -11.5],
    [-65, 24.5],
  ],
  [
    [-113.5, -13],
    [-90, 38.5],
  ],
  [
    [-137.5, -4],
    [-115, 51.5],
  ],
  [
    [-160, 5.6],
    [-137, 63],
  ],
];

/** Cream sails over the parked cars, hung from white masts. */
function carport(m: Model) {
  m.fine = true;
  for (const [a, b] of ROWS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.round(l / 7.8);
    for (let i = 0; i < n; i++) {
      const [r0, r1] = [(l * i) / n, (l * (i + 1)) / n];
      const y = HUB_LAND.at(...before(a, b, (r0 + r1) / 2)) - BASE;
      m.sheet(
        8,
        1,
        (u, v) => {
          const [x, z] = before(
            a,
            b,
            r0 + 0.15 + (r1 - r0 - 0.3) * u,
            5 - v * 10,
          );
          return [x, y + 2.75 + Math.sin(u * Math.PI) * 1.35, z];
        },
        SAIL,
      );
      const [x, z] = before(a, b, r0);
      m.box([x, y - 0.3, z], [0.24, 8.4, 0.24], WHITE);
      for (const side of [-4.6, 4.6]) {
        const [u, v] = before(a, b, r0, side);
        m.bar(
          [
            [x, y + 7.9, z],
            [u, y + 2.8, v],
          ],
          0.06,
          WHITE,
          3,
        );
      }
      const [p, q] = [before(a, b, r0, -4.9), before(a, b, r0, 4.9)];
      m.bar(
        [
          [p[0], y + 2.72, p[1]],
          [q[0], y + 2.72, q[1]],
        ],
        0.09,
        WHITE,
        4,
      );
    }
  }
  m.fine = false;
}

export function siliconHub() {
  const m = new Model(700);
  const words = new Lettering();
  m.at(0, FLOOR, 0, 0, () => {
    wings(m);
    for (const c of INNER) core(m, words, c, true);
    for (const c of TIPS) core(m, words, c, false);
    drum(m);
    lobbies(m);
    forecourt(m);
  });
  carport(m);
  const group = m.build();
  const top = new THREE.Group();
  top.add(crown());
  top.position.y = FLOOR;
  const letters = words.build(900);
  letters.position.y = FLOOR;
  group.add(top, letters);
  return group;
}

/** Middle of the avenue that runs up to the headquarters. */
export const AVENUE: Point = [-303, -226];
/** Clipped trees and flowers on the median of 51 Street, seen on -055. */
export function siliconAvenue() {
  const m = new Model(500);
  const ground = HUB_LAND.at(...AVENUE);
  // Between the two mapped carriageways.
  const middle: [Point, Point] = [
    [-262.7, -194],
    [-347, -262.8],
  ];
  m.at(-AVENUE[0], -ground, -AVENUE[1], 0, () => {
    // Lawn between two borders of petunias.
    const strip = (off: number, half: number, high: number, look: Finish) =>
      m.run(
        moved(
          [middle[0], mix(...middle, 0.33), mix(...middle, 0.67), middle[1]],
          off,
        ).map(([x, z]): Vec => [x, HUB_LAND.at(x, z) + 0.1, z]),
        [
          [half, -0.1],
          [half * 0.7, high],
          [-half * 0.7, high],
          [-half, -0.1],
        ],
        look,
      );
    strip(0, 2.1, 0.09, LAWN);
    strip(-1.95, 0.4, 0.38, PETUNIA);
    strip(1.95, 0.4, 0.38, PETUNIA);
    for (const side of [-1, 1])
      for (const { at } of strew(moved(middle, side * 1.8), 9.2, 4)) {
        const y = HUB_LAND.at(...at) + 0.12;
        clipped(m, [at[0], y, at[1]], 1.32, 2.1);
      }
  });
  return m.fineOnly(700);
}
