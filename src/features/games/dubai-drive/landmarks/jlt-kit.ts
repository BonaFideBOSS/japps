// Building blocks shared by the towers of Jumeirah Lakes Towers. Every tower is
// modelled as seen from its front: x to the right, y up, z towards the viewer.

import * as THREE from "three";
import { thrift } from "../layers";
import { type Finish, facade, lamp, type Model, metal, type Vec } from "./coat";
import { lettering } from "./dubai-mall";
import { mergeGeometries, type Point } from "./kit";

/** Walls reach this far below the entrance level, into the parking deck. */
export const DEEP = -6;

/**
 * The side of a four-cornered footprint that looks towards a compass heading:
 * its turn for `Model.at`, its width, and the depth behind it.
 */
export function facing(ring: Point[], heading: number) {
  const h = (heading * Math.PI) / 180;
  let best = { turn: 0, w: 0, d: 0 };
  let most = Number.NEGATIVE_INFINITY;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const c = ring[(i + 2) % ring.length];
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let n: Point = [(b[1] - a[1]) / w, (a[0] - b[0]) / w];
    if (n[0] * (a[0] + b[0]) + n[1] * (a[1] + b[1]) < 0) n = [-n[0], -n[1]];
    const match = n[0] * Math.sin(h) - n[1] * Math.cos(h);
    if (match <= most) return;
    most = match;
    best = {
      turn: Math.atan2(n[0], n[1]),
      w,
      d: Math.hypot(c[0] - b[0], c[1] - b[1]),
    };
  });
  return best;
}

/** Works on one side of a tower: the wall lies at z = 0, x runs along it. */
export const side = (
  m: Model,
  turn: number,
  out: number,
  build: () => void,
  along = 0,
) =>
  m.at(
    Math.sin(turn) * out + Math.cos(turn) * along,
    0,
    Math.cos(turn) * out - Math.sin(turn) * along,
    turn,
    build,
  );

/** The four sides of a box w wide and d deep, starting with the front. */
export const around = (w: number, d: number) =>
  [0, 1, 2, 3].map((k) => ({
    turn: (k * Math.PI) / 2,
    out: (k % 2 ? w : d) / 2,
    wide: k % 2 ? d : w,
  }));

/** One flat panel; the window pattern starts at its lower left corner. */
export const panel = (
  m: Model,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  finish: Finish,
) =>
  m.sheet(
    1,
    1,
    (u, v): Vec => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z],
    finish,
    [x1 - x0, y1 - y0],
  );

/** A wall along evenly spaced points, listed left to right from outside. */
export function wall(
  m: Model,
  path: Point[],
  y0: number,
  y1: number,
  finish: Finish,
) {
  const n = path.length - 1;
  let l = 0;
  for (let i = 0; i < n; i++)
    l += Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
  return m.sheet(
    n,
    1,
    (u, v): Vec => {
      const [x, z] = path[Math.round(u * n)];
      return [x, y0 + (y1 - y0) * v, z];
    },
    finish,
    [l, y1 - y0],
  );
}

/** A shallow curve from x0 to x1 that swells by `out` in the middle. */
export const bow = (
  x0: number,
  x1: number,
  out: number,
  steps: number,
  z = 0,
  power = 1,
): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [
      x0 + (x1 - x0) * t,
      z + out * Math.max(Math.sin(t * Math.PI), 0) ** power,
    ];
  });

/** Value at y of a line through [y, value] knots, listed upwards. */
export function knots(list: Point[], y: number) {
  let i = 1;
  while (i < list.length - 1 && y > list[i][0]) i++;
  const [a, b] = [list[i - 1], list[i]];
  const t = Math.min(Math.max((y - a[0]) / (b[0] - a[0]), 0), 1);
  return a[1] + (b[1] - a[1]) * t;
}

/** An upright plate: corners x, y anticlockwise from the front, z0 to z1. */
export function plank(f: Faces, corners: Point[], z0: number, z1: number) {
  const [a, b, c, d] = corners.map(([x, y]): Vec => [x, y, z1]);
  f.quad(a, b, c, d);
  corners.forEach(([x, y], i) => {
    const [u, v] = corners[(i + 1) % corners.length];
    if (Math.hypot(u - x, v - y) > 1e-3)
      f.quad([x, y, z1], [x, y, z0], [u, v, z0], [u, v, z1]);
  });
  return f;
}

/** Front of a box-shaped balcony, from wall to wall. */
export const boxy = (x0: number, x1: number, out: number, z = 0): Point[] => [
  [x0, z],
  [x0, z + out],
  [x1, z + out],
  [x1, z],
];

/** Collects flat faces of one finish, so a thousand slabs stay one piece. */
export class Faces {
  private p: number[] = [];
  private n: number[] = [];
  /** Undersides are kept apart: they lie in shade and get a darker finish. */
  private under: number[] = [];

