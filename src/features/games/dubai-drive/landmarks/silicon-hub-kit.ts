// Shared parts of the models of Dubai Silicon Oasis: the lie of the land,
// upright panels along mapped lines, clipped trees and lettering.
import * as THREE from "three";
import { fading } from "../layers";
import {
  type Finish,
  leaf,
  type Model,
  metal,
  paint,
  turned,
  type Vec,
} from "./coat";
import { mergeGeometries, type Point } from "./kit";

export const WHITE = paint("#e4e1da", 0.35);
export const STEEL = metal("#c3c8ca", 0.3);
export const DARK = metal("#3a4145");
export const LEAF = leaf("#66752a");
export const PETUNIA = leaf("#a03863");
export const LAWN = leaf("#55652f");
export const WOOD = paint("#8a5a38");

/** Heights of the terrain nodes around a site, in tenths of a metre. */
export class Land {
  private from: Point;
  private wide: number;
  private h: number[];
  constructor(from: Point, wide: number, h: number[]) {
    this.from = from;
    this.wide = wide;
    this.h = h;
  }

  /** The ground at (x, z), split into the triangles the game draws. */
  at(x: number, z: number) {
    const { from, wide, h } = this;
    const u = Math.min(Math.max((x - from[0]) / 50, 0), wide - 1.001);
    const v = Math.min(
      Math.max((z - from[1]) / 50, 0),
      h.length / wide - 1.001,
    );
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [fx, fz] = [u - i, v - j];
    const k = j * wide + i;
    const [a, b, c, d] = [h[k], h[k + 1], h[k + wide], h[k + wide + 1]];
    return (
      (fx > fz
        ? a + fx * (b - a) + fz * (d - b)
        : a + fz * (c - a) + fx * (d - c)) / 10
    );
  }

  /** Highest ground under a ring. */
  top(ring: Point[]) {
    return Math.max(...ring.map(([x, z]) => this.at(x, z)));
  }
}

/** Rising direction of a wall from a to b whose outside lies on its left. */
export const outward = (a: Point, b: Point): Point => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
};

export const turnOf = ([x, z]: Point) => Math.atan2(x, z);

export const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

export const span = (a: Point, b: Point) =>
  Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Upright panel from a to b (seen left to right), `out` metres before them. */
export function panel(
  m: Model,
  a: Point,
  b: Point,
  y0: number,
  y1: number,
  finish: Finish,
  out = 0.06,
) {
  const [nx, nz] = outward(a, b);
  const l = span(a, b);
  return m.sheet(
    1,
    1,
    (u, v) => {
      const p = mix(a, b, u);
      return [p[0] + nx * out, y0 + (y1 - y0) * v, p[1] + nz * out];
    },
    finish,
    [l, y1 - y0],
  );
}

/** A point `right` metres along the wall from a to b and `out` before it. */
export const before = (a: Point, b: Point, right: number, out = 0): Point => {
  const [nx, nz] = outward(a, b);
  const l = span(a, b) || 1;
  return [
    a[0] + ((b[0] - a[0]) * right) / l + nx * out,
    a[1] + ((b[1] - a[1]) * right) / l + nz * out,
  ];
};

/** Box standing before a wall: from r0 to r1 along it, y0 to y1, out0 to out1. */
export function block(
  m: Model,
  a: Point,
  b: Point,
  [r0, r1]: Point,
  [y0, y1]: Point,
  [o0, o1]: Point,
  finish: Finish,
) {
  return m.solid(
    [
      before(a, b, r0, o0),
      before(a, b, r1, o0),
      before(a, b, r1, o1),
      before(a, b, r0, o1),
    ],
    y0,
    y1,
    finish,
    finish,
  );
}

/**
 * Ground laid over the terrain `up` metres higher; `spot` maps the unit square
 * to the plan with v running to the north. Slabs keep their size.
 */
export const drape = (
  m: Model,
  land: Land,
  grid: Point,
  spot: (u: number, v: number) => Point,
  up: number,
  finish: Finish,
) => m.add(draped(land, grid, spot, up), finish);

