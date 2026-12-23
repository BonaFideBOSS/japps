// Where every block of Dubai Design District stands and how its walls are
// shaded, read off photographs wall by wall.
import { type Finish, grow, Model, paved, type Vec } from "./coat";
import {
  type Block,
  BRIM,
  block,
  column,
  FOOT,
  GLASS,
  glazing,
  line,
  offices,
  PLATE,
  Plates,
  ROOF,
  ROW,
  SCREEN,
  SOFFIT,
  SPANDREL,
  shopFloor,
  vault,
  walk,
  woven,
} from "./d3-blocks";
import type { Point } from "./kit";

const EDGE = 7.45;

// ----- the ten outlines, corner by corner, anticlockwise -----
export const TWO: Point[] = [
  [-491.3, -68.4],
  [-480.8, -133.8],
  [-507.8, -144.9],
  [-519, -134.7],
  [-515.2, -72.6],
];
export const THREE_: Point[] = [
  [-456.3, -122.8],
  [-463.5, -126.8],
  [-473.7, -62.1],
  [-446.5, -58.1],
  [-432.1, -90.9],
  [-438.4, -109.4],
  [-443.8, -114],
  [-449.5, -118.3],
];
export const FOUR: Point[] = [
  [-526.3, -186.5],
  [-515, -172.7],
  [-475.4, -159.3],
  [-467.1, -208.8],
  [-529.2, -236.9],
];
export const FIVE: Point[] = [
  [-391.3, -176.3],
  [-442.9, -206.5],
  [-452.6, -151.4],
  [-443.9, -146.1],
  [-435.3, -140.5],
  [-428.5, -135.6],
  [-421.8, -130.4],
  [-409.8, -135],
];
export const SIX: Point[] = [
  [-526.5, -248],
  [-466.8, -237.1],
  [-456.7, -294],
  [-470.7, -299.8],
  [-484.4, -304.4],
  [-496.7, -307.6],
  [-509.2, -310],
  [-521.7, -311.7],
  [-530.3, -303.5],
];
export const SEVEN: Point[] = [
  [-424.6, -282.8],
  [-437.3, -289.8],
  [-446.2, -237],
  [-387.1, -189.2],
  [-372.5, -220.5],
  [-374.3, -240.1],
  [-382.6, -249.3],
  [-391.6, -258],
  [-401, -266.2],
  [-412.5, -274.9],
];
export const EIGHT: Point[] = [
  [-531.2, -394.7],
  [-528.9, -347.9],
  [-514.5, -340.2],
  [-506.6, -339.9],
  [-493.8, -387.8],
  [-476.7, -383.9],
  [-477.6, -333.5],
  [-453.5, -325.1],
  [-442.9, -388.4],
  [-454.8, -393.1],
  [-466.8, -398.2],
  [-479, -402.5],
  [-491.4, -405.9],
  [-504, -408.5],
  [-516.8, -410.3],
];
export const TEN: Point[] = [
  [-348.8, -263.9],
  [-338.4, -285.7],
  [-346.3, -299.3],
  [-355.2, -312.3],
  [-364.9, -324.8],
  [-375.4, -336.5],
  [-384.2, -345.3],
  [-393.6, -353.6],
  [-403.3, -361.4],
  [-413.5, -368.6],
  [-423.2, -307.5],
  [-404.1, -296.2],
  [-384.8, -318],
  [-375.6, -307.5],
  [-389.4, -286.4],
  [-361.6, -262.2],
];

/** Street wall of the tall block. */
export const TALL_STREET: Point[] = [
  [-476.4, 11.4],
  [-455.3, -32.7],
  [-448.4, -47.2],
];

