// Shapes that the hotels and flats of Palm Jumeirah share: tiled roofs over any
// outline, eaves that swing between turrets, domes with finials, pools and huts.
import * as THREE from "three";
import { slopes } from "../homes/skeleton";
import {
  every,
  type Finish,
  facade,
  grow,
  ledges,
  type Model,
  metal,
  paint,
  rect,
  stone,
  tile,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

const { atan2, cos, hypot, max, min, PI, sin } = Math;

/** Corners from a flat list x, z, x, z, around `o`. */
export const ringOf = (flat: number[], [ox, oz]: Point = [0, 0]) =>
  Array.from(
    { length: flat.length / 2 },
    (_, i): Point => [flat[i * 2] - ox, flat[i * 2 + 1] - oz],
  );

export const areaOf = (p: Point[]) =>
  p.reduce((sum, [x, z], i) => {
    const [u, v] = p[(i + 1) % p.length];
    return sum + (x * v - u * z) / 2;
  }, 0);

/** The same outline walked so that its area counts as positive. */
export const wound = (p: Point[]) => (areaOf(p) > 0 ? p : [...p].reverse());

/** Rectangle of w by d metres round [x, z], turned about its middle. */
export const plot = (x: number, z: number, w: number, d: number, turn = 0) =>
  rect(w, d, turn).map(([u, v]): Point => [u + x, v + z]);

/**
 * Tiled roof that rises from every wall of an outline, `out` metres of eaves in
 * front of the walls, `pitch` metres up per metre in. Cut off flat at `top`.
 */
export function tiled(
  m: Model,
  p: Point[],
  y: number,
  out: number,
  pitch: number,
  finish: Finish,
  flat: Finish,
  top = Number.POSITIVE_INFINITY,
) {
  const eaves = grow(wound(p), out);
  // The roof builder walks the other way round, with the house on its right.
  const faces = slopes([...eaves].reverse().flat(), () => false, top / pitch);
  if (!faces) {
    m.plate({ y: y + 0.4, p: eaves }, flat);
    return;
  }
  const position: number[] = [];
  const normal: number[] = [];
  for (const { p: q, edge, way } of faces) {
    const n = q.length / 3;
    const at = (i: number): Vec => [
      q[i * 3],
      y + q[i * 3 + 2] * pitch,
      q[i * 3 + 1],
    ];
    if (edge < 0) {
      const ring = Array.from({ length: n }, (_, i): Point => {
        const [x, , z] = at(i);
        return [x, z];
      });
      if (n > 2) m.plate({ y: at(0)[1], p: ring }, flat);
      continue;
    }
    // A slope is level along its wall and rises square to it.
    const l = hypot(pitch, 1);
    const up: Vec = [(-way[1] * pitch) / l, 1 / l, (way[0] * pitch) / l];
    const list = Array.from({ length: n }, (_, i) => at(i));
    for (const [i, j, k] of fan(list)) {
      position.push(...list[i], ...list[j], ...list[k]);
      normal.push(...up, ...up, ...up);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  m.add(g, finish);
  // The board under the edge, so that the eaves are not a sheet of paper.
  m.tower(
    [
      { y: y - 0.35, p: grow(eaves, -out * 0.9) },
      { y: y - 0.34, p: eaves },
      { y, p: eaves },
    ],
    flat,
    null,
  );
}

/** Triangles of a flat face that is seen from above. */
function fan(p: Vec[]) {
  return THREE.ShapeUtils.triangulateShape(
    p.map(([x, , z]) => new THREE.Vector2(x, z)),
    [],
  ).map(([a, b, c]) =>
    (p[b][0] - p[a][0]) * (p[c][2] - p[a][2]) >
    (p[b][2] - p[a][2]) * (p[c][0] - p[a][0])
      ? [a, c, b]
      : [a, b, c],
  );
}

/** Eaves that sag between two turrets like a cloth: from [-w/2] to [w/2]. */
export function sagging(
  m: Model,
  w: number,
  y: number,
  z0: number,
  z1: number,
  sag: number,
  finish: Finish,
) {
  const at =
    (lift: number, za: number, zb: number) =>
    (u: number, v: number): Vec => [
      (u - 0.5) * w,
      y + lift + sag * (2 * u - 1) ** 2,
      za + (zb - za) * v,
    ];
  m.sheet(8, 1, at(0.5, z0, z1), finish);
  m.sheet(8, 1, at(-0.1, z1, z0), finish);
  m.sheet(8, 1, (u, v) => at(v ? 0.5 : -0.1, z1, z1)(u, 0), finish);
}

/** Dome on a drum, with a ball and a point on top. */
export function domed(
  m: Model,
  [x, y, z]: Vec,
  r: number,
  drum: number,
  rise: number,
  shell: Finish,
  wall: Finish,
  bulge = 0,
  sides = 18,
) {
  const steps = 7;
  const curve = Array.from({ length: steps + 1 }, (_, i): Point => {
    const t = (i / steps) * (PI / 2);
    return [
      max(r * (cos(t) + bulge * sin(t * 2) * (1 - i / steps)), 0),
      drum + rise * sin(t) ** (1 + bulge),
    ];
  });
  if (drum > 0)
    turned(
      m,
      [x, y, z],
      [
        [r * 0.97, 0],
        [r * 0.97, drum],
      ],
      wall,
      sides,
    );
  turned(m, [x, y, z], curve, shell, sides);
  m.bar(
    [
      [x, y + drum + rise - 0.1, z],
      [x, y + drum + rise + r * 0.55, z],
    ],
    r * 0.045,
    metal("#c9a85a", 0.2),
    5,
    0.03,
  );
}

const WATER = tile("#3fa9c4", 0.35);
const RIM = stone("#d9cdb8", 0.1);
/** Pool with a pale rim, its water a hand below it. */
export function pool(m: Model, p: Point[], y = 0.12, water = WATER) {
  m.tower(
    [
      { y: y - 0.4, p: grow(p, 0.9) },
      { y: y + 0.12, p: grow(p, 0.9) },
      { y: y + 0.121, p },
    ],
    RIM,
    null,
  );
  m.plate({ y: y + 0.02, p }, water);
}

/** Straight way from a to b as middle, length and turn for `Model.box`. */
export const span = (a: Point, b: Point) => ({
  x: (a[0] + b[0]) / 2,
  z: (a[1] + b[1]) / 2,
  l: hypot(b[0] - a[0], b[1] - a[1]),
  turn: -atan2(b[1] - a[1], b[0] - a[0]),
});

/**
 * Outline of a strip along a line, from `from` to `to` metres on the right of
 * somebody who walks from its first point to its last.
 */
export function strip(line: Point[], from: number, to: number): Point[] {
  const beside = (d: number) =>
    line.map(([x, z], i): Point => {
      const [a, b] = [line[max(i - 1, 0)], line[min(i + 1, line.length - 1)]];
      const l = hypot(b[0] - a[0], b[1] - a[1]);
      return [x - ((b[1] - a[1]) * d) / l, z + ((b[0] - a[0]) * d) / l];
    });
  return [...beside(from), ...beside(to).reverse()];
}

/** The underside of floors that stand out over a drive, seen from below. */
export function soffit(m: Model, p: Point[], y: number, finish: Finish) {
  const g = new THREE.BufferGeometry();
  const list = p.map(([x, z]): Vec => [x, y, z]);
  g.setAttribute("position", new THREE.Float32BufferAttribute(list.flat(), 3));
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      list.flatMap(() => [0, -1, 0]),
      3,
    ),
  );
  g.setIndex(fan(list).flatMap(([a, b, c]) => [a, c, b]));
  m.add(g, finish);
}

/**
 * Boxes on the wall from a to b of an outline with positive area: `at` metres from
 * a, w wide, `out` metres before the wall, from `low` up to `top`.
 */
export const boxOn = (m: Model, a: Point, b: Point) => {
  const { l, turn } = span(a, b);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return (
    at: number,
    w: number,
    finish: Finish,
    out: number,
    low: number,
    top: number,
  ) =>
    m.box(
      [
        a[0] + ux * at + uz * (out / 2 - 0.25),
        low,
        a[1] + uz * at - ux * (out / 2 - 0.25),
      ],
      [w, top - low, out + 0.5],
      finish,
      turn + PI,
    );
};

/** Lift heads, chillers and tanks scattered over a roof, always the same way. */
export function plant(
  m: Model,
  p: Point[],
  y: number,
  n: number,
  finish = paint("#c9c6bd"),
) {
  const xs = p.map(([x]) => x);
  const zs = p.map(([, z]) => z);
  const [x0, x1, z0, z1] = [min(...xs), max(...xs), min(...zs), max(...zs)];
  const inner = grow(wound(p), -3.4);
  const inside = (x: number, z: number) => {
    let odd = false;
    inner.forEach(([ax, az], i) => {
      const [bx, bz] = inner[(i + 1) % inner.length];
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
        odd = !odd;
    });
    return odd;
  };
  const dice = (k: number) => {
    const v = sin(k * 91.7 + x0 * 0.7 + z0) * 43758.5453;
    return v - Math.floor(v);
  };
  const way = longest(p);
  for (let i = 0, k = 0; i < n && k < n * 6; k++) {
    const [x, z] = [
      x0 + (x1 - x0) * dice(k * 3 + 1),
      z0 + (z1 - z0) * dice(k * 3 + 2),
    ];
    if (!inside(x, z)) continue;
    const s = 1.6 + 3.4 * dice(k * 3 + 3);
    m.box([x, y, z], [s * 1.5, 1.2 + s * 0.35, s], finish, way);
    i++;
  }
}

/** Turn of the longest wall of an outline. */
export function longest(p: Point[]) {
  let best = [0, 0];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    if (l > best[0]) best = [l, -atan2(b[1] - a[1], b[0] - a[0])];
  });
  return best[1];
}

