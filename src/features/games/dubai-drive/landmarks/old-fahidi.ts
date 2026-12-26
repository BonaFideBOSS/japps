// Al Fahidi, the quarter of wind towers on the Bur Dubai bank: its houses, the
// squares beside the mosque and the XVA hotel, the lanes with their stalls and
// the front of the Arabian Tea House. Places follow the outlines of the map;
// what stands there follows street frames of December 2026.
import type * as THREE from "three";
import {
  type Finish,
  fabric,
  goods,
  Model,
  metal,
  paint,
  paved,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { clipped, dress, flags, ribs } from "./marina-walk-skin";
import { lay } from "./old-ground";
import { HOUSES } from "./old-houses";
import {
  against,
  arched,
  bench,
  carpet,
  DARK,
  house,
  item,
  OLD,
  POLE,
  shadeOf,
  slab,
  TONES,
  tub,
  WOOD,
} from "./old-kit";
import { type Sign, signMesh } from "./old-signs";
import { bed, flagstones, plaster } from "./old-skin";

export const SLABS = flags("#bda482", "#8d785d", 1.2, 0.6, 0.22);
export const STONES = flagstones("#b39d7e", "#a07e6a", 0.34, 0.2);
export const CONCRETE = paint("#a59d8c", 0.25);
export const CANVAS = fabric("#efe6d2", 0.5);
export const SAIL = fabric("#cda86c", 0.6);
const BLUE = paint("#2f9fd0", 0.35);
const POT = paint("#a4592f", 0.3);
const BLACK_POT = paint("#26282b", 0.2);
const TEAK = paint("#8a4f28", 0.4);
const GREEN = clipped("#567d38");
const SHRUB = clipped("#6f8c42", "#c94f8a");
const PETALS = bed("#44682c", "#b8309c", 0.66);
const EARTH = paint("#b8996f", 0.1);
const REDSTONE = paved("#6f3f33", 0.3, 0.3, 0.3);
/** Leaves of the date palm tied side by side. */
const ARISH = weave("#b28c58", "#5e4527", 0.11, 0.3);
/** Bare coral stone from top to bottom. */
const CORAL = plaster(TONES[0], { foot: 4.8, rough: 0.7 });
/** The same between pale joints, as in the arches of the Tea House. */
const WEB = plaster("#d9bd92", { foot: 4.8, rough: 0.5, stones: "#f3e6cb" });
const WALL = plaster(TONES[0], { rough: 0.7 });
/** Paving lies this far above the terrain, 4 cm over the pavements of the map. */
export const FLOOR = 0.24;

/** A model on the plan of old Dubai, with its signs. */
export class Quarter {
  readonly m: Model;
  readonly signs: Sign[] = [];
  readonly at: Point;
  private readonly mid: Point;
  constructor(mid: Point, reach = 230) {
    this.m = new Model(reach);
    this.mid = mid;
    this.at = [OLD[0] + mid[0], OLD[1] + mid[1]];
  }
  /** From the plan to the model. */
  p(x: number, z: number): Point {
    return [x - this.mid[0], z - this.mid[1]];
  }
  houses(ids: readonly string[]) {
    const names = Object.keys(HOUSES);
    const all = names.map((id) => HOUSES[id].ring.map((q) => this.p(...q)));
    for (const id of ids) {
      const i = names.indexOf(id);
      house(this.m, { ...HOUSES[id], ring: all[i] }, i, all);
    }
  }
  ground(ring: readonly Point[], y: number, look: Finish) {
    carpet(this.m, ring, this.at, y, look);
  }
  /** In front of a wall from a to b, left to right, x from its left end. */
  before(a: Point, b: Point, build: (long: number) => void) {
    against(this.m, this.p(...a), this.p(...b), build);
  }
  front(id: string, i: number, build: (long: number) => void) {
    const { ring } = HOUSES[id];
    this.before(ring[i], ring[(i + 1) % ring.length], build);
  }
  /** Letters in front of a wall: distance from its left end, height, width. */
  write(
    line: Sign["line"],
    [a, b]: readonly [Point, Point],
    [x, y, out]: Vec,
    w: number,
    h?: number,
  ) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const [px, pz] = this.p(...a);
    this.signs.push({
      line,
      at: [px + ux * x - uz * out, y, pz + uz * x + ux * out],
      turn: Math.atan2(-uz, ux),
      w,
      h,
    });
  }
  build(): THREE.Group {
    const group = dress(this.m.build());
    if (this.signs.length) group.add(signMesh(this.signs));
    return lay(group, this.at);
  }
}
/** Both ends of a wall of a house. */
export const wallOf = (id: string, i: number): [Point, Point] => {
  const { ring } = HOUSES[id];
  const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
  return [
    [a[0], a[1]],
    [b[0], b[1]],
  ];
};

/** Sail between four corners, slack in the middle. */
export function sail(
  m: Model,
  [a, b, c, d]: Vec[],
  look: Finish,
  slack = 0.5,
  n = 4,
) {
  const e = (t: number) => 4 * t * (1 - t);
  m.sheet(
    n,
    n,
    (u, v): Vec => {
      const p = u + (0.5 - u) * 0.12 * e(v);
      const q = v + (0.5 - v) * 0.12 * e(u);
      const at = (k: 0 | 1 | 2) =>
        (a[k] * (1 - p) + b[k] * p) * (1 - q) + (d[k] * (1 - p) + c[k] * p) * q;
      return [at(0), at(1) - slack * e(u) * e(v), at(2)];
    },
    look,
  );
}

