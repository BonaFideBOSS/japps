// What grows along streets, in gardens and in the desert, and a map of where
// nothing may grow. Kinds are listed in foliage.ts.
import { decodeLines, type Packed } from "./format";
import { type Greens, SPOT, SPOTS } from "./greens";
import { TILE } from "./grid";
import type { Beds } from "./ground-paint";
import { hash } from "./hash";
import { feetOf, towersOf } from "./towers/tile";

const CELL = 2;
const CELLS = TILE / CELL;
/** Marks no further apart hit every square, however a road runs across them. */
const DOTS = (CELL / 2) * Math.SQRT2 - 0.01;
const BUILT = 1;
const ROAD = 2;
/** Parking, pitches, pools and other ground that is in use. */
const USED = 4;
const PLANTED = 8;
/** Kinds of painted ground on which nothing grows by rule, see ground-paint.ts. */
const USED_GROUND = [
  4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23,
];

/** Bits for what stands on a 2 m square; 0 where plants may grow. */
export type Busy = ((x: number, z: number) => number) & {
  mark: (x: number, z: number, value: number) => void;
};

/** Marks which 2 m squares of a tile are built on, paved or in use. */
export function occupied({ arrays, meta }: Packed): Busy {
  const map = new Uint8Array(CELLS * CELLS);
  const mark = (x: number, z: number, value: number) => {
    const i = Math.floor((x + TILE / 2) / CELL);
    const j = Math.floor((z + TILE / 2) / CELL);
    if (i >= 0 && j >= 0 && i < CELLS && j < CELLS) map[j * CELLS + i] |= value;
  };
  /** Scanline fill of several rings, holes included. */
  const fill = (
    xy: Float32Array,
    from: number,
    counts: ArrayLike<number>,
    value: number,
  ) => {
    let [z0, z1] = [Infinity, -Infinity];
    let end = from;
    for (let r = 0; r < counts.length; r++) end += counts[r];
    for (let i = from; i < end; i++) {
      z0 = Math.min(z0, xy[i * 2 + 1]);
      z1 = Math.max(z1, xy[i * 2 + 1]);
      if (value === BUILT) mark(xy[i * 2], xy[i * 2 + 1], value);
    }
    z0 = Math.max(z0, -TILE / 2);
    z1 = Math.min(z1, TILE / 2);
    for (let z = (Math.floor(z0 / CELL) + 0.5) * CELL; z < z1; z += CELL) {
      const cuts: number[] = [];
      let at = from;
      for (let r = 0; r < counts.length; r++) {
        const n = counts[r];
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [ax, az] = [xy[(at + i) * 2], xy[(at + i) * 2 + 1]];
          const [bx, bz] = [xy[(at + j) * 2], xy[(at + j) * 2 + 1]];
          if (az > z !== bz > z)
            cuts.push(ax + ((z - az) / (bz - az)) * (bx - ax));
        }
        at += n;
      }
      cuts.sort((a, b) => a - b);
      for (let c = 0; c + 1 < cuts.length; c += 2)
        for (
          let x = Math.max(cuts[c], -TILE / 2);
          x < Math.min(cuts[c + 1] + CELL, TILE / 2);
          x += CELL
        )
          mark(Math.min(x, cuts[c + 1]), z, value);
    }
  };
  const { b_n, b_rings, r_n, r_a, a_n, a_k, a_rings } = arrays;
  if (b_n) {
    const xy = decodeLines(arrays.b_xy, b_n, 0.1);
    let at = 0;
    let ring = 0;
    for (const rings of b_rings) {
      const counts = b_n.subarray(ring, ring + rings);
      fill(xy, at, counts, BUILT);
      for (const n of counts) at += n;
      ring += rings;
    }
  }
  // Podiums of described towers may be wider than what the map knows.
  for (const tower of towersOf({ arrays, meta }))
    for (const foot of feetOf(tower))
      fill(Float32Array.from(foot), 0, [foot.length / 2], BUILT);
  if (a_n) {
    const xy = decodeLines(arrays.a_xy, a_n, 0.1);
    let at = 0;
    let ring = 0;
    for (let k = 0; k < a_k.length; k++) {
      const counts = a_n.subarray(ring, ring + a_rings[k]);
      if (USED_GROUND.includes(a_k[k])) fill(xy, at, counts, USED);
      for (const n of counts) at += n;
      ring += a_rings[k];
    }
  }
  // Ground of places modelled as a whole, which bring their own plants.
  for (const ring of (meta.keep as number[][] | undefined) ?? [])
    fill(Float32Array.from(ring), 0, [ring.length / 2], USED);
  if (r_n) {
    const xy = decodeLines(arrays.r_xy, r_n, 0.1);
    let at = 0;
    for (let k = 0; k < r_n.length; k++) {
      const w = r_a[k * 6 + 2] / 16 + 0.4;
      const lanes = Math.max(Math.ceil((w * 2) / DOTS), 1);
      for (let i = at + 1; i < at + r_n[k]; i++) {
        const ax = xy[i * 2 - 2];
        const az = xy[i * 2 - 1];
        const [dx, dz] = [xy[i * 2] - ax, xy[i * 2 + 1] - az];
        const l = Math.hypot(dx, dz) || 1;
        const steps = Math.ceil(l / DOTS);
        for (let s = 0; s <= steps; s++)
          for (let q = 0; q <= lanes; q++) {
            const o = ((q / lanes) * 2 - 1) * w;
            mark(
              ax + (dx * s) / steps - (dz / l) * o,
              az + (dz * s) / steps + (dx / l) * o,
              ROAD,
            );
          }
      }
      at += r_n[k];
    }
  }
  const busy = (x: number, z: number) => {
    const i = Math.floor((x + TILE / 2) / CELL);
    const j = Math.floor((z + TILE / 2) / CELL);
    return i < 0 || j < 0 || i >= CELLS || j >= CELLS
      ? ROAD
      : map[j * CELLS + i];
  };
  return Object.assign(busy, { mark });
}

