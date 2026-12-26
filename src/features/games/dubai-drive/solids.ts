// Reads the buildings of a tile and decides how each one is put together:
// base, podium and tower, and how every wall divides into bays and storeys.
import type { Packed } from "./format";
import { hallFit, hallLook } from "./homes/halls";
import type { House } from "./homes/massing";
import type { Block, Hall, Style } from "./homes/style";
import { houseOf, outlines } from "./homes/tile";
import {
  Base,
  bazaar,
  gridOf,
  Look,
  lookOf,
  packFit,
  railOf,
  rand,
  TRIMS,
  zoneOf,
} from "./layout";
import { CANOPY, type Ground, hash, ringArea } from "./mesh";
import { replaced } from "./towers/tile";

/** One flat wall, or several short ones that together make a curve. */
export interface Run {
  /** Corner points x, z; one more than there are segments. */
  p: number[];
  nx: number[];
  nz: number[];
  length: number;
  /** Bays across the wall, their width, and the blank strip at each end. */
  n: number;
  bay: number;
  pier: number;
  odd: number;
  base: number;
  /** Faces the street the building belongs to. */
  front: boolean;
  fit: number[];
  /** Short end wall of a long block, with few windows or none. */
  end?: boolean;
  /** Outline of a flat wall in plan: distance along it, step outwards. */
  profile: [number, number][] | null;
}

/** A stack of storeys with one outline. Heights are above the ground below. */
export interface Volume {
  from: number;
  to: number;
  look: number;
  /** Top of the pavement-level storey, 0 if there is none. */
  lift: number;
  storey: number;
  /** Its underside is seen from the pavement. */
  hangs?: boolean;
  /** Outer ring first, then courtyards; wound so walls face outwards. */
  loops: number[][];
  runs: Run[][];
  /** The loops after bays step out and recesses step in. */
  tops: number[][];
}

export interface Solid {
  index: number;
  style: number;
  seed: number;
  kind: number;
  crown: number;
  glass: number;
  /** Accent colour 0-255 and its number in TRIMS. */
  trim: number[];
  trimCode: number;
  rail: number;
  wall: number[];
  roof: number[];
  area: number;
  height: number;
  base: number;
  /** Height of the ground at the lowest corner; for houses of their floor. */
  low: number;
  /** How far the ground falls below that. */
  sunk: number;
  /** Direction of the street in radians, or null. */
  street: number | null;
  /** How its community builds, for ordinary houses, and the row of that style. */
  home: { style: Style; row: number } | null;
  /** What its community adds to a block of flats. */
  /** A shed or warehouse described by a card. */
  hall: Hall | null;
  block: Block | null;
  /** From the street side clockwise: metres to the garden walls, 0 for none. */
  yard: number[];
  /** The outer ring, wound so that walls face outwards. */
  outline: number[];
  look: number[];
  /** In a district where shops fill the ground floors. */
  bazaar: boolean;
  volumes: Volume[];
  x: number;
  z: number;
}

/** Corner points moved inwards by `d`, mitred but never far. */
export function inset(p: number[], d: number) {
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
    // Outward is (-az, ax) for the winding used by walls.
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

/** Shrink an outline, or null when it would fold over itself. */
export function shrink(p: number[], d: number) {
  const q = inset(p, d);
  const n = p.length / 2;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const dot =
      (p[j * 2] - p[i * 2]) * (q[j * 2] - q[i * 2]) +
      (p[j * 2 + 1] - p[i * 2 + 1]) * (q[j * 2 + 1] - q[i * 2 + 1]);
    if (dot <= 0.2) return null;
  }
  const share = ringArea(q, 0, n) / ringArea(p, 0, n);
  return share > 0.3 && share < 1 ? q : null;
}

