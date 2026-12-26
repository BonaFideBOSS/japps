// What stands on the building site of Palm Crown besides the shells: cabins with
// white roofs, stacks of material, fences of plain panels, the low wall towards
// the beach and the rest of the car park beside the mosque. Places and colours
// follow the satellite passes of December 2026; shapes are plain on purpose.
import type * as THREE from "three";
import {
  every,
  grow,
  louvres,
  type Model,
  metal,
  paint,
  paved,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { Paving } from "./pointe-ground";
import {
  BEACH_WALLS,
  GATES,
  HOARDINGS,
  JETTY,
  RAMP_ENDS,
  ROAD_CROSS,
  ROAD_LEFT,
  ROAD_RAMP,
  ROAD_RIGHT,
  type Spot,
  TALL_FENCE,
  xz,
} from "./pointe-plan";

const WHITE = paint("#e4e3de", 0.1);
const ROOF = paint("#efeee9");
const PANEL = paint("#e2e1dc");
const SEAM = paint("#b9b8b2");
const STEEL = metal("#8d9294");
const GLASS = paint("#3c4a52");
const DOOR = paint("#7f8a90");
const UNIT = paint("#d7d8d6");
const BLOCKS = paved("#93918d", 0.4, 0.2);
const CONCRETE = paint("#a8a49b");
const RUST = paint("#84523b");
const REDDISH = paint("#a85f43");
const BOARD = paint("#b07a48");
const YELLOW = paint("#c9a23c");
const TIMBER = paint("#a08a64");
const TUBES = paint("#8c8b92");
const EARTH = paint("#8a6a4c");
const WET = paint("#5a4e42");
const BANK = paint("#a08c6e");
const WRAP = paint("#d8d5cc");
const PLASTER = paint("#cbbfa9", 0.15);
const PILE = paint("#6a5c4c");
const FRAME = paint("#e3dfd6", 0.2);
const SAND = paint("#b9a98d");
/** The browner ground beside the trunk road, and its dust on asphalt. */
const DUSK = paint("#a08f78");
const DUST = paint("#756e65");
const SLAB = paved("#98958e", 5.4, 5.4);

/** Half the width of the new road. */
const HALF = 4;

/** The ring road: one level of asphalt between plain kerbs. */
export function ringRoad(): THREE.Object3D {
  const g = new Paving();
  g.strip(ROAD_LEFT, [-HALF, HALF], "asphalt", 0.07)
    .strip(ROAD_RIGHT, [-HALF, HALF], "asphalt", 0.082)
    .strip(ROAD_CROSS, [-3.6, 3.6], "asphalt", 0.094)
    .strip(ROAD_RAMP, [-3, 3], "asphalt", 0.094);
  for (const line of RAMP_ENDS) g.strip(line, [-3.4, 3.4], "asphalt", 0.106);
  // Kerbs stop where another road comes in.
  const [l, r] = [ROAD_LEFT, ROAD_RIGHT];
  g.kerb(l.slice(0, 14), HALF, 0.2)
    .kerb(l.slice(13), HALF, 0.2)
    .kerb(l.slice(0, 7), -HALF, 0.2)
    .kerb(l.slice(8, 10), -HALF, 0.2)
    .kerb(l.slice(11), -HALF, 0.2)
    .kerb(r.slice(0, 7), HALF, 0.2)
    .kerb(r.slice(8), HALF, 0.2)
    .kerb(r, -HALF, 0.2);
  return g.build();
}

/** Metres along a line, with the way it runs at each of them. */
function paced(line: Spot[], step: number) {
  const out: { at: Spot; turn: number; long: number }[] = [];
  for (let i = 1; i < line.length; i++) {
    const [[b0, a0], [b1, a1]] = [line[i - 1], line[i]];
    const l = Math.hypot(b1 - b0, a1 - a0);
    const n = Math.max(Math.round(l / step), 1);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      out.push({
        at: [b0 + (b1 - b0) * t, a0 + (a1 - a0) * t],
        turn: Math.atan2(a1 - a0, b1 - b0),
        long: l / n,
      });
    }
  }
  return out;
}

