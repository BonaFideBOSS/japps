// Triangle buffers and small shape helpers shared by the tile builders.
import { deckHeight, decksNear } from "./decks";
import { heightAt, STEP, TILE } from "./grid";
import { reliefAt } from "./relief";

export { hash } from "./hash";

export interface MeshData {
  position: Float32Array;
  index: Uint32Array;
  /** Named extra attributes: [array, item size]. */
  extra: Record<
    string,
    [Float32Array | Uint8Array | Int8Array | Uint16Array, number]
  >;
  /** Middle and radius of a ball around it. */
  ball?: [number, number, number, number];
}

/** Measures every mesh in a finished answer, which the page would do slower. */
export function measure(value: unknown) {
  if (!value || typeof value !== "object" || ArrayBuffer.isView(value)) return;
  if (Array.isArray(value) && typeof value[0] === "number") return;
  const mesh = value as MeshData;
  if (mesh.position instanceof Float32Array && mesh.extra && mesh.index)
    mesh.ball = ballAround(mesh.position);
  else for (const part of Object.values(value)) measure(part);
}

export function ballAround(p: Float32Array): MeshData["ball"] {
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3)
    for (let c = 0; c < 3; c++) {
      if (p[i + c] < low[c]) low[c] = p[i + c];
      if (p[i + c] > high[c]) high[c] = p[i + c];
    }
  const [x, y, z] = low.map((v, c) => (v + high[c]) / 2);
  let most = 0;
  for (let i = 0; i < p.length; i += 3)
    most = Math.max(
      most,
      (p[i] - x) ** 2 + (p[i + 1] - y) ** 2 + (p[i + 2] - z) ** 2,
    );
  return [x, y, z, Math.sqrt(most)];
}

/**
 * Halve a mesh across its longer side until no piece has more than `most`
 * triangles, so that what lies out of view need not be drawn.
 */
export function split(mesh: MeshData | null, most: number): MeshData[] {
  if (!mesh) return [];
  const { position, index } = mesh;
  const pieces: MeshData[] = [];
  const middle = (t: number, axis: number) =>
    position[index[t] * 3 + axis] +
    position[index[t + 1] * 3 + axis] +
    position[index[t + 2] * 3 + axis];
  const halve = (faces: number[]) => {
    if (faces.length <= most) {
      pieces.push(cut(mesh, faces));
      return;
    }
    const spread = [0, 2].map((axis) => {
      // A sample is enough to find the middle.
      const at = faces
        .filter((_, k) => k % 16 === 0)
        .map((t) => middle(t, axis))
        .sort((a, b) => a - b);
      return {
        axis,
        size: at[at.length - 1] - at[0],
        half: at[at.length >> 1],
      };
    });
    const { axis, half } = spread[spread[0].size > spread[1].size ? 0 : 1];
    const low = faces.filter((t) => middle(t, axis) < half);
    if (!low.length) {
      pieces.push(cut(mesh, faces));
      return;
    }
    halve(low);
    halve(faces.filter((t) => middle(t, axis) >= half));
  };
  halve(Array.from({ length: index.length / 3 }, (_, t) => t * 3));
  return pieces;
}

/** The part of a mesh that the given faces need. */
function cut({ position, index, extra }: MeshData, faces: number[]): MeshData {
  const place = new Map<number, number>();
  const part = new Uint32Array(faces.length * 3);
  faces.forEach((t, k) => {
    for (let c = 0; c < 3; c++) {
      const from = index[t + c];
      let to = place.get(from);
      if (to === undefined) {
        to = place.size;
        place.set(from, to);
      }
      part[k * 3 + c] = to;
    }
  });
  const take = <T extends Float32Array | Uint8Array | Int8Array | Uint16Array>(
    data: T,
    size: number,
  ) => {
    const out = new (data.constructor as new (n: number) => T)(
      place.size * size,
    );
    for (const [from, to] of place)
      for (let c = 0; c < size; c++) out[to * size + c] = data[from * size + c];
    return out;
  };
  return {
    position: take(position, 3),
    index: part,
    extra: Object.fromEntries(
      Object.entries(extra).map(([name, [data, size]]) => [
        name,
        [take(data, size), size],
      ]),
    ),
  };
}

export class Mesh {
  position: number[] = [];
  index: number[] = [];
  a: number[] = [];
  b: number[] = [];
  /** Facade bytes given to every vertex while set, see facts.py. */
  look: number[] | null = null;
  looks: number[] = [];
  /** Wall layout given to every vertex while set, see layout.ts. */
  fit: number[] | null = null;
  fits: number[] = [];
  /** Hand-set normals (x, y, z in -127..127) where faces should look round. */
  smooth = new Map<number, [number, number, number]>();

