// Parts of the towers and building sites round the corner of Cluster M in
// Jumeirah Lakes Towers, drawn after photographs of 24 December 2026. Glass is
// hung pane by pane: each one leans a little differently, so the towers and the
// sky it mirrors break at the joints as they do in reality.
import * as THREE from "three";
import { chrome, type Finish, facade, type Model, metal, paint } from "./coat";
import { boxy, Faces } from "./jlt-kit";
import type { Point } from "./kit";

/** The same number for the same place, spread evenly from 0 to 1. */
export function chance(i: number, j: number, seed = 0) {
  const v = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453;
  return v - Math.floor(v);
}

interface Pane {
  p: number[];
  n: number[];
}

/** Collects panes and other upright rectangles, sorted by their surface. */
export class Glazing {
  private lists = new Map<Finish, Pane>();

  /** Corners x0 to x1 and y0 to y1 at z; `lean` turns the mirror picture. */
  pane(
    [x0, x1]: Point,
    [y0, y1]: Point,
    z: number,
    finish: Finish,
    lean: Point = [0, 0],
  ) {
    let list = this.lists.get(finish);
    if (!list) {
      list = { p: [], n: [] };
      this.lists.set(finish, list);
    }
    for (const [x, y] of [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y0],
      [x1, y1],
      [x0, y1],
    ]) {
      list.p.push(x, y, z);
      list.n.push(lean[0], lean[1], 1);
    }
    return this;
  }

  /**
   * A field of panes: columns between `xs`, rows between `ys`, with joints of
   * `gap` metres. `pick` chooses the surface of each, or leaves a hole.
   */
  field(
    xs: number[],
    ys: number[],
    z: number,
    pick: (i: number, j: number) => Finish | null,
    { gap = 0.05, lean = 0.012 } = {},
  ) {
    for (let j = 0; j + 1 < ys.length; j++)
      for (let i = 0; i + 1 < xs.length; i++) {
        const finish = pick(i, j);
        if (!finish) continue;
        this.pane(
          [xs[i] + gap / 2, xs[i + 1] - gap / 2],
          [ys[j] + gap / 2, ys[j + 1] - gap / 2],
          z,
          finish,
          [
            (chance(i, j, xs[0]) - 0.5) * 2 * lean,
            (chance(j, i, z + 5) - 0.5) * 2 * lean,
          ],
        );
      }
    return this;
  }

  into(m: Model) {
    for (const [finish, { p, n }] of this.lists) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
      m.add(g, finish);
    }
    this.lists.clear();
    return m;
  }
}

/** Points from a to b in n equal steps. */
export const steps = (a: number, b: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** Smooth white cladding; `joints` draws its panels for close range. */
export const clad = (hex: string) => paint(hex, 0.04);

/** Fine joints of cladding panels on a wall at z, seen only from nearby. */
export function joints(
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  { wide = 1.7, high = 1.12, hex = "#9fa4a9" } = {},
) {
  const f = new Faces();
  for (let y = y0 + high; y < y1 - 0.1; y += high)
    f.band(
      [
        [x0, z],
        [x1, z],
      ],
      y - 0.02,
      y + 0.02,
    );
  const n = Math.round((x1 - x0) / wide);
  f.posts(steps(x0, x1, Math.max(n, 1)).slice(1, -1), y0, y1, z, 0.035);
  m.fine = true;
  f.into(m, paint(hex));
  m.fine = false;
}

export const SLAB = paint("#cfd2d2", 0.05);
export const SOFFIT = paint("#85888a");
/** Glass balustrades show the sky, pale green at their edges. */
export const GUARD = metal("#57696b", 0.03);
export const CAP = metal("#c8d2d2");
/** Dark wall behind the joints of a glass skin. */
export const JOINT = paint("#0c0f13");

/** Floors of a balcony stack: slab, glass and handrail along one path. */
export function balconies(
  m: Model,
  floors: number[],
  path: Point[],
  {
    edge = SLAB,
    under = SOFFIT,
    glass = GUARD,
    cap = CAP,
    down = 0.28,
    up = 0.16,
    high = 1.2,
  }: {
    edge?: Finish;
    under?: Finish;
    glass?: Finish;
    cap?: Finish;
    down?: number;
    up?: number;
    high?: number;
  } = {},
) {
  const slabs = new Faces();
  const rails = new Faces();
  const caps = new Faces();
  for (const y of floors) {
    slabs.slab(path, y - down, y + up);
    rails.band(path, y + up, y + high);
    caps.band(path, y + high, y + high + 0.05);
  }
  slabs.into(m, edge, under);
  rails.into(m, glass);
  m.fine = true;
  caps.into(m, cap);
  m.fine = false;
}

/** The front of a balcony from x0 to x1 that comes `out` from a wall at z. */
export const front = (x0: number, x1: number, out: number, z = 0) =>
  boxy(x0, x1, out, z);

/** Rooms behind glass: curtains by day, some lights at night. */
export const rooms = (wall: string, glass: string, pane: number, high = 3.35) =>
  facade(wall, glass, {
    pane,
    storey: high,
    band: 0.06,
    pier: 0.05,
    depth: 0.12,
  });

export { chrome };