// ----- plates, storey by storey from the top -----
/** East wall of the tall block. */
const TALL_EAST = [
  "a.bbcb.a..acbcbbcb.a..a",
  "abc.bc..c..b.bc.bc..c.b",
  "a.ac.a.d.bd.c.ac.a.d.bd",
  "..b..b.a..a.a.b..b.a..a",
  "cdacda.da.dacdacda.d..d",
  ".b.db..a.d.d.b.db..a.d.",
];
const TALL_WEST = [
  "ac.ab.ca.bc.adc.a.cb.a",
  "c.da.b.dac.b.ca.bd.ac.",
  ".ab.cdab.a.cb.da.c.bca",
  "ca.b.a.cd.ab.c.da.b.ac",
  "a.cd.ab.c.ba.cda.b.ca.",
  ".ca.b.cd.a.bc.a.db.a.c",
];
const THREE_NORTH = [
  "bc.bcbc.bc",
  "d.a.a..a..",
  "dabc.bcbc.",
  ".a.abc..a.",
  "d.bcdbcbcd",
  ".aa.b..a.b",
];
const THREE_CORNER = [
  "cbc.bc.",
  "b.bc.b.",
  "bc.aca.",
  ".a.b.a.",
  "acdacd.",
  "d.b.db.",
];
const THREE_EAST = [
  "cbcbbcb.a..a.",
  "b.bc..c.bc.b.",
  "bc.a.c.a.bd.a",
  ".a.b.b.a..a.a",
  "acdacb.d.a.d.",
  "d.c.b.a.d.b.d",
];
const FIVE_SOUTH = [
  ".d.a.a.d.b.aac",
  "..b.b.c.b.bcca",
  ".b.b.c.b.d.cca",
  "..b.a.acb.daac",
  ".d.a.a.d.b.aac",
];
const FOUR_SOUTH = [
  "bbdda.c.a.c.b.a",
  "ddbda.c..d.b.c.",
  "ddbd.c.a.ab..d.",
  "bbdb..a..b.d.a.",
  "bbdb.a.c.a..c.b",
];
const TEN_EAST = [
  "bcb.b..bcbcbcbcb.",
  "..bcbccbcbc..bcb.",
  ".c..b..b.bcb.bcb.",
  "bc.bc.cb.bc.cbcb.",
];
const TEN_NORTH = [
  ".b.bcbcbcbcbcbcb.b.",
  ".bcbcbc..bcbc..bc.c",
  ".b.b.bcb.bcbc.c..b.",
  ".bcb.bc.cbcb.bc.bc.",
];
const EIGHT_CORNER = ["dada.ad", ".adada.", ".adadad", "d..a.a."];

const flip = (rows: string[]) =>
  rows.map((r) =>
    [...r]
      .reverse()
      .map((k) => "badc"["abcd".indexOf(k)] ?? ".")
      .join(""),
  );

/** Few plates only, on the walls round the garden. */
const FOUR_EAST = [
  "..c.b.d..b...c.b..",
  "...a.a..c.d....a..",
  "..c....b....c..d..",
  "....d.....a...b...",
  "..b....c....b..c..",
];

/** Cut a corner of an outline back by `d` metres along both walls. */
function cut(ring: Point[], corner: number, d: number) {
  const n = ring.length;
  const b = ring[corner];
  const to = (a: Point): Point => {
    const l = Math.hypot(a[0] - b[0], a[1] - b[1]);
    return [b[0] + ((a[0] - b[0]) * d) / l, b[1] + ((a[1] - b[1]) * d) / l];
  };
  return [
    ...ring.slice(0, corner),
    to(ring[(corner + n - 1) % n]),
    to(ring[(corner + 1) % n]),
    ...ring.slice(corner + 1),
  ];
}

const inside = (ring: Point[], corners: number[]) => {
  const p = grow(ring, -1.1);
  return corners.map((k) => p[k]);
};

