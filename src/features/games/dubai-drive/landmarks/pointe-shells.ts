// Raw shells of the garden houses at Palm Crown: slabs on columns, grey block
// walls, props under fresh slabs and scaffolds. No picture from the ground is
// known yet, so they stay plain: size and height are measured, all else is what
// such a shell looks like at its stage.
import {
  every,
  type Finish,
  grow,
  Model,
  paint,
  paved,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import type { Shell } from "./pointe-plan";

const CONCRETE = paint("#a19d95");
const SLAB = paint("#b0aca2");
const UNDER = paint("#77736c");
const BLOCKS = paved("#93918d", 0.4, 0.2);
const RENDER = paint("#b7ada0");
const RUST = paint("#7d4f3a");
const PLY = paint("#a06a3e");
const BEAM = paint("#c79d35");
const TUBE = paint("#8f9698");
const PLANK = paint("#a99470");
const WRAP = paint("#c4bfb4");
const DARK = paint("#4a4743");

/** Tops of the floors: ground floor, first floor, roof, room on the roof. */
export const FLOORS = [0.45, 4.65, 8.55, 11.9];
const THICK = 0.28;
const COLUMNS_X = [-6.35, -2.15, 2.15, 6.35];
const COLUMNS_Z = [-10.4, -5.2, 0, 5.2, 10.4];

type Box = [x0: number, x1: number, z0: number, z1: number];
/** Metres along a wall from its start, and heights above its floor. */
type Gap = [from: number, to: number, sill: number, head: number];

interface Plan {
  /** Walls of the ground floor and the floor above, and the slabs over them. */
  walls: [Box, Box];
  slabs: [Point[], Point[]];
  /** The room on the roof. */
  room: Box;
}

const rect = ([x0, x1, z0, z1]: Box): Point[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

const PLANS: Record<1 | 2 | 3, Plan> = {
  // The upper floor covers a carport on the street side.
  1: {
    walls: [
      [-6.7, 6.7, -10.8, 5.4],
      [-6.7, 6.7, -9, 10.8],
    ],
    slabs: [
      rect([-6.7, 6.7, -10.8, 10.8]),
      [
        [-6.7, -9],
        [6.7, -9],
        [6.7, 10.8],
        [1.2, 10.8],
        [1.2, 9.2],
        [-6.7, 9.2],
      ],
    ],
    room: [-6.5, 0.4, -4.6, 5.4],
  },
  // A deep terrace on the garden side.
  2: {
    walls: [
      [-6.7, 6.7, -7.4, 10.8],
      [-6.7, 6.7, -10.8, 9.2],
    ],
    slabs: [
      rect([-6.7, 6.7, -10.8, 10.8]),
      [
        [-6.7, -10.8],
        [0.4, -10.8],
        [0.4, -8.4],
        [6.7, -8.4],
        [6.7, 10],
        [-6.7, 10],
      ],
    ],
    room: [-0.4, 6.5, -6.2, 4.2],
  },
  // An upper floor set back behind a terrace over the entrance.
  3: {
    walls: [
      [-6.7, 6.7, -10.8, 8.2],
      [-6.7, 6.7, -10.8, 5.2],
    ],
    slabs: [
      [
        [-6.7, -10.8],
        [6.7, -10.8],
        [6.7, 8.2],
        [0.6, 8.2],
        [0.6, 10.8],
        [-6.7, 10.8],
      ],
      rect([-6.7, 6.7, -10.8, 6.6]),
    ],
    room: [-3.6, 4.6, -3.2, 6.2],
  },
};

const chance = (seed: number, k: number) => {
  const v = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** A wall 20 cm thick with openings, from a to b. */
function wall(
  m: Model,
  a: Point,
  b: Point,
  [y0, y1]: [number, number],
  gaps: Gap[],
  finish: Finish,
) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const turn = Math.atan2(-uz, ux);
  const put = (from: number, to: number, low: number, high: number) => {
    if (to - from < 0.05 || high - low < 0.05) return;
    const s = (from + to) / 2;
    m.box(
      [a[0] + ux * s, low, a[1] + uz * s],
      [to - from, high - low, 0.2],
      finish,
      turn,
    );
  };
  let at = 0;
  for (const [from, to, sill, head] of gaps) {
    put(at, from, y0, y1);
    put(from, to, y0, y0 + sill);
    put(from, to, y0 + head, y1);
    at = to;
  }
  put(at, long, y0, y1);
}

/** Openings of the long and the short sides, by floor. */
const SIDE: Gap[][] = [
  [
    [1.6, 2.6, 1.1, 2.7],
    [4.4, 6.6, 0.9, 2.9],
    [10.2, 11, 1.5, 2.7],
  ],
  [
    [2.2, 3.4, 0.9, 2.7],
    [6.4, 7.2, 1.5, 2.7],
    [10, 12.2, 0.9, 2.7],
  ],
];
const END: Gap[][] = [
  [
    [0.9, 5.2, 0, 3],
    [6.2, 7.6, 0, 2.7],
    [8.4, 12.4, 0, 3],
  ],
  [
    [1, 4.6, 0, 2.8],
    [5.6, 7.4, 0.9, 2.7],
    [8.8, 12.4, 0, 2.8],
  ],
];

/** Block walls round a floor; `share` of them stands. */
function storey(
  m: Model,
  [x0, x1, z0, z1]: Box,
  floor: number,
  y: [number, number],
  share: number,
  seed: number,
  finish = BLOCKS,
) {
  const fit = (gaps: Gap[], long: number) =>
    gaps.filter(([, to]) => to < long - 0.6);
  const sides: [Point, Point, Gap[]][] = [
    [[x0 + 0.1, z0], [x0 + 0.1, z1], fit(SIDE[floor], z1 - z0)],
    [[x1 - 0.1, z1], [x1 - 0.1, z0], fit(SIDE[floor], z1 - z0)],
    [
      [x0 + 0.2, z1 - 0.1],
      [x1 - 0.2, z1 - 0.1],
      fit(END[floor], x1 - x0 - 0.4),
    ],
    [
      [x1 - 0.2, z0 + 0.1],
      [x0 + 0.2, z0 + 0.1],
      fit(END[floor], x1 - x0 - 0.4),
    ],
  ];
  sides.forEach(([a, b, gaps], i) => {
    const grown = share > 0.95 ? 1 : share * (0.5 + chance(seed, i));
    if (grown < 0.18) return;
    const top = y[0] + (y[1] - y[0]) * Math.min(grown, 1);
    wall(
      m,
      a,
      b,
      [y[0], top],
      gaps.map(([p, q, sill, head]): Gap => {
        const h = top - y[0];
        return [p, q, Math.min(sill, h), Math.min(head, h)];
      }),
      finish,
    );
  });
}

function columns(
  m: Model,
  ring: Point[],
  [y0, y1]: [number, number],
  bars: number,
) {
  const inside = (x: number, z: number) => {
    let hit = false;
    ring.forEach(([xa, za], i) => {
      const [xb, zb] = ring[(i + 1) % ring.length];
      if (za > z !== zb > z && x < xa + ((z - za) / (zb - za)) * (xb - xa))
        hit = !hit;
    });
    return hit;
  };
  for (const x of COLUMNS_X)
    for (const z of COLUMNS_Z) {
      if (!inside(x * 0.97, z * 0.97)) continue;
      m.box([x, y0, z], [0.3, y1 - y0, 0.6], CONCRETE);
      if (!bars) continue;
      // Starter bars for the next storey.
      m.fine = true;
      for (const [u, v] of [
        [-0.1, -0.24],
        [0.1, -0.24],
        [0.1, 0.24],
        [-0.1, 0.24],
        [0, 0.1],
      ])
        m.blade([x + u, y1, z + v], 0.022, bars, 0, RUST);
      m.fine = false;
    }
}

/** Slab with its dark underside; the edge is raw concrete or still in boards. */
function slab(m: Model, ring: Point[], top: number, boards = false) {
  m.solid(ring, top - THICK, top, CONCRETE, SLAB);
  m.plate({ y: top - THICK, p: ring }, UNDER);
  if (boards)
    m.tower(
      [
        { y: top - THICK - 0.12, p: grow(ring, 0.06) },
        { y: top + 0.05, p: grow(ring, 0.06) },
      ],
      PLY,
      null,
    );
}

/** Props with yellow beams and boards under a slab that was just cast. */
function props(m: Model, [x0, x1, z0, z1]: Box, y0: number, y1: number) {
  m.fine = true;
  for (const x of every(x0 + 0.7, x1 - 0.5, 1.5)) {
    m.box([x, y1 - 0.22, (z0 + z1) / 2], [0.08, 0.2, z1 - z0 - 0.6], BEAM);
    for (const z of every(z0 + 0.7, z1 - 0.5, 1.5))
      m.blade([x, y0, z], 0.06, y1 - y0 - 0.22, 0, TUBE);
  }
  m.fine = false;
}

/** Guard rail of tubes along the edge of a slab. */
function guard(m: Model, ring: Point[], y: number) {
  m.fine = true;
  const edge = grow(ring, -0.12);
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length];
    for (const h of [0.55, 1.05])
      m.bar(
        [
          [a[0], y + h, a[1]],
          [b[0], y + h, b[1]],
        ],
        0.024,
        TUBE,
        3,
      );
    const n = Math.max(
      Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4),
      1,
    );
    for (let k = 0; k < n; k++)
      m.blade(
        [a[0] + ((b[0] - a[0]) * k) / n, y, a[1] + ((b[1] - a[1]) * k) / n],
        0.05,
        1.1,
        0,
        TUBE,
      );
  });
  m.fine = false;
}

