// Carriageways, junctions, flyovers, tunnels and the lines beside them.
import earcut from "earcut";
import { decodeLines, type Packed } from "./format";
import { BLOCK, heightAt, TILE } from "./grid";
import { drape, type Ground, Mesh, type MeshData, offsets } from "./mesh";
import { isQuay, quay } from "./quays";
import {
  CONCRETE,
  crease,
  FENCE,
  type Look,
  METAL,
  PANELS,
  PLAIN,
  RAILING,
  ROAD,
  Solid,
  sweep,
} from "./solid";
import { barrier, gantries } from "./verges";

/** Across, along, half width, distance to both ends, lane coordinate, lane width. */
export const ROAD_SIZE = 7;

/** Attributes hold four values at most: distances to the ends and lanes go apart. */
export function splitRoad(mesh: MeshData | null): MeshData | null {
  if (!mesh) return null;
  const [data] = mesh.extra.aRoad;
  const count = data.length / ROAD_SIZE;
  const road = new Float32Array(count * 3);
  const trim = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const at = i * ROAD_SIZE;
    road.set(data.subarray(at, at + 3), i * 3);
    trim.set(data.subarray(at + 3, at + ROAD_SIZE), i * 4);
  }
  mesh.extra.aRoad = [road, 3];
  mesh.extra.aTrim = [trim, 4];
  return mesh;
}

export interface Lanes {
  /** Lanes in the direction the road is drawn, on its right-hand side. */
  forward: number;
  backward: number;
  /** 3 mapped, 2 mapped total, 1 carried on along the road, 0 usual for the class. */
  trust: number;
  /** Roads that lie on top of this one where they share the asphalt, 0 to 3. */
  under: number;
  /** First lane from the right-hand edge and lane width, at both ends. */
  right: [number, number];
  width: [number, number];
}

/** Lanes of painted piece `k` of a tile, see lanes.py. Older tiles hold only a total. */
export function lanesOf(arrays: Packed["arrays"], k: number): Lanes {
  const { r_a, r_l, r_g } = arrays;
  if (r_l && r_g)
    return {
      forward: r_l[k * 2] % 16,
      trust: (r_l[k * 2] >> 4) & 3,
      under: r_l[k * 2] >> 6,
      backward: r_l[k * 2 + 1],
      right: [r_g[k * 4] / 100, r_g[k * 4 + 2] / 100],
      width: [r_g[k * 4 + 1] / 100, r_g[k * 4 + 3] / 100],
    };
  const [kind, flag, w0, w1] = r_a.subarray(k * 6, k * 6 + 4);
  const ends = [w0 / 8, w1 / 8];
  const total = r_a[k * 6 + 5] % 16;
  // There a total of zero stood for a road of unknown lanes.
  const half = Math.max(1, Math.floor((ends[0] + ends[1]) / 2 / 6.6));
  const count = total || half * 2;
  const spare = ends.map((w) => (total ? Math.max(w - count * 3.5, 0.5) : 0));
  const share = kind <= 1 && flag & 1 ? 0.64 : 0.5;
  return {
    forward: total || (flag & 1 ? half * 2 : half),
    backward: total || flag & 1 ? 0 : half,
    trust: 0,
    under: 0,
    right: [spare[0] * share, spare[1] * share],
    width: [(ends[0] - spare[0]) / count, (ends[1] - spare[1]) / count],
  };
}