const BLOCKS: Block[] = [
  {
    ring: TWO,
    rows: 6,
    walls: [
      { path: line(TWO, 0, 1) },
      { path: line(TWO, 1, 2), plates: flip(THREE_NORTH) },
      { path: line(TWO, 2, 3), plates: woven("CDADA", 6) },
      { path: line(TWO, 3, 4), plates: woven("DBDDBDBCACCACCDBACDCDB", 6) },
      { path: line(TWO, 4, 5) },
    ],
    foot: cut(grow(TWO, -0.9), 1, 6),
    columns: inside(TWO, [1]),
    fins: [TWO[0], TWO[1], TWO[2], TWO[4]],
  },
  {
    ring: THREE_,
    rows: 6,
    walls: [
      { path: line(THREE_, 5, 1), plates: THREE_NORTH },
      { path: line(THREE_, 1, 2) },
      { path: line(THREE_, 2, 3) },
      { path: line(THREE_, 3, 4), plates: THREE_EAST },
      { path: line(THREE_, 4, 5), plates: THREE_CORNER },
    ],
    foot: cut(grow(THREE_, -0.9), 1, 6),
    columns: inside(THREE_, [1]),
    fins: [THREE_[1], THREE_[2], THREE_[3], THREE_[4], THREE_[5]],
  },
  {
    ring: FOUR,
    rows: 5,
    pale: true,
    walls: [
      { path: line(FOUR, 0, 1), plates: woven("ACACAC", 5) },
      { path: line(FOUR, 1, 2), plates: FOUR_SOUTH },
      { path: line(FOUR, 2, 3), plates: FOUR_EAST },
      { path: line(FOUR, 3, 4) },
      { path: line(FOUR, 4, 5), plates: woven("BDDBCACACCDBDDBACA", 5) },
    ],
    foot: cut(grow(FOUR, -0.9), 2, 6),
    columns: inside(FOUR, [2]),
    fins: [FOUR[1], FOUR[2], FOUR[4]],
  },
  {
    ring: FIVE,
    rows: 5,
    pale: true,
    walls: [
      { path: line(FIVE, 0, 1) },
      { path: line(FIVE, 1, 2) },
      { path: line(FIVE, 2, 6), plates: FIVE_SOUTH },
      { path: line(FIVE, 6, 7), plates: woven("DCACA", 5) },
      { path: line(FIVE, 7, 8), plates: woven("CCDBCCACCADBDDBD", 5) },
    ],
    foot: cut(grow(FIVE, -0.9), 2, 7),
    columns: inside(FIVE, [2]),
    fins: [FIVE[0], FIVE[1], FIVE[2], FIVE[6], FIVE[7]],
  },
  {
    ring: SIX,
    rows: 5,
    pale: true,
    walls: [
      { path: line(SIX, 0, 1) },
      { path: line(SIX, 1, 2) },
      { path: line(SIX, 2, 7), plates: woven("...................BACA", 5) },
      { path: line(SIX, 7, 8), plates: woven("ACAC", 5) },
      { path: line(SIX, 8, 9), plates: woven("DBDDBDBCACCACCDBACDC", 5) },
    ],
    foot: cut(grow(SIX, -0.9), 0, 7),
    columns: inside(SIX, [0]),
    fins: [SIX[0], SIX[2], SIX[7]],
  },
  {
    ring: SEVEN,
    rows: 5,
    pale: true,
    walls: [
      { path: line(SEVEN, 4, 1) },
      { path: line(SEVEN, 1, 2) },
      { path: line(SEVEN, 2, 3) },
      { path: line(SEVEN, 3, 4), plates: woven("CCDBCCACDBDD", 5) },
    ],
    foot: cut(grow(SEVEN, -0.9), 3, 6),
    columns: inside(SEVEN, [3]),
    fins: [SEVEN[1], SEVEN[2], SEVEN[3], SEVEN[4]],
  },
  {
    ring: EIGHT,
    rows: 4,
    walls: [
      { path: line(EIGHT, 0, 1), plates: woven("DBDDBCACCADBACDBD", 4) },
      { path: line(EIGHT, 1, 3) },
      { path: line(EIGHT, 3, 4) },
      { path: line(EIGHT, 4, 5) },
      { path: line(EIGHT, 5, 6) },
      { path: line(EIGHT, 6, 7) },
      { path: line(EIGHT, 7, 8) },
      { path: line(EIGHT, 8, 14), plates: TEN_NORTH },
      { path: line(EIGHT, 14, 15), plates: EIGHT_CORNER },
    ],
    brim: true,
    fins: [EIGHT[0], EIGHT[7], EIGHT[8]],
  },
];

