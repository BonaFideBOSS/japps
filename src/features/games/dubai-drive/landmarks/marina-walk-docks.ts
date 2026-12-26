// The pontoons of Dubai Marina: floating decks with their fingers, piles, power
// posts and gangways, on the lines of the map. The berths are empty.
import * as THREE from "three";
import { type Finish, lamp, Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  CONCRETE,
  FINGERS,
  GATES,
  STEMS,
  TIMBER,
} from "./marina-walk-docks-data";
import { LEVEL, type Quay, quads, round } from "./marina-walk-kit";
import { boards, dress, flags, steel } from "./marina-walk-skin";

/** Top of a floating deck above the water. */
const TOP = 0.56;
const PLANKS = boards("#b3a793");
const SLAB = flags("#c0b9ab", "#76706a", 5, 2.6, 0.22);
const EDGE = metal("#a2a4a3");
const FLOAT = paint("#34332f");
const PILE = paint("#4c4d4e");
const CONE = paint("#e4e4e0", 0.1);
const YELLOW = paint("#e0b52c", 0.1);
const POST = steel("#aeb1b2", 0.1);
const LIGHT = lamp("#7fa8ff", 0.8);
const BOX = paint("#d8d8d3", 0.06);
const DARK = paint("#2f2b29", 0.05);
const RUST = paint("#7d5238");

const read = (text: string) => {
  const v = text.split(" ").map((n) => Number.parseInt(n, 10) / 10);
  const list: Point[] = [];
  for (let i = 0; i < v.length; i += 2) list.push([v[i], v[i + 1]]);
  return list;
};
const middle = (ring: Point[]): Point => [
  ring.reduce((s, p) => s + p[0], 0) / ring.length,
  ring.reduce((s, p) => s + p[1], 0) / ring.length,
];

interface Jetty {
  a: Point;
  b: Point;
  wide: number;
  stone: boolean;
}

const PUSH = "push";
/** Deck of any outline, with planks across the way it runs. */
function floor(
  m: Model,
  ring: Point[],
  along: (p: Point) => number,
  f: Finish,
) {
  const faces = THREE.ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new THREE.Vector2(x, z)),
    [],
  );
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  for (const [i, j, k] of faces) {
    const [a, b, c] = [ring[i], ring[j], ring[k]];
    const turn = along(middle([a, b, c]));
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const up =
      (b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0])
        ? [a, c, b]
        : [a, b, c];
    for (const [x, z] of up) {
      index.push(position.length / 3);
      position.push(x, TOP, z);
      normal.push(0, 1, 0);
      at.push(x * cos + z * sin, z * cos - x * sin);
    }
  }
  m[PUSH]({ position, normal, at, index, finish: f });
}

/** Aluminium edge above dark floats. */
function rim(m: Model, ring: Point[]) {
  const c: Vec[] = [];
  const d: Vec[] = [];
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    c.push([x, TOP - 0.24, z], [u, TOP - 0.24, v], [u, TOP, v], [x, TOP, z]);
    d.push([x, -0.3, z], [u, -0.3, v], [u, TOP - 0.24, v], [x, TOP - 0.24, z]);
  });
  quads(m, c, EDGE);
  quads(m, d, FLOAT);
}

function strip({ a, b, wide }: Jetty): Point[] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [nx, nz] = [
    ((b[1] - a[1]) / l) * (wide / 2),
    ((a[0] - b[0]) / l) * (wide / 2),
  ];
  return [
    [a[0] + nx, a[1] + nz],
    [b[0] + nx, b[1] + nz],
    [b[0] - nx, b[1] - nz],
    [a[0] - nx, a[1] - nz],
  ];
}

function pile(m: Model, [x, z]: Point, north: boolean, yellow: boolean) {
  m.fine = false;
  round(
    m,
    [x, 0, z],
    [
      [0.24, north ? 0.4 : -0.4],
      [0.24, 2.7],
    ],
    north ? CONE : PILE,
    9,
  );
  // White paint gives way to rust near the water.
  if (north)
    round(
      m,
      [x, 0, z],
      [
        [0.245, -0.4],
        [0.245, 0.4],
      ],
      RUST,
      9,
    );
  round(
    m,
    [x, 0, z],
    [
      [0.27, 2.68],
      [0.24, 2.82],
      [0.001, 3.3],
    ],
    yellow ? YELLOW : CONE,
    9,
  );
}