/**
 * Storeys over an outline: walls with their windows, a slab that juts out at every
 * floor and a parapet round the roof.
 */
export function floors(
  m: Model,
  p: Point[],
  y0: number,
  y1: number,
  storey: number,
  look: { rooms: Finish; slab: Finish; roof: Finish },
  out = 0.7,
) {
  m.solid(p, y0, y1, look.rooms, look.roof);
  m.tower(
    [
      { y: y1 - 0.7, p },
      { y: y1 - 0.69, p: grow(p, 0.3) },
      { y: y1 + 1, p: grow(p, 0.3) },
      { y: y1 + 1.01, p: grow(p, -0.2) },
      { y: y1 + 0.02, p: grow(p, -0.2) },
    ],
    look.slab,
    null,
  );
  if (out <= 0) return;
  m.fine = true;
  ledges(m, () => p, every(y0 + storey, y1 - 2, storey), out, 0.32, look.slab);
  m.fine = false;
}

/**
 * Calls `place` every `step` metres along the walls of an outline that are longer
 * than `least`: a point on the wall, the turn with which +z looks outwards, the
 * number on that wall, how many there are and the number of the wall.
 */
export function onWalls(
  p: Point[],
  step: number,
  least: number,
  place: (
    x: number,
    z: number,
    turn: number,
    i: number,
    n: number,
    wall: number,
  ) => void,
) {
  const ring = wound(p);
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length];
    const { l, turn } = span(a, b);
    if (l < least) return;
    const n = max(Math.round(l / step), 1);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      place(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        turn + PI,
        i,
        n,
        k,
      );
    }
  });
}