/** Square parasol that hangs from a post beside it. */
export function parasol(
  m: Model,
  [x, z]: Point,
  look: Finish,
  post: Finish,
  half = 1.7,
) {
  const side = x + half + 0.35;
  m.bar(
    [
      [side, 0.15, z],
      [side - 0.15, 3.1, z],
      [x, 3.12, z],
    ],
    0.05,
    post,
    5,
  );
  m.box([side, 0.14, z], [0.9, 0.3, 0.9], CONCRETE);
  for (let k = 0; k < 4; k++)
    m.at(x, 0, z, (k * Math.PI) / 2, () =>
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const w = half * (1 - v * 0.999);
          return [w * (u * 2 - 1), 2.5 + 0.55 * v, w];
        },
        look,
      ),
    );
}

/** Three poles that hold a young tree. */
function stakes(m: Model, [x, z]: Point) {
  for (const a of [0, 2.1, 4.2])
    m.box(
      [x + Math.cos(a) * 0.3, FLOOR, z + Math.sin(a) * 0.3],
      [0.07, 2.3, 0.07],
      WOOD,
    );
}

/** A raised place with steps on all sides that run into the walls behind. */
export function steps(
  q: Quarter,
  ring: Point[],
  top: number,
  count: number,
  wide = 0.42,
) {
  const [cx, cz] = ring.reduce(
    ([a, b], [x, z]) => [a + x / ring.length, b + z / ring.length],
    [0, 0],
  );
  const size = Math.max(...ring.map(([x, z]) => Math.hypot(x - cx, z - cz)));
  for (let i = 0; i < count; i++) {
    const k = 1 + (wide * i) / (size * 0.72);
    const p = ring.map(([x, z]) => q.p(cx + (x - cx) * k, cz + (z - cz) * k));
    const y = FLOOR + (top * (count - i)) / count;
    q.m.tower(
      [
        { y: -0.2, p },
        { y, p },
      ],
      CONCRETE_WARM,
      null,
    );
    q.m.plate({ y: y + 0.001 * i, p }, SLABS);
  }
}
const CONCRETE_WARM = paint("#bb9d76", 0.3);

/** Tan sails over a lane, one beside the other, from wall to wall. */
function shades(
  q: Quarter,
  from: [Point, Point],
  to: [Point, Point],
  n: number,
  y: number,
) {
  const mix = (a: Point, b: Point, t: number): Point =>
    q.p(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [(i + 0.06) / n, (i + 0.82) / n];
    const four = [
      mix(...from, t0),
      mix(...from, t1),
      mix(...to, t1),
      mix(...to, t0),
    ];
    const lift = i % 2 ? 0.5 : 0;
    sail(
      q.m,
      four.map(([x, z], k): Vec => [x, y + (k > 1 ? 0.7 - lift : lift), z]),
      SAIL,
      0.45,
    );
  }
}

const NORTH = [
  "5a65972c",
  "dcb244ee",
  "0484dc27",
  "482e7d50",
  "6d40a33a",
  "98c410fa",
  "2c03ca30",
  "97441b2f",
];
const MIDDLE = [
  "e7b8ae29",
  "64ec8ce7",
  "6e0fa792",
  "ef51295a",
  "f23a57d4",
  "2cb76e7a",
  "dc128e1a",
  "d14b17b5",
  "cab899c7",
  "859b8c15",
  "ff1a27e1",
  "280f769a",
  "281322a5",
  "07fbe7ae",
  "6d18171f",
  "e05bbff2",
  "53774146",
];

/** Dark fence with lattice above and below, on a foot of red granite. */
function fence(q: Quarter, path: Point[]) {
  const { m } = q;
  const iron = paint("#2f4448", 0.3);
  const net = weave("#33494d", "#121a1c", 0.2, 0.2);
  const granite = paint("#7d3a34", 0.3);
  const gold = paint("#b08a3c", 0.4);
  for (let i = 0; i + 1 < path.length; i++)
    q.before(path[i], path[i + 1], (long) => {
      m.box([long / 2, 0, 0], [long, 0.62, 0.46], granite);
      slab(m, 0, long, 0.72, 1.12, 0, net);
      slab(m, 0, long, 2.35, 2.75, 0, net);
      const n = Math.max(Math.round(long / 4.2), 1);
      for (let k = 0; k <= n; k++) {
        const x = (long * k) / n;
        m.box([x, 0.6, 0], [0.24, 2.4, 0.24], iron);
        if (k % 2) continue;
        m.box([x, 3.05, 0], [0.46, 0.46, 0.46], iron);
        m.box([x, 3.1, 0], [0.34, 0.34, 0.52], LAMP);
      }
      m.fine = true;
      for (const y of [1.45, 1.95])
        m.box([long / 2, y, 0], [long, 0.05, 0.05], gold);
      for (let x = 0.15; x < long; x += 0.22)
        slab(m, x, x + 0.035, 1.12, 2.35, 0, iron);
      m.fine = false;
    });
}
const LAMP: Finish = {
  color: [255, 240, 214, 4],
  tint: [255, 240, 214, 220],
  grid: [0, 0, 0, 0],
};