/** Pedestal with water and power, and a dock box beside it. */
function supply(
  m: Model,
  [x, z]: Point,
  turn: number,
  box: boolean,
  dark: boolean,
) {
  m.fine = true;
  m.box([x, TOP, z], [0.2, 0.86, 0.16], POST, turn);
  m.box([x, TOP + 0.86, z], [0.26, 0.1, 0.2], POST, turn);
  m.box([x, TOP + 0.76, z], [0.21, 0.07, 0.17], LIGHT, turn);
  if (!box) return;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  m.box(
    [x + c * 0.95, TOP, z - s * 0.95],
    dark ? [1.15, 0.62, 0.6] : [0.95, 0.55, 0.55],
    dark ? DARK : BOX,
    turn,
  );
}

/** Aluminium bridge from the promenade down to a deck. */
function gangway(m: Model, from: Vec, to: Vec) {
  const l = Math.hypot(to[0] - from[0], to[2] - from[2]) || 1;
  const [nx, nz] = [(to[2] - from[2]) / l, (from[0] - to[0]) / l];
  const at = (t: number, side: number, up: number): Vec => [
    from[0] + (to[0] - from[0]) * t + nx * side,
    from[1] + (to[1] - from[1]) * t + up,
    from[2] + (to[2] - from[2]) * t + nz * side,
  ];
  m.fine = false;
  quads(
    m,
    [
      at(0, -0.62, 0.04),
      at(1, -0.62, 0.04),
      at(1, 0.62, 0.04),
      at(0, 0.62, 0.04),
    ],
    boards("#8d8f8f", 0.12),
  );
  m.fine = true;
  const n = Math.max(Math.round(l / 1.15), 4);
  for (const side of [-0.66, 0.66]) {
    m.bar([at(0, side, 1.05), at(1, side, 1.05)], 0.032, POST, 5);
    m.bar([at(0, side, 0), at(1, side, 0)], 0.045, POST, 5);
    m.bar([at(0, side, 0.55), at(1, side, 0.55)], 0.015, POST, 4);
    for (let i = 0; i <= n; i++) {
      m.bar([at(i / n, side, 0), at(i / n, side, 1.05)], 0.02, POST, 4);
      if (i < n)
        m.bar(
          [
            at((i + (i % 2)) / n, side, 0.03),
            at((i + 1 - (i % 2)) / n, side, 1.02),
          ],
          0.014,
          POST,
          4,
        );
    }
  }
  // Gate with a card reader at the top.
  for (const side of [-0.7, 0.7]) {
    const [x, y, z] = at(-0.02, side, 0);
    m.box([x, y, z], [0.09, 2.15, 0.09], POST, Math.atan2(nz, nx));
  }
  for (const h of [0.1, 0.5, 0.9, 1.3, 1.7, 2.08])
    m.bar([at(-0.02, -0.7, h), at(-0.02, 0.7, h)], 0.02, POST, 4);
  for (let k = -5; k <= 5; k++)
    m.bar(
      [at(-0.02, k * 0.12, 0.1), at(-0.02, k * 0.12, 2.08)],
      0.009,
      POST,
      3,
    );
}

/** Middles of the basins; every pontoon belongs to the nearest one. */
const BASINS: Point[] = [
  [760, -900],
  [770, -720],
  [30, 60],
  [-130, 200],
  [-300, 400],
  [-440, 580],
  [-840, 930],
  [-590, 390],
  [270, -215],
];
const nearest = ([x, z]: Point) =>
  BASINS.reduce(
    (best, [u, v], i) => {
      const d = Math.hypot(u - x, v - z);
      return d < best.d ? { d, i } : best;
    },
    { d: 1e9, i: 0 },
  ).i;

/** The pontoons of every basin, each a part of its own. */
export const docks = (quays: { west: Quay; east: Quay }) =>
  BASINS.map((at, i) => ({
    name: "Pontoons of Dubai Marina",
    at,
    build: () => basinDocks(quays, i),
  }));

