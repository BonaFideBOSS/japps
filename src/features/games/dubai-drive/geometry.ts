// Turns decoded map tiles into triangle buffers. Runs inside the worker and
// has no dependency on the renderer, so it can be tested on its own.
import earcut from "earcut";
import { decodeLines, type Packed } from "./format";
import { BLOCK, heightAt, STEP, TILE } from "./grid";

export interface MeshData {
  position: Float32Array;
  index: Uint32Array;
  /** Named extra attributes: [array, item size]. */
  extra: Record<string, [Float32Array | Uint8Array | Int8Array, number]>;
}

export interface TileData {
  buildings: MeshData | null;
  roads: MeshData | null;
  structures: MeshData | null;
  lids: MeshData | null;
  /** Instances: x, y, z, rotation, scale per item, keyed by kind. */
  points: Record<number, Float32Array>;
  mosques: Float32Array;
  solar: Float32Array;
  /** x, y, z, kind, confidence for every named place. */
  labels: Float32Array;
  names: string[];
  streets: string[];
  /** x, z, dx, dz, street index: sampled along named streets. */
  streetPoints: Float32Array;
}

class Mesh {
  position: number[] = [];
  index: number[] = [];
  a: number[] = [];
  b: number[] = [];
  /** Hand-set normals (x, y, z in -127..127) where faces should look round. */
  smooth = new Map<number, [number, number, number]>();