const PLAZA = new Quarter([88, -98]).at;
/** The square of the mosque, its lane under sails and the coach square. */
export function fahidiPlaza() {
  const q = new Quarter([88, -98]);
  const { m } = q;
  q.houses(NORTH);
  q.ground(
    // biome-ignore format: a table of corners
    [[3.8,-76],[3.7,-83],[27.3,-76.4],[38.2,-77],[57.4,-79.4],[53.3,-100.4],[56.5,-101.1],[52.7,-119.5],[50,-137.6],[84.2,-137.6],[105.5,-136.8],[118.7,-134.3],[130.8,-128.7],[141.2,-120.3],[152,-112],[150,-93],[141,-91],[113,-91],[113,-63],[81,-64],[57,-51],[36,-40],[22,-33],[6,-46]],
    FLOOR,
    SLABS,
  );
  // Terrace along the wall of coral stone.
  steps(
    q,
    [
      [57.6, -70.6],
      [75.4, -75.8],
      [73.6, -84.6],
      [59.8, -82],
    ],
    0.5,
    3,
  );
  shades(
    q,
    [
      [27, -75.6],
      [54, -77.6],
    ],
    [
      [27, -69.6],
      [53, -72.1],
    ],
    8,
    4.7,
  );
  // Timber eaves and the carved porch of the Architectural Heritage Society.
  q.front("98c410fa", 2, (long) => {
    const pale = plaster("#dcc7a2", { rough: 0.3 });
    m.box([long / 2, 4.85, 0.35], [long, 0.09, 1.3], WOOD, 0, 0.1);
    m.box([7.6, 0, 0.12], [2.9, 4.5, 0.5], pale);
    m.fine = true;
    m.at(0, 0, 0.38, 0, () => {
      item(m, ["gate", 7.6, 0.3, 1.5, 2.3], "#dcc7a2");
      arched(m, 7.6, 2.75, 2.1, 1.5, 0.025, paint("#c4aa80", 0.3), 0, 10);
      for (const [r, look] of [
        [0.52, "#8d7450"],
        [0.4, "#dcc7a2"],
        [0.24, "#8d7450"],
      ] as const)
        for (let k = 0; k < 3; k++)
          m.at(7.6, 3.4, 0.05 + (0.52 - r) * 0.16, 0, () =>
            petal(m, r, (k * Math.PI) / 6, paint(look, 0.3)),
          );
    });
    for (const s of [-1, 1])
      m.bar(
        [
          [7.6 + s * 1.3, 0.16, 0.52],
          [7.6 + s * 1.3, 3, 0.52],
        ],
        0.17,
        pale,
        7,
      );
    for (let x = 0.4; x < long; x += 0.62)
      m.box([x, 4.68, 0.45], [0.1, 0.12, 1], WOOD);
    bench(m, 4.2, 0.6, 0, WOOD);
    m.fine = false;
  });
  q.write("heritage", wallOf("98c410fa", 2), [3.4, 3.7, 0.05], 4.2);
  // Balcony of timber at the back of the house on the square.
  q.front("5a65972c", 2, () => {
    m.box([23, 4.3, 0.75], [8, 0.16, 1.5], WOOD);
    m.box([23, 7.5, 0.8], [8.4, 0.12, 1.8], WOOD);
    slab(m, 19, 27, 4.48, 5.5, 1.44, weave("#6a4230", "#2a1b14", 0.16, 0.2));
    for (const x of [19.05, 21.7, 24.3, 26.95])
      m.box([x, 4.4, 1.42], [0.12, 3.1, 0.12], WOOD);
  });
  fence(q, [
    [50, -138],
    [84.2, -137.9],
    [105.5, -137.1],
    [118.7, -134.6],
    [130.8, -129],
    [141.2, -120.6],
    [152, -112],
  ]);
  // House of the substation beside the coaches.
  m.solid(
    [
      [148.9, -81.7],
      [154, -85.6],
      [151.4, -89],
      [146.3, -85.1],
    ].map(([x, z]) => q.p(x, z)),
    -0.5,
    3.9,
    WALL,
    paint("#b5a58a", 0.1),
  );
  m.fine = true;
  // Troughs with trees, benches, bins and pots in front of the houses.
  const seat = (x: number, z: number, turn: number) =>
    bench(m, ...q.p(x, z), turn, WOOD);
  for (const [x, z] of [
    [119.5, -95.6],
    [80, -97.5],
  ])
    m.box([...rise(q.p(x, z))], [3, 0.6, 2.2], CONCRETE, 0.05);
  seat(65, -74.4, 0.28);
  seat(70, -75.8, 0.28);
  seat(116.6, -94, Math.PI);
  seat(135, -92, Math.PI);
  seat(75.2, -86, -1.4);
  for (const [x, z] of [
    [125, -93.2],
    [131.4, -92.4],
    [134.6, -91.4],
  ])
    tub(m, ...q.p(x, z), 0.4, 0.6, POT, SHRUB, 1.5);
  m.box([...rise(q.p(116, -101.4))], [0.55, 1.1, 0.55], paint("#4b2f26", 0.2));
  stakes(m, q.p(83, -112));
  stakes(m, q.p(80, -97.5));
  m.fine = false;
  return q.build();
}
const rise = ([x, z]: Point, y = FLOOR): Vec => [x, y, z];

/** Six-pointed leaf for a rosette: two crossed thin plates. */
function petal(m: Model, r: number, a: number, look: Finish) {
  for (const k of [0, Math.PI / 2]) {
    const [c, s] = [Math.cos(a + k), Math.sin(a + k)];
    m.sheet(
      1,
      1,
      (u, v): Vec => {
        const [p, w] = [(u - 0.5) * 2 * r, (v - 0.5) * 0.24 * r];
        return [p * c - w * s, p * s + w * c, 0];
      },
      look,
    );
  }
}

/** Painted wall: bands of colour with diamonds, like woven cloth. */
function woven(m: Model, x0: number, x1: number, y0: number, y1: number) {
  const bands = [
    ["#d9d6e6", "#6a63b0", 0.05],
    ["#c2164e", "#f0d8e0", 0.19],
    ["#d2622a", "#8a2a1e", 0.05],
    ["#cfd77a", "#c33a86", 0.2],
    ["#9fcf52", "#3f9a3c", 0.17],
    ["#2f9fae", "#1b6f86", 0.24],
    ["#d9822e", "#f2d58a", 0.1],
  ] as const;
  let x = x0;
  bands.forEach(([back, mark, share], i) => {
    const w = (x1 - x0) * share;
    slab(m, x, x + w, y0, y1, 0.03, paint(back, 0.4));
    m.fine = true;
    const [nx, ny] = [Math.max(Math.round(w / 0.95), 1), i % 2 ? 3 : 4];
    for (let a = 0; a < nx; a++)
      for (let b = 0; b < ny; b++) {
        const [cx, cy] = [
          x + ((a + 0.5) * w) / nx,
          y0 + ((b + 0.5) * (y1 - y0)) / ny,
        ];
        const [rx, ry] = [(w / nx) * 0.36, ((y1 - y0) / ny) * 0.38];
        m.sheet(
          1,
          1,
          (u, v): Vec => [cx + (u - v) * rx, cy + (u + v - 1) * ry, 0.045],
          paint(mark, 0.4),
        );
      }
    m.fine = false;
    x += w;
  });
}