/** The long bowed block on the north square, with a gate through its front. */
function bowed(m: Model, folded: Plates) {
  const top = FOOT + 4 * ROW;
  const front = line(TEN, 1, 9);
  const long = 112.7;
  const [g0, g1] = [47.4, 58.8];
  const part = (s0: number, s1: number): Point[] => {
    const n = Math.max(Math.round((s1 - s0) / 9), 1);
    return Array.from(
      { length: n + 1 },
      (_, i) => walk(front, s0 + ((s1 - s0) * i) / n)[0],
    );
  };
  const back = (s: number, d: number): Point => {
    const [q, o] = walk(front, s);
    return [q[0] - o[0] * d, q[1] - o[1] * d];
  };
  // Shop floor: flush in the south, behind round columns in the north.
  const inner = grow(TEN, -0.9);
  const north = Array.from({ length: 7 }, (_, i) => g1 + 4 + i * 8);
  shopFloor(m, [
    ...inner.slice(0, 1),
    back(0.6, 0.9),
    back(16, 0.9),
    back(32, 0.9),
    back(g0, 0.9),
    back(g0, 14),
    back(g1, 14),
    back(g1, 4.5),
    back(75, 4.5),
    back(92, 4.5),
    back(long - 1, 4.5),
    ...inner.slice(10),
  ]);
  for (const s of north) {
    const [x, z] = back(s, 1.2);
    column(m, x, z, EDGE);
  }
  m.plate({ y: EDGE, p: TEN }, SOFFIT);
  const band = (y0: number, y1: number) =>
    m.tower(
      [
        { y: y0, p: TEN },
        { y: y1, p: TEN },
      ],
      SPANDREL,
      null,
    );
  band(EDGE, FOOT);
  band(top, top + 1.1);
  offices(m, { path: part(0, g0), plates: TEN_EAST }, 4, folded);
  offices(m, { path: part(g1, long), plates: TEN_NORTH }, 4, folded);
  for (const [i, j] of [
    [9, 10],
    [10, 11],
    [11, 12],
    [12, 13],
    [13, 14],
    [14, 15],
    [15, 16],
  ])
    offices(m, { path: line(TEN, i, j) }, 4, folded);
  offices(
    m,
    { path: line(TEN, 0, 1), plates: woven("CDBACCDB", 4) },
    4,
    folded,
  );
  // Two terraces over each other, each two storeys high.
  const deep = 5;
  glazing(m, [back(g0, deep), back(g1, deep)], FOOT, 4);
  for (const s of [g0, g1]) {
    const [a, b] = [back(s, 0), back(s, deep)];
    glazing(m, s === g0 ? [a, b] : [b, a], FOOT, 4);
  }
  for (const y of [FOOT + 0.02, FOOT + 2 * ROW, top - 0.3]) {
    const p = [back(g0, 0), back(g1, 0), back(g1, deep), back(g0, deep)];
    m.solid(p, y - 0.35, y, SPANDREL, SOFFIT);
    m.plate({ y: y - 0.35, p }, SOFFIT);
  }
  m.tower(
    [
      { y: top + 1.1, p: TEN },
      { y: top + 1.9, p: grow(TEN, 1.7) },
      { y: top + 3.3, p: grow(TEN, 1.8) },
      { y: top + 3.35, p: grow(TEN, 1.5) },
      { y: top + 2.9, p: grow(TEN, 1.4) },
    ],
    BRIM,
    ROOF,
  );
}