  get count() {
    return this.position.length / 3;
  }
  vertex(x: number, y: number, z: number, a: number[], b: number[]) {
    this.position.push(x, y, z);
    for (const v of a) this.a.push(v);
    for (const v of b) this.b.push(v);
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

/** WebGL attributes hold four values, so the trims travel separately. */
function splitRoad(mesh: MeshData | null): MeshData | null {
  if (!mesh) return null;
  const [data] = mesh.extra.aRoad;
  const count = data.length / 5;
  const road = new Float32Array(count * 3);
  const trim = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    road.set(data.subarray(i * 5, i * 5 + 3), i * 3);
    trim.set(data.subarray(i * 5 + 3, i * 5 + 5), i * 2);
  }
  mesh.extra.aRoad = [road, 3];
  mesh.extra.aTrim = [trim, 2];
  return mesh;
}

export type Ground = (x: number, z: number) => number;

export function tileGround(heights: Float32Array, i: number, j: number) {
  const ox = (i % 4) * TILE + TILE / 2;
  const oz = (j % 4) * TILE + TILE / 2;
  return (x: number, z: number) => heightAt(heights, x + ox, z + oz);
}

function ringArea(p: ArrayLike<number>, from: number, count: number) {
  let sum = 0;
  for (let i = 0, j = count - 1; i < count; j = i++)
    sum +=
      (p[(from + j) * 2] - p[(from + i) * 2]) *
      (p[(from + i) * 2 + 1] + p[(from + j) * 2 + 1]);
  return sum / 2;
}

function inside(p: ArrayLike<number>, n: number, x: number, z: number) {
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

/** Repeatable pseudo-random number in [0, 1). */
export function hash(x: number, z: number) {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

const CANOPY = 6;
/** Colour codes for things on roofs, see facade.ts. */
const PLANT = 42;
const TANK = 43;
const CONCRETE = 40;
const VAULT = 45;

/** Corner points moved inwards by `d`, mitred but never far. */
function inset(p: number[], d: number) {
  const n = p.length / 2;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const [a, c] = [(i + n - 1) % n, (i + 1) % n];
    const [x, z] = [p[i * 2], p[i * 2 + 1]];
    let ax = x - p[a * 2];
    let az = z - p[a * 2 + 1];
    let bx = p[c * 2] - x;
    let bz = p[c * 2 + 1] - z;
    const la = Math.hypot(ax, az) || 1;
    const lb = Math.hypot(bx, bz) || 1;
    ax /= la;
    az /= la;
    bx /= lb;
    bz /= lb;
    // Outward is (-az, ax) for the winding used by walls below.
    let mx = -(az + bz);
    let mz = ax + bx;
    const l = Math.hypot(mx, mz) || 1;
    mx /= l;
    mz /= l;
    const k = Math.min(1 / Math.max(-mx * bz + mz * bx, 0.45), 2.2);
    out.push(x - mx * d * k, z - mz * d * k);
  }
  return out;
}

function buildings({ arrays }: Packed, ground: Ground) {
  const mesh = new Mesh();
  if (!arrays.b_n) return mesh;
  const { b_n, b_rings, b_z, b_s, b_c, b_r } = arrays;
  const xy = decodeLines(arrays.b_xy, b_n, 0.1);
  let ring = 0;
  let point = 0;
  for (let k = 0; k < b_rings.length; k++) {
    const first = point;
    const holes: number[] = [];
    let total = 0;
    for (let r = 0; r < b_rings[k]; r++) {
      if (r) holes.push(total);
      total += b_n[ring + r];
    }
    const outer = b_n[ring];
    let low = Infinity;
    let high = -Infinity;
    for (let i = 0; i < outer; i++) {
      const h = ground(xy[(first + i) * 2], xy[(first + i) * 2 + 1]);
      low = Math.min(low, h);
      high = Math.max(high, h);
    }
    const style = b_s[k];
    const height = b_z[k * 2 + 1] / 10;
    const base = b_z[k * 2] / 10;
    const seed = Math.floor(hash(xy[first * 2] + k, xy[first * 2 + 1]) * 255);
    const top = Math.min(high, low + 6) + height;
    const bottom = base > 0 ? low + base : low - 1.5;
    const wall = [b_c[k * 3], b_c[k * 3 + 1], b_c[k * 3 + 2], style];
    const roof = [b_r[k * 3], b_r[k * 3 + 1], b_r[k * 3 + 2], style + 128];
    const flat = xy.subarray(first * 2, (first + total) * 2);
    // Copings and plant rooms of glass towers are metal or render, not glass.
    const trim =
      style === 2
        ? hash(seed, 3) < 0.5
          ? [196, 194, 188, CONCRETE]
          : [122, 124, 126, CONCRETE]
        : [wall[0], wall[1], wall[2], CONCRETE];
    const canopy = style === CANOPY;
    const area = Math.abs(ringArea(xy, first, outer));
    const solid = !canopy && height - base > 2.6 && area > 45;
    // Flat roofs hide behind a parapet; towers end in a taller screen.
    const parapet =
      !solid || style === 4 || style === 8 || style === 11
        ? 0
        : height > 70
          ? 2.4 + hash(seed, 5) * 4.2
          : height > 14
            ? 1.4
            : style === 3
              ? 0.7
              : 1;

    // Walls. Canopies only show the edge of their roof.
    let start = first;
    for (let r = 0; r < b_rings[k]; r++) {
      const n = b_n[ring + r];
      const forward = ringArea(xy, start, n) < 0 === (r === 0);
      const loop: number[] = [];
      for (let i = 0; i < n; i++) {
        const a = start + (forward ? i : n - 1 - i);
        const c = loop.length;
        // Doubled points would give zero-length walls.
        if (
          c &&
          Math.hypot(xy[a * 2] - loop[c - 2], xy[a * 2 + 1] - loop[c - 1]) <
            0.05
        )
          continue;
        loop.push(xy[a * 2], xy[a * 2 + 1]);
      }
      start += n;
      const m = loop.length / 2;
      if (m < 3) continue;
      const from = canopy ? top - 0.6 : bottom;
      const v0 = from - low;
      const v1 = top + parapet - low;
      const nx: number[] = [];
      const nz: number[] = [];
      const len: number[] = [];
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % m;
        const dx = loop[j * 2] - loop[i * 2];
        const dz = loop[j * 2 + 1] - loop[i * 2 + 1];
        const l = Math.hypot(dx, dz) || 1;
        nx.push(-dz / l);
        nz.push(dx / l);
        len.push(l);
      }
      // Neighbouring short walls on a curve share their normal.
      const round = (i: number, j: number): [number, number, number] => {
        const bend = nx[i] * nx[j] + nz[i] * nz[j];
        if (bend < 0.86 || len[i] > 16 || len[j] > 16)
          return [nx[i] * 127, 0, nz[i] * 127];
        const x = nx[i] + nx[j];
        const z = nz[i] + nz[j];
        const l = Math.hypot(x, z) || 1;
        return [(x / l) * 127, 0, (z / l) * 127];
      };
      const lip = parapet
        ? inset(
            loop,
            height > 14 ? Math.min(0.45, Math.sqrt(area) * 0.02) : 0.22,
          )
        : loop;
      let u = seed * 3.7;
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % m;
        const [ax, az] = [loop[i * 2], loop[i * 2 + 1]];
        const [bx, bz] = [loop[j * 2], loop[j * 2 + 1]];
        const y = top + parapet;
        const p = mesh.vertex(ax, from, az, [u, v0, height, seed], wall);
        mesh.vertex(bx, from, bz, [u + len[i], v0, height, seed], wall);
        mesh.vertex(bx, y, bz, [u + len[i], v1, height, seed], wall);
        mesh.vertex(ax, y, az, [u, v1, height, seed], wall);
        mesh.quad(p, p + 1, p + 2, p + 3);
        const na = round(i, (i + m - 1) % m);
        const nb = round(i, j);
        mesh.smooth.set(p, na);
        mesh.smooth.set(p + 1, nb);
        mesh.smooth.set(p + 2, nb);
        mesh.smooth.set(p + 3, na);
        u += len[i];
        if (!parapet) continue;
        // Coping and the inside face of the parapet.
        const tone = trim;
        const [cx, cz] = [lip[i * 2], lip[i * 2 + 1]];
        const [dx, dz] = [lip[j * 2], lip[j * 2 + 1]];
        const q = mesh.vertex(ax, y, az, [0, 9, 1, seed], tone);
        mesh.vertex(bx, y, bz, [0, 9, 1, seed], tone);
        mesh.vertex(dx, y, dz, [0, 9, 1, seed], tone);
        mesh.vertex(cx, y, cz, [0, 9, 1, seed], tone);
        mesh.quad(q, q + 1, q + 2, q + 3);
        const s = mesh.vertex(dx, top, dz, [0, 9, 1, seed], tone);
        mesh.vertex(cx, top, cz, [0, 9, 1, seed], tone);
        mesh.vertex(cx, y, cz, [0, 9, 1, seed], tone);
        mesh.vertex(dx, y, dz, [0, 9, 1, seed], tone);
        mesh.quad(s, s + 1, s + 2, s + 3);
      }
    }

    // Roof coordinates follow the longest wall, so panels line up with it.
    let longest = 0;
    let turn = 0;
    for (let i = 0; i < outer; i++) {
      const j = (i + 1) % outer;
      const dx = flat[j * 2] - flat[i * 2];
      const dz = flat[j * 2 + 1] - flat[i * 2 + 1];
      const l = Math.hypot(dx, dz);
      if (l > longest) {
        longest = l;
        turn = Math.atan2(dz, dx);
      }
    }
    const ca = Math.cos(turn);
    const sa = Math.sin(turn);
    const triangles = earcut(flat, holes.length ? holes : null);
    const p = mesh.count;
    for (let i = 0; i < total; i++) {
      const [x, z] = [flat[i * 2], flat[i * 2 + 1]];
      mesh.vertex(
        x,
        top,
        z,
        [x * ca + z * sa, z * ca - x * sa, height, seed],
        roof,
      );
    }
    for (let i = 0; i < triangles.length; i += 3) {
      const [a, b, c] = [triangles[i], triangles[i + 1], triangles[i + 2]];
      const cross =
        (flat[b * 2] - flat[a * 2]) * (flat[c * 2 + 1] - flat[a * 2 + 1]) -
        (flat[b * 2 + 1] - flat[a * 2 + 1]) * (flat[c * 2] - flat[a * 2]);
      // Face up, whichever way the ring was wound.
      if (cross > 0) mesh.index.push(p + a, p + c, p + b);
      else mesh.index.push(p + a, p + b, p + c);
      if (canopy || base > 2) {
        const y = canopy ? top - 0.6 : bottom;
        const q = mesh.count;
        for (const i of [a, b, c])
          mesh.vertex(
            flat[i * 2],
            y,
            flat[i * 2 + 1],
            [0, 0, height, seed],
            roof,
          );
        if (cross > 0) mesh.index.push(q, q + 1, q + 2);
        else mesh.index.push(q, q + 2, q + 1);
      }
    }
    if (solid && style !== 4 && style !== 8 && style !== 11 && style !== 12)
      roofscape(mesh, flat, outer, area, turn, top, height, style, seed, trim);
    ring += b_rings[k];
    point += total;
  }
  return mesh;
}

