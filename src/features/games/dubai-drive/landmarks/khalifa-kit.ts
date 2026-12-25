// What the walls of the Burj Khalifa are made of: flat panes, fins before their
// joints, ledges, rails and free-standing screens, all along a `Front`.
import * as THREE from "three";
import { chrome, type Finish, type Model, type Vec } from "./coat";
import type { Front } from "./khalifa-plan";
import { airy, front, steel } from "./khalifa-skin";
import type { Point } from "./kit";
import { quads } from "./lake-kit";
import { walkSkin } from "./marina-walk-skin";
import { pane, Street } from "./street-kit";

export type Span = [number, number];

export const STEEL = steel();
/** The sides of fins see little but the dark glass beside them. */
const SIDE = "#5c5751";
const SHADE = steel(SIDE, 0.05, 0.2);
export const DULL = steel("#7d8284", 0.05);
export const BRONZE = airy("#6b6152", 0.18, 0.12);
/** Polished black stone round the openings at the foot. */
export const BLACK = chrome("#34363a");

/** Metres between two fins of the podium. */
export const PANE = 1.4;

const up = ([x, z]: Point, y: number): Vec => [x, y, z];

/**
 * A model drawn in metres of the map, heights included; it is registered with
 * `level`. Close-up parts show up to `reach` metres from their middle.
 */
export function standing(
  at: Point,
  reach: number,
  draw: (m: Street) => void,
  span = 90,
) {
  const m = new Street(reach, span);
  m.at(-at[0], 0, -at[1], 0, () => draw(m));
  const group = m.build(walkSkin());
  // Thin things take shadows but throw none that could be made out.
  for (const part of group.children)
    if (part instanceof THREE.LOD)
      part.traverse((o) => {
        if (o instanceof THREE.Mesh) o.userData.ghost = true;
        o.receiveShadow = true;
      });
  return group;
}

/** Flat panes from joint to joint; `v` counts storeys from the low edge up. */
export function wall(
  m: Model,
  f: Front,
  [i0, i1]: Span,
  [y0, y1]: Span,
  [v0, v1]: Span,
  look: Finish,
  d = 0,
) {
  const corners: Vec[] = [];
  const at: Point[] = [];
  for (let i = i0; i < i1; i++) {
    const [a, b] = [f.at(i, d), f.at(i + 1, d)];
    corners.push(up(a, y0), up(b, y0), up(b, y1), up(a, y1));
    at.push([i, v0], [i + 1, v0], [i + 1, v1], [i, v1]);
  }
  quads(m, corners, at, look);
}

/** The same, its pattern counted in metres. */
export function sheet(
  m: Model,
  f: Front,
  [i0, i1]: Span,
  [y0, y1]: Span,
  look: Finish,
  d = 0,
  zero = 0,
) {
  const corners: Vec[] = [];
  const at: Point[] = [];
  let u = 0;
  for (let i = i0; i < i1; i++) {
    const [a, b] = [f.at(i, d), f.at(i + 1, d)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    corners.push(up(a, y0), up(b, y0), up(b, y1), up(a, y1));
    at.push([u, y0 - zero], [u + l, y0 - zero]);
    at.push([u + l, y1 - zero], [u, y1 - zero]);
    u += l;
  }
  quads(m, corners, at, look);
}

/** Level strip between two distances before the wall. */
export function ledge(
  m: Model,
  f: Front,
  [i0, i1]: Span,
  [d0, d1]: Span,
  y: number,
  look: Finish,
  down = false,
) {
  const corners: Vec[] = [];
  for (let i = i0; i < i1; i++) {
    const q = [f.at(i, d1), f.at(i + 1, d1), f.at(i + 1, d0), f.at(i, d0)];
    corners.push(...(down ? q.reverse() : q).map((p) => up(p, y)));
  }
  const at = corners.map(([x, , z]): Point => [x, z]);
  quads(m, corners, at, look, [0, down ? -1 : 1, 0]);
}

/** Upright flat bars at the joints, `wide` across, from `d0` out to `d1`. */
export function fins(
  m: Model,
  f: Front,
  joints: number[],
  [d0, d1]: Span,
  [y0, y1]: Span,
  wide: number,
  look: Finish,
  free = false,
  side = SHADE,
) {
  const [edges, corners]: Vec[][] = [[], []];
  for (const i of joints) {
    const [nx, nz] = f.out[i];
    const l = Math.hypot(nx, nz) || 1;
    const [tx, tz] = [(nz / l) * (wide / 2), (-nx / l) * (wide / 2)];
    const p = (d: number, s: number, y: number): Vec => {
      const [x, z] = [f.p[i][0] + (nx / l) * d, f.p[i][1] + (nz / l) * d];
      return [x + tx * s, y, z + tz * s];
    };
    edges.push(p(d1, -1, y0), p(d1, 1, y0), p(d1, 1, y1), p(d1, -1, y1));
    corners.push(p(d0, -1, y0), p(d1, -1, y0), p(d1, -1, y1), p(d0, -1, y1));
    corners.push(p(d1, 1, y0), p(d0, 1, y0), p(d0, 1, y1), p(d1, 1, y1));
    if (free) {
      edges.push(p(d0, 1, y0), p(d0, -1, y0), p(d0, -1, y1), p(d0, 1, y1));
      edges.push(p(d1, -1, y1), p(d1, 1, y1), p(d0, 1, y1), p(d0, -1, y1));
    }
  }
  const at = ([x, y, z]: Vec): Point => [x + z, y];
  quads(m, edges, edges.map(at), look);
  quads(m, corners, corners.map(at), side);
}

/** Finishes of a fin in the light of floodlights: its edge, then its sides. */
export const floodlit = (share: number) =>
  [steel("#b4b4ae", share), steel(SIDE, share, 0.2)] as const;

/** Every `step`th number from `from` to `to`, both included. */
export const count = (from: number, to: number, step = 1) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, k) =>
    Math.min(from + k * step, to),
  );