/** Scaffold before one side of a house, from a to b with the house on its left. */
export function scaffold(
  m: Model,
  a: Point,
  b: Point,
  y0: number,
  high: number,
) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const [nx, nz] = [-uz, ux];
  const spot = (s: number, out: number): Point => [
    a[0] + ux * s + nx * out,
    a[1] + uz * s + nz * out,
  ];
  const turn = Math.atan2(-uz, ux);
  const lifts = every(y0 + 2, y0 + high - 0.2, 2);
  const n = Math.max(Math.round(long / 2.2), 2);
  // From afar only the platforms are seen.
  for (const y of lifts) {
    const [x, z] = spot(long / 2, 0.85);
    m.box([x, y, z], [long, 0.05, 0.9], PLANK, turn);
  }
  m.fine = true;
  for (let k = 0; k <= n; k++)
    for (const out of [0.35, 1.35]) {
      const [x, z] = spot((long * k) / n, out);
      m.blade([x, 0.02, z], 0.055, y0 + high + (out > 1 ? 1 : 0), turn, TUBE);
    }
  for (const y of lifts)
    for (const h of [-0.12, 0.5, 1])
      for (const out of h < 0 ? [0.35, 1.35] : [1.35]) {
        const [p, q] = [spot(-0.2, out), spot(long + 0.2, out)];
        m.bar(
          [
            [p[0], y + h, p[1]],
            [q[0], y + h, q[1]],
          ],
          0.026,
          TUBE,
          3,
        );
      }
  // Braces that cross the face.
  for (let k = 0; k + 1 <= n; k += 2) {
    const [p, q] = [spot((long * k) / n, 1.4), spot((long * (k + 1)) / n, 1.4)];
    m.bar(
      lifts.map((y, i): Vec => {
        const [x, z] = i % 2 ? p : q;
        return [x, y, z];
      }),
      0.024,
      TUBE,
      3,
    );
  }
  m.fine = false;
}