/** Plant rooms, lift shafts, chillers, tanks and ducts. */
function roofscape(
  mesh: Mesh,
  flat: ArrayLike<number>,
  outer: number,
  area: number,
  turn: number,
  top: number,
  height: number,
  style: number,
  seed: number,
  stone: number[],
) {
  if (area < 60) return;
  const ca = Math.cos(turn);
  const sa = Math.sin(turn);
  const taken: number[][] = [];
  let x0 = Infinity;
  let x1 = -Infinity;
  let z0 = Infinity;
  let z1 = -Infinity;
  for (let i = 0; i < outer; i++) {
    const u = flat[i * 2] * ca + flat[i * 2 + 1] * sa;
    const v = flat[i * 2 + 1] * ca - flat[i * 2] * sa;
    x0 = Math.min(x0, u);
    x1 = Math.max(x1, u);
    z0 = Math.min(z0, v);
    z1 = Math.max(z1, v);
  }
  /** Place a box at roof coordinates if it stands fully on the roof. */
  const place = (
    u: number,
    v: number,
    w: number,
    d: number,
    h: number,
    color: number[],
    lift = 0,
    margin = 0.7,
    draw?: (x: number, z: number) => void,
  ) => {
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
      [0, 0],
    ]) {
      const s = u + a * (w + margin);
      const t = v + b * (d + margin);
      if (!inside(flat, outer, s * ca - t * sa, t * ca + s * sa)) return false;
    }
    if (!lift)
      for (const [a, b, c, e] of taken)
        if (Math.abs(a - u) < c + w + 0.3 && Math.abs(b - v) < e + d + 0.3)
          return false;
    taken.push([u, v, w, d]);
    if (draw) {
      draw(u * ca - v * sa, v * ca + u * sa);
      return true;
    }
    box(
      mesh,
      u * ca - v * sa,
      top + lift,
      v * ca + u * sa,
      w,
      d,
      h,
      color,
      seed,
      ca,
      sa,
    );
    return true;
  };
  const r = (n: number) => hash(seed + n * 3.1, area + n);
  const cu = (x0 + x1) / 2;
  const cv = (z0 + z1) / 2;
  const [lu, lv] = [(x1 - x0) / 2, (z1 - z0) / 2];
  const plant = [178, 176, 170, PLANT];
  const steel = [150, 152, 152, PLANT];

  if (style === 15) {
    mallRoof(
      mesh,
      (u, v, w, d, h, color, draw) => place(u, v, w, d, h, color, 0, 4, draw),
      (n) => [x0 + lu * 2 * r(n), z0 + lv * 2 * r(n + 0.5)],
      r,
      area,
      top,
      seed,
      [ca, sa],
      stone,
      steel,
    );
    return;
  }
  if (height > 45 && area > 250) {
    // Towers: a plant room set back from the edge, often in two steps.
    const w = lu * (0.4 + r(1) * 0.2);
    const d = lv * (0.4 + r(2) * 0.2);
    const h = 4.5 + r(3) * 5;
    const skin = r(4) < 0.5 ? stone : steel;
    if (
      place(cu, cv, w, d, h, skin) ||
      place(cu, cv, w * 0.6, d * 0.6, h, skin)
    ) {
      if (r(5) < 0.6)
        place(cu, cv, w * 0.42, d * 0.5, h + 3 + r(6) * 3, steel, 0.01);
      if (height > 150 && r(7) < 0.35) {
        const [px, pz] = [cu * ca - cv * sa, cv * ca + cu * sa];
        box(mesh, px, top + h, pz, 0.28, 0.28, 14 + r(8) * 16, steel, seed);
      }
    }
  } else if (style !== 3 && height > 5.5) {
    // The stair up to every flat roof.
    for (let i = 0; i < 6; i++) {
      const u = cu + (r(i + 10) - 0.5) * lu * 1.3;
      const v = cv + (r(i + 20) - 0.5) * lv * 1.3;
      if (place(u, v, 1.7, 2.2, 2.7, stone)) break;
    }
  }
  if (style === 3 && r(9) < 0.5) return;
  // Chillers stand in rows; one row for about every 400 m² of roof.
  const big = height > 25 || area > 1500;
  const rows = Math.min(16, Math.ceil(area / (big ? 420 : 220)));
  for (let i = 0; i < rows; i++) {
    const u = x0 + lu * 2 * r(i + 30);
    const v = z0 + lv * 2 * r(i + 60);
    const [w, d, h] = big
      ? [1.3 + r(i + 90) * 1.6, 1.1, 1.7 + r(i + 95) * 0.7]
      : [0.55, 0.42, 0.95];
    const units = 1 + Math.floor(r(i + 120) * (big ? 5 : 4));
    const along = r(i + 150) < 0.5;
    for (let n = 0; n < units; n++)
      place(
        u + (along ? n * (w * 2 + 0.5) : 0),
        v + (along ? 0 : n * (d * 2 + 0.5)),
        w,
        d,
        h,
        plant,
      );
    if (big && r(i + 170) < 0.5)
      place(u, v + d + 2.2, 4 + r(i + 180) * 6, 0.45, 0.8, steel);
  }
  // Water tanks on villas and low blocks.
  if (height < 25 && style < 2)
    for (let i = 0; i < 3; i++)
      if (
        place(
          x0 + lu * 2 * r(i + 200),
          z0 + lv * 2 * r(i + 210),
          0.8,
          0.8,
          1.7,
          [214, 208, 194, TANK],
        )
      )
        break;
}

/**
 * Roofs the size of a district: glazed vaults over the main galleries, round
 * atrium drums and ranks of plant, all kept inside the walls.
 */
function mallRoof(
  mesh: Mesh,
  place: (
    u: number,
    v: number,
    w: number,
    d: number,
    h: number,
    color: number[],
    draw?: (x: number, z: number) => void,
  ) => boolean,
  spot: (n: number) => [number, number],
  r: (n: number) => number,
  area: number,
  top: number,
  seed: number,
  [ca, sa]: [number, number],
  stone: number[],
  steel: number[],
) {
  const scale = Math.min(area / 250000, 1);
  const cream = [226, 218, 202, CONCRETE];
  for (let i = 0; i < 60 * scale + 3; i++) {
    const radius = i % 5 ? 11 + r(i + 300) * 5 : 26;
    place(...spot(i + 310), radius, radius, 6, stone, (x, z) => {
      drum(mesh, x, top, z, radius, 5.5, cream, seed);
      drum(mesh, x, top + 5.5, z, radius * 0.72, 2, steel, seed, true);
    });
    if (i > 4) i += 4;
  }
  for (let i = 0; i < 90 * scale + 4; i++) {
    const long = 28 + r(i + 400) * 46;
    const half = 6 + r(i + 500) * 6;
    const across = r(i + 600) < 0.4;
    place(
      ...spot(i + 700),
      across ? half : long,
      across ? long : half,
      6,
      stone,
      (x, z) =>
        vault(mesh, x, top, z, long, half, across ? [-sa, ca] : [ca, sa], seed),
    );
  }
  for (let i = 0; i < 700 * scale + 12; i++)
    place(
      ...spot(i + 1000),
      2 + r(i + 1800) * 9,
      1.6 + r(i + 2600) * 3.5,
      1.8 + r(i + 3400) * 2.6,
      r(i + 4200) < 0.3 ? stone : steel,
    );
}

