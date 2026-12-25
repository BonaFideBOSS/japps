// Triangle buffers and small shape helpers shared by the tile builders.
import { deckHeight, decksNear } from "./decks";
import { heightAt, STEP, TILE } from "./grid";
import { reliefAt } from "./relief";

export { hash } from "./hash";

export interface MeshData {
  position: Float32Array;
  /** Two bytes each wherever they are enough, see `measure`. */
  index: Uint32Array | Uint16Array;
  /** Named extra attributes: [array, item size]. */
  extra: Record<
    string,
    [Float32Array | Uint8Array | Int8Array | Uint16Array, number]
  >;
  /** Middle and radius of a ball around it. */
  ball?: [number, number, number, number];
}

/**
 * Measures every mesh in a finished answer, which the page would do slower, and
 * writes its index in half the bytes if that is enough.
 */
export function measure(value: unknown) {
  if (!value || typeof value !== "object" || ArrayBuffer.isView(value)) return;
  if (Array.isArray(value) && typeof value[0] === "number") return;
  const mesh = value as MeshData;
  if (!(mesh.position instanceof Float32Array && mesh.extra && mesh.index)) {
    for (const part of Object.values(value)) measure(part);
    return;
  }
  mesh.ball = ballAround(mesh.position);
  // The largest number of two bytes means something else to graphics cards.
  if (mesh.position.length / 3 < 65536)
    mesh.index = new Uint16Array(mesh.index);
}