/** Plants by kind: x, z, rotation and scale for each. */
export type Planted = Record<number, number[]>;

const TREE = 0;
const PALM = 1;
const SHRUB = 13;
const GHAF = 40;
const FLAME = 41;
const WASHINGTONIA = 42;
const ROYAL = 43;
const BALL = 44;
const HEDGE = 45;
const BOUGAINVILLEA = 46;
const FLOWERS = 47;
const SCRUB = 48;

const pick = <T>(roll: number, choices: [number, T][]) => {
  for (const [share, value] of choices) {
    if (roll < share) return value;
    roll -= share;
  }
  return choices[choices.length - 1][1];
};

/** The same street keeps the same planting from tile to tile. */
function character(name: string, x: number, z: number) {
  if (!name) return hash(Math.floor(x / 700), Math.floor(z / 700));
  let h = 7;
  for (let i = 0; i < name.length; i++)
    h = (h * 31 + name.charCodeAt(i)) % 65521;
  return hash(h, 3);
}

/**
 * The map lists few of the palms and hedges along the city's avenues, so
 * built-up streets get the usual planted median and verge wherever there is
 * room and the satellite sees green.
 */
export function plant(
  { arrays, meta }: Packed,
  busy: Busy,
  origin: [number, number],
  greens?: Greens,
  /** Plants the map itself brings: x, y, z, turn and scale by kind. */
  mapped: Record<number, number[]> = {},
): { plants: Planted; beds: Beds } {
  const plants: Planted = {};
  const beds: Beds = [];
  const put = (kind: number, x: number, z: number, turn = 0, scale = 0) => {
    plants[kind] ??= [];
    const r = hash(x * 1.7, z);
    plants[kind].push(x, z, turn || r * 6.283, scale || 0.82 + r * 0.4);
  };
  streets(arrays, meta.streets as string[], busy, put, beds);
  gardens(arrays, busy, put);
  if (greens) thickets(busy, put, greens, plants, mapped);
  desert(busy, put, origin);
  return { plants, beds };
}

/** Plants that pictures of main roads show, by the numbers of roadsides.py. */
const SEEN = [
  -1,
  PALM,
  TREE,
  GHAF,
  FLAME,
  WASHINGTONIA,
  BALL,
  SHRUB,
  HEDGE,
  BOUGAINVILLEA,
  FLOWERS,
];