/** A round upstand; `glazed` closes it with a shallow glass cone. */
function drum(
  mesh: Mesh,
  x: number,
  y: number,
  z: number,
  radius: number,
  h: number,
  color: number[],
  seed: number,
  glazed = false,
) {
  const n = 28;
  const cap = [170, 182, 188, glazed ? VAULT : CONCRETE];
  const tip = mesh.vertex(
    x,
    y + h + (glazed ? 2.5 : 0),
    z,
    [0, 0, h, seed],
    cap,
  );
  for (let i = 0; i < n; i++) {
    const [a, b] = [(-i / n) * Math.PI * 2, (-(i + 1) / n) * Math.PI * 2];
    const [ax, az] = [Math.cos(a), Math.sin(a)];
    const [bx, bz] = [Math.cos(b), Math.sin(b)];
    const u = (i / n) * Math.PI * 2 * radius;
    const l = ((Math.PI * 2) / n) * radius;
    const p = mesh.vertex(
      x + ax * radius,
      y,
      z + az * radius,
      [u, 0, h, seed],
      color,
    );
    mesh.vertex(
      x + bx * radius,
      y,
      z + bz * radius,
      [u + l, 0, h, seed],
      color,
    );
    mesh.vertex(
      x + bx * radius,
      y + h,
      z + bz * radius,
      [u + l, h, h, seed],
      color,
    );
    mesh.vertex(
      x + ax * radius,
      y + h,
      z + az * radius,
      [u, h, h, seed],
      color,
    );
    mesh.quad(p, p + 1, p + 2, p + 3);
    mesh.smooth.set(p, [ax * 127, 0, az * 127]);
    mesh.smooth.set(p + 1, [bx * 127, 0, bz * 127]);
    mesh.smooth.set(p + 2, [bx * 127, 0, bz * 127]);
    mesh.smooth.set(p + 3, [ax * 127, 0, az * 127]);
    const q = mesh.vertex(
      x + ax * radius,
      y + h,
      z + az * radius,
      [u, radius, h, seed],
      cap,
    );
    mesh.vertex(
      x + bx * radius,
      y + h,
      z + bz * radius,
      [u + l, radius, h, seed],
      cap,
    );
    mesh.index.push(q, q + 1, tip);
  }
}

/** Barrel vault along `axis`; half length `long`, half width `half`. */
function vault(
  mesh: Mesh,
  x: number,
  y: number,
  z: number,
  long: number,
  half: number,
  axis: number[],
  seed: number,
) {
  const n = 8;
  const color = [206, 210, 210, VAULT];
  const [ax, az] = axis;
  const rise = half * 0.62;
  const ends: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI;
    ends.push([-Math.cos(t) * half, Math.sin(t) * rise]);
  }
  const at = (s: number, [o, h]: number[]) => [
    x + ax * s - az * o,
    y + h,
    z + az * s + ax * o,
  ];
  for (let i = 0; i < n; i++) {
    const v0 = (i / n) * half * 2.4;
    const v1 = ((i + 1) / n) * half * 2.4;
    const put = (s: number, k: number, v: number) => {
      const [px, py, pz] = at(s, ends[k]);
      const p = mesh.vertex(px, py, pz, [s + long, v, 9, seed], color);
      const t = (k / n) * Math.PI;
      const side = -Math.cos(t) * 100;
      mesh.smooth.set(p, [-az * side, Math.sin(t) * 120, ax * side]);
      return p;
    };
    const p = put(long, i, v0);
    put(-long, i, v0);
    put(-long, i + 1, v1);
    put(long, i + 1, v1);
    mesh.index.push(p, p + 2, p + 1, p, p + 3, p + 2);
    for (const s of [long, -long]) {
      const [a, b, c] = [at(s, ends[i]), at(s, ends[i + 1]), at(s, [0, 0])];
      const q = mesh.count;
      for (const e of [a, b, c])
        mesh.vertex(e[0], e[1], e[2], [0, e[1] - y, 9, seed], color);
      if (s > 0) mesh.index.push(q, q + 1, q + 2);
      else mesh.index.push(q, q + 2, q + 1);
    }
  }
}

/** One storey-high ring of a hand-made tower: height and corner points. */
export interface Ring {
  y: number | ((x: number, z: number) => number);
  p: [number, number][];
}

/** Skin a stack of rings with the shared building shader, in local metres. */
export function loft(
  rings: Ring[],
  color: number[],
  roof: number[],
  seed: number,
): MeshData {
  const mesh = new Mesh();
  const height = (r: Ring, [x, z]: [number, number]) =>
    typeof r.y === "number" ? r.y : r.y(x, z);
  const H = Math.max(...rings.flatMap((r) => r.p.map((q) => height(r, q))));
  for (let k = 1; k < rings.length; k++) {
    const [low, high] = [rings[k - 1], rings[k]];
    const n = low.p.length;
    let u = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const l = Math.hypot(
        rings[0].p[j][0] - rings[0].p[i][0],
        rings[0].p[j][1] - rings[0].p[i][1],
      );
      const p = mesh.count;
      for (const [r, q, s] of [
        [low, i, u],
        [low, j, u + l],
        [high, j, u + l],
        [high, i, u],
      ] as [Ring, number, number][]) {
        const y = height(r, r.p[q]);
        const v = mesh.vertex(r.p[q][0], y, r.p[q][1], [s, y, H, seed], color);
        const [a, c] = [r.p[(q + n - 1) % n], r.p[(q + 1) % n]];
        const b = r.p[q];
        const e = [b[0] - a[0], b[1] - a[1], c[0] - b[0], c[1] - b[1]];
        const la = Math.hypot(e[0], e[1]) || 1;
        const lb = Math.hypot(e[2], e[3]) || 1;
        if ((e[0] * e[2] + e[1] * e[3]) / la / lb < 0.8) continue;
        const x = -(e[1] / la + e[3] / lb);
        const z = e[0] / la + e[2] / lb;
        const m = Math.hypot(x, z) || 1;
        mesh.smooth.set(v, [(x / m) * 127, 0, (z / m) * 127]);
      }
      mesh.quad(p, p + 1, p + 2, p + 3);
      u += l;
    }
  }
  const last = rings[rings.length - 1];
  const flat = last.p.flat();
  const p = mesh.count;
  for (const q of last.p)
    mesh.vertex(q[0], height(last, q) - 0.4, q[1], [q[0], q[1], H, seed], roof);
  const t = earcut(flat);
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
    const cross =
      (flat[b * 2] - flat[a * 2]) * (flat[c * 2 + 1] - flat[a * 2 + 1]) -
      (flat[b * 2 + 1] - flat[a * 2 + 1]) * (flat[c * 2] - flat[a * 2]);
    if (cross > 0) mesh.index.push(p + a, p + c, p + b);
    else mesh.index.push(p + a, p + b, p + c);
  }
  return mesh.build("aWall", 4, "aColor") as MeshData;
}