/** Drop doubled points, points in the middle of a straight wall and spikes. */
function tidy(p: number[]) {
  const q = p.slice();
  let i = 0;
  for (let good = 0; good < q.length / 2 && q.length > 6; ) {
    const n = q.length / 2;
    const [a, c] = [(i + n - 1) % n, (i + 1) % n];
    const [ux, uz] = [q[i * 2] - q[a * 2], q[i * 2 + 1] - q[a * 2 + 1]];
    const [vx, vz] = [q[c * 2] - q[i * 2], q[c * 2 + 1] - q[i * 2 + 1]];
    const l = Math.hypot(ux, uz);
    const bend = Math.abs(ux * vz - uz * vx) / (l * Math.hypot(vx, vz) || 1);
    const ahead = ux * vx + uz * vz > 0;
    if (l > 0.08 && bend > (ahead ? 0.012 : 0.05)) {
      good++;
      i = c;
      continue;
    }
    q.splice(i * 2, 2);
    good = 0;
    i = a % (q.length / 2);
  }
  return q;
}

/** Split a ring into walls; gentle bends between short walls make curves. */
function runsOf(p: number[]) {
  const n = p.length / 2;
  const nx: number[] = [];
  const nz: number[] = [];
  const len: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const dx = p[j * 2] - p[i * 2];
    const dz = p[j * 2 + 1] - p[i * 2 + 1];
    const l = Math.hypot(dx, dz) || 1;
    nx.push(-dz / l);
    nz.push(dx / l);
    len.push(l);
  }
  const joined = (i: number) => {
    const h = (i + n - 1) % n;
    return (
      nx[i] * nx[h] + nz[i] * nz[h] > 0.86 &&
      len[i] < 16 &&
      len[h] < 16 &&
      len[i] + len[h] < 24
    );
  };
  let start = 0;
  for (let i = 0; i < n; i++)
    if (!joined(i)) {
      start = i;
      break;
    }
  const out: Run[] = [];
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    let run = out[out.length - 1];
    if (!k || !joined(i)) {
      run = {
        p: [p[i * 2], p[i * 2 + 1]],
        nx: [],
        nz: [],
        length: 0,
        n: 0,
        bay: 0,
        pier: 0,
        odd: out.length % 2,
        base: 0,
        front: false,
        fit: [0, 0, 0, 0],
        profile: null,
      };
      out.push(run);
    }
    const j = (i + 1) % n;
    run.p.push(p[j * 2], p[j * 2 + 1]);
    run.nx.push(nx[i]);
    run.nz.push(nz[i]);
    run.length += len[i];
  }
  return out;
}

/** Bays that step out of the wall and recesses that break up long ones. */
function profileOf(
  run: Run,
  look: number,
  style: number,
  seed: number,
  tall: number,
) {
  const { n, bay, pier, length: L } = run;
  if (run.nx.length > 1 || L < 9 || n < 3 || tall < 9 || style === 0)
    return null;
  const out: [number, number][] = [[0, 0]];
  const flat = (a: number, b: number, d: number) =>
    out.push([a, 0], [a, d], [b, d], [b, 0]);
  if (look === Look.stacks) {
    // The glazed bay between the balconies, bowed or straight.
    const bowed = rand(seed, 2) < 0.55;
    for (let c = 0; c < n; c++) {
      if (zoneOf(look, c, n, run.odd) !== 2) continue;
      let e = c;
      while (e + 1 < n && zoneOf(look, e + 1, n, run.odd) === 2) e++;
      const [a, b] = [pier + c * bay, pier + (e + 1) * bay];
      const deep = bowed ? Math.min(0.3 + (b - a) * 0.11, 1.5) : 0.7;
      if (bowed)
        for (let i = 0; i <= 8; i++) {
          const t = (i / 8) * 2 - 1;
          out.push([a + ((b - a) * i) / 8, deep * (1 - t * t)]);
        }
      else flat(a, b, deep);
      c = e;
    }
  } else if (look === Look.curtain || look === Look.fins) {
    if (tall < 40 || L < 18) return null;
    const r = rand(seed, 2);
    const k = Math.max(Math.round(n * (r < 0.45 ? 0.3 : 0.1)), 2);
    if (r < 0.45) flat(pier + k * bay, pier + (n - k) * bay, 1.1);
    else if (r < 0.75) {
      // Notched corners make a square block look slender.
      const w = pier + k * bay;
      out.push([0, 0]);
      out.length = 0;
      out.push([0, -1.6], [w, -1.6], [w, 0], [L - w, 0], [L - w, -1.6]);
      out.push([L, -1.6]);
      return out;
    } else return null;
  } else if (
    look === Look.punched ||
    look === Look.corners ||
    look === Look.panels ||
    look === Look.brick ||
    look === Look.strips ||
    look === Look.grid
  ) {
    if (tall < 13 || L < 20) return null;
    // One recess for about every 24 m of wall, two bays wide.
    const wide = look === Look.strips ? 3 : 2;
    const count = Math.max(1, Math.round(L / 26));
    for (let i = 0; i < count; i++) {
      const c = Math.round((n * (i + 0.5)) / count - wide / 2);
      if (c < 2 || c + wide > n - 2) continue;
      let clear = true;
      for (let k = c; k < c + wide; k++)
        if (zoneOf(look, k, n, run.odd)) clear = false;
      if (clear) flat(pier + c * bay, pier + (c + wide) * bay, -1.3);
    }
  } else return null;
  if (out.length < 3) return null;
  out.push([L, 0]);
  // A bay may start right at the corner.
  return out.filter(
    ([a, d], i) =>
      !i || Math.abs(a - out[i - 1][0]) > 0.01 || d !== out[i - 1][1],
  );
}

