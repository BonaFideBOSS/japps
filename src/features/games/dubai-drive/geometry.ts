// Turns decoded map tiles into triangle buffers. Runs inside the worker and
// has no dependency on the renderer, so it can be tested on its own.
import earcut from "earcut";
import { decodeLines, type Packed } from "./format";
import { BLOCK, heightAt, STEP, TILE } from "./grid";

export interface MeshData {
  position: Float32Array;
  index: Uint32Array;
  /** Named extra attributes: [array, item size]. */
  extra: Record<string, [Float32Array | Uint8Array, number]>;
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
    return {
      position: new Float32Array(this.position),
      index: new Uint32Array(this.index),
      extra,
    };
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
    const canopy = style === CANOPY;

    // Walls. Canopies only show the edge of their roof.
    let start = first;
    for (let r = 0; r < b_rings[k]; r++) {
      const n = b_n[ring + r];
      const forward = ringArea(xy, start, n) < 0 === (r === 0);
      let u = seed * 3.7;
      const from = canopy ? top - 0.6 : bottom;
      for (let i = 0; i < n; i++) {
        const a = start + (forward ? i : n - 1 - i);
        const b = start + (forward ? (i + 1) % n : (n * 2 - 2 - i) % n);
        const ax = xy[a * 2];
        const az = xy[a * 2 + 1];
        const bx = xy[b * 2];
        const bz = xy[b * 2 + 1];
        const len = Math.hypot(bx - ax, bz - az);
        const v0 = from - low;
        const v1 = top - low;
        const p = mesh.vertex(ax, from, az, [u, v0, height, seed], wall);
        mesh.vertex(bx, from, bz, [u + len, v0, height, seed], wall);
        mesh.vertex(bx, top, bz, [u + len, v1, height, seed], wall);
        mesh.vertex(ax, top, az, [u, v1, height, seed], wall);
        mesh.quad(p, p + 1, p + 2, p + 3);
        u += len;
      }
      start += n;
    }

    const triangles = earcut(flat, holes.length ? holes : null);
    const p = mesh.count;
    for (let i = 0; i < total; i++)
      mesh.vertex(
        flat[i * 2],
        top,
        flat[i * 2 + 1],
        [flat[i * 2], flat[i * 2 + 1], height, seed],
        roof,
      );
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

    // Rooftop plant: the air conditioning boxes on every Dubai roof.
    const area = Math.abs(ringArea(xy, first, outer));
    if (!canopy && style < 6 && style !== 4 && area > 130 && height > 3) {
      const boxes = Math.min(6, 1 + Math.floor(area / 320));
      let cx = 0;
      let cz = 0;
      for (let i = 0; i < outer; i++) {
        cx += flat[i * 2] / outer;
        cz += flat[i * 2 + 1] / outer;
      }
      for (let i = 0; i < boxes; i++) {
        const v = Math.floor(hash(k, i) * outer);
        const s = 0.15 + hash(i, k) * 0.45;
        const x = cx + (flat[v * 2] - cx) * s;
        const z = cz + (flat[v * 2 + 1] - cz) * s;
        const w = 1.1 + hash(k + i, seed) * 1.5;
        const d = 1 + hash(seed, k - i) * 1.4;
        if (
          inside(flat, outer, x - w, z - d) &&
          inside(flat, outer, x + w, z + d) &&
          inside(flat, outer, x + w, z - d) &&
          inside(flat, outer, x - w, z + d)
        )
          box(mesh, x, top, z, w, d, height > 40 ? 3.4 : 1.5, roof, seed);
      }
    }
    ring += b_rings[k];
    point += total;
  }
  return mesh;
}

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
) {
  const corners = [
    [x - w, z - d],
    [x - w, z + d],
    [x + w, z + d],
    [x + w, z - d],
  ];
  const data = [0, 0, h, seed];
  for (let i = 0; i < 4; i++) {
    const [ax, az] = corners[i];
    const [bx, bz] = corners[(i + 1) % 4];
    const p = mesh.vertex(ax, y, az, data, color);
    mesh.vertex(bx, y, bz, data, color);
    mesh.vertex(bx, y + h, bz, data, color);
    mesh.vertex(ax, y + h, az, data, color);
    mesh.quad(p, p + 1, p + 2, p + 3);
  }
  const p = mesh.count;
  for (const [ax, az] of corners) mesh.vertex(ax, y + h, az, data, color);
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

export function buildTile(data: Packed, ground: Ground): TileData {
  const { arrays, meta } = data;
  const { surface, solid, lid, lamps, streets } = roads(data, ground);
  lines(data, ground, solid);

  const points: Record<number, number[]> = {};
  const p = arrays.p ?? [];
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i] / 10;
    const z = p[i + 1] / 10;
    let kind = p[i + 2];
    const r = hash(x, z);
    // Mapped trees and rows are mostly date palms; wild cover is mostly ghaf.
    if (kind === 0 || kind === 1) kind = r < 0.6 ? 1 : 0;
    else if (kind === 12) kind = r < 0.22 ? 1 : 0;
    const scale = kind < 2 ? 0.75 + hash(z, x) * 0.6 : 1;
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