/** A box; `ca` and `sa` turn it. Half sizes w and d, full height h. */
function box(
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

const rank = (kind: number) =>
  kind >= 20 ? 0.35 : 0.08 + (13 - Math.min(kind, 13)) * 0.012;

const DECK = 1.1;

function roads(
  { arrays, meta }: Packed,
  ground: Ground,
): {
  surface: Mesh;
  solid: Mesh;
  lid: Mesh;
  lamps: number[];
  streets: number[];
} {
  const surface = new Mesh();
  const solid = new Mesh();
  const lid = new Mesh();
  const lamps: number[] = [];
  const streets: number[] = [];
  if (!arrays.r_n) return { surface, solid, lid, lamps, streets };
  const { r_n, r_z, r_f, r_a, r_name } = arrays;
  const streetNames = meta.streets as string[];
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  const concrete = [186, 180, 168, 40];
  let at = 0;
  for (let k = 0; k < r_n.length; k++) {
    const kind = r_a[k * 6];
    const flag = r_a[k * 6 + 1];
    const w0 = r_a[k * 6 + 2] / 16;
    const w1 = r_a[k * 6 + 3] / 16;
    const trim0 = r_a[k * 6 + 4] / 4;
    const trim1 = r_a[k * 6 + 5] / 4;
    let line: number[][] = [];
    for (let i = 0; i < r_n[k]; i++, at++)
      line.push([xy[at * 2], r_z[at] / 10, xy[at * 2 + 1], r_f[at]]);
    line = drape(line, ground);
    const n = offsets(line);
    const lift = rank(kind);
    const along = [0];
    for (let i = 1; i < line.length; i++)
      along.push(
        along[i - 1] +
          Math.hypot(line[i][0] - line[i - 1][0], line[i][2] - line[i - 1][2]),
      );
    const total = along[along.length - 1];
    if (total < 0.05) continue;
    const code = [kind, flag, 0, 0];
    const left: number[] = [];
    // Ribbon edges sit on the terrain individually; raised decks stay level.
    const edge = line.map((p, i) => {
      const w = w0 + ((w1 - w0) * along[i]) / total;
      const lx = p[0] + n[i][0] * w;
      const lz = p[2] + n[i][1] * w;
      const rx = p[0] - n[i][0] * w;
      const rz = p[2] - n[i][1] * w;
      const mid = ground(p[0], p[2]);
      const free = Math.min(Math.abs(p[1]) / 2, 1);
      const ly = ground(lx, lz) * (1 - free) + mid * free + p[1] + lift;
      const ry = ground(rx, rz) * (1 - free) + mid * free + p[1] + lift;
      return { lx, ly, lz, rx, ry, rz, w, mid };
    });
    for (let i = 0; i < line.length; i++) {
      const e = edge[i];
      const s = along[i];
      const data = [s - trim0, total - trim1 - s];
      left.push(
        surface.vertex(e.lx, e.ly, e.lz, [-e.w, s, e.w, ...data], code),
      );
      surface.vertex(e.rx, e.ry, e.rz, [e.w, s, e.w, ...data], code);
      if (i) {
        const a = left[i - 1];
        const b = left[i];
        surface.index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    // Round ends hide the notches where roads meet.
    if (kind <= 9 && w0 > 1.2)
      for (const end of [0, line.length - 1]) {
        const e = edge[end];
        const p = line[end];
        const q = line[end ? end - 1 : 1];
        const base = Math.atan2(p[2] - q[2], p[0] - q[0]);
        const c = surface.vertex(
          p[0],
          (e.ly + e.ry) / 2 - 0.004,
          p[2],
          [0, 0, e.w, -1, -1],
          code,
        );
        for (let s = 0; s <= 6; s++) {
          const a = base - Math.PI / 2 + (s * Math.PI) / 6;
          const x = p[0] + Math.cos(a) * e.w * 0.98;
          const z = p[2] + Math.sin(a) * e.w * 0.98;
          const free = Math.min(Math.abs(p[1]) / 2, 1);
          surface.vertex(
            x,
            ground(x, z) * (1 - free) + e.mid * free + p[1] + lift - 0.004,
            z,
            [0, 0, e.w, -1, -1],
            code,
          );
          if (s) surface.index.push(c, c + s + 1, c + s);
        }
      }

    // Decks, ramp walls, parapets, pillars and tunnels.
    let nextPillar = 14;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1];
      const b = line[i];
      const ea = edge[i - 1];
      const eb = edge[i];
      const peak = Math.max(a[1], b[1]);
      const dip = Math.min(a[1], b[1]);
      if (peak > 0.25) {
        const bridge = (a[3] & 1 && b[3] & 1) || (dip > 5.2 && kind < 20);
        const foot = (e: typeof ea, side: "l" | "r", y: number) =>
          bridge ? y - DECK : ground(e[`${side}x`], e[`${side}z`]) - 0.4;
        for (const side of ["l", "r"] as const) {
          const [p, q] = side === "l" ? [ea, eb] : [eb, ea];
          const yp = p[`${side}y`] - 0.02;
          const yq = q[`${side}y`] - 0.02;
          const rail =
            bridge &&
            kind <= 12 &&
            dip > 2 &&
            along[i - 1] > trim0 + 5 &&
            along[i] < total - trim1 - 5
              ? 0.95
              : 0;
          const v = solid.vertex(
            p[`${side}x`],
            foot(p, side, yp),
            p[`${side}z`],
            [0, 0, 1, 0],
            concrete,
          );
          solid.vertex(
            q[`${side}x`],
            foot(q, side, yq),
            q[`${side}z`],
            [0, 0, 1, 0],
            concrete,
          );
          solid.vertex(
            q[`${side}x`],
            yq + rail,
            q[`${side}z`],
            [0, 0, 1, 0],
            concrete,
          );
          solid.vertex(
            p[`${side}x`],
            yp + rail,
            p[`${side}z`],
            [0, 0, 1, 0],
            concrete,
          );
          solid.quad(v, v + 1, v + 2, v + 3);
          if (rail) solid.quad(v + 1, v, v + 3, v + 2);
        }
        if (bridge) {
          const v = solid.vertex(
            ea.lx,
            ea.ly - DECK,
            ea.lz,
            [0, 0, 1, 0],
            concrete,
          );
          solid.vertex(ea.rx, ea.ry - DECK, ea.rz, [0, 0, 1, 0], concrete);
          solid.vertex(eb.rx, eb.ry - DECK, eb.rz, [0, 0, 1, 0], concrete);
          solid.vertex(eb.lx, eb.ly - DECK, eb.lz, [0, 0, 1, 0], concrete);
          solid.quad(v, v + 1, v + 2, v + 3);
        }
        while (nextPillar < along[i]) {
          if (nextPillar >= along[i - 1] && bridge) {
            const t =
              (nextPillar - along[i - 1]) / (along[i] - along[i - 1] || 1);
            const x = a[0] + (b[0] - a[0]) * t;
            const z = a[2] + (b[2] - a[2]) * t;
            const h = a[1] + (b[1] - a[1]) * t;
            const g = ground(x, z);
            if (h > 3.4) {
              const r = kind >= 20 ? 0.9 : Math.min(ea.w * 0.32, 1.3);
              box(solid, x, g - 1, z, r, r, h + 1 - DECK + 0.1, concrete, 0);
            }
          }
          nextPillar += 30;
        }
      } else {
        while (nextPillar < along[i]) nextPillar += 30;
      }
      if (dip < -0.05) {
        const covered = (a[3] & 2 && b[3] & 2) || 0;
        const white = [206, 202, 192, 40];
        for (const side of ["l", "r"] as const) {
          const [p, q] = side === "l" ? [eb, ea] : [ea, eb];
          const top = (e: typeof ea) =>
            covered
              ? e[`${side}y`] + 5.2
              : ground(e[`${side}x`], e[`${side}z`]) + 0.5;
          const v = solid.vertex(
            p[`${side}x`],
            p[`${side}y`] - 0.1,
            p[`${side}z`],
            [0, 0, 1, 0],
            white,
          );
          solid.vertex(
            q[`${side}x`],
            q[`${side}y`] - 0.1,
            q[`${side}z`],
            [0, 0, 1, 0],
            white,
          );
          solid.vertex(
            q[`${side}x`],
            top(q),
            q[`${side}z`],
            [0, 0, 1, 0],
            white,
          );
          solid.vertex(
            p[`${side}x`],
            top(p),
            p[`${side}z`],
            [0, 0, 1, 0],
            white,
          );
          solid.quad(v, v + 1, v + 2, v + 3);
          // The outside face stops you seeing through the trench wall.
          solid.quad(v + 1, v, v + 3, v + 2);
        }
        if (covered) {
          const v = solid.vertex(
            ea.lx,
            ea.ly + 5.2,
            ea.lz,
            [0, 0, 1, 0],
            white,
          );
          solid.vertex(ea.rx, ea.ry + 5.2, ea.rz, [0, 0, 1, 0], white);
          solid.vertex(eb.rx, eb.ry + 5.2, eb.rz, [0, 0, 1, 0], white);
          solid.vertex(eb.lx, eb.ly + 5.2, eb.lz, [0, 0, 1, 0], white);
          solid.quad(v, v + 1, v + 2, v + 3);
        } else {
          // A lid marks where the terrain must be left open.
          const v = lid.vertex(
            ea.lx,
            ground(ea.lx, ea.lz) + 0.04,
            ea.lz,
            [0],
            [],
          );
          lid.vertex(ea.rx, ground(ea.rx, ea.rz) + 0.04, ea.rz, [0], []);
          lid.vertex(eb.rx, ground(eb.rx, eb.rz) + 0.04, eb.rz, [0], []);
          lid.vertex(eb.lx, ground(eb.lx, eb.lz) + 0.04, eb.lz, [0], []);
          lid.quad(v, v + 3, v + 2, v + 1);
        }
      }
    }

    // Street lights line the main roads.
    if (kind <= 3 && !(flag & 2) && w0 > 3) {
      for (let s = 20; s < total; s += 42) {
        let i = 1;
        while (i < line.length - 1 && along[i] < s) i++;
        const t = (s - along[i - 1]) / (along[i] - along[i - 1] || 1);
        const [a, b] = [line[i - 1], line[i]];
        if (a[1] < -0.1 || b[1] < -0.1) continue;
        const e = edge[i];
        const x = a[0] + (b[0] - a[0]) * t + n[i][0] * -(e.w + 0.7);
        const z = a[2] + (b[2] - a[2]) * t + n[i][1] * -(e.w + 0.7);
        lamps.push(
          x,
          ground(x, z) + a[1] + (b[1] - a[1]) * t,
          z,
          Math.atan2(n[i][0], n[i][1]),
          1,
        );
      }
    }
    if (kind <= 9 && streetNames[r_name[k]]) {
      for (let s = Math.min(total / 2, 60); s < total; s += 120) {
        let i = 1;
        while (i < line.length - 1 && along[i] < s) i++;
        const t = (s - along[i - 1]) / (along[i] - along[i - 1] || 1);
        const [a, b] = [line[i - 1], line[i]];
        streets.push(
          a[0] + (b[0] - a[0]) * t,
          a[2] + (b[2] - a[2]) * t,
          kind,
          r_name[k],
        );
      }
    }
  }
  return { surface, solid, lid, lamps, streets };
}

/** Walls, fences, hedges, barriers, piers and power lines. */
function lines({ arrays }: Packed, ground: Ground, solid: Mesh) {
  if (!arrays.l_n) return;
  const { l_n, l_k } = arrays;
  const xy = decodeLines(arrays.l_xy, l_n, 0.1);
  const looks: Record<number, [number, number, number[]]> = {
    0: [2.3, 0.14, [226, 213, 190, 40]],
    1: [2, 0.05, [150, 150, 146, 41]],
    2: [1.5, 0.45, [84, 112, 58, 40]],
    3: [0, 0.12, [60, 60, 62, 40]],
    4: [0.95, 0.25, [196, 192, 184, 40]],
    5: [1.1, 1.6, [172, 148, 118, 40]],
  };
  let at = 0;
  for (let k = 0; k < l_n.length; k++) {
    const kind = l_k[k];
    const [height, half, color] = looks[kind];
    let line: number[][] = [];
    for (let i = 0; i < l_n[k]; i++, at++)
      line.push([xy[at * 2], 0, xy[at * 2 + 1], 0]);
    if (kind === 3) {
      // Conductors sag between pylons.
      const sag: number[][] = [];
      for (let i = 1; i < line.length; i++)
        for (let s = 0; s < 8; s++) {
          const t = s / 8;
          sag.push([
            line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t,
            -Math.min(
              Math.hypot(
                line[i][0] - line[i - 1][0],
                line[i][2] - line[i - 1][2],
              ) * 0.1,
              9,
            ) *
              t *
              (1 - t),
            line[i - 1][2] + (line[i][2] - line[i - 1][2]) * t,
            0,
          ]);
        }
      sag.push(line[line.length - 1]);
      const n = offsets(sag);
      for (const [side, y] of [
        [-6, 27],
        [6, 27],
        [-4.5, 33],
        [4.5, 33],
      ])
        for (let i = 1; i < sag.length; i++) {
          const v = solid.count;
          for (const [q, m, up] of [
            [sag[i - 1], n[i - 1], 0],
            [sag[i], n[i], 0],
            [sag[i], n[i], half],
            [sag[i - 1], n[i - 1], half],
          ] as [number[], number[], number][])
            solid.vertex(
              q[0] + m[0] * side,
              ground(q[0], q[2]) + y + q[1] * 4 + up,
              q[2] + m[1] * side,
              [0, 0, 1, 0],
              color,
            );
          solid.quad(v, v + 1, v + 2, v + 3);
          solid.quad(v + 1, v, v + 3, v + 2);
        }
      continue;
    }
    line = drape(line, ground);
    const n = offsets(line);
    let u = 0;
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const ga = ground(a[0], a[2]);
      const gb = ground(b[0], b[2]);
      const from = kind === 5 ? -0.4 : -0.3;
      const corner = (
        p: number[],
        m: number[],
        side: number,
        y: number,
        s: number,
      ) =>
        solid.vertex(
          p[0] + m[0] * half * side,
          y,
          p[2] + m[1] * half * side,
          [s, y - ga, 1, 0],
          color,
        );
      for (const side of [1, -1]) {
        const v = corner(a, n[i - 1], side, ga + from, u);
        corner(b, n[i], side, gb + from, u + len);
        corner(b, n[i], side, gb + height, u + len);
        corner(a, n[i - 1], side, ga + height, u);
        if (side > 0) solid.quad(v, v + 1, v + 2, v + 3);
        else solid.quad(v + 1, v, v + 3, v + 2);
      }
      const v = corner(a, n[i - 1], 1, ga + height, u);
      corner(b, n[i], 1, gb + height, u + len);
      corner(b, n[i], -1, gb + height, u + len);
      corner(a, n[i - 1], -1, ga + height, u);
      solid.quad(v, v + 1, v + 2, v + 3);
      u += len;
    }
  }
}

