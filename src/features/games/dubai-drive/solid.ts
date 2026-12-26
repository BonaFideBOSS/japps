// Hand-built shapes for streets: one vertex layout for kerbs, decks and furniture.
import { STEP } from "./grid";
import type { MeshData } from "./mesh";

/** Surface codes read by street-material.ts, kept in the colour's fourth byte. */
export const PLAIN = 0;
export const METAL = 1;
export const KERB = 2;
export const KERB_BW = 3;
export const CONCRETE = 5;
export const PANELS = 6;
export const RAILING = 7;
/** Thin horizontal bars between leaning posts. */
export const RAIL_BARS = 8;
/** Paving slabs in the colour of the vertex. */
export const SLABS = 9;
export const PAVING = 10;
export const SIGN = 20;
export const DECAL = 21;
export const GLASS = 22;
export const LAMP = 23;
export const SIGNAL = 24;
export const TACTILE = 25;
export const PAINT = 26;
export const TEXT = 27;
export const SIGN_BACK = 28;
/** District paving, see street_tiles.py; the red byte holds its number. */
export const PAVERS = 30;
/** Brushed sheet steel with a seam every metre along u. */
export const BRUSHED = 31;
/** Kerb painted white and left bare in turn; the colour is the bare stone. */
export const KERB_WHITE = 32;
/** Black railing of interlaced pointed arches, u along it in metres. */
export const ARCHES = 33;
/** Steel fence, 2 m high, in panels of 2.75 m with a curved top. */
export const FENCE = 34;
/** Paving blocks of a community; one more for each pattern in homes/style.ts. */
export const LAID = 35;

// --- main roads after pictures, see verges.ts ---
/** Hatching between roads that part; the red byte holds its half width, 25 to the metre. */
export const HATCH = 50;
/** Yellow box in a junction: half width (8 to the metre) and length (4 to the metre) in red and green. */
export const YELLOW_BOX = 51;
/** Ground beside the lanes: the red byte holds its kind, see street.ts. */
export const VERGE = 52;
/** Bridge parapet with a row of crowns in relief. */
export const CREST = 53;
/** Five wavy bars between posts. */
export const WAVES = 54;
/** Advertising box on a lamp pole. */
export const POSTER = 55;
/** Kerb painted yellow and black. */
export const KERB_YB = 56;

/** Lamp poles, lit at night by their own white or amber lamp: u metres below the top, v above the foot. */
export const MAST_WHITE = 57;
export const MAST_AMBER = 58;

/** Height of the street surface above the terrain. */
export const ROAD = 0.05;

export type Look = readonly [number, number, number, number];
export type Vec = readonly [number, number, number];

export class Solid {
  position: number[] = [];
  normal: number[] = [];
  mat: number[] = [];
  uv: number[] = [];
  index: number[] = [];
  /** Placement of everything added next: origin and heading. */
  private o: Vec = [0, 0, 0];
  private c = 1;
  private s = 0;

