// Carriageways, junctions, flyovers, tunnels and the lines beside them.
import earcut from "earcut";
import { decodeLines, type Packed } from "./format";
import { BLOCK, heightAt } from "./grid";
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
      trust: r_l[k * 2] >> 4,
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
    right: [spare[0] * share, spare[1] * share],
    width: [(ends[0] - spare[0]) / count, (ends[1] - spare[1]) / count],
  };
}

/** Plain asphalt without markings, see road-material.ts. */
const FILL = 14;
const concrete: Look = [190, 184, 172, CONCRETE];
const pale: Look = [204, 199, 188, CONCRETE];
const sandstone: Look = [205, 183, 146, PANELS];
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
  piers(arrays, ground, solid);
  frames(arrays, ground, rails);
  if (!arrays.r_n) return { surface, solid, lid, streets, girders };
  const { r_n, r_z, r_f, r_a, r_name, r_xr } = arrays;
  const streetNames = meta.streets as string[];
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  let at = 0;
  for (let k = 0; k < r_n.length; k++) {
    const kind = r_a[k * 6];
    const flag = r_a[k * 6 + 1];
    const w0 = r_a[k * 6 + 2] / 16;
    const w1 = r_a[k * 6 + 3] / 16;
    const phase = r_a[k * 6 + 4] / 28;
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
    if (!level) line = drape(line, ground);
    const n = offsets(line);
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
    const code = [
      kind,
      kind === 21 ? 1 : flag,
      lanes.forward + lanes.backward,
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
    const step = level || kind > 8 ? 0 : 0.012 * (8 - kind) + 0.003 * (k % 4);
    // Tracks and crossings lie on asphalt that other streets draw as well.
    const tram = kind === 21;
    const proud = tram || (kind <= 8 && flag & 8) ? 0.012 : 0;
    const lift = (kind === 9 || kind === 12 ? ROAD - 0.02 : ROAD) + proud;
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
      return { lx, ly, lz, rx, ry, rz, w, mid };
    });
    for (let i = 1; i < line.length; i++) {
      const [e, f] = [edge[i - 1], edge[i]];
      const [s, t] = [along[i - 1], along[i]];
      if (!line[i - 1][1] && !line[i][1]) {
        crease(
          [
            [e.lx, e.lz, -e.w, s, e.w],
            [f.lx, f.lz, -f.w, t, f.w],
            [f.rx, f.rz, f.w, t, f.w],
            [e.rx, e.rz, e.w, s, e.w],
          ],
          (piece) => {
            const first = surface.count;
            for (const [x, z, u, v, w] of piece)
              surface.vertex(
                x,
                ground(x, z) + lift,
                z,
                [u, phase + v, w, v, total - v, ...lane(u, w, v)],
                code,
              );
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
    if (tram) tramRails(surface, line, n, edge, along, phase, lift, ground);
    if (level) continue;
    if (kind >= 20) {
      rail(line, n, edge, kind, phase, extra, solid);
      if (line.some((p) => p[1] < 0)) trench(line, edge, solid, lid, ground);
    } else deck(line, n, edge, along, kind, solid, ground);
    if (line.some(carried)) {
      const own = new Solid();
      if (kind >= 20) rail(line, n, edge, kind, phase, extra, own, true);
      else deck(line, n, edge, along, kind, own, ground, true);
      const [x, , z] = line.filter(carried)[line.filter(carried).length >> 1];
      if (own.count) girders.push({ solid: own, x, z });
    }
    if (kind >= 20) continue;
    trench(line, edge, solid, lid, ground);
  }
  return { surface, solid, lid, streets, girders };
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
          };
        }),
      );
      if (!line[i - 1][1] && !line[i][1]) {
        crease(
          [a[0], b[0], b[1], a[1]].map((p) => [p.x, p.z, ...p.data]),
          (piece) => {
            const first = surface.count;
            for (const [x, z, ...data] of piece)
              surface.vertex(x, ground(x, z) + lift + 0.008, z, data, code);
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
  const over = foot ? 0.1 : 0.42;
  const depth = foot ? 0.35 : 0.5;
  const belly = foot ? 0.5 : 1.5;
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
        y0: number,
        o1: (w: number) => number,
        y1: number,
        look: Look,
      ) => {
        const a = tip(e, m, o0(e.w), y0);
        const b = tip(f, o, o0(f.w), y0);
        const c = tip(f, o, o1(f.w), y1);
        const d = tip(e, m, o1(e.w), y1);
        const uv = [
          [s, y0],
          [t, y0],
          [t, y1],
          [s, y1],
        ] as const;
        if (side > 0) solid.face([a, b, c, d], look, uv);
        else solid.face([d, c, b, a], look, [uv[3], uv[2], uv[1], uv[0]]);
      };
      const rim = () => over;
      const inner = (w: number) => -w * 0.5;
      // The concrete strip on which the barrier stands.
      strip(rim, 0, () => 0, 0, pale);
      if (span) {
        strip(rim, -depth, rim, 0, concrete);
        strip(inner, -belly, rim, -depth, concrete);
        strip((w) => -w, -belly, inner, -belly, concrete);
        continue;
      }
      strip(rim, -0.3, rim, 0, concrete);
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
) {
  solid.place(0, 0, 0);
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    if (Math.min(a[1], b[1]) > -0.02) continue;
    const [ea, eb] = [edge[i - 1], edge[i]];
    const covered = !!(a[3] & 2 && b[3] & 2);
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    for (const side of ["l", "r"] as const) {
      const [p, q] = side === "l" ? [eb, ea] : [ea, eb];
      const top = (e: Edge) =>
        covered
          ? e[`${side}y`] + 5.2
          : ground(e[`${side}x`], e[`${side}z`]) + 0.5;
      const at = (e: Edge, y: number) =>
        [e[`${side}x`], y, e[`${side}z`]] as const;
      solid.face(
        [
          at(p, p[`${side}y`] - 0.1),
          at(q, q[`${side}y`] - 0.1),
          at(q, top(q)),
          at(p, top(p)),
        ],
        pale,
        [
          [0, 0],
          [len, 0],
          [len, top(q) - q[`${side}y`]],
          [0, top(p) - p[`${side}y`]],
        ],
      );
    }
    if (covered) {
      solid.face(
        [
          [ea.lx, ea.ly + 5.2, ea.lz],
          [ea.rx, ea.ry + 5.2, ea.rz],
          [eb.rx, eb.ry + 5.2, eb.rz],
          [eb.lx, eb.ly + 5.2, eb.lz],
        ],
        pale,
      );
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
    if (kind === 0 || kind === 2) {
      const h = kind ? 0.86 : 1.02;
      const half: [number, number][] = [
        [0.3, -0.05],
        [0.29, 0.1],
        [0.15, 0.36],
        [0.1, h],
        [0, h],
      ];
      for (const sign of [1, -1])
        sweep(solid, line, n, half, kind ? concrete : pale, sign);
    } else if (kind === 1) {
      const beam: [number, number][] = [
        [0.05, 0.44],
        [0.09, 0.5],
        [0.05, 0.6],
        [0.09, 0.7],
        [0.05, 0.76],
      ];
      for (const sign of [1, -1]) sweep(solid, line, n, beam, steel, sign);
      posts(line, 4, (x, y, z, a) => {
        trim.place(x, y, z, a);
        trim.box(0.09, 0.95, 0.07, 0, -0.25, 0, steel);
      });
    } else if (kind === 4) {
      // The fence down the median of Sheikh Zayed Road.
      const pale: Look = [168, 172, 174, FENCE];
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

/** Columns of flyovers, footbridges and the metro, flared under the deck. */
function piers(arrays: Packed["arrays"], ground: Ground, solid: Solid) {
  const { v } = arrays;
  if (!v) return;
  for (let k = 0; k < v.length; k += 6) {
    const [x, z] = [v[k] * 0.04, v[k + 1] * 0.04];
    const g = ground(x, z);
    const kind = v[k + 5];
    const top =
      v[k + 2] / 100 + ROAD - (kind === 1 ? 0.5 : kind === 2 ? 1.24 : 1.49);
    solid.place(x, g, z, v[k + 3] / 5000);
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
    const start = Math.max(top - 1.7, 0.5);
    solid.turned(
      [
        [r, -0.5],
        [r, start],
      ],
      10,
      concrete,
    );
    // The cap grows out of the column and widens across the road only.
    const sides = 10;
    const grow = Math.max(cap - r, 0);
    const levels = [0, 1].map(
      (t) => [grow * t ** 1.5, start + (top - start) * t] as const,
    );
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
          [e1, y1],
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

/** Where the panels of a direction sign hang: centre, width and height. */
export function signPanel(
  half: number,
  type: number,
  count: number,
  i: number,
) {
  const height = 3.1;
  // Models face the driver, whose right-hand side is +x.
  if (type === 1) {
    const width = Math.min(5.6, half * 1.5);
    return { x: half - width / 2 - 0.2, y: 5.7, width, height };
  }
  const room = (half * 2 - 1) / count;
  const width = Math.min(room - 0.4, 6.8);
  return { x: -half + 0.5 + room * (i + 0.5), y: 5.7, width, height };
}

/** Gantries over main roads. Their lettering appears with the near detail. */
function frames(arrays: Packed["arrays"], ground: Ground, solid: Solid) {
  const { g } = arrays;
  if (!g) return;
  const grey: Look = [176, 180, 182, METAL];
  const blue: Look = [18, 62, 128, PLAIN];
  for (let k = 0; k < g.length; k += 7) {
    const [x, z] = [g[k] * 0.04, g[k + 1] * 0.04];
    const half = g[k + 4] / 100;
    const [type, count] = [g[k + 5], g[k + 6]];
    solid.place(x, ground(x, z) + ROAD + g[k + 2] / 100, z, g[k + 3] / 5000);
    // Wide roads get a full portal, others a single arm from the right.
    const left = type === 1 ? half - Math.min(5.6, half * 1.5) - 0.4 : -half;
    const width = half - left;
    solid.box(0.5, 9.4, 0.5, half, -0.3, -0.35, grey);
    if (!type) solid.box(0.5, 9.4, 0.5, -half, -0.3, -0.35, grey);
    // A light truss: four chords and slanted struts.
    for (const y of [6.3, 7.9])
      for (const d of [-0.1, -0.6])
        solid.box(width, 0.13, 0.13, (half + left) / 2, y, d, grey);
    const bays = Math.max(Math.round(width / 1.7), 1);
    for (let i = 0; i < bays; i++) {
      const [a, b] = [i, i + 1].map((q) => left + (width * q) / bays);
      const [p, q] = i % 2 ? [6.35, 7.95] : [7.95, 6.35];
      for (const d of [-0.1, -0.6])
        solid.tube([a, p, d], [b, q, d], 0.045, 0.045, 4, grey);
    }
    for (let i = 0; i < count; i++) {
      const s = signPanel(half, type, count, i);
      solid.box(s.width, s.height, 0.08, s.x, s.y, 0.06, blue);
    }
  }
}

/** Walls, fences, hedges, piers and power lines. */
export function lines(
  { arrays }: Packed,
  ground: Ground,
  solid: Solid,
  trim: Solid,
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
      quay(solid, line, kind, ground, trim);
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
    for (let i = 0; i < line.length; i++) {
      const p = line[i];
      const y = ground(p[0], p[2]) + p[1] - 0.25;
      const v = mesh.vertex(
        p[0] + o[i][0] * w,
        y,
        p[2] + o[i][1] * w,
        [-w, 0, w, 99, 99, 0, w],
        [a[k * 2], 1, 2, 32],
      );
      mesh.vertex(
        p[0] - o[i][0] * w,
        y,
        p[2] - o[i][1] * w,
        [w, 0, w, 99, 99, 2, w],
        [a[k * 2], 1, 2, 32],
      );
      if (i && line[i - 1][1] >= -0.1 && p[1] >= -0.1)
        mesh.index.push(v - 2, v, v - 1, v - 1, v, v + 1);
    }
  }
  return splitRoad(mesh.build("aRoad", ROAD_SIZE, "aCode"));
}