/** White parapets that swing in and out from floor to floor over dark glass. */
export function waves(
  m: Model,
  p: Point[],
  n: number,
  storey: number,
  swing: number,
  glass = "#3f5564",
  frame = "#cfd3d2",
) {
  const pale = paint("#f0efea", 0.14);
  const roof = paint("#d9d6cd");
  m.solid(
    p,
    0,
    n * storey,
    facade(frame, glass, {
      pane: 3.4,
      storey,
      band: 0.1,
      pier: 0.08,
      depth: 0.4,
    }),
    roof,
  );
  for (let i = 1; i <= n; i++) {
    const out = 1.5 + swing * sin(i * 1.15);
    const y = i * storey;
    m.tower(
      [
        { y: y - 0.35, p: grow(p, 0.1) },
        { y: y - 0.34, p: grow(p, out) },
        { y: y + 0.95, p: grow(p, out) },
        { y: y + 0.96, p: grow(p, out - 0.25) },
        { y, p: grow(p, out - 0.25) },
        { y: y + 0.01, p: grow(p, 0.1) },
      ],
      pale,
      null,
    );
  }
  m.solid(grow(p, -3.4), n * storey, n * storey + 3, pale, roof);
  plant(m, p, n * storey + 3, 8);
}

/** Half-round gable w wide and `high` tall that crowns a bay, `thick` metres deep. */
export function gable(
  m: Model,
  x: number,
  z: number,
  y: number,
  turn: number,
  w: number,
  high: number,
  finish: Finish,
  thick = 1,
) {
  const [c, s] = [cos(turn), sin(turn)];
  const at = (a: number, up: number, d: number): Vec => [
    x + a * c + d * s,
    y + up,
    z - a * s + d * c,
  ];
  const arc = (u: number) => high * Math.sqrt(1 - (2 * u - 1) ** 2);
  // One that stands on a wall shows no back.
  for (const e of thick < 1 ? [1] : [-1, 1])
    m.sheet(
      8,
      1,
      (u, v) => at((u - 0.5) * w * e, v * arc(u), (e * thick) / 2),
      finish,
    );
  if (thick > 0.1)
    m.sheet(
      8,
      1,
      (u, v) => at((u - 0.5) * w, arc(u), (0.5 - v) * thick),
      finish,
    );
}

/** One model of a list for the registration in coast.ts. */
export interface Site {
  name: string;
  at: Point;
  build: () => THREE.Group;
}
/** A finished model whose origin moves to [x, z] of its own plan. */
export function moved(m: Model, [x, z]: Point) {
  const g = m.build();
  for (const child of g.children) child.position.set(-x, 0, -z);
  return g;
}