/** How worn the asphalt of a road looks, 1 to 15; a road without a name is in between. */
export function age(name: string | undefined) {
  if (!name) return 5;
  // Both carriageways of a highway were laid at once.
  const plain = name.replace(/\s*\(.*/, "").toLowerCase();
  let h = 7;
  for (let i = 0; i < plain.length; i++)
    h = (h * 31 + plain.charCodeAt(i)) % 65521;
  return 2 + (h % 11);
}

/** Plain asphalt without markings, see road-material.ts. */
const FILL = 14;
const concrete: Look = [190, 184, 172, CONCRETE];
const pale: Look = [204, 199, 188, CONCRETE];
const sandstone: Look = [198, 172, 146, PANELS];
/** Walls under ramps that rise.py marks as bare concrete. */
const bare: Look = [193, 191, 185, PANELS];
const steel: Look = [168, 172, 174, METAL];

/** What carries a road until the hand-made bridge there stands. */
export interface Girder {
  solid: Solid;
  /** A point of the road on it. */
  x: number;
  z: number;
}
/** Whether a hand-made bridge carries the road at a point, see rise.py. */
const carried = (p: number[]) => (p[3] & 4) > 0;
/** A road that ends this far from the middle of its tile goes on in the next one. */
const BORDER = TILE / 2 - 0.02;

export function roads(
  { arrays, meta }: Packed,
  ground: Ground,
  /** Take parapets and gantries, and what only shows from close by. */
  rails: Solid,
  trim: Solid,
): {
  surface: Mesh;
  solid: Solid;
  lid: Mesh;
  streets: number[];
  girders: Girder[];
} {
  const girders: Girder[] = [];
  const surface = new Mesh();
  const solid = new Solid();
  const lid = new Mesh();
  const streets: number[] = [];
  fills(arrays, ground, surface);
  barriers(arrays, ground, rails, trim);
  gantries(arrays, ground, rails, trim);
  if (!arrays.r_n) {
    piers(arrays, ground, solid);
    return { surface, solid, lid, streets, girders };
  }
  const { r_n, r_z, r_f, r_a, r_name, r_xr } = arrays;
  const streetNames = meta.streets as string[];
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  const beds = cuttings(arrays, xy);
  const joints = jointsOf(arrays, xy);
  piers(arrays, ground, solid, xy);
  let at = 0;
  for (let k = 0; k < r_n.length; k++) {
    const kind = r_a[k * 6];
    const flag = r_a[k * 6 + 1];
    const w0 = r_a[k * 6 + 2] / 16;
    const w1 = r_a[k * 6 + 3] / 16;
    // Railways keep half the gap between their tracks here, roads where their dashes begin.
    const phase = r_a[k * 6 + 4] / (kind >= 20 ? 28 : 7);
    const lanes = lanesOf(arrays, k);
    const extra = r_a[k * 6 + 5] >> 4;
    let line: number[][] = [];
    let level = true;
    for (let i = 0; i < r_n[k]; i++, at++) {
      const y = r_z[at] / 10 + r_xr[at * 3 + 2] / 100;
      if (y) level = false;
      line.push([
        xy[at * 2] + r_xr[at * 3] / 100,
        y,
        xy[at * 2 + 1] + r_xr[at * 3 + 1] / 100,
        r_f[at],
      ]);
    }
    // Where a street simply goes on in another piece, both end along the same edge.
    const [front, back] = [
      joints(k, line[0]),
      joints(k, line[line.length - 1]),
    ];
    if (!level) line = drape(line, ground);
    const n = offsets(line);
    const last = line.length - 1;
    if (front.on) n[0] = offsets([front.on, line[0], line[1]])[1];
    if (back.on) n[last] = offsets([line[last - 1], line[last], back.on])[1];
    const along = [0];
    for (let i = 1; i < line.length; i++)
      along.push(
        along[i - 1] +
          Math.hypot(line[i][0] - line[i - 1][0], line[i][2] - line[i - 1][2]),
      );
    const total = along[along.length - 1];
    if (total < 0.05) continue;
    if (kind <= 9 && streetNames[r_name[k]])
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
    // Level junction areas are drawn once, by fills().
    if (level && kind <= 8 && extra & 1) continue;
    const name = streetNames[r_name[k]];
    // A main road covers the ramps that begin or end in its lanes. Crossings lie on all of them.
    const order = kind <= 8 && !(flag & 8) ? 3 - lanes.under : 0;
    const code = [
      kind + 32 * order,
      kind === 21 ? 1 : flag,
      lanes.forward + lanes.backward + (kind <= 8 ? age(name) * 16 : 0),
      kind >= 20 ? 0 : (extra % 16) + lanes.forward * 16,
    ];
    /** Lane coordinate and lane width at `x` across and `s` along; 0 is the first lane line on the right. */
    const lane = (x: number, half: number, s: number) => {
      const t = s / total;
      const right = lanes.right[0] + (lanes.right[1] - lanes.right[0]) * t;
      const wide = lanes.width[0] + (lanes.width[1] - lanes.width[0]) * t || 1;
      return [(x + half - right) / wide, wide];
    };
    // Merging decks overlap; small steps keep the wider road steadily on top.
    const step = level || kind > 8 ? 0 : 0.012 * (8 - kind);
    // Tracks and crossings lie on asphalt that other streets draw as well.
    const tram = kind === 21;
    const proud = tram || (kind <= 8 && flag & 8) ? 0.012 : 0;
    // By order too: close to the eye a shader's bias is no more than the rounding of coordinates.
    const lift =
      (kind === 9 || kind === 12 ? ROAD - 0.02 : ROAD) + proud + 0.003 * order;
    const edge = line.map((p, i) => {
      const w = w0 + ((w1 - w0) * along[i]) / total;
      const lx = p[0] + n[i][0] * w;
      const lz = p[2] + n[i][1] * w;
      const rx = p[0] - n[i][0] * w;
      const rz = p[2] - n[i][1] * w;
      const mid = ground(p[0], p[2]);
      // Ribbon edges sit on the terrain one by one; raised decks stay level.
      const free = Math.min(Math.abs(p[1]) / 2, 1);
      const up = p[1] + lift + step * free;
      const ly = ground(lx, lz) * (1 - free) + mid * free + up;
      const ry = ground(rx, rz) * (1 - free) + mid * free + up;
      return { lx, ly, lz, rx, ry, rz, w, mid, free, up };
    });
    for (let i = 1; i < line.length; i++) {
      const [e, f] = [edge[i - 1], edge[i]];
      const [s, t] = [along[i - 1], along[i]];
      if (e.free < 1 || f.free < 1) {
        // Close to the ground a road follows it, also where it begins to climb or to
        // sink: as one stiff sheet it would part from the level road before it, and
        // sand would show through.
        const sunken = line[i - 1][1] < 0 || line[i][1] < 0;
        crease(
          [
            [e.lx, e.lz, -e.w, s, e.w, e.free, e.mid, e.up],
            [f.lx, f.lz, -f.w, t, f.w, f.free, f.mid, f.up],
            [f.rx, f.rz, f.w, t, f.w, f.free, f.mid, f.up],
            [e.rx, e.rz, e.w, s, e.w, e.free, e.mid, e.up],
          ],
          (piece) => {
            const first = surface.count;
            for (const [x, z, u, v, w, free, mid, up] of piece) {
              const land = ground(x, z);
              const y = land * (1 - free) + mid * free + up;
              surface.vertex(
                x,
                sunken ? y : Math.max(y, land + lift),
                z,
                [u, phase + v, w, v, total - v, ...lane(u, w, v)],
                code,
              );
            }
            for (let c = 2; c < piece.length; c++)
              surface.index.push(first, first + c - 1, first + c);
          },
        );
        continue;
      }
      const v = surface.count;
      for (const [q, u] of [
        [e, s],
        [f, t],
      ] as const) {
        const data = [phase + u, q.w, u, total - u];
        const [l, r] = [lane(-q.w, q.w, u), lane(q.w, q.w, u)];
        surface.vertex(q.lx, q.ly, q.lz, [-q.w, ...data, ...l], code);
        surface.vertex(q.rx, q.ry, q.rz, [q.w, ...data, ...r], code);
      }
      surface.index.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
    }
    // At the border of a tile, and where more than two streets meet, every piece ends
    // square to its own direction: a hair's breadth stays open between them and in a
    // bend a wedge. A tongue under the other asphalt, longer towards the kerbs, fills both.
    if (kind <= 8 && !(flag & 8))
      for (const [i, inner, joint] of [
        [0, 1, front],
        [last, last - 1, back],
      ] as const) {
        if (!joint.open) continue;
        const [p, b, e] = [line[i], line[inner], edge[i]];
        const long = Math.hypot(p[0] - b[0], p[2] - b[2]) || 1;
        const [ox, oz] = [(p[0] - b[0]) / long, (p[2] - b[2]) / long];
        const climb = (e.mid + p[1] - edge[inner].mid - b[1]) / long;
        const way = i ? 1 : -1;
        const spot = (side: number, out: number) => {
          const reach = out && 0.08 + Math.min(Math.abs(side) * e.w * 0.2, 1.4);
          const x = p[0] + n[i][0] * e.w * -side + ox * reach;
          const z = p[2] + n[i][1] * e.w * -side + oz * reach;
          const land = ground(x, z);
          const y =
            (land + p[1]) * (1 - e.free) +
            (e.mid + p[1] + climb * reach) * e.free;
          const v = along[i] + way * reach;
          const ends = [v, total - v, ...lane(side * e.w, e.w, v)];
          surface.vertex(
            x,
            (p[1] < 0 ? y : Math.max(y, land)) + ROAD - (out ? 0.024 : 0.016),
            z,
            [side * e.w, phase + v, e.w, ...ends],
            code,
          );
        };
        const first = surface.count;
        for (const side of [-1, 0, 1])
          for (const out of [0, 1]) spot(side, out);
        for (const q of [first, first + 2])
          surface.index.push(
            ...(i
              ? [q, q + 1, q + 2, q + 2, q + 1, q + 3]
              : [q, q + 2, q + 1, q + 1, q + 2, q + 3]),
          );
      }
    if (tram) tramRails(surface, line, n, edge, along, phase, lift, ground);
    if (level) continue;
    // Trams climb between low walls like a footbridge, not in the metro's trough.
    const track = kind >= 20 && kind !== 21;
    if (track) {
      rail(line, n, edge, kind, phase, extra, solid);
      if (line.some((p) => p[1] < 0)) trench(line, edge, solid, lid, ground);
    } else deck(line, n, edge, along, kind, solid, ground);
    if (line.some(carried)) {
      const own = new Solid();
      if (track) rail(line, n, edge, kind, phase, extra, own, true);
      else deck(line, n, edge, along, kind, own, ground, true);
      const [x, , z] = line.filter(carried)[line.filter(carried).length >> 1];
      if (own.count) girders.push({ solid: own, x, z });
    }
    if (track) continue;
    trench(line, edge, solid, lid, ground, (x, z) => bedAt(beds, k, x, z));
  }
  return { surface, solid, lid, streets, girders };
}

interface Joint {
  /** The next point of the street that goes on here. */
  on: number[] | null;
  /** Several streets meet, or the next tile begins. */
  open: boolean;
}
/** Tells for the ends of streets what comes behind them. */
function jointsOf(
  { r_n, r_a, r_xr }: Packed["arrays"],
  xy: Float32Array,
): (road: number, end: number[]) => Joint {
  const at = (i: number) => [
    xy[i * 2] + r_xr[i * 3] / 100,
    0,
    xy[i * 2 + 1] + r_xr[i * 3 + 1] / 100,
  ];
  const key = ([x, , z]: number[]) =>
    Math.round((x + TILE) * 10) * 65536 + Math.round((z + TILE) * 10);
  const ends = new Map<number, { road: number; next: number[] }[]>();
  /** Streets that run on through the end of another. */
  const through = new Set<number>();
  const streets: [road: number, first: number, last: number][] = [];
  for (let k = 0, i = 0; k < r_n.length; i += r_n[k++]) {
    const last = i + r_n[k] - 1;
    if (r_a[k * 6] > 8 || r_a[k * 6 + 1] & 8 || last <= i) continue;
    streets.push([k, i, last]);
    for (const [end, next] of [
      [i, i + 1],
      [last, last - 1],
    ]) {
      const place = key(at(end));
      const list = ends.get(place);
      if (list) list.push({ road: k, next: at(next) });
      else ends.set(place, [{ road: k, next: at(next) }]);
    }
  }
  for (const [, first, last] of streets)
    for (let i = first + 1; i < last; i++) {
      const place = key(at(i));
      if (ends.has(place)) through.add(place);
    }
  return (road, end) => {
    const place = key(end);
    const all = ends.get(place) ?? [];
    const others = all.filter((o) => o.road !== road);
    const meets = through.has(place) || others.length > 1;
    const [own] = all.filter((o) => o.road === road);
    if (!own) return { on: null, open: false };
    // Junction areas are one polygon, cut square to the streets that reach them.
    const area = others.some((o) => (r_a[o.road * 6 + 5] >> 4) & 1);
    if (others.length === 1 && !meets && !area) {
      const [a, b] = [own.next, others[0].next].map((q) => {
        const [dx, dz] = [q[0] - end[0], q[2] - end[2]];
        const long = Math.hypot(dx, dz) || 1;
        return [dx / long, dz / long];
      });
      // Bends of more than 50 degrees are corners.
      if (a[0] * b[0] + a[1] * b[1] < -0.64)
        return { on: others[0].next, open: false };
    }
    const border = Math.max(Math.abs(end[0]), Math.abs(end[2])) > BORDER;
    return { on: null, open: border || meets || others.length > 0 };
  };
}

/**
 * The two rails of a tram track, a little above its bed: where tracks cross or
 * part, the bed of one would cover the rails of the other.
 */
function tramRails(
  surface: Mesh,
  line: number[][],
  n: number[][],
  edge: Edge[],
  along: number[],
  phase: number,
  lift: number,
  ground: Ground,
) {
  const total = along[along.length - 1];
  const code = [21, 0, 1, 0];
  for (const middle of [-0.7, 0.7]) {
    const across = [middle - 0.1, middle + 0.1];
    for (let i = 1; i < line.length; i++) {
      const ends = [i - 1, i];
      const [a, b] = ends.map((k) =>
        across.map((u) => {
          const e = edge[k];
          const share = (u + e.w) / (2 * e.w);
          return {
            x: line[k][0] - n[k][0] * u,
            y: e.ly + (e.ry - e.ly) * share + 0.008,
            z: line[k][2] - n[k][1] * u,
            data: [u, phase + along[k], e.w, along[k], total - along[k], 0, 1],
            lie: [e.free, e.mid, e.up],
          };
        }),
      );
      if (edge[i - 1].free < 1 || edge[i].free < 1) {
        const sunken = line[i - 1][1] < 0 || line[i][1] < 0;
        crease(
          [a[0], b[0], b[1], a[1]].map((p) => [p.x, p.z, ...p.lie, ...p.data]),
          (piece) => {
            const first = surface.count;
            for (const [x, z, free, mid, up, ...data] of piece) {
              const land = ground(x, z);
              const y = land * (1 - free) + mid * free + up;
              const high = sunken ? y : Math.max(y, land + lift);
              surface.vertex(x, high + 0.008, z, data, code);
            }
            for (let c = 2; c < piece.length; c++)
              surface.index.push(first, first + c - 1, first + c);
          },
        );
        continue;
      }
      const v = surface.count;
      for (const p of [...a, ...b]) surface.vertex(p.x, p.y, p.z, p.data, code);
      surface.index.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
    }
  }
}

type Edge = {
  lx: number;
  ly: number;
  lz: number;
  rx: number;
  ry: number;
  rz: number;
  w: number;
  mid: number;
  /** 0 on the ground, 1 where the road is free of it, and its height above it. */
  free: number;
  up: number;
};

/** Junction areas, kerb corners and car parks: polygons cut to terrain squares. */
function fills(arrays: Packed["arrays"], ground: Ground, surface: Mesh) {
  const { f_xy, f_n, f_r } = arrays;
  if (!f_r) return;
  const xy = decodeLines(f_xy, f_n, 0.04);
  let at = 0;
  let ring = 0;
  for (const entry of f_r) {
    const rings = entry & 127;
    const code = [FILL, entry & 128, 0, 0]; // 128: paving blocks
    const holes: number[] = [];
    let count = 0;
    for (let r = 0; r < rings; r++, ring++) {
      if (r) holes.push(count);
      count += f_n[ring];
    }
    const flat = xy.subarray(at * 2, (at + count) * 2);
    at += count;
    // A little lower than the painted ribbons, which overlap the rim.
    flatten(
      flat,
      holes,
      (x, z) => {
        surface.vertex(
          x,
          ground(x, z) + ROAD - 0.004,
          z,
          [0, 0, 0, 0, 0, 0, 1],
          code,
        );
        return surface.count - 1;
      },
      surface.index,
    );
  }
}

/** Triangles of a polygon, cut along the terrain's diagonal and facing up. */
export function flatten(
  flat: Float32Array,
  holes: number[],
  vertex: (x: number, z: number) => number,
  index: number[],
) {
  const t = earcut(flat, holes.length ? holes : null);
  for (let i = 0; i < t.length; i += 3) {
    const p = [0, 1, 2].map((k) => [
      flat[t[i + k] * 2],
      flat[t[i + k] * 2 + 1],
    ]);
    const area =
      (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) -
      (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]);
    if (Math.abs(area) < 1e-4) continue;
    if (area < 0) p.reverse();
    crease(p, (piece) => {
      const ids = piece.map(([x, z]) => vertex(x, z));
      for (let c = 2; c < ids.length; c++)
        index.push(ids[0], ids[c - 1], ids[c]);
    });
  }
}