const CELL = 4;
const CELLS = TILE / CELL;

/** Marks which 4 m squares of a tile are built on or paved. */
function occupied({ arrays }: Packed) {
  const map = new Uint8Array(CELLS * CELLS);
  const mark = (x: number, z: number, value: number) => {
    const i = Math.floor((x + TILE / 2) / CELL);
    const j = Math.floor((z + TILE / 2) / CELL);
    if (i >= 0 && j >= 0 && i < CELLS && j < CELLS) map[j * CELLS + i] |= value;
  };
  const { b_n, r_n, r_a } = arrays;
  if (b_n) {
    const xy = decodeLines(arrays.b_xy, b_n, 0.1);
    let at = 0;
    for (const n of b_n) {
      let [z0, z1] = [Infinity, -Infinity];
      for (let i = at; i < at + n; i++) {
        z0 = Math.min(z0, xy[i * 2 + 1]);
        z1 = Math.max(z1, xy[i * 2 + 1]);
        mark(xy[i * 2], xy[i * 2 + 1], 1);
      }
      for (let z = (Math.floor(z0 / CELL) + 0.5) * CELL; z < z1; z += CELL) {
        const cuts: number[] = [];
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [ax, az] = [xy[(at + i) * 2], xy[(at + i) * 2 + 1]];
          const [bx, bz] = [xy[(at + j) * 2], xy[(at + j) * 2 + 1]];
          if (az > z !== bz > z)
            cuts.push(ax + ((z - az) / (bz - az)) * (bx - ax));
        }
        cuts.sort((a, b) => a - b);
        for (let c = 0; c + 1 < cuts.length; c += 2)
          for (let x = cuts[c]; x < cuts[c + 1] + CELL; x += CELL)
            mark(Math.min(x, cuts[c + 1]), z, 1);
      }
      at += n;
    }
  }
  if (r_n) {
    const xy = decodeLines(arrays.r_xy, r_n, 0.1);
    let at = 0;
    for (let k = 0; k < r_n.length; k++) {
      const w = r_a[k * 6 + 2] / 16 + 0.5;
      for (let i = at + 1; i < at + r_n[k]; i++) {
        const [ax, az, bx, bz] = xy.subarray(i * 2 - 2, i * 2 + 2);
        const l = Math.hypot(bx - ax, bz - az) || 1;
        const [nx, nz] = [-(bz - az) / l, (bx - ax) / l];
        for (let s = 0; s <= l; s += 3)
          for (let o = -w; o <= w; o += Math.min(3, w))
            mark(
              ax + ((bx - ax) * s) / l + nx * o,
              az + ((bz - az) * s) / l + nz * o,
              2,
            );
      }
      at += r_n[k];
    }
  }
  return (x: number, z: number) => {
    const i = Math.floor((x + TILE / 2) / CELL);
    const j = Math.floor((z + TILE / 2) / CELL);
    return i < 0 || j < 0 || i >= CELLS || j >= CELLS ? 2 : map[j * CELLS + i];
  };
}