type Put = (
  kind: number,
  x: number,
  z: number,
  turn?: number,
  scale?: number,
) => void;

/**
 * Clipped rows are laid only where 8 m or more run through, so a hedge never
 * ends up as a lone block. One queue per side and row.
 */
function rows(put: Put) {
  const runs: number[][][] = [];
  return (
    slot: number,
    kind: number,
    step: number,
    [x, z]: readonly [number, number],
    turn: number,
    scale: number,
  ) => {
    runs[slot] ??= [];
    const run = runs[slot];
    const last = run[run.length - 1];
    if (last && (step - last[0] > 1 || last[1] !== kind)) run.length = 0;
    run.push([step, kind, x, z]);
    if (run.length === 4)
      for (const [, k, u, v] of run) put(k, u, v, turn, scale);
    else if (run.length > 4) put(kind, x, z, turn, scale);
  };
}

/** Ends, half width and road of every stretch of asphalt and track. */
function stretches({ r_n, r_a }: Packed["arrays"], xy: Float32Array) {
  const out: number[][] = [];
  let at = 0;
  for (let k = 0; k < r_n.length; at += r_n[k++]) {
    const half = Math.max(r_a[k * 6 + 2], r_a[k * 6 + 3]) / 16;
    for (let i = at + 1; i < at + r_n[k]; i++)
      out.push([...xy.subarray(i * 2 - 2, i * 2 + 2), half, k]);
  }
  return out;
}

/** Whether a place lies on one of the `stretches`. */
function paved([ax, az, bx, bz, wide]: number[], x: number, z: number) {
  const [dx, dz] = [bx - ax, bz - az];
  const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
  const s = Math.min(Math.max(t, 0), 1);
  return Math.hypot(x - ax - dx * s, z - az - dz * s) < wide + 0.3;
}

/**
 * Metres from the middle of a road at (px, pz) along (nx, nz) to the asphalt or
 * the track that comes next, 0 where something crosses the way there.
 */
function reach(
  list: number[][],
  px: number,
  pz: number,
  nx: number,
  nz: number,
  half: number,
) {
  let far = Number.POSITIVE_INFINITY;
  for (const [ax, az, bx, bz, wide] of list) {
    const [ex, ez] = [bx - ax, bz - az];
    const [ux, uz] = [ax - px, az - pz];
    const l = Math.hypot(ex, ez) || 1e-6;
    const cross = nx * ez - nz * ex;
    if (Math.abs(cross) > l * 0.3) {
      const s = (ux * nz - uz * nx) / cross;
      const t = (ux * ez - uz * ex) / cross;
      if (s > -0.05 && s < 1.05 && t > half)
        far = Math.min(far, t - (wide * l) / Math.abs(cross));
      continue;
    }
    // A street or a footpath that runs across the median.
    const ahead = Math.max(ux * nx + uz * nz, (bx - px) * nx + (bz - pz) * nz);
    if (Math.abs(ux * nz - uz * nx) < wide + 0.8 && ahead > half) return 0;
  }
  return far;
}

/**
 * Trees, hedges and flowers that pictures show between the carriageways of a
 * road. The strip is measured from edge to edge: most are too narrow for the
 * squares of `busy`. `bed` is the first byte of roadsides.py.
 */