/** Depth of the girder in the middle of a deck `up` metres above the ground. Low bridges are slim, so that a lorry still fits below. */
const bellyOf = (up: number) => Math.min(1.5, Math.max(0.6, up - 4.3));
/** Depth at its rim, `RIM` metres beyond the asphalt. */
const [EDGE, RIM] = [0.5, 0.42];

/** Box girders under bridges and faced retaining walls under ramps. */
function deck(
  line: number[][],
  n: number[][],
  edge: Edge[],
  along: number[],
  kind: number,
  solid: Solid,
  ground: Ground,
  /** Only where a hand-made bridge carries the road, or only elsewhere. */
  own = false,
) {
  const foot = kind >= 10;
  const over = foot ? 0.1 : RIM;
  const depth = foot ? 0.35 : EDGE;
  const belly = (i: number) => (foot ? 0.5 : bellyOf(line[i][1]));
  const raised = (i: number) => line[i][1] > 0.02;
  const bridge = (i: number) =>
    (line[i - 1][3] & 1 && line[i][3] & 1) ||
    Math.min(line[i - 1][1], line[i][1]) > 5.6;
  solid.place(0, 0, 0);
  for (let i = 1; i < line.length; i++) {
    if (!raised(i) && !raised(i - 1)) continue;
    if ((carried(line[i - 1]) && carried(line[i])) !== own) continue;
    const span = bridge(i);
    const cladding = line[i - 1][3] & 8 ? bare : sandstone;
    for (const side of [1, -1]) {
      const tip = (e: Edge, m: number[], out: number, y: number) => {
        const [x, z, top] = side > 0 ? [e.lx, e.lz, e.ly] : [e.rx, e.rz, e.ry];
        return [
          x + m[0] * out * side,
          (Number.isNaN(y) ? 0 : top + y) - 0.012,
          z + m[1] * out * side,
        ] as [number, number, number];
      };
      const [e, f, m, o] = [edge[i - 1], edge[i], n[i - 1], n[i]];
      const [s, t] = [along[i - 1], along[i]];
      const strip = (
        o0: (w: number) => number,
        y0: (i: number) => number,
        o1: (w: number) => number,
        y1: (i: number) => number,
        look: Look,
      ) => {
        const a = tip(e, m, o0(e.w), y0(i - 1));
        const b = tip(f, o, o0(f.w), y0(i));
        const c = tip(f, o, o1(f.w), y1(i));
        const d = tip(e, m, o1(e.w), y1(i - 1));
        const uv = [
          [s, y0(i - 1)],
          [t, y0(i)],
          [t, y1(i)],
          [s, y1(i - 1)],
        ] as const;
        if (side > 0) solid.face([a, b, c, d], look, uv);
        else solid.face([d, c, b, a], look, [uv[3], uv[2], uv[1], uv[0]]);
      };
      const rim = () => over;
      const inner = (w: number) => -w * 0.5;
      const top = () => 0;
      const side_ = () => -depth;
      const low = (i: number) => -belly(i);
      // The concrete strip on which the barrier stands.
      strip(rim, top, top, top, pale);
      if (span) {
        strip(rim, side_, rim, top, concrete);
        strip(inner, low, rim, side_, concrete);
        strip((w) => -w, low, inner, low, concrete);
        continue;
      }
      strip(rim, () => -0.3, rim, top, concrete);
      const a = tip(e, m, over - 0.06, -0.3);
      const b = tip(f, o, over - 0.06, -0.3);
      const c: typeof a = [b[0], ground(b[0], b[2]) - 0.3, b[2]];
      const d: typeof a = [a[0], ground(a[0], a[2]) - 0.3, a[2]];
      if (a[1] < d[1] + 0.02 && b[1] < c[1] + 0.02) continue;
      const uv = [
        [s, 0],
        [t, 0],
        [t, b[1] - c[1]],
        [s, a[1] - d[1]],
      ] as const;
      const look = foot ? concrete : cladding;
      if (side > 0) solid.face([d, c, b, a], look, uv);
      else solid.face([a, b, c, d], look, [uv[3], uv[2], uv[1], uv[0]]);
    }
    // Where a bridge ends, a clad wall closes the earth fill behind it.
    if (i > 1 && !foot && span !== bridge(i - 1) && line[i - 1][1] > 1.8) {
      const [e, m] = [edge[i - 1], n[i - 1]];
      const [ax, az] = [e.lx + m[0] * over, e.lz + m[1] * over];
      const [bx, bz] = [e.rx - m[0] * over, e.rz - m[1] * over];
      const [ga, gb] = [ground(ax, az) - 0.3, ground(bx, bz) - 0.3];
      const w = Math.hypot(ax - bx, az - bz);
      const corners = [
        [ax, ga, az],
        [bx, gb, bz],
        [bx, e.ry - 0.05, bz],
        [ax, e.ly - 0.05, az],
      ] as [number, number, number][];
      const uv = [
        [0, 0],
        [w, 0],
        [w, e.ry - gb],
        [0, e.ly - ga],
      ] as [number, number][];
      if (span) solid.face(corners.reverse(), cladding, uv.reverse());
      else solid.face(corners, cladding, uv);
    }
  }
}