  get count() {
    return this.position.length / 3;
  }
  /** Models face +z; `angle` turns them about the upright axis. */
  place(x: number, y: number, z: number, angle = 0) {
    this.o = [x, y, z];
    this.c = Math.cos(angle);
    this.s = Math.sin(angle);
    return this;
  }
  vertex(p: Vec, n: Vec, look: Look, u = 0, v = 0) {
    const { c, s, o } = this;
    this.position.push(
      o[0] + p[0] * c + p[2] * s,
      o[1] + p[1],
      o[2] - p[0] * s + p[2] * c,
    );
    this.normal.push(
      (n[0] * c + n[2] * s) * 127,
      n[1] * 127,
      (-n[0] * s + n[2] * c) * 127,
      0,
    );
    this.mat.push(look[0], look[1], look[2], look[3]);
    this.uv.push(u, v);
    return this.position.length / 3 - 1;
  }
  /** A flat face from corners given counter-clockwise from its front. */
  face(
    corners: Vec[],
    look: Look,
    uvs?: readonly (readonly [number, number])[],
  ) {
    const [a, b, c] = corners;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    const first = this.count;
    corners.forEach((p, i) => {
      this.vertex(
        p,
        [n[0] / l, n[1] / l, n[2] / l],
        look,
        ...(uvs?.[i] ?? [0, 0]),
      );
    });
    for (let i = 2; i < corners.length; i++)
      this.index.push(first, first + i - 1, first + i);
  }
  /** A box standing on y, centred on x and z. */
  box(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    look: Look,
  ) {
    const [a, b] = [w / 2, d / 2];
    const f = (p: Vec[]) =>
      this.face(
        p.map(([i, j, k]) => [x + i * a, y + j * h, z + k * b] as const),
        look,
      );
    f([
      [-1, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [-1, 1, 1],
    ]);
    f([
      [1, 0, -1],
      [-1, 0, -1],
      [-1, 1, -1],
      [1, 1, -1],
    ]);
    f([
      [1, 0, 1],
      [1, 0, -1],
      [1, 1, -1],
      [1, 1, 1],
    ]);
    f([
      [-1, 0, -1],
      [-1, 0, 1],
      [-1, 1, 1],
      [-1, 1, -1],
    ]);
    f([
      [-1, 1, 1],
      [1, 1, 1],
      [1, 1, -1],
      [-1, 1, -1],
    ]);
    if (y > 0.3)
      f([
        [-1, 0, -1],
        [1, 0, -1],
        [1, 0, 1],
        [-1, 0, 1],
      ]);
  }
  /** Rings of [radius, height] joined into a round body with smooth shading. */
  turned(
    rings: readonly (readonly [number, number])[],
    sides: number,
    look: Look,
    x = 0,
    z = 0,
    wide = 1,
  ) {
    for (let r = 1; r < rings.length; r++) {
      const [r0, y0] = rings[r - 1];
      const [r1, y1] = rings[r];
      const l = Math.hypot(y1 - y0, r0 - r1) || 1;
      const [flat, up] = [(y1 - y0) / l, (r0 - r1) / l];
      const first = this.count;
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const [ca, sa] = [Math.cos(a), Math.sin(a)];
        const n = [ca * flat, up, sa * flat] as const;
        this.vertex([x + ca * r0 * wide, y0, z + sa * r0], n, look, a * r0, y0);
        this.vertex([x + ca * r1 * wide, y1, z + sa * r1], n, look, a * r1, y1);
        if (i) {
          const k = first + i * 2;
          this.index.push(k - 2, k - 1, k, k, k - 1, k + 1);
        }
      }
    }
  }
  /** A straight tube between two points. */
  tube(a: Vec, b: Vec, r0: number, r1: number, sides: number, look: Look) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(d[0], d[1], d[2]) || 1;
    const t = [d[0] / l, d[1] / l, d[2] / l];
    const e = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = [
      t[1] * e[2] - t[2] * e[1],
      t[2] * e[0] - t[0] * e[2],
      t[0] * e[1] - t[1] * e[0],
    ];
    const m = Math.hypot(u[0], u[1], u[2]);
    for (let i = 0; i < 3; i++) u[i] /= m;
    const v = [
      t[1] * u[2] - t[2] * u[1],
      t[2] * u[0] - t[0] * u[2],
      t[0] * u[1] - t[1] * u[0],
    ];
    const first = this.count;
    for (let i = 0; i <= sides; i++) {
      const q = (i / sides) * Math.PI * 2;
      const [c, s] = [Math.cos(q), Math.sin(q)];
      const n = [
        u[0] * c + v[0] * s,
        u[1] * c + v[1] * s,
        u[2] * c + v[2] * s,
      ] as const;
      this.vertex(
        [a[0] + n[0] * r0, a[1] + n[1] * r0, a[2] + n[2] * r0],
        n,
        look,
        q * r0,
        0,
      );
      this.vertex(
        [b[0] + n[0] * r1, b[1] + n[1] * r1, b[2] + n[2] * r1],
        n,
        look,
        q * r1,
        l,
      );
      if (i) {
        const k = first + i * 2;
        this.index.push(k - 2, k, k - 1, k, k + 1, k - 1);
      }
    }
  }
  build(): MeshData | null {
    if (!this.index.length) return null;
    return {
      position: new Float32Array(this.position),
      index: new Uint32Array(this.index),
      extra: {
        normal: [new Int8Array(this.normal), 4],
        aMat: [new Uint8Array(this.mat), 4],
        aUv: [new Float32Array(this.uv), 2],
      },
    };
  }
}