/**
 * The map lists few of the palms and ghaf trees along the city's avenues, so
 * built-up streets get the usual planted verge wherever there is room.
 */
function verges({ arrays }: Packed, busy: (x: number, z: number) => number) {
  const out: number[] = [];
  const { r_n, r_a, r_z } = arrays;
  if (!r_n) return out;
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  let at = 0;
  for (let k = 0; k < r_n.length; k++) {
    const kind = r_a[k * 6];
    const from = at;
    at += r_n[k];
    if (kind < 2 || kind > 5 || r_z[from] || r_z[at - 1]) continue;
    const w = r_a[k * 6 + 2] / 16 + 2.6;
    const gap = kind === 5 ? 15 : 9;
    const street = hash(kind, k);
    const palms = street < 0.45;
    let next = gap * 0.6;
    let walked = 0;
    for (let i = from + 1; i < at && out.length < 15000; i++) {
      const [ax, az, bx, bz] = xy.subarray(i * 2 - 2, i * 2 + 2);
      const l = Math.hypot(bx - ax, bz - az) || 1;
      const [nx, nz] = [-(bz - az) / l, (bx - ax) / l];
      for (; next < walked + l; next += gap) {
        const s = (next - walked) / l;
        for (const side of [-1, 1]) {
          const x = ax + (bx - ax) * s + nx * w * side;
          const z = az + (bz - az) * s + nz * w * side;
          if (busy(x, z)) continue;
          // Only where there are buildings nearby.
          let town = false;
          for (const [u, v] of [
            [32, 0],
            [-32, 0],
            [0, 32],
            [0, -32],
            [22, 22],
            [-22, -22],
            [22, -22],
            [-22, 22],
          ])
            if (busy(x + u, z + v) & 1) {
              town = true;
              break;
            }
          const roll = hash(x, z);
          if (!town || roll > (kind === 5 ? 0.55 : 0.88)) continue;
          out.push(x * 10, z * 10, palms ? 1 : 0);
          if (roll < 0.35) out.push(x * 10 + 21, z * 10 - 13, 13);
        }
      }
      walked += l;
    }
  }
  return out;
}