function median(
  arrays: Packed["arrays"],
  line: Float32Array,
  k: number,
  all: number[][],
  bed: number,
  busy: Busy,
  put: Put,
  beds: Beds,
) {
  const half = arrays.r_a[k * 6 + 2] / 16;
  const lamps = arrays.u ?? [];
  const [known, tree] = [bed & 7, SEEN[bed >> 3]];
  const edging = known === 4 ? HEDGE : known === 3 ? FLOWERS : -1;
  /** Those of a list that lie within 30 m of a stretch of this road. */
  const close = (list: number[][], part: Float32Array) => {
    let [x0, z0, x1, z1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < part.length; i += 2) {
      [x0, x1] = [Math.min(x0, part[i] - 30), Math.max(x1, part[i] + 30)];
      z0 = Math.min(z0, part[i + 1] - 30);
      z1 = Math.max(z1, part[i + 1] + 30);
    }
    return list.filter(
      ([ax, az, bx, bz, , j]) =>
        j !== k &&
        Math.max(ax, bx) > x0 &&
        Math.min(ax, bx) < x1 &&
        Math.max(az, bz) > z0 &&
        Math.min(az, bz) < z1,
    );
  };
  const around = close(all, line);
  const row = rows(put);
  // Marked at the end, or each step would stop the next one.
  const taken: [number, number][] = [];
  let walked = 0;
  for (let i = 2; i < line.length; i += 2) {
    const l = Math.hypot(line[i] - line[i - 2], line[i + 1] - line[i - 1]);
    if (l < 0.5) continue;
    const dx = (line[i] - line[i - 2]) / l;
    const dz = (line[i + 1] - line[i - 1]) / l;
    walked += l;
    const others = close(around, line.subarray(i - 2, i + 2));
    const last = Math.floor(walked / 2);
    for (let step = Math.ceil((walked - l) / 2); step <= last; step++) {
      const s = step * 2 - (walked - l);
      const [px, pz] = [line[i - 2] + dx * s, line[i - 1] + dz * s];
      // The other carriageway lies to the left.
      const wide = reach(others, px, pz, dz, -dx, half) - half;
      const spot = (o: number): [number, number] => [px + dz * o, pz - dx * o];
      const [x, z] = spot(half + wide / 2);
      if (wide < 1.4 || wide > 16 || busy(x, z) & ~ROAD) continue;
      if (others.some((road) => paved(road, x, z))) continue;
      for (const o of [-0.8, 0, 0.8]) taken.push(spot(half + wide / 2 + o));
      beds.push(x - dx * 1.05, z - dz * 1.05, x + dx * 1.05, z + dz * 1.05);
      beds.push(Math.min(wide - 0.5, 9), known < 4 && wide > 3 ? 0 : 1);
      if (tree >= 0 && step % 5 === 0) {
        // Lamps stand in the same line.
        let free = true;
        for (let q = 0; q < lamps.length && free; q += 5)
          free = Math.hypot(lamps[q] * 0.04 - x, lamps[q + 1] * 0.04 - z) > 1.6;
        if (free) put(tree, x, z);
      }
      if (edging >= 0 && step % 23 > 2)
        row(
          0,
          edging,
          step,
          [x, z],
          Math.atan2(-dz, dx) || 1e-6,
          wide < 4 ? 0.7 : 0.9,
        );
    }
  }
  for (const [x, z] of taken) busy.mark(x, z, PLANTED);
}

