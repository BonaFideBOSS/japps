// What the models of the corner at KG Tower share: its places and heights, and
// walls hung with slabs. Everything is measured on photographs of 25 December
// 2026 and on street pictures of the other sides of the tower.
import * as THREE from "three";
import { type Finish, facade, metal, paint, type Vec } from "./coat";
import type { Faces } from "./jlt-kit";
import { adopt, type Point } from "./kit";
import { pane, type Street } from "./street-kit";
import { curve, raw } from "./street-shapes";

/**
 * Level of the street at the corner in metres above the sea, a hand above the
 * pavements of the map, which end below the ground of this model.
 */
export const STREET = 3.28;
/**
 * The frame of the tower in the world: u runs along it to the south-east, v
 * across it to the north-east; `at` turns both into x and z of its model.
 */
export const TOWER: Point = [-14847.92, 14120.09];
export const TOWER_TURN = -0.7138;
export const at = (u: number, v: number): Point => [u, -v];
/** The deck with the pool, and the floors of the flats above it. */
export const DECK = 6.42;
export const STOREY = 3.655;
export const floor = (k: number) => DECK + STOREY * (k - 1);

/**
 * A model of this corner. All of them stand on one level, whatever the ground
 * of the map does below the middle of each, so that they meet without a step.
 */
export function part(
  name: string,
  [x, z]: Point,
  build: () => THREE.Group,
  turn = 0,
): { group: THREE.Group; at: Point } {
  const group = new THREE.Group();
  group.name = name;
  group.userData.placed = true;
  group.userData.raise = () => {
    group.position.y = STREET;
    group.rotation.y = turn;
    adopt(group, build());
  };
  return { group, at: [x, z] };
}

/** Whole numbers `from` to `to`, both included. */
export const count = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** The same line with its corners rounded, `n` pieces from point to point. */
export const soft = (line: Point[], n = 4): Point[] =>
  curve(
    line.map(([x, z]): Vec => [x, 0, z]),
    n,
  ).map(([x, , z]) => [x, z]);

/** Loose gravel, stones of 5 cm in two tones: finish 15 of coat.ts. */
export const gravel = (hex: string, second: string): Finish => ({
  color: [...paint(hex).color.slice(0, 3), 15],
  tint: [...paint(second).color.slice(0, 3), 0],
  grid: [1, 0, 0, 0],
});

/**
 * Slabs hung on a wall: thin straight joints, one to every unit across, and
 * two to every storey, the second `split` of it above the first. The number 6
 * is the stone of coat.ts, whose third grid value tells it from laid stone.
 */
export const slabs = (
  hex: string,
  split = 0.4186,
  glow = 0.05,
  storey = STOREY,
): Finish => {
  const v = Number.parseInt(hex.slice(1), 16);
  const rgb = [v >> 16, (v >> 8) & 255, v & 255];
  return {
    color: [...rgb, 6],
    tint: [...rgb, Math.round(glow * 255)],
    grid: [20, Math.round(storey * 20), 255, Math.round(split * 255)],
  };
};

/** Walls and openings with surface coordinates of their own, in one finish. */
export class Skin {
  private position: number[] = [];
  private normal: number[] = [];
  private on: number[] = [];
  private index: number[] = [];

  /** Corners anticlockwise as seen from outside, each with its place on it. */
  quad(corners: Vec[], on: number[]) {
    const [a, b, c, d] = corners.map((q) => new THREE.Vector3(...q));
    const u = b.clone().sub(a);
    // Under a slope a side may have no height; the other one tells the way then.
    const w = d.distanceTo(a) < 1e-4 ? c.clone().sub(b) : d.clone().sub(a);
    const n = u.cross(w).normalize().toArray();
    const k = this.position.length / 3;
    for (const c of corners) {
      this.position.push(...c);
      this.normal.push(...n);
    }
    this.on.push(...on);
    this.index.push(k, k + 1, k + 2, k, k + 2, k + 3);
    return this;
  }