/** Walls of open cuttings and the lining of tunnels. */
function trench(
  line: number[][],
  edge: Edge[],
  solid: Solid,
  lid: Mesh,
  ground: Ground,
  /** How deep the next road lies at a place beside this one, if there is one. */
  next?: (x: number, z: number) => number | null,
) {
  solid.place(0, 0, 0);
  const deep = (i: number) =>
    i > 0 && i < line.length && Math.min(line[i - 1][1], line[i][1]) <= -0.02;
  const covered = (i: number) =>
    deep(i) && !!(line[i - 1][3] & 2 && line[i][3] & 2);
  /** Room under a cover: a metre of concrete and paving stays above it. */
  const roof = (i: number) => Math.min(5.2, Math.max(-line[i][1] - 1, 0.5));
  for (let i = 1; i < line.length; i++) {
    if (!deep(i)) continue;
    const [a, b] = [line[i - 1], line[i]];
    const [ea, eb] = [edge[i - 1], edge[i]];
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    for (const side of ["l", "r"] as const) {
      const [p, q] = side === "l" ? [i, i - 1] : [i - 1, i];
      const [e, f] = [edge[p], edge[q]];
      const ends = [p, q].map((k, j) => {
        const [x, y, z] = [
          [e, f][j][`${side}x`],
          [e, f][j][`${side}y`],
          [e, f][j][`${side}z`],
        ];
        const top = covered(i) ? y + roof(k) : ground(x, z) + 0.5;
        return [x, y, z, top, line[k][0], line[k][1], line[k][2]];
      });
      // In steps, so that a wall ends where another road joins the cutting.
      const n = next ? Math.ceil(len / 4) : 1;
      const at = (t: number) => ends[0].map((v, j) => v + (ends[1][j] - v) * t);
      for (let s = 0; s < n; s++) {
        const [u, v, m] = [at(s / n), at((s + 1) / n), at((s + 0.5) / n)];
        const out = 1 + 0.4 / Math.max(Math.hypot(m[0] - m[4], m[2] - m[6]), 1);
        const bed = next?.(
          m[4] + (m[0] - m[4]) * out,
          m[6] + (m[2] - m[6]) * out,
        );
        if (typeof bed === "number") {
          // Beside a road as deep as this one stands no wall, beside a higher one only one up to that.
          if (bed - m[5] < 0.25) continue;
          for (const w of [u, v])
            w[3] = Math.min(w[3], ground(w[0], w[2]) + bed);
        }
        solid.face(
          [
            [u[0], u[1] - 0.1, u[2]],
            [v[0], v[1] - 0.1, v[2]],
            [v[0], v[3], v[2]],
            [u[0], u[3], u[2]],
          ],
          pale,
          [
            [(len * s) / n, 0],
            [(len * (s + 1)) / n, 0],
            [(len * (s + 1)) / n, v[3] - v[1]],
            [(len * s) / n, u[3] - u[1]],
          ],
        );
      }
    }
    if (covered(i)) {
      const [u, v] = [roof(i - 1), roof(i)];
      solid.face(
        [
          [ea.lx, ea.ly + u, ea.lz],
          [ea.rx, ea.ry + u, ea.rz],
          [eb.rx, eb.ry + v, eb.rz],
          [eb.lx, eb.ly + v, eb.lz],
        ],
        pale,
      );
      if (deep(i - 1) && !covered(i - 1))
        mouth(solid, ground, ea, roof(i - 1), [b[0] - a[0], b[2] - a[2]]);
      if (deep(i + 1) && !covered(i + 1))
        mouth(solid, ground, eb, roof(i), [a[0] - b[0], a[2] - b[2]]);
      continue;
    }
    // A lid marks where the terrain must be left open.
    const v = lid.vertex(ea.lx, ground(ea.lx, ea.lz) + 0.04, ea.lz, [0], []);
    lid.vertex(ea.rx, ground(ea.rx, ea.rz) + 0.04, ea.rz, [0], []);
    lid.vertex(eb.rx, ground(eb.rx, eb.rz) + 0.04, eb.rz, [0], []);
    lid.vertex(eb.lx, ground(eb.lx, eb.lz) + 0.04, eb.lz, [0], []);
    lid.quad(v, v + 3, v + 2, v + 1);
  }
}