/** Point on a wall at distance u, `d` outwards; also usable beyond its ends. */
export function along(
  run: Run,
  u: number,
  d: number,
): [number, number, number] {
  let s = 0;
  for (; s < run.nx.length - 1; s++) {
    const l = Math.hypot(
      run.p[s * 2 + 2] - run.p[s * 2],
      run.p[s * 2 + 3] - run.p[s * 2 + 1],
    );
    if (u <= l) break;
    u -= l;
  }
  const [nx, nz] = [run.nx[s], run.nz[s]];
  return [
    run.p[s * 2] + nz * u + nx * d,
    run.p[s * 2 + 1] - nx * u + nz * d,
    s,
  ];
}

/** How far the wall steps out at distance u. */
export function stepAt(run: Run, u: number) {
  const p = run.profile;
  if (!p) return 0;
  for (let i = 1; i < p.length; i++)
    if (u <= p[i][0] && p[i][0] > p[i - 1][0])
      return (
        p[i - 1][1] +
        ((p[i][1] - p[i - 1][1]) * (u - p[i - 1][0])) / (p[i][0] - p[i - 1][0])
      );
  return 0;
}

/** Direction of the longer way through an outline, and its depth across. */
function longWay(p: number[]) {
  let [x, z, most] = [1, 0, 0];
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length;
    const [dx, dz] = [p[j] - p[i], p[j + 1] - p[i + 1]];
    const l = Math.hypot(dx, dz);
    if (l > most) [x, z, most] = [dx / l, dz / l, l];
  }
  let [lo, hi] = [Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 2) {
    const v = p[i + 1] * x - p[i] * z;
    [lo, hi] = [Math.min(lo, v), Math.max(hi, v)];
  }
  return hi - lo < most * 0.9 ? [x, z, hi - lo + 1] : null;
}

/** Ground floor of a wall in a community whose blocks are known. */
function groundOf(ground: Block["ground"], run: Run, l: number) {
  if (ground === "arcade") return Base.arches;
  if (ground === "shops") return run.front || l > 12 ? Base.shops : Base.plinth;
  if (ground === "parking")
    return run.front && l < 9 ? Base.lobby : Base.garage;
  return run.front && l > 5 ? Base.lobby : Base.plinth;
}

const TOWN = [Look.punched, Look.corners, Look.stacks, Look.bands];