function streets(
  arrays: Packed["arrays"],
  names: string[],
  busy: Busy,
  put: Put,
  beds: Beds,
) {
  const { r_n, r_a, r_z, r_name, r_v, r_w } = arrays;
  if (!r_n) return;
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  const near = (x: number, z: number) => {
    for (const [u, v] of [
      [30, 0],
      [-30, 0],
      [0, 30],
      [0, -30],
      [46, 46],
      [-46, -46],
      [46, -46],
      [-46, 46],
    ])
      if (busy(x + u, z + v) & BUILT) return true;
    return false;
  };
  let at = 0;
  let budget = 14000;
  let all: number[][] | undefined;
  for (let k = 0; k < r_n.length && budget > 0; k++) {
    const kind = r_a[k * 6];
    const flag = r_a[k * 6 + 1];
    const from = at;
    at += r_n[k];
    // Links, building sites, motorway carriageways and decks stay bare.
    const [bed, verge, every] = r_w
      ? [r_w[k * 3], r_w[k * 3 + 1], r_w[k * 3 + 2]]
      : [0, 0, 0];
    if (kind < 1 && bed < 2 && !verge) continue;
    if (kind > 5 || flag & 6 || r_z[from] || r_z[at - 1]) continue;
    const known = bed & 7;
    const row_ = [SEEN[verge & 15], SEEN[verge >> 4]].filter((v) => v >= 0);
    const half = r_a[k * 6 + 2] / 16;
    const oneway = (flag & 1) === 1;
    if (known > 1 && oneway && !(flag & 8)) {
      all ??= stretches(arrays, xy);
      const line = xy.subarray(from * 2, at * 2);
      median(arrays, line, k, all, bed, busy, put, beds);
    }
    const green = r_v ? r_v[k] / 255 : 0.4;
    const nature = character(
      names[r_name[k]] ?? "",
      xy[from * 2],
      xy[from * 2 + 1],
    );
    const tall = pick(nature, [
      [0.44, PALM],
      [0.14, WASHINGTONIA],
      [0.1, ROYAL],
      [0.14, FLAME],
      [0.18, TREE],
    ]);
    const shade = pick((nature * 7.31) % 1, [
      [0.36, TREE],
      [0.24, GHAF],
      [0.26, PALM],
      [0.14, FLAME],
    ]);
    const lush = green > 0.42;
    let walked = 0;
    const row = rows(put);
    for (let i = from + 1; i < at; i++) {
      const [ax, az] = [xy[i * 2 - 2], xy[i * 2 - 1]];
      const l = Math.hypot(xy[i * 2] - ax, xy[i * 2 + 1] - az);
      if (l < 0.5) continue;
      const [dx, dz] = [(xy[i * 2] - ax) / l, (xy[i * 2 + 1] - az) / l];
      const turn = Math.atan2(-dz, dx) || 1e-6;
      const start = Math.ceil(walked / 2);
      const end = Math.floor((walked + l) / 2);
      walked += l;
      for (let step = start; step <= end; step++) {
        const s = step * 2 - (walked - l);
        const [px, pz] = [ax + dx * s, az + dz * s];
        for (const side of [-1, 1]) {
          const [nx, nz] = [dz * side, -dx * side];
          // Free width beside the road, up to 16 m.
          let free = 0;
          let stop = 0;
          for (; free < 16; free += 1) {
            const o = half + 0.9 + free;
            stop = busy(px + nx * o, pz + nz * o);
            if (stop) break;
          }
          if (stop & PLANTED || free < 1) continue;
          const spot = (o: number): [number, number] => [
            px + nx * o,
            pz + nz * o,
          ];
          if (oneway && stop & ROAD && free < 15) {
            // Bare or planted as pictures show it, see `median`.
            if (known) continue;
            // The strip between two carriageways.
            const c = half + 0.4 + free / 2 + 0.3;
            const [x, z] = spot(c);
            if (!near(x, z) && !lush) continue;
            for (let o = 0.9; o < free + 0.9; o += 1.5)
              busy.mark(...spot(half + o), PLANTED);
            const bed = Math.min(free + 0.4, 9);
            beds.push(
              x - dx * 1.05,
              z - dz * 1.05,
              x + dx * 1.05,
              z + dz * 1.05,
              bed,
              lush && free > 2.4 ? 0 : 1,
            );
            budget--;
            if (step % (tall === FLAME || tall === TREE ? 6 : 5) === 0)
              put(tall, x, z);
            // Whole stretches alternate between hedge, flowers and lawn.
            const stretch = hash(Math.floor(step / 22), nature);
            if (free < 3.2) {
              if (stretch < 0.55)
                row(side + 1, HEDGE, step, [x, z], turn, 0.72);
              else if (lush) row(side + 1, FLOWERS, step, [x, z], turn, 1);
            } else if (lush) {
              for (const q of [-1, 1]) {
                const p = spot(c + q * (Math.min(free, 8) / 2 - 0.5));
                const slot = 4 + side + (q + 1) * 2;
                if (stretch < 0.42) row(slot, HEDGE, step, p, turn, 0.62);
                else if (stretch < 0.8) row(slot, FLOWERS, step, p, turn, 1);
              }
              if (stretch > 0.8 && step % 3 === 0)
                put(step % 2 ? BOUGAINVILLEA : BALL, ...spot(c + 1.2));
            } else if (step % 4 === 0 && stretch < 0.7)
              put(stretch < 0.35 ? BOUGAINVILLEA : SHRUB, ...spot(c + 0.8));
            continue;
          }
          // Verges lie beyond the pavement.
          if (free < 5) continue;
          if (row_.length || known) {
            // Rows behind the barrier, only where pictures show them.
            if (side === (oneway ? -1 : side) && row_.length) {
              const each = Math.max(Math.round(every / 2), 2);
              const [u, v] = spot(half + 5.3 + (step % 3) * 0.4);
              for (const [i, plant] of row_.entries()) {
                if (plant === HEDGE) {
                  if (step % 31 > 3)
                    row(12 + side, HEDGE, step, spot(half + 7.6), turn, 0.86);
                } else if (step % (each * row_.length) === i * each) {
                  put(plant, u, v);
                  busy.mark(u, v, PLANTED);
                  budget--;
                }
              }
            }
            continue;
          }
          const [x, z] = spot(half + 4.9);
          if (!near(x, z)) continue;
          const gap = kind === 5 ? 8 : 5;
          if (step % gap === 0) {
            const roll = hash(x, z);
            if (roll < (kind === 5 ? 0.18 : 0.34) + green * 0.65) {
              put(shade, x, z);
              busy.mark(x, z, PLANTED);
              budget--;
            }
          }
          // Clipped hedges behind the footpath, broken by entrances.
          if (
            kind > 1 &&
            green > 0.34 &&
            (nature * 3.7) % 1 < 0.62 &&
            (step + Math.floor(nature * 50)) % 31 > 4
          ) {
            const o = half + (free > 6 ? 6.1 : 4.3);
            const [u, v] = spot(o);
            if (busy(u, v) & ~PLANTED) continue;
            row(12 + side, HEDGE, step, [u, v], turn, 0.86);
            budget -= 0.5;
            if (lush && free > 6 && (nature * 5.3) % 1 < 0.35)
              row(15 + side, FLOWERS, step, spot(half + 5.1), turn, 0.8);
          }
        }
      }
    }
  }
}