/** A fence of plain panels on posts; the site lies on the left of its line. */
export function hoarding(m: Model, line: Spot[], high = 2.5) {
  for (const { at, turn, long } of paced(line, 9.6)) {
    const [x, z] = xz(at);
    m.box([x, 0.08, z], [long + 0.02, high - 0.08, 0.05], PANEL, turn);
    m.box([x, high, z], [long + 0.02, 0.07, 0.09], SEAM, turn);
  }
  m.fine = true;
  for (const { at, turn, long } of paced(line, 2.4)) {
    const [x, z] = xz(at);
    m.at(x, 0, z, turn, () => {
      m.box([long / 2, 0, -0.07], [0.08, high, 0.08], STEEL);
      m.box([long / 2, 0.1, 0.034], [0.05, high - 0.12, 0.012], SEAM);
      m.bar(
        [
          [long / 2, high - 0.6, -0.1],
          [long / 2, 0.2, -1.25],
        ],
        0.03,
        STEEL,
        3,
      );
      m.box([long / 2, 0, -1.3], [0.9, 0.36, 0.45], CONCRETE);
    });
  }
  m.fine = false;
}

/** Two leaves of the same panels on wheels, shut. */
export function gate(m: Model, [p, q]: [Spot, Spot]) {
  const [a, b] = [xz(p), xz(q)];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const turn = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  m.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, turn, () => {
    for (const s of [-1, 1]) {
      const [mid, half] = [(s * long) / 4, long / 2 - 0.12];
      m.box([mid, 0.18, 0], [half, 2.2, 0.05], PANEL);
      for (const y of [0.14, 1.2, 2.34])
        m.box([mid, y, 0], [half, 0.07, 0.1], STEEL);
      m.box([(s * long) / 2, 0, 0], [0.16, 2.9, 0.16], STEEL);
      m.fine = true;
      for (const k of [0, 1, 2, 3])
        m.box([mid + (k / 3 - 0.5) * half, 0.18, 0], [0.07, 2.2, 0.1], STEEL);
      m.box([s * 0.5, 0, 0], [0.24, 0.16, 0.07], RUST);
      m.box([mid + (s * half) / 3, 0, 0], [0.24, 0.16, 0.07], RUST);
      m.fine = false;
    }
  });
}

/** A jetty of planks on piles, its deck a metre above the sea. */
function jetty(m: Model) {
  const planks = paved("#8f7b62", 2.4, 0.16);
  JETTY.forEach(([p, q], i) => {
    const [a, b] = [xz(p), xz(q)];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const wide = i ? 4.4 : 3;
    // The crossing pier lies a finger's breadth higher.
    const y = -0.62 + i * 0.03;
    const turn = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) + Math.PI / 2;
    m.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, turn, () => {
      m.box([0, y - 0.34, 0], [wide - 0.2, 0.3, long], TIMBER);
      m.box([0, y - 0.05, 0], [wide, 0.06, long], planks);
      for (const s of [-1, 1])
        for (const k of every(-long / 2 + 1.4, long / 2 - 1, 5.2))
          m.box([s * (wide / 2 - 0.3), -5, k], [0.32, y + 4.9, 0.32], PILE);
      m.fine = true;
      for (const s of [-1, 1])
        for (const k of every(-long / 2 + 4, long / 2 - 1, 10.4))
          m.box([s * (wide / 2 - 0.2), y, k], [0.22, 0.5, 0.22], PILE);
      m.fine = false;
    });
  });
}

/** The low block wall between plots and beach; its foot reaches into the sand. */
export function beachWall(m: Model, line: Spot[]) {
  for (const { at, turn, long } of paced(line, 4)) {
    const [x, z] = xz(at);
    m.box([x, -1.6, z], [long + 0.1, 2.5, 0.2], BLOCKS, turn);
    m.box([x, 0.9, z], [long + 0.1, 0.08, 0.28], CONCRETE, turn);
  }
}

