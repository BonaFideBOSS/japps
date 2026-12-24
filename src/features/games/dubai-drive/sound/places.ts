// Finds what can be heard in the map data the game already has: plants, roofs,
// quays and corners of towers in a tile, bridges and tunnels, and the shore of a
// block. Runs in the sound worker and knows nothing of three.js.
import { decodeLines, type Packed } from "../format";
import { BLOCK, TILE } from "../grid";
import { hash } from "../hash";
import { occupied, plant } from "../planting";
import {
  BUILT,
  CELL,
  CELLS,
  CORNER,
  LEAVES,
  LOUVRE,
  PALM,
  ROOF,
  SAND,
  SCRUB,
  SPOT,
  type TileSounds,
  WALL,
} from "./names";

export * from "./names";

/** Plants of a kind that stand close together sound as one. */
class Clumps {
  private cells = new Map<number, number[]>();
  private size: number;
  constructor(size: number) {
    this.size = size;
  }
  add(x: number, z: number, y: number, kind: number, size: number) {
    if (Math.abs(x) >= TILE / 2 || Math.abs(z) >= TILE / 2) return;
    const i = Math.floor((x + TILE / 2) / this.size);
    const j = Math.floor((z + TILE / 2) / this.size);
    const key = (j * 512 + i) * 16 + kind;
    const cell = this.cells.get(key);
    if (!cell) {
      this.cells.set(key, [x * size, z * size, y * size, kind, size]);
      return;
    }
    cell[0] += x * size;
    cell[1] += z * size;
    cell[2] += y * size;
    cell[4] += size;
  }
  *all() {
    for (const [x, z, y, kind, size] of this.cells.values())
      yield [x / size, z / size, y / size, kind, size];
  }
}

/** Kinds of points that rustle: what it sounds like, how high and how much. */
const plants: Record<number, [kind: number, y: number, size: number]> = {
  0: [LEAVES, 4.5, 1],
  1: [PALM, 7, 1],
  13: [LEAVES, 1, 0.12],
  40: [LEAVES, 5, 0.9],
  41: [LEAVES, 5, 0.9],
  42: [PALM, 14, 0.8],
  43: [PALM, 10, 0.9],
  44: [LEAVES, 1.2, 0.15],
  45: [LEAVES, 0.8, 0.06],
  46: [LEAVES, 1.5, 0.2],
  47: [SCRUB, 0.3, 0.04],
  48: [SCRUB, 0.6, 0.5],
};

export function tileSounds(
  packed: Packed,
  origin: [number, number],
): TileSounds {
  const { arrays } = packed;
  const clumps = new Clumps(25);
  const walls = new Clumps(20);
  const list: number[][] = [];
  const put = (kind: number, x: number, z: number, scale: number) => {
    const known = plants[kind];
    if (known) clumps.add(x, z, known[1], known[0], known[2] * scale);
  };
  // The same plants as geometry.ts puts up.
  const busy = occupied(packed);
  const p = arrays.p ?? [];
  for (let i = 0; i < p.length; i += 3) {
    const [x, z] = [p[i] / 10, p[i + 1] / 10];
    const r = hash(x, z);
    let kind = p[i + 2];
    if (kind < 2) kind = r < 0.6 ? 1 : r < 0.8 ? 0 : r < 0.92 ? 41 : 42;
    else if (kind === 12)
      kind = r < 0.2 ? 1 : r < 0.62 ? 0 : r < 0.86 ? 40 : 41;
    if (!(busy(x, z) & 1)) put(kind, x, z, 1);
  }
  const { plants: grown } = plant(packed, busy, origin);
  for (const [kind, all] of Object.entries(grown))
    for (let i = 0; i < all.length; i += 4)
      put(Number(kind), all[i], all[i + 1], all[i + 3]);
  const q = arrays.q ?? [];
  for (let i = 0; i < q.length; i += 5)
    put(q[i + 2], q[i] / 10, q[i + 1] / 10, q[i + 4] / 100);
  quays(arrays, walls);
  const { built, floors } = houses(arrays, list);
  list.push(...clumps.all(), ...walls.all());
  return {
    ...sorted(list),
    covers: covers(arrays),
    built,
    floors,
    sand: beaches(arrays),
  };
}