/** Painted wall of sharp shapes in strong colours, none on top of another. */
function shards(m: Model, x0: number, x1: number, y0: number, y1: number) {
  slab(m, x0, x1, y0, y1, 0.03, paint("#e3b661", 0.4));
  m.fine = true;
  // biome-ignore format: a row of colours
  const hues = ["#2a6fb8","#d23a34","#1f2a44","#2fa39a","#e88b2c","#f0e6cf","#7a3f98"];
  const n = 4;
  /** Knots of a net that was pulled out of shape, its rim left straight. */
  const knot = (i: number, j: number): Point => {
    const pull = i % n && j % n ? 0.34 : 0;
    return [
      x0 + ((x1 - x0) * (i + pull * Math.sin(i * 5 + j * 3))) / n,
      y0 + ((y1 - y0) * (j + pull * Math.cos(i * 3 + j * 7))) / n,
    ];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const [a, b, c, d] = [
        knot(i, j),
        knot(i + 1, j),
        knot(i + 1, j + 1),
        knot(i, j + 1),
      ];
      const halves = (i + j) % 2 ? [a, b, c, a, c, d] : [a, b, d, b, c, d];
      for (const k of [0, 3]) {
        const [p, q, r] = halves.slice(k, k + 3);
        const hue = (i * 5 + j * 3 + k) % 9;
        if (hue > 6) continue;
        m.sheet(
          1,
          1,
          (u, v): Vec => [...(v ? r : u ? q : p), 0.06],
          paint(hues[hue], 0.4),
        );
      }
    }
  m.fine = false;
}

