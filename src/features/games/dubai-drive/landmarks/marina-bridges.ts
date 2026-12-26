// The road bridges over the canal of Dubai Marina: one flat arch of concrete
// from bank to bank, wide at the top and narrow where it stands behind the
// promenades, with a walk behind a barrier on each side (photos MARINA-027,
// -159, -160 and -171, stills of drives over Al Sayorah Street). The map draws
// the asphalt; its heights come from sites/marina-streets.json, see rise.py.
import * as THREE from "three";
import { lamp, Model, paint, paved, type Vec } from "./coat";
import type { Point } from "./kit";
import { BRIDGES, type Bridge, type Side } from "./marina-street-data";
import {
  barrier,
  CONCRETE,
  coneLamp,
  kerb,
  PALE,
  PAVERS,
  skin,
  tramRail,
  waterRail,
} from "./marina-street-kit";

const SITE: Point = [-13600, 13200];
/** The ground at the ends of most of these bridges, metres above the sea. */
const GROUND = 1.6;
const ROAD = 0.05;

/** Value at x of a line through [x, value] points. */
function along(line: Point[], x: number) {
  if (line.length < 2) return line[0][1];
  let i = 1;
  while (i < line.length - 1 && x > line[i][0]) i++;
  const [a, b] = [line[i - 1], line[i]];
  const t = Math.min(Math.max((x - a[0]) / (b[0] - a[0]), 0), 1);
  return a[1] + (b[1] - a[1]) * t;
}

/** Height of the asphalt above the sea, as in rise.py. */
function rise(top: Point[], d: number) {
  let sum = 0;
  for (let k = -6; k <= 6; k++) sum += along(top, d + k * 2);
  return sum / 13 + ROAD;
}