type At = Record<
  "y" | "off" | "half" | "road" | "mx" | "mz" | "t" | "ay" | "by",
  number
>;

/** Stretches of roads in squares of 32 m, to find those at a place. */
class Stretches {
  private cells = new Map<number, number[][]>();
  /** Both ends, half width at both and the road; `known` adds it only beside what is there already. */
  add(s: number[], known = false) {
    const [ax, , az, bx, , bz, wa, wb] = s;
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 24) || 1;
    const r = Math.max(wa, wb) + 1;
    const keys = new Set<number>();
    for (let i = 0; i <= n; i++)
      for (const u of [-r, 0, r])
        for (const v of [-r, 0, r])
          keys.add(
            this.key(
              ax + ((bx - ax) * i) / n + u,
              az + ((bz - az) * i) / n + v,
            ),
          );
    for (const key of keys) {
      const cell = this.cells.get(key);
      if (cell) cell.push(s);
      else if (!known) this.cells.set(key, [s]);
    }
  }
  private key = (x: number, z: number) =>
    Math.floor(x / 32) * 4096 + Math.floor(z / 32);
  get empty() {
    return !this.cells.size;
  }
  /** All roads at a place, or `beside` it: how high, the nearest point of their middle, half their width, and the heights before and after. */
  at(x: number, z: number, beside = 0) {
    const out: At[] = [];
    for (const s of this.cells.get(this.key(x, z)) ?? []) {
      const [ax, ay, az, bx, by, bz, wa, wb, road] = s;
      const [dx, dz] = [bx - ax, bz - az];
      const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
      if (t < 0 || t > 1) continue;
      const half = wa + (wb - wa) * t;
      const [mx, mz] = [ax + dx * t, az + dz * t];
      const off = Math.hypot(x - mx, z - mz);
      if (off <= half + beside)
        out.push({ y: ay + (by - ay) * t, off, half, road, mx, mz, t, ay, by });
    }
    return out;
  }
}

