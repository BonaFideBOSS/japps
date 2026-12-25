// Puts faces, slabs and lids of a described tower into the buffers of its tile.
import earcut from "earcut";
import { inside, type Mesh } from "../mesh";
import { type Coat, plain, SURFACE } from "./paint";
import type { P2 } from "./words";

/** From the plan of a part to the tile, at a height in metres. */
export type Put = (p: P2, y: number) => P2;

/** A point of a line along a wall, and the way out of the wall there. */
export interface Stop {
  p: P2;
  m: P2;
  /** For the light on curves. */
  n?: P2;
  u: number;
}
export const off = ({ p, m }: Stop, d: number): P2 => [
  p[0] + m[0] * d,
  p[1] + m[1] * d,
];

const blend = (a: P2, b: P2, t: number): P2 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Shares of the way from a to b where it crosses the edges of outlines. */
function crossings(a: P2, b: P2, rings: number[][]) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const cuts = [0, 1];
  for (const ring of rings)
    for (let i = 0; i < ring.length; i += 2) {
      const j = (i + 2) % ring.length;
      const [ex, ez] = [ring[j] - ring[i], ring[j + 1] - ring[i + 1]];
      const [px, pz] = [ring[i] - a[0], ring[i + 1] - a[1]];
      const det = dx * ez - dz * ex;
      if (Math.abs(det) < 1e-9) continue;
      const [t, s] = [(px * ez - pz * ex) / det, (px * dz - pz * dx) / det];
      if (t > 0 && t < 1 && s >= 0 && s <= 1) cuts.push(t);
    }
  return cuts.sort((p, q) => p - q);
}

/**
 * What of the edge of a roof is open: where other parts stand on it, whose outlines
 * are `rings` in the tile, it has no parapet. Two walls in one plane would flicker.
 */
export function openOf(line: Stop[], put: Put, y: number, rings: number[][]) {
  if (!rings.length) return [line];
  const out: Stop[][] = [];
  let going = false;
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    const [a, b] = [put(off(p, -0.1), y), put(off(q, -0.1), y)];
    const l = Math.hypot(q.p[0] - p.p[0], q.p[1] - p.p[1]) || 1;
    const m: P2 = [-(q.p[1] - p.p[1]) / l, (q.p[0] - p.p[0]) / l];
    const stop = (t: number): Stop => ({
      p: blend(p.p, q.p, t),
      m,
      n: p.n && q.n && blend(p.n, q.n, t),
      u: p.u + (q.u - p.u) * t,
    });
    const cuts = crossings(a, b, rings);
    for (let k = 1; k < cuts.length; k++) {
      const [s, t] = [cuts[k - 1], cuts[k]];
      const [x, z] = blend(a, b, (s + t) / 2);
      const free =
        (t - s) * l > 0.01 && !rings.some((r) => inside(r, r.length / 2, x, z));
      if (free) {
        if (!going) out.push([s ? stop(s) : p]);
        out[out.length - 1].push(t < 1 ? stop(t) : q);
      }
      going = free;
    }
  }
  return out;
}

interface Ends {
  /** Which faces are made. */
  front?: boolean;
  up?: boolean;
  down?: boolean;
  ends?: boolean;
  back?: boolean;
}

export class Builder {
  mesh: Mesh;
  /** Height of the street before the tower. */
  base: number;
  put: Put;
  constructor(mesh: Mesh, base: number, put: Put) {
    this.mesh = mesh;
    this.base = base;
    this.put = put;
  }

  /** The same buffers with another way from plan to tile. */
  with(put: Put, mesh = this.mesh) {
    return new Builder(mesh, this.base, put);
  }

  private corner(p: P2, y: number, u: number, v: number, coat: Coat) {
    const { mesh } = this;
    const [x, z] = this.put(p, y);
    mesh.look = coat.look;
    mesh.fit = coat.fit;
    return mesh.vertex(
      x,
      this.base + y,
      z,
      [u + coat.shift[0], v + coat.shift[1], coat.tall, coat.seed],
      coat.color,
    );
  }