  /** Upright part of a wall, x0 to x1 metres from a towards b. */
  private piece(
    a: Point,
    b: Point,
    [x0, x1]: Point,
    [y0, y1]: Point,
    [s0, s1]: Point,
    [t0, t1]: Point,
    out = 0,
  ) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const p = (x: number, y: number): Vec => [
      a[0] + ux * x - uz * out,
      y,
      a[1] + uz * x + ux * out,
    ];
    return this.quad(
      [p(x0, y0), p(x1, y0), p(x1, y1), p(x0, y1)],
      [s0, t0, s1, t0, s1, t1, s0, t1],
    );
  }

  /**
   * A wall of hung slabs from a to b, left to right as seen from outside. Its
   * upright joints lie `joints` metres from a, or evenly, some 1.2 m apart.
   */
  wall(a: Point, b: Point, y0: number, y1: number, joints?: number[]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!joints) {
      const n = Math.max(Math.round(l / 1.2), 1);
      const s = l < 0.9 ? 0.1 : 0.72;
      return this.piece(
        a,
        b,
        [0, l],
        [y0, y1],
        [s, l < 0.9 ? 0.9 : s + n],
        [y0, y1],
      );
    }
    const at = [0, ...joints, l];
    for (let i = 1; i < at.length; i++) {
      const s0 = i === 1 ? 0.3 : 0;
      const s1 = i === at.length - 1 ? 0.7 : 1;
      this.piece(a, b, [at[i - 1], at[i]], [y0, y1], [s0, s1], [y0, y1]);
    }
    return this;
  }

  /** Sides of a box along a line of corners: upright joints alone. */
  sides(path: Point[], y0: number, y1: number) {
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(Math.round(l / 1.15), 1);
      const on: Point = l < 0.9 ? [0.1, 0.9] : [0.75, n + 0.75];
      this.piece(a, b, [0, l], [y0, y1], on, [0.4, 1.3]);
    }
    return this;
  }

  /** Walls along a line of corners. */
  walls(path: Point[], y0: number, y1: number) {
    for (let i = 1; i < path.length; i++)
      this.wall(path[i - 1], path[i], y0, y1);
    return this;
  }

  /**
   * An opening in the wall from a to b that fills one cell of its finish.
   * `seed` numbers it, so that curtains and lit rooms differ.
   */
  hole(
    a: Point,
    b: Point,
    [x0, x1]: Point,
    [y0, y1]: Point,
    seed: number,
    [w, h] = [x1 - x0, y1 - y0],
    out = 0.015,
  ) {
    const [i, j] = [seed % 61, Math.floor(seed / 61)];
    const e = 0.004;
    return this.piece(
      a,
      b,
      [x0, x1],
      [y0, y1],
      [i * w + e, i * w + (x1 - x0) - e],
      [j * h + e, j * h + (y1 - y0) - e],
      out,
    );
  }

  into(m: Street, finish: Finish) {
    if (this.index.length)
      raw(m, {
        position: this.position,
        normal: this.normal,
        at: this.on,
        index: this.index,
        finish,
      });
    this.position = [];
    this.normal = [];
    this.on = [];
    this.index = [];
    return m;
  }
}

/** One window or door as wide and high as its opening, glass set back. */
export const opening = (w: number, h: number, glass: string, depth = 0.22) =>
  facade("#cfc8bb", glass, { pane: w, storey: h, band: 0, pier: 0, depth });

export const STEEL = metal("#c9ccca", 0.1);
export const WHITE = paint("#e9e7e1", 0.08);
export const BLACK = paint("#1a1b1d", 0.02);
/** Tone of the clear panes in railings. */
const PANE = { hex: "#b9d3cd", body: 0.2 };

/** Polish on stone: a clear skin over four corners that mirrors what is around. */
export const polish = (m: Street, corners: Vec[]) =>
  pane(m, corners, { hex: "#000000", body: 0 });

/** Moves an open line of corners inwards, to the side its lid lies on. */
export function inset(path: Point[], by: number): Point[] {
  return path.map((p, i): Point => {
    const n = (a: Point, b: Point): Point => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    };
    const u = i ? n(path[i - 1], p) : n(p, path[1]);
    const v = i < path.length - 1 ? n(p, path[i + 1]) : u;
    const k = by / Math.max(1 + u[0] * v[0] + u[1] * v[1], 0.5);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
  });
}

/**
 * A balcony: a box of slabs along a path from wall to wall, left to right as
 * seen from outside, its floor at y, with clear panes on top under a rail.
 */
export function balcony(
  m: Street,
  [front, flat, rails]: [Skin, Faces, Faces],
  path: Point[],
  y: number,
  { low = 0.84, high = 0.2, rail = 1 } = {},
) {
  front.sides(path, y - low, y + high);
  flat.slab(path, y - low, y - low, true, y);
  const line = inset(path, 0.12);
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    pane(
      m,
      [
        [a[0], y + high, a[1]],
        [b[0], y + high, b[1]],
        [b[0], y + rail, b[1]],
        [a[0], y + rail, a[1]],
      ],
      PANE,
    );
  }
  const inner = inset(path, 0.17);
  rails.band(line, y + rail, y + rail + 0.05);
  for (let i = 1; i < line.length; i++) {
    const [a, b, c, d] = [line[i - 1], line[i], inner[i], inner[i - 1]];
    rails.quad(
      [a[0], y + rail + 0.05, a[1]],
      [b[0], y + rail + 0.05, b[1]],
      [c[0], y + rail + 0.05, c[1]],
      [d[0], y + rail + 0.05, d[1]],
    );
  }
}