/**
 * Cut a convex polygon along the creases of the terrain, so that flat strips
 * lie exactly on it. Every corner is [x, z, ...values]; values are carried along.
 */
export function crease(polygon: number[][], emit: (piece: number[][]) => void) {
  let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of polygon) {
    if (p[0] < x0) x0 = p[0];
    if (p[0] > x1) x1 = p[0];
    if (p[1] < z0) z0 = p[1];
    if (p[1] > z1) z1 = p[1];
  }
  const slack = 1e-4;
  const i0 = Math.floor((x0 + slack) / STEP);
  const i1 = Math.floor((x1 - slack) / STEP);
  const j0 = Math.floor((z0 + slack) / STEP);
  const j1 = Math.floor((z1 - slack) / STEP);
  for (let i = i0; i <= i1; i++) {
    const column =
      i0 === i1
        ? polygon
        : clip(clip(polygon, 1, 0, -i * STEP), -1, 0, (i + 1) * STEP);
    for (let j = j0; j <= j1 && column.length > 2; j++) {
      const cell =
        j0 === j1
          ? column
          : clip(clip(column, 0, 1, -j * STEP), 0, -1, (j + 1) * STEP);
      if (cell.length < 3) continue;
      const k = (j - i) * STEP;
      let [low, high] = [0, 0];
      for (const p of cell) {
        const d = p[0] - p[1] + k;
        if (d > slack) high++;
        else if (d < -slack) low++;
      }
      if (!low || !high) emit(cell);
      else {
        const a = clip(cell, 1, -1, k);
        const b = clip(cell, -1, 1, -k);
        if (a.length > 2) emit(a);
        if (b.length > 2) emit(b);
      }
    }
  }
}

/** Metres within which a corner counts as lying on the line it is cut along. */
const ON_LINE = 1e-5;

/**
 * The part of a convex polygon where a·x + b·z + c >= 0. A corner on the line is
 * part of it, and nothing crosses there: were one rule stricter than the other, a
 * corner could get lost, and with it a triangle of road.
 */
function clip(p: number[][], a: number, b: number, c: number) {
  const beyond = (q: number[]) => {
    const d = q[0] * a + q[1] * b + c;
    return Math.abs(d) <= ON_LINE ? 0 : d;
  };
  const out: number[][] = [];
  for (let i = 0; i < p.length; i++) {
    const [u, v] = [p[i], p[(i + 1) % p.length]];
    const [du, dv] = [beyond(u), beyond(v)];
    if (du >= 0) out.push(u);
    if (du * dv < 0) {
      const t = du / (du - dv);
      out.push(u.map((q, k) => q + (v[k] - q) * t));
    }
  }
  return out;
}

/** Sweep a cross-section [out, up] along a line of [x, y, z] with side normals. */
export function sweep(
  solid: Solid,
  line: ArrayLike<number>[],
  sides: number[][],
  section: readonly (readonly [number, number])[],
  look: Look | ((k: number) => Look),
  sign = 1,
  from = 0,
) {
  solid.place(0, 0, 0);
  for (let k = 1; k < section.length; k++) {
    const [a, b] = [section[k - 1], section[k]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    // Faces look to the right of the direction in which the section is drawn.
    const [no, nu] = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    const paint = typeof look === "function" ? look(k) : look;
    let s = from;
    const first = solid.count;
    for (let i = 0; i < line.length; i++) {
      const p = line[i];
      const [nx, nz] = sides[i];
      if (i) s += Math.hypot(p[0] - line[i - 1][0], p[2] - line[i - 1][2]);
      const m = Math.hypot(nx, nz) || 1;
      const n = [(nx / m) * no * sign, nu, (nz / m) * no * sign] as const;
      for (const [q, t] of [
        [a, 0],
        [b, l],
      ] as const)
        solid.vertex(
          [p[0] + nx * q[0] * sign, p[1] + q[1], p[2] + nz * q[0] * sign],
          n,
          paint,
          s,
          t,
        );
      if (i) {
        const v = first + i * 2;
        if (sign < 0) solid.index.push(v - 2, v - 1, v, v, v - 1, v + 1);
        else solid.index.push(v - 2, v, v - 1, v, v + 1, v - 1);
      }
    }
  }
}