/** One basin, its furniture sorted into squares that fade by themselves. */
function basinDocks(quays: { west: Quay; east: Quay }, basin: number) {
  const here = (p: Point) => nearest(p) === basin;
  const middleOf = BASINS[basin];
  const jetties: Jetty[] = [];
  const v = read(FINGERS);
  for (let i = 0; i < v.length; i += 2)
    jetties.push({ a: v[i], b: v[i + 1], wide: 1.15, stone: false });
  const stems = STEMS.map(read);
  for (const line of stems)
    for (let i = 1; i < line.length; i++)
      jetties.push({ a: line[i - 1], b: line[i], wide: 2.3, stone: false });

  /** Planks run like the nearest finger, or straight out from the quay. */
  const along = (p: Point) => {
    let best = { d: 1e9, turn: 0 };
    for (const { a, b, wide } of jetties) {
      if (wide > 2) continue;
      const d = Math.hypot(a[0] - p[0], a[1] - p[1]);
      if (d < best.d)
        best = { d, turn: Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2 };
    }
    return best.turn;
  };

  const SIZE = 130;
  const squares = new Map<string, { m: Model; at: Point }>();
  const square = ([x, z]: Point) => {
    const [i, j] = [Math.floor(x / SIZE), Math.floor(z / SIZE)];
    const key = `${i},${j}`;
    let q = squares.get(key);
    if (!q) {
      q = {
        m: new Model(240),
        at: [(i + 0.5) * SIZE, (j + 0.5) * SIZE],
      };
      squares.set(key, q);
    }
    return q;
  };
  const local = (p: Point, o: Point): Point => [p[0] - o[0], p[1] - o[1]];

  const far = new Model();
  for (const [list, stone] of [
    [TIMBER, false],
    [CONCRETE, true],
  ] as const)
    for (const text of list) {
      const ring = read(text);
      if (!here(middle(ring))) continue;
      floor(far, ring, along, stone ? SLAB : PLANKS);
      rim(far, ring);
    }
  jetties.forEach((jetty, i) => {
    const { a, b, wide } = jetty;
    if (!here(a)) return;
    const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const ring = strip(jetty);
    floor(far, ring, () => turn, PLANKS);
    rim(far, ring);
    const north = a[1] < -560;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    if (wide > 2) {
      for (let s = 4; s < l - 2; s += 17)
        pile(
          far,
          [a[0] + dx * s - dz * 1.42, a[1] + dz * s + dx * 1.42],
          north,
          north && Math.round(s / 17) % 3 === 1,
        );
      return;
    }
    if (i % 3 === 0)
      pile(
        far,
        [b[0] - dx * 0.6 - dz * 0.85, b[1] - dz * 0.6 + dx * 0.85],
        north,
        north && i % 9 === 0,
      );
    const root: Point = [
      a[0] - dx * 0.35 - dz * 0.95,
      a[1] - dz * 0.35 + dx * 0.95,
    ];
    const { m, at } = square(root);
    supply(m, local(root, at), -turn, i % 2 === 0, north && i % 4 === 0);
    // Cleats along the finger.
    m.fine = true;
    for (const s of [l * 0.35, l * 0.75])
      for (const e of [-0.47, 0.47]) {
        const p = local([a[0] + dx * s - dz * e, a[1] + dz * s + dx * e], at);
        m.box([p[0], TOP, p[1]], [0.26, 0.09, 0.05], POST, -turn);
      }
  });
  for (const [bank, s, x, z] of GATES) {
    const f = quays[bank].at(s);
    if (!here([x, z])) continue;
    const { m, at } = square([f.x, f.z]);
    const a = local([f.x - f.left[0] * 0.05, f.z - f.left[1] * 0.05], at);
    const b = local([x, z], at);
    gangway(m, [a[0], LEVEL + f.rise[0], a[1]], [b[0], TOP, b[1]]);
  }
  const group = new THREE.Group();
  const base = far.build();
  for (const o of [...base.children]) {
    o.position.set(-middleOf[0], 0, -middleOf[1]);
    group.add(o);
  }
  for (const { m, at } of squares.values())
    for (const lod of [...m.build().children]) {
      lod.position.set(at[0] - middleOf[0], 0, at[1] - middleOf[1]);
      group.add(lod);
    }
  return dress(group);
}

/** Where the railing of a bank is open. */
export const gatesOf = (name: "west" | "east") =>
  GATES.filter(([bank]) => bank === name).map(([, s]) => s);