/** A row of site cabins side by side under one white roof. */
export function cabins(
  m: Model,
  [b, a]: Spot,
  {
    count,
    long = 11.6,
    turn = 0,
  }: { count: number; long?: number; turn?: number },
) {
  const [x, z] = xz([b, a]);
  const wide = 3.05;
  m.at(x, 0, z, turn, () => {
    const deep = count * wide;
    m.box([0, 0.32, 0], [long, 2.55, deep], WHITE);
    m.box([0, 2.87, 0], [long + 0.7, 0.14, deep + 0.7], ROOF);
    m.box([0, 0.02, 0], [long - 0.6, 0.3, deep - 0.6], WET);
    m.fine = true;
    for (let k = 0; k < count; k++) {
      const w = (k + 0.5) * wide - deep / 2;
      for (const s of [1, -1]) {
        const out = s * (long / 2);
        // Doors on one side, windows and cooling units on both.
        if (s > 0) {
          m.box([out + 0.02, 0.4, w - 0.7], [0.05, 2.05, 0.92], DOOR);
          m.box([out + 0.5, 0, w - 0.7], [0.9, 0.3, 1.2], STEEL);
        }
        m.box([out + s * 0.02, 1.3, w + 0.55], [0.05, 1, 1.1], GLASS);
        if (s < 0) m.box([out - 0.2, 1.7, w - 0.8], [0.36, 0.45, 0.7], UNIT);
      }
      if (k)
        for (const s of [1, -1])
          m.box(
            [s * (long / 2 + 0.012), 0.32, k * wide - deep / 2],
            [0.02, 2.55, 0.06],
            SEAM,
          );
    }
    m.fine = false;
  });
}

/** The long hall with a low white roof in the middle of the right triangle. */
function hall(m: Model, [b, a]: Spot) {
  const [x, z] = xz([b, a]);
  const [w, d] = [6.9, 16.4];
  m.at(x, 0, z, 0, () => {
    m.box([0, 0, 0], [w * 2 - 0.8, 3.3, d * 2 - 0.8], WHITE);
    m.tower(
      [
        {
          y: 3.3,
          p: [
            [-w, -d],
            [w, -d],
            [w, d],
            [-w, d],
          ],
        },
        {
          y: 4.35,
          p: [
            [-0.05, -d],
            [0.05, -d],
            [0.05, d],
            [-0.05, d],
          ],
        },
      ],
      ROOF,
      ROOF,
    );
    m.fine = true;
    for (const s of [1, -1])
      for (const q of every(-13.5, 14, 4.5)) {
        m.box([s * (w - 0.38), 1.1, q], [0.06, 1.2, 2.2], GLASS);
        m.box([s * (w - 0.1), 0.2, q + 2.2], [0.5, 0.75, 0.9], UNIT);
      }
    m.fine = false;
  });
}

/** Long goods laid out beside each other on timbers. */
function bundles(
  m: Model,
  [b, a]: Spot,
  finish: ReturnType<typeof paint>,
  {
    rows,
    long = 11.8,
    apart = 1.5,
    high = 0.5,
    turn = 0,
  }: {
    rows: number;
    long?: number;
    apart?: number;
    high?: number;
    turn?: number;
  },
) {
  const [x, z] = xz([b, a]);
  m.at(x, 0, z, turn, () => {
    for (let k = 0; k < rows; k++) {
      const w = (k - (rows - 1) / 2) * apart;
      const l = long * (0.8 + 0.2 * Math.sin(k * 2.7 + b));
      const h = high * (0.65 + 0.35 * Math.cos(k * 1.9 + a));
      m.box([0.3 * Math.sin(k * 5.1), 0.14, w], [l, h, apart * 0.62], finish);
    }
    m.fine = true;
    for (const s of [-1, 0, 1])
      m.box([(s * long) / 3, 0, 0], [0.12, 0.14, rows * apart], TIMBER);
    m.fine = false;
  });
}

/** Stacks of boards, blocks or wrapped goods in a loose grid. */
function stacks(
  m: Model,
  [b, a]: Spot,
  finish: ReturnType<typeof paint>,
  {
    nx,
    nz,
    size = [2.5, 0.8, 1.25],
    gap = 0.9,
    turn = 0,
    layer = 0.2,
  }: {
    nx: number;
    nz: number;
    size?: Vec;
    gap?: number;
    turn?: number;
    layer?: number;
  },
) {
  const [x, z] = xz([b, a]);
  m.at(x, 0, z, turn, () => {
    for (let i = 0; i < nx; i++)
      for (let k = 0; k < nz; k++) {
        const r = Math.abs(Math.sin(i * 12.9 + k * 78.2 + b) * 43.7) % 1;
        if (r < 0.14) continue;
        const [w, d] = [size[0], size[2]];
        const h = size[1] * (0.5 + r * 0.8);
        const at: Point = [
          (i - (nx - 1) / 2) * (w + gap) + (r - 0.5) * 0.3,
          (k - (nz - 1) / 2) * (d + gap),
        ];
        m.at(at[0], 0, at[1], (r - 0.5) * 0.16, () => {
          m.box([0, 0.1, 0], [w, h, d], finish);
          // Bearers below, and the joints between the layers.
          m.fine = true;
          for (const s of [-1, 1])
            m.box([s * w * 0.32, 0, 0], [0.1, 0.1, d], TIMBER);
          for (const y of every(0.1 + layer, h, layer))
            m.box([0, y, 0], [w + 0.012, 0.022, d + 0.012], WET);
          m.fine = false;
        });
      }
  });
}