/** All stretches of the roads of a tile, as `Stretches` takes them. */
function* stretches(
  { r_n, r_a, r_z, r_xr }: Packed["arrays"],
  xy: Float32Array,
) {
  let at = 0;
  for (let k = 0; k < r_n.length; at += r_n[k++]) {
    if (r_a[k * 6] > 8) continue;
    const point = (i: number) => [
      xy[i * 2] + r_xr[i * 3] / 100,
      r_z[i] / 10 + r_xr[i * 3 + 2] / 100,
      xy[i * 2 + 1] + r_xr[i * 3 + 1] / 100,
    ];
    const ends = [r_a[k * 6 + 2] / 16, r_a[k * 6 + 3] / 16];
    for (let i = at + 1; i < at + r_n[k]; i++)
      yield [...point(i - 1), ...point(i), ...ends, k];
  }
}

/** What lies in and beside the cuttings of a tile: a road that begins to sink further on is still level there. */
function cuttings(arrays: Packed["arrays"], xy: Float32Array) {
  const out = new Stretches();
  for (const s of stretches(arrays, xy))
    if (Math.min(s[1], s[4]) < -0.02) out.add(s);
  if (!out.empty)
    for (const s of stretches(arrays, xy))
      if (Math.min(s[1], s[4]) >= -0.02 && Math.max(s[1], s[4]) < 0.3)
        out.add(s, true);
  return out;
}

/** How deep the lowest asphalt of another road lies at a place, null where there is none. */
function bedAt(beds: Stretches, own: number, x: number, z: number) {
  const found = beds.at(x, z).filter(({ road }) => road !== own);
  return found.length ? Math.min(...found.map(({ y }) => y)) : null;
}

/** The end of a cover: an edge beam from wall to wall and a parapet for the road above. `way` leads in under the cover. */
function mouth(
  solid: Solid,
  ground: Ground,
  e: Edge,
  roof: number,
  way: number[],
) {
  const l = Math.hypot(way[0], way[1]) || 1;
  const [dx, dz] = [way[0] / l, way[1] / l];
  // From the left to the right of someone who drives in.
  let ends = [
    [e.lx, e.lz, e.ly + roof],
    [e.rx, e.rz, e.ry + roof],
  ];
  if ((ends[1][0] - ends[0][0]) * dz - (ends[1][1] - ends[0][1]) * dx > 0)
    ends = ends.reverse();
  const [p, q] = ends;
  const wide = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const [ox, oz] = [(q[0] - p[0]) / wide, (q[1] - p[1]) / wide];
  /** A point `out` metres before the mouth, at both ends of the beam; heights from its soffit or from the ground. */
  const at = (k: number, out: number, y: number, low = false) => {
    const m = k ? 0.2 : -0.2;
    const [x, z, soffit] = ends[k];
    return [
      x + ox * m - dx * out,
      (low ? soffit : ground(x, z)) + y,
      z + oz * m - dz * out,
    ] as [number, number, number];
  };
  const rows: [number, number, boolean, number, number, boolean, Look][] = [
    [-0.3, -0.02, true, 0.14, -0.02, true, concrete],
    [0.14, -0.02, true, 0.14, 0.12, false, concrete],
    [0.14, 0.12, false, 0, 0.12, false, concrete],
    [0, 0.12, false, 0, 1, false, pale],
    [0, 1, false, -0.3, 1, false, pale],
    [-0.3, 1, false, -0.3, -0.1, false, pale],
  ];
  for (const [o0, y0, low0, o1, y1, low1, look] of rows)
    solid.face(
      [
        at(0, o0, y0, low0),
        at(1, o0, y0, low0),
        at(1, o1, y1, low1),
        at(0, o1, y1, low1),
      ],
      look,
      [
        [0, 0],
        [wide, 0],
        [wide, 1],
        [0, 1],
      ],
    );
  for (const k of [0, 1]) {
    const c = [at(k, 0, -0.1), at(k, -0.3, -0.1), at(k, -0.3, 1), at(k, 0, 1)];
    solid.face(k ? c : c.reverse(), pale);
  }
}

/** The metro's trough-shaped viaduct; two tracks share one trough. */
function rail(
  line: number[][],
  n: number[][],
  edge: Edge[],
  kind: number,
  half: number,
  mate: number,
  solid: Solid,
  /** Only where a hand-made bridge carries the track, or only elsewhere. */
  own = false,
) {
  const monorail = kind === 22;
  const shape = (from: number): [number, number][] =>
    monorail
      ? [
          [from, -1.5],
          [0.45, -1.5],
          [0.45, 0.02],
        ]
      : [
          // From the soffit round the curved web to the walkway inside.
          [from, -1.25],
          [1.1, -1.25],
          [1.75, -1.05],
          [2.25, -0.62],
          [2.5, -0.05],
          [2.62, 1.18],
          [2.62, 1.28],
          [2.3, 1.28],
          [2.22, 0.62],
          [1.7, 0.55],
          [1.7, -0.02],
          [from, -0.02],
        ];
  let run: number[] = [];
  const flush = () => {
    if (run.length > 1) {
      const path = run.map((i) => {
        const e = edge[i];
        return [line[i][0], (e.ly + e.ry) / 2 - ROAD, line[i][2]];
      });
      const sides = run.map((i) => n[i]);
      for (const sign of [1, -1]) {
        // The partner track lies on the left (1) or right (2); +n is right.
        const inner = (mate === 1 && sign < 0) || (mate === 2 && sign > 0);
        if (inner)
          sweep(
            solid,
            path,
            sides,
            [
              [half + 0.02, -0.02],
              [0, -0.02],
            ],
            pale,
            sign,
          );
        if (inner)
          sweep(
            solid,
            path,
            sides,
            [
              [0, -1.25],
              [half + 0.02, -1.25],
            ],
            concrete,
            sign,
          );
        if (!inner) sweep(solid, path, sides, shape(0), pale, sign);
      }
    }
    run = [];
  };
  for (let i = 0; i < line.length; i++) {
    if (line[i][1] > 0.9 && carried(line[i]) === own) run.push(i);
    else flush();
  }
  flush();
}