  /** Corners run anticlockwise as seen from outside. */
  quad(a: Vec, b: Vec, c: Vec, d: Vec) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const l = Math.hypot(...n) || 1;
    for (const q of [a, b, c, a, c, d]) {
      this.p.push(...q);
      this.n.push(n[0] / l, n[1] / l, n[2] / l);
    }
    return this;
  }

  private flat(path: Point[], y: number, up: 1 | -1) {
    for (let i = 1; i + 1 < path.length; i++) {
      for (const [x, z] of up > 0
        ? [path[0], path[i], path[i + 1]]
        : [path[0], path[i + 1], path[i]]) {
        if (up < 0) this.under.push(x, y, z);
        else {
          this.p.push(x, y, z);
          this.n.push(0, 1, 0);
        }
      }
    }
  }

  /** Upright band along a path, listed left to right from outside. */
  band(path: Point[], y0: number, y1: number) {
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b] = [path[i], path[i + 1]];
      this.quad(
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      );
    }
    return this;
  }

  /** A slab standing out from a wall; `lid` adds its upper side. */
  slab(path: Point[], y0: number, y1: number, lid = false, floor = y1) {
    this.band(path, y0, y1);
    this.flat(path, y0, -1);
    if (lid) this.flat(path, floor, 1);
    return this;
  }

  /** Thin upright strips standing `out` from a wall at z. */
  posts(xs: number[], y0: number, y1: number, z: number, wide: number) {
    for (const x of xs)
      this.quad(
        [x - wide / 2, y0, z],
        [x + wide / 2, y0, z],
        [x + wide / 2, y1, z],
        [x - wide / 2, y1, z],
      );
    return this;
  }

  /** Horizontal bars of a railing. */
  rails(path: Point[], heights: number[], thick = 0.05) {
    for (const y of heights) this.band(path, y, y + thick);
    return this;
  }

  into(m: Model, finish: Finish, soffit = finish) {
    const down = this.under.map((_, i) => (i % 3 === 1 ? -1 : 0));
    for (const [p, n, look] of [
      [this.p, this.n, finish],
      [this.under, down, soffit],
    ] as const) {
      if (!p.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
      m.add(g, look);
    }
    this.p = [];
    this.n = [];
    this.under = [];
    return m;
  }
}

/**
 * A name on a tower, repeated at every place with its turn, as one mesh.
 * `bend` gives the depth of a curved wall along x; `down` runs it downwards;
 * beyond `reach` metres it is left out.
 */
export function name(
  text: string,
  width: number,
  color: string,
  places: [Vec, number][],
  {
    bend,
    down,
    reach = 1200,
  }: { bend?: (x: number) => number; down?: boolean; reach?: number } = {},
) {
  const mesh = lettering(text, width, color);
  const { height } = mesh.geometry.parameters;
  mesh.geometry.dispose();
  const words = mergeGeometries(
    places.map(([at, turn]) => {
      const g = new THREE.PlaneGeometry(width, height, bend ? 24 : 1, 1);
      const p = g.getAttribute("position");
      if (bend) for (let i = 0; i < p.count; i++) p.setZ(i, bend(p.getX(i)));
      if (down) g.rotateZ(-Math.PI / 2);
      g.computeVertexNormals();
      return g.rotateY(turn).translate(...at);
    }),
  );
  const lod = new THREE.LOD();
  lod.addLevel(new THREE.Mesh(words, mesh.material), 0);
  lod.addLevel(new THREE.Object3D(), reach * thrift.reach);
  return lod;
}

/**
 * A glass lobby under a flat canopy in the wall at z = 0, with double doors.
 * Where a tower's real doors are is not known: these face the way in.
 */
export function entrance(
  m: Model,
  wide: number,
  high: number,
  frame: Finish,
  reach = 3.6,
) {
  const half = wide / 2;
  const steel = metal("#8d9498");
  panel(
    m,
    -half,
    half,
    0,
    high,
    0.12,
    facade("#2a2f31", "#5d6a68", {
      pane: 1.6,
      storey: high / 2,
      band: 0.04,
      pier: 0.05,
      depth: 0.12,
    }),
  );
  const f = new Faces();
  const box = (x0: number, x1: number, y0: number, y1: number, z: number) =>
    plank(
      f,
      [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ],
      0,
      z,
    );
  for (const s of [-1, 1])
    box(s * half - 0.35, s * half + 0.35, DEEP, high, 0.6);
  box(-half - 0.35, half + 0.35, high, high + 1.5, 0.6);
  f.slab(boxy(-half - 0.8, half + 0.8, reach), high - 0.1, high + 0.35, true);
  f.into(m, frame);
  // Low step before the doors and a warm strip under the canopy.
  m.box([0, DEEP, 0.9], [wide + 1, 0.12 - DEEP, 1.8], frame);
  m.box(
    [0, high - 0.16, reach - 0.9],
    [wide - 0.6, 0.06, 0.25],
    lamp("#ffdfae", 0.9),
  );
  panel(m, -1.5, 1.5, 0.12, 2.7, 0.2, lamp("#a99570", 0.35));
  m.fine = true;
  for (const x of [-1.5, 0, 1.5]) box(x - 0.06, x + 0.06, 0.12, 2.76, 0.3);
  box(-1.56, 1.56, 2.7, 2.84, 0.3);
  for (const x of [-0.24, 0.24]) box(x - 0.025, x + 0.025, 0.8, 1.7, 0.36);
  f.into(m, steel);
  m.fine = false;
}

/** The finished model turned to its place, with its names. */
export function finish(m: Model, turn: number, ...names: THREE.Object3D[]) {
  const group = m.build();
  if (names.length) group.add(...names);
  group.rotation.y = turn;
  return group;
}