/** Square tube along the wall, `step` panes from one bend to the next. */
export function rail(
  m: Model,
  f: Front,
  [i0, i1]: Span,
  d: number,
  y: number,
  size: number,
  look: Finish,
  step = 1,
) {
  const corners: Vec[] = [];
  const h = size / 2;
  const list = count(i0, i1, step);
  if (list[list.length - 1] !== i1) list.push(i1);
  for (let k = 1; k < list.length; k++) {
    const [a, b] = [list[k - 1], list[k]];
    const p = (i: number, s: number, v: number) =>
      up(f.at(i, d + s * h), y + v * h);
    corners.push(p(a, 1, -1), p(b, 1, -1), p(b, 1, 1), p(a, 1, 1));
    corners.push(p(a, 1, 1), p(b, 1, 1), p(b, -1, 1), p(a, -1, 1));
    corners.push(p(b, -1, -1), p(a, -1, -1), p(a, -1, 1), p(b, -1, 1));
    corners.push(p(a, -1, -1), p(b, -1, -1), p(b, 1, -1), p(a, 1, -1));
  }
  const at = corners.map(([x, , z]): Point => [x, z]);
  quads(m, corners, at, look);
}

/** Clear balustrade behind the fins. */
export function balustrade(
  m: Model,
  f: Front,
  [i0, i1]: Span,
  d: number,
  [y0, y1]: Span,
) {
  for (let i = i0; i < i1; i += 2) {
    const [a, b] = [f.at(i, d), f.at(Math.min(i + 2, i1), d)];
    pane(m, [up(a, y0), up(b, y0), up(b, y1), up(a, y1)], { body: 0.1 });
  }
}

/** Part of a wall that is left out, by its joints and storeys. */
export interface Hole {
  from: number;
  to: number;
  low: number;
  high: number;
}

/**
 * Storeys of glass that end at the heights `tops`, from the ground at `foot` up,
 * with openings left out.
 */
export function storeys(
  m: Model,
  f: Front,
  foot: number,
  tops: number[],
  holes: Hole[] = [],
  { pane: wide = PANE, warm = 0.55 } = {},
) {
  tops.forEach((y1, k) => {
    const y0 = k ? tops[k - 1] : foot;
    const look = front(wide, y1 - y0, { warm });
    const gaps = holes
      .filter((h) => k >= h.low && k < h.high)
      .sort((a, b) => a.from - b.from);
    let i = 0;
    for (const { from, to } of [...gaps, { from: f.count, to: f.count }]) {
      if (from > i) wall(m, f, [i, from], [y0, y1], [k, k + 1], look);
      i = Math.max(i, to);
    }
  });
}

/** Bands that stand a little before the glass, seen from close by. */
export function bands(
  m: Model,
  f: Front,
  tops: number[],
  holes: Hole[],
  look: Finish,
  high = 0.45,
) {
  tops.forEach((y, k) => {
    const gaps = holes
      .filter((h) => k >= h.low && k < h.high)
      .sort((a, b) => a.from - b.from);
    let i = 0;
    for (const { from, to } of [...gaps, { from: f.count, to: f.count }]) {
      if (from > i)
        for (const low of [y - high, y - 0.065]) {
          const span: Span = [i, from];
          sheet(m, f, span, [low, low + 0.065], look, 0.06);
          ledge(m, f, span, [0, 0.06], low + 0.065, look);
          ledge(m, f, span, [0, 0.06], low, look, true);
        }
      i = Math.max(i, to);
    }
  });
}