/** The same ground as a shape of its own. */
export function draped(
  land: Land,
  [cols, rows]: Point,
  spot: (u: number, v: number) => Point,
  up: number,
) {
  const n = (cols + 1) * (rows + 1);
  const position = new Float32Array(n * 3);
  const index: number[] = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const k = j * (cols + 1) + i;
      const [x, z] = spot(i / cols, j / rows);
      position.set([x, land.at(x, z) + up, z], k * 3);
      if (i < cols && j < rows)
        index.push(k, k + 1, k + cols + 2, k, k + cols + 2, k + cols + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Smooth line through points, `n` steps between two of them. */
export function smooth(points: Point[], n = 4): Point[] {
  const out: Point[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [p, q] = [points[i], points[i + 1]];
    const a = points[i - 1] ?? p;
    const b = points[i + 2] ?? q;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const [t2, t3] = [t * t, t * t * t];
      const f = (j: 0 | 1) =>
        0.5 *
        (2 * p[j] +
          (q[j] - a[j]) * t +
          (2 * a[j] - 5 * p[j] + 4 * q[j] - b[j]) * t2 +
          (3 * p[j] - a[j] - 3 * q[j] + b[j]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** The same line moved to its left, as `outward` counts. */
export function moved(line: Point[], d: number): Point[] {
  return line.map((p, i) => {
    const n = outward(line[i - 1] ?? p, line[i + 1] ?? p);
    return [p[0] + n[0] * d, p[1] + n[1] * d];
  });
}

/** Evenly spaced points on a line, with the direction there. */
export function strew(line: Point[], every: number, from = every / 2) {
  const out: { at: Point; turn: number }[] = [];
  let left = from;
  for (let i = 0; i + 1 < line.length; i++) {
    const l = span(line[i], line[i + 1]);
    for (; left <= l; left += every)
      out.push({
        at: mix(line[i], line[i + 1], left / l),
        turn: Math.atan2(
          line[i + 1][0] - line[i][0],
          line[i + 1][1] - line[i][1],
        ),
      });
    left -= l;
  }
  return out;
}

/** A tree clipped to a dome, held by two stakes. */
export function clipped(m: Model, [x, y, z]: Vec, r: number, stem = 1.9) {
  turned(
    m,
    [x, y + stem, z],
    [
      [0.15, 0.1],
      [r * 0.84, 0],
      [r * 0.98, r * 0.2],
      [r, r * 0.52],
      [r * 0.9, r * 0.88],
      [r * 0.66, r * 1.18],
      [r * 0.34, r * 1.35],
      [0, r * 1.4],
    ],
    LEAF,
    14,
  );
  const was = m.fine;
  m.fine = true;
  m.bar(
    [
      [x, y, z],
      [x, y + stem + 0.4, z],
    ],
    0.09,
    WOOD,
    5,
  );
  for (const s of [-1, 1])
    m.bar(
      [
        [x + s * 0.4, y, z + s * 0.12],
        [x + s * 0.1, y + stem * 0.92, z],
      ],
      0.05,
      paint("#a98a5e"),
      4,
    );
  m.fine = was;
}

/** Moves what `fading` made without moving the point its reach counts from. */
export function shifted(object: THREE.Object3D, at: Vec) {
  object.traverse((o) => {
    if (o instanceof THREE.Mesh) o.geometry.translate(...at);
  });
  return object;
}

interface Word {
  text: string;
  high: number;
  at: Vec;
  turn: number;
  color: string;
  glow: boolean;
}

/** Plain lettering: every word of a place on one picture and in one mesh. */
export class Lettering {
  private words: Word[] = [];

  /** Capitals `high` metres tall with their middle at `at`. */
  add(
    text: string,
    high: number,
    at: Vec,
    turn: number,
    color = "#2b2e31",
    glow = false,
  ) {
    this.words.push({ text, high, at, turn, color, glow });
    return this;
  }

  /** On a wall from a to b (left to right), `right` metres along it. */
  on(
    a: Point,
    b: Point,
    right: number,
    y: number,
    text: string,
    high: number,
    color?: string,
    glow?: boolean,
    out = 0.16,
  ) {
    const [x, z] = before(a, b, right, out);
    return this.add(text, high, [x, y, z], turnOf(outward(a, b)), color, glow);
  }

  build(reach: number) {
    const [W, H, ROW] = [1024, 512, 64];
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [W, H];
    const ctx = canvas.getContext("2d");
    const spots = new Map<string, number[]>();
    let [x, y] = [4, 0];
    const parts = this.words.map((w) => {
      const key = `${w.text}|${w.color}`;
      let spot = spots.get(key);
      if (!spot && ctx) {
        ctx.font = "700 52px 'Helvetica Neue', Arial, sans-serif";
        const wide = Math.min(ctx.measureText(w.text).width + 8, W - 8);
        if (x + wide > W) [x, y] = [4, y + ROW];
        ctx.fillStyle = w.color;
        ctx.fillText(w.text, x + 4, y + 50, wide - 8);
        spot = [x, y, wide];
        spots.set(key, spot);
        x += wide + 6;
      }
      const [sx, sy, wide] = spot ?? [0, 0, 1];
      // Capitals of this face are 0.72 of the font size.
      const metre = w.high / (52 * 0.72);
      const g = new THREE.PlaneGeometry(wide * metre, ROW * metre);
      const uv = g.getAttribute("uv");
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          (sx + uv.getX(i) * wide) / W,
          1 - (sy + (1 - uv.getY(i)) * ROW) / H,
        );
      return g.rotateY(w.turn).translate(...w.at);
    });
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const material = new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.35,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: 0,
      roughness: 0.6,
    });
    return fading(new THREE.Mesh(mergeGeometries(parts), material), reach);
  }
}