function sorted(list: number[][]) {
  const cell = ([x, z]: number[]) =>
    Math.min(Math.max(Math.floor((z + TILE / 2) / CELL), 0), CELLS - 1) *
      CELLS +
    Math.min(Math.max(Math.floor((x + TILE / 2) / CELL), 0), CELLS - 1);
  const from = new Uint16Array(CELLS * CELLS + 1);
  const cells: number[][][] = Array.from({ length: CELLS * CELLS }, () => []);
  for (const spot of list) cells[cell(spot)].push(spot);
  const spots = new Float32Array(Math.min(list.length, 65535) * SPOT);
  let n = 0;
  cells.forEach((here, k) => {
    from[k] = n;
    for (const spot of here) if (n < 65535) spots.set(spot, n++ * SPOT);
  });
  from[CELLS * CELLS] = n;
  return { spots, from };
}

/** Quays and piers: the water meets a wall along them. */
function quays({ l_n, l_k, ...arrays }: Packed["arrays"], walls: Clumps) {
  if (!l_n) return;
  const xy = decodeLines(arrays.l_xy, l_n, 0.1);
  let at = 0;
  for (let k = 0; k < l_n.length; k++) {
    const quay = l_k[k] >= 7 && l_k[k] <= 17;
    if (quay || l_k[k] === 5)
      for (let i = at + 1; i < at + l_n[k]; i++) {
        const [ax, az] = [xy[i * 2 - 2], xy[i * 2 - 1]];
        const [bx, bz] = [xy[i * 2], xy[i * 2 + 1]];
        const long = Math.hypot(bx - ax, bz - az);
        const n = Math.ceil(long / 8);
        for (let s = 0; s < n; s++) {
          const t = (s + 0.5) / n;
          walls.add(
            ax + (bx - ax) * t,
            az + (bz - az) * t,
            -1,
            WALL,
            (long / n / 20) * (quay ? 1 : 0.8),
          );
        }
      }
    at += l_n[k];
  }
}

function houses(arrays: Packed["arrays"], list: number[][]) {
  const { b_n, b_rings, b_z, b_s } = arrays;
  const side = TILE / BUILT;
  const volume = new Float32Array(side * side);
  const built = new Uint8Array(side * side);
  const floors = new Float32Array(64);
  if (!b_n) return { built, floors };
  const xy = decodeLines(arrays.b_xy, b_n, 0.1);
  const roofs = new Clumps(30);
  let at = 0;
  let ring = 0;
  for (let k = 0; k < b_rings.length; k++) {
    const n = b_n[ring];
    const from = at;
    for (let r = 0; r < b_rings[k]; r++) at += b_n[ring++];
    const [base, tall] = [b_z[k * 2] / 10, b_z[k * 2 + 1] / 10];
    let [area, cx, cz] = [0, 0, 0];
    let [west, east, north, south] = [from, from, from, from];
    for (let i = from, j = from + n - 1; i < from + n; j = i++) {
      const [x, z] = [xy[i * 2], xy[i * 2 + 1]];
      area += (xy[j * 2] - x) * (xy[j * 2 + 1] + z);
      cx += x / n;
      cz += z / n;
      if (x < xy[west * 2]) west = i;
      if (x > xy[east * 2]) east = i;
      if (z < xy[north * 2 + 1]) north = i;
      if (z > xy[south * 2 + 1]) south = i;
    }
    area = Math.abs(area) / 2;
    if (area < 20) continue;
    const top = base + tall;
    const cell = (size: number, x: number, z: number) => {
      const wide = TILE / size;
      const i = Math.floor((x + TILE / 2) / size);
      const j = Math.floor((z + TILE / 2) / size);
      return i < 0 || j < 0 || i >= wide || j >= wide ? -1 : j * wide + i;
    };
    // Large halls reach over several squares.
    const reach = Math.max(Math.ceil(Math.sqrt(area) / BUILT), 1);
    for (let u = 0; u < reach; u++)
      for (let v = 0; v < reach; v++) {
        const c = cell(
          BUILT,
          cx + (u - (reach - 1) / 2) * BUILT,
          cz + (v - (reach - 1) / 2) * BUILT,
        );
        if (c >= 0) volume[c] += (Math.min(area, 1e5) * tall) / reach ** 2;
      }
    const c = cell(250, cx, cz);
    if (c >= 0) floors[c] += (area * Math.max(tall / 3.6, 1)) / 1000;
    // Condensers of villas stand on low roofs, those of towers far up.
    if (b_s[k] !== 9 && base < 3 && tall > 2.6)
      roofs.add(cx, cz, top + 0.6, ROOF, Math.min(Math.sqrt(area) / 22, 3));
    if (tall < 26 || base > 8) continue;
    // Plant rooms breathe through louvres at the foot of a large building.
    const foot = from + Math.floor(hash(cx, cz) * n);
    list.push([xy[foot * 2], xy[foot * 2 + 1], 3.4, LOUVRE, 1]);
    if (tall > 55)
      for (const i of new Set([west, east, north, south]))
        list.push([xy[i * 2], xy[i * 2 + 1], tall, CORNER, 1]);
  }
  list.push(...roofs.all());
  for (let i = 0; i < volume.length; i++)
    built[i] = Math.min(volume[i] / BUILT ** 2, 255);
  return { built, floors };
}