/** Most plants of one tile that stand in villa gardens. */
const GARDENS = 9000;

/**
 * Villa gardens. From above most communities look like a wood with roofs in it:
 * shade trees and palms along the walls, bushes and bougainvillea below them.
 */
function gardens(arrays: Packed["arrays"], busy: Busy, put: Put) {
  const { b_n, b_rings, b_s, b_f } = arrays;
  if (!b_n) return;
  const xy = decodeLines(arrays.b_xy, b_n, 0.1);
  let villas = 0;
  for (const style of b_s) if (style === 0) villas++;
  const most = Math.min(8, GARDENS / Math.max(villas, 1));
  let at = 0;
  let ring = 0;
  for (let k = 0; k < b_rings.length; k++) {
    const n = b_n[ring];
    const from = at;
    for (let r = 0; r < b_rings[k]; r++) at += b_n[ring++];
    const seed = hash(xy[from * 2], xy[from * 2 + 1]);
    // Houses of a known kind bring their own garden, see homes/plot.ts.
    if (b_s[k] !== 0 || b_f?.[k * 2 + 1] || n < 4 || seed > 0.92) continue;
    // Some owners plant little; most leave no corner free.
    const many = Math.round(most * (seed < 0.6 ? 1 : 0.55));
    for (let t = 0; t < many; t++) {
      const roll = hash(seed * 91, t);
      const i = (Math.floor(hash(seed * 37, 5) * n) + t) % n;
      const j = (i + 1) % n;
      const [ax, az] = [xy[(from + i) * 2], xy[(from + i) * 2 + 1]];
      const [bx, bz] = [xy[(from + j) * 2], xy[(from + j) * 2 + 1]];
      const l = Math.hypot(bx - ax, bz - az);
      if (l < 3) continue;
      const s = 0.05 + 0.9 * hash(t, seed * 17);
      const kind = pick(hash(roll, seed), [
        [0.1, BOUGAINVILLEA],
        [0.24, PALM],
        [0.4, TREE],
        [0.18, SHRUB],
        [0.08, FLAME],
      ]);
      const small = kind === SHRUB || kind === BOUGAINVILLEA;
      const off = (small ? 2.2 : 3.6) + roll * (small ? 1.5 : 3);
      for (const side of [1, -1]) {
        const x = ax + (bx - ax) * s - ((bz - az) / l) * off * side;
        const z = az + (bz - az) * s + ((bx - ax) / l) * off * side;
        if (busy(x, z)) continue;
        busy.mark(x, z, PLANTED);
        put(kind, x, z, 0, 0.7 + hash(x, seed) * 0.5);
        break;
      }
    }
  }
}