// ----- the tall block: two slabs with a gap, joined high up -----
const LEAN = 6.5;
const HIGH = FOOT + 12 * ROW;
const CLAD = paved("#b4b2ab", 1.6, 3.9, 0.3);
const CLAD_DIM = paved("#93938f", 1.6, 3.9, 0.2);

/**
 * The upper four storeys: triangular bays, one long pane and one short. From
 * the south corner to the north one; `east` tells which way the wall looks.
 */
function sawtooth(
  m: Model,
  south: Point,
  north: Point,
  east: boolean,
  folded: Plates,
) {
  const [y0, y1] = [FOOT + 7 * ROW, FOOT + 11 * ROW];
  const l = Math.hypot(north[0] - south[0], north[1] - south[1]);
  const u = [(north[0] - south[0]) / l, (north[1] - south[1]) / l];
  const out = walk(east ? [south, north] : [north, south], 1)[1];
  const n = 11;
  const step = (l - 10.5) / n;
  const at = (s: number, o: number): Point => [
    south[0] + u[0] * s + out[0] * o,
    south[1] + u[1] * s + out[1] * o,
  ];
  // Walls are listed left to right as seen from outside.
  const seen = (p: Point[]) => (east ? p : p.reverse());
  // The first metres lie behind the pale strip of the end wall.
  const zig: Point[] = [at(4.2, 0), at(8, 0)];
  for (let k = 0; k < n; k++) {
    const s = 8 + k * step;
    zig.push(at(s + 1, 1.7), at(s + step, 0));
  }
  zig.push(at(l, 0));
  for (let i = 1; i < zig.length; i++)
    glazing(m, seen([zig[i - 1], zig[i]]), y0, 4);
  // A bent plate on the edge of every bay and storey.
  for (let k = 0; k < n; k++)
    for (let r = 0; r < 4; r++) {
      const s = 8 + k * step + 1;
      const y = y0 + r * ROW + 0.4;
      const point = (q: number, h: number, o: number): Vec => {
        const [x, z] = at(q, 1.7 + o);
        return [x, h, z];
      };
      folded.add(point, out, [s, s + 2.3], [y, y + ROW], "a");
    }
  const floor = seen([...zig, at(l, -3), at(4.2, -3)]);
  m.plate({ y: y1, p: floor }, SOFFIT);
  m.solid(floor, y0 - 0.4, y0, SPANDREL, SOFFIT);
  m.plate({ y: y0 - 0.4, p: floor }, SOFFIT);
  m.solid(
    seen([at(6.2, 0), at(6.2, 1.8), at(l, 1.8), at(l, 0)]),
    y1,
    y1 + 1.2,
    SPANDREL,
    ROOF,
  );
}