/** Sandy ground, so that waves break on beaches and not on walls. */
function beaches({ a_n, a_k, a_rings, ...arrays }: Packed["arrays"]) {
  const side = TILE / SAND;
  const map = new Uint8Array(side * side);
  if (!a_n) return map;
  const xy = decodeLines(arrays.a_xy, a_n, 0.1);
  let at = 0;
  let ring = 0;
  for (let k = 0; k < a_k.length; k++) {
    const from = at;
    for (let r = 0; r < a_rings[k]; r++) at += a_n[ring++];
    if (a_k[k] !== 6) continue;
    let [z0, z1] = [Infinity, -Infinity];
    for (let i = from; i < at; i++) {
      z0 = Math.min(z0, xy[i * 2 + 1]);
      z1 = Math.max(z1, xy[i * 2 + 1]);
      // Strips narrower than a square still count.
      const i0 = Math.floor((xy[i * 2] + TILE / 2) / SAND);
      const j0 = Math.floor((xy[i * 2 + 1] + TILE / 2) / SAND);
      if (i0 >= 0 && j0 >= 0 && i0 < side && j0 < side) map[j0 * side + i0] = 1;
    }
    for (
      let j = Math.max(Math.floor((z0 + TILE / 2) / SAND), 0);
      j < Math.min((z1 + TILE / 2) / SAND, side);
      j++
    ) {
      const z = (j + 0.5) * SAND - TILE / 2;
      const cuts: number[] = [];
      let first = from;
      for (let r = ring - a_rings[k]; r < ring; r++) {
        const n = a_n[r];
        for (let i = first, h = first + n - 1; i < first + n; h = i++) {
          const [az, bz] = [xy[i * 2 + 1], xy[h * 2 + 1]];
          if (az > z !== bz > z)
            cuts.push(
              xy[i * 2] + ((z - az) / (bz - az)) * (xy[h * 2] - xy[i * 2]),
            );
        }
        first += n;
      }
      cuts.sort((a, b) => a - b);
      for (let c = 0; c + 1 < cuts.length; c += 2)
        for (
          let i = Math.max(Math.floor((cuts[c] + TILE / 2) / SAND), 0);
          i < Math.min((cuts[c + 1] + TILE / 2) / SAND, side);
          i++
        )
          map[j * side + i] = 1;
    }
  }
  return map;
}