export function buildTile(data: Packed, ground: Ground): TileData {
  const { arrays, meta } = data;
  const { surface, solid, lid, lamps, streets } = roads(data, ground);
  lines(data, ground, solid);

  const points: Record<number, number[]> = {};
  const busy = occupied(data);
  const p = [...(arrays.p ?? []), ...verges(data, busy)];
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i] / 10;
    const z = p[i + 1] / 10;
    let kind = p[i + 2];
    const r = hash(x, z);
    // Mapped trees and rows are mostly date palms; wild cover is mostly ghaf.
    const mapped = i < (arrays.p?.length ?? 0);
    if (mapped && kind < 2) kind = r < 0.6 ? 1 : 0;
    else if (kind === 12) {
      kind = r < 0.22 ? 1 : 0;
      // Undergrowth between the trees of parks and gardens.
      for (let s = 0; s < 2; s++) {
        const a = (r + s * 0.37) * 6.28;
        const [u, v] = [x + Math.cos(a) * 3.4, z + Math.sin(a) * 3.4];
        if (busy(u, v)) continue;
        points[13] ??= [];
        points[13].push(u, ground(u, v), v, a, 0.8 + hash(u, v) * 0.8);
      }
    }
    if (kind < 2 && busy(x, z) & 1) continue;
    const scale = kind < 2 || kind === 13 ? 0.75 + hash(z, x) * 0.6 : 1;
    const list = points[kind] ?? [];
    points[kind] = list;
    list.push(x, ground(x, z), z, r * Math.PI * 2, scale);
  }
  // Pylons and lamps face along their line where neighbours are known.
  if (lamps.length) points[2] = [...(points[2] ?? []), ...lamps];

  const mosques: number[] = [];
  const m = arrays.m ?? [];
  for (let i = 0; i < m.length; i += 4) {
    const x = m[i] / 10;
    const z = m[i + 1] / 10;
    mosques.push(x, ground(x, z), z, m[i + 2], m[i + 3] / 10);
  }
  const solar: number[] = [];
  const s = arrays.s ?? [];
  for (let i = 0; i < s.length; i += 5) {
    const x = s[i] / 10;
    const z = s[i + 1] / 10;
    solar.push(
      x,
      ground(x, z),
      z,
      s[i + 2] / 10,
      s[i + 3] / 10,
      (-s[i + 4] / 1000) * Math.PI,
    );
  }
  const labels: number[] = [];
  const n = arrays.n ?? [];
  for (let i = 0; i < n.length; i += 4) {
    const x = n[i] / 10;
    const z = n[i + 1] / 10;
    labels.push(x, ground(x, z), z, n[i + 2], n[i + 3]);
  }
  const instances: Record<number, Float32Array> = {};
  for (const [kind, list] of Object.entries(points))
    instances[Number(kind)] = new Float32Array(list);
  return {
    buildings: buildings(data, ground).build("aWall", 4, "aColor"),
    roads: splitRoad(surface.build("aRoad", 5, "aCode")),
    structures: solid.build("aWall", 4, "aColor"),
    lids: lid.build("aNone", 1),
    points: instances,
    mosques: new Float32Array(mosques),
    solar: new Float32Array(solar),
    labels: new Float32Array(labels),
    names: meta.names as string[],
    streets: meta.streets as string[],
    streetPoints: new Float32Array(streets),
  };
}

/** Simplified main roads for one 8 km block, seen from far away. */
export function buildMajorRoads(
  { arrays }: Packed,
  heights: Float32Array,
): MeshData | null {
  const mesh = new Mesh();
  const { n, z, a, f } = arrays;
  if (!n) return null;
  const ground: Ground = (x, y) =>
    heightAt(heights, x + BLOCK / 2, y + BLOCK / 2);
  const xy = decodeLines(arrays.xy, n, 0.2);
  let at = 0;
  for (let k = 0; k < n.length; k++) {
    let line: number[][] = [];
    for (let i = 0; i < n[k]; i++, at++)
      line.push([xy[at * 2], z[at] / 10, xy[at * 2 + 1], f[at]]);
    line = drape(line, ground);
    const o = offsets(line);
    const w = a[k * 2 + 1] / 16;
    for (let i = 0; i < line.length; i++) {
      const p = line[i];
      const y = ground(p[0], p[2]) + p[1] - 0.25;
      const v = mesh.vertex(
        p[0] + o[i][0] * w,
        y,
        p[2] + o[i][1] * w,
        [-w, 0, w, -1, -1],
        [a[k * 2], 0, 0, 0],
      );
      mesh.vertex(
        p[0] - o[i][0] * w,
        y,
        p[2] - o[i][1] * w,
        [w, 0, w, -1, -1],
        [a[k * 2], 0, 0, 0],
      );
      if (i && line[i - 1][1] >= -0.1 && p[1] >= -0.1)
        mesh.index.push(v - 2, v, v - 1, v - 1, v, v + 1);
    }
  }
  return splitRoad(mesh.build("aRoad", 5, "aCode"));
}