  get count() {
    return this.position.length / 3;
  }
  vertex(x: number, y: number, z: number, a: number[], b: number[]) {
    this.position.push(x, y, z);
    for (const v of a) this.a.push(v);
    for (const v of b) this.b.push(v);
    if (this.look) for (const v of this.look) this.looks.push(v);
    if (this.fit) for (const v of this.fit) this.fits.push(v);
    return this.position.length / 3 - 1;
  }
  quad(a: number, b: number, c: number, d: number) {
    this.index.push(a, b, c, a, c, d);
  }
  build(
    nameA: string,
    sizeA: number,
    nameB?: string,
    sizeB = 4,
    bytes = true,
  ): MeshData | null {
    if (!this.index.length) return null;
    const extra: MeshData["extra"] = {
      [nameA]: [new Float32Array(this.a), sizeA],
    };
    if (nameB)
      extra[nameB] = [
        bytes ? new Uint8Array(this.b) : new Float32Array(this.b),
        sizeB,
      ];
    if (nameA === "aWall") extra.normal = [this.normals(), 4];
    if (this.looks.length === this.count * 4)
      extra.aLook = [new Uint8Array(this.looks), 4];
    if (this.fits.length === this.count * 4)
      extra.aFit = [new Uint16Array(this.fits), 4];
    return {
      position: new Float32Array(this.position),
      index: new Uint32Array(this.index),
      extra,
    };
  }
  /** One normal per vertex, from the first triangle that uses it. */
  private normals() {
    const { position: p, index } = this;
    const out = new Int8Array(this.count * 4);
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [index[i], index[i + 1], index[i + 2]];
      if (out[a * 4 + 3] && out[b * 4 + 3] && out[c * 4 + 3]) continue;
      const ux = p[b * 3] - p[a * 3];
      const uy = p[b * 3 + 1] - p[a * 3 + 1];
      const uz = p[b * 3 + 2] - p[a * 3 + 2];
      const vx = p[c * 3] - p[a * 3];
      const vy = p[c * 3 + 1] - p[a * 3 + 1];
      const vz = p[c * 3 + 2] - p[a * 3 + 2];
      const x = uy * vz - uz * vy;
      const y = uz * vx - ux * vz;
      const z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (!l) continue;
      for (const k of [a, b, c])
        if (!out[k * 4 + 3])
          out.set([(x / l) * 127, (y / l) * 127, (z / l) * 127, 1], k * 4);
    }
    for (const [k, n] of this.smooth) out.set(n, k * 4);
    return out;
  }
}

export type Ground = ((x: number, z: number) => number) & {
  /** Centre of the tile on the map, which keeps patterns seamless. */
  origin?: [number, number];
  /** The street below any raised deck. */
  bare?: (x: number, z: number) => number;
};

export function tileGround(
  heights: Float32Array,
  i: number,
  j: number,
  relief: Int8Array | null = null,
): Ground {
  const ox = (i % 4) * TILE + TILE / 2;
  const oz = (j % 4) * TILE + TILE / 2;
  const origin: [number, number] = [(i + 0.5) * TILE, (j + 0.5) * TILE];
  const [bx, bz] = [(i >> 2) * 4 * TILE, (j >> 2) * 4 * TILE];
  const bare = relief
    ? (x: number, z: number) =>
        heightAt(heights, x + ox, z + oz) +
        reliefAt(relief, x + ox, z + oz, bx, bz)
    : (x: number, z: number) => heightAt(heights, x + ox, z + oz);
  const near = decksNear(origin[0], origin[1], TILE);
  if (!near.length) return Object.assign(bare, { origin });
  const [cx, cz] = origin;
  const level = (x: number, z: number) => bare(x - cx, z - cz);
  return Object.assign(
    (x: number, z: number) => deckHeight(near, x + cx, z + cz, level),
    { origin, bare },
  );
}

export function ringArea(p: ArrayLike<number>, from: number, count: number) {
  let sum = 0;
  for (let i = 0, j = count - 1; i < count; j = i++)
    sum +=
      (p[(from + j) * 2] - p[(from + i) * 2]) *
      (p[(from + i) * 2 + 1] + p[(from + j) * 2 + 1]);
  return sum / 2;
}