function tall(m: Model, folded: Plates) {
  // Low parts, open between them from south to north.
  const west: Point[] = [
    [-508.9, -61.6],
    [-508.6, -47.9],
    [-505.3, 2],
    [-495.2, 3.6],
    [-494.7, 0],
    [-485.8, -43.5],
    [-482.3, -56.6],
  ];
  const east: Point[] = [
    [-475.5, -40.8],
    [-485.9, 1.1],
    [-487, 7.8],
    [-476.4, 11.4],
    [-455.3, -32.7],
    [-448.4, -47.2],
    [-472, -53.9],
  ];
  const low = FOOT + 6 * ROW;
  const ends: [Point[], number[]][] = [
    [west, [3, 4, 5, 6]],
    [east, [5, 6, 0, 1]],
  ];
  for (const [ring, plain] of ends) {
    const foot = grow(ring, -0.9);
    shopFloor(m, foot);
    m.plate({ y: EDGE, p: ring }, SOFFIT);
    m.tower(
      [
        { y: EDGE, p: ring },
        { y: FOOT, p: ring },
      ],
      SPANDREL,
      null,
    );
    m.tower(
      [
        { y: low, p: ring },
        { y: low + 1, p: ring },
      ],
      SPANDREL,
      null,
    );
    m.plate({ y: low + 0.6, p: ring }, ROOF);
    for (const k of plain)
      offices(m, { path: line(ring, k, k + 1) }, 6, folded);
  }
  offices(m, { path: line(west, 0, 2), plates: TALL_WEST }, 6, folded);
  offices(m, { path: line(east, 3, 5), plates: TALL_EAST }, 6, folded);
  // The end walls lean out over the square, framed by pale panels.
  const lean = (ring: [Point, Point], side: 1 | -1) => {
    const [a, b] = ring;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const out: Point = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const p = (q: Point, y: number, o = 0): Vec => {
      const d = (LEAN * (y - FOOT)) / (HIGH - FOOT) + o;
      return [q[0] + out[0] * d, y, q[1] + out[1] * d];
    };
    m.sheet(1, 1, (u, v) => p(u < 0.5 ? a : b, FOOT + v * 12 * ROW), GLASS, [
      Math.round(l / 1.4) * 1.4,
      12 * ROW,
    ]);
    // Pale strip on the street side: a broad outer and a narrow inner layer.
    const street = side > 0 ? b : a;
    const u: Point = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const face = (o: number): Point => [
      street[0] + u[0] * side * o,
      street[1] + u[1] * side * o,
    ];
    for (const [d0, d1, thick, look] of [
      [1.2, -4, 1.3, CLAD],
      [-4, -7.4, 0.7, CLAD_DIM],
    ] as [number, number, number, Finish][]) {
      const q = (o: number, y: number, t: number) => p(face(t), y, o);
      const corner = (y: number) =>
        [q(d0, y, thick), q(d1, y, thick), q(d1, y, -0.6), q(d0, y, -0.6)].map(
          (v): Point => [v[0], v[2]],
        );
      m.tower(
        [
          { y: EDGE, p: corner(EDGE) },
          { y: HIGH + 1.2, p: corner(HIGH + 1.2) },
        ],
        look,
        look,
      );
    }
    // Slim frame on the other edge.
    const inner = side > 0 ? a : b;
    const rail = (y: number) => {
      const [x, , z] = p(inner, y, 0.4);
      return [
        [x, z],
        [x - u[0] * side * 0.7, z - u[1] * side * 0.7],
        [
          x - u[0] * side * 0.7 - out[0] * 3,
          z - u[1] * side * 0.7 - out[1] * 3,
        ],
        [x - out[0] * 3, z - out[1] * 3],
      ] as Point[];
    };
    m.tower(
      [
        { y: EDGE, p: rail(EDGE) },
        { y: HIGH + 1.2, p: rail(HIGH + 1.2) },
      ],
      CLAD,
      CLAD,
    );
    // Shop floor under the lean.
    return (y: number) => [p(a, y), p(b, y)].map((v): Point => [v[0], v[2]]);
  };
  const westEnd = lean([west[2], west[3]], -1);
  const eastEnd = lean([east[2], east[3]], 1);
  // Upper parts of both slabs, with a storey in shade under them.
  const mid = low + ROW;
  const upper = (
    side: Point,
    way: Point,
    inner: Point[],
    end: (y: number) => Point[],
    right: boolean,
  ) => {
    // `side` is the south corner on the street, `way` points north along it.
    const far: Point = [side[0] + way[0] * 52, side[1] + way[1] * 52];
    const [s0, s1] = end(mid + 2 * ROW);
    const ring = right ? [...inner, s0, s1, far] : [far, s0, s1, ...inner];
    const recess = grow(ring, -1.6);
    m.tower(
      [
        { y: low, p: recess },
        { y: mid, p: recess },
      ],
      GLASS,
      null,
    );
    const start = right ? s1 : far;
    const stop = right ? far : s0;
    sawtooth(m, right ? start : stop, far, right, folded);
    const n = ring.length;
    ring.forEach((q, i) => {
      const r = ring[(i + 1) % n];
      if (q === start && r === stop) return;
      if (q === s0 && r === s1) return;
      glazing(m, [q, r], mid, 5);
    });
    // Top storey, set back under a thin roof that reaches far out.
    m.tower(
      [
        { y: HIGH - ROW, p: recess },
        { y: HIGH + 0.8, p: recess },
      ],
      GLASS,
      null,
    );
    const [t0, t1] = end(HIGH);
    const roof = grow(
      right ? [...inner, t0, t1, far] : [far, t0, t1, ...inner],
      1.6,
    );
    m.tower(
      [
        { y: HIGH + 0.6, p: grow(roof, -0.8) },
        { y: HIGH + 1, p: roof },
        { y: HIGH + 1.9, p: roof },
      ],
      paved("#bdbbb4", 2.8, 1.2, 0.3),
      ROOF,
    );
    m.plate({ y: HIGH + 0.6, p: grow(roof, -0.8) }, SOFFIT);
  };
  const unit = (a: Point, b: Point): Point => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  upper(
    east[3],
    unit(east[3], east[4]),
    [
      [-477.6, -32],
      [-485.9, 1.1],
    ],
    eastEnd,
    true,
  );
  upper(
    west[2],
    unit(west[2], west[1]),
    [
      [-494.7, 0],
      [-487.8, -34],
    ],
    westEnd,
    false,
  );
  // The bridge between the slabs.
  const y0 = FOOT + 5 * ROW + 2;
  const bridge: Point[] = [
    [-494.7, -1],
    [-485.9, 0.1],
    [-477.6, -33],
    [-487.8, -34],
  ];
  m.plate({ y: y0, p: bridge }, SOFFIT);
  m.solid(bridge, y0, FOOT + 6 * ROW, SPANDREL, ROOF);
  glazing(m, [bridge[0], bridge[1]], FOOT + 6 * ROW, 6);
  glazing(m, [bridge[2], bridge[3]], FOOT + 6 * ROW, 6);
  m.plate({ y: HIGH + 0.9, p: bridge }, ROOF);
  // Machines on the roof.
  for (const [x, z, w, d, h, t] of [
    [-497, -12, 14, 7, 4.5, 0.1],
    [-475, -14, 9, 8, 4, 0.45],
    [-467, -26, 8, 6, 5, 0.45],
    [-486, -26, 6, 6, 3, 0.2],
  ])
    m.box([x, HIGH + 1.8, z], [w, h, d], SCREEN, t);
}