/** Most plants of one tile that only the satellite knows of. */
const MOST = 5200;

/**
 * Gardens and groves close up where the satellite sees them closed: trees fill
 * the gaps between those that the map lists, crown to crown, with palms, broad
 * trees or ghafs in the lead from one place to the next.
 */
function thickets(
  busy: Busy,
  put: Put,
  greens: Greens,
  plants: Planted,
  mapped: Record<number, number[]>,
) {
  const at = (a: number) => (a + 0.5 - SPOTS / 2) * SPOT;
  let sum = 0;
  for (let b = 0; b < SPOTS; b++)
    for (let a = 0; a < SPOTS; a++) sum += Math.max(greens(at(a), at(b)), 0);
  if (sum < 1) return;
  const rate = Math.min(1.35, MOST / sum);
  // A crown takes about 4 m; what stands there already keeps its place.
  const wide = 4;
  const cells = TILE / wide;
  const taken = new Uint8Array(cells * cells);
  const spot = (x: number, z: number) =>
    Math.floor(z / wide + cells / 2) * cells + Math.floor(x / wide + cells / 2);
  for (const [lists, step, side] of [
    [plants, 4, 1],
    [mapped, 5, 2],
  ] as const)
    for (const [kind, list] of Object.entries(lists))
      if (Number(kind) !== HEDGE && Number(kind) !== FLOWERS)
        for (let i = 0; i < list.length; i += step)
          taken[spot(list[i], list[i + side])] = 1;
  for (let b = 0; b < SPOTS; b++)
    for (let a = 0; a < SPOTS; a++) {
      const cover = greens(at(a), at(b));
      if (cover < 0.08) continue;
      const many = Math.floor(cover * rate + hash(a * 3.7, b * 5.3));
      const lead = hash(Math.floor(a / 9) * 17, Math.floor(b / 9) * 29);
      for (let n = 0; n < many; n++) {
        const x = at(a) + (hash(a + n * 311, b) - 0.5) * SPOT;
        const z = at(b) + (hash(a, b + n * 523) - 0.5) * SPOT;
        if (busy(x, z)) continue;
        const k = spot(x, z);
        if (taken[k]) continue;
        taken[k] = 1;
        const roll = hash(x * 3.1, z * 1.3);
        const kind = pick(roll, [
          [lead < 0.34 ? 0.55 : 0.12, PALM],
          [lead < 0.34 ? 0.2 : lead < 0.78 ? 0.52 : 0.2, TREE],
          [lead < 0.78 ? 0.06 : 0.46, GHAF],
          [0.08, FLAME],
          [0.02, BOUGAINVILLEA],
          [0.12, SHRUB],
        ]);
        const small = kind === SHRUB || kind === BOUGAINVILLEA;
        put(kind, x, z, 0, (small ? 1.05 : 0.86) + roll * 0.42);
      }
    }
}

/** Dry bushes in loose groups on open ground. */
function desert(busy: Busy, put: Put, [ox, oz]: [number, number]) {
  for (let i = 0; i < 2600; i++) {
    const x = (hash(i, ox + oz) - 0.5) * TILE;
    const z = (hash(ox - oz, i) - 0.5) * TILE;
    const [u, v] = [x + ox, z + oz];
    const group =
      Math.sin(u * 0.013 + Math.sin(v * 0.009) * 2) *
      Math.sin(v * 0.017 + Math.sin(u * 0.011) * 2);
    if (group < 0.12 || busy(x, z) || busy(x + 9, z) || busy(x - 9, z))
      continue;
    if (busy(x, z + 9) || busy(x, z - 9)) continue;
    put(SCRUB, x, z, 0, 0.55 + hash(x, z) * 0.9);
  }
}