/** Bridges to stand under and tunnels to be in. */
function covers(arrays: Packed["arrays"]) {
  const { r_n, r_z, r_a } = arrays;
  if (!r_n) return new Float32Array(0);
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  const out: number[] = [];
  let at = 0;
  for (let k = 0; k < r_n.length; k++) {
    const from = at;
    at += r_n[k];
    const half = Math.max(r_a[k * 6 + 2], r_a[k * 6 + 3]) / 16;
    // Footbridges and rails are too narrow to change the sound.
    if (half < 2.5 || r_a[k * 6] >= 20) continue;
    for (let i = from + 1; i < at; i++) {
      const [a, b] = [r_z[i - 1] / 10, r_z[i] / 10];
      const deep = Math.min(a, b);
      // The roof of an underpass begins where the ground is well above it.
      const tunnel = deep < -4.4;
      if (!tunnel && deep < 4) continue;
      out.push(
        xy[i * 2 - 2],
        xy[i * 2 - 1],
        xy[i * 2],
        xy[i * 2 + 1],
        half + (tunnel ? 0.6 : 0),
        tunnel ? Math.max(a, b) : 0,
        tunnel ? -0.6 : deep - 1.4,
        tunnel ? 1 : 0,
      );
    }
  }
  return new Float32Array(out);
}

/** Length of one piece of shore. */
const PIECE = 40;
/** Furthest that waves are looked for. */
const FETCH = 2400;

/**
 * The shore from the map's picture of distances: 128 on the waterline, 3.17 more
 * for every metre out. `at` reads one value, places are metres from the corner.
 */
export function shoreOf(
  at: (i: number, j: number) => number,
  size: number,
): Float32Array<ArrayBuffer> {
  const step = BLOCK / size;
  const n = Math.round(PIECE / step);
  const cells = Math.floor(size / n);
  // What lies in the middle of each piece, for looking out to sea.
  const wet = new Uint8Array(cells * cells);
  const out: number[] = [];
  for (let j = 0; j < cells; j++)
    for (let i = 0; i < cells; i++)
      wet[j * cells + i] = at(i * n + (n >> 1), j * n + (n >> 1)) > 128 ? 1 : 0;
  const open = (x: number, z: number, dx: number, dz: number) => {
    for (let d = PIECE * 0.75; d < FETCH; d += PIECE) {
      const i = Math.floor((x + dx * d) / PIECE);
      const j = Math.floor((z + dz * d) / PIECE);
      // Beyond the edge of the block the water goes on.
      if (i < 0 || j < 0 || i >= cells || j >= cells) return FETCH;
      if (!wet[j * cells + i]) return d;
    }
    return FETCH;
  };
  for (let j = 0; j < cells; j++)
    for (let i = 0; i < cells; i++) {
      let [x, z, sum] = [0, 0, 0];
      let [gx, gz] = [0, 0];
      for (let b = 0; b < n; b++)
        for (let a = 0; a < n; a++) {
          const [u, v] = [i * n + a, j * n + b];
          const here = at(u, v) - 128;
          if (Math.abs(here) > 9) continue;
          x += u + 0.5;
          z += v + 0.5;
          sum++;
          gx += at(Math.min(u + 1, size - 1), v) - at(Math.max(u - 1, 0), v);
          gz += at(u, Math.min(v + 1, size - 1)) - at(u, Math.max(v - 1, 0));
        }
      const l = Math.hypot(gx, gz);
      if (!sum || l < 1) continue;
      const [px, pz] = [(x / sum) * step, (z / sum) * step];
      const [dx, dz] = [gx / l, gz / l];
      // A bay is as open as the mean of a fan of looks out to sea.
      let far = 0;
      for (const turn of [-0.9, -0.45, 0, 0.45, 0.9]) {
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        far += open(px, pz, dx * c - dz * s, dx * s + dz * c) / 5;
      }
      out.push(px, pz, dx, dz, far);
    }
  return new Float32Array(out);
}