export function ballAround(p: Float32Array): NonNullable<MeshData["ball"]> {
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

/** Which of the 16 squares of 500 m of a tile a place lies in. */
export const squareOf = (x: number, z: number) => {
  const part = (v: number) => Math.min(Math.max(Math.floor(v / 500) + 2, 0), 3);
  return part(z) * 4 + part(x);
};

/**
 * Halve a mesh across its longer side until no piece has more than `most`
 * triangles, so that what lies out of view need not be drawn. Small things that
 * only show nearby are cut into the 16 `squares` of the tile first.
 */
export function split(
  mesh: MeshData | null,
  most: number,
  squares = false,
): MeshData[] {
  if (!mesh) return [];
  const { position, index } = mesh;
  if (!squares && index.length <= most * 3) return [mesh];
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
  if (!squares) halve(facesOf(index));
  else {
    const lists = Array.from({ length: 16 }, (): number[] => []);
    for (const t of facesOf(index))
      lists[squareOf(middle(t, 0) / 3, middle(t, 2) / 3)].push(t);
    for (const list of lists) if (list.length) halve(list);
  }
  return pieces;
}

/** Where the three numbers of every triangle start. */
const facesOf = (index: ArrayLike<number>) =>
  Array.from({ length: index.length / 3 }, (_, t) => t * 3);

/**
 * Joins corners that agree in every number. Strips cut along the creases of the
 * ground bring all of theirs twice. Each needs a multiple of four bytes.
 */
export function weld(mesh: MeshData | null): MeshData | null {
  if (!mesh) return null;
  const { position, extra } = mesh;
  const columns = [position, ...Object.values(extra).map(([data]) => data)];
  const count = position.length / 3;
  const words = columns.map(
    ({ buffer, byteOffset, byteLength }) =>
      new Uint32Array(buffer, byteOffset, byteLength / 4),
  );
  const sizes = words.map((list) => list.length / count);
  const same = (a: number, b: number) =>
    words.every((list, c) => {
      const size = sizes[c];
      for (let k = 0; k < size; k++)
        if (list[a * size + k] !== list[b * size + k]) return false;
      return true;
    });
  // Corners by a number made of all of theirs, plus one; 0 is a free place.
  const table = new Int32Array(2 ** Math.ceil(Math.log2(count * 2)));
  const first = new Uint32Array(count);
  for (let v = 0; v < count; v++) {
    let key = 0;
    for (let c = 0; c < words.length; c++)
      for (let k = v * sizes[c]; k < (v + 1) * sizes[c]; k++)
        key = Math.imul(key ^ words[c][k], 0x9e3779b1) ^ (key >>> 15);
    let at = key & (table.length - 1);
    while (table[at] && !same(table[at] - 1, v)) at = (at + 1) % table.length;
    if (!table[at]) table[at] = v + 1;
    first[v] = table[at] - 1;
  }
  const index = mesh.index.map((v) => first[v]);
  return cut({ ...mesh, index }, facesOf(index));
}

/** The part of a mesh that the given faces need. */
function cut({ position, index, extra }: MeshData, faces: number[]): MeshData {
  const place = new Int32Array(position.length / 3).fill(-1);
  const order = new Uint32Array(
    Math.min(faces.length * 3, position.length / 3),
  );
  let count = 0;
  const part = new Uint32Array(faces.length * 3);
  for (let k = 0; k < faces.length; k++)
    for (let c = 0; c < 3; c++) {
      const from = index[faces[k] + c];
      if (place[from] < 0) {
        place[from] = count;
        order[count++] = from;
      }
      part[k * 3 + c] = place[from];
    }
  const take = <T extends Float32Array | Uint8Array | Int8Array | Uint16Array>(
    data: T,
    size: number,
  ) => {
    const out = new (data.constructor as new (n: number) => T)(count * size);
    for (let to = 0; to < count; to++) {
      const from = order[to] * size;
      for (let c = 0; c < size; c++) out[to * size + c] = data[from + c];
    }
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

/** Numbers in a row that grows without being copied for every vertex. */
class Pile {
  data = new Float32Array(1024);
  n = 0;
  private grow() {
    const more = new Float32Array(this.data.length * 2);
    more.set(this.data);
    this.data = more;
  }
  push(values: number[]) {
    const k = values.length;
    while (this.n + k > this.data.length) this.grow();
    const { data, n } = this;
    for (let i = 0; i < k; i++) data[n + i] = values[i];
    this.n = n + k;
  }
  push3(x: number, y: number, z: number) {
    if (this.n + 3 > this.data.length) this.grow();
    const { data, n } = this;
    data[n] = x;
    data[n + 1] = y;
    data[n + 2] = z;
    this.n = n + 3;
  }
  get all() {
    return this.data.subarray(0, this.n);
  }
}

export class Mesh {
  private points = new Pile();
  private a = new Pile();
  private b = new Pile();
  index: number[] = [];
  /** Facade bytes given to every vertex while set, see facts.py. */
  look: number[] | null = null;
  private looks = new Pile();
  /** Wall layout given to every vertex while set, see layout.ts. */
  fit: number[] | null = null;
  private fits = new Pile();
  /** Hand-set normals (x, y, z in -127..127) where faces should look round. */
  smooth = new Map<number, [number, number, number]>();

  get count() {
    return this.points.n / 3;
  }
  vertex(x: number, y: number, z: number, a: number[], b: number[]) {
    this.points.push3(x, y, z);
    this.a.push(a);
    this.b.push(b);
    if (this.look) this.looks.push(this.look);
    if (this.fit) this.fits.push(this.fit);
    return this.points.n / 3 - 1;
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
      [nameA]: [this.a.all.slice(), sizeA],
    };
    if (nameB)
      extra[nameB] = [
        bytes ? new Uint8Array(this.b.all) : this.b.all.slice(),
        sizeB,
      ];
    if (nameA === "aWall") extra.normal = [this.normals(), 4];
    if (this.looks.n === this.count * 4)
      extra.aLook = [new Uint8Array(this.looks.all), 4];
    if (this.fits.n === this.count * 4)
      extra.aFit = [new Uint16Array(this.fits.all), 4];
    return {
      position: this.points.all.slice(),
      index: new Uint32Array(this.index),
      extra,
    };
  }
  /** One normal per vertex, from the first triangle that uses it. */
  private normals() {
    const p = this.points.data;
    const { index } = this;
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
      const l = Math.sqrt(x * x + y * y + z * z) / 127;
      if (!l) continue;
      for (let q = 0; q < 3; q++) {
        const k = index[i + q] * 4;
        if (out[k + 3]) continue;
        out[k] = x / l;
        out[k + 1] = y / l;
        out[k + 2] = z / l;
        out[k + 3] = 1;
      }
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
/** Flat interlocking tiles and shingles, laid in courses. */
export const FLAT_TILES = 52;
export const SHINGLES = 53;
/** Balusters, pierced panels and battlements, cut out by the shader. */
export const BALUSTERS = 54;
export const LATTICE = 55;
export const MERLONS = 56;
/** Beams with sky between them, sail cloth, and gates of cast ornament. */
export const SLATS = 57;
export const SAIL = 58;
export const ORNAMENT = 59;
/** Steel sheet with upright ribs, and rough stone blocks. */
export const SHEET = 60;
export const ASHLAR = 61;
/** Slim upright bars of railings. */
export const BARS = 62;
/** The bright glass of a garden lantern, and clipped hedges. */
export const LAMP = 63;
export const HEDGE = 64;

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