/** The square of the XVA hotel, the western lane and the lanes behind it. */
export function fahidiLanes() {
  const q = new Quarter([78, -36]);
  const { m } = q;
  q.houses(MIDDLE);
  q.ground(
    // biome-ignore format: a table of corners
    [[6,-46],[22,-33],[36,-40],[57,-51],[81,-64],[86,-52],[94,-42],[80,-22],[52,-24],[36,-16],[26,-9],[8,-14],[5.6,-26]],
    FLOOR + 0.02,
    SLABS,
  );
  q.ground(
    // biome-ignore format: a table of corners
    [[81,-64],[113,-63],[113,-91],[141,-91],[165,-80],[165.4,-46],[166,-32],[164.4,-9],[133.6,-9],[122,-7.6],[112,-3],[82,-2],[72,-10],[80,-22],[94,-42],[86,-52]],
    FLOOR + 0.04,
    STONES,
  );
  // Old wall of the Ruler's Court with niches and painted panels.
  const old = plaster("#c09b76", { rough: 0.6 });
  const court: Point[] = [
    [6.3, -8],
    [4.6, -52],
    [3.8, -75],
  ];
  q.before(court[0], court[1], (long) => {
    m.box([long / 2, -0.5, -0.3], [long, 5.3, 0.6], old);
    m.fine = true;
    for (let x = 2; x < 9; x += 1.7) {
      item(m, ["niche", x, 3.1, 0.95, 0.9], "#c09b76");
      item(m, ["arch", x, 1, 0.95, 1.5], "#c09b76");
    }
    m.fine = false;
    m.box([14.6, 0.1, 0.05], [3.6, 3.7, 0.3], old);
    m.at(0, 0, 0.21, 0, () => shards(m, 13.1, 16.1, 0.4, 3.4));
  });
  q.before(court[1], court[2], (long) => {
    m.box([long / 2, -0.5, -0.3], [long, 4.5, 0.6], old);
    m.at(0, 0, 0.02, 0, () => {
      slab(m, 1.4, 3.4, 0.4, 3.5, 0.02, paint("#eeeae0", 0.4));
      shards(m, 15.6, 18.6, 0.5, 3.3);
    });
    m.fine = true;
    // A drawing in black lines: a skyline over rows of small figures.
    const ink = paint("#1d1c1b");
    for (let i = 0; i < 11; i++)
      slab(
        m,
        1.5 + i * 0.17,
        1.6 + i * 0.17,
        2.75,
        3 + 0.36 * Math.abs(Math.sin(i * 2.3)),
        0.05,
        ink,
      );
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 7; i++)
        slab(
          m,
          1.55 + i * 0.26,
          1.67 + i * 0.26,
          0.55 + r * 0.42,
          0.72 + r * 0.42 + 0.12 * ((i * r) % 2),
          0.05,
          ink,
        );
    item(m, ["gate", 8.4, 0.2, 1.4, 2.4], "#c09b76");
    m.fine = false;
  });
  // Small house with a red door before that wall, and what is left of the wall
  // that ran round the town in 1800.
  const corner: Point[] = [
    [5, -63.8],
    [10.2, -53.4],
    [5.8, -49.6],
  ];
  m.solid(
    corner.map(([x, z]) => q.p(x, z)),
    -0.5,
    3.7,
    old,
    paint("#b5a58a", 0.1),
  );
  m.fine = true;
  q.before(corner[0], corner[1], () =>
    item(m, ["gate", 6, 0.2, 1.4, 2.4], "#c09b76"),
  );
  m.fine = false;
  q.before([10.1, -25.9], [18.9, -31.3], (long) => {
    m.box([long / 2, -0.4, -2.6], [long, 2.4, 1.1], CORAL);
    m.box([1.1, -0.4, -1.4], [1.2, 1.9, 1.6], CORAL);
    m.box([long / 2 + 0.6, 1.9, -2.6], [long * 0.5, 0.7, 0.9], CORAL);
  });
  // XVA: the gallery of timber over its door.
  q.front("6e0fa792", 2, () => {
    const slats = ribs("#5a3228", 0.09, "#2a1612");
    const beam = paint("#4d2a22", 0.35);
    m.box([9.6, 3.5, 0.65], [14.6, 0.34, 1.5], beam);
    slab(m, 2.3, 16.9, 3.86, 5.05, 1.34, slats);
    m.box([9.6, 5.05, 1.38], [14.6, 0.09, 0.14], beam);
    m.box([9.6, 6.86, 0.62], [15.2, 0.12, 1.7], beam);
    for (const x of [2.35, 6, 9.6, 13.2, 16.85])
      m.box([x, 3.8, 1.36], [0.13, 3.1, 0.13], beam);
    m.fine = true;
    for (let x = 2.6; x < 16.8; x += 0.75)
      m.box([x, 3.36, 0.75], [0.12, 0.16, 1.6], beam);
    for (const x of [4.2, 7.8, 11.4, 15])
      item(m, ["bars", x, 4, 0.9, 2.1], "#cfa675");
    for (const [x, look] of [
      [2.4, SHRUB],
      [9, GREEN],
      [13.6, SHRUB],
    ] as const)
      tub(m, x, 0.75, 0.32, 0.55, POT, look, 0.9);
    m.box([8.9, FLOOR, 1.1], [0.5, 0.5, 0.5], WOOD);
    m.fine = false;
  });
  q.write("xva", wallOf("6e0fa792", 2), [7, 3.05, 0.12], 1.9, 0.5);
  q.front("2cb76e7a", 3, (long) => woven(m, 0.8, long - 0.6, 0.3, 3.5));
  // Concrete foot of the long wall opposite.
  q.front("e7b8ae29", 1, (long) =>
    m.box([long / 2 - 0.4, 0, 0.3], [long, 0.5, 0.6], CONCRETE),
  );
  // Seat round the old tree among the stalls.
  const [tx, tz] = q.p(128.6, -36);
  m.box([tx, FLOOR, tz], [2.6, 0.45, 2.2], STONES, 0.3);
  m.fine = true;
  stakes(m, q.p(66.5, -48.6));
  stakes(m, q.p(73.6, -44));
  const centre = wallOf("ff1a27e1", 2);
  q.write("centre", centre, [15, 2.5, 0.05], 4.6);
  q.write("centreArabic", centre, [15, 1.85, 0.05], 2.6);
  q.front("ff1a27e1", 2, () => {
    bench(m, 2.7, 0.5, 0, BLUE, 1.9);
    bench(m, 5.4, 0.5, 0, BLUE, 1.9);
  });
  q.front("280f769a", 2, () =>
    tub(m, 1.2, 0.6, 0.35, 0.6, plaster("#b99a74"), SHRUB, 1.3),
  );
  // Bowls of flowers on the low wall beside the car park.
  for (let i = 0; i < 6; i++)
    tub(
      m,
      ...q.p(165.6, -12.6 - i * 1.7),
      0.34,
      0.55,
      paint("#d5c7a6", 0.3),
      i % 2 ? GREEN : clipped("#7d8a45", "#c8407f"),
      0.8,
    );
  m.box([...rise(q.p(165.6, -17))], [0.5, 0.35, 10], plaster("#c4a07c"));
  // Stalls beside the tree.
  q.before([119.4, -35.2], [124.6, -22.4], (long) =>
    stall(m, 0.5, long - 5, 1),
  );
  m.fine = false;
  q.write("perfumes", wallOf("281322a5", 1), [9, 3.3, 0.06], 3, 0.6);
  return q.build();
}

/** Racks of cloth, lamps and plates along a wall, from x0 to x1. */
function stall(m: Model, x0: number, x1: number, seed: number) {
  const cloth = goods("#6a4a34", "#b0503c", 0.42, 0.95, 1, 0.35);
  const small = goods("#7a5636", "#b0772e", 0.2, 0.24, 0.7, 0.35);
  let x = x0;
  for (let i = seed; x < x1 - 0.8; i++) {
    const w = 1.3 + ((i * 7) % 5) * 0.22;
    const e = Math.min(x + w, x1);
    if (i % 3 === 0) {
      m.box([(x + e) / 2, FLOOR, 0.35], [e - x, 1.9, 0.5], TEAK);
      slab(m, x + 0.05, e - 0.05, 0.25, 2, 0.64, small);
    } else if (i % 3 === 1) {
      slab(m, x + 0.04, e - 0.04, 0.4, 2.3, 0.4, cloth);
      m.box([(x + e) / 2, 2.3, 0.36], [e - x, 0.05, 0.05], DARK);
    } else {
      m.box([(x + e) / 2, FLOOR, 0.5], [e - x, 0.7, 0.8], TEAK);
      m.sheet(
        1,
        1,
        (u, v): Vec => [x + (e - x) * u, 0.88 + v * 0.3, 0.9 - v * 0.8],
        small,
        [e - x, 0.85],
      );
    }
    x = e + 0.12;
  }
}

const SOUTH = Object.keys(HOUSES).filter(
  (id) =>
    !NORTH.includes(id) && !MIDDLE.includes(id) && !/^(seef|court)/.test(id),
);