export function inside(p: ArrayLike<number>, n: number, x: number, z: number) {
  let hit = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const zi = p[i * 2 + 1];
    const zj = p[j * 2 + 1];
    if (
      zi > z !== zj > z &&
      x < ((p[j * 2] - p[i * 2]) * (z - zi)) / (zj - zi) + p[i * 2]
    )
      hit = !hit;
  }
  return hit;
}

export const CANOPY = 6;
/** Colour codes for things on roofs, see facade.ts. */
export const PLANT = 42;
export const TANK = 43;
export const CONCRETE = 40;
export const VAULT = 45;
/** Clay roof tiles, painted metal, timber, and a soft flat colour. */
export const TILES = 46;
export const METAL = 47;
export const TIMBER = 48;
export const PLASTER = 49;
/** Sign band over a row of shops, and the lit ceiling of its canopy. */
export const BAND = 50;
export const SOFFIT = 51;

/** A box; `ca` and `sa` turn it. Half sizes w and d, full height h. */
export function box(
  mesh: Mesh,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  color: number[],
  seed: number,
  ca = 1,
  sa = 0,
) {
  const at = (u: number, v: number) => [
    x + u * ca - v * sa,
    z + v * ca + u * sa,
  ];
  const corners = [at(-w, -d), at(-w, d), at(w, d), at(w, -d)];
  for (let i = 0; i < 4; i++) {
    const [ax, az] = corners[i];
    const [bx, bz] = corners[(i + 1) % 4];
    const l = i % 2 ? w * 2 : d * 2;
    const p = mesh.vertex(ax, y, az, [0, 0, h, seed], color);
    mesh.vertex(bx, y, bz, [l, 0, h, seed], color);
    mesh.vertex(bx, y + h, bz, [l, h, h, seed], color);
    mesh.vertex(ax, y + h, az, [0, h, h, seed], color);
    mesh.quad(p, p + 1, p + 2, p + 3);
  }
  const p = mesh.count;
  const uv = [
    [0, 0],
    [0, d * 2],
    [w * 2, d * 2],
    [w * 2, 0],
  ];
  corners.forEach(([ax, az], i) => {
    mesh.vertex(ax, y + h, az, [...uv[i], h, seed], color);
  });
  mesh.quad(p, p + 1, p + 2, p + 3);
}

export interface Line {
  /** x, ground-relative height, z, flag, distance along. */
  p: number[][];
}

/** Add points where the terrain bends so ribbons hug the ground. */
export function drape(points: number[][], ground: Ground): number[][] {
  const out: number[][] = [points[0]];
  function bend(a: number[], b: number[], depth: number) {
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (depth > 6 || len < 5) return;
    const ha = ground(a[0], a[2]);
    const hb = ground(b[0], b[2]);
    let worst = 0;
    for (const t of [0.25, 0.5, 0.75])
      worst = Math.max(
        worst,
        Math.abs(
          ground(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t) -
            (ha + (hb - ha) * t),
        ),
      );
    if (worst < 0.05 && len < STEP * 2) return;
    const m = [
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      a[3] === b[3] ? a[3] : 0,
    ];
    bend(a, m, depth + 1);
    out.push(m);
    bend(m, b, depth + 1);
  }
  for (let i = 1; i < points.length; i++) {
    bend(points[i - 1], points[i], 0);
    out.push(points[i]);
  }
  return out;
}

/** Unit normals at every point, mitred at bends. */
export function offsets(p: number[][]) {
  return p.map((_, i) => {
    const a = p[Math.max(i - 1, 0)];
    const b = p[i];
    const c = p[Math.min(i + 1, p.length - 1)];
    let ux = b[0] - a[0];
    let uz = b[2] - a[2];
    let vx = c[0] - b[0];
    let vz = c[2] - b[2];
    const lu = Math.hypot(ux, uz);
    const lv = Math.hypot(vx, vz);
    if (lu < 1e-6) {
      ux = vx / (lv || 1);
      uz = vz / (lv || 1);
    } else {
      ux /= lu;
      uz /= lu;
    }
    if (lv < 1e-6) {
      vx = ux;
      vz = uz;
    } else {
      vx /= lv;
      vz /= lv;
    }
    let nx = -(uz + vz);
    let nz = ux + vx;
    const n = Math.hypot(nx, nz);
    if (n < 0.2) return [-uz, ux];
    nx /= n;
    nz /= n;
    const stretch = Math.min(1 / Math.max(nx * -uz + nz * ux, 0.45), 2);
    return [nx * stretch, nz * stretch];
  });
}