/** A heap of loose ground, `high` metres in its middle. */
function heap(m: Model, [b, a]: Spot, r: number, high: number, finish = EARTH) {
  const [x, z] = xz([b, a]);
  const ring = (k: number, y: number) => ({
    y,
    p: Array.from({ length: 14 }, (_, i): Point => {
      const t = (i / 14) * Math.PI * 2;
      const w =
        r * k * (1 + 0.16 * Math.sin(t * 3 + b) + 0.1 * Math.cos(t * 5));
      return [x + Math.cos(t) * w, z + Math.sin(t) * w * 0.8];
    }),
  });
  m.tower(
    [
      ring(1, -0.2),
      ring(0.82, high * 0.35),
      ring(0.5, high * 0.8),
      ring(0.2, high),
    ],
    finish,
    finish,
  );
}

/**
 * A dug-out plot. The ground of the map cannot be opened, so the pit is the wet
 * floor between banks of what came out of it; at one end diggers drive in.
 */
function pit(m: Model, at: Spot, [long, wide]: [number, number], turn: number) {
  const [x, z] = xz(at);
  const edge = (t: number, out: number): Point => {
    const w = 1 + 0.06 * Math.sin(t * 3 + 1) + 0.04 * Math.cos(t * 7 + out);
    const [u, v] = [Math.cos(t), Math.sin(t)];
    const square = (q: number) => Math.sign(q) * Math.abs(q) ** 0.6;
    return [square(u) * (long / 2 + out) * w, square(v) * (wide / 2 + out) * w];
  };
  const BANKS: Point[] = [
    [-0.2, 0.03],
    [1.2, 1.05],
    [2.2, 1.5],
    [3.6, 0.8],
    [5.4, -0.3],
  ];
  m.at(x, 0, z, turn, () => {
    const floor = Array.from({ length: 28 }, (_, i) =>
      edge((i / 28) * Math.PI * 2, 0),
    );
    m.plate({ y: 0.05, p: floor }, WET);
    m.sheet(
      40,
      4,
      (u, v) => {
        const t = -u * Math.PI * 2;
        const [out, high] = BANKS[Math.round(v * 4)];
        const way = Math.min(Math.abs(Math.sin(t / 2)) * 3.2, 1);
        const lift = 0.75 + 0.3 * Math.sin(t * 5 + 2) + 0.2 * Math.sin(t * 11);
        const [p, q] = edge(t, out);
        return [p, high > 0.03 ? high * way ** 2 * lift : high, q];
      },
      BANK,
    );
  });
}

/** The small house of the utilities at the outer end of the right bay. */
function substation(m: Model) {
  // Its long side lies along the end of the street before it.
  const [x, z] = xz([318.3, -42.9]);
  m.at(x, 0, z, -0.765, () => {
    m.solid(
      [
        [-7, -4.2],
        [7, -4.2],
        [7, 4.2],
        [-7, 4.2],
      ],
      -0.6,
      3.9,
      PLASTER,
      paint("#b5aea1"),
    );
    m.fine = true;
    for (const k of [-4.6, 0, 4.6])
      for (const s of [1, -1])
        m.box([k, 0, s * 4.22], [2, 2.6, 0.06], louvres("#8d8a80", 1, 0.12));
    m.fine = false;
  });
}

/** What is left of the car park: a low platform, as bright as the sand but grey. */
const DECK: Spot[] = [
  [37, -311.5],
  [101.5, -311.5],
  [104, -326],
  [99.5, -350],
  [94.6, -368],
  [36.4, -356.4],
  [36, -326],
];