function volume(
  s: Solid,
  loops: number[][],
  from: number,
  to: number,
  look: number,
  shops: ((run: Run) => boolean) | null,
): Volume {
  const { style, seed, kind } = s;
  const grid = gridOf(look, style, seed);
  const tall = to - from;
  let lift = 0;
  const ground = s.block?.ground ?? "none";
  const open =
    look !== Look.warehouse &&
    look !== Look.parking &&
    (look < Look.mall || look === Look.patchwork) &&
    style !== 0;
  const hall = look === Look.hall ? s.hall : null;
  if (from < 0.5 && open) {
    if (ground === "flats") lift = 0;
    else if (to > 10.5) lift = to > 34 ? 5 : 4.3;
    else if (
      style === 5 ||
      kind === 9 ||
      (s.bazaar && style === 1 && to > 3.3) ||
      (shops && runsOf(loops[0]).some(shops))
    )
      lift = to < 6.8 ? to : 4.2;
  }
  const first = from < 0.5 ? lift : from;
  const count = Math.max(1, Math.round((to - first) / grid.storey));
  const storey =
    look === Look.mosque || look === Look.warehouse || hall
      ? Math.max(to, 3)
      : to - first > 1
        ? (to - first) / count
        : grid.storey;
  // The shader only needs to know where the storeys start, not which is first.
  const phase = from < 0.5 ? lift : from - Math.floor(from / storey) * storey;
  const runs = loops.map((p) => runsOf(p));
  const ends =
    s.block && s.block.ends !== "as front" ? longWay(loops[0]) : null;
  const tops: number[][] = [];
  runs.forEach((ring, r) => {
    const top: number[] = [];
    for (const run of ring) {
      const L = run.length;
      const margin = look === Look.curtain || look === Look.fins ? 0.08 : 0.35;
      const wide = L - margin * 2;
      const n = Math.max(
        Math.floor(wide / grid.bay + 0.35),
        wide > 1.7 ? 1 : 0,
      );
      if (n) {
        run.n = n;
        run.bay = wide / n;
        run.pier = margin;
      }
      if (s.street !== null && r === 0) {
        const [sx, sz] = [Math.cos(s.street), Math.sin(s.street)];
        const mid = run.nx.length >> 1;
        run.front = run.nx[mid] * sx + run.nz[mid] * sz > 0.6;
      }
      if (lift) {
        const sold = r === 0 && L > 3.5 && shops?.(run);
        const r4 = rand(seed, 1);
        // In the shopping districts side streets are lined with shops as well.
        const row =
          s.bazaar &&
          r === 0 &&
          L > 4 &&
          kind !== 3 &&
          (run.front || hash(seed, L) < 0.8);
        run.base =
          ground !== "none" && ground !== "flats" && !sold
            ? groundOf(ground, run, L)
            : sold || row
              ? Base.shops
              : look === Look.arabic || look === Look.arcade
                ? Base.arches
                : !run.front || L < 5
                  ? L > 9 && !run.front && r4 < 0.3
                    ? Base.garage
                    : Base.plinth
                  : style === 5 || (style === 1 && kind !== 1 && r4 < 0.5)
                    ? Base.shops
                    : Base.lobby;
      }
      if (
        ends &&
        r === 0 &&
        Math.abs(run.nx[0] * ends[0] + run.nz[0] * ends[1]) > 0.8 &&
        L < ends[2]
      ) {
        // Party-like end walls: blank, or with the small windows of baths.
        run.end = true;
        run.n =
          s.block?.ends === "blank" ? 0 : Math.max(Math.round(L / 6.5), 1);
        if (run.n) run.bay = wide / run.n;
      }
      if (hall) run.fit = hallFit(hall, s, run);
      else if (run.n)
        run.fit = packFit(L, run.bay, storey, phase, run.base, run.odd);
      else if (lift || run.end)
        run.fit = packFit(L, 65, storey, phase, lift ? Base.plinth : 0, 0);
      if (style !== 3 && style < 6 && style !== 4 && !run.end)
        run.profile = profileOf(run, look, style, seed, tall);
      const q = run.profile;
      if (q)
        for (const [u, d] of q) {
          const [x, z] = along(run, u, d);
          top.push(x, z);
        }
      else top.push(...run.p.slice(0, -2));
    }
    // Neighbouring steps can land on the same corner.
    tops.push(
      top.filter((_, i) => {
        const k = i >> 1;
        const h = (k + top.length / 2 - 1) % (top.length / 2);
        return (
          Math.hypot(top[k * 2] - top[h * 2], top[k * 2 + 1] - top[h * 2 + 1]) >
          0.02
        );
      }),
    );
  });
  return { from, to, look, lift, storey, loops, runs, tops };
}

/**
 * The floor of a house on a slope lies level with the ground before its front
 * door or its garage, whichever is higher. Steps lead down from the other, see
 * homes/close.ts.
 */