/** Parapets on decks, guard rails, concrete barriers and handrails. */
function barriers(
  arrays: Packed["arrays"],
  ground: Ground,
  solid: Solid,
  trim: Solid,
) {
  const { e_n, e_k, e_z } = arrays;
  if (!e_n) return;
  const xy = decodeLines(arrays.e_xy, e_n, 0.04);
  let at = 0;
  for (let k = 0; k < e_n.length; k++) {
    let line: number[][] = [];
    for (let i = 0; i < e_n[k]; i++, at++)
      line.push([xy[at * 2], e_z[at] / 100, xy[at * 2 + 1], 0]);
    line = drape(line, ground);
    for (const p of line) p[1] += ground(p[0], p[2]) + ROAD;
    const n = offsets(line);
    const kind = e_k[k];
    if (barrier(kind, line, solid, trim, posts)) continue;
    if (kind === 0) {
      const half: [number, number][] = [
        [0.3, -0.05],
        [0.29, 0.1],
        [0.15, 0.36],
        [0.1, 1.02],
        [0, 1.02],
      ];
      for (const sign of [1, -1]) sweep(solid, line, n, half, pale, sign);
    } else if (kind === 4) {
      // The fence down the median of Sheikh Zayed Road.
      const pale: Look = [196, 200, 202, FENCE];
      sweep(
        solid,
        line,
        n,
        [
          [0, 0.1],
          [0, 2.1],
        ],
        pale,
      );
      posts(line, 2.75, (x, y, z, a) => {
        trim.place(x, y, z, a);
        trim.box(0.075, 2, 0.075, 0, 0.1, 0, steel);
        trim.box(0.12, 0.11, 0.12, 0, 2.1, 0, steel);
      });
    } else {
      const rail: Look = [186, 190, 192, RAILING];
      for (const sign of [1, -1])
        sweep(
          solid,
          line,
          n,
          [
            [0.02, 0],
            [0.02, 1.15],
          ],
          rail,
          sign,
        );
    }
  }
}

/** Visit evenly spaced places along a line. */
function posts(
  line: number[][],
  gap: number,
  visit: (x: number, y: number, z: number, angle: number) => void,
) {
  let next = gap / 2;
  let walked = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1e-6;
    for (; next < walked + l; next += gap) {
      const t = (next - walked) / l;
      visit(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        Math.atan2(b[0] - a[0], b[2] - a[2]),
      );
    }
    walked += l;
  }
}

/** Underside of the deck that passes about `up` metres over the ground at a place, as deck() draws it. */
function soffit(
  decks: Stretches,
  ground: Ground,
  x: number,
  z: number,
  up: number,
) {
  let best: At | undefined;
  for (const d of decks.at(x, z, RIM))
    if (Math.abs(d.y - up) < Math.abs((best?.y ?? up + 1.2) - up)) best = d;
  if (!best) return null;
  const { y, off, half, mx, mz, t, ay, by } = best;
  const ends = bellyOf(ay) + (bellyOf(by) - bellyOf(ay)) * t;
  const belly = Math.min(bellyOf(y), ends);
  const out = Math.max(off - half / 2, 0) / (half / 2 + RIM);
  return ground(mx, mz) + ROAD + y - belly + (belly - EDGE) * out;
}