/** Turns metres along and to the right of a line into metres of the model. */
function follow(path: Point[]) {
  const far = [0];
  for (let i = 1; i < path.length; i++)
    far.push(
      far[i - 1] +
        Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
    );
  const spot = (d: number): Point => {
    let i = 1;
    while (i < path.length - 1 && d > far[i]) i++;
    const t = (d - far[i - 1]) / (far[i] - far[i - 1]);
    const [a, b] = [path[i - 1], path[i]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  return (d: number, right: number, y: number): Vec => {
    const [[ax, az], [x, z], [bx, bz]] = [spot(d - 6), spot(d), spot(d + 6)];
    const l = Math.hypot(bx - ax, bz - az);
    return [
      x - path[0][0] - ((bz - az) / l) * right,
      y,
      z - path[0][1] + ((bx - ax) / l) * right,
    ];
  };
}

const SOFFIT = paint("#bdbbb0", 0.3);
const WALL = paved("#cdc5b4", 2.4, 1.2, 0.2);
const BED = paint("#b89a68", 0.1);
/** A thin line of cool light under the edge after dark. */
const EDGE = lamp("#c3d6e2", 0.9);

/** Even steps from a to b, both included. */
const steps = (a: number, b: number, size: number) => {
  const n = Math.max(Math.round((b - a) / size), 1);
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};

/** The part of [p, q] that lies between a and b, if any. */
const within = ([a, b]: Point, p: number, q: number): Point[] => {
  const cut: Point = [Math.max(a, p), Math.min(b, q)];
  return cut[1] - cut[0] > 0.5 ? [cut] : [];
};

/** Bridges come in lengths of a hundred metres, each with its own near parts. */
function canalBridge(b: Bridge) {
  const group = new THREE.Group();
  const cuts = steps(b.ends[0], b.ends[1], 100);
  for (let i = 1; i < cuts.length; i++) {
    const [p, q] = [cuts[i - 1], cuts[i]];
    const at = follow(b.path);
    const [x, , z] = at((p + q) / 2, 0, 0);
    const m = new Model(280);
    m.at(-x, 0, -z, 0, () => length(m, b, p, q, at));
    const part = m.build();
    part.position.set(x, 0, z);
    group.add(part);
  }
  return group;
}

/** The bridge from p to q metres along it. */
function length(
  m: Model,
  b: Bridge,
  p: number,
  q: number,
  at: ReturnType<typeof follow>,
) {
  const { feet, ends, open = [] } = b;
  const { ground = GROUND } = b;
  /** Heights of the model count from the ground at its first point. */
  const y = (d: number) => rise(b.top, d) - ground;
  const low = GROUND - ground - 1;
  const middle = (feet[0] + feet[1]) / 2;
  const reach = (feet[1] - feet[0]) / 2;
  /** Depth of the arch: thin over the water, down to the ground at its feet. */
  const deep = (d: number) => {
    const t = Math.min(Math.abs(d - middle) / reach, 1);
    return 1.9 + (y(d) - low - 0.3 - 1.9) * (0.25 * t ** 2 + 0.75 * t ** 7);
  };
  const over = within(feet, p, q).flatMap(([a, c]) => steps(a, c, 5));
  const all = steps(p, q, 6);
  const half = (side: Side, d: number) => along(side.outer, d) + side.walk;
  const inner = (side: Side, d: number) => along(side.inner, d);
  /** Half the width of the underside of the arch. */
  const foot = (side: Side, d: number) =>
    half(side, d) - 0.05 - Math.max(deep(d) - 0.78, 0);

  /** One half of the bridge; `s` is 1 on its right. */
  const wing = (side: Side, s: 1 | -1) => {
    const edge = (d: number) => half(side, d);
    const road = (d: number) => along(side.outer, d);
    const place = (d: number, u: number, up: number) => at(d, s * u, y(d) + up);
    const line = (u: (d: number) => number, up: number) =>
      all.map((d) => place(d, u(d), up));
    // The rounded edge runs the whole length.
    skin(
      m,
      all,
      (d) => {
        const w = edge(d);
        return [
          place(d, w - 0.35, 0),
          place(d, w, 0.02),
          place(d, w + 0.1, -0.12),
          place(d, w + 0.12, -0.5),
          place(d, w - 0.05, -0.78),
        ];
      },
      PALE,
    );
    if (over.length)
      skin(
        m,
        over,
        (d) => [
          place(d, edge(d) - 0.05, -0.78),
          place(d, foot(side, d), -deep(d)),
        ],
        SOFFIT,
      );
    // Beyond the arch the ramps lie on earth between walls, or on columns.
    const parts: Point[] = [];
    for (const [a, e] of [
      [ends[0], feet[0]],
      [feet[1], ends[1]],
    ]) {
      const gap = open.find(([g, h]) => g >= a - 1 && h <= e + 1);
      if (!gap) parts.push([a, e]);
      else parts.push([a, gap[0]], [gap[1], e]);
    }
    for (const [a, e] of open.flatMap((g) => within(g, p, q)))
      skin(
        m,
        steps(a, e, 6),
        (d) => [
          place(d, edge(d) - 0.05, -0.78),
          place(d, edge(d) - 3.4, -1.45),
          place(d, 0, -1.7),
        ],
        SOFFIT,
      );
    for (const [a, e] of parts.flatMap((g) => within(g, p, q)))
      skin(
        m,
        steps(a, e, 6),
        (d) => [
          place(d, edge(d) - 0.25, -0.7),
          at(d, s * (edge(d) - 0.25), low),
        ],
        WALL,
      );
    // A walk of red-brown pavers behind the barrier.
    skin(
      m,
      all,
      (d) => [place(d, road(d) + 0.62, 0.1), place(d, edge(d) - 0.4, 0.1)],
      PAVERS,
    );
    skin(
      m,
      all,
      (d) => [place(d, edge(d) - 0.4, 0.1), place(d, edge(d) - 0.02, 0.12)],
      CONCRETE,
    );
    barrier(
      m,
      line((d) => road(d) + 0.36, -0.03),
    );
    waterRail(
      m,
      line((d) => edge(d) - 0.2, 0.12),
      s,
    );
    for (let d = ends[0] + 12; d < ends[1] - 6; d += 26)
      if (d >= p && d < q) coneLamp(m, place(d, edge(d) - 0.62, 0.1));
    if (over.length)
      m.run(
        over.map((d) => place(d, edge(d) - 0.05, -0.82)),
        [
          [0.05, 0],
          [0.05, 0.05],
          [-0.05, 0.05],
          [-0.05, 0],
          [0.05, 0],
        ],
        EDGE,
      );
    if (b.middle !== "tram") return;
    kerb(
      m,
      line((d) => inner(side, d), 0),
      s,
    );
    tramRail(
      m,
      line((d) => inner(side, d) - 0.17, 0.02),
      s,
    );
    skin(
      m,
      all,
      (d) => [
        place(d, 1.68, 0.015),
        place(d, Math.max(inner(side, d) - 0.3, 1.7), 0.04),
      ],
      BED,
    );
  };

  wing(b.right, 1);
  wing(b.left, -1);
  if (b.middle === "wall") {
    // The median: a low kerb with a concrete wall on it. Where the carriageways
    // swing aside at an end, it goes with them.
    const [l, r] = [
      (d: number) => 0.1 - inner(b.left, d),
      (d: number) => inner(b.right, d) - 0.1,
    ];
    skin(
      m,
      all,
      (d) => [
        at(d, r(d), y(d) - 0.05),
        at(d, r(d), y(d) + 0.2),
        at(d, l(d), y(d) + 0.2),
        at(d, l(d), y(d) - 0.05),
      ],
      CONCRETE,
    );
    barrier(
      m,
      all.map((d) => at(d, (l(d) + r(d)) / 2, y(d) + 0.17)),
    );
  }
  // Flat underside between the sloping faces, and the walls it stands at.
  if (over.length)
    skin(
      m,
      over,
      (d) => [
        at(d, -foot(b.left, d), y(d) - deep(d)),
        at(d, foot(b.right, d), y(d) - deep(d)),
      ],
      SOFFIT,
    );
  const cross = (d: number, from: number, to: number) => {
    const [l, r] = [0.25 - half(b.left, d), half(b.right, d) - 0.25];
    m.sheet(
      1,
      1,
      (u, v): Vec => at(d, l + (r - l) * u, from + (to - from) * v),
      WALL,
      [r - l, to - from],
    );
  };
  for (const d of [...feet, ...open.flat()])
    if (d > ends[0] + 1 && d < ends[1] - 1 && d >= p && d < q)
      cross(d, low, y(d) - 0.8);
  // Broad columns that widen towards the deck.
  for (const d of b.columns ?? []) {
    if (d < p || d >= q) continue;
    const [a, c] = [at(d - 1, 0, 0), at(d + 1, 0, 0)];
    const turn = Math.atan2(a[2] - c[2], c[0] - a[0]);
    const [x, , z] = at(d, 0, 0);
    const plan = (w: number): Point[] =>
      [
        [-0.8, -w],
        [0.8, -w],
        [0.8, w],
        [-0.8, w],
      ].map(
        ([u, v]): Point => [
          x + u * Math.cos(turn) + v * Math.sin(turn),
          z + v * Math.cos(turn) - u * Math.sin(turn),
        ],
      );
    const top = y(d) - 1.5;
    m.tower(
      [
        { y: low, p: plan(2.1) },
        { y: top - 2.6, p: plan(2.1) },
        { y: top - 0.9, p: plan(2.8) },
        { y: top, p: plan(4.2) },
      ],
      CONCRETE,
      null,
    );
  }
}

/** Every bridge with its place in the world. */
export const canalBridges = BRIDGES.map((b) => ({
  name: b.name,
  at: [SITE[0] + b.path[0][0], SITE[1] + b.path[0][1]] as Point,
  build: () => canalBridge(b),
}));