function level(
  s: Solid,
  { pieces }: House,
  ground: Ground,
  low: number,
  high: number,
) {
  const before = ({ a, b, n }: House["pieces"][0], t: number) =>
    ground(
      a[0] + (b[0] - a[0]) * t + n[0] * 0.6,
      a[1] + (b[1] - a[1]) * t + n[1] * 0.6,
    );
  let floor = -Infinity;
  for (const w of pieces) {
    const g = w.ground;
    if (!g) continue;
    if (g.garage) floor = Math.max(floor, before(w, g.garage / 16));
    // Tall stair windows and glass doors to the garden do not count.
    if (g.door && (g.kind < 2 || g.garage))
      floor = Math.max(floor, before(w, g.door / 32));
  }
  if (floor === -Infinity) floor = low + 2.5;
  s.low = Math.min(Math.max(floor, low), high);
  s.sunk = s.low - low;
  // No glass door opens into a bank of earth.
  for (const w of pieces)
    if (w.ground?.kind === 3 && before(w, w.ground.door / 32) > s.low + 0.25)
      w.ground = null;
}

/** Walk over the buildings of a tile, all or only those `wanted` picks. */
export function* solids(
  data: Packed,
  ground: Ground,
  wanted?: (x: number, z: number) => boolean,
  /** Tells which walls carry shop boards. */
  sold: ((run: Run) => boolean) | null = null,
): Generator<Solid> {
  const { arrays } = data;
  if (!arrays.b_n) return;
  const { b_n, b_rings, b_z, b_s, b_c, b_r, b_l, b_f, b_y } = arrays;
  const known = outlines(data);
  const { xy } = known;
  const gone = replaced(data);
  for (let k = 0; k < b_rings.length; k++) {
    if (gone.has(k)) continue;
    const [x, z] = [known.x[k], known.z[k]];
    if (wanted && !wanted(x, z)) continue;
    const first = known.point[k];
    const from = known.ring[k];
    const ring = from + b_rings[k];
    const outer = b_n[from];
    let low = Infinity;
    let high = -Infinity;
    for (let i = 0; i < outer; i++) {
      const h = ground(xy[(first + i) * 2], xy[(first + i) * 2 + 1]);
      low = Math.min(low, h);
      high = Math.max(high, h);
    }
    const loops: number[][] = [];
    let start = first;
    for (let r = 0; r < ring - from; r++) {
      const n = b_n[from + r];
      const forward = ringArea(xy, start, n) < 0 === (r === 0);
      const loop: number[] = [];
      for (let i = 0; i < n; i++) {
        const a = start + (forward ? i : n - 1 - i);
        loop.push(xy[a * 2], xy[a * 2 + 1]);
      }
      start += n;
      const clean = tidy(loop);
      if (clean.length >= 6) loops.push(clean);
      else if (!r) break;
    }
    if (!loops.length) continue;
    const style = b_s[k];
    const seed = Math.floor(hash(xy[first * 2] + k, xy[first * 2 + 1]) * 255);
    const area = Math.abs(ringArea(xy, first, outer));
    const base = b_z[k * 2] / 10;
    const height = b_z[k * 2 + 1] / 10 + Math.min(high - low, 6);
    const [l0, l1, l2, kind] = b_l
      ? b_l.subarray(k * 4, k * 4 + 4)
      : [0, 0, 0, 0];
    const look = lookOf(l0, style);
    const code = l1 >> 4;
    const trimCode = code || [0, 1, 2, 14][Math.floor(rand(seed, 1) * 4)];
    const rail = railOf(seed, look, style);
    const front = b_f ? b_f[k * 2] : 0;
    const solid: Solid = {
      index: k,
      style,
      seed,
      kind,
      crown: l2 & 15,
      glass: l1 & 15 || (style === 2 ? 2 : 1),
      trim: TRIMS[trimCode],
      trimCode,
      rail,
      wall: [b_c[k * 3], b_c[k * 3 + 1], b_c[k * 3 + 2], style],
      roof: [b_r[k * 3], b_r[k * 3 + 1], b_r[k * 3 + 2], style + 128],
      area,
      height,
      base,
      low,
      sunk: 0,
      street: front ? ((front - 1) / 254) * Math.PI * 2 : null,
      home: null,
      hall: null,
      block: null,
      yard: b_y
        ? [0, 1, 2, 3].map((i) => b_y[i * b_rings.length + k] / 4)
        : [0, 0, 0, 0],
      outline: loops[0],
      look: [],
      bazaar:
        !!ground.origin && bazaar(x + ground.origin[0], z + ground.origin[1]),
      volumes: [],
      x,
      z,
    };
    const row = b_f && known.styles.length ? b_f[k * 2 + 1] : 0;
    const home = style === 0 && known.styles[row - 1];
    if (home) {
      // Houses are put together by homes/massing.ts instead.
      solid.home = { style: home, row };
      solid.height = b_z[k * 2 + 1] / 10;
      level(solid, houseOf(data, solid) as House, ground, low, high);
      yield solid;
      continue;
    }
    if (style !== 0) solid.block = known.blocks[row - 1] ?? null;
    if (solid.block) {
      solid.bazaar ||= solid.block.boards > 0;
      const { balcony } = solid.block;
      solid.rail =
        balcony === "glass"
          ? 1
          : balcony === "steel rail" || balcony === "balusters"
            ? 2
            : balcony === "solid"
              ? 0
              : rail;
    }
    if (style === 3 && !l0 && row) solid.hall = known.halls[row - 1] ?? null;
    const { hall } = solid;
    const scheme = Math.floor(rand(seed, 2) * 8);
    const ways = solid.rail + scheme * 4;
    solid.look = hall
      ? hallLook(hall)
      : [look, solid.glass + trimCode * 16, ways, kind];
    if (hall) {
      solid.volumes.push(volume(solid, loops, base, height, Look.hall, null));
      yield solid;
      continue;
    }
    if (style === CANOPY) {
      solid.volumes.push(
        volume(solid, loops, height - 0.6, height, Look.plain, null),
      );
      yield solid;
      continue;
    }
    // A podium in its own dress, with the tower set back on top of it.
    let foot = 0;
    const floors = l2 >> 4;
    if (floors && !base && height > floors * 3.6 + 9 && style < 6)
      foot = floors * 3.6 + 1;
    if (foot) {
      const dress =
        kind === 1 || floors < 3
          ? style === 2
            ? Look.panels
            : TOWN.includes(look as never)
              ? Look.punched
              : look
          : rand(seed, 3) < 0.6
            ? Look.parking
            : Look.panels;
      solid.volumes.push(volume(solid, loops, 0, foot, dress, sold));
      const set = Math.min(Math.max(Math.sqrt(area) * 0.06, 1.5), 4);
      const small = shrink(loops[0], set);
      if (small) loops[0] = small;
    }
    const { overhang = 0, back = 0, glazed = false } = solid.block ?? {};
    let bottom = foot || base;
    let last = height;
    // The first floor stands out over the shops.
    const under = !bottom && overhang > 0.3 && height > 9 && loops.length < 2;
    const inner = under ? shrink(loops[0], overhang) : null;
    if (inner) {
      bottom = 4.3;
      solid.volumes.push(volume(solid, [inner], 0, bottom, look, sold));
    }
    // The top storeys stand back behind a terrace.
    const upper =
      back && height - bottom > back * 3.4 + 7
        ? shrink(loops[0], Math.min(Math.sqrt(area) * 0.07 + 0.8, 3))
        : null;
    if (upper) last = height - back * 3.4;
    solid.volumes.push(
      volume(solid, loops, bottom, last, look, bottom ? null : sold),
    );
    if (inner) solid.volumes[solid.volumes.length - 1].hangs = true;
    if (upper)
      solid.volumes.push(
        volume(
          solid,
          [upper],
          last,
          height,
          glazed ? Look.curtain : look,
          null,
        ),
      );
    // Towers that finish in smaller and smaller boxes.
    if ((solid.crown === 2 || solid.crown === 3) && height > 14) {
      let at = height;
      let p = loops[0];
      for (let i = 0; i < 2; i++) {
        const next = shrink(
          p,
          Math.min(Math.max(Math.sqrt(area) * 0.08, 1.6), 5),
        );
        if (!next) break;
        const up = Math.min(Math.max(height * 0.04, 3.6), 9);
        solid.volumes.push(volume(solid, [next], at, at + up, look, null));
        at += up;
        p = next;
      }
    }
    yield solid;
  }
}