function deck(m: Model) {
  const ring = DECK.map(xz);
  m.solid(ring, -0.3, 0.86, CONCRETE, SLAB);
  // A low wall all round, open where cars drive on from the mosque.
  const inner = grow(ring, -0.1);
  inner.forEach((p, i) => {
    const q = inner[(i + 1) % inner.length];
    if (i === 5) return;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    m.box(
      [(p[0] + q[0]) / 2, 0.86, (p[1] + q[1]) / 2],
      [l, 0.62, 0.2],
      CONCRETE,
      Math.atan2(-(q[1] - p[1]), q[0] - p[0]),
    );
  });
}

/** The white frame over both mouths of the tunnel, before its earlier edge. */
function tunnelHead(m: Model) {
  const [from, to, front, back] = [-21.4, 12.8, 155.75, 151.6];
  const wide = to - from;
  const mid = (from + to) / 2;
  m.box([mid, -0.98, (front + back) / 2], [wide, 2.3, front - back], FRAME);
  m.box(
    [mid, 1.32, (front + back) / 2],
    [wide + 0.2, 0.08, front - back + 0.2],
    ROOF,
  );
  // Its ends stand on the walls of the cut.
  for (const b of [from + 0.5, to - 0.5])
    m.box([b, -0.4, front + 1.6], [1, 1.5, 3.4], FRAME);
}

/**
 * Sand on both edges of the old ramp and of the new road: a film of dust that
 * runs out on the asphalt, and a low bank on it that ends in the ground or at the
 * kerb. The ramp is the paler of the two on the satellite, so more lies there.
 */
function drifts(m: Model) {
  m.fine = true;
  const lay = (line: Spot[], half: number, y: number, kerb: boolean) => {
    const path = paced(line, 3.2);
    const edge = (s: number, wide: number, rows: [number, number][]) =>
      m.sheet(
        path.length - 1,
        rows.length,
        (u, v) => {
          const i = Math.round(u * (path.length - 1));
          const { at, turn } = path[i];
          const k = i * 0.21 + s * 2 + half;
          const wave = 1 + 0.3 * Math.sin(k) + 0.16 * Math.sin(k * 2.7);
          const row = Math.round(v * rows.length);
          const [out, high] = row
            ? rows[row - 1]
            : [half - wide * wave, rows[0][1] - 0.04];
          const [b, a] = at;
          const [x, z] = xz([
            b + Math.sin(turn) * out * s,
            a - Math.cos(turn) * out * s,
          ]);
          return [x, y + high, z];
        },
        rows.length > 1 ? (kerb ? SAND : DUSK) : DUST,
      );
    for (const s of [-1, 1]) {
      edge(s, kerb ? 0.6 : 1.35, [[half - 0.02, 0.041]]);
      edge(s, kerb ? 0.26 : 0.6, [
        [half - 0.1, 0.066],
        kerb ? [half + 0.01, 0.09] : [half + 1.2, -0.17],
      ]);
    }
  };
  lay(ROAD_RAMP, 3, 0.107, false);
  lay(ROAD_LEFT, HALF, 0.083, true);
  lay(ROAD_RIGHT, HALF, 0.095, true);
  m.fine = false;
}

/** Barriers of concrete across the old ramps beside the trunk road. */
function barriers(m: Model, from: Spot, to: Spot) {
  for (const { at, turn } of paced([from, to], 2.1)) {
    const [x, z] = xz(at);
    m.box([x, 0, z], [1.96, 0.3, 0.6], CONCRETE, turn);
    m.box([x, 0.3, z], [1.96, 0.55, 0.24], CONCRETE, turn);
  }
}

/** Something that stands on the site, and the middle of it. */
export interface Part {
  at: Spot;
  /** Metres up to which its small parts show. */
  reach: number;
  build: (m: Model) => void;
}

const middle = (line: Spot[]): Spot => line[line.length >> 1];