/** Everything that stands over the squares. */
export function officeBlocks() {
  const m = new Model(700);
  const folded = new Plates();
  for (const b of BLOCKS) block(m, b, folded);
  bowed(m, folded);
  tall(m, folded);
  folded.into(m, PLATE);
  // Glass vaults over the inner halls.
  const roof = (rows: number) => FOOT + rows * ROW + 3.9;
  vault(m, [-432, -176], [-406, -161], 11, roof(5));
  vault(m, [-436, -262], [-396, -226], 11, roof(5));
  vault(m, [-512, -275], [-474, -268], 10, roof(5));
  vault(m, [-515, -200], [-488, -190], 9, roof(5));
  for (const [x, z, w, d, h, t, rows] of [
    [-505, -96, 7, 6, 3, 0.1, 6],
    [-452, -84, 2, 2, 1, 0.4, 6],
    [-412, -150, 6, 6, 4, 0.5, 5],
    [-391, -221, 6, 5, 4, 0.8, 5],
    [-436, -252, 7, 5, 4.5, 0.8, 5],
    [-494, -206, 9, 7, 3, 0.3, 5],
    [-500, -292, 9, 7, 3, 0.1, 5],
  ])
    m.box([x, roof(rows) - 0.2, z], [w, h, d], SCREEN, t);
  return m.build();
}