  /** Lets the light flow round a curve: the way out at a corner. */
  private bend(k: number, p: P2, n: P2, y: number) {
    const [a, b] = [this.put(p, y), this.put([p[0] + n[0], p[1] + n[1]], y)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 127 || 1;
    this.mesh.smooth.set(k, [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l]);
  }

  /** An upright face; b lies on the right of a for somebody who looks at it. */
  face(
    a: P2,
    b: P2,
    [y0, y1]: [number, number],
    [u0, u1]: [number, number],
    v0: number,
    coat: Coat,
    round?: [P2, P2],
  ) {
    if (y1 - y0 < 1e-3) return;
    const v1 = v0 + y1 - y0;
    const k = this.corner(a, y0, u0, v0, coat);
    this.corner(b, y0, u1, v0, coat);
    this.corner(b, y1, u1, v1, coat);
    this.corner(a, y1, u0, v1, coat);
    this.mesh.quad(k, k + 1, k + 2, k + 3);
    if (!round) return;
    this.bend(k, a, round[0], y0);
    this.bend(k + 1, b, round[1], y0);
    this.bend(k + 2, b, round[1], y1);
    this.bend(k + 3, a, round[0], y1);
  }

  /** Level face; its corners run left, right, away for somebody above it. */
  flat(p: [P2, P2, P2, P2], y: number, coat: Coat, down = false) {
    const k = this.mesh.count;
    // Plain paint wants to know how high it is, patterns lie in the plan.
    for (const c of p) this.corner(c, y, c[0], coat.look[0] ? c[1] : y, coat);
    if (down) this.mesh.quad(k + 3, k + 2, k + 1, k);
    else this.mesh.quad(k, k + 1, k + 2, k + 3);
  }

  /** Four corners with heights of their own, listed as for `face`. */
  sheet(
    p: [P2, number][],
    coat: Coat,
    both = false,
    [w, h]: [number, number] = [1, 1],
  ) {
    const at = () => {
      const k = this.mesh.count;
      p.forEach(([c, y], i) => {
        this.corner(c, y, i % 3 ? w : 0, i > 1 ? h : 0, coat);
      });
      return k;
    };
    const k = at();
    this.mesh.quad(k, k + 1, k + 2, k + 3);
    if (!both) return;
    const q = at();
    this.mesh.quad(q + 3, q + 2, q + 1, q);
  }

  /** An upright face whose lower and upper edges rise from a to b. */
  skew(
    a: P2,
    b: P2,
    low: [number, number],
    high: [number, number],
    wide: number,
    coat: Coat,
  ) {
    const k = this.corner(a, low[0], 0, low[0], coat);
    this.corner(b, low[1], wide, low[1], coat);
    this.corner(b, high[1], wide, high[1], coat);
    this.corner(a, high[0], 0, high[0], coat);
    this.mesh.quad(k, k + 1, k + 2, k + 3);
  }

  /** A sloping face over any outline; `uv` are metres on it. */
  slope(p: [P2, number][], uv: P2[], coat: Coat) {
    const flat = p.map(([c]) => c);
    const faces = earcut(flat.flat());
    const k = this.mesh.count;
    p.forEach(([c, y], i) => {
      this.corner(c, y, uv[i][0], uv[i][1], coat);
    });
    for (let i = 0; i < faces.length; i += 3) {
      const [a, b, c] = [faces[i], faces[i + 1], faces[i + 2]];
      const cross =
        (flat[b][0] - flat[a][0]) * (flat[c][1] - flat[a][1]) -
        (flat[b][1] - flat[a][1]) * (flat[c][0] - flat[a][0]);
      if (Math.abs(cross) < 1e-4) continue;
      if (cross < 0) this.mesh.index.push(k + a, k + b, k + c);
      else this.mesh.index.push(k + a, k + c, k + b);
    }
  }

  /** A band along a line: between two depths and two heights. */
  slab(
    line: Stop[],
    [d0, d1]: [number, number] | [number[], number[]],
    y: [number, number],
    coat: Coat,
    {
      front = true,
      up = true,
      down = true,
      ends = true,
      back = false,
    }: Ends = {},
  ) {
    const inner = line.map((s, i) => off(s, Array.isArray(d0) ? d0[i] : d0));
    const outer = line.map((s, i) => off(s, Array.isArray(d1) ? d1[i] : d1));
    const last = line.length - 1;
    for (let i = 0; i < last; i++) {
      const [a, b] = [line[i], line[i + 1]];
      const u: [number, number] = [a.u, b.u];
      const soft = a.n && b.n ? ([a.n, b.n] as [P2, P2]) : undefined;
      if (front) this.face(outer[i], outer[i + 1], y, u, y[0], coat, soft);
      if (back) this.face(inner[i + 1], inner[i], y, u, y[0], coat);
      const top: [P2, P2, P2, P2] = [
        outer[i],
        outer[i + 1],
        inner[i + 1],
        inner[i],
      ];
      if (up) this.flat(top, y[1], coat);
      if (down) this.flat(top, y[0], coat, true);
    }
    if (!ends) return;
    const wide = (i: number): [number, number] => [
      0,
      Math.hypot(outer[i][0] - inner[i][0], outer[i][1] - inner[i][1]),
    ];
    this.face(inner[0], outer[0], y, wide(0), y[0], coat);
    this.face(outer[last], inner[last], y, wide(last), y[0], coat);
  }

  /** A level lid over an outline, or the ceiling under it. */
  lid(p: P2[], y: number, coat: Coat, down = false, holes: P2[][] = []) {
    const all = [p, ...holes];
    const starts: number[] = [];
    let n = 0;
    for (const ring of all) {
      if (n) starts.push(n);
      n += ring.length;
    }
    const points = all.flat();
    const faces = earcut(points.flat(), starts.length ? starts : null);
    const k = this.mesh.count;
    const own = coat.color[3] === SURFACE && !coat.look[0];
    for (const c of points) this.corner(c, y, c[0], own ? y : c[1], coat);
    for (let i = 0; i < faces.length; i += 3) {
      const [a, b, c] = [faces[i], faces[i + 1], faces[i + 2]];
      const cross =
        (points[b][0] - points[a][0]) * (points[c][1] - points[a][1]) -
        (points[b][1] - points[a][1]) * (points[c][0] - points[a][0]);
      if (Math.abs(cross) < 1e-4) continue;
      const up = cross < 0;
      if (up !== down) this.mesh.index.push(k + a, k + b, k + c);
      else this.mesh.index.push(k + a, k + c, k + b);
    }
  }

  /**
   * An upright slab cut to a shape. Its points are metres along `way` from
   * `start` and above the street; the front looks along `out`.
   */
  plate(
    start: P2,
    way: P2,
    out: P2,
    points: P2[],
    holes: P2[][],
    [d0, d1]: [number, number],
    coat: Coat,
  ) {
    const at = (u: number, d: number): P2 => [
      start[0] + way[0] * u + out[0] * d,
      start[1] + way[1] * u + out[1] * d,
    ];
    const turned = (ring: P2[], left: boolean) => {
      const area = ring.reduce((sum, [x, y], i) => {
        const [u, v] = ring[(i + 1) % ring.length];
        return sum + x * v - u * y;
      }, 0);
      return area > 0 === left ? ring : [...ring].reverse();
    };
    const rings = [turned(points, true), ...holes.map((h) => turned(h, false))];
    const starts: number[] = [];
    let n = 0;
    for (const ring of rings) {
      if (n) starts.push(n);
      n += ring.length;
    }
    const all = rings.flat();
    const faces = earcut(all.flat(), starts.length ? starts : null);
    for (const [d, front] of [
      [d1, true],
      [d0, false],
    ] as const) {
      const k = this.mesh.count;
      for (const [u, y] of all) this.corner(at(u, d), y, u, y, coat);
      for (let i = 0; i < faces.length; i += 3) {
        const [a, b, c] = [faces[i], faces[i + 1], faces[i + 2]];
        const cross =
          (all[b][0] - all[a][0]) * (all[c][1] - all[a][1]) -
          (all[b][1] - all[a][1]) * (all[c][0] - all[a][0]);
        if (Math.abs(cross) < 1e-4) continue;
        if (cross > 0 === front) this.mesh.index.push(k + a, k + b, k + c);
        else this.mesh.index.push(k + a, k + c, k + b);
      }
    }
    const edge = coat.look[0] ? plain("#000000", coat) : coat;
    if (edge !== coat) edge.color = [...coat.color.slice(0, 3), edge.color[3]];
    for (const ring of rings)
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        this.sheet(
          [
            [at(a[0], d1), a[1]],
            [at(a[0], d0), a[1]],
            [at(b[0], d0), b[1]],
            [at(b[0], d1), b[1]],
          ],
          edge,
        );
      });
  }
}