const HUTS: Part[] = [
  {
    at: [-8, -48],
    reach: 170,
    build: (m) => cabins(m, [-5.9, -48.5], { count: 7, long: 9.6 }),
  },
  {
    at: [0, -90],
    reach: 170,
    build: (m) => {
      cabins(m, [-12, -89], { count: 7 });
      cabins(m, [12.4, -92.5], { count: 7 });
    },
  },
  {
    at: [-52, -342],
    reach: 170,
    build: (m) => cabins(m, [-52, -342], { count: 4, long: 9.4, turn: 0.1 }),
  },
  { at: [80, -229], reach: 170, build: (m) => hall(m, [80.4, -229]) },
];

/** Rebar, formwork, tubes, blocks and heaps where the colours show them. */
const YARDS: Part[] = [
  {
    at: [112, -252],
    reach: 160,
    build: (m) => {
      bundles(m, [113, -225], REDDISH, { rows: 7, turn: 0.2 });
      bundles(m, [124, -236], RUST, { rows: 6, turn: 0.2 });
      const beams: Vec = [3.9, 0.9, 1.1];
      stacks(m, [106, -255], YELLOW, { nx: 3, nz: 7, size: beams, turn: 0.1 });
      stacks(m, [100, -283], REDDISH, { nx: 3, nz: 5 });
      heap(m, [62, -291], 5, 1.7, paint("#b7a483"));
    },
  },
  {
    at: [-98, -235],
    reach: 160,
    build: (m) => {
      stacks(m, [-112, -228], BOARD, { nx: 3, nz: 5, turn: 0.5 });
      const pallet: Vec = [1.2, 1.1, 1];
      stacks(m, [-94, -262], BLOCKS, { nx: 4, nz: 5, size: pallet, turn: 0.5 });
      heap(m, [-88, -218], 5.4, 1.8, paint("#ab9777"));
    },
  },
  {
    at: [-48, -48],
    reach: 160,
    build: (m) => {
      bundles(m, [-52, -64.5], RUST, { rows: 9, turn: 1.1 });
      bundles(m, [-42.5, -33], TUBES, { rows: 7, long: 8, turn: 1.4 });
      stacks(m, [-40, -21], TIMBER, { nx: 2, nz: 4, turn: 1.4 });
      stacks(m, [32, 8], WRAP, { nx: 3, nz: 3, size: [1.2, 1, 1] });
    },
  },
  {
    at: [-90, -118],
    reach: 160,
    build: (m) => {
      stacks(m, [-118, -139.5], TIMBER, {
        nx: 3,
        nz: 5,
        size: [3.4, 0.8, 1.1],
      });
      heap(m, [-62.5, -106], 6.4, 2.6);
      pit(m, [-76.5, -104.5], [12, 9], 0.7);
    },
  },
  {
    at: [-289, -61],
    reach: 160,
    build: (m) => pit(m, [-289, -61], [27, 9.5], -0.9),
  },
  { at: [320, -40], reach: 160, build: substation },
  {
    at: [205, -183],
    reach: 160,
    build: (m) =>
      stacks(m, [205, -183.5], REDDISH, { nx: 2, nz: 3, turn: 0.8 }),
  },
];

/** Fences, the wall towards the beach, barriers and the old deck. */
const EDGES: Part[] = [
  ...HOARDINGS.map((line) => ({
    at: middle(line),
    reach: 110,
    build: (m: Model) => hoarding(m, line),
  })),
  {
    at: middle(TALL_FENCE),
    reach: 110,
    build: (m) => hoarding(m, TALL_FENCE, 3.4),
  },
  { at: [-29, -250], reach: 420, build: drifts },
  ...GATES.map((ends) => ({
    at: ends[0],
    reach: 110,
    build: (m: Model) => gate(m, ends),
  })),
  { at: [52, 92], reach: 160, build: jetty },
  ...BEACH_WALLS.map((line) => ({
    at: middle(line),
    reach: 110,
    build: (m: Model) => beachWall(m, line),
  })),
  {
    at: [36, -8],
    reach: 110,
    // Between the plot of the club house and the next one.
    build: (m) =>
      beachWall(m, [
        [14, -9.4],
        [58.6, -7.4],
      ]),
  },
  { at: [-4, -153], reach: 160, build: tunnelHead },
  {
    at: [-27, -410],
    reach: 110,
    build: (m) => barriers(m, [-36.6, -404], [-22.6, -406]),
  },
  { at: [60, -330], reach: 110, build: deck },
];

export const SITE_PARTS: Part[] = [...HUTS, ...YARDS, ...EDGES];