/** The southern lanes, the Majlis Gallery and the Arabian Tea House. */
export function fahidiSouth() {
  const q = new Quarter([88, 36]);
  const { m } = q;
  q.houses(SOUTH);
  q.ground(
    // biome-ignore format: a table of corners
    [[5.6,-26],[8,-14],[26,-9],[36,-16],[52,-24],[80,-22],[72,-10],[82,-2],[112,-3],[122,-7.6],[133.6,-9],[134.6,9],[143,9],[143,14.6],[134.4,14.6],[134.4,34],[143,34],[143,49],[133.4,55],[131.7,38.3],[125.8,38],[125.2,32.7],[111.6,34.5],[117.6,62.2],[111.6,63.9],[94.4,68.3],[96.5,79],[86.8,82.4],[73.7,84],[60.5,85],[39.1,86.4],[30,60],[16.7,12.3],[9.5,13.9],[7,1]],
    FLOOR + 0.06,
    STONES,
  );
  // Beds of petunias in bare earth along the street.
  const beds: Point[][] = [
    // biome-ignore format: a table of corners
    [[38.6,82.4],[46,82.6],[56,81],[62,80.2],[61,82.4],[52,84.4],[41,85.6]],
    // biome-ignore format: a table of corners
    [[63.5,81.4],[70,79.6],[76,79.4],[83,77.4],[90,75.4],[93.6,75.8],[92.6,78.6],[84,81.4],[74,83.2],[64.5,84]],
    // biome-ignore format: a table of corners
    [[78.6,73.6],[85,73.4],[91,70.8],[93.4,71.6],[92.6,73.6],[85,75.6],[79.6,76]],
  ];
  // biome-ignore format: a table of corners
  q.ground([[37.6,81.4],[60,79.8],[77.6,73],[94.6,69.6],[96,78],[86.6,82],[73.7,83.7],[60.5,84.7],[39.1,86]], FLOOR + 0.09, EARTH);
  for (const ring of beds) {
    const p = ring.map(([x, z]) => q.p(x, z));
    const top = p.map(([x, z], i): Point => {
      const [a, b] = [p[(i + 3) % p.length], p[(i + 4) % p.length]];
      const [cx, cz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const l = Math.hypot(cx - x, cz - z);
      return [x + ((cx - x) / l) * 0.6, z + ((cz - z) / l) * 0.6];
    });
    m.tower(
      [
        { y: 0.1, p },
        { y: 0.38, p: top },
      ],
      PETALS,
      PETALS,
    );
  }
  teaHouse(q);
  majlis(q);
  lane(q);
  return q.build();
}

function teaHouse(q: Quarter) {
  const { m } = q;
  const front = wallOf("3bd06aee", 0);
  q.before(...front, (long) => {
    // Screen of palm leaves over the wall, ragged at its top.
    m.sheet(
      18,
      1,
      (u, v): Vec => [
        3.4 + u * (long + 0.6 - 3.4),
        v ? 7.7 + 0.35 * Math.sin(u * 57) + 0.2 * Math.sin(u * 131) : 5,
        -0.25,
      ],
      ARISH,
    );
    m.bar(
      [
        [long + 0.4, 5, -0.6],
        [long + 0.4, 10.4, -0.6],
      ],
      0.05,
      metal("#d8d8d6"),
      5,
    );
    m.at(long + 0.4, 0, -0.6, 0, () =>
      m.flag([0.05, 9.1, 0], 1.9, 1.1, "emirates"),
    );
    parasol(m, [9.4, 3.1], CANVAS, metal("#b9b9b4"), 1.9);
    // White cloth over the seats at the entrance.
    slab(m, 9.2, 12, 1.5, 2.7, 0.5, CANVAS);
    m.fine = true;
    // Bare coral stone in the four arches.
    for (const x of [1.4, 4.4, 6.8, 9.8])
      arched(m, x, 0.72, 1.46, 3.04, 0.05, WEB);
    for (const [x, z, turn] of [
      [1.6, 0.9, 0],
      [3.8, 0.9, 0],
      [0.4, 2.3, Math.PI / 2],
      [6, 2.2, -Math.PI / 2],
      [8, 0.9, 0],
    ] as const) {
      bench(m, x, z, turn, BLUE, 1.9);
      m.at(x, 0, z, turn, () =>
        m.box([0, 0.62, -0.12], [1.6, 0.34, 0.14], paint("#ece7dc", 0.4)),
      );
    }
    for (const [x, z, look] of [
      [2.6, 3.6, paint("#3f8a52", 0.3)],
      [5, 3.8, BLUE],
      [7.4, 4.1, POT],
    ] as const) {
      m.box([x, FLOOR, z], [1.1, 0.35, 0.4], look);
      m.box([x, 0.5, z], [1, 0.35, 0.36], clipped("#6d8f3e", "#d06a3a"));
    }
    m.fine = false;
  });
  q.write("tea", front, [5.4, 4.4, 0.1], 6);
  // The porch with its framed board, and the awning beside it.
  const porch: [Point, Point] = [
    [58.1, 78.2],
    [62.4, 76.9],
  ];
  q.before(...porch, (long) => {
    m.box([long / 2, -0.4, -1], [long, 6.5, 1.7], WALL);
    arched(m, 2.1, FLOOR, 2, 3, 0.012, DARK, 0.2);
    m.box([2.2, 4.3, 0.08], [3.75, 1.4, 0.24], WOOD);
    sail(
      m,
      [
        [4.2, 4.3, 0.4],
        [9.6, 4, -0.6],
        [10, 2.3, 3.4],
        [4.8, 2.4, 4],
      ],
      CANVAS,
      0.15,
      2,
    );
    m.box([4.9, FLOOR, 3.9], [0.1, 2.4, 0.1], metal("#b9b9b4"));
    m.box([9.9, FLOOR, 3.3], [0.1, 2.3, 0.1], metal("#b9b9b4"));
    m.fine = true;
    for (const [x, tall] of [
      [0.6, 2.4],
      [3.7, 2.2],
    ])
      tub(m, x, 0.7, 0.4, 0.8, BLUE, clipped("#5b7f3a", "#c2478a"), tall);
    for (const [x, y] of [
      [0.4, 3],
      [0.9, 3.7],
      [3.5, 3.2],
    ])
      m.box([x, y, 0.5], [0.5, 0.7, 0.4], clipped("#8a3a68", "#d04a90"), 0.5);
    m.fine = false;
  });
  q.write("teaBoard", porch, [2.2, 4.98, 0.24], 3.5, 1.2);
  // Tables under the trees.
  for (const [x, z] of [
    [69.5, 76],
    [74.6, 74.6],
  ])
    parasol(m, q.p(x, z), fabric("#5b4634", 0.3), WOOD, 1.8);
  m.fine = true;
  for (const [x, z] of [
    [67, 76.6],
    [70, 75.4],
    [72.6, 75],
    [75.6, 73.8],
  ]) {
    const [a, b] = q.p(x, z);
    m.box([a, 0.78, b], [1.1, 0.07, 0.8], WOOD, 0.27);
    m.box([a, FLOOR, b], [0.14, 0.65, 0.14], WOOD);
    for (const s of [-1, 1])
      m.box(
        [a + s * 0.2, FLOOR, b + s * 0.72],
        [1, 0.42, 0.36],
        paint("#6b3f2c", 0.3),
        0.27,
      );
  }
  // Plan of the quarter on a board of pale metal.
  q.before([33.4, 83], [36.2, 82.6], () => {
    m.box([1.4, 1, 0], [2, 1.9, 0.12], paint("#c9c3b4", 0.4));
    slab(m, 0.5, 2.3, 1.12, 2.78, 0.09, paint("#e4e0d6", 0.5));
    for (let i = 0; i < 9; i++)
      slab(
        m,
        0.62 + (i % 3) * 0.34,
        0.9 + (i % 3) * 0.34,
        1.3 + Math.floor(i / 3) * 0.4,
        1.62 + Math.floor(i / 3) * 0.4,
        0.12,
        paint(["#c2443a", "#8fae4c", "#7d8288"][(i * 5) % 3], 0.5),
      );
    for (const x of [0.5, 2.3])
      m.box([x, FLOOR, 0], [0.12, 1, 0.1], paint("#c9c3b4"));
  });
  m.fine = false;
}

function majlis(q: Quarter) {
  const { m } = q;
  const front = wallOf("74c0f126", 0);
  const pale = paint("#e6dfd0", 0.4);
  q.before(...front, () => {
    // Taller middle with two pierced panels over a porch on white columns.
    m.box([10, 5.4, -0.55], [3.5, 1.9, 1.1], plaster("#c8a078"));
    m.box([10, 3.55, 0.75], [3.2, 0.95, 1.5], pale);
    for (const s of [-1, 1]) {
      m.bar(
        [
          [10 + s * 1.35, 0.1, 1.3],
          [10 + s * 1.35, 2.75, 1.3],
        ],
        0.24,
        pale,
        8,
      );
      m.box([10 + s * 1.35, 2.7, 1.3], [0.66, 0.9, 0.6], pale);
      m.box([10 + s * 1.35, FLOOR, 0.3], [0.5, 3.4, 0.5], pale);
    }
    m.fine = true;
    for (const s of [-0.82, 0.82])
      item(m, ["net", 10 + s, 5.75, 1.35, 1.25], "#c8a078");
    m.at(0, 0, 0.03, 0, () => item(m, ["gate", 10, 0.2, 1.5, 2.5], "#c8a078"));
    slab(m, 8.7, 11.3, 0.16, 3.6, 0.02, paint(shadeOf("#c8a078", 0.7)));
    tub(m, 7.9, 0.6, 0.34, 0.6, BLUE, SHRUB, 1.4);
    slab(m, 12.4, 14, 1, 2.7, 0.03, paint("#dfe3e2", 0.4));
    m.fine = false;
  });
  q.write("majlis", front, [13, 3.7, 0.05], 2.4);
}

/** Red stones, stalls, doors and seats in the lanes to the coffee museum. */
function lane(q: Quarter) {
  const { m } = q;
  q.ground(
    // biome-ignore format: a table of corners
    [[130.4,26],[132.4,26],[130.9,8],[127.6,-6.4],[130.8,-11],[127.2,-20.2],[126.2,-18.8],[129.9,-10],[123,-7.2],[128.4,11.8],[128.2,15.6]],
    FLOOR + 0.09,
    REDSTONE,
  );
  const sign = wallOf("sign", 0);
  q.write("quarter", sign, [3.65, 2.85, 0.06], 5, 0.8);
  q.write("quarterLatin", sign, [3.65, 2, 0.06], 5.4, 0.42);
  q.front("mural", 0, () => {
    slab(m, 0.4, 7.6, 0.25, 3.55, 0.03, paint("#cf8a3c", 0.4));
    m.fine = true;
    // Three women in embroidered robes, only as shapes.
    for (const [x, robe, shawl] of [
      [1.7, "#8e2a1c", "#25211f"],
      [4, "#eadfb8", "#2a2522"],
      [6.2, "#d9a7ae", "#1f1d1d"],
    ] as const) {
      arched(m, x, 0.25, 1.7, 3, 0.06, paint(shawl, 0.4), 0.25);
      arched(m, x + 0.1, 0.25, 0.9, 2.1, 0.09, paint(robe, 0.4), 0.1);
    }
    m.fine = false;
  });
  q.front("mural", 3, () => {
    m.fine = true;
    for (const x of [3, 7, 10])
      tub(m, x, 0.6, 0.32, 0.55, BLACK_POT, GREEN, 0.7);
    bench(m, 15.6, 0.5, 0, TEAK, 1.7);
    m.fine = false;
  });
  m.fine = true;
  for (let i = 0; i < 4; i++)
    tub(m, ...q.p(133.6, 30 - i * 1.3), 0.4, 0.6, BLACK_POT, GREEN, 0.8);
  q.front("3682a5d7", 1, (long) => {
    stall(m, 0.6, 2, 0);
    stall(m, 4.2, 10.6, 3);
    stall(m, 13.2, 16.2, 6);
    m.box([long / 2, 0, 0.6], [long, 0.42, 1.3], CONCRETE);
  });
  q.front("67225e90", 1, () => stall(m, 0.4, 3.6, 2));
  // Leaves of red doors that stand open, and lockers with slats.
  const leafDoor = (id: string, i: number, xs: number[]) =>
    q.front(id, i, () => {
      for (const x of xs)
        m.box([x, 0.3, 0.42], [0.07, 2.2, 0.8], paint("#9c4a24", 0.4));
    });
  leafDoor("4a387c03", 1, [4.2, 5.8]);
  leafDoor("bd33ab04", 2, [10.4, 12.4]);
  leafDoor("711c91a3", 0, [4.5, 6.7]);
  const slats = ribs("#a9713f", 0.07, "#4a2d18");
  const locker = (x: number, z: number, turn: number) =>
    m.at(...rise(q.p(x, z), 0), turn, () => {
      m.box([0, FLOOR, 0], [1.1, 2, 0.8], TEAK);
      slab(m, -0.5, 0.5, 0.25, 2.1, 0.43, slats);
      m.box([0, 2.15, 0], [1.3, 0.1, 1], TEAK);
    });
  locker(129.1, 22, 1.37);
  locker(96.4, 20.1, 0.25);
  q.front("bd33ab04", 2, () => {
    // Carved sofa with a striped seat between two trunks of palm.
    m.box([5.6, FLOOR, 0.55], [2.8, 0.42, 0.7], WOOD);
    m.box([5.6, 0.58, 0.55], [2.6, 0.14, 0.62], paint("#a8202c", 0.4));
    m.box([5.6, 0.7, 0.24], [2.8, 0.6, 0.1], paint("#a8202c", 0.4));
    for (const x of [3.6, 7.6]) {
      m.bar(
        [
          [x, FLOOR, 0.6],
          [x, 1, 0.6],
        ],
        0.24,
        POLE,
        7,
      );
      m.bar(
        [
          [x, 1, 0.6],
          [x, 1.55, 0.6],
        ],
        0.2,
        metal("#b08a45", 0.4),
        7,
        0.06,
      );
    }
  });
  m.fine = false;
  q.write("coffee", wallOf("bd33ab04", 2), [5.6, 3.6, 0.05], 3.4);
  q.write("store", wallOf("711c91a3", 0), [5.6, 3.5, 0.05], 3.4);
  q.write("khayma", wallOf("5f477f39", 6), [31, 3.7, 0.05], 4.4);
}

const COURT: Point = [-46, 88];
/** Offices of the Ruler's Court on Al Fahidi Street: pilasters and gratings. */
export function fahidiCourt() {
  const q = new Quarter(COURT, 200);
  const { m } = q;
  q.houses(["courtEast", "courtGate", "courtMid", "courtWest"]);
  // Pale brick with panels of brown lattice on the eastern house.
  const brick = paved("#cdbfa6", 0.34, 0.14, 0.3);
  const lattice = weave("#6a4230", "#33221a", 0.16, 0.25);
  const { ring } = HOUSES.courtEast;
  for (const i of [0, 1, 3])
    q.before([...ring[i]], [...ring[(i + 1) % 4]], (long) => {
      m.box([long / 2, 5.3, 0.02], [long + 0.1, 0.95, 0.36], brick);
      const n = Math.round(long / 2.3);
      for (let k = 0; k <= n; k++)
        m.box([(long * k) / n, 6.2, 0.02], [0.34, 1.15, 0.34], brick);
      slab(m, 0, long, 6.25, 7.05, 0.02, lattice);
      m.fine = true;
      for (let k = 0; k <= n; k++)
        m.box([(long * k) / n, 7.35, 0.02], [0.18, 0.3, 0.18], CONCRETE);
      m.fine = false;
    });
  q.ground(
    // biome-ignore format: a table of corners
    [[-96.2,109.9],[-84.3,108.2],[-68.1,105.7],[-56.1,103.8],[-44.2,101.8],[-23.7,98.1],[0.8,90.4],[14,87.8],[13,84],[0.4,87.4],[-23,93],[-45,98],[-70,104.4],[-95.6,108.3]],
    FLOOR + 0.11,
    STONES,
  );
  // Brown board that points to the offices, a bin and a plan of the souks.
  q.before([1.5, 93.2], [5.5, 92.4], () => {
    m.box([2, 2.6, 0], [3.6, 1.5, 0.1], paint("#7a2f1c", 0.5));
    m.fine = true;
    for (let k = 0; k < 4; k++)
      slab(m, 0.8, 3.5, 2.78 + k * 0.33, 2.9 + k * 0.33, 0.08, CANVAS);
    m.fine = false;
    for (const x of [0.6, 3.4])
      m.box([x, FLOOR, -0.08], [0.1, 4, 0.1], metal("#a9adae"));
    m.box([-1.4, FLOOR, 0.1], [0.55, 1.15, 0.55], paint("#4b2f26", 0.2));
  });
  return q.build();
}

/** Name, model and place of each part of the quarter. */
export const fahidi: [string, () => THREE.Group, Point][] = [
  ["Al Fahidi, square of the mosque", fahidiPlaza, PLAZA],
  ["Al Fahidi, lanes", fahidiLanes, new Quarter([78, -36]).at],
  ["Al Fahidi, Arabian Tea House", fahidiSouth, new Quarter([88, 36]).at],
  ["Al Fahidi Street, offices", fahidiCourt, new Quarter(COURT).at],
];