/** Block pallets, sand and timber on a slab or beside the house. */
function stacks(m: Model, spots: Vec[], seed: number) {
  m.fine = true;
  spots.forEach(([x, y, z], i) => {
    const r = chance(seed, i + 7);
    if (r < 0.55) {
      m.box([x, y + 0.12, z], [1.2, 0.85 + r * 0.6, 1], BLOCKS, r * 0.3);
      m.box([x, y, z], [1.2, 0.12, 1], PLANK, r * 0.3);
    } else if (r < 0.8)
      for (let k = 0; k < 4; k++)
        m.box([x, y + k * 0.09, z], [3, 0.08, 1 - k * 0.12], PLANK, r * 2);
    else m.box([x, y, z], [1.1, 0.9, 1.1], WRAP, r);
  });
  m.fine = false;
}

/** One shell about the middle of its plot, its street front towards +z. */
export function shell(m: Model, { stage, plan }: Shell, seed: number) {
  const s = Math.sign(plan);
  const flip = ([x, z]: Point): Point => [x * s, z];
  const box = ([a, b, c, d]: Box): Box =>
    s > 0 ? [a, b, c, d] : [-b, -a, c, d];
  const { walls, slabs, room } = PLANS[Math.abs(plan) as 1 | 2 | 3];
  const [first, roof] = slabs.map((ring) => ring.map(flip));
  const [ground, upper] = walls.map(box);
  const [y0, y1, y2, y3] = FLOORS;
  const base = rect([-7, 7, -11.1, 11.1]);
  m.solid(base, -0.3, y0, CONCRETE, SLAB);
  // Ground floor.
  columns(m, base, [y0, y1 - THICK], stage ? 0 : 1.1);
  storey(
    m,
    ground,
    0,
    [y0, y1 - THICK],
    [0, 0.45, 0.95, 1, 1][stage],
    seed,
    stage === 4 ? RENDER : BLOCKS,
  );
  if (!stage) {
    // Half of the first slab is being boarded.
    const half = box([-6.7, 6.7, -10.8, -0.4]);
    m.box(
      [0, y1 - THICK - 0.06, (half[2] + half[3]) / 2],
      [half[1] - half[0], 0.06, half[3] - half[2]],
      PLY,
    );
    props(m, half, y0, y1 - THICK - 0.06);
    guard(m, rect(half), y1 - THICK);
    stacks(
      m,
      [
        [2.5, y0, 6.5],
        [-3, y0, 8.5],
        [4.6, y0, 9],
      ],
      seed,
    );
    return;
  }
  slab(m, first, y1);
  stacks(
    m,
    [
      [0.8 * s, y1, 2],
      [-3.4 * s, y1, -3.8],
    ],
    seed,
  );
  columns(m, stage > 1 ? roof : first, [y1, y2 - THICK], stage > 1 ? 0 : 1.1);
  guard(m, first, y1);
  if (stage === 1) return;
  slab(m, roof, y2, stage === 2);
  if (stage === 2) {
    props(m, upper, y1, y2 - THICK);
    guard(m, roof, y2);
    storey(m, upper, 1, [y1, y2 - THICK], 0.35, seed + 3);
    stacks(m, [[2 * s, y2, -4]], seed + 5);
    columns(m, rect(box(room)), [y2, y2 + 0.05], 1.1);
    return;
  }
  storey(m, upper, 1, [y1, y2 - THICK], 1, seed + 3);
  // Parapet of blocks round the roof.
  const outer = roof;
  outer.forEach((a, i) => {
    const b = outer[(i + 1) % outer.length];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const long = Math.hypot(dx, dz);
    m.box(
      [
        (a[0] + b[0]) / 2 - (dz / long) * 0.1 * s,
        y2,
        (a[1] + b[1]) / 2 + (dx / long) * 0.1 * s,
      ],
      [long, 1.05, 0.2],
      BLOCKS,
      Math.atan2(-dz, dx),
    );
  });
  const top = box(room);
  if (stage === 3) {
    columns(m, rect(top), [y2, y3 - THICK], 0.9);
    stacks(
      m,
      [
        [top[1] - 1, y2, top[3] + 1.6],
        [top[0], y2, top[2] - 1.6],
      ],
      seed,
    );
  } else {
    storey(m, top, 1, [y2, y3 - THICK], 1, seed + 9);
    slab(m, rect(grow4(top, 0.5)), y3);
    m.box([(top[0] + top[1]) / 2, y3, top[2] + 1.6], [2.6, 1.3, 2.4], BLOCKS);
  }
  // Scaffolds stand where walls are being finished.
  const high = stage === 4 ? y2 + 1 : y2;
  scaffold(m, [-6.7, 10.8], [6.7, 10.8], 0, high);
  if (chance(seed, 2) > 0.35)
    scaffold(m, [s * 6.7, s * 10.6], [s * 6.7, s * -10.6], 0, high - 0.4);
  if (stage === 4) scaffold(m, [6.7, -10.8], [-6.7, -10.8], 0, high);
  // Shade behind the openings, so that nobody looks straight through.
  m.box([0, y0, -1], [0.2, y1 - THICK - y0, 9], DARK);
  m.box([0, y1, -2], [9, y2 - THICK - y1, 0.2], DARK);
}

const grow4 = ([a, b, c, d]: Box, by: number): Box => [
  a - by,
  b + by,
  c - by,
  d + by,
];

/** Several neighbours in one model about `[b, a]`. */
export function shells(list: Shell[], [b0, a0]: Point) {
  const m = new Model(230);
  list.forEach((house, i) => {
    const [b, a] = house.at;
    const turn = ((house.front + 90) * Math.PI) / 180;
    m.at(b - b0, 0, a0 - a, turn, () => shell(m, house, b * 0.13 + i));
  });
  return m;
}