/** Columns of flyovers, footbridges and the metro, flared under the deck. */
export function piers(
  arrays: Packed["arrays"],
  ground: Ground,
  solid: Solid,
  xy?: Float32Array,
) {
  const { v } = arrays;
  if (!v) return;
  const decks = new Stretches();
  if (xy)
    for (const s of stretches(arrays, xy))
      if (Math.max(s[1], s[4]) > 1.5) decks.add(s);
  for (let k = 0; k < v.length; k += 6) {
    const [x, z] = [v[k] * 0.04, v[k + 1] * 0.04];
    const g = ground(x, z);
    const kind = v[k + 5];
    const up = v[k + 2] / 100;
    const top =
      up + ROAD - (kind === 1 ? 0.5 : kind === 2 ? 1.24 : bellyOf(up) - 0.01);
    const turn = v[k + 3] / 5000;
    solid.place(x, g, z, turn);
    if (kind > 2) {
      // Where no column fits below the deck: one on each side, or only on the farther one, and a beam through its girder.
      const high = Math.max(bellyOf(up) - 0.35, 0.7);
      const low = up + ROAD - 0.35 - high;
      const sides = [(v[k + 4] & 4095) / 100, -(v[k + 4] >> 12) / 100];
      const [left, right] = sides;
      const long = left - right + 1.7;
      solid.box(long, high, 1.7, (left + right) / 2, low, 0, concrete);
      for (const side of sides) {
        if (kind === 4 && Math.abs(side) < Math.max(left, -right)) continue;
        const [lx, lz] = [x + side * Math.cos(turn), z - side * Math.sin(turn)];
        const foot = ground(lx, lz);
        solid.place(lx, foot, lz, turn);
        solid.turned(
          [
            [0.8, -0.5],
            [0.8, g + low + 0.1 - foot],
          ],
          10,
          concrete,
        );
      }
      continue;
    }
    const half = v[k + 4] / 100;
    if (kind === 1) {
      solid.turned(
        [
          [0.3, -0.5],
          [0.3, top],
        ],
        8,
        concrete,
      );
      continue;
    }
    if (kind === 2) {
      // One round column that opens like a palm under the trough.
      const wide = 1.95;
      const start = Math.max(top - 2.6, 0.6);
      const flare: [number, number][] = [
        [1.02, -0.5],
        [1.02, start],
      ];
      for (let i = 1; i <= 3; i++) {
        const t = i / 3;
        flare.push([
          1.02 + (wide - 1.02) * t ** 2.2,
          start + (top - start) * t,
        ]);
      }
      solid.turned(flare, 11, pale);
      continue;
    }
    const r = Math.min(0.62 + half * 0.1, 1);
    const cap = Math.min(half, 3.2);
    const start = Math.max(top - 2.6, 0.5);
    solid.turned(
      [
        [r, -0.5],
        [r, start],
      ],
      10,
      concrete,
    );
    // Like a goblet: the cap grows out of the column in a curve, mostly across the road.
    const sides = 10;
    const grow = Math.max(cap - r, 0);
    const levels = [0, 0.45, 0.8, 1].map(
      (t) => [grow * t ** 2.1, start + (top - start) * t] as const,
    );
    // The rim runs a hand's breadth or two up into the girder, whose underside climbs to its edges.
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const rim = Array.from({ length: sides + 1 }, (_, i) => {
      const a = ((i + 0.5) / sides) * Math.PI * 2;
      const px = Math.cos(a) * r + Math.sign(Math.cos(a)) * grow;
      const pz = Math.sin(a) * r;
      const [wx, wz] = [x + px * cos + pz * sin, z - px * sin + pz * cos];
      const under = xy ? soffit(decks, ground, wx, wz, up) : null;
      return under === null ? top : Math.max(under - g + 0.3, start + 0.4);
    });
    for (let l = 1; l < levels.length; l++) {
      const [e0, y0] = levels[l - 1];
      const [e1, y1] = levels[l];
      const slope = (e1 - e0) / (y1 - y0);
      const first = solid.count;
      for (let i = 0; i <= sides; i++) {
        // Halved steps at the ends keep the long sides flat.
        const a = ((i + 0.5) / sides) * Math.PI * 2;
        const [ca, sa] = [Math.cos(a), Math.sin(a)];
        const way = Math.sign(ca);
        const m = Math.hypot(1, slope * ca);
        const n = [ca / m, (-slope * Math.abs(ca)) / m, sa / m] as const;
        for (const [e, y] of [
          [e0, y0],
          [e1, l === levels.length - 1 ? rim[i] : y1],
        ])
          solid.vertex(
            [ca * r + way * e, y, sa * r],
            n,
            concrete,
            a * r + way * e,
            y,
          );
        if (i) {
          const q = first + i * 2;
          solid.index.push(q - 2, q - 1, q, q, q - 1, q + 1);
        }
      }
    }
  }
}

/** Walls, fences, hedges, piers and power lines. */
export function lines(
  { arrays }: Packed,
  ground: Ground,
  solid: Solid,
  trim: Solid,
  /** Takes x, y, z of the lamps on the quays. */
  lights: number[],
) {
  if (!arrays.l_n) return;
  const { l_n, l_k } = arrays;
  const xy = decodeLines(arrays.l_xy, l_n, 0.1);
  /** Height, half thickness, colour. */
  const looks: Record<number, [number, number, Look]> = {
    0: [2.3, 0.14, [226, 213, 190, CONCRETE]],
    1: [2, 0.03, [150, 150, 146, RAILING]],
    2: [1.5, 0.45, [84, 112, 58, PLAIN]],
    3: [0.05, 0, [60, 60, 62, PLAIN]],
    4: [0.95, 0.25, [196, 192, 184, CONCRETE]],
    5: [1.1, 1.6, [172, 148, 118, PLAIN]],
    18: [0.55, 0.19, [206, 196, 181, CONCRETE]], // planter with a slate top
  };
  let at = 0;
  for (let k = 0; k < l_n.length; k++) {
    const kind = l_k[k];
    let line: number[][] = [];
    for (let i = 0; i < l_n[k]; i++, at++)
      line.push([xy[at * 2], 0, xy[at * 2 + 1], 0]);
    if (isQuay(kind)) {
      quay(solid, line, kind, ground, trim, lights);
      continue;
    }
    if (!looks[kind]) continue;
    const [height, half, look] = looks[kind];
    if (kind === 3) {
      // Conductors sag between pylons.
      const sag: number[][] = [];
      for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]];
        const drop =
          Math.min(Math.hypot(b[0] - a[0], b[2] - a[2]) * 0.1, 9) * 4;
        for (let s = i > 1 ? 1 : 0; s <= 8; s++) {
          const t = s / 8;
          const [x, z] = [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t];
          sag.push([x, ground(x, z) - drop * t * (1 - t), z, 0]);
        }
      }
      const n = offsets(sag);
      for (const [side, y] of [
        [-6, 27],
        [6, 27],
        [-4.5, 33],
        [4.5, 33],
      ])
        sweep(
          solid,
          sag,
          n,
          [
            [side, y],
            [side, y + height],
          ],
          look,
        );
      continue;
    }
    line = drape(line, ground);
    for (const p of line) p[1] = ground(p[0], p[2]);
    const n = offsets(line);
    const foot = kind === 1 ? 0.05 : -0.35;
    const section: [number, number][] =
      kind === 1
        ? [
            [half, foot],
            [half, height],
          ]
        : [
            [half, foot],
            [half, height],
            [0, height],
          ];
    const cap = (k: number): Look => (k === 2 ? [98, 107, 119, PLAIN] : look);
    for (const sign of [1, -1])
      sweep(solid, line, n, section, kind === 18 ? cap : look, sign);
  }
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
    // Eight more: the white light of main roads, see road-material.ts.
    const code = [a[k * 2], 1, 2, a[k * 2] < 2 ? 40 : 32];
    for (let i = 0; i < line.length; i++) {
      const p = line[i];
      const y = ground(p[0], p[2]) + p[1] - 0.25;
      const v = mesh.vertex(
        p[0] + o[i][0] * w,
        y,
        p[2] + o[i][1] * w,
        [-w, 0, w, 99, 99, 0, w],
        code,
      );
      mesh.vertex(
        p[0] - o[i][0] * w,
        y,
        p[2] - o[i][1] * w,
        [w, 0, w, 99, 99, 2, w],
        code,
      );
      if (i && line[i - 1][1] >= -0.1 && p[1] >= -0.1)
        mesh.index.push(v - 2, v, v - 1, v - 1, v, v + 1);
    }
  }
  return splitRoad(mesh.build("aRoad", ROAD_SIZE, "aCode"));
}
